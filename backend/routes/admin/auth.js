// routes/admin/auth.js — /api/admin/auth

const express = require("express");
const router  = express.Router();
const { login, logout, getMe } = require("../../controllers/admin/authController");
const { protect, staffOnly }   = require("../../middleware/auth");
const { loginLimiter }         = require("../../middleware/rateLimiter");

router.post("/login",  loginLimiter, login);
router.post("/logout", protect,      logout);
router.get ("/me",     protect, staffOnly, getMe);

module.exports = router;
