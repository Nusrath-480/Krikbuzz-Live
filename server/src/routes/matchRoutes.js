import express from "express";

import {
  getMatches,
  getBalls,
  simulateMatch,
} from "../controllers/matchController.js";

import {
  protect,
  adminOnly,
} from "../middleware/authMiddleware.js";
import {
  createPrediction,
  getLeaderboard,
} from "../controllers/predictionController.js";
import {
  sendMessage,
  getChatMessages,
} from "../controllers/chatController.js";

import chatRateLimiter
  from "../middleware/chatRateLimiter.js";
import {
  askMatch,
} from "../controllers/askController.js";

import {
  askRateLimiter,
} from "../middleware/askRateLimiter.js";  

const router = express.Router();

router.get("/", getMatches);

router.get("/:id/balls", getBalls);

router.post(
  "/:id/simulate",
  protect,
  adminOnly,
  simulateMatch
);
router.post(
  "/:id/predictions",
  protect,
  createPrediction
);

router.get(
  "/:id/leaderboard",
  getLeaderboard
);
router.get(
  "/:id/chat",
  getChatMessages
);

router.post(
  "/:id/chat",
  protect,
  chatRateLimiter,
  sendMessage
);
router.post(
  "/:id/ask",
  askRateLimiter,
  askMatch
);

export default router;