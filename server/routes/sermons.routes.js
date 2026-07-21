const db = require('../database/db');
const { buildCrudRouter } = require('../utils/crud');

const router = buildCrudRouter(db, {
  table: 'sermons',
  fields: [
    'title', 'preacher', 'sermon_date', 'scripture', 'description',
    'audio_file', 'video_file', 'notes_file', 'created_by',
  ],
  required: ['title', 'preacher', 'sermon_date'],
  searchField: "(title || ' ' || preacher)",
  orderBy: 'sermon_date DESC',
});

module.exports = router;
