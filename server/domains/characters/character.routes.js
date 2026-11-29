import express from "express";
const router = express.Router();
import checkAuthenticated from "../../shared/middlewares/checkAuthenticated.js";
import checkAuthorization from "../../shared/middlewares/checkAuthorization.js";
import validateObjectId from "../../shared/middlewares/validateObjectId.js";
import {
  getAllCharacters,
  getCharacterById,
  createCharacter,
  deleteCharacter,
  updateCharacter,
} from "./character.controller.js";

router.get(
  "/",
  checkAuthenticated,
  checkAuthorization("characters:play"),
  getAllCharacters,
);
router.get(
  "/:id",
  checkAuthenticated,
  checkAuthorization("characters:play"),
  validateObjectId,
  getCharacterById,
);

router.post(
  "/",
  checkAuthenticated,
  checkAuthorization("characters:play"),
  createCharacter,
);
router.delete(
  "/:id",
  checkAuthenticated,
  checkAuthorization("characters:play"),
  validateObjectId,
  deleteCharacter,
);
router.patch(
  "/:id",
  checkAuthenticated,
  checkAuthorization("characters:play"),
  validateObjectId,
  updateCharacter,
);

export default router;
