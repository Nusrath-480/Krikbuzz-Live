import "dotenv/config";

import {
  generateAIResponse,
} from "../services/aiService.js";

try {
  console.log("Testing Groq AI connection...");

  const startTime = Date.now();

  const response = await generateAIResponse({
    systemPrompt:
      "You are a cricket commentator. " +
      "Use only the supplied facts. " +
      "Generate exactly one short sentence.",

    userPrompt: JSON.stringify({
      batsman: "Virat Kohli",
      bowler: "Mitchell Starc",
      runs: 6,
      event: "six",
    }),

    temperature: 0.3,

    maxTokens: 512,
  });

  console.log("\nAI Response:");
  console.log(response);

  console.log(
    `\nResponse time: ${Date.now() - startTime} ms`
  );

  console.log("AI CONNECTION: PASSED");

} catch (error) {
  console.error("AI CONNECTION: FAILED");

  console.error({
    name: error.name,
    message: error.message,
    status: error.status,
    cause: error.cause?.message,
    code: error.cause?.code,
    nestedCause: error.cause?.cause?.message,
    nestedCode: error.cause?.cause?.code,
  });

  process.exitCode = 1;
}