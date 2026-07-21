const express = require('express');
const bcrypt = require('bcryptjs');
const db = require('../database/db');
const { sendDbError } = require('../utils/dbError');
const { nextTransactionCode } = require('../utils/transactionCode');
const { verifyTransaction } = require('../utils/paystack');
const { sendDonationReceipt } = require('../utils/mailer');
const { publicAvatarUpload } = require('../middleware/upload');

const router = express.Router();

router.post('/upload-avatar', (req, res) => {
  publicAvatarUpload.single('file')(req, res, (err) => {
    if (err) return res.status(400).json({ error: err.message });
    if (!req.file) return res.status(400).json({ error: 'No file uploaded.' });
    res.status(201).json({ url: `/uploads/${req.file.filename}` });
  });
});

const DONATION_PURPOSES = ['Tithe', 'Offering', 'Donation', 'Special Contribution'];

router.get('/settings', (req, res) => {
  const rows = db.prepare('SELECT setting_key, setting_value FROM settings').all();
  const settings = Object.fromEntries(rows.map((r) => [r.setting_key, r.setting_value]));
  res.json(settings);
});

router.get('/announcements', (req, res) => {
  const rows = db
    .prepare(
      `SELECT id, title, message, publish_date FROM announcements
       WHERE audience = 'Public' AND status = 'Published' AND publish_date <= date('now')
       ORDER BY publish_date DESC LIMIT 20`
    )
    .all();
  res.json(rows);
});

router.get('/events', (req, res) => {
  const rows = db
    .prepare(
      `SELECT id, name, category, event_date, event_time, venue, speaker, description, image
       FROM events WHERE status = 'Published' AND event_date >= date('now')
       ORDER BY event_date ASC`
    )
    .all();
  res.json(rows);
});

router.post('/events/:id/register', (req, res) => {
  const { guest_name, guest_email, guest_phone } = req.body;
  if (!guest_name || !guest_email) {
    return res.status(400).json({ error: 'guest_name and guest_email are required.' });
  }
  const event = db.prepare("SELECT id FROM events WHERE id = ? AND status = 'Published'").get(req.params.id);
  if (!event) return res.status(404).json({ error: 'Event not found.' });
  const result = db
    .prepare(
      `INSERT INTO event_registrations (event_id, guest_name, guest_email, guest_phone)
       VALUES (?, ?, ?, ?)`
    )
    .run(req.params.id, guest_name, guest_email, guest_phone || null);
  res.status(201).json({ id: result.lastInsertRowid });
});

router.get('/sermons', (req, res) => {
  const rows = db.prepare('SELECT * FROM sermons ORDER BY sermon_date DESC LIMIT 50').all();
  res.json(rows);
});

router.get('/gallery/albums', (req, res) => {
  const rows = db.prepare('SELECT * FROM gallery_albums ORDER BY created_at DESC').all();
  res.json(rows);
});

router.get('/gallery/albums/:id/media', (req, res) => {
  const rows = db
    .prepare('SELECT * FROM gallery_media WHERE album_id = ? ORDER BY uploaded_at DESC')
    .all(req.params.id);
  res.json(rows);
});

router.post('/register', (req, res) => {
  const { username, email, password, photo } = req.body;
  if (!username || !email || !password || !photo) {
    return res.status(400).json({ error: 'username, email, password and photo are required.' });
  }
  if (password.length < 8) {
    return res.status(400).json({ error: 'password must be at least 8 characters.' });
  }

  const passwordHash = bcrypt.hashSync(password, 10);
  try {
    db.prepare(
      `INSERT INTO users (member_id, username, email, password_hash, role, status, photo)
       VALUES (NULL, ?, ?, ?, 'member', 'Inactive', ?)`
    ).run(username, email, passwordHash, photo);
    res.status(201).json({ ok: true });
  } catch (err) {
    sendDbError(res, err);
  }
});

