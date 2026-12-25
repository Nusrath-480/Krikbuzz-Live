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
});

socket.on("message", (data) => {
  const message = JSON.parse(data.toString());

  if (message.type === "ball") {
    console.log(
      `Seq: ${message.seq} | ` +
      `${message.batsman} | ` +
      `${message.event} | ` +
      `${message.score.runs}/${message.score.wickets} ` +
      `(${message.score.overs})`
    );
  }
});

socket.on("error", (error) => {
  console.error(error.message);
});

socket.on("close", () => {
  console.log("WebSocket disconnected");
});