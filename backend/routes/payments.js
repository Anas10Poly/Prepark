const express = require('express');
const router = express.Router();
const pool = require('../db/database');

// POST /api/payments — process payment
router.post('/', async (req, res) => {
  const { booking_id, method = 'cash' } = req.body;

  if (!booking_id) {
    return res.status(400).json({ success: false, message: 'booking_id is required' });
  }

  const client = await pool.connect();
  try {
    await client.query('BEGIN');

    const bookingRes = await client.query(
      `SELECT b.*, p.price_per_hour FROM bookings b
       JOIN parkings p ON b.parking_id = p.id
       WHERE b.id = $1 FOR UPDATE`,
      [booking_id]
    );
    if (bookingRes.rowCount === 0) {
      await client.query('ROLLBACK');
      return res.status(404).json({ success: false, message: 'Booking not found' });
    }
    const booking = bookingRes.rows[0];

    if (booking.status !== 'pending_payment') {
      await client.query('ROLLBACK');
      return res.status(400).json({
        success: false,
        message: `Payment not applicable. Booking status is "${booking.status}"`
      });
    }

    const amount = parseFloat(booking.total_amount) || 0;

    // Create payment record
    await client.query(
      `INSERT INTO payments (booking_id, amount, status, method, paid_at)
       VALUES ($1, $2, 'paid', $3, NOW())`,
      [booking_id, amount, method]
    );

    // Mark booking as completed
    await client.query(
      `UPDATE bookings SET status = 'completed' WHERE id = $1`,
      [booking_id]
    );

    // Free up the parking spot
    await client.query(
      `UPDATE parkings SET available_spots = available_spots + 1 WHERE id = $1`,
      [booking.parking_id]
    );

    await client.query('COMMIT');

    // Emit real-time spot update
    const io = req.app.get('io');
    if (io) {
      const updatedParking = await pool.query('SELECT * FROM parkings WHERE id = $1', [booking.parking_id]);
      io.emit('parking_updated', updatedParking.rows[0]);
    }

    res.json({
      success: true,
      message: 'Payment processed successfully. You may exit the parking.',
      amount,
      booking_id
    });
  } catch (err) {
    await client.query('ROLLBACK');
    console.error(err);
    res.status(500).json({ success: false, message: 'Server error' });
  } finally {
    client.release();
  }
});

// GET /api/payments/booking/:bookingId
router.get('/booking/:bookingId', async (req, res) => {
  try {
    const result = await pool.query(
      'SELECT * FROM payments WHERE booking_id = $1 ORDER BY created_at DESC LIMIT 1',
      [req.params.bookingId]
    );
    res.json({ success: true, payment: result.rows[0] || null });
  } catch (err) {
    console.error(err);
    res.status(500).json({ success: false, message: 'Server error' });
  }
});

module.exports = router;
