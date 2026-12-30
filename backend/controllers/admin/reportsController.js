// controllers/admin/reportsController.js — aggregated stats for Reports page

const Student     = require("../../models/Student");
const Application = require("../../models/Application");
const Certificate = require("../../models/Certificate");
const FeeRecord   = require("../../models/FeeRecord");

async function summary(req, res, next) {
  try {
    const sixMonthsAgo = new Date();
    sixMonthsAgo.setMonth(sixMonthsAgo.getMonth() - 6);

    const [
      totalStudents, activeStudents, completedStudents,
      totalApps, pendingApps, approvedApps, rejectedApps,
      totalCerts, approvedCerts,
      recentStudents,
    ] = await Promise.all([
      Student.countDocuments(),
      Student.countDocuments({ status: "Active" }),
      Student.countDocuments({ status: "Completed" }),
      Application.countDocuments(),
      Application.countDocuments({ status: "Pending" }),
      Application.countDocuments({ status: "Approved" }),
      Application.countDocuments({ status: "Rejected" }),
      Certificate.countDocuments(),
      Certificate.countDocuments({ approvalStatus: "Approved" }),
      Student.find({ createdAt: { $gte: sixMonthsAgo } }).select("createdAt status"),
    ]);

    // Build monthly trend from real students
    const months = {};
    for (const s of recentStudents) {
      const key = new Date(s.createdAt).toLocaleString("en-IN", { month: "short" });
      if (!months[key]) months[key] = { month: key, registrations: 0, enrollments: 0 };
      months[key].registrations++;
      if (s.status === "Active") months[key].enrollments++;
    }

    res.json({
      students: { total: totalStudents, active: activeStudents, completed: completedStudents },
      applications: { total: totalApps, pending: pendingApps, approved: approvedApps, rejected: rejectedApps },
      certificates: { total: totalCerts, approved: approvedCerts },
      monthlyTrend: Object.values(months),
    });
  } catch (err) { next(err); }
}

module.exports = { summary };
