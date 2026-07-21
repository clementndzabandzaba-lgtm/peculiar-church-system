const express = require('express');
const db = require('../database/db');

const router = express.Router();

router.get('/', (req, res) => {
  const rows = db.prepare('SELECT * FROM contacts ORDER BY received_at DESC').all();
  res.json(rows);
});

router.put('/:id/status', (req, res) => {
  const { status } = req.body;
  if (!['New', 'Read', 'Replied'].includes(status)) {
    return res.status(400).json({ error: 'status must be New, Read or Replied.' });
  }
  const result = db.prepare('UPDATE contacts SET status = ? WHERE id = ?').run(status, req.params.id);
  if (result.changes === 0) return res.status(404).json({ error: 'Message not found.' });
  res.json({ ok: true });
});

router.delete('/:id', (req, res) => {
  const result = db.prepare('DELETE FROM contacts WHERE id = ?').run(req.params.id);
  if (result.changes === 0) return res.status(404).json({ error: 'Message not found.' });
  res.status(204).send();
});

module.exports = router;
