import express from "express";
import {verificarToken } from "../middlewares/auth.js";
import { uploadAvatar, getAvatar, deleteAvatar } from "../controllers/avatar.js";

const router = express.Router();

router.put("/me/avatar", verificarToken, uploadAvatar);
router.get("/me/avatar", verificarToken, getAvatar);
router.delete("/me/avatar", verificarToken, deleteAvatar);
router.get("/:id/avatar", verificarToken, getAvatar);

export default router;