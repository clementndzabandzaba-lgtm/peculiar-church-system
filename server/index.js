require('dotenv').config();
const path = require('path');
const express = require('express');
const cors = require('cors');

const { authenticate, authorize, STAFF_ROLES } = require('./middleware/auth');
const { UPLOAD_DIR } = require('./middleware/upload');

const authRoutes = require('./routes/auth.routes');
const publicRoutes = require('./routes/public.routes');
const portalRoutes = require('./routes/portal.routes');
const dashboardRoutes = require('./routes/dashboard.routes');
const membersRoutes = require('./routes/members.routes');
const usersRoutes = require('./routes/users.routes');
const ministriesRoutes = require('./routes/ministries.routes');
const eventsRoutes = require('./routes/events.routes');
const attendanceRoutes = require('./routes/attendance.routes');
const financeRoutes = require('./routes/finance.routes');
const announcementsRoutes = require('./routes/announcements.routes');
const sermonsRoutes = require('./routes/sermons.routes');
const galleryRoutes = require('./routes/gallery.routes');
const contactsRoutes = require('./routes/contacts.routes');
const settingsRoutes = require('./routes/settings.routes');
const uploadsRoutes = require('./routes/uploads.routes');

const app = express();
app.use(cors({ origin: process.env.CLIENT_ORIGIN || 'http://localhost:5173' }));
app.use(express.json());
app.use('/uploads', express.static(UPLOAD_DIR));

// Public — no login required
app.use('/api/auth', authRoutes);
app.use('/api/public', publicRoutes);

// Member portal — any authenticated user with a linked member record
app.use('/api/portal', authenticate, portalRoutes);

// Admin/staff area — authenticated + one of the staff roles
const staffOnly = [authenticate, authorize(...STAFF_ROLES)];
app.use('/api/dashboard', ...staffOnly, dashboardRoutes);
app.use('/api/members', ...staffOnly, membersRoutes);
app.use('/api/users', authenticate, authorize('super_admin'), usersRoutes);
app.use('/api/ministries', ...staffOnly, ministriesRoutes);
app.use('/api/events', ...staffOnly, eventsRoutes);
app.use('/api/attendance', ...staffOnly, attendanceRoutes);
app.use('/api/finance', authenticate, authorize('super_admin', 'treasurer'), financeRoutes);
app.use('/api/announcements', ...staffOnly, announcementsRoutes);
app.use('/api/sermons', ...staffOnly, sermonsRoutes);
app.use('/api/gallery', ...staffOnly, galleryRoutes);
app.use('/api/contacts', ...staffOnly, contactsRoutes);
app.use('/api/settings', authenticate, authorize('super_admin'), settingsRoutes);
app.use('/api/uploads', authenticate, uploadsRoutes);

app.get('/api/health', (req, res) => res.json({ ok: true }));

// Serve the built client (client/dist) when present, e.g. in production where
// the client is built as part of deployment. In local dev the Vite dev server
// handles the client separately, so this directory won't exist.
const CLIENT_DIST = path.join(__dirname, '..', 'client', 'dist');
if (require('fs').existsSync(CLIENT_DIST)) {
  app.use(express.static(CLIENT_DIST));
  app.get(/^(?!\/(api|uploads)\/).*/, (req, res) => {
    res.sendFile(path.join(CLIENT_DIST, 'index.html'));
  });
}

app.use((req, res) => res.status(404).json({ error: 'Not found.' }));

// Final safety net: catches anything a route didn't handle itself so a raw
// stack trace never reaches the client.
// eslint-disable-next-line no-unused-vars
app.use((err, req, res, next) => {
  console.error(err);
  res.status(500).json({ error: 'Something went wrong. Please try again.' });
});

const PORT = process.env.PORT || 4000;
app.listen(PORT, () => console.log(`Peculiar Church API listening on http://localhost:${PORT}`));
