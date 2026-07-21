const express = require('express');
const db = require('../database/db');
const { buildCrudRouter } = require('../utils/crud');

const router = express.Router();

router.use(
  '/albums',
  buildCrudRouter(db, {
    table: 'gallery_albums',
    fields: ['name', 'description', 'cover_image'],
    required: ['name'],
    searchField: 'name',
    orderBy: 'created_at DESC',
  })
);

router.get('/albums/:id/media', (req, res) => {
  const rows = db
    .prepare('SELECT * FROM gallery_media WHERE album_id = ? ORDER BY uploaded_at DESC')
    .all(req.params.id);
  res.json(rows);
});

router.use(
  '/media',
  buildCrudRouter(db, {
    table: 'gallery_media',
    fields: ['album_id', 'file_path', 'media_type', 'caption'],
    required: ['album_id', 'file_path'],
    orderBy: 'uploaded_at DESC',
  })
);

module.exports = router;
