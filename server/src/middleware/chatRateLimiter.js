const WINDOW_MS = 10_000;
const MAX_MESSAGES = 5;

const userRequests = new Map();

export const chatRateLimiter = (req, res, next) => {
  if (!req.user?._id) {
    return res.status(401).json({
      message: "Authentication required",
    });
  }

  const userId = req.user._id.toString();
  const now = Date.now();

  // Retain requests from the last 10 seconds.
  const recentRequests = (
    userRequests.get(userId) || []
  ).filter(
    (timestamp) => now - timestamp < WINDOW_MS
  );

  // Reject requests exceeding the rolling limit.
  if (recentRequests.length >= MAX_MESSAGES) {
    const retryAfter = Math.max(
      1,
      Math.ceil(
        (WINDOW_MS - (now - recentRequests[0])) / 1000
      )
    );

    res.setHeader("Retry-After", retryAfter);

    return res.status(429).json({
      message:
        "Too many messages. Please wait before sending again.",
    });
  }

  recentRequests.push(now);

  userRequests.set(userId, recentRequests);

  next();
};

// Periodically remove expired entries.
const cleanup = setInterval(() => {
  const now = Date.now();

  for (const [userId, timestamps] of userRequests) {
    const activeRequests = timestamps.filter(
      (timestamp) => now - timestamp < WINDOW_MS
    );

    if (activeRequests.length === 0) {
      userRequests.delete(userId);
    } else {
      userRequests.set(userId, activeRequests);
    }
  }
}, 60_000);

cleanup.unref();

export default chatRateLimiter;