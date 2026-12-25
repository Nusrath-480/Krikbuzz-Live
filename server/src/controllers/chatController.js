import { z } from "zod";

import Match from "../models/Match.js";
import ChatMessage from "../models/ChatMessage.js";
import eventBus from "../services/eventBus.js";

import {
  moderateMessage,
} from "../services/moderationService.js";

const chatSchema = z.object({
  text: z.string().trim().min(1).max(300),
});

export const sendMessage = async (req, res) => {
  try {
    const result = chatSchema.safeParse(req.body);

    if (!result.success) {
      return res.status(400).json({
        message: "Invalid chat message",
      });
    }

    const match = await Match.exists({
      matchId: req.params.id,
    });

    if (!match) {
      return res.status(404).json({
        message: "Match not found",
      });
    }

    const { text } = result.data;

    let moderation;

try {
  moderation = await moderateMessage(text);
} catch (error) {
  console.error("AI Moderation error:", error.message);

  return res.status(503).json({
    message:
      "Chat moderation is temporarily unavailable. Please try again later.",
  });
}

    if (!moderation.allowed) {
      return res.status(422).json({
        message: "Message blocked by moderation",
        reason: moderation.reason,
      });
    }

    const message = await ChatMessage.create({
      matchId: req.params.id,
      userId: req.user._id,
      name: req.user.name,
      text,
      moderationStatus: "approved",
    });

    eventBus.emit(
      "chatMessage",
      message.toObject()
    );

    return res.status(201).json({
      message: "Message sent successfully",
      chat: message,
    });

  } catch (error) {
    console.error("Chat error:", error.message);

    return res.status(500).json({
      message: "Unable to send message",
    });
  }
};

export const getChatMessages = async (req, res) => {
  try {
    const messages = await ChatMessage.find({
      matchId: req.params.id,
      moderationStatus: "approved",
    })
      .sort({ createdAt: -1, _id: -1 })
      .limit(50)
      .lean();

    return res.json({
      messages: messages.reverse(),
    });

  } catch (error) {
    console.error("Chat history error:", error.message);

    return res.status(500).json({
      message: "Unable to retrieve messages",
    });
  }
};