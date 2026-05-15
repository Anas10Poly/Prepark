const express = require('express');
const router = express.Router();
const pool = require('../db/database');

// POST /api/esp32/entry — ESP32 scans entry QR
// Body: { qr_data: '{"id":"...","token":"...","type":"entry"}' }
router.post('/entry', async (req, res) => {
  const { qr_data } = req.body;

  let parsed;
  try {
    parsed = typeof qr_data === 'string' ? JSON.parse(qr_data) : qr_data;
  } catch {
    return res.status(400).json({ action: 'deny', message: 'Invalid QR data' });
  }

  const { id, token, type } = parsed;

  if (type !== 'entry') {
    return res.status(400).json({ action: 'deny', message: 'Invalid QR type' });
  }

  const client = await pool.connect();
  try {
    await client.query('BEGIN');

    const result = await client.query(
      'SELECT * FROM bookings WHERE id = $1 FOR UPDATE', [id]
    );
    if (result.rowCount === 0) {
      await client.query('ROLLBACK');
      return res.json({ action: 'deny', message: 'Booking not found' });
    }
    const booking = result.rows[0];

    if (booking.entry_token !== token) {
      await client.query('ROLLBACK');
      return res.json({ action: 'deny', message: 'Invalid token' });
    }

    if (booking.status !== 'reserved') {
      await client.query('ROLLBACK');
      return res.json({
        action: 'deny',
        message: `Access denied. Status: ${booking.status}`
      });
    }

    // Update booking to active
    await client.query(
      `UPDATE bookings SET status = 'active', entry_time = NOW() WHERE id = $1`,
      [id]
    );

    await client.query('COMMIT');

    // Emit to frontend
    const io = req.app.get('io');
    if (io) io.emit('entry_scan', { booking_id: id, status: 'active' });

    res.json({
      action: 'open',
      message: `Welcome ${booking.full_name}! Barrier opening.`,
      booking_id: id,
      full_name: booking.full_name,
      matricule: booking.matricule
    });
  } catch (err) {
    await client.query('ROLLBACK');
    console.error(err);
    res.status(500).json({ action: 'deny', message: 'Server error' });
  } finally {
    client.release();
  }
});

// POST /api/esp32/exit — ESP32 scans exit QR
router.post('/exit', async (req, res) => {
  const { qr_data } = req.body;

  let parsed;
  try {
    parsed = typeof qr_data === 'string' ? JSON.parse(qr_data) : qr_data;
  } catch {
    return res.status(400).json({ action: 'deny', message: 'Invalid QR data' });
  }

  const { id, token, type } = parsed;

  if (type !== 'exit') {
    return res.status(400).json({ action: 'deny', message: 'Wrong QR type. Use exit QR.' });
  }

  const client = await pool.connect();
  try {
    await client.query('BEGIN');

    const result = await client.query(
      `SELECT b.*, p.price_per_hour FROM bookings b
       JOIN parkings p ON b.parking_id = p.id
       WHERE b.id = $1 FOR UPDATE`,
      [id]
    );
    if (result.rowCount === 0) {
      await client.query('ROLLBACK');
      return res.json({ action: 'deny', message: 'Booking not found' });
    }
    const booking = result.rows[0];

    if (booking.exit_token !== token) {
      await client.query('ROLLBACK');
      return res.json({ action: 'deny', message: 'Invalid exit token' });
    }

    if (booking.status !== 'active') {
      await client.query('ROLLBACK');
      return res.json({ action: 'deny', message: `Booking status: ${booking.status}` });
    }

    // Calculate duration and amount
    const entryTime = booking.entry_time || booking.start_datetime;
    const now = new Date();
    const diffMs = now - new Date(entryTime);
    const diffHours = diffMs / (1000 * 60 * 60);
    const billableHours = Math.max(1, Math.ceil(diffHours));
    const totalAmount = (billableHours * parseFloat(booking.price_per_hour)).toFixed(2);

    await client.query(
      `UPDATE bookings
       SET status = 'pending_payment', exit_time = NOW(),
           duration_hours = $1, total_amount = $2
       WHERE id = $3`,
      [billableHours, totalAmount, id]
    );

    await client.query('COMMIT');

    const io = req.app.get('io');
    if (io) {
      io.emit('exit_scan', {
        booking_id: id,
        total_amount: totalAmount,
        duration_hours: billableHours
      });
    }

    res.json({
      action: 'payment_required',
      message: 'Please complete payment to exit.',
      booking_id: id,
      full_name: booking.full_name,
      duration_hours: billableHours,
      total_amount: totalAmount,
      price_per_hour: booking.price_per_hour
    });
  } catch (err) {
    await client.query('ROLLBACK');
    console.error(err);
    res.status(500).json({ action: 'deny', message: 'Server error' });
  } finally {
    client.release();
  }
});

// POST /api/esp32/confirm-exit — called after payment, open exit barrier
router.post('/confirm-exit', async (req, res) => {
  const { booking_id } = req.body;

  try {
    const result = await pool.query(
      'SELECT status FROM bookings WHERE id = $1', [booking_id]
    );
    if (result.rowCount === 0) {
      return res.json({ action: 'deny', message: 'Booking not found' });
    }

    if (result.rows[0].status === 'completed') {
      const io = req.app.get('io');
      if (io) io.emit('exit_confirmed', { booking_id });
      return res.json({ action: 'open', message: 'Payment confirmed. Barrier opening.' });
    }

    res.json({ action: 'deny', message: 'Payment not yet confirmed.' });
  } catch (err) {
    console.error(err);
    res.status(500).json({ action: 'deny', message: 'Server error' });
  }
});

module.exports = router;
