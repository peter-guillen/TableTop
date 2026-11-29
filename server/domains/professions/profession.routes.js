import express from "express";
const router = express.Router();
import checkAuthenticated from "../../shared/middlewares/checkAuthenticated.js";
import checkAuthorization from "../../shared/middlewares/checkAuthorization.js";
import validateObjectId from "../../shared/middlewares/validateObjectId.js";

import {
  getAllProfessions,
  getProfessionById,
  createProfession,
  deleteProfession,
  updateProfession,
} from "./profession.controller.js";

router.get("/", getAllProfessions);
router.get("/:id", validateObjectId, getProfessionById);

router.post(
  "/",
  checkAuthenticated,
  checkAuthorization("content:edit"),
  createProfession,
);
router.patch(
  "/:id",
  checkAuthenticated,
  checkAuthorization("content:edit"),
  validateObjectId,
  updateProfession,
);
router.delete(
  "/:id",
  checkAuthenticated,
  checkAuthorization("content:delete"),
  validateObjectId,
  deleteProfession,
);

export default router;
