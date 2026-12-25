import "dotenv/config";
import { createServer } from "node:http";

import app from "./app.js";
import connectDB from "./config/db.js";
import validateEnv from "./config/validateEnv.js";

import initializeDemo from "./simulator/initializeDemo.js";
import { startSimulator } from "./simulator/startSimulator.js";

import Match from "./models/Match.js";
import Ball from "./models/Ball.js";
import User from "./models/User.js";
import Prediction from "./models/Prediction.js";
import ChatMessage from "./models/ChatMessage.js";

import {
  initializeWebSocket,
} from "./websocket/websocketHub.js";

const PORT = process.env.PORT || 5000;

const startServer = async () => {
  try {
    validateEnv();

    await connectDB();

    await Promise.all([
      Match.init(),
      Ball.init(),
      User.init(),
      Prediction.init(),
      ChatMessage.init(),
    ]);

    await initializeDemo();

    const server = createServer(app);

    initializeWebSocket(server);

    server.listen(PORT, "0.0.0.0", () => {
      console.log(
        `Krikbuzz Live server running on port ${PORT}`
      );

      startSimulator();
    });

  } catch (error) {
    console.error(
      "Server startup failed:",
      error.message
    );

    process.exit(1);
  }
};

startServer();