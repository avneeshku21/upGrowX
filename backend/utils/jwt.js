// utils/jwt.js — sign a JWT and set it as an httpOnly cookie

const jwt = require("jsonwebtoken");

// Signs a token and writes it to res as an httpOnly cookie.
// payload = { id, role }
function sendToken(res, payload) {
  const token = jwt.sign(payload, process.env.JWT_SECRET, {
    expiresIn: process.env.JWT_EXPIRES_IN || "7d",
  });

  res.cookie("token", token, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    maxAge: 7 * 24 * 60 * 60 * 1000, // 7 days in ms
  });

  return token;
}

function clearToken(res) {
  res.clearCookie("token");
}

module.exports = { sendToken, clearToken };
