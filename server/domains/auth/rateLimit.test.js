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
import User from "../users/user.model.js";

// Login and signup rate limits (ROADMAP item 4), through the real routes.
// Only the database calls are replaced.
//
// The limiters keep their counts in memory for the life of this test file,
// and every request comes from the same test IP. So the tests below run in
// order and share one per-IP failed-login budget (20): tests 1 to 3 use 14
// failed attempts in total, and test 4 uses up the rest.
//
// One server, bound to 127.0.0.1 explicitly. supertest(app) listens on all
// interfaces but connects to 127.0.0.1, and on macOS another process (say,
// a test run in another checkout) can hold 127.0.0.1 on the same port and
// answer instead: a stray 404 that throws off the counts above.
let server;
const request = () => supertest(server);

beforeAll(async () => {
  server = app.listen(0, "127.0.0.1");
  await new Promise((resolve) => server.once("listening", resolve));
});

afterAll(async () => {
  await new Promise((resolve) => server.close(resolve));
});

beforeEach(() => {
  vi.stubEnv("JWT_SECRET", "test-secret");
});

afterEach(() => {
  vi.restoreAllMocks();
  vi.unstubAllEnvs();
});

// No user found, so the login answers 401
const failLogin = (email) =>
  request().post("/api/auth/login").send({ email, password: "wrong" });

describe("login rate limits", () => {
  it("blocks a 6th failed login for the same email, with how long to wait", async () => {
    vi.spyOn(User, "findOne").mockResolvedValue(null);

    for (let i = 0; i < 5; i++) {
      const res = await failLogin("victim@example.com");
      expect(res.status).toBe(401);
    }
    // Different spacing and case still count as the same account
    const res = await failLogin("  Victim@Example.com ");

    expect(res.status).toBe(429);
    expect(res.body.error).toMatch(
      /^Too many failed logins for this account\. Try again in 15 minutes\.$/,
    );
    expect(res.body.retryAfterMinutes).toBe(15);
    expect(res.headers["retry-after"]).toBeTruthy();
    // per-IP budget used: 6 (the blocked attempt counts too)
  });

  it("doesn't count successful logins", async () => {
    vi.spyOn(User, "findOne").mockResolvedValue({
      _id: "6a580c1ec136c681a00e62c5",
      username: "regular",
      email: "regular@example.com",
      role: "user",
      comparePassword: async () => true,
    });

    for (let i = 0; i < 25; i++) {
      const res = await request()
        .post("/api/auth/login")
        .send({ email: "regular@example.com", password: "right" });
      expect(res.status).toBe(200);
    }
    // per-IP budget used: still 6
  });

  it("exempts the demo account from the per-email limit", async () => {
    vi.spyOn(User, "findOne").mockResolvedValue(null);

    for (let i = 0; i < 8; i++) {
      const res = await failLogin("demo@rpghub.example");
      expect(res.status).toBe(401);
    }
    // per-IP budget used: 14
  });

  it("blocks an IP after 20 failed logins across emails, demo included", async () => {
    vi.spyOn(User, "findOne").mockResolvedValue(null);

    // 6 more failures reach the limit of 20
    for (let i = 0; i < 6; i++) {
      const res = await failLogin(`guess${i}@example.com`);
      expect(res.status).toBe(401);
    }
    const res = await failLogin("fresh@example.com");

    expect(res.status).toBe(429);
    expect(res.body.error).toMatch(/^Too many failed logins\. Try again in/);
    // The demo account is exempt from the per-email limit, not the IP limit
    const demo = await failLogin("demo@rpghub.example");
    expect(demo.status).toBe(429);
  });
});

describe("signup rate limit", () => {
  const signup = (n) =>
    request()
      .post("/api/users/register")
      .send({
        username: `player${n}`,
        email: `player${n}@example.com`,
        password: "a-good-password",
      });

  it("allows 5 new accounts per IP per hour, and failed signups don't count", async () => {
    // Failed signups first: an email that's already taken answers 409
    const save = vi
      .spyOn(User.prototype, "save")
      .mockRejectedValue(Object.assign(new Error("dup"), { code: 11000 }));
    for (let i = 0; i < 3; i++) {
      const res = await signup(`taken${i}`);
      expect(res.status).toBe(409);
    }

    save.mockResolvedValue(undefined);
    for (let i = 0; i < 5; i++) {
      const res = await signup(i);
      expect(res.status).toBe(201);
    }
    const res = await signup(99);

    expect(res.status).toBe(429);
    expect(res.body.error).toMatch(
      /^Too many new accounts from this network\. Try again in 60 minutes\.$/,
    );
    expect(res.body.retryAfterMinutes).toBe(60);
  });
});

describe("per-visitor IP behind Netlify", () => {
  it("gives each signed visitor IP its own failed-login allowance", async () => {
    vi.stubEnv("NETLIFY_PROXY_SECRET", "test-netlify-proxy-secret");
    vi.spyOn(User, "findOne").mockResolvedValue(null);
    // The JWS Netlify adds as x-nf-sign on the signed /api proxy rule
    const signature = jwt.sign({}, "test-netlify-proxy-secret", {
      algorithm: "HS256",
      issuer: "netlify",
      expiresIn: 60,
    });
    const failAs = (ip, email) =>
      request()
        .post("/api/auth/login")
        .set("x-nf-sign", signature)
        .set("x-nf-client-connection-ip", ip)
        .send({ email, password: "wrong" });

    // Visitor A uses up their 20 failed logins (spread over emails, so the
    // per-email limit of 5 never triggers first)
    for (let i = 0; i < 20; i++) {
      const res = await failAs("198.51.100.1", `a${i % 4}-${i}@example.com`);
      expect(res.status).toBe(401);
    }
    expect((await failAs("198.51.100.1", "a-last@example.com")).status).toBe(
      429,
    );

    // Visitor B, behind the same Netlify proxy, is unaffected
    expect((await failAs("198.51.100.2", "b@example.com")).status).toBe(401);
  });
});
