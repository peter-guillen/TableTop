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
import User from "../users/user.model.js";
import RevokedToken from "./revokedToken.model.js";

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

// Real routes and real cookie settings. Only the database calls
// (User.findOne, RevokedToken.updateOne/exists) are replaced.
afterEach(() => {
  vi.restoreAllMocks();
  vi.unstubAllEnvs();
});

describe("auth cookie in production", () => {
  it("login sets a first-party cookie: HttpOnly, Secure, SameSite=Lax", async () => {
    vi.stubEnv("NODE_ENV", "production");
    vi.stubEnv("JWT_SECRET", "test-secret");
    vi.spyOn(User, "findOne").mockResolvedValue({
      _id: "6a580c1ec136c681a00e62c5",
      username: "demo",
      email: "demo@rpghub.example",
      role: "user",
      comparePassword: async () => true,
    });

    const res = await request(server)
      .post("/api/auth/login")
      .send({ email: "demo@rpghub.example", password: "demo" });

    expect(res.status).toBe(200);
    const cookie = res.headers["set-cookie"]?.[0] ?? "";
    expect(cookie).toMatch(/^token=/);
    expect(cookie).toContain("HttpOnly");
    expect(cookie).toContain("Secure");
    expect(cookie).toContain("SameSite=Lax");
    expect(cookie).not.toContain("SameSite=None");
  });

  it("logout clears the cookie with the same settings it was set with", async () => {
    vi.stubEnv("NODE_ENV", "production");

    const res = await request(server).post("/api/auth/logout");

    expect(res.status).toBe(200);
    const cookie = res.headers["set-cookie"]?.[0] ?? "";
    expect(cookie).toMatch(/^token=;/);
    expect(cookie).toContain("Expires=Thu, 01 Jan 1970");
    expect(cookie).toContain("HttpOnly");
    expect(cookie).toContain("Secure");
    expect(cookie).toContain("SameSite=Lax");
  });
});

describe("logout revokes the session", () => {
  it("adds the token's id to the revoked list, expiring when the token would", async () => {
    vi.stubEnv("JWT_SECRET", "test-secret");
    const token = jwt.sign({ _id: "u1", tv: 0 }, "test-secret", {
      expiresIn: "7d",
      jwtid: "id-1",
    });
    const { exp } = jwt.decode(token);
    const updateOne = vi
      .spyOn(RevokedToken, "updateOne")
      .mockResolvedValue({ acknowledged: true });

    const res = await request(server)
      .post("/api/auth/logout")
      .set("Cookie", `token=${token}`);

    expect(res.status).toBe(200);
    expect(updateOne).toHaveBeenCalledWith(
      { jti: "id-1" },
      { $setOnInsert: { expiresAt: new Date(exp * 1000) } },
      { upsert: true },
    );
    expect(res.headers["set-cookie"]?.[0]).toMatch(/^token=;/);
  });

  it("does not touch the database when there is no cookie", async () => {
    const updateOne = vi.spyOn(RevokedToken, "updateOne");

    const res = await request(server).post("/api/auth/logout");

    expect(res.status).toBe(200);
    expect(updateOne).not.toHaveBeenCalled();
  });

  it("still clears the cookie when the token is already invalid", async () => {
    vi.stubEnv("JWT_SECRET", "test-secret");
    const updateOne = vi.spyOn(RevokedToken, "updateOne");

    const res = await request(server)
      .post("/api/auth/logout")
      .set("Cookie", "token=not-a-real-token");

    expect(res.status).toBe(200);
    expect(updateOne).not.toHaveBeenCalled();
    expect(res.headers["set-cookie"]?.[0]).toMatch(/^token=;/);
  });

  it("returns 500 but still clears the cookie when revoking fails", async () => {
    vi.stubEnv("JWT_SECRET", "test-secret");
    const token = jwt.sign({ _id: "u1", tv: 0 }, "test-secret", {
      jwtid: "id-1",
    });
    vi.spyOn(RevokedToken, "updateOne").mockRejectedValue(
      new Error("connection lost"),
    );

    const res = await request(server)
      .post("/api/auth/logout")
      .set("Cookie", `token=${token}`);

    expect(res.status).toBe(500);
    expect(res.headers["set-cookie"]?.[0]).toMatch(/^token=;/);
  });

  it("full flow: a token copied before logout is refused afterwards", async () => {
    vi.stubEnv("JWT_SECRET", "test-secret");
    vi.spyOn(User, "findOne").mockResolvedValue({
      _id: "6a580c1ec136c681a00e62c5",
      username: "demo",
      email: "demo@rpghub.example",
      role: "user",
      tokenVersion: 0,
      comparePassword: async () => true,
    });
    // Stand-in for the RevokedToken collection
    const revokedIds = [];
    vi.spyOn(RevokedToken, "updateOne").mockImplementation(async (filter) => {
      revokedIds.push(filter.jti);
      return { acknowledged: true };
    });
    vi.spyOn(RevokedToken, "exists").mockImplementation(async (filter) =>
      revokedIds.includes(filter.jti) ? { _id: "r1" } : null,
    );

    const login = await request(server)
      .post("/api/auth/login")
      .send({ email: "demo@rpghub.example", password: "demo" });
    const copiedToken = login.headers["set-cookie"][0]
      .split(";")[0]
      .replace("token=", "");

    await request(server)
      .post("/api/auth/logout")
      .set("Cookie", `token=${copiedToken}`);

    const afterLogout = await request(server)
      .get("/api/auth/me")
      .set("Cookie", `token=${copiedToken}`);

    expect(revokedIds).toEqual([jwt.decode(copiedToken).jti]);
    expect(afterLogout.status).toBe(401);
    expect(afterLogout.body).toEqual({
      error: "Unauthorized: Session has ended",
    });
  });
});

