// controllers/admin/dashboardController.js — aggregate stats for the dashboard

const Student     = require("../../models/Student");
const Application = require("../../models/Application");
const Programme   = require("../../models/Programme");
const Batch       = require("../../models/Batch");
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

    // Group by month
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

module.exports = { stats, monthlyTrend };
