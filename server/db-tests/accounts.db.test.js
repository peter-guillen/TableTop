import { afterAll, beforeAll, beforeEach, describe, expect, it, vi } from "vitest";
import mongoose from "mongoose";
import request from "supertest";
import app from "../app.js";
import User from "../domains/users/user.model.js";
import RevokedToken from "../domains/auth/revokedToken.model.js";
import PasswordReset from "../domains/users/passwordReset.model.js";
import ActivityLog from "../domains/activity/activity.model.js";

// Real app, real MongoDB, nothing replaced. The address is written out, with
// no override: the tests empty this database
let server;

beforeAll(async () => {
  vi.spyOn(console, "log").mockImplementation(() => {});
  await mongoose.connect("mongodb://127.0.0.1:27017/rpghub_test");
  await mongoose.connection.dropDatabase();
  // The drop removed the unique indexes these tests are about
  await User.syncIndexes();
  await RevokedToken.syncIndexes();
  await PasswordReset.syncIndexes();
  server = app.listen(0, "127.0.0.1");
});

afterAll(async () => {
  server.close();
  await mongoose.disconnect();
});

beforeEach(async () => {
  await User.deleteMany({});
  await RevokedToken.deleteMany({});
  await PasswordReset.deleteMany({});
  await ActivityLog.deleteMany({});
});

describe("signup", () => {
  // The app allows 5 successful signups per hour, so the tests outside this
  // block save users directly
  it("saves a hashed password and logs the new user in", async () => {
    const agent = request.agent(server);
    const response = await agent.post("/api/users/register").send({
      username: "Robin",
      email: " Robin@Example.com ",
      password: "a-good-password",
      role: "admin",
    });

    expect(response.status).toBe(201);
    const saved = await User.findOne({ email: "robin@example.com" }).lean();
    expect(saved.role).toBe("user");
    expect(saved.password).not.toContain("a-good-password");

    const me = await agent.get("/api/auth/me");
    expect(me.status).toBe(200);
    expect(me.body.username).toBe("Robin");
    expect(me.body).not.toHaveProperty("password");
  });

  it("refuses an email or username that is taken, whatever the capitals", async () => {
    await User.create({
      username: "Robin",
      email: "robin@example.com",
      password: "a-good-password",
    });

    const sameEmail = await request(server).post("/api/users/register").send({
      username: "Someone",
      email: "ROBIN@example.com",
      password: "a-good-password",
    });
    expect(sameEmail.status).toBe(409);
    expect(sameEmail.body.error).toBe("That email is already registered");

    const sameName = await request(server).post("/api/users/register").send({
      username: "rObIn",
      email: "other@example.com",
      password: "a-good-password",
    });
    expect(sameName.status).toBe(409);
    expect(sameName.body.error).toBe("That username is taken");

    expect(await User.countDocuments()).toBe(1);
  });

  it("creates one account when the same signup arrives twice at once", async () => {
    const signup = {
      username: "Robin",
      email: "robin@example.com",
      password: "a-good-password",
    };
    const responses = await Promise.all([
      request(server).post("/api/users/register").send(signup),
      request(server).post("/api/users/register").send(signup),
    ]);

    expect(responses.map((r) => r.status).sort()).toEqual([201, 409]);
    expect(await User.countDocuments()).toBe(1);
  });
});

