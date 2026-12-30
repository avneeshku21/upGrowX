# GrowMoreX Backend

Node.js + Express + MongoDB REST API for the GrowMoreX education platform.

---

## Folder Structure

```
backend/
├── config/
│   ├── db.js               # MongoDB connection
│   └── cloudinary.js       # Cloudinary v2 setup
│
├── middleware/
│   ├── auth.js             # JWT verify + role guards (protect, adminOnly, superOnly, etc.)
│   ├── errorHandler.js     # Central error handler (last middleware in server.js)
│   ├── rateLimiter.js      # 5 login attempts per 15 min
│   └── upload.js           # Multer memory storage (JPG/PNG/WebP ≤ 2 MB)
│
├── models/                 # Mongoose schemas — one file per collection
│   ├── User.js             # Admin / IT-team accounts
│   ├── Student.js          # Enrolled students + auth (password, lockout)
│   ├── Mentor.js           # Mentor profiles
│   ├── ProgrammeType.js    # Summer Training, Internship Programme, etc.
│   ├── Programme.js        # Course / internship listings
│   ├── Batch.js            # A scheduled run of a Programme
│   ├── Application.js      # Public applications + approval workflow
│   ├── Assignment.js       # Assignments with per-student submissions
│   ├── Attendance.js       # Attendance records (one per student per session)
│   ├── FeeRecord.js        # Fee payments
│   ├── Certificate.js      # Issued certificates + public verify ID
│   ├── Announcement.js     # Notices pushed to students
│   ├── MentorSession.js    # Scheduled 1:1 mentor sessions
│   ├── SupportTicket.js    # Student support tickets
│   └── SiteContent.js      # CMS (hero, about, contact sections)
│
├── controllers/            # Route handlers — organised by role
│   ├── admin/              # All admin-facing logic
│   │   ├── authController.js
│   │   ├── studentsController.js
│   │   ├── mentorsController.js
│   │   ├── programmeTypesController.js
│   │   ├── programmesController.js
│   │   ├── batchesController.js
│   │   ├── applicationsController.js
│   │   ├── assignmentsController.js
│   │   ├── attendanceController.js
│   │   ├── feesController.js
│   │   ├── certificatesController.js
│   │   ├── announcementsController.js
│   │   ├── mentorSessionsController.js
│   │   ├── siteContentController.js
│   │   └── dashboardController.js
│   ├── student/            # Student portal logic
│   │   ├── authController.js
│   │   ├── assignmentsController.js
│   │   └── portalController.js
│   └── public/             # No-auth endpoints
│       ├── applicationsController.js
│       └── certificatesController.js
│
├── routes/                 # Express routers — mirrors controllers/
│   ├── admin/
│   │   ├── auth.js
│   │   ├── students.js
│   │   ├── mentors.js
│   │   ├── programmes.js   # also handles /types and /batches
│   │   ├── applications.js
│   │   ├── assignments.js
│   │   └── misc.js         # dashboard, attendance, fees, certs, announcements, sessions, content
│   ├── student/
│   │   ├── auth.js
│   │   └── portal.js       # profile, assignments, attendance, fees, certs, etc.
│   └── public/
│       ├── programmes.js
│       ├── applications.js
│       └── certificates.js
│
├── utils/
│   ├── jwt.js              # sendToken() / clearToken() — httpOnly cookie
│   ├── generateId.js       # studentId (GM2025001), certId generators
│   └── cloudinaryHelper.js # uploadBuffer(), deleteImage()
│
├── seeds/
│   └── adminSeed.js        # Creates first superadmin — run once with: npm run seed
│
├── server.js               # Entry point — wires routes, starts server
├── .env                    # Real secrets (git-ignored)
├── .env.example            # Template for new developers
└── README.md
```

---

## API Base Paths

| Prefix | Who uses it |
|---|---|
| `/api/admin/*` | Admin / IT-team (JWT cookie required) |
| `/api/student/*` | Student portal (JWT cookie required) |
| `/api/public/*` | No auth — public website |

---

## Quick Start

```bash
# 1. Install dependencies
npm install

# 2. Copy .env.example → .env and fill in values
cp .env.example .env

# 3. Create the first superadmin account
npm run seed

# 4. Start the dev server
npm run dev
```

---

## Auth Flow

- Admin logs in via `POST /api/admin/auth/login` → JWT stored in an httpOnly cookie.
- Student logs in via `POST /api/student/auth/login` → same mechanism.
- Students **cannot** self-register. Admin approves an application and calls
  `POST /api/admin/applications/:id/create-login` to create the student account.
  A temporary password is returned **once** and must be shared with the student.
  The student changes it on first login.

---

## Roles

| Role | Permissions |
|---|---|
| `superadmin` | Full access — create, edit, delete, approve, reset passwords |
| `admin` | Same as superadmin except delete |
| `it-team` | Read-only across all admin pages |
| `student` | Student portal only |
| `mentor` | Mentor portal (future) |

---

## Image Uploads

Images are uploaded via Multer (memory storage) and pushed to Cloudinary.
- Allowed types: JPG, PNG, WebP
- Max size: 2 MB
- Old image is deleted from Cloudinary when replaced
- Stored in MongoDB as `{ url, publicId }`
