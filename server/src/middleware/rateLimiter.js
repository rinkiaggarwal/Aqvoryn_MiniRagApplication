import rateLimit from 'express-rate-limit';

/**
 * Standard API rate limiter to protect against resource exhaustion and abuse.
 */
export const generalLimiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 200, // Limit each IP to 200 requests per 15-minute window
  standardHeaders: true,
  legacyHeaders: false,
  message: {
    success: false,
    error: 'Too many requests from this IP address. Please try again after a few minutes.',
  },
});

/**
 * Stricter rate limiter for resource-intensive LLM/embedding operations (/ask, /upload)
 */
export const aiLimiter = rateLimit({
  windowMs: 1 * 60 * 1000, // 1 minute
  max: 30, // 30 AI calls per minute per IP
  standardHeaders: true,
  legacyHeaders: false,
  message: {
    success: false,
    error: 'AI query rate limit reached. Please wait 60 seconds before sending more requests.',
  },
});
