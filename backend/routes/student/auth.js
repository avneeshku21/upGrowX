// routes/student/auth.js — /api/student/auth

const express = require("express");
const router  = express.Router();
const { login, logout, changePassword, getMe } = require("../../controllers/student/authController");
const { protect, studentOnly } = require("../../middleware/auth");
const { loginLimiter }         = require("../../middleware/rateLimiter");

router.post("/login",           loginLimiter,                      login);
router.post("/logout",          protect, studentOnly,              logout);
router.post("/change-password", protect, studentOnly,              changePassword);
router.get ("/me",              protect, studentOnly,              getMe);

module.exports = router;
