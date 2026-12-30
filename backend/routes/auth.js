// routes/auth.js — /api/auth  (unified for every role)

const express = require("express");
const router  = express.Router();
const { login, logout, getMe, changePassword } = require("../controllers/authController");
const { protect }      = require("../middleware/auth");
const { loginLimiter } = require("../middleware/rateLimiter");

router.post("/login",           loginLimiter, login);
router.post("/logout",                        logout);
router.get ("/me",              protect,      getMe);
router.post("/change-password", protect,      changePassword);

module.exports = router;
