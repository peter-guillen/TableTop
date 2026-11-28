import crypto from "node:crypto";
import mongoose from "mongoose";
import bcrypt from "bcrypt";

const UserSchema = new mongoose.Schema({
  // Unique regardless of case: "Pete" blocks "pete" (see the index below).
  // Shown with the case the user typed
  username: { type: String, required: true, trim: true },
  // Stored lowercased and trimmed, and looked up the same way at login.
  // Accounts saved before this were converted by scripts/lowercase-emails.js
  email: {
    type: String,
    required: true,
    unique: true,
    lowercase: true,
    trim: true,
  },
  password: { type: String, required: true },
  // How the password was hashed. 2 = bcrypt(HMAC-SHA256(PEPPER, password)).
  // Missing = the original bcrypt(password + PEPPER), which loses the pepper
  // on long passwords (bcrypt reads only 72 bytes). Login re-saves those in
  // the new form. No default on purpose: a default would make old accounts
  // look like version 2
  hashVersion: { type: Number },
  role: {
    type: String,
    enum: ["admin", "moderator", "editor", "user", "guest"],
    // New accounts start as "user" so they can build characters right away
    default: "user",
  },
  // Copied into every token. Increasing it ends all of this user's sessions
  // at once (for a future password change). Missing on older accounts = 0
  tokenVersion: { type: Number, default: 0 },
  // Everything in here is optional and edited by the user on their profile page
  profile: {
    name: { type: String, maxlength: 50, default: "" },
    // When true (and a name is set) the site shows the name instead of the username
    showName: { type: Boolean, default: false },
    pronouns: { type: String, maxlength: 30, default: "" },
    bio: { type: String, maxlength: 500, default: "" },
    location: { type: String, maxlength: 100, default: "" },
    timeZone: { type: String, maxlength: 64, default: "" },
  },
});

// Case-insensitive unique usernames (strength 2 ignores case, not accents)
UserSchema.index(
  { username: 1 },
  { unique: true, collation: { locale: "en", strength: 2 } },
);

// Hash the password before saving it. The HMAC turns any password into 44
// bytes that always include the pepper, well inside bcrypt's 72-byte limit
UserSchema.pre("save", async function () {
  if (this.isModified("password")) {
    const peppered = crypto
      .createHmac("sha256", process.env.PEPPER)
      .update(String(this.password))
      .digest("base64");
    const salt = await bcrypt.genSalt(10);
    this.password = await bcrypt.hash(peppered, salt);
    this.hashVersion = 2;
  }
});

// Checks a password against the stored hash, in whichever form it was saved
UserSchema.methods.comparePassword = async function (password) {
  if (this.hashVersion === 2) {
    const peppered = crypto
      .createHmac("sha256", process.env.PEPPER)
      .update(String(password))
      .digest("base64");
    return await bcrypt.compare(peppered, String(this.password));
  }
  // The original form, for accounts not yet re-saved
  return await bcrypt.compare(
    String(password) + process.env.PEPPER,
    String(this.password),
  );
};

export default mongoose.model("User", UserSchema);
