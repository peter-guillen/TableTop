import { isDeepStrictEqual } from "node:util";
import Character from "./character.model.js";
import { logAction } from "../../shared/utils/logger.js";

// Fields a player may set. Anything else in the body (userId, _id,
// timestamps) is dropped, so a character can't be moved to another account.
const ALLOWED_FIELDS = [
  "identity",
  "origin",
  "mode",
  "archetype",
  "progression",
  "stats",
  "inventory",
  "equipment",
  "powers",
  "skillRanks",
];

// Every query is scoped to the owner, so a player only ever sees or changes
// their own characters.

const getAllCharacters = async (userId) => {
  return await Character.find({ userId }).lean();
};

const getCharacterById = async (id, userId) => {
  return await Character.findOne({ _id: id, userId }).lean();
};

const createCharacter = async (characterData, userId) => {
  const allowed = Object.fromEntries(
    Object.entries(characterData ?? {}).filter(([key]) =>
      ALLOWED_FIELDS.includes(key),
    ),
  );

  const character = await Character.create({ ...allowed, userId });
  await logAction({
    userId,
    action: "Created Character",
    target: "Character",
    targetId: character._id,
    metadata: { before: null, after: character.toObject() },
  });
  return character;
};

const updateCharacter = async (id, updateData, userId) => {
  // Load, set, save() instead of findOneAndUpdate: an update query skips the
  // pre("validate") rules in character.model.js
  const character = await Character.findOne({ _id: id, userId });
  if (!character) return null;

  const allowed = Object.fromEntries(
    Object.entries(updateData ?? {}).filter(([key]) =>
      ALLOWED_FIELDS.includes(key),
    ),
  );

  const before = character.toObject();
  const stored = JSON.parse(JSON.stringify(before));
  for (const [key, value] of Object.entries(allowed)) {
    // The form sends the whole character back. Mongoose marks a nested section
    // as modified even when it's set to the same values, which would run the
    // power rules on a plain rename, so unchanged sections are skipped.
    if (isDeepStrictEqual(stored[key], value)) continue;
    // set(key, value) replaces the whole section, so a field the player cleared
    // (like age) goes away. set(allowed) would merge and keep it.
    character.set(key, value);
  }
  await character.save();
  const after = character.toObject();

  await logAction({
    userId,
    action: "Updated Character",
    target: "Character",
    targetId: after._id,
    metadata: { before, after },
  });

  return after;
};

const deleteCharacter = async (id, userId) => {
  // One query: the ownership check and the delete can't drift apart
  const before = await Character.findOneAndDelete({ _id: id, userId }).lean();
  if (!before) return null;

  await logAction({
    userId,
    action: "Deleted Character",
    target: "Character",
    targetId: before._id,
    metadata: { before, after: null },
  });

  return before;
};

export {
  getAllCharacters,
  getCharacterById,
  createCharacter,
  updateCharacter,
  deleteCharacter,
};
