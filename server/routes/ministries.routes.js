const express = require('express');
const db = require('../database/db');
const { buildCrudRouter } = require('../utils/crud');
const { sendDbError } = require('../utils/dbError');

const router = express.Router();

router.use(
  '/',
  buildCrudRouter(db, {
    table: 'ministries',
    fields: ['name', 'description', 'leader_id'],
    required: ['name'],
    searchField: 'name',
    orderBy: 'name',
  })
);

// Members belonging to a ministry
router.get('/:id/members', (req, res) => {
  const rows = db
    .prepare(
      `SELECT mm.id, mm.role_in_ministry, mm.joined_at, m.id AS member_id, m.first_name, m.last_name
       FROM ministry_members mm JOIN members m ON m.id = mm.member_id
       WHERE mm.ministry_id = ? ORDER BY m.last_name, m.first_name`
    )
    .all(req.params.id);
  res.json(rows);
});

router.post('/:id/members', (req, res) => {
  const { member_id, role_in_ministry = 'Member', joined_at } = req.body;
  if (!member_id || !joined_at) {
    return res.status(400).json({ error: 'member_id and joined_at are required.' });
  }
  try {
    const result = db
      .prepare(
        `INSERT INTO ministry_members (ministry_id, member_id, role_in_ministry, joined_at)
         VALUES (?, ?, ?, ?)`
      )
      .run(req.params.id, member_id, role_in_ministry, joined_at);
    res.status(201).json({ id: result.lastInsertRowid });
  } catch (err) {
    sendDbError(res, err);
  }
});

router.delete('/:id/members/:memberId', (req, res) => {
  const result = db
    .prepare('DELETE FROM ministry_members WHERE ministry_id = ? AND member_id = ?')
    .run(req.params.id, req.params.memberId);
  if (result.changes === 0) return res.status(404).json({ error: 'Assignment not found.' });
  res.status(204).send();
});

module.exports = router;