router.post('/contact', (req, res) => {
  const { name, email, phone, subject, message } = req.body;
  if (!name || !email || !message) {
    return res.status(400).json({ error: 'name, email and message are required.' });
  }
  const result = db
    .prepare('INSERT INTO contacts (name, email, phone, subject, message) VALUES (?, ?, ?, ?, ?)')
    .run(name, email, phone || null, subject || null, message);
  res.status(201).json({ id: result.lastInsertRowid });
});

router.post('/donations/start', (req, res) => {
  const { donor_name, donor_email, donor_phone, amount, purpose } = req.body;
  if (!donor_name || !donor_email || !amount) {
    return res.status(400).json({ error: 'donor_name, donor_email and amount are required.' });
  }
  const numAmount = Number(amount);
  if (!Number.isFinite(numAmount) || numAmount <= 0) {
    return res.status(400).json({ error: 'amount must be a positive number.' });
  }
  if (!process.env.PAYSTACK_PUBLIC_KEY) {
    return res.status(503).json({ error: 'Online giving is not yet available. Please contact the church office to give directly in the meantime.' });
  }
  const donationPurpose = DONATION_PURPOSES.includes(purpose) ? purpose : 'Donation';
  const reference = `DON-${Date.now()}-${Math.floor(Math.random() * 10000)}`;

  try {
    db.prepare(
      `INSERT INTO donations (reference, donor_name, donor_email, donor_phone, amount, purpose)
       VALUES (?, ?, ?, ?, ?, ?)`
    ).run(reference, donor_name, donor_email, donor_phone || null, numAmount, donationPurpose);

    res.status(201).json({
      reference,
      public_key: process.env.PAYSTACK_PUBLIC_KEY,
      amount: numAmount,
      email: donor_email,
    });
  } catch (err) {
    sendDbError(res, err);
  }
});

router.get('/donations/verify/:reference', async (req, res) => {
  const donation = db.prepare('SELECT * FROM donations WHERE reference = ?').get(req.params.reference);
  if (!donation) return res.status(404).json({ error: 'Donation not found.' });

  if (donation.status !== 'Pending') {
    return res.json({ status: donation.status, amount: donation.amount, purpose: donation.purpose });
  }

  try {
    const result = await verifyTransaction(req.params.reference);
    const status = result.status === 'success' ? 'Success' : 'Failed';

    if (status === 'Success') {
      db.exec('BEGIN');
      try {
        const txnResult = db
          .prepare(
            `INSERT INTO transactions (transaction_code, type, category, amount, payment_method, transaction_date, description)
             VALUES (?, 'Income', ?, ?, 'Card', date('now'), ?)`
          )
          .run(
            nextTransactionCode(db),
            donation.purpose,
            donation.amount,
            `Online donation from ${donation.donor_name} (${donation.donor_email})`
          );
        db.prepare('UPDATE donations SET status = ?, transaction_id = ? WHERE id = ?')
          .run(status, txnResult.lastInsertRowid, donation.id);
        db.exec('COMMIT');
      } catch (err) {
        db.exec('ROLLBACK');
        throw err;
      }

      const churchName = db.prepare("SELECT setting_value FROM settings WHERE setting_key = 'church_name'").get()?.setting_value;
      sendDonationReceipt({
        to: donation.donor_email,
        donorName: donation.donor_name,
        amount: donation.amount,
        purpose: donation.purpose,
        reference: donation.reference,
        churchName,
      }).catch((err) => {
        // A failed/unconfigured receipt email must never fail the donor's payment confirmation.
        console.error('Failed to send donation receipt email:', err.message);
      });
    } else {
      db.prepare('UPDATE donations SET status = ? WHERE id = ?').run(status, donation.id);
    }

    res.json({ status, amount: donation.amount, purpose: donation.purpose });
  } catch (err) {
    if (err.code === 'PAYSTACK_ERROR' || err.code === 'GATEWAY_NOT_CONFIGURED') {
      return res.status(502).json({ error: err.message });
    }
    sendDbError(res, err);
  }
});

module.exports = router;
