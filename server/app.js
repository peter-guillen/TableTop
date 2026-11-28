import express from "express";
import cors from "cors";
import cookieParser from "cookie-parser";
import helmet from "helmet";
import mongoose from "mongoose";

const app = express();
const CLIENT_URL = process.env.CLIENT_URL || "http://localhost:5173";

// Security headers on every response. Also removes x-powered-by: Express
app.use(helmet());

// One JSON log line per request (ROADMAP item 23): method, path without the
// query string, status and duration. No IPs, bodies, cookies or headers.
// Health checks are skipped, since Railway can call them every few seconds
app.use((req, res, next) => {
  if (req.path === "/api/health") return next();
  const start = process.hrtime.bigint();
  res.on("finish", () => {
    console.log(
      JSON.stringify({
        time: new Date().toISOString(),
        level: "info",
        event: "request",
        method: req.method,
        path: req.originalUrl.split("?")[0],
        status: res.statusCode,
        ms: Number((process.hrtime.bigint() - start) / 1_000_000n),
      }),
    );
  });
  next();
});

// Health check (ROADMAP item 23). Public, and says only whether the server
// can reach MongoDB: 200 when connected, 503 otherwise, so a health checker
// (such as Railway's) sees a server that's up but can't serve data
app.get("/api/health", (req, res) => {
  const connected = mongoose.connection.readyState === 1;
  res.status(connected ? 200 : 503).json({
    status: connected ? "ok" : "unavailable",
    db: connected ? "connected" : "disconnected",
  });
});

// No trust proxy on purpose. Behind Netlify -> Railway, X-Forwarded-For
// holds Netlify's egress address, not the visitor's, so no hop count gives
// a real per-visitor req.ip. The rate limiters find the visitor's IP from
// Netlify's signed headers instead (shared/middlewares/clientIpKey.js).
app.use(express.json());
app.use(cookieParser());
app.use(
  cors({
    origin: CLIENT_URL,
    credentials: true,
  }),
);

import constantsRoutes from "./shared/constants/constants.routes.js";
import authRoutes from "./domains/auth/auth.routes.js";

import activityRoutes from "./domains/activity/activity.routes.js";
import articleRoutes from "./domains/articles/article.routes.js";
import backgroundRoutes from "./domains/backgrounds/background.routes.js";
import characterRoutes from "./domains/characters/character.routes.js";
import conditionRoutes from "./domains/conditions/condition.routes.js";
import itemRoutes from "./domains/items/item.routes.js";
import powerRoutes from "./domains/powers/power.routes.js";
import professionRoutes from "./domains/professions/profession.routes.js";
import speciesRoutes from "./domains/species/species.routes.js";
import userRoutes from "./domains/users/user.routes.js";

app.use("/api/constants", constantsRoutes);
app.use("/api/auth", authRoutes);

app.use("/api/activity", activityRoutes);
app.use("/api/articles", articleRoutes);
app.use("/api/backgrounds", backgroundRoutes);
app.use("/api/characters", characterRoutes);
app.use("/api/conditions", conditionRoutes);
app.use("/api/items", itemRoutes);
app.use("/api/powers", powerRoutes);
app.use("/api/professions", professionRoutes);
app.use("/api/species", speciesRoutes);
app.use("/api/users", userRoutes);

// Handles every error passed to next(error), mostly from write handlers.
// Must be registered last, and must keep all four parameters: that's how
// Express recognizes an error handler.
// eslint-disable-next-line no-unused-vars
app.use((err, req, res, next) => {
  if (res.headersSent) {
    return next(err);
  }
  // Bad input: failed schema validation or a value of the wrong type
  if (err.name === "ValidationError" || err.name === "CastError") {
    return res.status(400).json({ error: err.message });
  }
  // A unique index rejected the write, e.g. a second power with the same name.
  // keyValue names the field; the value itself isn't echoed back
  if (err.code === 11000) {
    const field = Object.keys(err.keyValue ?? {})[0] ?? "value";
    return res
      .status(409)
      .json({ error: `A record with that ${field} already exists` });
  }
  // Errors that already carry a 4xx status, e.g. a malformed JSON body
  // rejected by express.json(), or a rule in a model's pre("validate") hook
  if (err.status >= 400 && err.status < 500) {
    return res.status(err.status).json({ error: err.message });
  }
  // Anything else is a server failure. Log the details (one JSON line, the
  // stack included), but don't send them
  console.error(
    JSON.stringify({
      time: new Date().toISOString(),
      level: "error",
      event: "unhandled_error",
      method: req.method,
      path: req.originalUrl.split("?")[0],
      message: err?.message,
      stack: err?.stack,
    }),
  );
  res.status(500).json({ error: "Something went wrong" });
});

export default app;
