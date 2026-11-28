import crypto from "node:crypto";
import { describe, it, expect, vi, beforeEach, afterEach } from "vitest";
import bcrypt from "bcrypt";
import User from "./user.model.js";

// Password hashing and email normalizing (ROADMAP item 5). save() runs the
// real pre("save") hook; only the final database write is replaced.

beforeEach(() => {
  vi.stubEnv("PEPPER", "test-pepper");
  vi.spyOn(User.collection, "insertOne").mockResolvedValue({
    acknowledged: true,
  });
});

afterEach(() => {
  vi.restoreAllMocks();
  vi.unstubAllEnvs();
});

// Two passwords that share their first 80 bytes and differ only after that
const LONG = "x".repeat(80) + "-right";
const LONG_OTHER = "x".repeat(80) + "-wrong";

describe("User email", () => {
  it("is stored lowercased and trimmed", async () => {
    const user = new User({
      username: "Pete",
      email: "  Pete@Example.COM ",
      password: "correct horse",
    });
    await user.save();

    expect(user.email).toBe("pete@example.com");
    expect(user.username).toBe("Pete");
  });
});

describe("User password hashing", () => {
  it("hashes new passwords in the current form (hashVersion 2) and checks them", async () => {
    const user = new User({
      username: "pete",
      email: "pete@example.com",
      password: "correct horse",
    });
    await user.save();

    expect(user.hashVersion).toBe(2);
    expect(user.password).not.toContain("correct horse");
    expect(await user.comparePassword("correct horse")).toBe(true);
    expect(await user.comparePassword("wrong horse")).toBe(false);
  });

  it("tells apart long passwords that differ only past bcrypt's 72 bytes", async () => {
    const user = new User({
      username: "pete",
      email: "pete@example.com",
      password: LONG,
    });
    await user.save();

    expect(await user.comparePassword(LONG)).toBe(true);
    expect(await user.comparePassword(LONG_OTHER)).toBe(false);
  });

  it("still checks a hash saved in the original form (no hashVersion)", async () => {
    // The original scheme: bcrypt(password + PEPPER)
    const oldHash = await bcrypt.hash("correct horse" + "test-pepper", 4);
    const user = User.hydrate({
      _id: "6a580c1ec136c681a00e62c5",
      username: "pete",
      email: "pete@example.com",
      password: oldHash,
    });

    expect(user.hashVersion).toBeUndefined();
    expect(await user.comparePassword("correct horse")).toBe(true);
    expect(await user.comparePassword("wrong horse")).toBe(false);
  });

  it("shows why the original form was replaced: it can't tell those long passwords apart", async () => {
    const oldHash = await bcrypt.hash(LONG + "test-pepper", 4);
    const user = User.hydrate({
      _id: "6a580c1ec136c681a00e62c5",
      username: "pete",
      email: "pete@example.com",
      password: oldHash,
    });

    // bcrypt only read the first 72 bytes, so the pepper and the end of the
    // password were never part of the hash
    expect(await user.comparePassword(LONG_OTHER)).toBe(true);
  });

  it("uses the pepper: the same password with another pepper doesn't match", async () => {
    const user = new User({
      username: "pete",
      email: "pete@example.com",
      password: "correct horse",
    });
    await user.save();

    vi.stubEnv("PEPPER", "a-different-pepper");
    expect(await user.comparePassword("correct horse")).toBe(false);
  });

  it("stores bcrypt of the HMAC, never of the raw password", async () => {
    const user = new User({
      username: "pete",
      email: "pete@example.com",
      password: "correct horse",
    });
    await user.save();

    const peppered = crypto
      .createHmac("sha256", "test-pepper")
      .update("correct horse")
      .digest("base64");
    expect(await bcrypt.compare(peppered, user.password)).toBe(true);
    expect(await bcrypt.compare("correct horse", user.password)).toBe(false);
  });
});
