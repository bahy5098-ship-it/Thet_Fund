# THET Connect — Internship & Skills Management Prototype

A full-stack demonstration web app built from the THET Connect SRS: React
frontend, Node/Express REST API, MySQL database, JWT authentication, and a
skills-based opportunity matching engine.

> Prototype for interview demonstration purposes only. Not an official THET
> Fund system. All data is fictional.

## Stack

| Layer          | Technology                                              |
|----------------|----------------------------------------------------------|
| Frontend       | React 18, Vite, Tailwind CSS, React Router, Axios, Recharts, Lucide icons |
| Backend        | Node.js, Express.js, REST API                            |
| Database       | MySQL                                                     |
| Auth           | JWT + bcrypt, role-based access control                   |

## Project structure

```
thet-connect/
├── backend/
│   ├── database/
│   │   ├── schema.sql      # table definitions
│   │   └── seed.js         # fictional demo data (users, interns, opportunities…)
│   ├── src/
│   │   ├── config/db.js
│   │   ├── middleware/auth.js      # requireAuth / requireRole
│   │   ├── utils/matching.js       # match-score calculation
│   │   ├── controllers/            # one per module
│   │   ├── routes/                 # one per module
│   │   └── server.js
│   ├── .env.example
│   └── package.json
└── frontend/
    ├── src/
    │   ├── api/client.js            # axios instance w/ JWT interceptor
    │   ├── context/AuthContext.jsx
    │   ├── components/              # Sidebar, Topbar, StatCard, MatchGauge…
    │   └── pages/                   # Login, Dashboard, Interns, Matching…
    ├── .env.example
    └── package.json
```

## 1. Set up the database

```bash
mysql -u root -p < backend/database/schema.sql
```

This creates the `thet_connect` database and all tables.

## 2. Set up the backend

```bash
cd backend
cp .env.example .env     # then edit DB_PASSWORD / JWT_SECRET as needed
npm install
npm run seed              # populates fictional demo data
npm run dev                # starts the API on http://localhost:5000
```

## 3. Set up the frontend

```bash
cd frontend
cp .env.example .env       # VITE_API_URL defaults to http://localhost:5000/api
npm install
npm run dev                 # starts the app on http://localhost:5173
```

## Demo logins

Seeded by `npm run seed` (password for all: `password123`):

| Role                 | Email                          |
|-----------------------|--------------------------------|
| Administrator          | admin@thetconnect.demo         |
| Programme Officer      | officer@thetconnect.demo       |
| Institution Officer    | institution@thetconnect.demo   |
| Intern                 | intern@thetconnect.demo        |

## What's implemented (mapped to the SRS)

- **Authentication & RBAC** — JWT login, 4 roles, route- and UI-level access control (§4, §15).
- **Dashboard** — live stats, 4 charts (institution breakdown, status pie, sector bars, monthly placements), recent activity feed (§5).
- **Intern Management** — list/search/filter, create, edit, deactivate, skills tagging, profile page with history (§6, §12).
- **Opportunity Management** — CRUD, required-skills tagging, status lifecycle (§7).
- **Institution Management** — CRUD, intern counts per institution (§8).
- **Placement Management** — create placements from an intern + opportunity pair, status workflow, auto-updates the intern's status (§9).
- **Skills Management** — categorized skill list, add new skills (§10).
- **Opportunity Matching** — the flagship feature. `Match Score = Matched Skills ÷ Required Skills × 100`, categorized Excellent/Good/Moderate/Low, viewable both "best opportunities for this intern" and "best candidates for this opportunity" (§11, §26).
- **Reports** — internship, institution, skills, and placement reports with CSV export (§13).
- **User & Role Management** — admin-only user list, create, activate/deactivate (§14).
- **Security** — bcrypt password hashing, JWT auth, parameterized queries throughout, role checks on every mutating route (§20).

## Notes for the interview demo

Follow the SRS's own **§23 Interview Demo Scenario**: sign in as Administrator →
show the dashboard → open an intern profile → open Matching to show
recommended opportunities with match percentages → open an opportunity to see
top candidate interns → create a placement → confirm it appears in Reports.

## Production deployment

The frontend and backend are deployed as separate services. Use a managed MySQL
8 database, deploy `backend` as a Node.js web service with `npm start`, and
deploy `frontend` as a static Vite site with `npm run build` and publish the
`frontend/dist` directory.

Backend environment variables:

```text
NODE_ENV=production
PORT=5000
FRONTEND_URL=https://your-frontend-domain.example
DB_HOST=your-managed-mysql-host
DB_USER=your-managed-mysql-user
DB_PASSWORD=your-managed-mysql-password
DB_NAME=thet_connect
JWT_SECRET=<at least 32 random characters>
```

Create the production schema once with `backend/database/schema.sql`. Do not
run the demo seed script in production. Configure the platform health check to
call `/api/health`; it returns `503` when the database is unavailable. Set the
frontend `VITE_API_URL` to the deployed API URL ending in `/api`, then rebuild.
Never commit `.env` files or real credentials.

## Future enhancements (out of scope for this prototype)

Online applications, automated email/SMS notifications, document/CV uploads,
evaluations, attendance tracking, certificate generation, AI-powered
recommendations, institution/employer portals, and a mobile app — as listed
in SRS §24.
