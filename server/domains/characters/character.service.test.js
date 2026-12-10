import { describe, it, expect, vi, beforeEach } from "vitest";

vi.mock("./character.model.js", () => ({
  default: {
    find: vi.fn(),
    findOne: vi.fn(),
    create: vi.fn(),
    findOneAndDelete: vi.fn(),
  },
}));

vi.mock("../../shared/utils/logger.js", () => ({
  logAction: vi.fn(),
}));

import Character from "./character.model.js";
import { logAction } from "../../shared/utils/logger.js";
import {
  getAllCharacters,
  getCharacterById,
  createCharacter,
  updateCharacter,
  deleteCharacter,
} from "./character.service.js";

const mockUserId = "user456";

const mockCharacter = {
  _id: "character123",
  userId: mockUserId,
  identity: { name: "Aria" },
  mode: "classed",
};

beforeEach(() => vi.clearAllMocks());

describe("getAllCharacters", () => {
  it("returns only the user's characters", async () => {
    Character.find.mockReturnValue({
      lean: vi.fn().mockResolvedValue([mockCharacter]),
    });

    const result = await getAllCharacters(mockUserId);

    expect(result).toEqual([mockCharacter]);
    expect(Character.find).toHaveBeenCalledWith({ userId: mockUserId });
  });
});

describe("getCharacterById", () => {
  it("looks the character up by id and owner", async () => {
    Character.findOne.mockReturnValue({
      lean: vi.fn().mockResolvedValue(mockCharacter),
    });

    const result = await getCharacterById("character123", mockUserId);

    expect(result).toEqual(mockCharacter);
    expect(Character.findOne).toHaveBeenCalledWith({
      _id: "character123",
      userId: mockUserId,
    });
  });

  it("returns null when the character doesn't exist or belongs to someone else", async () => {
    Character.findOne.mockReturnValue({
      lean: vi.fn().mockResolvedValue(null),
    });

    const result = await getCharacterById("character123", "otherUser");

    expect(result).toBeNull();
  });
});

describe("createCharacter", () => {
  it("drops fields outside the allowlist, sets the owner, logs, and returns the character", async () => {
    const created = {
      ...mockCharacter,
      toObject: vi.fn().mockReturnValue(mockCharacter),
    };
    Character.create.mockResolvedValue(created);

    const result = await createCharacter(
      {
        identity: { name: "Aria" },
        mode: "classed",
        userId: "attackerId",
        _id: "forcedId",
      },
      mockUserId,
    );

    expect(Character.create).toHaveBeenCalledWith({
      identity: { name: "Aria" },
      mode: "classed",
      userId: mockUserId,
    });
    expect(logAction).toHaveBeenCalledWith({
      userId: mockUserId,
      action: "Created Character",
      target: "Character",
      targetId: mockCharacter._id,
      metadata: { before: null, after: mockCharacter },
    });
    expect(result).toEqual(created);
  });
});

describe("updateCharacter", () => {
  // A stand-in for the loaded document: set() replaces a section, the way
  // Mongoose does with a nested path
  const loaded = (data) => ({
    data: structuredClone(data),
    toObject() {
      return structuredClone(this.data);
    },
    set: vi.fn(function (key, value) {
      this.data[key] = value;
    }),
    save: vi.fn().mockResolvedValue(undefined),
  });

  it("updates only allowed fields on the owner's character and logs before and after", async () => {
    const character = loaded(mockCharacter);
    Character.findOne.mockResolvedValue(character);

    const result = await updateCharacter(
      "character123",
      { identity: { name: "Aria II" }, userId: "attackerId", _id: "forcedId" },
      mockUserId,
    );

    const updated = { ...mockCharacter, identity: { name: "Aria II" } };
    expect(Character.findOne).toHaveBeenCalledWith({
      _id: "character123",
      userId: mockUserId,
    });
    expect(character.set.mock.calls).toEqual([
      ["identity", { name: "Aria II" }],
    ]);
    expect(character.save).toHaveBeenCalled();
    expect(logAction).toHaveBeenCalledWith({
      userId: mockUserId,
      action: "Updated Character",
      target: "Character",
      targetId: updated._id,
      metadata: { before: mockCharacter, after: updated },
    });
    expect(result).toEqual(updated);
  });

  it("doesn't set sections that are sent back unchanged", async () => {
    const character = loaded(mockCharacter);
    Character.findOne.mockResolvedValue(character);

    await updateCharacter(
      "character123",
      { identity: { name: "Aria" }, mode: "classless" },
      mockUserId,
    );

    expect(character.set.mock.calls).toEqual([["mode", "classless"]]);
  });

  it("doesn't log changes made during play, unless something else changed too", async () => {
    const character = loaded(mockCharacter);
    Character.findOne.mockResolvedValue(character);
    const play = {
      stats: { resources: { hp: 12, mom: 1 } },
      conditions: ["condition123"],
    };

    const result = await updateCharacter("character123", play, mockUserId);
    expect(result).toEqual({ ...mockCharacter, ...play });
    expect(character.save).toHaveBeenCalled();
    expect(logAction).not.toHaveBeenCalled();

    await updateCharacter(
      "character123",
      { stats: { resources: { mom: 0 } }, identity: { name: "Aria II" } },
      mockUserId,
    );
    expect(logAction).toHaveBeenCalledTimes(1);
  });

  it("doesn't log when the save is refused", async () => {
    const character = loaded(mockCharacter);
    character.save.mockRejectedValue(new Error("Fireball requires level 4"));
    Character.findOne.mockResolvedValue(character);

    await expect(
      updateCharacter("character123", { mode: "classless" }, mockUserId),
    ).rejects.toThrow("Fireball requires level 4");
    expect(logAction).not.toHaveBeenCalled();
  });

  it("returns null without updating or logging when the character isn't the user's", async () => {
    Character.findOne.mockResolvedValue(null);

    const result = await updateCharacter(
      "character123",
      { identity: { name: "Aria II" } },
      "otherUser",
    );

    expect(result).toBeNull();
    expect(logAction).not.toHaveBeenCalled();
  });
});

describe("deleteCharacter", () => {
  it("deletes the owner's character, logs, and returns it", async () => {
    Character.findOneAndDelete.mockReturnValue({
      lean: vi.fn().mockResolvedValue(mockCharacter),
    });

    const result = await deleteCharacter("character123", mockUserId);

    expect(Character.findOneAndDelete).toHaveBeenCalledWith({
      _id: "character123",
      userId: mockUserId,
    });
    expect(logAction).toHaveBeenCalledWith({
      userId: mockUserId,
      action: "Deleted Character",
      target: "Character",
      targetId: mockCharacter._id,
      metadata: { before: mockCharacter, after: null },
    });
    expect(result).toEqual(mockCharacter);
  });

  it("returns null without logging when the character isn't the user's", async () => {
    Character.findOneAndDelete.mockReturnValue({
      lean: vi.fn().mockResolvedValue(null),
    });

    const result = await deleteCharacter("character123", "otherUser");

    expect(result).toBeNull();
    // The owner filter is part of the delete itself
    expect(Character.findOneAndDelete).toHaveBeenCalledWith({
      _id: "character123",
      userId: "otherUser",
    });
    expect(logAction).not.toHaveBeenCalled();
  });
});
