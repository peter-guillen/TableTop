import {
  describe,
  it,
  expect,
  vi,
  beforeAll,
  afterAll,
  beforeEach,
  afterEach,
} from "vitest";
import supertest from "supertest";
import jwt from "jsonwebtoken";
import app from "../../app.js";
import User from "./user.model.js";
import RevokedToken from "../auth/revokedToken.model.js";
import PasswordReset from "./passwordReset.model.js";
import ActivityLog from "../activity/activity.model.js";

// PATCH /api/users/me/password (ROADMAP item 15), through the real route,
// service, model and hashing. Only the database calls are replaced.
//
// The limiter counts failed tries per account for the life of this file, so
// each test uses its own user id.

// One server, bound to 127.0.0.1 explicitly (see rateLimit.test.js)
let server;

beforeAll(async () => {
  server = app.listen(0, "127.0.0.1");
  await new Promise((resolve) => server.once("listening", resolve));
});

afterAll(async () => {
  await new Promise((resolve) => server.close(resolve));
});

// The stored account, which requests read and change
let stored;
let nextId = 0;

beforeEach(async () => {
  vi.stubEnv("JWT_SECRET", "test-secret");
  vi.stubEnv("PEPPER", "test-pepper");
  vi.spyOn(RevokedToken, "exists").mockResolvedValue(null);
  vi.spyOn(ActivityLog, "create").mockResolvedValue({});
  vi.spyOn(PasswordReset, "deleteOne").mockResolvedValue({});
  vi.spyOn(User.collection, "insertOne").mockResolvedValue({
    acknowledged: true,
  });
  vi.spyOn(User.collection, "updateOne").mockResolvedValue({
    acknowledged: true,
    matchedCount: 1,
    modifiedCount: 1,
  });

  nextId += 1;
  stored = new User({
    _id: String(nextId).padStart(24, "a"),
    username: "pete",
    email: "pete@example.com",
    password: "old-password",
  });
  await stored.save();

  // checkAuthenticated uses findById().select().lean(); the service awaits
  // findById() itself
  vi.spyOn(User, "findById").mockImplementation(() => ({
    select: () => ({
      lean: async () => ({
        role: stored.role,
        tokenVersion: stored.tokenVersion,
      }),
    }),
    then: (resolve) => resolve(stored),
  }));
});

afterEach(() => {
  vi.restoreAllMocks();
  vi.unstubAllEnvs();
});

const tokenFor = (tv) =>
  jwt.sign({ _id: String(stored._id), tv }, "test-secret", { jwtid: "t1" });

const change = (body, token = tokenFor(0)) =>
  supertest(server)
    .patch("/api/users/me/password")
    .set("Cookie", `token=${token}`)
    .send(body);

describe("PATCH /api/users/me/password", () => {
  it("changes the password and returns no user data", async () => {
    const res = await change({
      currentPassword: "old-password",
      newPassword: "new-password",
    });

    expect(res.status).toBe(200);
    expect(res.body).toEqual({ success: true });
    expect(await stored.comparePassword("new-password")).toBe(true);
    expect(await stored.comparePassword("old-password")).toBe(false);
    // Ordinary user activity, like profile edits
    expect(ActivityLog.create).not.toHaveBeenCalled();
  });

  it("ends every older session but keeps this browser logged in", async () => {
    const oldToken = tokenFor(0);
    const res = await change(
      { currentPassword: "old-password", newPassword: "new-password" },
      oldToken,
    );

    const cookie = res.headers["set-cookie"][0];
    expect(cookie).toContain("HttpOnly");
    expect(cookie).toContain("SameSite=Lax");
    const newToken = cookie.split(";")[0].replace("token=", "");

    // An empty request: 401 means the session ended, 400 that it got through
    const statusWith = async (token) =>
      (
        await supertest(server)
          .patch("/api/users/me/password")
          .set("Cookie", `token=${token}`)
          .send({})
      ).status;
    expect(await statusWith(oldToken)).toBe(401);
    expect(await statusWith(newToken)).toBe(400);
  });

  it("answers 400, not 401, for a wrong current password", async () => {
    const res = await change({
      currentPassword: "not-it",
      newPassword: "new-password",
    });

    expect(res.status).toBe(400);
    expect(res.body).toEqual({ error: "Current password is incorrect" });
    expect(res.headers["set-cookie"]).toBeUndefined();
    expect(stored.tokenVersion).toBe(0);
    expect(await stored.comparePassword("old-password")).toBe(true);
  });

  it("applies the signup length limits to the new password", async () => {
    const short = await change({
      currentPassword: "old-password",
      newPassword: "short",
    });
    expect(short.status).toBe(400);
    expect(short.body.error).toBe("Password must be at least 8 characters");

    const long = await change({
      currentPassword: "old-password",
      newPassword: "x".repeat(129),
    });
    expect(long.status).toBe(400);
    expect(long.body.error).toBe("Password must be at most 128 characters");
  });

  it("answers 400 when a password is missing or isn't text", async () => {
    for (const body of [
      {},
      { currentPassword: "old-password" },
      { currentPassword: { $ne: "" }, newPassword: "new-password" },
    ]) {
      const res = await change(body);
      expect(res.status).toBe(400);
      expect(res.body.error).toBe("Current and new passwords are required");
    }
  });

  it("refuses the demo account, even with the right password", async () => {
    stored.email = "demo@rpghub.example";

    const res = await change({
      currentPassword: "old-password",
      newPassword: "new-password",
    });

    expect(res.status).toBe(403);
    expect(res.body.error).toBe("The demo account's password can't be changed");
    expect(await stored.comparePassword("old-password")).toBe(true);
  });

  it("answers 401 when logged out", async () => {
    const res = await supertest(server)
      .patch("/api/users/me/password")
      .send({ currentPassword: "old-password", newPassword: "new-password" });

    expect(res.status).toBe(401);
  });

  it("blocks a 6th try after 5 failures, even with the right password", async () => {
    for (let i = 0; i < 5; i++) {
      const res = await change({
        currentPassword: `guess-${i}`,
        newPassword: "new-password",
      });
      expect(res.status).toBe(400);
    }

    const res = await change({
      currentPassword: "old-password",
      newPassword: "new-password",
    });

    expect(res.status).toBe(429);
    expect(res.body.error).toBe(
      "Too many failed attempts. Try again in 15 minutes.",
    );
    expect(await stored.comparePassword("old-password")).toBe(true);
  });
});
