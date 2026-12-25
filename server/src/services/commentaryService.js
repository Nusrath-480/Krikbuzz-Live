import Ball from "../models/Ball.js";
import eventBus from "./eventBus.js";
import { generateAIResponse } from "./aiService.js";

const DAILY_LIMIT = 60;
const DAILY_WINDOW_MS = 24 * 60 * 60 * 1000;

const MIN_REQUEST_INTERVAL = 60_000;
const MAX_QUEUE_SIZE = 3;
const MAX_QUEUE_AGE = 30_000;

const IMPORTANT_EVENTS = new Set([
  "wicket",
  "six",
]);

const queue = [];
const requestHistory = [];

let processing = false;
let cooldownUntil = 0;
let lastRequestAt = 0;

const pruneRequestHistory = () => {
  const now = Date.now();

  while (
    requestHistory.length > 0 &&
    now - requestHistory[0] >= DAILY_WINDOW_MS
  ) {
    requestHistory.shift();
  }
};

const canRequestAI = () => {
  pruneRequestHistory();

  const now = Date.now();

  return (
    requestHistory.length < DAILY_LIMIT &&
    now >= cooldownUntil &&
    now - lastRequestAt >= MIN_REQUEST_INTERVAL
  );
};

const generateCommentary = async (ball) => {
  const facts = {
    batsman: ball.batsman,
    bowler: ball.bowler,
    battingTeam: ball.battingTeam,
    innings: ball.innings,
    over: ball.over,
    ball: ball.ball,
    event: ball.event,
    runs: ball.runs,
    extraRuns: ball.extraRuns,
    isWicket: ball.isWicket,
    score: ball.score,
  };

  const response = await generateAIResponse({
    model: process.env.GROQ_COMMENTARY_MODEL,

    systemPrompt: `
    You are a factual live cricket commentator.

    Write exactly one short commentary sentence
    using only the supplied delivery facts.

    The runs field represents runs scored on this
    delivery, NOT the batsman's individual total.

    Never state a batsman's individual score.

    For wickets, mention the dismissal without
    inventing a dismissal method or individual score.

    For sixes, mention the six without inventing
    shot types or fielding positions.

    The score field represents the team score
    AFTER this delivery.

    Do not claim the score remained unchanged.

    Do not invent weather, crowd reactions,
    player records or match history.

    Do not confuse the batsman and bowler.

    Keep the sentence under 30 words.
    Return plain text only.
    `,

    userPrompt: JSON.stringify(facts),

    temperature: 0.2,
    maxTokens: 512,
  });

  const commentary = response.trim();

  if (
    !commentary ||
    commentary.length > 250 ||
    commentary.split(/\s+/).length > 30 ||
    commentary.includes("\n")
  ) {
    throw new Error("Invalid AI commentary");
  }

  return commentary;
};

const processQueue = async () => {
  if (processing) return;

  processing = true;

  try {
    while (queue.length > 0) {
      const { ball, queuedAt } = queue.shift();

      if (Date.now() - queuedAt > MAX_QUEUE_AGE) {
        continue;
      }

      if (!canRequestAI()) {
        continue;
      }

      try {
        lastRequestAt = Date.now();

        requestHistory.push(lastRequestAt);

        const commentary =
          await generateCommentary(ball);

        const result = await Ball.updateOne(
          {
            matchId: ball.matchId,
            seq: ball.seq,
          },
          {
            $set: {
              commentary,
              commentaryStatus: "generated",
            },
          }
        );

        if (result.matchedCount === 0) {
          continue;
        }

        eventBus.emit("commentaryUpdated", {
          matchId: ball.matchId,
          seq: ball.seq,
          commentary,
          commentaryStatus: "generated",
        });

        console.log(
          `[AI Commentary ${ball.seq}] ${commentary}`
        );

        console.log(
          `[AI Budget] ${requestHistory.length}/${DAILY_LIMIT}`
        );

      } catch (error) {
        console.error(
          `[AI Commentary ${ball.seq}]`,
          error.message
        );

        if (error.status === 429) {
          cooldownUntil =
            Date.now() + 60 * 60 * 1000;

          console.warn(
            "[AI Commentary] Rate limited. Using fallback."
          );

        } else {
          cooldownUntil =
            Date.now() + 60_000;
        }

        // Preserve existing factual commentary.
      }
    }
  } finally {
    processing = false;
  }
};

export const enqueueCommentary = (ball) => {
  if (process.env.AI_COMMENTARY_ENABLED !== "true") {
    return;
  }

  if (!IMPORTANT_EVENTS.has(ball.event)) {
    return;
  }

  if (!canRequestAI()) {
    return;
  }

  if (queue.length >= MAX_QUEUE_SIZE) {
    return;
  }

  queue.push({
    ball: ball.toObject ? ball.toObject() : ball,
    queuedAt: Date.now(),
  });

  void processQueue().catch(console.error);
};