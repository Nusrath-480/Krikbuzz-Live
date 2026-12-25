import WebSocket from "ws";

const CLIENT_COUNT = 50;
const BALL_COUNT = 5;
const LATENCY_LIMIT = 1000;

const clients = [];
const results = new Map();

let connected = 0;
let failures = 0;
let finished = false;

// Fetch the latest match sequence
const response = await fetch(
  "http://localhost:5000/api/matches"
);

if (!response.ok) {
  throw new Error("Failed to fetch matches");
}

const { matches } = await response.json();

const match = matches.find(
  (item) => item.matchId === "demo"
);

if (!match) {
  throw new Error("Demo match not found");
}

const since = match.lastSeq;

console.log(
  `Starting ${CLIENT_COUNT} WebSocket clients...`
);

console.log(`Starting sequence: ${since}`);

// ==========================================
// FINAL TEST RESULTS
// ==========================================

const finish = () => {
  if (finished) return;

  finished = true;

  clearTimeout(timeout);

  const completed = [...results.values()]
    .filter(
      (item) => item.clients.size === CLIENT_COUNT
    )
    .sort((a, b) => a.seq - b.seq)
    .slice(0, BALL_COUNT);

  const enoughBalls =
    completed.length === BALL_COUNT;

  const reliabilityPassed =
    connected === CLIENT_COUNT &&
    failures === 0 &&
    enoughBalls;

  const endToEndPassed =
    enoughBalls &&
    completed.every(
      (item) =>
        item.maxEndToEnd <= LATENCY_LIMIT
    );

  const fullyLive = completed.filter(
    (item) => item.liveCount === CLIENT_COUNT
  );

  const broadcastPassed =
    fullyLive.length > 0 &&
    fullyLive.every(
      (item) =>
        item.maxBroadcast <= LATENCY_LIMIT
    );

  const maxEndToEnd = Math.max(
    0,
    ...completed.map(
      (item) => item.maxEndToEnd
    )
  );

  const maxBroadcast = Math.max(
    0,
    ...completed.map(
      (item) => item.maxBroadcast
    )
  );

  console.log(
    "\n========== TEST RESULTS =========="
  );

  console.log(
    `Connected clients: ${connected}/${CLIENT_COUNT}`
  );

  console.log(
    `Completed balls: ${completed.length}/${BALL_COUNT}`
  );

  console.log(`Failures: ${failures}`);

  console.log(
    `Maximum end-to-end latency: ${maxEndToEnd} ms`
  );

  console.log(
    `Maximum live broadcast latency: ${
      completed.some((item) => item.liveCount > 0)
        ? `${maxBroadcast} ms`
        : "N/A"
    }`
  );

  console.log(
    `Fully live balls: ${fullyLive.length}`
  );

  console.log(
    `Delivery reliability: ${
      reliabilityPassed ? "PASSED" : "FAILED"
    }`
  );

  console.log(
    `End-to-end latency: ${
      endToEndPassed ? "PASSED" : "FAILED"
    }`
  );

  console.log(
    `Live broadcast latency: ${
      fullyLive.length === 0
        ? "NOT TESTED"
        : broadcastPassed
          ? "PASSED"
          : "FAILED"
    }`
  );

  const passed =
    reliabilityPassed &&
    endToEndPassed &&
    broadcastPassed;

  console.log(
    `Overall result: ${passed ? "PASSED" : "FAILED"}`
  );

  console.log(
    "=================================="
  );

  clients.forEach(
    (socket) => socket.terminate()
  );

  process.exitCode = passed ? 0 : 1;
};

// ==========================================
// TEST TIMEOUT
// ==========================================

const timeout = setTimeout(() => {
  console.error("Test timed out");

  failures++;

  finish();
}, 45000);

// ==========================================
// CONNECT 50 CLIENTS
// ==========================================

