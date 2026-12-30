# Grow More

**Education & Career Development Platform**

A professional web application built with the MERN stack.
This repository contains the public website and authentication UI frontend.

---

## Project Structure

```
Grow-More/
├── frontend/   ← React + Vite frontend (this phase)
└── backend/    ← Node.js + Express backend (future phase)
```

---

## Running the Frontend

### Prerequisites

- Node.js 18 or higher
- npm

### Setup and Run

```bash
cd frontend
npm install
npm run dev
```

The app will start at **http://localhost:5173**

---

## Pages

| Route | Page |
|---|---|
| `/` | Home |
| `/about` | About Us |
| `/programmes` | Internship Programmes |
| `/programmes/:id` | Programme Details |
| `/summer-training` | Summer Training |
| `/career-development` | Career Development |
| `/workshops` | Workshops |
| `/college-partnerships` | College Partnerships |
| `/contact` | Contact Us |
| `/faq` | FAQ |
| `/verify-certificate` | Verify Certificate |
| `/login` | Login |
| `/register` | Register |

---

## Tech Stack

- React.js (Vite)
- Tailwind CSS v3
- React Router DOM v6
- Axios (ready for backend integration)
- Lucide React icons

---

## Notes

- **No backend in this phase.** The `backend/` folder is empty.
- **No real authentication.** Login and Register pages are UI only.
- **No data storage.** All data is static sample data in `src/data/`.
- Future phases will add the Express backend, MongoDB, and role-based authentication.
