const express = require('express');
const { sendDbError } = require('./dbError');

/**
 * Builds a generic REST router (list/get/create/update/delete) for a table.
 * `table` and `fields` must be fixed strings defined by the caller (never
 * derived from request input), so interpolating them into SQL identifier
 * positions is safe — all request-supplied data is still bound as `?` params.
 */
function buildCrudRouter(db, { table, fields, required = [], searchField, orderBy = 'id DESC' }) {
  const router = express.Router();

  router.get('/', (req, res) => {
    const { search } = req.query;
    const rows =
      search && searchField
        ? db.prepare(`SELECT * FROM ${table} WHERE ${searchField} LIKE ? ORDER BY ${orderBy}`).all(`%${search}%`)
        : db.prepare(`SELECT * FROM ${table} ORDER BY ${orderBy}`).all();
    res.json(rows);
  });

  router.get('/:id', (req, res) => {
    const row = db.prepare(`SELECT * FROM ${table} WHERE id = ?`).get(req.params.id);
    if (!row) return res.status(404).json({ error: 'Record not found.' });
    res.json(row);
  });

  router.post('/', (req, res) => {
    const missing = required.filter((f) => req.body[f] === undefined || req.body[f] === null || req.body[f] === '');
    if (missing.length) {
      return res.status(400).json({ error: `Missing required field(s): ${missing.join(', ')}` });
    }
    const cols = fields.filter((f) => req.body[f] !== undefined);
    const values = cols.map((f) => req.body[f]);
    try {
      const result = db
        .prepare(`INSERT INTO ${table} (${cols.join(', ')}) VALUES (${cols.map(() => '?').join(', ')})`)
        .run(...values);
      const row = db.prepare(`SELECT * FROM ${table} WHERE id = ?`).get(result.lastInsertRowid);
      res.status(201).json(row);
    } catch (err) {
      sendDbError(res, err);
    }
  });

  router.put('/:id', (req, res) => {
    const cols = fields.filter((f) => req.body[f] !== undefined);
    if (!cols.length) return res.status(400).json({ error: 'No fields to update.' });
    const values = cols.map((f) => req.body[f]);
    try {
      const result = db
        .prepare(`UPDATE ${table} SET ${cols.map((f) => `${f} = ?`).join(', ')} WHERE id = ?`)
        .run(...values, req.params.id);
      if (result.changes === 0) return res.status(404).json({ error: 'Record not found.' });
      res.json(db.prepare(`SELECT * FROM ${table} WHERE id = ?`).get(req.params.id));
    } catch (err) {
      sendDbError(res, err);
    }
  });

  router.delete('/:id', (req, res) => {
    const result = db.prepare(`DELETE FROM ${table} WHERE id = ?`).run(req.params.id);
    if (result.changes === 0) return res.status(404).json({ error: 'Record not found.' });
    res.status(204).send();
  });

  return router;
}

module.exports = { buildCrudRouter };
