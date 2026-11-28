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
import Character from "./character.model.js";
import User from "../users/user.model.js";
import RevokedToken from "../auth/revokedToken.model.js";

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

afterEach(() => {
  vi.restoreAllMocks();
  vi.unstubAllEnvs();
});

describe("character routes", () => {
  it("GET /api/characters/:id with a malformed id returns 404 without querying", async () => {
    vi.stubEnv("JWT_SECRET", "test-secret");
    vi.spyOn(RevokedToken, "exists").mockResolvedValue(null);
    vi.spyOn(User, "findById").mockReturnValue({
      select: () => ({ lean: async () => ({ role: "user", tokenVersion: 0 }) }),
    });
    const token = jwt.sign({ _id: "6a580c1ec136c681a00e62c5", tv: 0 }, "test-secret", {
      jwtid: "t1",
    });
    const findOne = vi.spyOn(Character, "findOne");

    const res = await request(server)
      .get("/api/characters/not-an-id")
      .set("Cookie", `token=${token}`);

    expect(res.status).toBe(404);
    expect(res.body).toEqual({ error: "Invalid ID" });
    expect(findOne).not.toHaveBeenCalled();
  });
});
