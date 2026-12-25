import { useEffect, useRef, useState } from "react";

const WS_URL =
  import.meta.env.VITE_WS_URL ||
  "ws://localhost:5000/ws";

export default function useMatchWebSocket({
  matchId,
  initialSeq,
  enabled = true,
  onBall,
  onChat,
  onLeaderboardUpdate,
  onCommentaryUpdate,
}) {
  const [connectionStatus, setConnectionStatus] =
    useState("connecting");

  const lastSeqRef = useRef(initialSeq ?? 0);

  const callbacksRef = useRef({});

  useEffect(() => {
    callbacksRef.current = {
      onBall,
      onChat,
      onLeaderboardUpdate,
      onCommentaryUpdate,
    };
  }, [
    onBall,
    onChat,
    onLeaderboardUpdate,
    onCommentaryUpdate,
  ]);

  useEffect(() => {
    if (!enabled || !matchId || initialSeq == null) {
      return;
    }

    let socket;
    let reconnectTimer;
    let reconnectAttempts = 0;
    let disposed = false;

    lastSeqRef.current = initialSeq;

    const connect = () => {
      if (disposed) return;

      setConnectionStatus(
        reconnectAttempts > 0
          ? "reconnecting"
          : "connecting"
      );

      const url = new URL(WS_URL);

      url.searchParams.set("matchId", matchId);
      url.searchParams.set(
        "since",
        String(lastSeqRef.current)
      );

      socket = new WebSocket(url.toString());

      socket.onopen = () => {
        if (disposed) return;

        reconnectAttempts = 0;
        setConnectionStatus("connected");

        console.log("Match WebSocket connected");
      };

      socket.onmessage = (event) => {
        if (disposed) return;

        try {
          const data = JSON.parse(event.data);

          switch (data.type) {
            case "ball": {
              if (!Number.isSafeInteger(data.seq)) {
                return;
              }

              // Ignore duplicate deliveries
              if (data.seq <= lastSeqRef.current) {
                return;
              }

              // Reconnect if a sequence gap is detected
              if (data.seq !== lastSeqRef.current + 1) {
                console.warn("Missing delivery detected");

                socket.close();
                return;
              }

              callbacksRef.current.onBall?.(data);

              lastSeqRef.current = data.seq;

              break;
            }

            case "chat":
              callbacksRef.current.onChat?.(data);
              break;

            case "leaderboard_updated":
              callbacksRef.current
                .onLeaderboardUpdate?.(data);
              break;

            case "commentary_updated":
              callbacksRef.current
                .onCommentaryUpdate?.(data);
              break;

            default:
              break;
          }
        } catch (error) {
          console.error(
            "WebSocket message error:",
            error
          );

          socket.close();
        }
      };

      socket.onerror = () => {
        if (!disposed) {
          setConnectionStatus("reconnecting");
        }
      };

      socket.onclose = () => {
        if (disposed) return;

        setConnectionStatus("reconnecting");

        // Exponential backoff with a maximum of 15 seconds
        const delay = Math.min(
          1000 * 2 ** reconnectAttempts,
          15000
        );

        reconnectAttempts += 1;

        reconnectTimer = setTimeout(connect, delay);
      };
    };

    connect();

    // Clean up when leaving the match page
    return () => {
      disposed = true;

      clearTimeout(reconnectTimer);

      if (socket) {
        socket.onopen = null;
        socket.onmessage = null;
        socket.onerror = null;
        socket.onclose = null;

        socket.close();
      }
    };
  }, [matchId, initialSeq, enabled]);

  return {
    connectionStatus,
    lastSeqRef,
  };
}