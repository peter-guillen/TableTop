import { describe, it, expect, vi, beforeEach } from "vitest";

vi.mock("./power.model.js");

import {
  getAllPowers,
  getPowerById,
  createPower,
  updatePower,
  deletePower,
} from "./power.service.js";

vi.mock("./power.model.js", () => ({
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

import Power from "./power.model.js";
import { logAction } from "../../shared/utils/logger.js";

// ─── Fixtures ────────────────────────────────────────────────────────────────

const mockPower = {
  _id: "power123",
  name: "Fireball",
  school: "Evocation",
  level: 3,
};

const mockUserId = "user456";

// ─── Tests ───────────────────────────────────────────────────────────────────

beforeEach(() => vi.clearAllMocks());

describe("getAllPowers", () => {
  it("returns all powers", async () => {
    Power.find.mockReturnValue({
      lean: vi.fn().mockResolvedValue([mockPower]),
    });

    const result = await getAllPowers();

    expect(result).toEqual([mockPower]);
    expect(Power.find).toHaveBeenCalledWith({});
  });

  it("returns an empty array when no powers exist", async () => {
    Power.find.mockReturnValue({ lean: vi.fn().mockResolvedValue([]) });

    const result = await getAllPowers();

    expect(result).toEqual([]);
  });
});

describe("getPowerById", () => {
  it("returns a power when found", async () => {
    Power.findById.mockReturnValue({
      lean: vi.fn().mockResolvedValue(mockPower),
    });

    const result = await getPowerById("power123");

    expect(result).toEqual(mockPower);
    expect(Power.findById).toHaveBeenCalledWith("power123");
  });

  it("returns null when power does not exist", async () => {
    Power.findById.mockReturnValue({ lean: vi.fn().mockResolvedValue(null) });

    const result = await getPowerById("nonexistent");

    expect(result).toBeNull();
  });
});

describe("createPower", () => {
  it("creates a power, logs the action, and returns the new power", async () => {
    const powerWithToObject = {
      ...mockPower,
      toObject: vi.fn().mockReturnValue(mockPower),
    };
    Power.create.mockResolvedValue(powerWithToObject);

    const result = await createPower(mockPower, mockUserId);

    expect(Power.create).toHaveBeenCalledWith(mockPower);
    expect(logAction).toHaveBeenCalledWith({
      userId: mockUserId,
      action: "Created Power",
      target: "Power",
      targetId: mockPower._id,
      metadata: { before: null, after: mockPower },
    });
    expect(result).toEqual(powerWithToObject);
  });
});

describe("updatePower", () => {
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

  it("loads the power, applies the changes, saves, logs, and returns the result", async () => {
    const document = fakeDocument(mockPower);
    Power.findById.mockResolvedValue(document);

    // The form sends the whole record back; only real changes reach set()
    const result = await updatePower(
      "power123",
      {
        name: "Frostball",
        _id: "power123",
        __v: 0,
        createdAt: "2020-01-01T00:00:00.000Z",
        updatedAt: "2020-01-01T00:00:00.000Z",
      },
      mockUserId,
    );

    expect(Power.findById).toHaveBeenCalledWith("power123");
    expect(document.set).toHaveBeenCalledWith({ name: "Frostball" });
    expect(document.save).toHaveBeenCalled();
    expect(Power.findByIdAndUpdate).not.toHaveBeenCalled();
    expect(logAction).toHaveBeenCalledWith({
      userId: mockUserId,
      action: "Updated Power",
      target: "Power",
      targetId: mockPower._id,
      metadata: {
        before: mockPower,
        after: { ...mockPower, name: "Frostball" },
      },
    });
    expect(result).toEqual({ ...mockPower, name: "Frostball" });
  });

  it("passes a save() validation error on and logs nothing", async () => {
    const document = fakeDocument(mockPower);
    const ruleError = Object.assign(new Error("a model rule failed"), {
      status: 400,
    });
    document.save.mockRejectedValue(ruleError);
    Power.findById.mockResolvedValue(document);

    await expect(
      updatePower("power123", { name: "Frostball" }, mockUserId),
    ).rejects.toBe(ruleError);
    expect(logAction).not.toHaveBeenCalled();
  });

  it("returns null without saving when the power does not exist", async () => {
    Power.findById.mockResolvedValue(null);

    const result = await updatePower(
      "nonexistent",
      { name: "Frostball" },
      mockUserId,
    );

    expect(result).toBeNull();
    expect(logAction).not.toHaveBeenCalled();
  });
});

describe("deletePower", () => {
  it("deletes a power, logs the action, and returns the deleted power", async () => {
    Power.findById.mockReturnValue({
      lean: vi.fn().mockResolvedValue(mockPower),
    });
    Power.findByIdAndDelete.mockResolvedValue();

    const result = await deletePower("power123", mockUserId);

    expect(Power.findByIdAndDelete).toHaveBeenCalledWith("power123");
    expect(logAction).toHaveBeenCalledWith({
      userId: mockUserId,
      action: "Deleted Power",
      target: "Power",
      targetId: mockPower._id,
      metadata: { before: mockPower, after: null },
    });
    expect(result).toEqual(mockPower);
  });

  it("returns null without deleting when power does not exist", async () => {
    Power.findById.mockReturnValue({ lean: vi.fn().mockResolvedValue(null) });

    const result = await deletePower("nonexistent", mockUserId);

    expect(result).toBeNull();
    expect(Power.findByIdAndDelete).not.toHaveBeenCalled();
    expect(logAction).not.toHaveBeenCalled();
  });
});
