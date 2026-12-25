import Groq from "groq-sdk";

let client;

export const getAIClient = () => {
  if (process.env.AI_ENABLED !== "true") {
    throw new Error("AI integration is disabled");
  }

  if (!process.env.GROQ_API_KEY) {
    throw new Error("Groq API key is missing");
  }

  if (!client) {
    client = new Groq({
      apiKey: process.env.GROQ_API_KEY,
      timeout: 18000,
      maxRetries: 0,
    });
  }

  return client;
};

export const getAIModel = () => {
  return (
    process.env.GROQ_MODEL ||
    "openai/gpt-oss-20b"
  );
};