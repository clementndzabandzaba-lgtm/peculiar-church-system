/**
 * One-time seed: creates the first super admin account.
 * Run with: npm run seed
 */
const bcrypt = require('bcryptjs');
const db = require('./db');

const username = 'admin';
const email = 'admin@peculiarchurch.org';
const password = 'ChangeMe123!'; // change this immediately after first login

const passwordHash = bcrypt.hashSync(password, 10);

const existing = db.prepare('SELECT id FROM users WHERE username = ?').get(username);

if (existing) {
  db.prepare('UPDATE users SET password_hash = ? WHERE id = ?').run(passwordHash, existing.id);
  console.log('Super admin already existed — password reset.');
} else {
  db.prepare(
    `INSERT INTO users (member_id, username, email, password_hash, role, status)
     VALUES (NULL, ?, ?, ?, 'super_admin', 'Active')`
  ).run(username, email, passwordHash);
  console.log('Super admin created.');
}

console.log(`username: ${username}`);
console.log(`password: ${password}`);
console.log('Log in and change the password immediately.');
