const express = require('express');
const db = require('../database/db');
const { sendDbError } = require('../utils/dbError');

const router = express.Router();

function requireMemberId(req, res, next) {
  if (!req.user.member_id) {
    return res.status(403).json({ error: 'This account is not linked to a member record.' });
  }
  next();
}

// Registered before requireMemberId below so a user who has an approved
// login but hasn't applied for church membership yet can still reach these.
router.get('/membership', (req, res) => {
  if (!req.user.member_id) return res.json({ linked: false });
  const member = db.prepare('SELECT * FROM members WHERE id = ?').get(req.user.member_id);
  res.json({ linked: true, member });
});

router.post('/membership/apply', (req, res) => {
  if (req.user.member_id) {
    return res.status(400).json({ error: 'You already have a linked membership record.' });
  }
  const { first_name, last_name, gender, email, phone, baptism_status, transfer_letter } = req.body;
  if (!first_name || !last_name || !gender || !email || !baptism_status || !transfer_letter) {
    return res.status(400).json({
      error: 'first_name, last_name, gender, email, baptism_status and transfer_letter are required.',
    });
  }
  if (!['Male', 'Female'].includes(gender)) {
    return res.status(400).json({ error: 'gender must be Male or Female.' });
  }
  if (!['Baptized', 'Not Baptized'].includes(baptism_status)) {
    return res.status(400).json({ error: 'baptism_status must be Baptized or Not Baptized.' });
  }

  db.exec('BEGIN');
  try {
    const result = db
      .prepare(
        `INSERT INTO members
           (member_code, first_name, last_name, gender, email, phone, join_date, baptism_status, transfer_letter, membership_status)
         VALUES (?, ?, ?, ?, ?, ?, date('now'), ?, ?, 'Pending')`
      )
      .run(`PENDING-${Date.now()}`, first_name, last_name, gender, email, phone || null, baptism_status, transfer_letter);
    const memberId = result.lastInsertRowid;
    const memberCode = `MEM-${String(memberId).padStart(5, '0')}`;
    db.prepare('UPDATE members SET member_code = ? WHERE id = ?').run(memberCode, memberId);
    db.prepare('UPDATE users SET member_id = ? WHERE id = ?').run(memberId, req.user.id);
    db.exec('COMMIT');
    res.status(201).json({ ok: true, member_code: memberCode });
  } catch (err) {
    db.exec('ROLLBACK');
    sendDbError(res, err);
  }
});

router.use(requireMemberId);

router.get('/profile', (req, res) => {
  const member = db.prepare('SELECT * FROM members WHERE id = ?').get(req.user.member_id);
  res.json(member);
});

router.put('/profile', (req, res) => {
  const editable = ['phone', 'email', 'address', 'emergency_contact_name', 'emergency_contact_phone'];
  const cols = editable.filter((f) => req.body[f] !== undefined);
  if (!cols.length) return res.status(400).json({ error: 'No fields to update.' });
  const values = cols.map((f) => req.body[f]);
  const result = db
    .prepare(`UPDATE members SET ${cols.map((f) => `${f} = ?`).join(', ')} WHERE id = ?`)
    .run(...values, req.user.member_id);
  if (result.changes === 0) return res.status(404).json({ error: 'Member record not found.' });
  res.json(db.prepare('SELECT * FROM members WHERE id = ?').get(req.user.member_id));
});

router.get('/attendance', (req, res) => {
  const rows = db
    .prepare(
      `SELECT a.*, e.name AS event_name
       FROM attendance a JOIN events e ON e.id = a.event_id
       WHERE a.member_id = ? ORDER BY a.attendance_date DESC`
    )
    .all(req.user.member_id);
  res.json(rows);
});

router.get('/giving', (req, res) => {
  const rows = db
    .prepare(
      `SELECT * FROM transactions WHERE member_id = ? AND type = 'Income' ORDER BY transaction_date DESC`
    )
    .all(req.user.member_id);
  res.json(rows);
});

router.get('/announcements', (req, res) => {
  const rows = db
    .prepare(
      `SELECT DISTINCT a.* FROM announcements a
       LEFT JOIN ministry_members mm ON mm.ministry_id = a.ministry_id AND mm.member_id = ?
       WHERE a.status = 'Published' AND a.publish_date <= date('now')
         AND (a.audience = 'Public' OR a.audience = 'Members' OR (a.audience = 'Ministry' AND mm.member_id IS NOT NULL))
       ORDER BY a.publish_date DESC`
    )
    .all(req.user.member_id);
  res.json(rows);
});

router.get('/ministries', (req, res) => {
  const rows = db
    .prepare(
      `SELECT mn.*, mm.role_in_ministry, mm.joined_at
       FROM ministry_members mm JOIN ministries mn ON mn.id = mm.ministry_id
       WHERE mm.member_id = ?`
    )
    .all(req.user.member_id);
  res.json(rows);
});

router.post('/events/:id/register', (req, res) => {
  const event = db.prepare("SELECT id FROM events WHERE id = ? AND status = 'Published'").get(req.params.id);
  if (!event) return res.status(404).json({ error: 'Event not found.' });

  const existing = db
    .prepare('SELECT id, status FROM event_registrations WHERE event_id = ? AND member_id = ?')
    .get(req.params.id, req.user.member_id);

  if (existing && existing.status !== 'Cancelled') {
    return res.status(400).json({ error: 'You are already registered for this event.' });
  }

  try {
    if (existing) {
      db.prepare("UPDATE event_registrations SET status = 'Registered', registered_at = datetime('now') WHERE id = ?")
        .run(existing.id);
      return res.status(200).json({ id: existing.id });
    }
    const result = db
      .prepare('INSERT INTO event_registrations (event_id, member_id) VALUES (?, ?)')
      .run(req.params.id, req.user.member_id);
    res.status(201).json({ id: result.lastInsertRowid });
  } catch (err) {
    sendDbError(res, err);
  }
});

module.exports = router;
