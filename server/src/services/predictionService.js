import Prediction from "../models/Prediction.js";
import Ball from "../models/Ball.js";

import {
  getRunsBucket,
  calculatePredictionPoints,
} from "../utils/cricketUtils.js";

export const settlePredictions = async (
  ball,
  session
) => {
  const filter = {
    matchId: ball.matchId,
    cycle: ball.cycle,
    innings: ball.innings,
    over: ball.over,
  };

  const deliveries = await Ball.find(filter)
    .session(session)
    .lean();

  const actualRuns = deliveries.reduce(
    (total, delivery) =>
      total + delivery.runs + delivery.extraRuns,
    0
  );

  const actualBucket = getRunsBucket(actualRuns);

  const buckets = ["0-5", "6-10", "11+"];

  for (const bucket of buckets) {
    await Prediction.updateMany(
      {
        ...filter,
        bucket,
        status: "pending",
      },
      {
        $set: {
          actualRuns,
          actualBucket,
          points: calculatePredictionPoints(
            bucket,
            actualBucket
          ),
          status: "settled",
        },
      },
      { session }
    );
  }
};

export const cancelRemainingPredictions = async (
  matchId,
  cycle,
  innings,
  session
) => {
  await Prediction.updateMany(
    {
      matchId,
      cycle,
      innings,
      status: "pending",
    },
    {
      $set: {
        status: "cancelled",
        points: 0,
      },
    },
    { session }
  );
};