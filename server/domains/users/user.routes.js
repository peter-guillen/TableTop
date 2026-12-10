import express from "express";
import rateLimit from "express-rate-limit";
const router = express.Router();
import checkAuthenticated from "../../shared/middlewares/checkAuthenticated.js";
import checkAuthorization from "../../shared/middlewares/checkAuthorization.js";
import validateObjectId from "../../shared/middlewares/validateObjectId.js";
import clientIpKey from "../../shared/middlewares/clientIpKey.js";

import {
  getAllUsers,
  getUserById,
  createUser,
  deleteUser,
  updateUserRole,
  updateMyProfile,
  changeMyPassword,
  createPasswordReset,
  resetPassword,
} from "./user.controller.js";

// Anyone can sign up, up to 5 new accounts per IP per hour (ROADMAP item 4).
// Only successful signups count, so typos and "email taken" errors don't use
// up the allowance. clientIpKey finds the visitor's real IP behind Netlify.
// app.js doesn't set trust proxy on purpose, so the "X-Forwarded-For without
// trust proxy" startup check is turned off
const signupLimiter = rateLimit({
  windowMs: 60 * 60 * 1000,
  limit: 5,
  skipFailedRequests: true,
  standardHeaders: "draft-8",
  legacyHeaders: false,
  keyGenerator: clientIpKey,
  validate: { xForwardedForHeader: false },
  message: (req) => {
    const minutes = Math.max(
      1,
      Math.ceil((req.rateLimit.resetTime - Date.now()) / 60000),
    );
    return {
      error: `Too many new accounts from this network. Try again in ${minutes} minute${minutes === 1 ? "" : "s"}.`,
      retryAfterMinutes: minutes,
    };
  },
});

// 5 failed password changes per account per 15 minutes, so a stolen session
// can't be used to guess the password (ROADMAP item 15). Runs after
// checkAuthenticated, which sets req.user. Successful changes don't count
const passwordChangeLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 5,
  skipSuccessfulRequests: true,
  standardHeaders: "draft-8",
  legacyHeaders: false,
  keyGenerator: (req) => String(req.user._id),
  validate: { xForwardedForHeader: false },
  message: (req) => {
    const minutes = Math.max(
      1,
      Math.ceil((req.rateLimit.resetTime - Date.now()) / 60000),
    );
    return {
      error: `Too many failed attempts. Try again in ${minutes} minute${minutes === 1 ? "" : "s"}.`,
      retryAfterMinutes: minutes,
    };
  },
});

// 20 failed tries per IP per 15 minutes on reset links (ROADMAP item 42). The
// tokens are far too long to guess; this only limits the load from trying
const passwordResetLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 20,
  skipSuccessfulRequests: true,
  standardHeaders: "draft-8",
  legacyHeaders: false,
  keyGenerator: clientIpKey,
  validate: { xForwardedForHeader: false },
  message: (req) => {
    const minutes = Math.max(
      1,
      Math.ceil((req.rateLimit.resetTime - Date.now()) / 60000),
    );
    return {
      error: `Too many failed attempts. Try again in ${minutes} minute${minutes === 1 ? "" : "s"}.`,
      retryAfterMinutes: minutes,
    };
  },
});

router.post("/register", signupLimiter, createUser);

// Public: whoever has the link is logged out
router.post("/password-reset", passwordResetLimiter, resetPassword);

// Any logged-in user (every role, including guest) edits their own profile.
// Declared before the "/:id" routes so "me" is never read as an id
router.patch("/me/profile", checkAuthenticated, updateMyProfile);
router.patch(
  "/me/password",
  checkAuthenticated,
  passwordChangeLimiter,
  changeMyPassword,
);

// Everything below is user management and admin-only
router.get("/", checkAuthenticated, checkAuthorization("users:manage"), getAllUsers);
router.get(
  "/:id",
  checkAuthenticated,
  checkAuthorization("users:manage"),
  validateObjectId,
  getUserById,
);
router.patch(
  "/:id/role",
  checkAuthenticated,
  checkAuthorization("users:manage"),
  validateObjectId,
  updateUserRole,
);
router.post(
  "/:id/password-reset",
  checkAuthenticated,
  checkAuthorization("users:manage"),
  validateObjectId,
  createPasswordReset,
);
router.delete(
  "/:id",
  checkAuthenticated,
  checkAuthorization("users:manage"),
  validateObjectId,
  deleteUser,
);

export default router;
