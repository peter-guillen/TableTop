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
import Item from "./item.model.js";
import User from "../users/user.model.js";
import RevokedToken from "../auth/revokedToken.model.js";
import ActivityLog from "../activity/activity.model.js";

// PATCH /api/items/:id runs the model's pre("validate") rule (ROADMAP item 38).
// Real route, service and model. The database calls are replaced: findById
// returns a real Item document, and save() runs the real validation (which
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

const ITEM_ID = "6a580c1ec136c681a00e62d1";

// Logged in as an editor, who may PATCH content. Returns the save() spy
const setUp = () => {
  vi.stubEnv("JWT_SECRET", "test-secret");
  vi.spyOn(RevokedToken, "exists").mockResolvedValue(null);
  vi.spyOn(User, "findById").mockReturnValue({
    select: () => ({ lean: async () => ({ role: "editor", tokenVersion: 0 }) }),
  });
  vi.spyOn(ActivityLog, "create").mockResolvedValue({});
  // hydrate() builds a stored document, the way findById returns one
  vi.spyOn(Item, "findById").mockResolvedValue(
    Item.hydrate({
      _id: ITEM_ID,
      __v: 3,
      createdAt: new Date("2026-01-01T00:00:00Z"),
      updatedAt: new Date("2026-01-02T00:00:00Z"),
      name: "Sword",
      description: "A plain blade.",
      category: "weapon",
      handedness: "one_handed",
    }),
  );
  return vi.spyOn(Item.prototype, "save").mockImplementation(async function () {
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
    .patch(`/api/items/${ITEM_ID}`)
    .set("Cookie", `token=${token}`)
    .send(body);
};

describe("PATCH /api/items/:id", () => {
  it("answers 400 when the change breaks a pre('validate') rule, and saves nothing", async () => {
    const save = setUp();

    // A weapon needs handedness. The old findByIdAndUpdate let this through
    const res = await patch({ handedness: null });

    expect(res.status).toBe(400);
    expect(res.body).toEqual({
      error: "handedness is required for category 'weapon'",
    });
    expect(save).toHaveBeenCalled();
    expect(ActivityLog.create).not.toHaveBeenCalled();
  });

  it("saves a valid change and returns the updated item", async () => {
    setUp();

    const res = await patch({ name: "Longsword" });

    expect(res.status).toBe(200);
    expect(res.body).toMatchObject({
      _id: ITEM_ID,
      name: "Longsword",
      category: "weapon",
      handedness: "one_handed",
    });
    expect(ActivityLog.create).toHaveBeenCalled();
  });

  it("ignores _id, a stale __v and the timestamps that the form sends back", async () => {
    setUp();

    // The form sends the whole record it fetched earlier. Its __v (1) is
    // older than the stored one (3)
    const res = await patch({
      ...{ name: "Longsword" },
      _id: ITEM_ID,
      __v: 1,
      createdAt: "2020-01-01T00:00:00.000Z",
      updatedAt: "2020-01-01T00:00:00.000Z",
    });

    expect(res.status).toBe(200);
    expect(res.body.name).toBe("Longsword");
    expect(savedPaths).toContain("name");
    for (const path of ["_id", "__v", "createdAt", "updatedAt"]) {
      expect(savedPaths).not.toContain(path);
    }
  });
});
