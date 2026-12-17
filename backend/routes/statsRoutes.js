import express from "express";
import { getMyPlatformStats } from "../controllers/statsController.js";
import authMiddleware from "../middleware/authMiddleware.js";

const router = express.Router();

router.get("/me", authMiddleware, getMyPlatformStats);

export default router;