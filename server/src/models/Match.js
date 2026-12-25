import mongoose from "mongoose";

const matchSchema = new mongoose.Schema(
  {
    matchId: {
      type: String,
      required: true,
      unique: true,
    },

    title: {
      type: String,
      required: true,
    },

    teamA: {
      type: String,
      required: true,
    },

    teamB: {
      type: String,
      required: true,
    },

    battingTeam: {
      type: String,
      required: true,
    },

    bowlingTeam: {
      type: String,
      required: true,
    },

    status: {
      type: String,
      enum: ["upcoming", "live", "completed"],
      default: "live",
    },

    innings: {
      type: Number,
      default: 1,
    },

    runs: {
      type: Number,
      default: 0,
    },

    wickets: {
      type: Number,
      default: 0,
    },

    legalBalls: {
      type: Number,
      default: 0,
    },

    extras: {
      type: Number,
      default: 0,
    },

    lastSeq: {
      type: Number,
      default: 0,
    },

    maxOvers: {
      type: Number,
      default: 20,
    },

    target: {
      type: Number,
      default: null,
    },

    cycle: {
      type: Number,
      default: 1,
    },
    strikerIndex: {
  type: Number,
  default: 0,
},

nonStrikerIndex: {
  type: Number,
  default: 1,
},

nextBatterIndex: {
  type: Number,
  default: 2,
},
predictionVersion: {
  type: Number,
  default: 0,
},

    inningsScores: [
      {
        innings: Number,
        team: String,
        runs: Number,
        wickets: Number,
        legalBalls: Number,
      },
    ],
  },
  {
    timestamps: true,
  }
);

const Match = mongoose.model("Match", matchSchema);

export default Match;