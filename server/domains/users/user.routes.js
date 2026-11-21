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

router.post("/register", signupLimiter, createUser);

// Any logged-in user (every role, including guest) edits their own profile.
// Declared before the "/:id" routes so "me" is never read as an id
router.patch("/me/profile", checkAuthenticated, updateMyProfile);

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
router.delete(
  "/:id",
  checkAuthenticated,
  checkAuthorization("users:manage"),
  validateObjectId,
  deleteUser,
);

export default router;
