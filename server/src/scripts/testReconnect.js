import WebSocket from "ws";
import assert from "node:assert/strict";

const response = await fetch(
  "http://localhost:5000/api/matches"
);

const { matches } = await response.json();

const match = matches.find(
  (item) => item.matchId === "demo"
);

let lastSeq = match.lastSeq;

const connect = (since, count) => {
  return new Promise((resolve, reject) => {
    const received = [];

    const socket = new WebSocket(
      `ws://localhost:5000/ws?matchId=demo&since=${since}`
    );

    const timeout = setTimeout(() => {
      socket.terminate();
      reject(new Error("Connection timed out"));
    }, 30000);

    socket.on("message", (data) => {
      const ball = JSON.parse(data.toString());

      if (ball.type !== "ball") return;

      received.push(ball.seq);

      console.log(`Received ball: ${ball.seq}`);

      if (received.length === count) {
        clearTimeout(timeout);
        socket.close();
        resolve(received);
      }
    });

    socket.on("error", (error) => {
      clearTimeout(timeout);
      reject(error);
    });
  });
};

try {
  console.log("Connecting to live match...");

  const initial = await connect(lastSeq, 3);

  initial.forEach((seq, index) => {
    assert.equal(seq, lastSeq + index + 1);
  });

  lastSeq = initial.at(-1);

  console.log(`Last received sequence: ${lastSeq}`);
  console.log("Disconnected for 15 seconds...");

  await new Promise((resolve) =>
    setTimeout(resolve, 15000)
  );

  const historyResponse = await fetch(
    `http://localhost:5000/api/matches/demo/balls?since=${lastSeq}`
  );

  const { balls } = await historyResponse.json();

  assert.ok(balls.length > 0, "No missed balls generated");

  console.log(`Missed deliveries: ${balls.length}`);
  console.log("Reconnecting...");

  const replayed = await connect(
    lastSeq,
    balls.length + 1
  );

  replayed.forEach((seq, index) => {
    assert.equal(seq, lastSeq + index + 1);
  });

  assert.deepEqual(
    replayed.slice(0, balls.length),
    balls.map((ball) => ball.seq)
  );

  console.log("\n========== TEST RESULTS ==========");
  console.log("Missed-ball recovery: PASSED");
  console.log("Sequence ordering: PASSED");
  console.log("Duplicate prevention: PASSED");
  console.log("Transition to live feed: PASSED");
  console.log("==================================");

} catch (error) {
  console.error("TEST FAILED:", error.message);
  process.exitCode = 1;
}