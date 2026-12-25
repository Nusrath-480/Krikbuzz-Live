import { rateLimit } from "express-rate-limit";

export const askRateLimiter = rateLimit({
  windowMs: 60 * 1000,

  limit: 5,

  standardHeaders: true,

  legacyHeaders: false,

  message: {
    message:
      "Too many questions. Please try again in a minute.",
  },
});