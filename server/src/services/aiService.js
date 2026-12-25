import {
  getAIClient,
  getAIModel,
} from "../config/ai.js";

const sleep = (ms) =>
  new Promise((resolve) => setTimeout(resolve, ms));

const isRetryableError = (error) => {
  const status = error.status;

  // Do not retry quota, authentication,
  // permission or invalid request errors.
  if ([400, 401, 403, 404, 422, 429].includes(status)) {
    return false;
  }

  // Retry temporary provider failures.
  if ([408, 500, 502, 503, 504].includes(status)) {
    return true;
  }

  const message = String(
    error.message || ""
  ).toLowerCase();

  const code =
    error.cause?.code || error.code;

  return (
    error.name === "APIConnectionTimeoutError" ||
    error.name === "APIConnectionError" ||
    message.includes("timed out") ||
    message.includes("connection error") ||
    [
      "ETIMEDOUT",
      "ECONNRESET",
      "ECONNREFUSED",
      "EAI_AGAIN",
    ].includes(code)
  );
};

export const generateAIResponse = async ({
  systemPrompt,
  userPrompt,
  temperature = 0.2,
  maxTokens = 512,
  model: selectedModel,
  retry = false,
}) => {
  const client = getAIClient();

  const model = selectedModel || getAIModel();

  const maxAttempts = retry ? 2 : 1;

  for (
    let attempt = 1;
    attempt <= maxAttempts;
    attempt++
  ) {
    try {
      const response =
        await client.chat.completions.create({
          model,

          messages: [
            {
              role: "system",
              content: systemPrompt,
            },
            {
              role: "user",
              content: userPrompt,
            },
          ],

          temperature,

          max_completion_tokens: maxTokens,

          ...(model.startsWith("openai/gpt-oss-")
            ? { reasoning_effort: "low" }
            : {}),
        });

      const content =
        response.choices?.[0]?.message?.content;

      if (!content?.trim()) {
        throw new Error("Empty AI response");
      }

      return content.trim();

    } catch (error) {
      const shouldRetry =
        attempt < maxAttempts &&
        isRetryableError(error);

      if (!shouldRetry) {
        throw error;
      }

      console.warn(
        `[AI Retry] ${model}: ${error.message}`
      );

      await sleep(1000);
    }
  }

  throw new Error("AI request failed");
};