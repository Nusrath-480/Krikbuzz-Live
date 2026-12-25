import mongoose from "mongoose";

const ballSchema = new mongoose.Schema(
  {
    matchId: {
      type: String,
      required: true,
    },

    seq: {
      type: Number,
      required: true,
    },

    cycle: {
      type: Number,
      required: true,
    },

    innings: {
      type: Number,
      required: true,
    },

    over: {
      type: Number,
      required: true,
    },

    ball: {
      type: Number,
      required: true,
    },

    batsman: {
      type: String,
      required: true,
    },

    bowler: {
      type: String,
      required: true,
    },

    battingTeam: {
      type: String,
      required: true,
    },

    runs: {
      type: Number,
      default: 0,
    },

    extraRuns: {
      type: Number,
      default: 0,
    },

    extraType: {
      type: String,
      enum: ["none", "wide", "no-ball"],
      default: "none",
    },

    isLegal: {
      type: Boolean,
      default: true,
    },

    isWicket: {
      type: Boolean,
      default: false,
    },

    event: {
      type: String,
      enum: [
        "dot",
        "single",
        "double",
        "triple",
        "four",
        "six",
        "wicket",
        "wide",
        "no-ball",
      ],
      required: true,
    },

    commentary: {
      type: String,
      default: "",
    },

    commentaryStatus: {
        type: String,
        enum: [
            "pending",
            "generated",
            "failed",
            "fallback",
            "ai_template",
        ],
        default: "fallback",
    },

    score: {
      runs: Number,
      wickets: Number,
      legalBalls: Number,
      overs: String,
      runRate: Number,
    },
  },
  {
    timestamps: true,
  }
);

ballSchema.index(
  { matchId: 1, seq: 1 },
  { unique: true }
);

ballSchema.index({
  matchId: 1,
  cycle: 1,
  innings: 1,
  over: 1,
});

const Ball = mongoose.model("Ball", ballSchema);

export default Ball;