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
import Power from "./power.model.js";
import User from "../users/user.model.js";
import RevokedToken from "../auth/revokedToken.model.js";
import ActivityLog from "../activity/activity.model.js";

// PATCH /api/powers/:id runs the model's pre("validate") rules (ROADMAP item 38).
// Real route, service and model. The database calls are replaced: findById
// returns a real Power document, and save() runs the real validation (which
// includes pre("validate")) without writing anywhere.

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

// The paths save() was asked to write, recorded by the save() spy
let savedPaths = [];

const POWER_ID = "6a580c1ec136c681a00e62d2";

// Logged in as an editor, who may PATCH content. Returns the save() spy
const setUp = () => {
  vi.stubEnv("JWT_SECRET", "test-secret");
  vi.spyOn(RevokedToken, "exists").mockResolvedValue(null);
  vi.spyOn(User, "findById").mockReturnValue({
    select: () => ({ lean: async () => ({ role: "editor", tokenVersion: 0 }) }),
  });
  vi.spyOn(ActivityLog, "create").mockResolvedValue({});
  // hydrate() builds a stored document, the way findById returns one
  vi.spyOn(Power, "findById").mockResolvedValue(
    Power.hydrate({
      _id: POWER_ID,
      __v: 3,
      createdAt: new Date("2026-01-01T00:00:00Z"),
      updatedAt: new Date("2026-01-02T00:00:00Z"),
      name: "Cleave",
      description: "A sweeping heavy strike.",
      kind: "technique",
      requirements: { powerLevel: 1, properties: ["heavy"] },
    }),
  );
  return vi.spyOn(Power.prototype, "save").mockImplementation(async function () {
    savedPaths = this.modifiedPaths();
    await this.validate();
    return this;
  });
};

const patch = (body) => {
  const token = jwt.sign(
    { _id: "6a580c1ec136c681a00e62c5", tv: 0 },
    "test-secret",
    { jwtid: "t1" },
  );
  return request(server)
    .patch(`/api/powers/${POWER_ID}`)
    .set("Cookie", `token=${token}`)
    .send(body);
};

describe("PATCH /api/powers/:id", () => {
  it("answers 400 when the change breaks a pre('validate') rule, and saves nothing", async () => {
    const save = setUp();

    // A technique needs at least one weapon property. The old
    // findByIdAndUpdate let this through
    const res = await patch({ requirements: { properties: [] } });

    expect(res.status).toBe(400);
    expect(res.body).toEqual({
      error: "Technique documents require at least one weapon tag",
    });
    expect(save).toHaveBeenCalled();
    expect(ActivityLog.create).not.toHaveBeenCalled();
  });

  it("saves a valid change and returns the updated power", async () => {
    setUp();

    const res = await patch({ name: "Great Cleave" });

    expect(res.status).toBe(200);
    expect(res.body).toMatchObject({
      _id: POWER_ID,
      name: "Great Cleave",
      kind: "technique",
      requirements: { powerLevel: 1, properties: ["heavy"] },
    });
    expect(ActivityLog.create).toHaveBeenCalled();
  });

  it("ignores _id, a stale __v and the timestamps that the form sends back", async () => {
    setUp();

    // The form sends the whole record it fetched earlier. Its __v (1) is
    // older than the stored one (3)
    const res = await patch({
      ...{ name: "Great Cleave" },
      _id: POWER_ID,
      __v: 1,
      createdAt: "2020-01-01T00:00:00.000Z",
      updatedAt: "2020-01-01T00:00:00.000Z",
    });

    expect(res.status).toBe(200);
    expect(res.body.name).toBe("Great Cleave");
    expect(savedPaths).toContain("name");
    for (const path of ["_id", "__v", "createdAt", "updatedAt"]) {
      expect(savedPaths).not.toContain(path);
    }
  });
});
