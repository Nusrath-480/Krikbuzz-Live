import Match from "../models/Match.js";
import Ball from "../models/Ball.js";

import {
  formatOvers,
  calculateRunRate,
} from "../utils/cricketUtils.js";

export const getMatchContext = async (matchId) => {
  const match = await Match.findOne({
    matchId,
  }).lean();

  if (!match) return null;

  const balls = await Ball.find({
    matchId,
    cycle: match.cycle,
    seq: { $lte: match.lastSeq },
  })
    .sort({ seq: 1 })
    .lean();

  const battingStats = {};
  const bowlingStats = {};

  let fours = 0;
  let sixes = 0;

  for (const ball of balls) {
    const batterKey =
      `${ball.innings}:${ball.batsman}`;

    const bowlerKey =
      `${ball.innings}:${ball.bowler}`;

    if (!battingStats[batterKey]) {
      battingStats[batterKey] = {
        name: ball.batsman,
        team: ball.battingTeam,
        innings: ball.innings,
        runs: 0,
        balls: 0,
        fours: 0,
        sixes: 0,
      };
    }

    if (!bowlingStats[bowlerKey]) {
      bowlingStats[bowlerKey] = {
        name: ball.bowler,
        innings: ball.innings,
        legalBalls: 0,
        runsConceded: 0,
        wickets: 0,
      };
    }

    const batter = battingStats[batterKey];
    const bowler = bowlingStats[bowlerKey];

    batter.runs += ball.runs;

    if (ball.extraType !== "wide") {
      batter.balls++;
    }

    if (ball.isLegal) {
      bowler.legalBalls++;
    }

    bowler.runsConceded +=
      ball.runs + ball.extraRuns;

    if (ball.event === "four") {
      batter.fours++;
      fours++;
    }

    if (ball.event === "six") {
      batter.sixes++;
      sixes++;
    }

    if (ball.isWicket) {
      bowler.wickets++;
    }
  }

  const batting = Object.values(battingStats)
    .sort((a, b) => b.runs - a.runs);

  const bowling = Object.values(bowlingStats)
    .map((bowler) => ({
      ...bowler,
      overs: formatOvers(bowler.legalBalls),
      economy: calculateRunRate(
        bowler.runsConceded,
        bowler.legalBalls
      ),
    }))
    .sort((a, b) => b.wickets - a.wickets);

  const remainingBalls = Math.max(
    0,
    match.maxOvers * 6 - match.legalBalls
  );

  const runsRequired =
    match.innings === 2 && match.target !== null
      ? Math.max(0, match.target - match.runs)
      : null;

  return {
    title: match.title,
    cycle: match.cycle,
    asOfSequence: match.lastSeq,
    status: match.status,
    innings: match.innings,
    battingTeam: match.battingTeam,
    bowlingTeam: match.bowlingTeam,

    score: {
      runs: match.runs,
      wickets: match.wickets,
      overs: formatOvers(match.legalBalls),
      extras: match.extras,
      runRate: calculateRunRate(
        match.runs,
        match.legalBalls
      ),
    },

    target: match.target,
    runsRequired,
    remainingBalls,

    requiredRunRate:
      runsRequired !== null && remainingBalls > 0
        ? calculateRunRate(
            runsRequired,
            remainingBalls
          )
        : null,

    previousInnings: match.inningsScores,

    boundaries: {
      fours,
      sixes,
      total: fours + sixes,
    },

    battingStats: batting,
    bowlingStats: bowling,

    recentDeliveries: balls.slice(-12).map((ball) => ({
      seq: ball.seq,
      innings: ball.innings,
      batsman: ball.batsman,
      bowler: ball.bowler,
      event: ball.event,
      runs: ball.runs,
      extraRuns: ball.extraRuns,
      score: ball.score,
    })),
  };
};