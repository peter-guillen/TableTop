import { afterAll, beforeAll, describe, expect, it, vi } from "vitest";
import mongoose from "mongoose";
import request from "supertest";
import app from "../app.js";
import User from "../domains/users/user.model.js";
import ActivityLog from "../domains/activity/activity.model.js";

// Real app, real MongoDB, nothing replaced. The address is written out, with
// no override: the tests empty this database
let server;
let moderator;

beforeAll(async () => {
  vi.spyOn(console, "log").mockImplementation(() => {});
  await mongoose.connect("mongodb://127.0.0.1:27017/rpghub_test");
  await mongoose.connection.dropDatabase();
  await mongoose.syncIndexes();
  server = app.listen(0, "127.0.0.1");

  const user = await User.create({
    username: "Mod",
    email: "mod@example.com",
    password: "a-good-password",
    role: "moderator",
  });
  moderator = request.agent(server);
  await moderator
    .post("/api/auth/login")
    .send({ email: "mod@example.com", password: "a-good-password" });

  // 60 entries saved at the same moment, so only _id can put them in order.
  // The last one is by a user who no longer exists
  const createdAt = new Date("2026-01-01T00:00:00Z");
  await ActivityLog.insertMany(
    Array.from({ length: 60 }, (_, i) => ({
      userId: i === 59 ? new mongoose.Types.ObjectId() : user._id,
      action: "Updated Power",
      target: "Power",
      metadata: {
        before: { name: `Old ${i}`, secret: "not for the log page" },
        after: i === 0 ? null : { name: `Power ${i}` },
      },
      createdAt,
      updatedAt: createdAt,
    })),
  );
});

afterAll(async () => {
  server.close();
  await mongoose.disconnect();
});

describe("GET /api/activity", () => {
  it("pages through every entry once, newest first", async () => {
    const names = [];
    for (const page of [1, 2, 3]) {
      const { body } = await moderator.get(`/api/activity?page=${page}`);
      expect(body).toMatchObject({ page, totalPages: 3, total: 60 });
      names.push(...body.logs.map((log) => log.name));
    }

    // The oldest entry has no "after" (a delete), so it shows the old name
    expect(names).toEqual([
      ...Array.from({ length: 59 }, (_, i) => `Power ${59 - i}`),
      "Old 0",
    ]);
  });

  it("shows the username and no other part of the saved records", async () => {
    const { body, text } = await moderator.get("/api/activity?limit=2");

    expect(body.logs[0].userId).toBeNull();
    expect(body.logs[1].userId.username).toBe("Mod");
    expect(body.logs[1].userId).not.toHaveProperty("email");
    expect(body.logs[1]).not.toHaveProperty("metadata");
    expect(text).not.toContain("not for the log page");
  });
});

describe("indexes in the database", () => {
  it.each([
    ["User", { email: 1 }, { unique: true }],
    ["User", { username: 1 }, { unique: true }],
    ["Character", { userId: 1 }, {}],
    ["ActivityLog", { createdAt: -1, _id: -1 }, {}],
    ["RevokedToken", { jti: 1 }, { unique: true }],
    // Has MongoDB delete the entry once the token has expired
    ["RevokedToken", { expiresAt: 1 }, { expireAfterSeconds: 0 }],
  ])("%s has %o", async (model, key, options) => {
    const indexes = await mongoose.model(model).collection.indexes();

    expect(indexes).toContainEqual(expect.objectContaining({ key, ...options }));
  });
});
