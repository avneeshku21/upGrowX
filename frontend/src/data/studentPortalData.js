/**
 * studentPortalData.js
 * Seed data for the GrowMoreX student portal.
 * This data is loaded into localStorage on first use.
 * When the backend is ready, replace localStorage reads with Axios API calls.
 */

/* ── Storage keys ─────────────────────────────────────────────────── */
export const SK = {
  STUDENT:     "gm-student",        // logged-in student session
  PORTAL:      "gm-portal-data",    // full student profile + meta
  ASSIGNMENTS: "gm-portal-asgn",    // assignments + submissions
  ATTENDANCE:  "gm-portal-attend",  // attendance records
  FEES:        "gm-portal-fees",    // fee payments
  STREAK:      "gm-portal-streak",  // streak tracking
  TICKETS:     "gm-portal-tickets", // support tickets
};

/* ── Helpers ──────────────────────────────────────────────────────── */
export function istToday() {
  const ist = new Date(Date.now() + 5.5 * 60 * 60 * 1000);
  return ist.toISOString().slice(0, 10);
}

/** Calculate streak in IST from activity log */
export function calcStreak(activityDates = []) {
  if (!activityDates.length) return 0;
  const unique = [...new Set(activityDates)].sort().reverse();
  let streak = 0;
  const ist = new Date(Date.now() + 5.5 * 60 * 60 * 1000);
  let ref = new Date(ist.toISOString().slice(0, 10)); // today IST
  for (const d of unique) {
    const day = new Date(d);
    const diff = Math.round((ref - day) / 86400000);
    if (diff === 0 || diff === streak) { streak++; ref = day; }
    else break;
  }
  return streak;
}

/* ── Seed: student profile ──────────────────────────────────────────── */
export const seedStudentProfile = {
  id:           "STU001",
  studentId:    "GM2024001",
  name:         "Rahul Sharma",
  email:        "rahul.sharma@example.com",
  phone:        "+91 98765 43210",
  photo:        null,

  // Education (editable)
  college:  "Delhi Technical University",
  course:   "B.Tech CSE",
  year:     "3rd Year",
  board:    "CBSE",

  // Skills (editable)
  skills: ["HTML & CSS", "JavaScript", "React.js"],

  // Social (editable)
  linkedin: "",
  github:   "",
  resume:   null,

  // Enrolment (read-only)
  programme:   "Full Stack Web Development",
  batch:       "WebDev - Batch 1",
  enrollDate:  "2024-10-01",
  status:      "Active",
  progress:    78,

  activityDates: [
    "2024-12-23", "2024-12-22", "2024-12-21",
    "2024-12-20", "2024-12-19", "2024-12-18", "2024-12-17",
  ],
};

/* ── Seed: assignments ──────────────────────────────────────────────── */
export const seedAssignments = [
  {
    id:          "ASG001",
    title:       "Build a Todo App",
    description: "Create a functional Todo application using React with hooks. The app should support adding, completing, and deleting tasks. Store tasks in localStorage.",
    programme:   "Full Stack Web Development",
    batch:       "WebDev - Batch 1",
    assignedTo:  ["STU001"],
    deadline:    "2024-12-25",
    totalMarks:  100,
    createdBy:   "superadmin",
    createdAt:   "2024-12-15T10:00:00.000Z",
    submissions: {
      STU001: {
        link:        "https://github.com/rahul/todo-app",
        submittedAt: "2024-12-20T15:30:00.000Z",
        status:      "Completed",
        feedback:    "Excellent work! Clean code and good use of custom hooks.",
        reviewedBy:  "superadmin",
        reviewedAt:  "2024-12-21T10:00:00.000Z",
        marks:       92,
      },
    },
  },
  {
    id:          "ASG002",
    title:       "REST API with Express",
    description: "Build a RESTful API for a simple blog using Node.js and Express. Implement CRUD operations for posts and add basic JWT authentication.",
    programme:   "Full Stack Web Development",
    batch:       "WebDev - Batch 1",
    assignedTo:  ["STU001"],
    deadline:    "2024-12-28",
    totalMarks:  100,
    createdBy:   "superadmin",
    createdAt:   "2024-12-18T09:00:00.000Z",
    submissions: {
      STU001: {
        link:        "https://github.com/rahul/blog-api",
        submittedAt: "2024-12-23T11:00:00.000Z",
        status:      "Submitted",
        feedback:    null,
        reviewedBy:  null,
        reviewedAt:  null,
        marks:       null,
      },
    },
  },
  {
    id:          "ASG003",
    title:       "MongoDB Data Modelling",
    description: "Design and implement a MongoDB schema for an e-commerce platform. Create models for users, products, and orders with appropriate relationships.",
    programme:   "Full Stack Web Development",
    batch:       "WebDev - Batch 1",
    assignedTo:  ["STU001"],
    deadline:    "2024-12-30",
    totalMarks:  50,
    createdBy:   "superadmin",
    createdAt:   "2024-12-20T10:00:00.000Z",
    submissions: {},
  },
  {
    id:          "ASG004",
    title:       "Responsive Landing Page",
    description: "Create a fully responsive landing page for a fictional product using HTML, CSS, and JavaScript. Must work on mobile, tablet, and desktop.",
    programme:   "Full Stack Web Development",
    batch:       "WebDev - Batch 1",
    assignedTo:  ["STU001"],
    deadline:    "2025-01-05",
    totalMarks:  75,
    createdBy:   "superadmin",
    createdAt:   "2024-12-22T10:00:00.000Z",
    submissions: {
      STU001: {
        link:        "",
        submittedAt: "2024-12-22T16:00:00.000Z",
        status:      "Needs Changes",
        feedback:    "Good start! Please fix the navigation on mobile — the menu overlaps content. Also add a proper footer.",
        reviewedBy:  "superadmin",
        reviewedAt:  "2024-12-23T09:00:00.000Z",
        marks:       null,
      },
    },
  },
];

