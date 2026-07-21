const path = require('path');
const fs = require('fs');
const { DatabaseSync } = require('node:sqlite');

const DATA_DIR = process.env.DATA_DIR || __dirname;
const DB_PATH = path.join(DATA_DIR, 'church.sqlite');
const SCHEMA_PATH = path.join(__dirname, 'schema.sql');

fs.mkdirSync(DATA_DIR, { recursive: true });

const db = new DatabaseSync(DB_PATH);
db.exec(fs.readFileSync(SCHEMA_PATH, 'utf8'));

// ---------------------------------------------------------------------
// Ad-hoc migrations: schema.sql only CREATEs tables that don't exist yet,
// so columns added after a table already exists on disk need an explicit,
// idempotent ALTER TABLE here (SQLite has no "ADD COLUMN IF NOT EXISTS").
// ---------------------------------------------------------------------
function addColumnIfMissing(table, column, definition) {
  try {
    db.exec(`ALTER TABLE ${table} ADD COLUMN ${column} ${definition}`);
  } catch (err) {
    if (!/duplicate column name/i.test(err.message)) throw err;
  }
}

addColumnIfMissing('users', 'photo', 'TEXT');
addColumnIfMissing('users', 'approved_at', 'TEXT');
addColumnIfMissing('members', 'transfer_letter', 'TEXT');

// One-time backfill so accounts that existed before `approved_at` was added
// (e.g. the seeded super admin) aren't mistaken for pending self-registrations.
// Gated by a settings sentinel — NOT by `WHERE approved_at IS NULL` alone —
// so it runs exactly once and never re-stamps a genuinely still-pending
// registrant as approved on a later server restart.
const migrated = db
  .prepare("SELECT 1 FROM settings WHERE setting_key = 'migrated_users_approval_columns'")
  .get();
if (!migrated) {
  db.exec("UPDATE users SET approved_at = COALESCE(approved_at, created_at) WHERE status = 'Active' AND approved_at IS NULL");
  db.prepare(
    "INSERT OR IGNORE INTO settings (setting_key, setting_value) VALUES ('migrated_users_approval_columns', datetime('now'))"
  ).run();
}

module.exports = db;
