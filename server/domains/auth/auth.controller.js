import jwt from "jsonwebtoken";
import * as authService from "./auth.service.js";
import generateToken from "../../shared/middlewares/jwtoken.js";
import ROLE_PERMISSIONS from "../../shared/constants/permissions.js";

const userMe = async (req, res) => {
  try {
    const user = await authService.getCurrentUser(req.user._id);
    if (!user) {
      return res.status(404).json({ error: "User not found" });
    }
    // The client gates pages and buttons with this list, so it never needs
    // its own copy of which role can do what
    res.json({
      ...user.toObject(),
      permissions: ROLE_PERMISSIONS[user.role] ?? [],
    });
  } catch (error) {
    res.status(500).json({ error: "Failed to load the current user" });
  }
};

const loginUser = async (req, res, next) => {
  const { email, password } = req.body;
  let user;
  try {
    user = await authService.findUserByCredentials(email, password);
  } catch (error) {
    return next(error);
  }
  if (!user) {
    return res.status(401).json({ error: "Invalid email or password" });
  }
  const token = generateToken(user);
  const isProduction = process.env.NODE_ENV === "production";
  res
    .cookie("token", token, {
      httpOnly: true,
      secure: isProduction,
      // The client reaches the API through the Netlify proxy (_redirects), so
      // the cookie is first-party and Lax works. Lax also blocks most CSRF
      sameSite: "lax",
      maxAge: 7 * 24 * 60 * 60 * 1000,
    })
    .status(200)
    .json({
      _id: user._id,
      username: user.username,
      email: user.email,
      role: user.role,
    });
};

const logoutUser = async (req, res) => {
  const isProduction = process.env.NODE_ENV === "production";

  // Revoke this browser's token so it stops working even if someone kept a
  // copy. Other devices stay logged in. A missing or already-invalid token
  // has nothing to revoke; the cookie is still cleared below.
  const token = req.cookies.token;
  let decoded = null;
  if (token) {
    try {
      decoded = jwt.verify(token, process.env.JWT_SECRET);
    } catch (error) {
      decoded = null;
    }
  }
  if (decoded?.jti) {
    try {
      await authService.revokeToken(decoded.jti, decoded.exp);
    } catch (error) {
      res.clearCookie("token", {
        httpOnly: true,
        secure: isProduction,
        sameSite: "lax",
      });
      return res
        .status(500)
        .json({ error: "Logged out here, but the session could not be revoked" });
    }
  }

  res
    .clearCookie("token", {
      httpOnly: true,
      secure: isProduction,
      // Same options as the login cookie, as Express recommends for clearCookie
      sameSite: "lax",
    })
    .status(200)
    .json({ success: true, message: "Logout successful" });
};

export { userMe, loginUser, logoutUser };
