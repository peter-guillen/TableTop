import Profession from "./profession.model.js";
import { logAction } from "../../shared/utils/logger.js";

const getAllProfessions = async () => {
  return await Profession.find({}).lean();
};

const getProfessionById = async (id) => {
  return await Profession.findById(id).lean();
};

const createProfession = async (professionData, userId) => {
  const profession = await Profession.create(professionData);
  await logAction({
    userId,
    action: "Created Profession",
    target: "Profession",
    targetId: profession._id,
    metadata: { before: null, after: profession.toObject() },
  });
  return profession;
};

const updateProfession = async (id, updateData, userId) => {
  // Load, apply, save() instead of findByIdAndUpdate: an update query only
  // checks fields one at a time and skips the grant rules in
  // profession.model.js's pre("validate"), so a PATCH could break them
  const profession = await Profession.findById(id);
  if (!profession) return null;

  // The form sends the whole fetched record back. Drop the fields the server
  // owns: a stale __v would make save() fail with a VersionError (a 500)
  const { _id, __v, createdAt, updatedAt, ...changes } = updateData ?? {};

  const before = profession.toObject();
  profession.set(changes);
  await profession.save();
  const after = profession.toObject();

  await logAction({
    userId,
    action: "Updated Profession",
    target: "Profession",
    targetId: after._id,
    metadata: { before, after },
  });

  return after;
};

const deleteProfession = async (id, userId) => {
  const before = await Profession.findById(id).lean();
  if (!before) return null;

  await Profession.findByIdAndDelete(id);

  await logAction({
    userId,
    action: "Deleted Profession",
    target: "Profession",
    targetId: before._id,
    metadata: { before, after: null },
  });

  return before;
};

export {
  getAllProfessions,
  getProfessionById,
  createProfession,
  updateProfession,
  deleteProfession,
};
