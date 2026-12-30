// server.js — GrowMoreX Express server
require("dotenv").config();

const express      = require("express");
const cors         = require("cors");
const cookieParser = require("cookie-parser");

const connectDB      = require("./config/db");
const errorHandler   = require("./middleware/errorHandler");

// Unified auth
const auth = require("./routes/auth");

// Admin routes
const adminAuth         = require("./routes/admin/auth");
const adminStudents     = require("./routes/admin/students");
const adminMentors      = require("./routes/admin/mentors");
const adminProgrammes   = require("./routes/admin/programmes");
const adminApplications = require("./routes/admin/applications");
const adminAssignments  = require("./routes/admin/assignments");
const adminMisc         = require("./routes/admin/misc");

// Student routes
const studentAuth   = require("./routes/student/auth");
const studentPortal = require("./routes/student/portal");

// Public routes
const publicProgrammes   = require("./routes/public/programmes");
const publicApplications = require("./routes/public/applications");
const publicCertificates = require("./routes/public/certificates");

// Connect to MongoDB
connectDB();

const app = express();

// ── Middleware ──────────────────────────────────────────────────────
app.use(cors({
  origin:      process.env.CLIENT_URL || "http://localhost:5173",
  credentials: true,  // needed for httpOnly cookies
}));
app.use(express.json());
app.use(cookieParser());

// ── Routes ──────────────────────────────────────────────────────────

// Unified auth (all roles)
app.use("/api/auth", auth);

// Admin
app.use("/api/admin/auth",         adminAuth);
app.use("/api/admin/students",     adminStudents);
app.use("/api/admin/mentors",      adminMentors);
app.use("/api/admin/programmes",   adminProgrammes);
app.use("/api/admin/applications", adminApplications);
app.use("/api/admin/assignments",  adminAssignments);
app.use("/api/admin",              adminMisc);   // dashboard, attendance, fees, certs, announcements, sessions, content

// Student
app.use("/api/student/auth", studentAuth);
app.use("/api/student",      studentPortal);

// Public (no auth)
app.use("/api/public/programmes",   publicProgrammes);
app.use("/api/public/applications", publicApplications);
app.use("/api/public/certificates", publicCertificates);

// Health check
app.get("/api/health", (req, res) => res.json({ status: "ok" }));

// ── Central error handler (must be last) ───────────────────────────
app.use(errorHandler);

const PORT = process.env.PORT || 5000;
const server = app.listen(PORT, () => {
  console.log(`\n✅  Server    : http://localhost:${PORT}`);
  console.log(`✅  MongoDB   : connected`);
  console.log(`✅  CORS      : ${process.env.CLIENT_URL || "http://localhost:5173"} allowed\n`);
});

// Clear message when port is already taken
server.on("error", (err) => {
  if (err.code === "EADDRINUSE") {
    console.error(`\n❌  Port ${PORT} is already in use.`);
    console.error(`    Free it then run  npm start  again.\n`);
    console.error(`    Windows   →  netstat -ano | findstr :${PORT}`);
    console.error(`                 taskkill /PID <PID> /F`);
    console.error(`    Mac/Linux →  lsof -ti:${PORT} | xargs kill -9\n`);
    process.exit(1);
  } else {
    throw err;
  }
});
