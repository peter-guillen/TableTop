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
import Species from "./species.model.js";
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

// Real routes and middleware. Only the model calls are replaced, so none of
// these need a database. Logged-in requests sign a real token with a test
// secret and fake the two lookups checkAuthenticated makes.
afterEach(() => {
  vi.restoreAllMocks();
  vi.unstubAllEnvs();
});

describe("Species routes: errors get a response instead of crashing", () => {
  it("GET /api/species/:id with a malformed id returns 404 without querying", async () => {
    const findById = vi.spyOn(Species, "findById");

    const res = await request(server).get("/api/species/not-an-id");

    expect(res.status).toBe(404);
    expect(res.body).toEqual({ error: "Invalid ID" });
    expect(findById).not.toHaveBeenCalled();
  });

  it("GET /api/species returns 500 when the database fails", async () => {
    vi.spyOn(Species, "find").mockReturnValue({
      lean: () => Promise.reject(new Error("connection lost")),
    });

    const res = await request(server).get("/api/species");

    expect(res.status).toBe(500);
    expect(res.body).toEqual({ error: "Failed to load species" });
  });

  it("GET /api/species/:id returns 404 when the record doesn't exist", async () => {
    vi.spyOn(Species, "findById").mockReturnValue({ lean: async () => null });

    const res = await request(server).get("/api/species/6a580c1ec136c681a00e62c5");

    expect(res.status).toBe(404);
    expect(res.body).toEqual({ error: "Species Not Found!" });
  });

  it("GET /api/species/:id returns 400 when the query rejects bad input", async () => {
    vi.spyOn(Species, "findById").mockReturnValue({
      lean: () =>
        Promise.reject(
          Object.assign(new Error("Cast to ObjectId failed"), {
            name: "CastError",
          }),
        ),
    });

    const res = await request(server).get("/api/species/6a580c1ec136c681a00e62c5");

    expect(res.status).toBe(400);
    expect(res.body).toEqual({ error: "Cast to ObjectId failed" });
  });

  it("POST /api/species with invalid input returns 400 instead of hanging", async () => {
    vi.stubEnv("JWT_SECRET", "test-secret");
    vi.spyOn(RevokedToken, "exists").mockResolvedValue(null);
    vi.spyOn(User, "findById").mockReturnValue({
      select: () => ({ lean: async () => ({ role: "editor", tokenVersion: 0 }) }),
    });
    const token = jwt.sign({ _id: "6a580c1ec136c681a00e62c5", tv: 0 }, "test-secret", {
      jwtid: "t1",
    });
    vi.spyOn(Species, "create").mockRejectedValue(
      Object.assign(new Error("Path `name` is required."), {
        name: "ValidationError",
      }),
    );

    const res = await request(server)
      .post("/api/species")
      .set("Cookie", `token=${token}`)
      .send({});

    expect(res.status).toBe(400);
    expect(res.body).toEqual({ error: "Path `name` is required." });
  });

  it("DELETE /api/species/:id returns 404 when the record doesn't exist", async () => {
    vi.stubEnv("JWT_SECRET", "test-secret");
    vi.spyOn(RevokedToken, "exists").mockResolvedValue(null);
    vi.spyOn(User, "findById").mockReturnValue({
      select: () => ({ lean: async () => ({ role: "moderator", tokenVersion: 0 }) }),
    });
    const token = jwt.sign({ _id: "6a580c1ec136c681a00e62c5", tv: 0 }, "test-secret", {
      jwtid: "t1",
    });
    vi.spyOn(Species, "findById").mockReturnValue({ lean: async () => null });
    const findByIdAndDelete = vi.spyOn(Species, "findByIdAndDelete");

    const res = await request(server)
      .delete("/api/species/6a580c1ec136c681a00e62c6")
      .set("Cookie", `token=${token}`);

    expect(res.status).toBe(404);
    expect(res.body).toEqual({ error: "Species Not Found!" });
    expect(findByIdAndDelete).not.toHaveBeenCalled();
  });
});
