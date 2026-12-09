import express from "express";
import rateLimit from "express-rate-limit";
const router = express.Router();
import checkAuthenticated from "../../shared/middlewares/checkAuthenticated.js";
import clientIpKey from "../../shared/middlewares/clientIpKey.js";

import { userMe, loginUser, logoutUser } from "./auth.controller.js";

// Failed-login limits (ROADMAP item 4). Both count only failed attempts
// (status 400+), so a normal login never uses up the allowance. Counts live
// in memory: a redeploy resets them, which is fine for one Railway instance.
// app.js doesn't set trust proxy on purpose (see the comment there), so the
// "X-Forwarded-For without trust proxy" startup check is turned off.

// Per visitor: 20 failed logins per 15 minutes from one IP, whatever emails
// they try. clientIpKey finds the visitor's real IP behind Netlify
const loginIpLimiter = rateLimit({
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
      error: `Too many failed logins. Try again in ${minutes} minute${minutes === 1 ? "" : "s"}.`,
      retryAfterMinutes: minutes,
    };
  },
});

// Per account: 5 failed logins per 15 minutes for one email, from any IP.
// The demo account is exempt: its password is public, so anyone could lock
// every visitor out of "Try the demo". It still counts toward the IP limit
const loginEmailLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 5,
  skipSuccessfulRequests: true,
  standardHeaders: "draft-8",
  legacyHeaders: false,
  validate: { xForwardedForHeader: false },
  // Same normalizing as the login lookup, so "Me@x.com " and "me@x.com" share a count.
  // A missing or blank email gets the key "", so all blank-email attempts share
  // one bucket. That's harmless: no account has a blank email, and each sender
  // is still held to the per-IP limit
  keyGenerator: (req) =>
    String(req.body?.email ?? "")
      .trim()
      .toLowerCase(),
  skip: (req) =>
    String(req.body?.email ?? "")
      .trim()
      .toLowerCase() === "demo@rpghub.example",
  message: (req) => {
    const minutes = Math.max(
      1,
      Math.ceil((req.rateLimit.resetTime - Date.now()) / 60000),
    );
    return {
      error: `Too many failed logins for this account. Try again in ${minutes} minute${minutes === 1 ? "" : "s"}.`,
      retryAfterMinutes: minutes,
    };
  },
});

router.get("/me", checkAuthenticated, userMe);
router.post("/login", loginIpLimiter, loginEmailLimiter, loginUser);
router.post("/logout", logoutUser);

export default router;
