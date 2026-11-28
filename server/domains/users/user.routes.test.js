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
import jwt from "jsonwebtoken";
import app from "../../app.js";
import User from "./user.model.js";
import RevokedToken from "../auth/revokedToken.model.js";
import { logAction } from "../../shared/utils/logger.js";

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

// The activity log would wait on a database these tests don't have
vi.mock("../../shared/utils/logger.js", () => ({ logAction: vi.fn() }));

// These go through the real route and the real Mongoose validation. Only
// User.prototype.save is replaced where a test needs the database's answer.
afterEach(() => {
  vi.restoreAllMocks();
  vi.clearAllMocks();
  vi.unstubAllEnvs();
});

describe("POST /api/users/register", () => {
  it("returns 400 instead of crashing when the body is empty", async () => {
    const res = await request(server).post("/api/users/register").send({});

    expect(res.status).toBe(400);
    expect(res.body.error).toContain("username");
    expect(res.body.error).toContain("email");
    expect(res.body.error).toContain("password");
  });

  it("returns 400 when only some fields are sent", async () => {
    const res = await request(server)
      .post("/api/users/register")
      .send({ email: "someone@example.com" });

    expect(res.status).toBe(400);
    expect(res.body.error).toContain("username");
    expect(res.body.error).toContain("password");
  });

  it("returns 409 naming the email when it's already registered", async () => {
    vi.spyOn(User.prototype, "save").mockRejectedValue({
      code: 11000,
      keyValue: { email: "someone@example.com" },
    });

    const res = await request(server).post("/api/users/register").send({
      username: "someone",
      email: "someone@example.com",
      password: "a-password",
    });

    expect(res.status).toBe(409);
    expect(res.body).toEqual({ error: "That email is already registered" });
  });

  it("returns 409 naming the username when it's taken (any case)", async () => {
    vi.spyOn(User.prototype, "save").mockRejectedValue({
      code: 11000,
      keyValue: { username: "Someone" },
    });

    const res = await request(server).post("/api/users/register").send({
      username: "Someone",
      email: "other@example.com",
      password: "a-password",
    });

    expect(res.status).toBe(409);
    expect(res.body).toEqual({ error: "That username is taken" });
  });

  it("returns 400 for a password shorter than 8 characters, before saving", async () => {
    const save = vi.spyOn(User.prototype, "save");

    const res = await request(server).post("/api/users/register").send({
      username: "someone",
      email: "someone@example.com",
      password: "short",
    });

    expect(res.status).toBe(400);
    expect(res.body).toEqual({
      error: "Password must be at least 8 characters",
    });
    expect(save).not.toHaveBeenCalled();
  });

  it("returns 400 for a password longer than 128 characters", async () => {
    const res = await request(server).post("/api/users/register").send({
      username: "someone",
      email: "someone@example.com",
      password: "x".repeat(129),
    });

    expect(res.status).toBe(400);
    expect(res.body).toEqual({
      error: "Password must be at most 128 characters",
    });
  });

  it("returns 500 without exposing the error when the database fails", async () => {
    vi.spyOn(User.prototype, "save").mockRejectedValue(
      new Error("connection lost"),
    );

    const res = await request(server).post("/api/users/register").send({
      username: "someone",
      email: "someone@example.com",
      password: "a-password",
    });

    expect(res.status).toBe(500);
    expect(res.body).toEqual({ error: "Registration failed" });
  });

  it("returns 201 as a user, without the password, ignoring a role in the request", async () => {
    vi.spyOn(User.prototype, "save").mockResolvedValue();
    vi.stubEnv("JWT_SECRET", "test-secret");

    const res = await request(server).post("/api/users/register").send({
      username: "someone",
      email: "someone@example.com",
      password: "a-password",
      role: "admin",
    });

    expect(res.status).toBe(201);
    expect(res.body.username).toBe("someone");
    expect(res.body.role).toBe("user");
    expect(res.body.password).toBeUndefined();

    // Signups are ordinary user activity and stay out of the activity log
    expect(logAction).not.toHaveBeenCalled();
  });

  it("logs the new user in by setting the token cookie", async () => {
    vi.spyOn(User.prototype, "save").mockResolvedValue();
    vi.stubEnv("JWT_SECRET", "test-secret");

    const res = await request(server).post("/api/users/register").send({
      username: "someone",
      email: "someone@example.com",
      password: "a-password",
    });

    const cookie = res.headers["set-cookie"]?.[0] ?? "";
    expect(cookie).toMatch(/^token=/);
    expect(cookie).toContain("HttpOnly");

    const token = cookie.split(";")[0].replace("token=", "");
    const decoded = jwt.verify(token, "test-secret");
    expect(decoded._id).toBe(res.body._id);
    expect(decoded.role).toBe("user");
  });

  it("sets the same first-party cookie as login in production", async () => {
    vi.spyOn(User.prototype, "save").mockResolvedValue();
    vi.stubEnv("JWT_SECRET", "test-secret");
    vi.stubEnv("NODE_ENV", "production");

    const res = await request(server).post("/api/users/register").send({
      username: "someone",
      email: "someone@example.com",
      password: "a-password",
    });

    const cookie = res.headers["set-cookie"]?.[0] ?? "";
    expect(cookie).toContain("HttpOnly");
    expect(cookie).toContain("Secure");
    expect(cookie).toContain("SameSite=Lax");
  });
});

