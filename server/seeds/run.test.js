import { describe, it, expect, beforeEach, afterEach } from "vitest";
import { spawn } from "node:child_process";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { fileURLToPath } from "node:url";

// The guard in run.js, as a real child process. Every case stops before
// connecting, and the addresses don't exist (.invalid never resolves)

const runPath = path.join(
  path.dirname(fileURLToPath(import.meta.url)),
  "run.js",
);

// A fresh empty folder per test, used as the working directory, so a real
// .env is never picked up
let cwd;
beforeEach(() => {
  cwd = fs.mkdtempSync(path.join(os.tmpdir(), "rpghub-seed-test-"));
});
afterEach(() => {
  fs.rmSync(cwd, { recursive: true, force: true });
});

const run = (uri, args = []) =>
  new Promise((resolve, reject) => {
    const child = spawn(process.execPath, [runPath, ...args], {
      cwd,
      env: { PATH: process.env.PATH, MONGODB_URI: uri },
    });
    let output = "";
    child.stdout.on("data", (chunk) => (output += chunk));
    child.stderr.on("data", (chunk) => (output += chunk));
    const timer = setTimeout(() => {
      child.kill("SIGKILL");
      reject(new Error(`run.js didn't exit. Output:\n${output}`));
    }, 15_000);
    child.on("exit", (code) => {
      clearTimeout(timer);
      resolve({ code, output });
    });
  });

describe("npm run seed", () => {
  it.each([
    ["an Atlas address", "mongodb+srv://admin:hunter2@cluster.invalid/live"],
    ["a remote host", "mongodb://admin:hunter2@db.invalid:27017/live"],
    [
      "a list with one remote host",
      "mongodb://admin:hunter2@127.0.0.1:27017,db.invalid:27017/live",
    ],
    [
      "a remote host that looks local",
      "mongodb://admin:hunter2@localhost.invalid/live",
    ],
  ])("refuses %s and never prints the password", async (_label, uri) => {
    const { code, output } = await run(uri);

    expect(code).toBe(1);
    expect(output).toContain("Stopped. Nothing was changed.");
    expect(output).toContain('the database "live" on');
    expect(output).not.toContain("hunter2");
    expect(output).not.toContain("admin");
  });

  it("refuses a remote database confirmed with the wrong name", async () => {
    const { code, output } = await run(
      "mongodb://admin:hunter2@db.invalid:27017/live",
      ["--remote=rpghub"],
    );

    expect(code).toBe(1);
    expect(output).toContain("Stopped. Nothing was changed.");
  });

  it("also reloads the seeds that store the _ids of a named one", async () => {
    const { output } = await run(
      "mongodb://admin:hunter2@db.invalid:27017/live",
      ["powers"],
    );

    expect(output).toContain("wipe and reload powers, species, items, backgrounds, professions\n");
  });

  // A password with an unescaped "/" makes the address unreadable
  it("doesn't print a malformed address", async () => {
    const { code, output } = await run(
      "mongodb://admin:hunt/er2@db.invalid:27017/live",
    );

    expect(code).toBe(1);
    expect(output).toContain("isn't a valid MongoDB address");
    expect(output).not.toContain("hunt");
  });

  it("rejects a name it doesn't know", async () => {
    const { code, output } = await run("mongodb://127.0.0.1:27017/rpghub", [
      "specie",
    ]);

    expect(code).toBe(1);
    expect(output).toContain("Unknown: specie");
  });
});