/* ── Seed: attendance ───────────────────────────────────────────────── */
export const seedAttendance = [
  { date:"2024-12-23", session:"React Hooks & State Management",  status:"Present" },
  { date:"2024-12-21", session:"Node.js — Middleware & Routing",  status:"Present" },
  { date:"2024-12-20", session:"Express.js REST APIs",            status:"Present" },
  { date:"2024-12-19", session:"JavaScript ES6+ Deep Dive",       status:"Late"    },
  { date:"2024-12-18", session:"React Components & JSX",          status:"Present" },
  { date:"2024-12-17", session:"HTML Semantics & CSS Flexbox",     status:"Present" },
  { date:"2024-12-16", session:"Responsive Design & Media Queries",status:"Absent" },
  { date:"2024-12-14", session:"CSS Grid & Animations",           status:"Present" },
  { date:"2024-12-13", session:"JavaScript DOM Manipulation",     status:"Present" },
  { date:"2024-12-12", session:"React Router & Navigation",       status:"Present" },
  { date:"2024-12-11", session:"MongoDB Basics",                  status:"Present" },
  { date:"2024-12-10", session:"API Integration with Axios",      status:"Absent"  },
  { date:"2024-12-09", session:"Git & GitHub Workflow",           status:"Present" },
  { date:"2024-12-07", session:"Capstone Project Kickoff",        status:"Present" },
  { date:"2024-12-06", session:"Interview Preparation",           status:"Present" },
  { date:"2024-12-05", session:"Portfolio Building Workshop",     status:"Present" },
  { date:"2024-12-04", session:"React Context API",               status:"Present" },
  { date:"2024-12-03", session:"Testing Basics with Jest",        status:"Late"    },
  { date:"2024-12-02", session:"Deployment: Vercel & Render",     status:"Present" },
  { date:"2024-11-30", session:"Project Review Session",          status:"Present" },
];

/* ── Seed: fees ─────────────────────────────────────────────────────── */
export const seedFees = {
  programme:  "Full Stack Web Development",
  totalFee:   8000,
  payments: [
    { id:"PAY001", amount:4000, date:"2024-10-01", mode:"UPI",      reference:"UPI20241001TXN", status:"Paid", receipt:"RCP001" },
    { id:"PAY002", amount:2000, date:"2024-11-01", mode:"Net Banking",reference:"NB20241101TXN", status:"Paid", receipt:"RCP002" },
    { id:"PAY003", amount:2000, date:"2024-12-01", mode:"UPI",      reference:"UPI20241201TXN", status:"Pending", receipt:null    },
  ],
};

/* ── Seed: certificates ─────────────────────────────────────────────── */
export const seedCertificates = [
  {
    id:          "CERT001",
    title:       "HTML & CSS Fundamentals",
    issuedOn:    "2024-11-15",
    verifyId:    "GM-CERT-HTML-2024-001",
    programme:   "Full Stack Web Development",
    grade:       "Distinction",
  },
  {
    id:          "CERT002",
    title:       "JavaScript Essentials",
    issuedOn:    "2024-12-10",
    verifyId:    "GM-CERT-JS-2024-001",
    programme:   "Full Stack Web Development",
    grade:       "Merit",
  },
];

/* ── Seed: announcements ────────────────────────────────────────────── */
export const seedAnnouncements = [
  {
    id: "ANN001",
    title: "New Batch Starting January 2025",
    body:  "Registrations are open for the next Full Stack Web Development batch starting 6 January 2025.",
    date:  "2024-12-20",
    type:  "info",
  },
  {
    id: "ANN002",
    title: "Winter Holiday Schedule",
    body:  "Classes will be suspended from 25–27 December. Regular sessions resume on 28 December.",
    date:  "2024-12-18",
    type:  "notice",
  },
  {
    id: "ANN003",
    title: "Assignment Deadline Reminder",
    body:  "Please submit your REST API assignment by 28 December. Late submissions may not be reviewed.",
    date:  "2024-12-16",
    type:  "warning",
  },
];

/* ── Seed: mentor sessions ──────────────────────────────────────────── */
export const seedMentorSessions = [
  { id:"MS001", title:"React Advanced Patterns",    mentor:"Priya Nair",   date:"2025-01-10", time:"3:00 PM", duration:"60 min", link:"https://meet.example.com/session1" },
  { id:"MS002", title:"Career Guidance & Resume",    mentor:"Arjun Mehta",  date:"2025-01-15", time:"4:30 PM", duration:"45 min", link:"https://meet.example.com/session2" },
  { id:"MS003", title:"Mock Interview — JavaScript", mentor:"Priya Nair",  date:"2025-01-20", time:"2:00 PM", duration:"60 min", link:"https://meet.example.com/session3" },
];

/* ── Seed: support tickets ─────────────────────────────────────────── */
export const seedTickets = [
  {
    id:         "TKT001",
    subject:    "Cannot access Week 7 materials",
    message:    "The Week 7 module links appear to be broken. I get a 404 error when clicking on the lesson.",
    category:   "Technical",
    status:     "Resolved",
    createdAt:  "2024-12-10T14:00:00.000Z",
    response:   "Thank you for reporting this. The links have been fixed. Please try again.",
    respondedAt:"2024-12-11T09:00:00.000Z",
  },
  {
    id:        "TKT002",
    subject:   "Request for assignment deadline extension",
    message:   "I was unwell last week and couldn't complete Assignment 3. Can I get a 3-day extension?",
    category:  "Academic",
    status:    "Open",
    createdAt: "2024-12-21T11:00:00.000Z",
    response:  null,
    respondedAt: null,
  },
];

