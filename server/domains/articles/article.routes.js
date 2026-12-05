import express from "express";
const router = express.Router();
import checkAuthenticated from "../../shared/middlewares/checkAuthenticated.js";
import checkAuthorization from "../../shared/middlewares/checkAuthorization.js";
import validateObjectId from "../../shared/middlewares/validateObjectId.js";

import {
  getAllArticles,
  getArticleById,
  getAllArticlesForEditors,
  getArticleByIdForEditors,
  createArticle,
  deleteArticle,
  updateArticle,
} from "./article.controller.js";

// Editor reads include drafts. Declared before "/:id", which would otherwise
// take "manage" as an id
router.get(
  "/manage",
  checkAuthenticated,
  checkAuthorization("content:edit"),
  getAllArticlesForEditors,
);
router.get(
  "/manage/:id",
  checkAuthenticated,
  checkAuthorization("content:edit"),
  validateObjectId,
  getArticleByIdForEditors,
);

// Public reads: published articles only
router.get("/", getAllArticles);
router.get("/:id", validateObjectId, getArticleById);

router.post(
  "/",
  checkAuthenticated,
  checkAuthorization("content:edit"),
  createArticle,
);
router.patch(
  "/:id",
  checkAuthenticated,
  checkAuthorization("content:edit"),
  validateObjectId,
  updateArticle,
);
router.delete(
  "/:id",
  checkAuthenticated,
  checkAuthorization("content:delete"),
  validateObjectId,
  deleteArticle,
);

export default router;
