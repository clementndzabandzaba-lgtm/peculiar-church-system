const jwt = require('jsonwebtoken');
const db = require('../database/db');

const JWT_SECRET = process.env.JWT_SECRET;

if (!JWT_SECRET) {
  throw new Error('JWT_SECRET environment variable is not set. Refusing to start with an undefined signing secret.');
}

function signToken(user) {
  return jwt.sign(
    { id: user.id, username: user.username, role: user.role, member_id: user.member_id },
    JWT_SECRET,
    { expiresIn: '8h' }
  );
}

function authenticate(req, res, next) {
  const header = req.headers.authorization || '';
  const token = header.startsWith('Bearer ') ? header.slice(7) : null;

  if (!token) {
    return res.status(401).json({ error: 'Authentication required.' });
  }

  let payload;
  try {
    payload = jwt.verify(token, JWT_SECRET);
  } catch {
    return res.status(401).json({ error: 'Invalid or expired token.' });
  }

  // Re-check current account state on every request so a deactivated,
  // deleted, or role-changed account can't keep acting on a still-valid
  // token for the rest of its 8h lifetime.
  const user = db.prepare('SELECT id, username, role, member_id, status FROM users WHERE id = ?').get(payload.id);
  if (!user || user.status !== 'Active') {
    return res.status(401).json({ error: 'This account is no longer active.' });
  }

  req.user = { id: user.id, username: user.username, role: user.role, member_id: user.member_id };
  next();
}

function authorize(...roles) {
  return (req, res, next) => {
    if (!req.user || !roles.includes(req.user.role)) {
      return res.status(403).json({ error: 'You do not have permission to perform this action.' });
    }
    next();
  };
}

const STAFF_ROLES = ['super_admin', 'pastor', 'secretary', 'treasurer', 'ministry_leader'];

module.exports = { signToken, authenticate, authorize, STAFF_ROLES };
