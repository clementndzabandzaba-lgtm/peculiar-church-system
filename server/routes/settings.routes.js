const express = require('express');
const db = require('../database/db');

const router = express.Router();

const ALLOWED_KEYS = ['church_name', 'church_address', 'church_phone', 'church_email', 'service_times'];

router.get('/', (req, res) => {
  const rows = db.prepare('SELECT setting_key, setting_value FROM settings').all();
  res.json(Object.fromEntries(rows.map((r) => [r.setting_key, r.setting_value])));
});

router.put('/', (req, res) => {
  const upsert = db.prepare(
    `INSERT INTO settings (setting_key, setting_value) VALUES (?, ?)
     ON CONFLICT(setting_key) DO UPDATE SET setting_value = excluded.setting_value`
  );
  for (const key of ALLOWED_KEYS) {
    if (req.body[key] !== undefined) upsert.run(key, req.body[key]);
  }
  const rows = db.prepare('SELECT setting_key, setting_value FROM settings').all();
  res.json(Object.fromEntries(rows.map((r) => [r.setting_key, r.setting_value])));
});

module.exports = router;
