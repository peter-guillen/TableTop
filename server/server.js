// Load .env before anything reads process.env. ESM runs imports in order,
// and app.js reads CLIENT_URL as soon as it's imported, so this has to be
// the first import (dotenv.config() further down ran too late)
import "dotenv/config";
import mongoose from "mongoose";
import app from "./app.js";

// Logs are JSON lines through console (ROADMAP item 23): one object per
// line, with time, level and event first, so Railway's log search can filter
// on any field

const PORT = process.env.PORT || 1234;
const isProduction = process.env.NODE_ENV === "production";

// Startup checks (ROADMAP item 6). Without JWT_SECRET no login can be
// signed or checked, and without PEPPER no password can be hashed or
// checked, so refuse to start instead of failing on the first request
const missing = ["JWT_SECRET", "PEPPER"].filter((name) => !process.env[name]);
if (isProduction && !process.env.MONGODB_URI) {
  missing.push("MONGODB_URI");
}
if (missing.length > 0) {
  console.error(
    JSON.stringify({
      time: new Date().toISOString(),
      level: "fatal",
      event: "missing_env",
      missing,
      message: `Refusing to start: ${missing.join(", ")} not set`,
    }),
  );
  process.exit(1);
}

// A warning, not a crash: without the secret the site still works, but the
// login and signup rate limits can't tell visitors apart behind Netlify, so
// all of them share one allowance (shared/middlewares/clientIpKey.js)
if (isProduction && !process.env.NETLIFY_PROXY_SECRET) {
  console.warn(
    JSON.stringify({
      time: new Date().toISOString(),
      level: "warn",
      event: "missing_env",
      missing: ["NETLIFY_PROXY_SECRET"],
      message:
        "NETLIFY_PROXY_SECRET is not set: login and signup rate limits will treat every visitor as one. Set it to the same value on Railway and Netlify.",
    }),
  );
}

const MONGODB_URI =
  process.env.MONGODB_URI || "mongodb://127.0.0.1:27017/rpghub";

// After the first connect, Mongoose reconnects on its own. These lines show
// when that happens; /api/health answers 503 while it's disconnected
mongoose.connection.on("disconnected", () => {
  console.warn(
    JSON.stringify({
      time: new Date().toISOString(),
      level: "warn",
      event: "db_disconnected",
    }),
  );
});
mongoose.connection.on("reconnected", () => {
  console.log(
    JSON.stringify({
      time: new Date().toISOString(),
      level: "info",
      event: "db_reconnected",
    }),
  );
});

try {
  await mongoose.connect(MONGODB_URI);
} catch (error) {
  // Exit non-zero so Railway sees a failed start and restarts or alerts,
  // instead of a process that's up but never listening
  console.error(
    JSON.stringify({
      time: new Date().toISOString(),
      level: "fatal",
      event: "db_connect_failed",
      message: error.message,
    }),
  );
  process.exit(1);
}
console.log(
  JSON.stringify({
    time: new Date().toISOString(),
    level: "info",
    event: "db_connected",
  }),
);

const server = app.listen(PORT, () => {
  console.log(
    JSON.stringify({
      time: new Date().toISOString(),
      level: "info",
      event: "listening",
      port: Number(PORT),
    }),
  );
});

// Clean shutdown. Railway sends SIGTERM before replacing the container on a
// redeploy (Ctrl+C sends SIGINT locally): stop taking new connections, let
// requests in flight finish, close MongoDB, then exit. If that takes longer
// than 10 seconds, exit anyway
let shuttingDown = false;
const shutDown = (signal) => {
  if (shuttingDown) return;
  shuttingDown = true;
  console.log(
    JSON.stringify({
      time: new Date().toISOString(),
      level: "info",
      event: "shutdown_started",
      signal,
    }),
  );
  setTimeout(() => {
    console.error(
      JSON.stringify({
        time: new Date().toISOString(),
        level: "error",
        event: "shutdown_timeout",
        message: "Requests still open after 10 seconds, exiting anyway",
      }),
    );
    process.exit(1);
  }, 10_000).unref();

  server.close(async () => {
    await mongoose.disconnect();
    console.log(
      JSON.stringify({
        time: new Date().toISOString(),
        level: "info",
        event: "shutdown_complete",
      }),
    );
    process.exit(0);
  });
  // Keep-alive connections with no request in flight would hold close() open
  server.closeIdleConnections();
};
process.on("SIGTERM", () => shutDown("SIGTERM"));
process.on("SIGINT", () => shutDown("SIGINT"));