describe("sessions", () => {
  beforeEach(async () => {
    await User.create({
      username: "Robin",
      email: "robin@example.com",
      password: "a-good-password",
    });
  });

  it("logs in with the right password only", async () => {
    const wrong = await request(server)
      .post("/api/auth/login")
      .send({ email: "robin@example.com", password: "a-bad-password" });
    expect(wrong.status).toBe(401);

    const right = await request(server)
      .post("/api/auth/login")
      .send({ email: "Robin@Example.com ", password: "a-good-password" });
    expect(right.status).toBe(200);
  });

  // An object instead of text would make MongoDB match any user
  it("doesn't let a query object through as the email", async () => {
    const response = await request(server)
      .post("/api/auth/login")
      .send({ email: { $gt: "" }, password: "a-good-password" });
    expect(response.status).toBe(401);
  });

  it("ends only this device's session on logout, even for a copied cookie", async () => {
    const login = { email: "robin@example.com", password: "a-good-password" };
    const laptop = await request(server).post("/api/auth/login").send(login);
    const phone = await request(server).post("/api/auth/login").send(login);
    const laptopCookie = laptop.headers["set-cookie"][0].split(";")[0];
    const phoneCookie = phone.headers["set-cookie"][0].split(";")[0];

    // Twice: logging out again with the same token isn't an error
    for (let i = 0; i < 2; i++) {
      const logout = await request(server)
        .post("/api/auth/logout")
        .set("Cookie", laptopCookie);
      expect(logout.status).toBe(200);
    }
    expect(await RevokedToken.countDocuments()).toBe(1);

    const laptopMe = await request(server)
      .get("/api/auth/me")
      .set("Cookie", laptopCookie);
    const phoneMe = await request(server)
      .get("/api/auth/me")
      .set("Cookie", phoneCookie);
    expect(laptopMe.status).toBe(401);
    expect(phoneMe.status).toBe(200);
  });

  it("ends every other session on a password change", async () => {
    const login = { email: "robin@example.com", password: "a-good-password" };
    const laptop = request.agent(server);
    const phone = request.agent(server);
    await laptop.post("/api/auth/login").send(login);
    await phone.post("/api/auth/login").send(login);

    const change = await laptop.patch("/api/users/me/password").send({
      currentPassword: "a-good-password",
      newPassword: "a-new-password",
    });
    expect(change.status).toBe(200);

    expect((await laptop.get("/api/auth/me")).status).toBe(200);
    expect((await phone.get("/api/auth/me")).status).toBe(401);
    expect(
      (await request(server).post("/api/auth/login").send(login)).status,
    ).toBe(401);
    expect(
      (
        await request(server)
          .post("/api/auth/login")
          .send({ ...login, password: "a-new-password" })
      ).status,
    ).toBe(200);
  });

  it("applies a role change and a delete on the user's next request", async () => {
    await User.create({
      username: "Admin",
      email: "admin@example.com",
      password: "admin-password",
      role: "admin",
    });
    const admin = request.agent(server);
    await admin
      .post("/api/auth/login")
      .send({ email: "admin@example.com", password: "admin-password" });
    const robin = request.agent(server);
    await robin
      .post("/api/auth/login")
      .send({ email: "robin@example.com", password: "a-good-password" });
    const { _id } = await User.findOne({ username: "Robin" });

    expect((await robin.get("/api/articles/manage")).status).toBe(403);
    const promote = await admin
      .patch(`/api/users/${_id}/role`)
      .send({ role: "editor" });
    expect(promote.status).toBe(200);
    expect((await robin.get("/api/articles/manage")).status).toBe(200);

    const badRole = await admin
      .patch(`/api/users/${_id}/role`)
      .send({ role: "emperor" });
    expect(badRole.status).toBe(400);

    expect((await admin.delete(`/api/users/${_id}`)).status).toBe(200);
    expect((await robin.get("/api/auth/me")).status).toBe(401);
  });
});

