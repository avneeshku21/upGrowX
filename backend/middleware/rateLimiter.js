// middleware/rateLimiter.js — protects login endpoints

const rateLimit = require("express-rate-limit");

// Max 5 attempts per 15 minutes per IP
const loginLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 5,
  message: { message: "Too many login attempts. Try again in 15 minutes." },
  standardHeaders: true,
  legacyHeaders: false,
});

module.exports = { loginLimiter };
