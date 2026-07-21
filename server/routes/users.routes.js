const express = require('express');
const bcrypt = require('bcryptjs');
const db = require('../database/db');
const { sendDbError } = require('../utils/dbError');

const router = express.Router();

function isLastActiveSuperAdmin(userId) {
  const target = db.prepare('SELECT role, status FROM users WHERE id = ?').get(userId);
  if (!target || target.role !== 'super_admin' || target.status !== 'Active') return false;
  const { count } = db
    .prepare("SELECT COUNT(*) AS count FROM users WHERE role = 'super_admin' AND status = 'Active'")
    .get();
  return count <= 1;
}

router.get('/', (req, res) => {
  const rows = db
    .prepare(
      `SELECT u.id, u.username, u.email, u.role, u.status, u.member_id, u.last_login_at,
              u.photo, u.approved_at, m.first_name, m.last_name
       FROM users u LEFT JOIN members m ON m.id = u.member_id
       ORDER BY u.username`
    )
    .all();
  res.json(rows);
});

router.post('/', (req, res) => {
  const { username, email, password, role, member_id, photo } = req.body;
  if (!username || !email || !password || !role) {
    return res.status(400).json({ error: 'username, email, password and role are required.' });
  }
  if (password.length < 8) {
    return res.status(400).json({ error: 'password must be at least 8 characters.' });
  }
  const passwordHash = bcrypt.hashSync(password, 10);
  try {
    const result = db
      .prepare(
        `INSERT INTO users (member_id, username, email, password_hash, role, status, photo, approved_at)
         VALUES (?, ?, ?, ?, ?, 'Active', ?, datetime('now'))`
      )
      .run(member_id || null, username, email, passwordHash, role, photo || null);
    res.status(201).json({ id: result.lastInsertRowid });
  } catch (err) {
    sendDbError(res, err);
  }
});

router.put('/:id/status', (req, res) => {
  const { status } = req.body;
  const targetId = Number(req.params.id);
  if (!['Active', 'Inactive'].includes(status)) {
    return res.status(400).json({ error: 'status must be Active or Inactive.' });
  }
  if (status === 'Inactive' && targetId === req.user.id) {
    return res.status(400).json({ error: 'You cannot deactivate your own account.' });
  }
  if (status === 'Inactive' && isLastActiveSuperAdmin(targetId)) {
    return res.status(400).json({ error: 'Cannot deactivate the last active super admin.' });
  }
  const result =
    status === 'Active'
      ? db
          .prepare("UPDATE users SET status = ?, approved_at = COALESCE(approved_at, datetime('now')) WHERE id = ?")
          .run(status, targetId)
      : db.prepare('UPDATE users SET status = ? WHERE id = ?').run(status, targetId);
  if (result.changes === 0) return res.status(404).json({ error: 'User not found.' });
  res.json({ ok: true });
});

router.put('/:id/reset-password', (req, res) => {
  const { newPassword } = req.body;
  if (!newPassword || newPassword.length < 8) {
    return res.status(400).json({ error: 'newPassword must be at least 8 characters.' });
  }
  const hash = bcrypt.hashSync(newPassword, 10);
  const result = db.prepare('UPDATE users SET password_hash = ? WHERE id = ?').run(hash, req.params.id);
  if (result.changes === 0) return res.status(404).json({ error: 'User not found.' });
  res.json({ ok: true });
});

router.delete('/:id', (req, res) => {
  const targetId = Number(req.params.id);
  if (targetId === req.user.id) {
    return res.status(400).json({ error: 'You cannot delete your own account.' });
  }
  if (isLastActiveSuperAdmin(targetId)) {
    return res.status(400).json({ error: 'Cannot delete the last active super admin.' });
  }
  const result = db.prepare('DELETE FROM users WHERE id = ?').run(targetId);
  if (result.changes === 0) return res.status(404).json({ error: 'User not found.' });
  res.status(204).send();
});

module.exports = router;
