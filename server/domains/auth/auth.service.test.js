import { describe, it, expect, vi, beforeEach } from "vitest";

vi.mock("../users/user.model.js", () => ({
  default: { findById: vi.fn(), findOne: vi.fn() },
}));
vi.mock("./revokedToken.model.js", () => ({
  default: { updateOne: vi.fn() },
}));
vi.mock("../../shared/utils/logger.js", () => ({
  logAction: vi.fn(),
}));

import User from "../users/user.model.js";
import RevokedToken from "./revokedToken.model.js";
import { logAction } from "../../shared/utils/logger.js";
import {
  getCurrentUser,
  findUserByCredentials,
  revokeToken,
} from "./auth.service.js";

beforeEach(() => vi.clearAllMocks());

describe("getCurrentUser", () => {
  it("loads the user without the password", async () => {
    const user = { _id: "user1", username: "someone" };
    const select = vi.fn().mockResolvedValue(user);
    User.findById.mockReturnValue({ select });

    expect(await getCurrentUser("user1")).toEqual(user);
    expect(User.findById).toHaveBeenCalledWith("user1");
    expect(select).toHaveBeenCalledWith("-password -hashVersion");
  });
});

describe("findUserByCredentials", () => {
  it("returns the user when the password matches, trimming and lowercasing the email", async () => {
    const comparePassword = vi.fn().mockResolvedValue(true);
    const save = vi.fn();
    const user = { _id: "user1", hashVersion: 2, comparePassword, save };
    User.findOne.mockResolvedValue(user);

    const result = await findUserByCredentials(" SomeOne@Example.com ", "pw");

    expect(result).toBe(user);
    expect(User.findOne).toHaveBeenCalledWith({ email: "someone@example.com" });
    expect(comparePassword).toHaveBeenCalledWith("pw");
    // Already in the current hash form: nothing to re-save
    expect(save).not.toHaveBeenCalled();
  });

  it("re-saves an original-form hash in the current form after a correct password", async () => {
    const save = vi.fn().mockResolvedValue(undefined);
    const user = {
      _id: "user1",
      password: "$2b$10$old-form-hash",
      comparePassword: vi.fn().mockResolvedValue(true),
      save,
    };
    User.findOne.mockResolvedValue(user);

    const result = await findUserByCredentials("someone@example.com", "pw");

    expect(result).toBe(user);
    // The pre("save") hook in user.model.js hashes it again, as hashVersion 2
    expect(user.password).toBe("pw");
    expect(save).toHaveBeenCalled();
  });

  it("still logs in when re-saving the hash fails", async () => {
    vi.spyOn(console, "error").mockImplementation(() => {});
    const user = {
      _id: "user1",
      comparePassword: vi.fn().mockResolvedValue(true),
      save: vi.fn().mockRejectedValue(new Error("connection lost")),
    };
    User.findOne.mockResolvedValue(user);

    expect(await findUserByCredentials("someone@example.com", "pw")).toBe(user);
    expect(console.error).toHaveBeenCalled();
    console.error.mockRestore();
  });

  it("doesn't re-save anything after a wrong password", async () => {
    const save = vi.fn();
    User.findOne.mockResolvedValue({
      comparePassword: vi.fn().mockResolvedValue(false),
      save,
    });

    expect(await findUserByCredentials("someone@example.com", "bad")).toBeNull();
    expect(save).not.toHaveBeenCalled();
  });

  it("returns null when the password is wrong", async () => {
    User.findOne.mockResolvedValue({
      comparePassword: vi.fn().mockResolvedValue(false),
    });

    expect(await findUserByCredentials("someone@example.com", "bad")).toBeNull();
  });

  it("returns null when no user has that email, including a missing email", async () => {
    User.findOne.mockResolvedValue(null);

    expect(await findUserByCredentials(undefined, "pw")).toBeNull();
    expect(User.findOne).toHaveBeenCalledWith({ email: "" });
  });

  it("does not write to the activity log", async () => {
    User.findOne.mockResolvedValue({
      hashVersion: 2,
      comparePassword: vi.fn().mockResolvedValue(true),
    });

    await findUserByCredentials("someone@example.com", "pw");

    expect(logAction).not.toHaveBeenCalled();
  });
});

describe("revokeToken", () => {
  it("upserts the token id, expiring when the token would", async () => {
    RevokedToken.updateOne.mockResolvedValue({});

    await revokeToken("jti-1", 1700000000);

    expect(RevokedToken.updateOne).toHaveBeenCalledWith(
      { jti: "jti-1" },
      { $setOnInsert: { expiresAt: new Date(1700000000 * 1000) } },
      { upsert: true },
    );
    expect(logAction).not.toHaveBeenCalled();
  });
});
