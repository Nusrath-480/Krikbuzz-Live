import mongoose from "mongoose";

const chatMessageSchema = new mongoose.Schema(
  {
    matchId: {
      type: String,
      required: true,
    },

    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },

    name: {
      type: String,
      required: true,
    },

    text: {
      type: String,
      required: true,
      trim: true,
      maxlength: 300,
    },

    moderationStatus: {
      type: String,
      enum: ["approved", "pending"],
      default: "pending",
    },
  },
  {
    timestamps: true,
  }
);

chatMessageSchema.index({
  matchId: 1,
  createdAt: -1,
});

export default mongoose.model(
  "ChatMessage",
  chatMessageSchema
);