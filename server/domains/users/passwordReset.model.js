import mongoose from "mongoose";

// A password reset link an admin made (ROADMAP item 42). At most one per user:
// a new link replaces the old one.
const PasswordResetSchema = new mongoose.Schema({
  userId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "User",
    required: true,
    unique: true,
  },
  // SHA-256 of the token in the link. The token itself is never stored, so
  // reading this collection doesn't give anyone a working link
  tokenHash: { type: String, required: true, unique: true },
  // The TTL index (expires: 0) has MongoDB delete the entry at this time. It
  // can be a minute late, so the service checks the date as well
  expiresAt: { type: Date, required: true, expires: 0 },
});

export default mongoose.model("PasswordReset", PasswordResetSchema);
