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
import Article from "./article.model.js";
import User from "../users/user.model.js";
import RevokedToken from "../auth/revokedToken.model.js";
import ActivityLog from "../activity/activity.model.js";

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

// Real routes and middleware. Only the model calls are replaced, so none of
// these need a database. Logged-in requests sign a real token with a test
// secret and fake the two lookups checkAuthenticated makes.
afterEach(() => {
  vi.restoreAllMocks();
  vi.unstubAllEnvs();
});

describe("Article routes: errors get a response instead of crashing", () => {
  it("GET /api/articles/:id with a malformed id returns 404 without querying", async () => {
    const findOne = vi.spyOn(Article, "findOne");

    const res = await request(server).get("/api/articles/not-an-id");

    expect(res.status).toBe(404);
    expect(res.body).toEqual({ error: "Invalid ID" });
    expect(findOne).not.toHaveBeenCalled();
  });

  it("GET /api/articles returns 500 when the database fails", async () => {
    vi.spyOn(Article, "find").mockReturnValue({
      populate: () => ({
        lean: () => Promise.reject(new Error("connection lost")),
      }),
    });

    const res = await request(server).get("/api/articles");

    expect(res.status).toBe(500);
    expect(res.body).toEqual({ error: "Failed to load articles" });
  });

  it("GET /api/articles/:id returns 404 when the record doesn't exist", async () => {
    vi.spyOn(Article, "findOne").mockReturnValue({
      populate: () => ({ lean: async () => null }),
    });

    const res = await request(server).get("/api/articles/6a580c1ec136c681a00e62c5");

    expect(res.status).toBe(404);
    expect(res.body).toEqual({ error: "Article Not Found!" });
  });

  it("GET /api/articles/:id returns 400 when the query rejects bad input", async () => {
    vi.spyOn(Article, "findOne").mockReturnValue({
      populate: () => ({
        lean: () =>
          Promise.reject(
            Object.assign(new Error("Cast to ObjectId failed"), {
              name: "CastError",
            }),
          ),
      }),
    });

    const res = await request(server).get("/api/articles/6a580c1ec136c681a00e62c5");

    expect(res.status).toBe(400);
    expect(res.body).toEqual({ error: "Cast to ObjectId failed" });
  });

  it("POST /api/articles with invalid input returns 400 instead of hanging", async () => {
    vi.stubEnv("JWT_SECRET", "test-secret");
    vi.spyOn(RevokedToken, "exists").mockResolvedValue(null);
    vi.spyOn(User, "findById").mockReturnValue({
      select: () => ({ lean: async () => ({ role: "editor", tokenVersion: 0 }) }),
    });
    const token = jwt.sign({ _id: "6a580c1ec136c681a00e62c5", tv: 0 }, "test-secret", {
      jwtid: "t1",
    });
    vi.spyOn(Article, "create").mockRejectedValue(
      Object.assign(new Error("Path `name` is required."), {
        name: "ValidationError",
      }),
    );

    const res = await request(server)
      .post("/api/articles")
      .set("Cookie", `token=${token}`)
      .send({});

    expect(res.status).toBe(400);
    expect(res.body).toEqual({ error: "Path `name` is required." });
  });

  it("DELETE /api/articles/:id returns 404 when the record doesn't exist", async () => {
    vi.stubEnv("JWT_SECRET", "test-secret");
    vi.spyOn(RevokedToken, "exists").mockResolvedValue(null);
    vi.spyOn(User, "findById").mockReturnValue({
      select: () => ({ lean: async () => ({ role: "moderator", tokenVersion: 0 }) }),
    });
    const token = jwt.sign({ _id: "6a580c1ec136c681a00e62c5", tv: 0 }, "test-secret", {
      jwtid: "t1",
    });
    vi.spyOn(Article, "findById").mockReturnValue({ lean: async () => null });
    const findByIdAndDelete = vi.spyOn(Article, "findByIdAndDelete");

    const res = await request(server)
      .delete("/api/articles/6a580c1ec136c681a00e62c6")
      .set("Cookie", `token=${token}`);

    expect(res.status).toBe(404);
    expect(res.body).toEqual({ error: "Article Not Found!" });
    expect(findByIdAndDelete).not.toHaveBeenCalled();
  });
});

// Logs in with the given role: signs a real token and fakes the two lookups
// checkAuthenticated makes. Returns the cookie header value
const loginAs = (role) => {
  vi.stubEnv("JWT_SECRET", "test-secret");
  vi.spyOn(RevokedToken, "exists").mockResolvedValue(null);
  vi.spyOn(User, "findById").mockReturnValue({
    select: () => ({ lean: async () => ({ role, tokenVersion: 0 }) }),
  });
  const token = jwt.sign({ _id: "6a580c1ec136c681a00e62c5", tv: 0 }, "test-secret", {
    jwtid: "t1",
  });
  return `token=${token}`;
};

describe("Article routes: drafts", () => {
  it("GET /api/articles asks for published articles only", async () => {
    const find = vi.spyOn(Article, "find").mockReturnValue({
      populate: () => ({ lean: async () => [] }),
    });

    const res = await request(server).get("/api/articles");

    expect(res.status).toBe(200);
    expect(find).toHaveBeenCalledWith({ status: "published" });
  });

  it("GET /api/articles/manage needs a login", async () => {
    const res = await request(server).get("/api/articles/manage");

    expect(res.status).toBe(401);
  });

  it("GET /api/articles/manage refuses a user without content:edit", async () => {
    const cookie = loginAs("user");

    const res = await request(server)
      .get("/api/articles/manage")
      .set("Cookie", cookie);

    expect(res.status).toBe(403);
  });

  it("GET /api/articles/manage gives an editor every article, drafts included", async () => {
    const cookie = loginAs("editor");
    const articles = [
      { _id: "6a580c1ec136c681a00e62d1", status: "published" },
      { _id: "6a580c1ec136c681a00e62d2", status: "draft" },
    ];
    const find = vi.spyOn(Article, "find").mockReturnValue({
      populate: () => ({ lean: async () => articles }),
    });

    const res = await request(server)
      .get("/api/articles/manage")
      .set("Cookie", cookie);

    expect(res.status).toBe(200);
    expect(res.body).toEqual(articles);
    expect(find).toHaveBeenCalledWith({});
  });

  it("GET /api/articles/manage/:id gives an editor a draft", async () => {
    const cookie = loginAs("editor");
    const draft = { _id: "6a580c1ec136c681a00e62d2", status: "draft" };
    vi.spyOn(Article, "findById").mockReturnValue({
      populate: () => ({ lean: async () => draft }),
    });

    const res = await request(server)
      .get("/api/articles/manage/6a580c1ec136c681a00e62d2")
      .set("Cookie", cookie);

    expect(res.status).toBe(200);
    expect(res.body).toEqual(draft);
  });

  it("POST /api/articles saves the logged-in editor as the author, not the body's", async () => {
    const cookie = loginAs("editor");
    const create = vi.spyOn(Article, "create").mockResolvedValue({
      _id: "6a580c1ec136c681a00e62d3",
      toObject: () => ({}),
    });
    vi.spyOn(ActivityLog, "create").mockResolvedValue({});

    const res = await request(server)
      .post("/api/articles")
      .set("Cookie", cookie)
      .send({ title: "T", synopsis: "S", body: "B", author: "6a580c1ec136c681a00e62ff" });

    expect(res.status).toBe(201);
    expect(create).toHaveBeenCalledWith({
      title: "T",
      synopsis: "S",
      body: "B",
      author: "6a580c1ec136c681a00e62c5",
    });
  });
});
