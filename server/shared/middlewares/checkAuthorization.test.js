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
import checkAuthorization from "./checkAuthorization.js";
import User from "../../domains/users/user.model.js";
import RevokedToken from "../../domains/auth/revokedToken.model.js";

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

// Runs the middleware for one role and reports whether it let the request through
const allows = (role, permission) => {
  const req = { user: { _id: "u1", role } };
  const res = { status: vi.fn().mockReturnThis(), json: vi.fn() };
  const next = vi.fn();
  checkAuthorization(permission)(req, res, next);
  if (!next.mock.calls.length) {
    expect(res.status).toHaveBeenCalledWith(403);
  }
  return next.mock.calls.length === 1;
};

describe("checkAuthorization", () => {
  it("gives each role the permissions in shared/constants/permissions.js", () => {
    const permissions = [
      "content:edit",
      "content:delete",
      "activity:view",
      "characters:play",
      "users:manage",
    ];
    const allowedByRole = {};
    for (const role of ["admin", "moderator", "editor", "user", "guest"]) {
      allowedByRole[role] = permissions.filter((p) => allows(role, p));
    }

    expect(allowedByRole).toEqual({
      admin: permissions,
      moderator: [
        "content:edit",
        "content:delete",
        "activity:view",
        "characters:play",
      ],
      editor: ["content:edit", "characters:play"],
      user: ["characters:play"],
      guest: [],
    });
  });

  it("refuses an unknown role and an unknown permission", () => {
    expect(allows("superuser", "content:edit")).toBe(false);
    expect(allows("admin", "content:publish")).toBe(false);
  });

  it("a route answers 403 when the role lacks the permission", async () => {
    vi.stubEnv("JWT_SECRET", "test-secret");
    vi.spyOn(RevokedToken, "exists").mockResolvedValue(null);
    vi.spyOn(User, "findById").mockReturnValue({
      select: () => ({ lean: async () => ({ role: "editor", tokenVersion: 0 }) }),
    });
    const token = jwt.sign({ _id: "6a580c1ec136c681a00e62c5", tv: 0 }, "test-secret", {
      jwtid: "t1",
    });

    // Editors can edit content but not delete it
    const res = await request(server)
      .delete("/api/powers/6a580c1ec136c681a00e62c6")
      .set("Cookie", `token=${token}`);

    expect(res.status).toBe(403);
    expect(res.body).toEqual({ error: "Access Forbidden: Unauthorized Role" });
  });
});
