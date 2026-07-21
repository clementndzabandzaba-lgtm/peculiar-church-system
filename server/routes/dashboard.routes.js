const express = require('express');
const db = require('../database/db');

const router = express.Router();

router.get('/stats', (req, res) => {
  const totalMembers = db.prepare("SELECT COUNT(*) AS c FROM members WHERE membership_status = 'Active'").get().c;
  const newMembersThisMonth = db
    .prepare("SELECT COUNT(*) AS c FROM members WHERE strftime('%Y-%m', join_date) = strftime('%Y-%m', 'now')")
    .get().c;
  const upcomingEvents = db
    .prepare("SELECT COUNT(*) AS c FROM events WHERE event_date >= date('now') AND status = 'Published'")
    .get().c;
  const todayAttendance = db
    .prepare("SELECT COUNT(*) AS c FROM attendance WHERE attendance_date = date('now') AND status = 'Present'")
    .get().c;
  const totalMinistries = db.prepare('SELECT COUNT(*) AS c FROM ministries').get().c;
  const totalIncome = db.prepare("SELECT COALESCE(SUM(amount), 0) AS s FROM transactions WHERE type = 'Income'").get().s;
  const totalExpenses = db.prepare("SELECT COALESCE(SUM(amount), 0) AS s FROM transactions WHERE type = 'Expense'").get().s;
  const recentAnnouncements = db
    .prepare("SELECT * FROM announcements WHERE status = 'Published' ORDER BY publish_date DESC LIMIT 5")
    .all();
  const recentMembers = db
    .prepare('SELECT id, first_name, last_name, join_date FROM members ORDER BY created_at DESC LIMIT 5')
    .all();

  res.json({
    totalMembers,
    newMembersThisMonth,
    upcomingEvents,
    todayAttendance,
    totalMinistries,
    totalIncome,
    totalExpenses,
    recentAnnouncements,
    recentMembers,
  });
});

router.get('/pending-approvals', (req, res) => {
  const pendingMembers = db
    .prepare(
      `SELECT id, member_code, first_name, last_name, created_at
       FROM members WHERE membership_status = 'Pending' ORDER BY created_at DESC`
    )
    .all();

  const pendingUsers =
    req.user.role === 'super_admin'
      ? db
          .prepare(
            `SELECT id, username, email, created_at FROM users
             WHERE status = 'Inactive' AND approved_at IS NULL ORDER BY created_at DESC`
          )
          .all()
      : [];

  res.json({ pendingUsers, pendingMembers });
});

module.exports = router;
