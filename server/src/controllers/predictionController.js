import mongoose from "mongoose";
import { z } from "zod";

import Match from "../models/Match.js";
import Ball from "../models/Ball.js";
import Prediction from "../models/Prediction.js";

const predictionSchema = z.object({
  innings: z.number().int().min(1).max(2),
  over: z.number().int().min(0).max(19),
  bucket: z.enum(["0-5", "6-10", "11+"]),
});

export const createPrediction = async (req, res) => {
  const result = predictionSchema.safeParse(req.body);

  if (!result.success) {
    return res.status(400).json({
      message: "Invalid prediction details",
    });
  }

  if (req.user.role !== "fan") {
    return res.status(403).json({
      message: "Only fans can submit predictions",
    });
  }

  const session = await mongoose.startSession();

  try {
    let prediction;

    await session.withTransaction(async () => {
      const match = await Match.findOneAndUpdate(
        { matchId: req.params.id },
        { $inc: { predictionVersion: 1 } },
        { returnDocument: "after", session }
      );

      if (!match) {
        throw Object.assign(
          new Error("Match not found"),
          { status: 404 }
        );
      }

      const { innings, over, bucket } = result.data;

      const currentOver = Math.floor(
        match.legalBalls / 6
      );

      if (
        innings !== match.innings ||
        over < currentOver ||
        over >= match.maxOvers
      ) {
        throw Object.assign(
          new Error("Prediction window is closed"),
          { status: 409 }
        );
      }

      const started = await Ball.exists({
        matchId: match.matchId,
        cycle: match.cycle,
        innings,
        over,
      }).session(session);

      if (started) {
        throw Object.assign(
          new Error("This over has already started"),
          { status: 409 }
        );
      }

      [prediction] = await Prediction.create(
        [
          {
            userId: req.user._id,
            matchId: match.matchId,
            cycle: match.cycle,
            innings,
            over,
            bucket,
          },
        ],
        { session }
      );
    });

    return res.status(201).json({
      message: "Prediction submitted successfully",
      prediction,
    });

  } catch (error) {
    if (error.code === 11000) {
      return res.status(409).json({
        message: "You already predicted this over",
      });
    }

    if (error.status) {
      return res.status(error.status).json({
        message: error.message,
      });
    }

    console.error("Prediction error:", error.message);

    return res.status(500).json({
      message: "Unable to submit prediction",
    });

  } finally {
    await session.endSession();
  }
};

export const getLeaderboard = async (req, res) => {
  try {
    const leaderboard = await Prediction.aggregate([
      {
        $match: {
          matchId: req.params.id,
          status: "settled",
        },
      },
      {
        $group: {
          _id: "$userId",
          totalPoints: { $sum: "$points" },
          predictions: { $sum: 1 },
          correctPredictions: {
            $sum: {
              $cond: [
                { $eq: ["$points", 10] },
                1,
                0,
              ],
            },
          },
        },
      },
      {
        $sort: {
          totalPoints: -1,
          correctPredictions: -1,
          _id: 1,
        },
      },
      { $limit: 100 },
      {
        $lookup: {
          from: "users",
          localField: "_id",
          foreignField: "_id",
          as: "user",
        },
      },
      { $unwind: "$user" },
      {
        $project: {
          _id: 0,
          userId: "$_id",
          name: "$user.name",
          totalPoints: 1,
          predictions: 1,
          correctPredictions: 1,
        },
      },
    ]);

    return res.json({
      leaderboard: leaderboard.map(
        (entry, index) => ({
          rank: index + 1,
          ...entry,
        })
      ),
    });

  } catch (error) {
    console.error("Leaderboard error:", error.message);

    return res.status(500).json({
      message: "Unable to retrieve leaderboard",
    });
  }
};