describe("user admin routes: errors get a response instead of crashing", () => {
  it("GET /api/users returns 500 when the database fails", async () => {
    vi.stubEnv("JWT_SECRET", "test-secret");
    vi.spyOn(RevokedToken, "exists").mockResolvedValue(null);
    vi.spyOn(User, "findById").mockReturnValue({
      select: () => ({ lean: async () => ({ role: "admin", tokenVersion: 0 }) }),
    });
    const token = jwt.sign({ _id: "6a580c1ec136c681a00e62c5", tv: 0 }, "test-secret", {
      jwtid: "t1",
    });
    vi.spyOn(User, "find").mockReturnValue({
      select: () => ({ lean: () => Promise.reject(new Error("connection lost")) }),
    });

    const res = await request(server)
      .get("/api/users")
      .set("Cookie", `token=${token}`);

    expect(res.status).toBe(500);
    expect(res.body).toEqual({ error: "Failed to load users" });
  });

  it("DELETE /api/users/:id with a malformed id returns 404", async () => {
    vi.stubEnv("JWT_SECRET", "test-secret");
    vi.spyOn(RevokedToken, "exists").mockResolvedValue(null);
    vi.spyOn(User, "findById").mockReturnValue({
      select: () => ({ lean: async () => ({ role: "admin", tokenVersion: 0 }) }),
    });
    const token = jwt.sign({ _id: "6a580c1ec136c681a00e62c5", tv: 0 }, "test-secret", {
      jwtid: "t1",
    });

    const res = await request(server)
      .delete("/api/users/not-an-id")
      .set("Cookie", `token=${token}`);

    expect(res.status).toBe(404);
    expect(res.body).toEqual({ error: "Invalid ID" });
  });

  it("DELETE /api/users/:id returns 404 (not 400) when the user doesn't exist", async () => {
    vi.stubEnv("JWT_SECRET", "test-secret");
    vi.spyOn(RevokedToken, "exists").mockResolvedValue(null);
    // findById serves both checkAuthenticated (the admin) and the service
    // (the target), so answer by id
    vi.spyOn(User, "findById").mockImplementation((id) => ({
      select: () => ({
        lean: async () =>
          String(id) === "6a580c1ec136c681a00e62c5"
            ? { role: "admin", tokenVersion: 0 }
            : null,
      }),
    }));
    const token = jwt.sign({ _id: "6a580c1ec136c681a00e62c5", tv: 0 }, "test-secret", {
      jwtid: "t1",
    });
    const findByIdAndDelete = vi.spyOn(User, "findByIdAndDelete");

    const res = await request(server)
      .delete("/api/users/6a580c1ec136c681a00e62c6")
      .set("Cookie", `token=${token}`);

    expect(res.status).toBe(404);
    expect(res.body).toEqual({ error: "User Not Found!" });
    expect(findByIdAndDelete).not.toHaveBeenCalled();
  });

  it("DELETE /api/users/:id on the admin's own account returns 400", async () => {
    vi.stubEnv("JWT_SECRET", "test-secret");
    vi.spyOn(RevokedToken, "exists").mockResolvedValue(null);
    vi.spyOn(User, "findById").mockReturnValue({
      select: () => ({ lean: async () => ({ role: "admin", tokenVersion: 0 }) }),
    });
    const token = jwt.sign({ _id: "6a580c1ec136c681a00e62c5", tv: 0 }, "test-secret", {
      jwtid: "t1",
    });
    const findByIdAndDelete = vi.spyOn(User, "findByIdAndDelete");

    const res = await request(server)
      .delete("/api/users/6a580c1ec136c681a00e62c5")
      .set("Cookie", `token=${token}`);

    expect(res.status).toBe(400);
    expect(res.body).toEqual({ error: "You cannot delete your own account" });
    expect(findByIdAndDelete).not.toHaveBeenCalled();
  });

  it("PATCH /api/users/:id/role on the admin's own account returns 400", async () => {
    vi.stubEnv("JWT_SECRET", "test-secret");
    vi.spyOn(RevokedToken, "exists").mockResolvedValue(null);
    vi.spyOn(User, "findById").mockReturnValue({
      select: () => ({ lean: async () => ({ role: "admin", tokenVersion: 0 }) }),
    });
    const token = jwt.sign({ _id: "6a580c1ec136c681a00e62c5", tv: 0 }, "test-secret", {
      jwtid: "t1",
    });
    const findByIdAndUpdate = vi.spyOn(User, "findByIdAndUpdate");

    const res = await request(server)
      .patch("/api/users/6a580c1ec136c681a00e62c5/role")
      .set("Cookie", `token=${token}`)
      .send({ role: "user" });

    expect(res.status).toBe(400);
    expect(res.body).toEqual({ error: "You cannot change your own role" });
    expect(findByIdAndUpdate).not.toHaveBeenCalled();
  });
});
