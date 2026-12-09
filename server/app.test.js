import {
  describe,
  it,
  expect,
  vi,
  beforeAll,
  afterAll,
  afterEach,
} from "vitest";
import request from "supertest";
import mongoose from "mongoose";
import app from "./app.js";
import User from "./domains/users/user.model.js";

// One server per file, bound to 127.0.0.1 explicitly. supertest(app) listens
// on all interfaces but connects to 127.0.0.1, and on macOS another process
// (say, a test run in another checkout) can hold 127.0.0.1 on the same port
// and answer instead, which shows up as a stray 404.
let server;

beforeAll(async () => {
  server = app.listen(0, "127.0.0.1");
  await new Promise((resolve) => server.once("listening", resolve));
});

afterAll(async () => {
  await new Promise((resolve) => server.close(resolve));
});

// The error handler at the end of app.js
afterEach(() => {
  vi.restoreAllMocks();
});

describe("error handler", () => {
  it("returns 400 JSON for a malformed JSON body", async () => {
    const res = await request(server)
      .post("/api/auth/login")
      .set("Content-Type", "application/json")
      .send('{"email": ');

    expect(res.status).toBe(400);
    expect(res.headers["content-type"]).toMatch(/application\/json/);
    expect(res.body.error).toBeTruthy();
  });

  it("returns 409 naming the field when a unique index rejects a write", async () => {
    vi.spyOn(User, "findOne").mockRejectedValue(
      Object.assign(new Error("E11000 duplicate key error ... secret"), {
        code: 11000,
        keyValue: { name: "Firebolt" },
      }),
    );

    const res = await request(server)
      .post("/api/auth/login")
      .send({ email: "demo@rpghub.example", password: "demo" });

    expect(res.status).toBe(409);
    expect(res.body).toEqual({
      error: "A record with that name already exists",
    });
    expect(JSON.stringify(res.body)).not.toContain("secret");
  });

  it("returns 400 with the message for an error carrying a 4xx status", async () => {
    // How a model's pre("validate") rule reports bad input
    vi.spyOn(User, "findOne").mockRejectedValue(
      Object.assign(new Error("Spell documents require a school"), {
        status: 400,
      }),
    );

    const res = await request(server)
      .post("/api/auth/login")
      .send({ email: "demo@rpghub.example", password: "demo" });

    expect(res.status).toBe(400);
    expect(res.body).toEqual({ error: "Spell documents require a school" });
  });

  it("returns 500 JSON without the internal message for a server failure", async () => {
    vi.spyOn(console, "error").mockImplementation(() => {});
    vi.spyOn(User, "findOne").mockRejectedValue(
      new Error("secret connection string in this message"),
    );

    const res = await request(server)
      .post("/api/auth/login")
      .send({ email: "demo@rpghub.example", password: "demo" });

    expect(res.status).toBe(500);
    expect(res.body).toEqual({ error: "Something went wrong" });
    expect(JSON.stringify(res.body)).not.toContain("secret");
    // One JSON line with the details, which stay in the log
    const line = JSON.parse(console.error.mock.calls.at(-1)[0]);
    expect(line).toMatchObject({
      level: "error",
      event: "unhandled_error",
      method: "POST",
      path: "/api/auth/login",
      message: "secret connection string in this message",
    });
    expect(line.stack).toContain("Error: secret connection string");
  });
});

describe("GET /api/health", () => {
  it("answers 200 when MongoDB is connected", async () => {
    vi.spyOn(mongoose.connection, "readyState", "get").mockReturnValue(1);

    const res = await request(server).get("/api/health");

    expect(res.status).toBe(200);
    expect(res.body).toEqual({ status: "ok", db: "connected" });
  });

  it("answers 503 when MongoDB isn't connected", async () => {
    // 0 = disconnected
    vi.spyOn(mongoose.connection, "readyState", "get").mockReturnValue(0);

    const res = await request(server).get("/api/health");

    expect(res.status).toBe(503);
    expect(res.body).toEqual({ status: "unavailable", db: "disconnected" });
  });
});

describe("request log", () => {
  it("writes one JSON line per request, without the query string", async () => {
    const log = vi.spyOn(console, "log").mockImplementation(() => {});

    await request(server).get("/api/nothing-here?email=someone@example.com");

    const lines = log.mock.calls.map(([text]) => JSON.parse(text));
    const line = lines.find((entry) => entry.event === "request");
    expect(line).toMatchObject({
      level: "info",
      method: "GET",
      path: "/api/nothing-here",
      status: 404,
    });
    expect(typeof line.ms).toBe("number");
    expect(typeof line.time).toBe("string");
    expect(JSON.stringify(lines)).not.toContain("someone@example.com");
  });

  it("skips health checks", async () => {
    const log = vi.spyOn(console, "log").mockImplementation(() => {});

    await request(server).get("/api/health");

    expect(log).not.toHaveBeenCalled();
  });
});

describe("security headers", () => {
  it("sends helmet's headers and hides x-powered-by", async () => {
    // Malformed JSON is answered by express.json() before any database call
    const res = await request(server)
      .post("/api/auth/login")
      .set("Content-Type", "application/json")
      .send('{"email": ');

    expect(res.headers["x-powered-by"]).toBeUndefined();
    expect(res.headers["x-content-type-options"]).toBe("nosniff");
    expect(res.headers["strict-transport-security"]).toBeTruthy();
  });
});
