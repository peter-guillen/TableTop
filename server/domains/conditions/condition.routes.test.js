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
import app from "../../app.js";
import Condition from "./condition.model.js";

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
// these need a database.
afterEach(() => {
  vi.restoreAllMocks();
});

describe("Condition routes: read errors", () => {
  it("GET /api/conditions returns 500 when the database fails", async () => {
    vi.spyOn(Condition, "find").mockReturnValue({
      lean: () => Promise.reject(new Error("connection lost")),
    });

    const res = await request(server).get("/api/conditions");

    expect(res.status).toBe(500);
    expect(res.body).toEqual({ error: "Failed to load conditions" });
  });

  it("GET /api/conditions/:id returns 400 when the query rejects bad input", async () => {
    vi.spyOn(Condition, "findById").mockReturnValue({
      lean: () =>
        Promise.reject(
          Object.assign(new Error("Cast to ObjectId failed"), {
            name: "CastError",
          }),
        ),
    });

    const res = await request(server).get(
      "/api/conditions/6a580c1ec136c681a00e62c5",
    );

    expect(res.status).toBe(400);
    expect(res.body).toEqual({ error: "Cast to ObjectId failed" });
  });
});
