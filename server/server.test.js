import { describe, it, expect, beforeEach, afterEach } from "vitest";
import { spawn } from "node:child_process";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { fileURLToPath } from "node:url";

// Startup checks in server.js (ROADMAP items 6 and 23), run as a real child
// process. None of these reach a database: each stops before or at connect.

const serverPath = path.join(
  path.dirname(fileURLToPath(import.meta.url)),
  "server.js",
);

// A fresh empty folder per test, used as the working directory, so no real
// .env is picked up unless a test writes one
let cwd;
beforeEach(() => {
  cwd = fs.mkdtempSync(path.join(os.tmpdir(), "rpghub-server-test-"));
});
afterEach(() => {
  fs.rmSync(cwd, { recursive: true, force: true });
});

// Starts server.js with only the given environment variables (plus PATH),
// and resolves with its exit code and every JSON log line it printed
const start = (env) =>
  new Promise((resolve, reject) => {
    const child = spawn(process.execPath, [serverPath], {
      cwd,
      env: { PATH: process.env.PATH, ...env },
    });
    let output = "";
    child.stdout.on("data", (chunk) => (output += chunk));
    child.stderr.on("data", (chunk) => (output += chunk));
    const timer = setTimeout(() => {
      child.kill("SIGKILL");
      reject(new Error(`server.js didn't exit. Output:\n${output}`));
    }, 15_000);
    child.on("exit", (code) => {
      clearTimeout(timer);
      const lines = output
        .split("\n")
        .filter((line) => line.startsWith("{"))
        .map((line) => JSON.parse(line));
      resolve({ code, lines, output });
    });
  });

describe("server.js startup", () => {
  it("refuses to start without JWT_SECRET and PEPPER", async () => {
    const { code, lines } = await start({});

    expect(code).toBe(1);
    expect(lines).toContainEqual(
      expect.objectContaining({
        level: "fatal",
        event: "missing_env",
        missing: ["JWT_SECRET", "PEPPER"],
      }),
    );
  });

  it("in production, also refuses to start without MONGODB_URI", async () => {
    const { code, lines } = await start({
      NODE_ENV: "production",
      JWT_SECRET: "s",
      PEPPER: "p",
    });

    expect(code).toBe(1);
    expect(lines).toContainEqual(
      expect.objectContaining({
        event: "missing_env",
        missing: ["MONGODB_URI"],
      }),
    );
  });

  it("reads .env before the checks (the secrets come only from .env here)", async () => {
    // An unparseable MONGODB_URI fails at connect right away, after the
    // checks have passed
    fs.writeFileSync(
      path.join(cwd, ".env"),
      "JWT_SECRET=from-dotenv\nPEPPER=from-dotenv\nMONGODB_URI=not-a-mongodb-uri\n",
    );

    const { lines } = await start({});

    expect(lines.some((line) => line.event === "missing_env")).toBe(false);
    expect(lines).toContainEqual(
      expect.objectContaining({ event: "db_connect_failed" }),
    );
  });

  it("exits non-zero when the database connection fails", async () => {
    const { code, lines } = await start({
      JWT_SECRET: "s",
      PEPPER: "p",
      MONGODB_URI: "not-a-mongodb-uri",
    });

    expect(code).toBe(1);
    expect(lines).toContainEqual(
      expect.objectContaining({ level: "fatal", event: "db_connect_failed" }),
    );
  });

  it("warns, but keeps going, when NETLIFY_PROXY_SECRET is missing in production", async () => {
    const { lines } = await start({
      NODE_ENV: "production",
      JWT_SECRET: "s",
      PEPPER: "p",
      MONGODB_URI: "not-a-mongodb-uri",
    });

    expect(lines).toContainEqual(
      expect.objectContaining({
        level: "warn",
        event: "missing_env",
        missing: ["NETLIFY_PROXY_SECRET"],
      }),
    );
    // It went on to the connect step instead of stopping
    expect(lines).toContainEqual(
      expect.objectContaining({ event: "db_connect_failed" }),
    );
  });
});
