import Item from "./item.model.js";
import { logAction } from "../../shared/utils/logger.js";

const getAllItems = async () => {
  return await Item.find({}).lean();
};

const getItemById = async (id) => {
  return await Item.findById(id).lean();
};

const createItem = async (itemData, userId) => {
  const item = await Item.create(itemData);
  await logAction({
    userId,
    action: "Created Item",
    target: "Item",
    targetId: item._id,
    metadata: { before: null, after: item.toObject() },
  });
  return item;
};

const updateItem = async (id, updateData, userId) => {
  // Load, apply, save() instead of findByIdAndUpdate: an update query only
  // checks fields one at a time and skips the pre("validate") rules in
  // item.model.js, so a PATCH could break them (ROADMAP item 38)
  const item = await Item.findById(id);
  if (!item) return null;

  // The form sends the whole fetched record back. Drop the fields the server
  // owns: a stale __v from the client would make save() look for an old
  // version and fail (VersionError, a 500), and _id and the timestamps
  // aren't editable anyway
  const { _id, __v, createdAt, updatedAt, ...changes } = updateData ?? {};

  const before = item.toObject();
  item.set(changes);
  await item.save();
  const after = item.toObject();

  await logAction({
    userId,
    action: "Updated Item",
    target: "Item",
    targetId: after._id,
    metadata: { before, after },
  });

  return after;
};

const deleteItem = async (id, userId) => {
  const before = await Item.findById(id).lean();
  if (!before) return null;

  await Item.findByIdAndDelete(id);

  await logAction({
    userId,
    action: "Deleted Item",
    target: "Item",
    targetId: before._id,
    metadata: { before, after: null },
  });

  return before;
};

export { getAllItems, getItemById, createItem, updateItem, deleteItem };
