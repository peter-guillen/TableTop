import { afterAll, beforeAll, beforeEach, describe, expect, it, vi } from "vitest";
import mongoose from "mongoose";
import request from "supertest";
import app from "../app.js";
import User from "../domains/users/user.model.js";
import RevokedToken from "../domains/auth/revokedToken.model.js";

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
  server = app.listen(0, "127.0.0.1");
});

afterAll(async () => {
  server.close();
  await mongoose.disconnect();
});

beforeEach(async () => {
  await User.deleteMany({});
  await RevokedToken.deleteMany({});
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
