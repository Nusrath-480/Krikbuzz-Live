import mongoose from "mongoose";
import Match from "../models/Match.js";
import Ball from "../models/Ball.js";
import generateDelivery from "../simulator/generateDelivery.js";
import { players, bowlers } from "../simulator/players.js";
import eventBus from "./eventBus.js";

import {
  formatOvers,
  calculateRunRate,
} from "../utils/cricketUtils.js";

import {
  settlePredictions,
  cancelRemainingPredictions,
} from "./predictionService.js";

import {
  enqueueCommentary,
} from "./commentaryService.js";

import {
  formatCommentary,
} from "../utils/formatCommentary.js";

export const simulateBall = async (matchId = "demo") => {
  const session = await mongoose.startSession();

  let savedBall;

  try {
    await session.withTransaction(async () => {
      const match = await Match.findOne({
        matchId,
      }).session(session);

      if (!match) {
        throw new Error("Match not found");
      }

      // Generate a new cricket delivery
      const delivery = generateDelivery();

      const battingPlayers = players[match.battingTeam];
      const bowlingPlayers = bowlers[match.bowlingTeam];

      const over = Math.floor(match.legalBalls / 6);

      const batsman = battingPlayers[match.strikerIndex];

      const bowler =
        bowlingPlayers[over % bowlingPlayers.length];

      const ballNumber = (match.legalBalls % 6) + 1;

      const currentInnings = match.innings;
      const currentCycle = match.cycle;
      const currentBattingTeam = match.battingTeam;

      // Update match score
      match.runs += delivery.runs + delivery.extraRuns;
      match.extras += delivery.extraRuns;

      // Count only legal deliveries
      if (delivery.isLegal) {
        match.legalBalls += 1;
      }

      // Handle wickets and introduce the next batsman
      if (delivery.isWicket) {
        match.wickets += 1;

        if (match.nextBatterIndex < battingPlayers.length) {
          match.strikerIndex = match.nextBatterIndex;
          match.nextBatterIndex += 1;
        }
      }

      // Rotate strike after odd batting runs
      if (delivery.runs % 2 !== 0) {
        [match.strikerIndex, match.nonStrikerIndex] = [
          match.nonStrikerIndex,
          match.strikerIndex,
        ];
      }

      // Rotate strike at the end of an over
      if (
        delivery.isLegal &&
        match.legalBalls % 6 === 0
      ) {
        [match.strikerIndex, match.nonStrikerIndex] = [
          match.nonStrikerIndex,
          match.strikerIndex,
        ];
      }

      // Increment the persistent ball sequence
      match.lastSeq += 1;

      // Store delivery before changing innings
      const [ball] = await Ball.create(
        [
          {
            matchId,
            seq: match.lastSeq,
            cycle: currentCycle,
            innings: currentInnings,
            over,
            ball: ballNumber,
            batsman,
            bowler,
            battingTeam: currentBattingTeam,

            ...delivery,

            // Generate factual fallback commentary
            commentary: formatCommentary({
              ...delivery,
              batsman,
              bowler,
              battingTeam: currentBattingTeam,
              seq: match.lastSeq,
            }),

            commentaryStatus: "fallback",

            // Store the score after this delivery
            score: {
              runs: match.runs,
              wickets: match.wickets,
              legalBalls: match.legalBalls,

              overs: formatOvers(match.legalBalls),

              runRate: calculateRunRate(
                match.runs,
                match.legalBalls
              ),
            },
          },
        ],
        { session }
      );

      savedBall = ball;

      // Settle predictions after six legal deliveries
      if (
        delivery.isLegal &&
        match.legalBalls % 6 === 0
      ) {
        await settlePredictions(ball, session);
      }

      // Check whether the innings is completed
      const inningsCompleted =
        match.legalBalls >= match.maxOvers * 6 ||
        match.wickets >= 10 ||
        (
          match.innings === 2 &&
          match.target !== null &&
          match.runs >= match.target
        );

      if (inningsCompleted) {
        // Cancel remaining unsettled predictions
        await cancelRemainingPredictions(
          matchId,
          currentCycle,
          currentInnings,
          session
        );

        // Store completed innings statistics
        match.inningsScores.push({
          innings: match.innings,
          team: match.battingTeam,
          runs: match.runs,
          wickets: match.wickets,
          legalBalls: match.legalBalls,
        });

        if (match.innings === 1) {
          // Start the second innings
          match.target = match.runs + 1;
          match.innings = 2;

          // Swap batting and bowling teams
          [match.battingTeam, match.bowlingTeam] = [
            match.bowlingTeam,
            match.battingTeam,
          ];
        } else {
          // Restart the always-live demo match
          match.cycle += 1;
          match.innings = 1;
          match.battingTeam = match.teamA;
          match.bowlingTeam = match.teamB;
          match.target = null;
          match.inningsScores = [];
        }

        // Reset innings statistics
        match.runs = 0;
        match.wickets = 0;
        match.legalBalls = 0;
        match.extras = 0;

        // Reset batting positions
        match.strikerIndex = 0;
        match.nonStrikerIndex = 1;
        match.nextBatterIndex = 2;
      }

      // Save updated match state
      await match.save({ session });
    });

    // Broadcast the committed delivery immediately
    eventBus.emit("ball", savedBall);

    // Process optional AI commentary in the background
    // Do not await this function
    enqueueCommentary(savedBall);

    // Notify fans when the leaderboard is updated
    if (
      savedBall.isLegal &&
      savedBall.score.legalBalls % 6 === 0
    ) {
      eventBus.emit("leaderboardUpdated", {
        matchId: savedBall.matchId,
      });
    }

    return savedBall;

  } finally {
    // Always release the MongoDB session
    await session.endSession();
  }
};