for (let i = 0; i < CLIENT_COUNT; i++) {
  const socket = new WebSocket(
    `ws://localhost:5000/ws?matchId=demo&since=${since}`
  );

  clients.push(socket);

  let lastSeq = since;

  socket.on("open", () => {
    connected++;

    if (connected === CLIENT_COUNT) {
      console.log(
        "All 50 clients connected successfully"
      );
    }
  });

  // ========================================
  // RECEIVE AND MEASURE DELIVERIES
  // ========================================

  socket.on("message", (data) => {
    if (finished) return;

    const receivedAt = Date.now();

    try {
      const ball = JSON.parse(
        data.toString()
      );

      if (ball.type !== "ball") return;

      // Verify sequence ordering
      if (ball.seq !== lastSeq + 1) {
        failures++;

        console.error(
          `Client ${i}: Sequence error. ` +
          `Expected ${lastSeq + 1}, ` +
          `received ${ball.seq}`
        );
      }

      lastSeq = ball.seq;

      if (!results.has(ball.seq)) {
        results.set(ball.seq, {
          seq: ball.seq,
          clients: new Set(),
          maxEndToEnd: 0,
          maxBroadcast: 0,
          maxPreBroadcast: 0,
          liveCount: 0,
          replayCount: 0,
        });
      }

      const result = results.get(ball.seq);

      if (result.clients.has(i)) {
        failures++;

        console.error(
          `Client ${i}: Duplicate delivery`
        );

        return;
      }

      result.clients.add(i);

      // Original end-to-end measurement
      const createdAt = new Date(
        ball.createdAt
      ).getTime();

      if (!Number.isFinite(createdAt)) {
        throw new Error(
          "Invalid creation timestamp"
        );
      }

      const endToEnd =
        receivedAt - createdAt;

      result.maxEndToEnd = Math.max(
        result.maxEndToEnd,
        endToEnd
      );

      // Measure live WebSocket broadcasts
      if (ball.deliveryMode === "live") {
        if (
          !Number.isFinite(ball.broadcastAt)
        ) {
          throw new Error(
            "Invalid broadcast timestamp"
          );
        }

        const broadcastLatency =
          receivedAt - ball.broadcastAt;

        const preBroadcastLatency =
          ball.broadcastAt - createdAt;

        result.maxBroadcast = Math.max(
          result.maxBroadcast,
          broadcastLatency
        );

        result.maxPreBroadcast = Math.max(
          result.maxPreBroadcast,
          preBroadcastLatency
        );

        result.liveCount++;

      } else if (
        ball.deliveryMode === "replay"
      ) {
        result.replayCount++;

      } else {
        throw new Error(
          "Unknown delivery mode"
        );
      }

      // Print results after all clients receive
      if (
        result.clients.size === CLIENT_COUNT
      ) {
        console.log(
          `\nBall ${ball.seq}: ` +
          `${CLIENT_COUNT}/${CLIENT_COUNT} clients`
        );

        console.log(
          `  End-to-end: ${result.maxEndToEnd} ms`
        );

        console.log(
          `  Broadcast: ${
            result.liveCount > 0
              ? `${result.maxBroadcast} ms`
              : "N/A"
          }`
        );

        console.log(
          `  Pre-broadcast: ${
            result.liveCount > 0
              ? `${result.maxPreBroadcast} ms`
              : "N/A"
          }`
        );

        console.log(
          `  Live: ${result.liveCount} | ` +
          `Replay: ${result.replayCount}`
        );
      }

      const completed = [
        ...results.values(),
      ].filter(
        (item) =>
          item.clients.size === CLIENT_COUNT
      );

      if (completed.length >= BALL_COUNT) {
        finish();
      }

    } catch (error) {
      failures++;

      console.error(
        `Client ${i}: ${error.message}`
      );
    }
  });

  socket.on("error", (error) => {
    if (finished) return;

    failures++;

    console.error(
      `Client ${i}: ${error.message}`
    );
  });

  socket.on("close", () => {
    if (!finished) {
      failures++;
    }
  });
}