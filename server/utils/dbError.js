/**
 * Turns a raw SQLite exception into a client-safe message. Constraint
 * failures come back from better-sqlite3/node:sqlite as strings like
 * "UNIQUE constraint failed: members.email" or "CHECK constraint failed:
 * transactions.category" — useful to log, but they leak internal table/
 * column names if sent straight to the client.
 */
function dbErrorMessage(err) {
  const msg = err.message || '';
  if (msg.includes('UNIQUE constraint failed')) return 'A record with that value already exists.';
  if (msg.includes('CHECK constraint failed')) return 'Invalid value provided for one of the fields.';
  if (msg.includes('FOREIGN KEY constraint failed')) return 'Referenced record does not exist.';
  if (msg.includes('NOT NULL constraint failed')) return 'A required field is missing.';
  return 'The request could not be processed.';
}

function sendDbError(res, err) {
  console.error(err);
  res.status(400).json({ error: dbErrorMessage(err) });
}

module.exports = { dbErrorMessage, sendDbError };
