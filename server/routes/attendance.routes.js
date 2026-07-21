const db = require('../database/db');
const { buildCrudRouter } = require('../utils/crud');

const router = buildCrudRouter(db, {
  table: 'attendance',
  fields: ['member_id', 'event_id', 'attendance_date', 'status', 'recorded_by'],
  required: ['member_id', 'event_id', 'attendance_date'],
  orderBy: 'attendance_date DESC',
});

module.exports = router;
