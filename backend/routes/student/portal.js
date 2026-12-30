// routes/student/portal.js — /api/student/* (all protected, student only)

const express = require("express");
const router  = express.Router();
const ctrl    = require("../../controllers/student/portalController");
const asgCtrl = require("../../controllers/student/assignmentsController");
const { protect, studentOnly } = require("../../middleware/auth");
const upload  = require("../../middleware/upload");

router.use(protect, studentOnly);

// Profile
router.get  ("/profile",        ctrl.getProfile);
router.patch("/profile",        ctrl.updateProfile);
router.post ("/profile/photo",  upload.single("photo"), ctrl.uploadPhoto);

// Assignments
router.get  ("/assignments",           asgCtrl.list);
router.post ("/assignments/:id/submit", asgCtrl.submit);

// Attendance
router.get("/attendance", ctrl.getAttendance);

// Fees
router.get("/fees", ctrl.getFees);

// Certificates
router.get("/certificates", ctrl.getCertificates);

// Announcements
router.get("/announcements", ctrl.getAnnouncements);

// Mentor sessions
router.get("/mentor-sessions", ctrl.getMentorSessions);

// Support tickets
router.get  ("/tickets",      ctrl.getTickets);
router.post ("/tickets",      ctrl.createTicket);
router.patch("/tickets/:id",  ctrl.updateTicket);

// Activity log (streak)
router.patch("/activity", ctrl.logActivity);

module.exports = router;
