const express = require('express');
const db = require('../database/db');
const { sendDbError } = require('../utils/dbError');
const { nextTransactionCode } = require('../utils/transactionCode');

const router = express.Router();

const FIELDS = ['type', 'category', 'member_id', 'amount', 'payment_method', 'transaction_date', 'description', 'recorded_by'];

router.get('/', (req, res) => {
  const { type, category, from, to } = req.query;
  const clauses = [];
  const params = [];
  if (type) { clauses.push('type = ?'); params.push(type); }
  if (category) { clauses.push('category = ?'); params.push(category); }
  if (from) { clauses.push('transaction_date >= ?'); params.push(from); }
  if (to) { clauses.push('transaction_date <= ?'); params.push(to); }
  const where = clauses.length ? `WHERE ${clauses.join(' AND ')}` : '';
  const rows = db
    .prepare(`SELECT * FROM transactions ${where} ORDER BY transaction_date DESC, id DESC`)
    .all(...params);
  res.json(rows);
});

router.get('/summary', (req, res) => {
  const totals = db
    .prepare(
      `SELECT type, COALESCE(SUM(amount), 0) AS total
       FROM transactions GROUP BY type`
    )
    .all();
  const byCategory = db
    .prepare(
      `SELECT type, category, COALESCE(SUM(amount), 0) AS total
       FROM transactions GROUP BY type, category ORDER BY type, category`
    )
    .all();
  res.json({ totals, byCategory });
});

router.get('/:id', (req, res) => {
  const row = db.prepare('SELECT * FROM transactions WHERE id = ?').get(req.params.id);
  if (!row) return res.status(404).json({ error: 'Transaction not found.' });
  res.json(row);
});

router.post('/', (req, res) => {
  const { type, category, amount, payment_method, transaction_date } = req.body;
  if (!type || !category || !amount || !payment_method || !transaction_date) {
    return res.status(400).json({ error: 'type, category, amount, payment_method and transaction_date are required.' });
  }
  const numericAmount = Number(amount);
  if (!Number.isFinite(numericAmount) || numericAmount <= 0) {
    return res.status(400).json({ error: 'amount must be a positive number.' });
  }
  const cols = ['transaction_code', ...FIELDS.filter((f) => req.body[f] !== undefined)];
  const values = [
    nextTransactionCode(db),
    ...FIELDS.filter((f) => req.body[f] !== undefined).map((f) => (f === 'amount' ? numericAmount : req.body[f])),
  ];
  try {
    const result = db
      .prepare(`INSERT INTO transactions (${cols.join(', ')}) VALUES (${cols.map(() => '?').join(', ')})`)
      .run(...values);
    res.status(201).json(db.prepare('SELECT * FROM transactions WHERE id = ?').get(result.lastInsertRowid));
  } catch (err) {
    sendDbError(res, err);
  }
});

router.put('/:id', (req, res) => {
  const cols = FIELDS.filter((f) => req.body[f] !== undefined);
  if (!cols.length) return res.status(400).json({ error: 'No fields to update.' });
  if (req.body.amount !== undefined) {
    const numericAmount = Number(req.body.amount);
    if (!Number.isFinite(numericAmount) || numericAmount <= 0) {
      return res.status(400).json({ error: 'amount must be a positive number.' });
    }
    req.body.amount = numericAmount;
  }
  const values = cols.map((f) => req.body[f]);
  try {
    const result = db
      .prepare(`UPDATE transactions SET ${cols.map((f) => `${f} = ?`).join(', ')} WHERE id = ?`)
      .run(...values, req.params.id);
    if (result.changes === 0) return res.status(404).json({ error: 'Transaction not found.' });
    res.json(db.prepare('SELECT * FROM transactions WHERE id = ?').get(req.params.id));
  } catch (err) {
    sendDbError(res, err);
  }
});

router.delete('/:id', (req, res) => {
  const result = db.prepare('DELETE FROM transactions WHERE id = ?').run(req.params.id);
  if (result.changes === 0) return res.status(404).json({ error: 'Transaction not found.' });
  res.status(204).send();
});

module.exports = router;