describe("password reset links", () => {
  let admin;
  let robin;
  let url;

  beforeEach(async () => {
    await User.create({
      username: "Admin",
      email: "admin@example.com",
      password: "admin-password",
      role: "admin",
    });
    robin = await User.create({
      username: "Robin",
      email: "robin@example.com",
      password: "a-forgotten-one",
    });
    admin = request.agent(server);
    await admin
      .post("/api/auth/login")
      .send({ email: "admin@example.com", password: "admin-password" });
    url = `/api/users/${robin._id}/password-reset`;
  });

  it("set a new password once, and end every session", async () => {
    const phone = request.agent(server);
    await phone
      .post("/api/auth/login")
      .send({ email: "robin@example.com", password: "a-forgotten-one" });

    const link = await admin.post(url);
    expect(link.status).toBe(201);
    const hours = (new Date(link.body.expiresAt) - Date.now()) / 3_600_000;
    expect(hours).toBeGreaterThan(23.9);
    expect(hours).toBeLessThanOrEqual(24);

    // Neither the database nor the log holds a working link
    const { token } = link.body;
    const stored = await PasswordReset.findOne({}).lean();
    expect(JSON.stringify(stored)).not.toContain(token);
    const logs = await ActivityLog.find({}).lean();
    expect(logs.map((log) => log.action)).toEqual([
      "Created Password Reset Link",
    ]);
    expect(logs[0].metadata).toEqual({
      before: null,
      after: { username: "Robin", role: "user" },
    });

    // A password that is too short doesn't use the link up
    const short = await request(server)
      .post("/api/users/password-reset")
      .send({ token, newPassword: "short" });
    expect(short.status).toBe(400);
    expect(short.body.error).toBe("Password must be at least 8 characters");

    const reset = await request(server)
      .post("/api/users/password-reset")
      .send({ token, newPassword: "a-fresh-password" });
    expect(reset.status).toBe(200);
    expect(reset.body).toEqual({ success: true });
    expect(reset.headers["set-cookie"][0]).toMatch(/^token=;/);

    expect((await phone.get("/api/auth/me")).status).toBe(401);
    for (const [password, status] of [
      ["a-forgotten-one", 401],
      ["a-fresh-password", 200],
    ]) {
      const login = await request(server)
        .post("/api/auth/login")
        .send({ email: "robin@example.com", password });
      expect(login.status).toBe(status);
    }

    const again = await request(server)
      .post("/api/users/password-reset")
      .send({ token, newPassword: "another-password" });
    expect(again.status).toBe(400);
    expect(again.body.error).toBe(
      "This reset link has expired or was already used. Ask an admin for a new one.",
    );
  });

  it("work for only one of two requests sent together", async () => {
    const { token } = (await admin.post(url)).body;
    const answers = await Promise.all(
      ["first-password", "second-password"].map((newPassword) =>
        request(server)
          .post("/api/users/password-reset")
          .send({ token, newPassword }),
      ),
    );
    expect(answers.map((answer) => answer.status).sort()).toEqual([200, 400]);
  });

  it("stop working when expired, replaced, or the password is changed", async () => {
    const use = (token) =>
      request(server)
        .post("/api/users/password-reset")
        .send({ token, newPassword: "a-fresh-password" });

    const replaced = (await admin.post(url)).body.token;
    const expired = (await admin.post(url)).body.token;
    expect(await PasswordReset.countDocuments()).toBe(1);
    expect((await use(replaced)).status).toBe(400);

    // MongoDB can take a minute to delete an expired link, so the date counts
    await PasswordReset.updateOne(
      {},
      { $set: { expiresAt: new Date(Date.now() - 1000) } },
    );
    expect((await use(expired)).status).toBe(400);

    const unneeded = (await admin.post(url)).body.token;
    const agent = request.agent(server);
    await agent
      .post("/api/auth/login")
      .send({ email: "robin@example.com", password: "a-forgotten-one" });
    await agent.patch("/api/users/me/password").send({
      currentPassword: "a-forgotten-one",
      newPassword: "remembered-after-all",
    });
    expect((await use(unneeded)).status).toBe(400);

    const orphaned = (await admin.post(url)).body.token;
    await admin.delete(`/api/users/${robin._id}`);
    expect((await use(orphaned)).status).toBe(400);
  });

  // An object instead of text must never reach the database query
  it("refuse anything that isn't a token", async () => {
    await admin.post(url);
    for (const body of [
      {},
      { newPassword: "a-fresh-password" },
      { token: { $ne: null }, newPassword: "a-fresh-password" },
      { token: "made-up", newPassword: "a-fresh-password" },
    ]) {
      const response = await request(server)
        .post("/api/users/password-reset")
        .send(body);
      expect(response.status).toBe(400);
    }
    expect(await PasswordReset.countDocuments()).toBe(1);
  });

  it("can be made by admins only, and not for themselves or the demo account", async () => {
    const demo = await User.create({
      username: "demo",
      email: "demo@rpghub.example",
      password: "demo",
    });
    const moderator = request.agent(server);
    await User.updateOne({ _id: robin._id }, { $set: { role: "moderator" } });
    await moderator
      .post("/api/auth/login")
      .send({ email: "robin@example.com", password: "a-forgotten-one" });
    const { _id: adminId } = await User.findOne({ username: "Admin" });

    expect((await request(server).post(url)).status).toBe(401);
    expect(
      (await moderator.post(`/api/users/${adminId}/password-reset`)).status,
    ).toBe(403);
    expect(
      (await admin.post(`/api/users/${adminId}/password-reset`)).status,
    ).toBe(400);
    expect(
      (await admin.post(`/api/users/${demo._id}/password-reset`)).status,
    ).toBe(403);
    expect(
      (await admin.post("/api/users/0123456789abcdef01234567/password-reset"))
        .status,
    ).toBe(404);
    expect(await PasswordReset.countDocuments()).toBe(0);
    expect(await ActivityLog.countDocuments()).toBe(0);
  });
});
