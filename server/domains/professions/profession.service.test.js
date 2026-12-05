import { describe, it, expect, vi, beforeEach } from "vitest";

vi.mock("./profession.model.js", () => ({
  default: {
    find: vi.fn(),
    findById: vi.fn(),
    create: vi.fn(),
    findByIdAndUpdate: vi.fn(),
    findByIdAndDelete: vi.fn(),
  },
}));

vi.mock("../../shared/utils/logger.js", () => ({
  logAction: vi.fn(),
}));

import Profession from "./profession.model.js";
import { logAction } from "../../shared/utils/logger.js";
import {
  getAllProfessions,
  getProfessionById,
  createProfession,
  updateProfession,
  deleteProfession,
} from "./profession.service.js";

const mockProfession = {
  _id: "profession123",
  name: "Ranger",
  description: "Hunts and tracks.",
};

const mockUserId = "user456";

beforeEach(() => vi.clearAllMocks());

describe("getAllProfessions", () => {
  it("returns all professions", async () => {
    Profession.find.mockReturnValue({
      lean: vi.fn().mockResolvedValue([mockProfession]),
    });

    const result = await getAllProfessions();

    expect(result).toEqual([mockProfession]);
    expect(Profession.find).toHaveBeenCalledWith({});
  });
});

describe("getProfessionById", () => {
  it("returns a profession when found", async () => {
    Profession.findById.mockReturnValue({
      lean: vi.fn().mockResolvedValue(mockProfession),
    });

    const result = await getProfessionById("profession123");

    expect(result).toEqual(mockProfession);
    expect(Profession.findById).toHaveBeenCalledWith("profession123");
  });

  it("returns null when the profession does not exist", async () => {
    Profession.findById.mockReturnValue({
      lean: vi.fn().mockResolvedValue(null),
    });

    const result = await getProfessionById("nonexistent");

    expect(result).toBeNull();
  });
});

describe("createProfession", () => {
  it("creates a profession, logs the action, and returns it", async () => {
    const created = {
      ...mockProfession,
      toObject: vi.fn().mockReturnValue(mockProfession),
    };
    Profession.create.mockResolvedValue(created);

    const result = await createProfession(mockProfession, mockUserId);

    expect(Profession.create).toHaveBeenCalledWith(mockProfession);
    expect(logAction).toHaveBeenCalledWith({
      userId: mockUserId,
      action: "Created Profession",
      target: "Profession",
      targetId: mockProfession._id,
      metadata: { before: null, after: mockProfession },
    });
    expect(result).toEqual(created);
  });
});

describe("updateProfession", () => {
  // A stand-in for a loaded Mongoose document: set() applies the changes,
  // save() runs validation (including pre("validate")) and writes
  const fakeDocument = (data) => {
    let current = { ...data };
    return {
      toObject: vi.fn(() => ({ ...current })),
      set: vi.fn((changes) => {
        current = { ...current, ...changes };
      }),
      save: vi.fn().mockResolvedValue(undefined),
    };
  };

  it("loads the profession, applies the changes, saves, logs, and returns the result", async () => {
    const document = fakeDocument(mockProfession);
    Profession.findById.mockResolvedValue(document);

    // The form sends the whole record back; only real changes reach set()
    const result = await updateProfession(
      "profession123",
      { name: "Warden", _id: "profession123", __v: 0 },
      mockUserId,
    );

    expect(Profession.findById).toHaveBeenCalledWith("profession123");
    expect(document.set).toHaveBeenCalledWith({ name: "Warden" });
    expect(document.save).toHaveBeenCalled();
    expect(Profession.findByIdAndUpdate).not.toHaveBeenCalled();
    expect(logAction).toHaveBeenCalledWith({
      userId: mockUserId,
      action: "Updated Profession",
      target: "Profession",
      targetId: mockProfession._id,
      metadata: {
        before: mockProfession,
        after: { ...mockProfession, name: "Warden" },
      },
    });
    expect(result).toEqual({ ...mockProfession, name: "Warden" });
  });

  it("passes a save() validation error on and logs nothing", async () => {
    const document = fakeDocument(mockProfession);
    const ruleError = Object.assign(new Error("a grant rule failed"), {
      status: 400,
    });
    document.save.mockRejectedValue(ruleError);
    Profession.findById.mockResolvedValue(document);

    await expect(
      updateProfession("profession123", { name: "Warden" }, mockUserId),
    ).rejects.toBe(ruleError);
    expect(logAction).not.toHaveBeenCalled();
  });

  it("returns null without saving or logging when the profession does not exist", async () => {
    Profession.findById.mockResolvedValue(null);

    const result = await updateProfession(
      "nonexistent",
      { name: "Warden" },
      mockUserId,
    );

    expect(result).toBeNull();
    expect(logAction).not.toHaveBeenCalled();
  });
});

describe("deleteProfession", () => {
  it("deletes a profession, logs the action, and returns the deleted profession", async () => {
    Profession.findById.mockReturnValue({
      lean: vi.fn().mockResolvedValue(mockProfession),
    });
    Profession.findByIdAndDelete.mockResolvedValue();

    const result = await deleteProfession("profession123", mockUserId);

    expect(Profession.findByIdAndDelete).toHaveBeenCalledWith("profession123");
    expect(logAction).toHaveBeenCalledWith({
      userId: mockUserId,
      action: "Deleted Profession",
      target: "Profession",
      targetId: mockProfession._id,
      metadata: { before: mockProfession, after: null },
    });
    expect(result).toEqual(mockProfession);
  });

  it("returns null without deleting or logging when the profession does not exist", async () => {
    Profession.findById.mockReturnValue({
      lean: vi.fn().mockResolvedValue(null),
    });

    const result = await deleteProfession("nonexistent", mockUserId);

    expect(result).toBeNull();
    expect(Profession.findByIdAndDelete).not.toHaveBeenCalled();
    expect(logAction).not.toHaveBeenCalled();
  });
});
