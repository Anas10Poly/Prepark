const express = require('express');
const router = express.Router();
const pool = require('../db/database');
const QRCode = require('qrcode');
const { v4: uuidv4 } = require('uuid');
const crypto = require('crypto');

function generateToken() {
  return crypto.randomBytes(32).toString('hex');
}

async function generateQRBase64(data) {
  const json = JSON.stringify(data);
  return await QRCode.toDataURL(json, {
    errorCorrectionLevel: 'H',
    margin: 2,
    width: 300,
    color: { dark: '#1e3a5f', light: '#ffffff' }
  });
}

// POST /api/bookings — create booking + generate entry QR
router.post('/', async (req, res) => {
  const { full_name, matricule, phone, parking_id, start_datetime } = req.body;

  if (!full_name || !matricule || !phone || !parking_id || !start_datetime) {
    return res.status(400).json({ success: false, message: 'All fields are required' });
  }

  const client = await pool.connect();
  try {
    await client.query('BEGIN');

    // Check parking availability
    const parkingRes = await client.query(
      'SELECT * FROM parkings WHERE id = $1 FOR UPDATE', [parking_id]
    );
    if (parkingRes.rowCount === 0) {
      await client.query('ROLLBACK');
      return res.status(404).json({ success: false, message: 'Parking not found' });
    }
    const parking = parkingRes.rows[0];
    if (parking.available_spots <= 0) {
      await client.query('ROLLBACK');
      return res.status(409).json({ success: false, message: 'No available spots' });
    }

    const entry_token = generateToken();
    const bookingId = uuidv4();

    await client.query(
      `INSERT INTO bookings (id, full_name, matricule, phone, parking_id, start_datetime, entry_token)
       VALUES ($1, $2, $3, $4, $5, $6, $7)`,
      [bookingId, full_name.trim(), matricule.trim().toUpperCase(), phone.trim(), parking_id, start_datetime, entry_token]
    );

    // Decrease available spots
    await client.query(
      'UPDATE parkings SET available_spots = available_spots - 1 WHERE id = $1',
      [parking_id]
    );

    await client.query('COMMIT');

    // Generate QR code
    const qrData = { id: bookingId, token: entry_token, type: 'entry' };
    const qrBase64 = await generateQRBase64(qrData);

    // Get io instance to emit real-time update
    const io = req.app.get('io');
    if (io) {
      const updatedParking = await pool.query('SELECT * FROM parkings WHERE id = $1', [parking_id]);
      io.emit('parking_updated', updatedParking.rows[0]);
    }

    res.status(201).json({
      success: true,
      booking: {
        id: bookingId,
        full_name,
        matricule: matricule.trim().toUpperCase(),
        phone,
        parking_name: parking.name,
        parking_name_fr: parking.name_fr,
        start_datetime,
        status: 'reserved'
      },
      entry_qr: qrBase64,
      message: 'Booking confirmed! Show this QR code at the parking entrance.'
    });
  } catch (err) {
    await client.query('ROLLBACK');
    console.error(err);
    res.status(500).json({ success: false, message: 'Server error' });
  } finally {
    client.release();
  }
});

// GET /api/bookings/phone/:phone — find bookings by phone
router.get('/phone/:phone', async (req, res) => {
  try {
    const result = await pool.query(
      `SELECT b.*, p.name as parking_name, p.name_fr as parking_name_fr, p.price_per_hour
       FROM bookings b
       JOIN parkings p ON b.parking_id = p.id
       WHERE b.phone = $1
       ORDER BY b.created_at DESC
       LIMIT 10`,
      [req.params.phone]
    );
    res.json({ success: true, bookings: result.rows });
  } catch (err) {
    console.error(err);
    res.status(500).json({ success: false, message: 'Server error' });
  }
});

// GET /api/bookings/:id — get booking by ID
router.get('/:id', async (req, res) => {
  try {
    const result = await pool.query(
      `SELECT b.*, p.name as parking_name, p.name_fr as parking_name_fr, p.price_per_hour
       FROM bookings b
       JOIN parkings p ON b.parking_id = p.id
       WHERE b.id = $1`,
      [req.params.id]
    );
    if (result.rowCount === 0) {
      return res.status(404).json({ success: false, message: 'Booking not found' });
    }
    res.json({ success: true, booking: result.rows[0] });
  } catch (err) {
    console.error(err);
    res.status(500).json({ success: false, message: 'Server error' });
  }
});

// GET /api/bookings/:id/exit-qr — generate exit QR (only if active)
router.get('/:id/exit-qr', async (req, res) => {
  const client = await pool.connect();
  try {
    await client.query('BEGIN');

    const result = await client.query(
      'SELECT * FROM bookings WHERE id = $1 FOR UPDATE', [req.params.id]
    );
    if (result.rowCount === 0) {
      await client.query('ROLLBACK');
      return res.status(404).json({ success: false, message: 'Booking not found' });
    }
    const booking = result.rows[0];

    if (booking.status !== 'active') {
      await client.query('ROLLBACK');
      return res.status(400).json({
        success: false,
        message: `Cannot generate exit QR. Booking status is "${booking.status}"`
      });
    }

    let exit_token = booking.exit_token;
    if (!exit_token) {
      exit_token = generateToken();
      await client.query(
        'UPDATE bookings SET exit_token = $1 WHERE id = $2',
        [exit_token, booking.id]
      );
    }

    await client.query('COMMIT');

    const qrData = { id: booking.id, token: exit_token, type: 'exit' };
    const qrBase64 = await generateQRBase64(qrData);

    res.json({ success: true, exit_qr: qrBase64 });
  } catch (err) {
    await client.query('ROLLBACK');
    console.error(err);
    res.status(500).json({ success: false, message: 'Server error' });
  } finally {
    client.release();
  }
});

module.exports = router;
