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
      .send({ email: "demo@rpg.com", password: "demo" });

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
      .send({ email: "demo@rpg.com", password: "demo" });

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
      .send({ email: "demo@rpg.com", password: "demo" });

    expect(res.status).toBe(500);
    expect(res.body).toEqual({ error: "Something went wrong" });
    expect(JSON.stringify(res.body)).not.toContain("secret");
    expect(console.error).toHaveBeenCalled();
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
