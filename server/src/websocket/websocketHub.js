import { WebSocketServer, WebSocket } from "ws";

import Match from "../models/Match.js";
import Ball from "../models/Ball.js";
import eventBus from "../services/eventBus.js";

const REPLAY_BATCH_SIZE = 500;
const MAX_BUFFERED_AMOUNT = 1024 * 1024;
const HEARTBEAT_INTERVAL = 30000;

export const initializeWebSocket = (server) => {
  const allowedOrigins = (
    process.env.CLIENT_URL ||
    "http://localhost:5173"
  )
    .split(",")
    .map((origin) => origin.trim())
    .filter(Boolean);

  const wss = new WebSocketServer({
    server,
    path: "/ws",
    maxPayload: 16 * 1024,
    perMessageDeflate: false,

    verifyClient: ({ origin }) => {
      if (!origin) return true;

      return allowedOrigins.includes(origin);
    },
  });

  // Share identical database queries that are
  // currently in progress.
  const pendingMatchQueries = new Map();
  const pendingReplayQueries = new Map();

  // ==========================================
  // SHARED MATCH LOOKUP
  // ==========================================

  const getMatch = (matchId) => {
    if (pendingMatchQueries.has(matchId)) {
      return pendingMatchQueries.get(matchId);
    }

    const query = Match.findOne({ matchId })
      .select("matchId lastSeq")
      .lean()
      .exec()
      .finally(() => {
        pendingMatchQueries.delete(matchId);
      });

    pendingMatchQueries.set(matchId, query);

    return query;
  };

  // ==========================================
  // SHARED REPLAY LOOKUP
  // ==========================================

  const getReplayBalls = (matchId, since) => {
    const key = JSON.stringify([matchId, since]);

    if (pendingReplayQueries.has(key)) {
      return pendingReplayQueries.get(key);
    }

    const query = Ball.find({
      matchId,
      seq: { $gt: since },
    })
      .sort({ seq: 1 })
      .limit(REPLAY_BATCH_SIZE)
      .lean()
      .exec()
      .finally(() => {
        pendingReplayQueries.delete(key);
      });

    pendingReplayQueries.set(key, query);

    return query;
  };

  // ==========================================
  // SAFE SERIALIZED MESSAGE DELIVERY
  // ==========================================

  const send = (socket, payload) => {
    if (socket.readyState !== WebSocket.OPEN) {
      return false;
    }

    if (
      socket.bufferedAmount >
      MAX_BUFFERED_AMOUNT
    ) {
      socket.close(1013, "Client too slow");

      return false;
    }

    try {
      socket.send(payload, (error) => {
        if (error) {
          socket.terminate();
        }
      });

      return true;

    } catch (error) {
      console.error(
        "Socket send error:",
        error.message
      );

      socket.terminate();

      return false;
    }
  };

  // ==========================================
  // SEND BALL WITHOUT DUPLICATES
  // ==========================================

  const sendBall = (socket, ball, payload) => {
    if (ball.seq <= socket.lastSeq) {
      return true;
    }

    // Never skip a sequence.
    if (ball.seq !== socket.lastSeq + 1) {
      return false;
    }

    const message =
     payload ??
     JSON.stringify({
        ...ball,
        type: "ball",
        deliveryMode: "replay",
    });

    const sent = send(socket, message);

    if (sent) {
      socket.lastSeq = ball.seq;
    }

    return sent;
  };

  // ==========================================
  // RECOVER MISSED DELIVERIES
  // ==========================================

  const synchronize = async (socket) => {
    if (
      socket.syncing ||
      socket.readyState !== WebSocket.OPEN
    ) {
      return;
    }

    socket.syncing = true;

    try {
      while (
        socket.readyState === WebSocket.OPEN
      ) {
        socket.dirty = false;

        const balls = await getReplayBalls(
          socket.matchId,
          socket.lastSeq
        );

        for (const ball of balls) {
          const sent = sendBall(socket, ball);

          if (!sent) {
            if (
              socket.readyState === WebSocket.OPEN
            ) {
              socket.close(
                1011,
                "Replay interrupted"
              );
            }

            return;
          }
        }

        // Continue if another delivery arrived
        // while the database query was running.
        if (
          balls.length < REPLAY_BATCH_SIZE &&
          !socket.dirty
        ) {
          break;
        }
      }

    } catch (error) {
      console.error(
        "Replay error:",
        error.message
      );

      socket.close(1011, "Replay failed");

    } finally {
      socket.syncing = false;
    }
  };

  // ==========================================
  // HANDLE NEW CONNECTIONS
  // ==========================================

  wss.on("connection", async (socket, req) => {
    socket.isAlive = true;
    socket.syncing = true;
    socket.dirty = false;

    socket.on("error", (error) => {
      console.error(
        "Socket error:",
        error.message
      );
    });

    socket.on("pong", () => {
      socket.isAlive = true;
    });

    try {
      const url = new URL(
        req.url,
        "http://localhost"
      );

      const matchId =
        url.searchParams.get("matchId");

      const since = Number(
        url.searchParams.get("since") ?? 0
      );

      if (
        !matchId ||
        !Number.isSafeInteger(since) ||
        since < 0
      ) {
        socket.close(
          1008,
          "Invalid parameters"
        );

        return;
      }

      // Share simultaneous match lookups.
      const match = await getMatch(matchId);

      if (
        socket.readyState !== WebSocket.OPEN
      ) {
        return;
      }

      if (!match || since > match.lastSeq) {
        socket.close(
          1008,
          "Invalid match or sequence"
        );

        return;
      }

      socket.matchId = matchId;
      socket.lastSeq = since;
      socket.syncing = false;

      // Replay missed deliveries before
      // transitioning to the live feed.
      await synchronize(socket);

      if (
        socket.readyState === WebSocket.OPEN
      ) {
        console.log(
          `Fan connected to ${matchId}. ` +
          `Clients: ${wss.clients.size}`
        );
      }

    } catch (error) {
      console.error(
        "WebSocket connection error:",
        error.message
      );

      socket.close(
        1011,
        "Connection failed"
      );
    }
  });

  // ==========================================
  // BROADCAST LIVE DELIVERIES
  // ==========================================

  const broadcastBall = (document) => {
    const ball = document.toObject
      ? document.toObject()
      : document;

    // Serialize once for all live clients.
    const payload = JSON.stringify({
  ...ball,
  type: "ball",
  deliveryMode: "live",
  broadcastAt: Date.now(),
  });

    for (const socket of wss.clients) {
      if (
        socket.readyState !== WebSocket.OPEN ||
        socket.matchId !== ball.matchId
      ) {
        continue;
      }

      // Ignore already delivered balls.
      if (ball.seq <= socket.lastSeq) {
        continue;
      }

      // Replay will recover this delivery.
      if (socket.syncing) {
        socket.dirty = true;

        continue;
      }

      if (ball.seq === socket.lastSeq + 1) {
        sendBall(socket, ball, payload);

      } else if (
        ball.seq > socket.lastSeq + 1
      ) {
        void synchronize(socket);
      }
    }
  };

  // ==========================================
  // BROADCAST MATCH-SPECIFIC EVENTS
  // ==========================================

  const broadcastMatchEvent = (message) => {
    // Serialize once instead of once per client.
    const payload = JSON.stringify(message);

    for (const socket of wss.clients) {
      if (
        socket.readyState === WebSocket.OPEN &&
        socket.matchId === message.matchId
      ) {
        send(socket, payload);
      }
    }
  };

  // ==========================================
  // LEADERBOARD UPDATES
  // ==========================================

  const broadcastLeaderboard = (data) => {
    broadcastMatchEvent({
      type: "leaderboard_updated",
      matchId: data.matchId,
    });
  };

  // ==========================================
  // FAN CHAT
  // ==========================================

  const broadcastChat = (message) => {
    broadcastMatchEvent({
      ...message,
      type: "chat",
    });
  };

  // ==========================================
  // AI COMMENTARY UPDATES
  // ==========================================

  const broadcastCommentary = (data) => {
    broadcastMatchEvent({
      ...data,
      type: "commentary_updated",
    });
  };

  // ==========================================
  // REGISTER EVENT LISTENERS
  // ==========================================

  eventBus.on("ball", broadcastBall);

  eventBus.on(
    "leaderboardUpdated",
    broadcastLeaderboard
  );

  eventBus.on(
    "chatMessage",
    broadcastChat
  );

  eventBus.on(
    "commentaryUpdated",
    broadcastCommentary
  );

  // ==========================================
  // HEARTBEAT
  // ==========================================

  const heartbeat = setInterval(() => {
    for (const socket of wss.clients) {
      if (
        socket.readyState !== WebSocket.OPEN
      ) {
        continue;
      }

      if (!socket.isAlive) {
        socket.terminate();

        continue;
      }

      socket.isAlive = false;

      socket.ping();
    }
  }, HEARTBEAT_INTERVAL);

  // ==========================================
  // CLEANUP
  // ==========================================

  wss.on("close", () => {
    clearInterval(heartbeat);

    pendingMatchQueries.clear();
    pendingReplayQueries.clear();

    eventBus.off("ball", broadcastBall);

    eventBus.off(
      "leaderboardUpdated",
      broadcastLeaderboard
    );

    eventBus.off(
      "chatMessage",
      broadcastChat
    );

    eventBus.off(
      "commentaryUpdated",
      broadcastCommentary
    );
  });

  console.log("WebSocket hub initialized");

  return wss;
};