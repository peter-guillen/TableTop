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
import request from "supertest";
import jwt from "jsonwebtoken";
import app from "../../app.js";
import ActivityLog from "./activity.model.js";
import User from "../users/user.model.js";
import RevokedToken from "../auth/revokedToken.model.js";

// GET /api/activity (ROADMAP item 22), through the real route. Only the
// database calls are replaced.

// One server, bound to 127.0.0.1 explicitly (see rateLimit.test.js)
let server;

beforeAll(async () => {
  server = app.listen(0, "127.0.0.1");
  await new Promise((resolve) => server.once("listening", resolve));
});

afterAll(async () => {
  await new Promise((resolve) => server.close(resolve));
});

let query;
let role;

beforeEach(() => {
  vi.stubEnv("JWT_SECRET", "test-secret");
  role = "moderator";
  vi.spyOn(RevokedToken, "exists").mockResolvedValue(null);
  vi.spyOn(User, "findById").mockImplementation(() => ({
    select: () => ({ lean: async () => ({ role, tokenVersion: 0 }) }),
  }));
  query = { lean: vi.fn().mockResolvedValue([]) };
  for (const method of ["select", "sort", "skip", "limit", "populate"]) {
    query[method] = vi.fn().mockReturnValue(query);
  }
  vi.spyOn(ActivityLog, "find").mockReturnValue(query);
  vi.spyOn(ActivityLog, "countDocuments").mockResolvedValue(60);
});

afterEach(() => {
  vi.restoreAllMocks();
  vi.unstubAllEnvs();
});

const get = (params = "") => {
  const token = jwt.sign(
    { _id: "6a580c1ec136c681a00e62c5", tv: 0 },
    "test-secret",
    { jwtid: "t1" },
  );
  return request(server)
    .get(`/api/activity${params}`)
    .set("Cookie", `token=${token}`);
};

describe("GET /api/activity", () => {
  it("returns the first 25 by default, with the totals", async () => {
    const res = await get();

    expect(res.status).toBe(200);
    expect(res.body).toEqual({ logs: [], page: 1, totalPages: 3, total: 60 });
    expect(query.sort).toHaveBeenCalledWith({ createdAt: -1, _id: -1 });
    expect(query.skip).toHaveBeenCalledWith(0);
    expect(query.limit).toHaveBeenCalledWith(25);
  });

  it("skips to the requested page", async () => {
    const res = await get("?page=3&limit=10");

    expect(res.body).toMatchObject({ page: 3, totalPages: 6 });
    expect(query.skip).toHaveBeenCalledWith(20);
    expect(query.limit).toHaveBeenCalledWith(10);
  });

  it("answers with the last page when asked for one past the end", async () => {
    const res = await get("?page=999999999999999");

    expect(res.status).toBe(200);
    expect(res.body.page).toBe(3);
    expect(query.skip).toHaveBeenCalledWith(50);
  });

  it("is page 1 of 1 when the log is empty", async () => {
    ActivityLog.countDocuments.mockResolvedValue(0);

    const res = await get();

    expect(res.body).toEqual({ logs: [], page: 1, totalPages: 1, total: 0 });
  });

  it("answers 400 for a bad page or limit, without querying", async () => {
    for (const params of [
      "?page=0",
      "?page=-1",
      "?page=1.5",
      "?page=abc",
      "?page=",
      "?limit=0",
      "?limit=101",
      "?limit=abc",
    ]) {
      const res = await get(params);
      expect(res.status, params).toBe(400);
    }
    expect(ActivityLog.find).not.toHaveBeenCalled();
  });

  it("names each record and leaves out the stored copies", async () => {
    query.lean.mockResolvedValue([
      { _id: "1", action: "Updated Power", metadata: { before: { name: "Old" }, after: { name: "New" } } },
      { _id: "2", action: "Deleted Item", metadata: { before: { name: "Sword" } } },
      { _id: "3", action: "Created Article", metadata: { after: { title: "News" } } },
      { _id: "4", action: "Created Character", metadata: { after: { identity: { name: "Aria" } } } },
      { _id: "5", action: "Deleted User", metadata: { before: { username: "pete" } } },
      { _id: "6", action: "Old entry" },
    ]);

    const res = await get();

    expect(res.body.logs.map((log) => log.name)).toEqual([
      "New",
      "Sword",
      "News",
      "Aria",
      "pete",
      null,
    ]);
    expect(JSON.stringify(res.body)).not.toContain("metadata");
    // Moderators can't see the user list, so no emails here
    expect(query.populate).toHaveBeenCalledWith("userId", "username");
  });

  it("answers 403 without activity:view", async () => {
    role = "editor";

    const res = await get();

    expect(res.status).toBe(403);
    expect(ActivityLog.find).not.toHaveBeenCalled();
  });

  it("answers 500 without details when the database fails", async () => {
    ActivityLog.countDocuments.mockRejectedValue(new Error("connection lost"));

    const res = await get();

    expect(res.status).toBe(500);
    expect(res.body).toEqual({ error: "Failed to fetch logs" });
  });
});
