
import express from "express";
import {
  getPublicDashboard,
  updatePublicProfile,
} from "../controllers/userController.js";
import authMiddleware from "../middleware/authMiddleware.js";

const router = express.Router();

router.get("/:userId/dashboard", getPublicDashboard);

router.patch("/public-profile", authMiddleware, updatePublicProfile);

export default router;
