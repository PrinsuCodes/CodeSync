import express from "express";
import {addCodingProfile,removeCodingProfile} from "../controllers/profileController.js";
import authMiddleware from "../middleware/authMiddleware.js";
import {testLeetCode,testCodeforces,testAtCoder,testGfg,testCodechef} from '../controllers/profileController.js'
import { syncLeetCode,syncCodeforces,syncAtCoder ,syncGFG, syncCodeChef} from "../controllers/syncController.js";

const router = express.Router();

router.post("/", authMiddleware, addCodingProfile);
router.delete("/:platform", authMiddleware, removeCodingProfile);
router.get("/test-leetcode/:username",testLeetCode);
router.get("/test-codeforces/:username", testCodeforces);
router.get("/test-atcoder/:username", testAtCoder);
router.get("/test-gfg/:username", testGfg);
router.get("/test-codechef/:username",testCodechef);
router.post("/sync/leetcode", authMiddleware, syncLeetCode);
router.post("/sync/codeforces", authMiddleware, syncCodeforces);
router.post("/sync/atcoder", authMiddleware, syncAtCoder);
router.post("/sync/gfg", authMiddleware, syncGFG);
router.post("/sync/codechef", authMiddleware, syncCodeChef);

export default router;
