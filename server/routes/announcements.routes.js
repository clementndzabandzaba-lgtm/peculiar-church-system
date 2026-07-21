const db = require('../database/db');
const { buildCrudRouter } = require('../utils/crud');

const router = buildCrudRouter(db, {
  table: 'announcements',
  fields: ['title', 'message', 'audience', 'ministry_id', 'publish_date', 'status', 'created_by'],
  required: ['title', 'message', 'publish_date'],
  searchField: 'title',
  orderBy: 'publish_date DESC',
});

module.exports = router;