describe("auth routes: errors get a response instead of crashing", () => {
  it("GET /api/auth/me returns 500 when loading the user fails", async () => {
    vi.stubEnv("JWT_SECRET", "test-secret");
    vi.spyOn(RevokedToken, "exists").mockResolvedValue(null);
    vi.spyOn(User, "findById")
      // checkAuthenticated's lookup succeeds
      .mockReturnValueOnce({
        select: () => ({ lean: async () => ({ role: "user", tokenVersion: 0 }) }),
      })
      // userMe's lookup fails
      .mockReturnValueOnce({
        select: () => Promise.reject(new Error("connection lost")),
      });
    const token = jwt.sign({ _id: "6a580c1ec136c681a00e62c5", tv: 0 }, "test-secret", {
      jwtid: "t1",
    });

    const res = await request(server)
      .get("/api/auth/me")
      .set("Cookie", `token=${token}`);

    expect(res.status).toBe(500);
    expect(res.body).toEqual({ error: "Failed to load the current user" });
  });
});

describe("GET /api/auth/me returns the user's permissions", () => {
  const meAs = async (role) => {
    vi.stubEnv("JWT_SECRET", "test-secret");
    vi.spyOn(RevokedToken, "exists").mockResolvedValue(null);
    vi.spyOn(User, "findById")
      // checkAuthenticated's lookup
      .mockReturnValueOnce({
        select: () => ({ lean: async () => ({ role, tokenVersion: 0 }) }),
      })
      // userMe's lookup returns a real (unsaved) User document
      .mockReturnValueOnce({
        select: async () =>
          new User({
            _id: "6a580c1ec136c681a00e62c5",
            username: "demo",
            email: "demo@rpghub.example",
            role,
          }),
      });
    const token = jwt.sign({ _id: "6a580c1ec136c681a00e62c5", tv: 0 }, "test-secret", {
      jwtid: "t1",
    });
    return request(app).get("/api/auth/me").set("Cookie", `token=${token}`);
  };

  it("an editor gets content:edit and characters:play", async () => {
    const res = await meAs("editor");

    expect(res.status).toBe(200);
    expect(res.body).toMatchObject({
      _id: "6a580c1ec136c681a00e62c5",
      username: "demo",
      role: "editor",
      permissions: ["content:edit", "characters:play"],
    });
  });

  it("a guest gets an empty list", async () => {
    const res = await meAs("guest");

    expect(res.status).toBe(200);
    expect(res.body.permissions).toEqual([]);
  });
});
