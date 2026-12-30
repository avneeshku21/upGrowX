// controllers/admin/dashboardController.js — aggregate stats for the dashboard

const Student     = require("../../models/Student");
const Application = require("../../models/Application");
const Programme   = require("../../models/Programme");
const Certificate = require("../../models/Certificate");

async function stats(req, res, next) {
  try {
    const [totalStudents, activeEnrollments, activeProgrammes, pendingApplications] =
      await Promise.all([
        Student.countDocuments(),
        Student.countDocuments({ status: "Active" }),
        Programme.countDocuments({ published: true }),
        Application.countDocuments({ status: "Pending" }),
      ]);

    res.json({ totalStudents, activeEnrollments, activeProgrammes, pendingApplications });
  } catch (err) { next(err); }
}

// Monthly registrations for the last 6 months
async function monthlyTrend(req, res, next) {
  try {
    const sixMonthsAgo = new Date();
    sixMonthsAgo.setMonth(sixMonthsAgo.getMonth() - 6);

    const students = await Student.find({ createdAt: { $gte: sixMonthsAgo } })
      .select("createdAt status");

    const months = {};
    for (const s of students) {
      const key = new Date(s.createdAt).toLocaleString("en-IN", { month: "short" });
      if (!months[key]) months[key] = { month: key, registrations: 0, enrollments: 0 };
      months[key].registrations++;
      if (s.status === "Active") months[key].enrollments++;
    }

    res.json(Object.values(months));
  } catch (err) { next(err); }
}

// GET /api/admin/dashboard/activity — 6 most recent real events
async function recentActivity(req, res, next) {
  try {
    const [recentStudents, recentApps, recentCerts] = await Promise.all([
      Student.find().sort({ createdAt: -1 }).limit(3).select("name createdAt"),
      Application.find().sort({ createdAt: -1 }).limit(3)
        .select("fullName programmeName createdAt"),
      Certificate.find({ approvalStatus: "Approved" })
        .sort({ updatedAt: -1 }).limit(2)
        .select("certId studentId updatedAt")
        .populate("studentId", "name"),
    ]);

    const activities = [
      ...recentStudents.map((s) => ({
        id: s._id, type: "registration",
        text: `${s.name} registered as a new student`,
        time: s.createdAt,
      })),
      ...recentApps.map((a) => ({
        id: a._id, type: "application",
        text: `${a.fullName} applied for ${a.programmeName || "a programme"}`,
        time: a.createdAt,
      })),
      ...recentCerts.map((c) => ({
        id: c._id, type: "certificate",
        text: `Certificate ${c.certId} approved for ${c.studentId?.name || "Student"}`,
        time: c.updatedAt,
      })),
    ];

    activities.sort((a, b) => new Date(b.time) - new Date(a.time));
    res.json(activities.slice(0, 6));
  } catch (err) { next(err); }
}

// GET /api/admin/dashboard/pending — counts needing attention
async function pendingActions(req, res, next) {
  try {
    const [pendingApps, pendingCerts] = await Promise.all([
      Application.countDocuments({ status: "Pending" }),
      Certificate.countDocuments({ approvalStatus: "Pending" }),
    ]);

    const actions = [];
    if (pendingApps  > 0) actions.push({ type: "application", label: "Applications awaiting review",   count: pendingApps  });
    if (pendingCerts > 0) actions.push({ type: "certificate", label: "Certificates awaiting approval", count: pendingCerts });

    res.json(actions);
  } catch (err) { next(err); }
}

module.exports = { stats, monthlyTrend, recentActivity, pendingActions };

