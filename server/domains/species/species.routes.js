import express from "express";
const router = express.Router();
import checkAuthenticated from "../../shared/middlewares/checkAuthenticated.js";
import checkAuthorization from "../../shared/middlewares/checkAuthorization.js";
import validateObjectId from "../../shared/middlewares/validateObjectId.js";
import {
  getAllSpecies,
  getSpeciesById,
  createSpecies,
  deleteSpecies,
  updateSpecies,
} from "./species.controller.js";

router.get("/", getAllSpecies);
router.get("/:id", validateObjectId, getSpeciesById);

router.post(
  "/",
  checkAuthenticated,
  checkAuthorization("content:edit"),
  createSpecies,
);
router.delete(
  "/:id",
  checkAuthenticated,
  checkAuthorization("content:delete"),
  validateObjectId,
  deleteSpecies,
);
router.patch(
  "/:id",
  checkAuthenticated,
  checkAuthorization("content:edit"),
  validateObjectId,
  updateSpecies,
);

export default router;
