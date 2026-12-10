import User from "./user.model.js";
import Character from "../characters/character.model.js";
import { logAction } from "../../shared/utils/logger.js";

// Only admin actions on other accounts (role changes and deletes) go to the
// activity log. Signups and profile edits are ordinary user activity and
// would drown out the content changes the log is for. Log entries keep just
// the username and role: moderators can read the log but not the user list,
// so full records (email, profile) stay out of it.

const getAllUsers = async () => {
  return await User.find({}).select("-password -hashVersion").lean();
};

const getUserById = async (id) => {
  return await User.findById(id).select("-password -hashVersion").lean();
};

const createUser = async (userData) => {
  // role is never taken from the request; new accounts get the schema default
  const { email, username, password } = userData ?? {};
  // Checked here, not in the schema: the schema only ever sees the hash.
  // 8 characters minimum; 128 maximum just bounds the hashing work (the
  // HMAC in user.model.js means bcrypt's 72-byte limit no longer applies).
  // A missing password is left to the schema, so one message lists every
  // missing field
  if (
    password !== undefined &&
    (typeof password !== "string" || password.length < 8)
  ) {
    throw Object.assign(
      new Error("Password must be at least 8 characters"),
      { status: 400 },
    );
  }
  if (typeof password === "string" && password.length > 128) {
    throw Object.assign(
      new Error("Password must be at most 128 characters"),
      { status: 400 },
    );
  }
  // new + save (not findOneAndUpdate) so the pre("save") hook hashes the password
  const user = new User({ email, username, password });
  await user.save();
  return user;
};

const updateUserRole = async (id, role, actingUserId) => {
  // Stops an admin from demoting themselves and locking everyone out
  if (String(actingUserId) === String(id)) {
    throw Object.assign(new Error("You cannot change your own role"), {
      status: 400,
    });
  }

  const before = await User.findById(id).select("-password -hashVersion").lean();
  if (!before) return null;

  // runValidators rejects any role outside the enum in user.model.js
  const after = await User.findByIdAndUpdate(
    id,
    { $set: { role } },
    { new: true, runValidators: true },
  )
    .select("-password -hashVersion")
    .lean();
  // Deleted between the two queries
  if (!after) return null;

  await logAction({
    userId: actingUserId,
    action: "Updated User Role",
    target: "User",
    targetId: after._id,
    metadata: {
      before: { username: before.username, role: before.role },
      after: { username: after.username, role: after.role },
    },
  });

  return after;
};

const deleteUser = async (id, actingUserId) => {
  // Same rule as role changes: an admin can't remove their own account here
  if (String(actingUserId) === String(id)) {
    throw Object.assign(new Error("You cannot delete your own account"), {
      status: 400,
    });
  }

  const before = await User.findById(id).select("-password -hashVersion").lean();
  if (!before) return null;

  // Only the owner can open a character, so nobody could reach these again.
  // Characters first: if this fails, the user is still there and the admin can
  // retry. The other way round would leave the characters behind for good
  await Character.deleteMany({ userId: id });
  await User.findByIdAndDelete(id);

  await logAction({
    userId: actingUserId,
    action: "Deleted User",
    target: "User",
    targetId: before._id,
    metadata: {
      before: { username: before.username, role: before.role },
      after: null,
    },
  });

  return before;
};

// Any logged-in user edits their own profile. Every field is optional, and
// only these keys are read so nobody can set their own role this way
const updateMyProfile = async (userId, profileData) => {
  const { name, showName, pronouns, bio, location, timeZone } =
    profileData ?? {};

  // The text fields are trimmed below, which throws on a non-string (say,
  // name: 5) and would answer 500. Refuse those as bad input instead
  for (const [field, value] of Object.entries({
    name,
    pronouns,
    bio,
    location,
    timeZone,
  })) {
    if (value !== undefined && value !== null && typeof value !== "string") {
      throw Object.assign(new Error(`Profile ${field} must be text`), {
        status: 400,
      });
    }
  }

  // runValidators rejects anything over the maxlength limits in user.model.js
  return await User.findByIdAndUpdate(
    userId,
    {
      profile: {
        name: name?.trim() ?? "",
        showName: Boolean(showName),
        pronouns: pronouns?.trim() ?? "",
        bio: bio?.trim() ?? "",
        location: location?.trim() ?? "",
        timeZone: timeZone ?? "",
      },
    },
    { new: true, runValidators: true },
  )
    .select("-password -hashVersion")
    .lean();
};

// Any logged-in user changes their own password. Raising tokenVersion ends
// every session, so the controller gives this browser a new token. Not logged,
// like profile edits
const changeMyPassword = async (userId, passwordData) => {
  const { currentPassword, newPassword } = passwordData ?? {};
  if (typeof currentPassword !== "string" || typeof newPassword !== "string") {
    throw Object.assign(
      new Error("Current and new passwords are required"),
      { status: 400 },
    );
  }
  // Same limits as signup (createUser above)
  if (newPassword.length < 8) {
    throw Object.assign(
      new Error("Password must be at least 8 characters"),
      { status: 400 },
    );
  }
  if (newPassword.length > 128) {
    throw Object.assign(
      new Error("Password must be at most 128 characters"),
      { status: 400 },
    );
  }

  const user = await User.findById(userId);
  if (!user) return null;

  // The demo password is public, so anyone could change it and lock every
  // other visitor out of "Try the demo"
  if (user.email === "demo@rpghub.example") {
    throw Object.assign(
      new Error("The demo account's password can't be changed"),
      { status: 403 },
    );
  }

  // 400, not 401: the client reads any 401 as "your session ended" and would
  // log the user out over a typo
  if (!(await user.comparePassword(currentPassword))) {
    throw Object.assign(new Error("Current password is incorrect"), {
      status: 400,
    });
  }

  // save() so the pre("save") hook hashes the password
  user.password = newPassword;
  user.tokenVersion = (user.tokenVersion ?? 0) + 1;
  await user.save();
  return user;
};

export {
  getAllUsers,
  getUserById,
  createUser,
  updateUserRole,
  deleteUser,
  updateMyProfile,
  changeMyPassword,
};
