import WebSocket from "ws";

const response = await fetch(
  "http://localhost:5000/api/matches"
);

const { matches } = await response.json();

const match = matches.find(
  (item) => item.matchId === "demo"
);

const socket = new WebSocket(
  `ws://localhost:5000/ws?matchId=demo&since=${match.lastSeq}`
);

socket.on("open", () => {
  console.log("Connected to Krikbuzz Live");
  console.log("Waiting for live events...\n");
});

socket.on("message", (data) => {
  const event = JSON.parse(data.toString());

  switch (event.type) {
    case "ball":
      console.log(
        `[BALL] Seq: ${event.seq} | ` +
        `${event.event} | ` +
        `${event.score.runs}/${event.score.wickets} ` +
        `(${event.score.overs})`
      );
      break;

    case "chat":
      console.log(
        `[CHAT] ${event.name}: ${event.text}`
      );
      break;

    case "leaderboard_updated":
      console.log(
        "[LEADERBOARD] Live leaderboard updated"
      );
      break;
    case "commentary_updated":
        console.log(
        `[AI COMMENTARY ${event.seq}] ${event.commentary}`
      );
        break;  

    default:
      console.log("[EVENT]", event.type);
  }
});

socket.on("error", (error) => {
  console.error("WebSocket error:", error.message);
});

socket.on("close", () => {
  console.log("Disconnected");
});