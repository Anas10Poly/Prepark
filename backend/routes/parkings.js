const express = require('express');
const router = express.Router();
const pool = require('../db/database');

// GET /api/parkings
router.get('/', async (req, res) => {
  try {
    const result = await pool.query(
      'SELECT * FROM parkings ORDER BY id ASC'
    );
    res.json({ success: true, parkings: result.rows });
  } catch (err) {
    console.error(err);
    res.status(500).json({ success: false, message: 'Server error' });
  }
});

// GET /api/parkings/:id
router.get('/:id', async (req, res) => {
  try {
    const result = await pool.query(
      'SELECT * FROM parkings WHERE id = $1', [req.params.id]
    );
    if (result.rowCount === 0) {
      return res.status(404).json({ success: false, message: 'Parking not found' });
    }
    res.json({ success: true, parking: result.rows[0] });
  } catch (err) {
    console.error(err);
    res.status(500).json({ success: false, message: 'Server error' });
  }
});

module.exports = router;
