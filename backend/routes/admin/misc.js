// routes/admin/misc.js — attendance, fees, certificates, announcements, sessions, site content, dashboard

const express  = require("express");
const router   = express.Router();
const { protect, staffOnly, adminOnly, superOnly } = require("../../middleware/auth");
const upload   = require("../../middleware/upload");

const attendCtrl  = require("../../controllers/admin/attendanceController");
const certCtrl    = require("../../controllers/admin/certificatesController");
const feeCtrl     = require("../../controllers/admin/feesController");
const annCtrl     = require("../../controllers/admin/announcementsController");
const sessCtrl    = require("../../controllers/admin/mentorSessionsController");
const contentCtrl = require("../../controllers/admin/siteContentController");
const dashCtrl    = require("../../controllers/admin/dashboardController");
const rptCtrl     = require("../../controllers/admin/reportsController");

router.use(protect);

// Dashboard
router.get("/dashboard/stats",          staffOnly, dashCtrl.stats);
router.get("/dashboard/monthly-trend",  staffOnly, dashCtrl.monthlyTrend);
router.get("/dashboard/activity",       staffOnly, dashCtrl.recentActivity);
router.get("/dashboard/pending",        staffOnly, dashCtrl.pendingActions);

// Attendance
router.get  ("/attendance",        staffOnly, attendCtrl.list);
router.post ("/attendance",        adminOnly, attendCtrl.mark);
router.patch("/attendance/:id",    adminOnly, attendCtrl.update);

// Fees
router.get  ("/fees",                        staffOnly, feeCtrl.list);
router.get  ("/fees/student/:studentId",     staffOnly, feeCtrl.getByStudent);
router.post ("/fees",                        adminOnly, feeCtrl.create);
router.patch("/fees/:id/payment",            adminOnly, feeCtrl.addPayment);

// Reports
router.get  ("/reports/summary",             staffOnly, rptCtrl.summary);

// Certificates
router.get  ("/certificates",          staffOnly, certCtrl.list);
router.post ("/certificates",          adminOnly, certCtrl.issue);
router.patch("/certificates/:id/approve", adminOnly, certCtrl.approve);

// Announcements
router.get   ("/announcements",        staffOnly, annCtrl.list);
router.post  ("/announcements",        adminOnly, annCtrl.create);
router.put   ("/announcements/:id",    adminOnly, annCtrl.update);
router.delete("/announcements/:id",    adminOnly, annCtrl.remove);

// Mentor Sessions
router.get   ("/mentor-sessions",      staffOnly, sessCtrl.list);
router.post  ("/mentor-sessions",      adminOnly, sessCtrl.create);
router.put   ("/mentor-sessions/:id",  adminOnly, sessCtrl.update);
router.delete("/mentor-sessions/:id",  adminOnly, sessCtrl.remove);

// Site Content CMS
router.get("/site-content/:key",                    contentCtrl.get);
router.put("/site-content/:key",   adminOnly,       contentCtrl.upsert);
router.post("/site-content/hero/image/:field",
  adminOnly, upload.single("image"), contentCtrl.uploadHeroImage);

module.exports = router;
