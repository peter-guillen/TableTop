import Article from "./article.model.js";
import { logAction } from "../../shared/utils/logger.js";

// Public reads return published articles only. A draft's id answers 404 here,
// so a visitor can't open a draft by guessing its URL.
const getAllArticles = async () => {
  return await Article.find({ status: "published" })
    .populate("author", "username")
    .lean();
};

const getArticleById = async (id) => {
  return await Article.findOne({ _id: id, status: "published" })
    .populate("author", "username")
    .lean();
};

// Editor reads (GET /api/articles/manage, behind content:edit) include drafts
const getAllArticlesForEditors = async () => {
  return await Article.find({}).populate("author", "username").lean();
};

const getArticleByIdForEditors = async (id) => {
  return await Article.findById(id).populate("author", "username").lean();
};

const createArticle = async (articleData, userId) => {
  // The author is always the logged-in editor. Whatever the body says about
  // author, _id or the timestamps is dropped
  const { author, _id, __v, createdAt, updatedAt, ...fields } =
    articleData ?? {};

  const article = await Article.create({ ...fields, author: userId });
  await logAction({
    userId,
    action: "Created Article",
    target: "Article",
    targetId: article._id,
    metadata: { before: null, after: article.toObject() },
  });
  return article;
};

const updateArticle = async (id, updateData, userId) => {
  const before = await Article.findById(id).lean();
  if (!before) return null;

  // The form sends the whole fetched record back, with author populated.
  // author stays the original writer; _id, __v and the timestamps are the
  // server's
  const { author, _id, __v, createdAt, updatedAt, ...changes } =
    updateData ?? {};

  const after = await Article.findByIdAndUpdate(
    id,
    { $set: changes },
    { new: true, runValidators: true },
  )
    .populate("author", "username")
    .lean();

  await logAction({
    userId,
    action: "Updated Article",
    target: "Article",
    targetId: after._id,
    metadata: { before, after },
  });

  return after;
};

const deleteArticle = async (id, userId) => {
  const before = await Article.findById(id).lean();
  if (!before) return null;

  await Article.findByIdAndDelete(id);

  await logAction({
    userId,
    action: "Deleted Article",
    target: "Article",
    targetId: before._id,
    metadata: { before, after: null },
  });

  return before;
};

export {
  getAllArticles,
  getArticleById,
  getAllArticlesForEditors,
  getArticleByIdForEditors,
  createArticle,
  updateArticle,
  deleteArticle,
};
