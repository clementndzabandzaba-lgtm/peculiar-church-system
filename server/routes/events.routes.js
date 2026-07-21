const express = require('express');
const db = require('../database/db');
const { buildCrudRouter } = require('../utils/crud');

const router = express.Router();

router.use(
  '/',
  buildCrudRouter(db, {
    table: 'events',
    fields: [
      'name', 'category', 'event_date', 'event_time', 'venue', 'speaker',
      'description', 'image', 'status', 'created_by',
    ],
    required: ['name', 'event_date'],
    searchField: 'name',
    orderBy: 'event_date DESC',
  })
);

router.get('/:id/registrations', (req, res) => {
  const rows = db
    .prepare(
      `SELECT er.*, m.first_name, m.last_name
       FROM event_registrations er LEFT JOIN members m ON m.id = er.member_id
       WHERE er.event_id = ? ORDER BY er.registered_at DESC`
    )
    .all(req.params.id);
  res.json(rows);
});

router.put('/:id/registrations/:regId', (req, res) => {
  const { status } = req.body;
  if (!['Registered', 'Cancelled', 'Attended'].includes(status)) {
    return res.status(400).json({ error: 'status must be Registered, Cancelled or Attended.' });
  }
  const result = db
    .prepare('UPDATE event_registrations SET status = ? WHERE id = ? AND event_id = ?')
    .run(status, req.params.regId, req.params.id);
  if (result.changes === 0) return res.status(404).json({ error: 'Registration not found.' });
  res.json({ ok: true });
});

module.exports = router;
