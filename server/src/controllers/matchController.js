import Match from "../models/Match.js";
import Ball from "../models/Ball.js";
import { simulateBall } from "../services/simulationService.js";

import {
  formatOvers,
  calculateRunRate,
} from "../utils/cricketUtils.js";

// GET ALL MATCHES
export const getMatches = async (req, res) => {
  try {
    const matches = await Match.find()
      .sort({ createdAt: -1 })
      .lean();

    const result = matches.map((match) => ({
      ...match,
      id: match.matchId,
      overs: formatOvers(match.legalBalls),
      runRate: calculateRunRate(
        match.runs,
        match.legalBalls
      ),
    }));

    return res.json({
      matches: result,
    });

  } catch (error) {
    console.error("Get matches error:", error.message);

    return res.status(500).json({
      message: "Unable to retrieve matches",
    });
  }
};

// GET BALL HISTORY
export const getBalls = async (req, res) => {
  try {
    const { id } = req.params;
    const since = Number(req.query.since ?? 0);

    if (!Number.isSafeInteger(since) || since < 0) {
      return res.status(400).json({
        message: "Invalid sequence number",
      });
    }

    const match = await Match.exists({
      matchId: id,
    });

    if (!match) {
      return res.status(404).json({
        message: "Match not found",
      });
    }

    const balls = await Ball.find({
      matchId: id,
      seq: { $gt: since },
    })
      .sort({ seq: 1 })
      .lean();

    return res.json({
      balls,
    });

  } catch (error) {
    console.error("Get balls error:", error.message);

    return res.status(500).json({
      message: "Unable to retrieve balls",
    });
  }
};

// ADMIN-ONLY SIMULATION
export const simulateMatch = async (req, res) => {
  try {
    const { id } = req.params;

    const match = await Match.exists({
      matchId: id,
    });

    if (!match) {
      return res.status(404).json({
        message: "Match not found",
      });
    }

    const ball = await simulateBall(id);

    return res.status(201).json({
      message: "Ball simulated successfully",
      ball,
    });

  } catch (error) {
    console.error("Simulation error:", error.message);

    return res.status(500).json({
      message: "Unable to simulate ball",
    });
  }
};