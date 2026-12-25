export default function validateEnv() {
  const requiredVariables = [
    "MONGO_URI",
    "JWT_SECRET",
  ];

  if (process.env.AI_ENABLED === "true") {
    requiredVariables.push("GROQ_API_KEY");
  }

  if (process.env.NODE_ENV === "production") {
    requiredVariables.push("CLIENT_URL");
  }

  const missing = requiredVariables.filter(
    (key) => !process.env[key]?.trim()
  );

  if (missing.length > 0) {
    throw new Error(
      `Missing environment variables: ${missing.join(", ")}`
    );
  }

  if (process.env.JWT_SECRET.length < 32) {
    throw new Error(
      "JWT_SECRET must contain at least 32 characters."
    );
  }

  console.log("Environment configuration validated");
}