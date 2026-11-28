import Power from "./power.model.js";
import { logAction } from "../../shared/utils/logger.js";

const getAllPowers = async () => {
  return await Power.find({}).lean();
};

const getPowerById = async (id) => {
  return await Power.findById(id).lean();
};

const createPower = async (powerData, userId) => {
  const power = await Power.create(powerData);
  await logAction({
    userId,
    action: "Created Power",
    target: "Power",
    targetId: power._id,
    metadata: { before: null, after: power.toObject() },
  });
  return power;
};

const updatePower = async (id, updateData, userId) => {
  // Load, apply, save() instead of findByIdAndUpdate: an update query only
  // checks fields one at a time and skips the pre("validate") rules in
  // power.model.js, so a PATCH could break them (ROADMAP item 38)
  const power = await Power.findById(id);
  if (!power) return null;

  // The form sends the whole fetched record back. Drop the fields the server
  // owns: a stale __v from the client would make save() look for an old
  // version and fail (VersionError, a 500), and _id and the timestamps
  // aren't editable anyway
  const { _id, __v, createdAt, updatedAt, ...changes } = updateData ?? {};

  const before = power.toObject();
  power.set(changes);
  await power.save();
  const after = power.toObject();

  await logAction({
    userId,
    action: "Updated Power",
    target: "Power",
    targetId: after._id,
    metadata: { before, after },
  });

  return after;
};

const deletePower = async (id, userId) => {
  const before = await Power.findById(id).lean();
  if (!before) return null;

  await Power.findByIdAndDelete(id);

  await logAction({
    userId,
    action: "Deleted Power",
    target: "Power",
    targetId: before._id,
    metadata: { before, after: null },
  });

  return before;
};

export { getAllPowers, getPowerById, createPower, updatePower, deletePower };
