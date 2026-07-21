# The Peculiar Church — Management System

A full-stack church management system: a public website, a member portal, and an admin panel, built with React (Vite), Node.js/Express, and SQLite.

## Stack

- **Client**: React 19 + Vite, React Router, plain CSS (no UI framework)
- **Server**: Express, `node:sqlite` (Node's built-in SQLite driver — no native build tools required), JWT auth (`jsonwebtoken`), `bcryptjs`, `multer` for file uploads
- **Database**: SQLite file at `server/database/church.sqlite` (created automatically from `schema.sql` on first run)

## Requirements

- Node.js 22.5+ (for the built-in `node:sqlite` module)

## Setup

```bash
# 1. Install server dependencies
cd server
npm install

# 2. Create the database and seed the first admin account
npm run seed
# Prints the seeded username/password — change the password after first login.

# 3. Start the API server (http://localhost:4000)
npm start        # or: npm run dev  (auto-restarts on file changes)
```

In a second terminal:

```bash
# 4. Install client dependencies
cd client
npm install

# 5. Start the Vite dev server (http://localhost:5173)
npm run dev
```

Open `http://localhost:5173` in a browser. Log in via "Member Login" with the credentials printed by the seed script.

## Project structure

```
server/
  database/       schema.sql, db.js (connection), seed.js (creates first admin)
  middleware/      auth.js (JWT + role checks), upload.js (multer config)
  routes/          one file per resource (members, events, finance, ...)
  utils/crud.js    generic list/create/update/delete route factory
  uploads/         uploaded files (photos, sermon media, gallery images)
  index.js         Express app + route mounting

client/
  src/
    api/client.js           fetch wrapper + file upload helper
    context/AuthContext.jsx JWT auth state (persisted to localStorage)
    layouts/                PublicLayout, AdminLayout, MemberLayout
    components/             shared UI (CrudPage, DashboardShell, Logo, illustrations/)
    pages/public/           Home, About, Events, Sermons, Contact, Login
    pages/member/           member self-service portal
    pages/admin/            admin panel (one page per resource)
```

## Access levels

- **Public** — no login: home, about, events (with guest registration), sermons/gallery, contact form.
- **Member portal** (`role: member`) — own profile, attendance history, giving history, announcements, event registration.
- **Admin/staff** (`role: super_admin | pastor | secretary | treasurer | ministry_leader`) — full CRUD over members, events, ministries, attendance, finance, announcements, sermons, gallery, contact messages, user accounts, and settings. Route-level role restrictions live in `server/index.js`.

## Environment variables

`server/.env`:
```
PORT=4000
JWT_SECRET=<change-in-production>
CLIENT_ORIGIN=http://localhost:5173
```

`client/.env`:
```
VITE_API_URL=http://localhost:4000/api
```

## Known gaps

- No automated test suite yet.
- No password-reset-via-email flow (admin can reset a user's password directly from User Management).
- About page content (mission statement, leadership bios) is placeholder text — replace with real content in `client/src/pages/public/About.jsx`.
