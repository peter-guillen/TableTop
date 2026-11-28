import User from "../users/user.model.js";
import RevokedToken from "./revokedToken.model.js";

// Logins and logouts are not written to the activity log: they aren't game
// records, and logging them would bury content edits in the admin view.

const getCurrentUser = async (userId) => {
  return await User.findById(userId).select("-password -hashVersion");
};

// Returns the user when the email and password match, otherwise null
const findUserByCredentials = async (email, password) => {
  // Emails are stored lowercased. Trim too: mobile keyboards often add a
  // trailing space after an email suggestion
  const user = await User.findOne({
    email: String(email ?? "")
      .trim()
      .toLowerCase(),
  });
  if (!user) return null;
  const isMatch = await user.comparePassword(password);
  if (!isMatch) return null;

  // Re-save an old-form hash in the current form now that the password is
  // known (see hashVersion in user.model.js). A failure here doesn't block
  // the login; it's tried again next time
  if (user.hashVersion !== 2) {
    try {
      user.password = String(password);
      await user.save();
    } catch (error) {
      console.error("Failed to upgrade a password hash:", error.message);
    }
  }
  return user;
};

// Adds a token's id to the revoked list until the token would have expired
const revokeToken = async (jti, exp) => {
  // upsert: logging out twice with the same token isn't an error
  await RevokedToken.updateOne(
    { jti },
    { $setOnInsert: { expiresAt: new Date(exp * 1000) } },
    { upsert: true },
  );
};

export { getCurrentUser, findUserByCredentials, revokeToken };
