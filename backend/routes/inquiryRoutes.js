const express = require('express');
const router = express.Router();
const { pool } = require('../config/pg');

// POST /api/inquiries - Submit new inquiry
router.post('/', async (req, res) => {
  try {
    const { name, email, phone, subject, message } = req.body;

    if (!name || !email || !message) {
      return res.status(400).json({ message: 'Name, email, and message are required' });
    }

    const result = await pool.query(
      `INSERT INTO inquiries (name, email, phone, subject, message)
       VALUES ($1, $2, $3, $4, $5)
       RETURNING *`,
      [name, email, phone || '', subject || '', message]
    );

    const inquiry = result.rows[0];
    res.status(201).json({
      _id: inquiry.id,
      name: inquiry.name,
      email: inquiry.email,
      phone: inquiry.phone,
      subject: inquiry.subject,
      message: inquiry.message,
      status: inquiry.status,
      createdAt: inquiry.created_at,
      updatedAt: inquiry.updated_at,
    });
  } catch (err) {
    console.error('Inquiry create error:', err);
    res.status(400).json({ message: err.message });
  }
});

// GET /api/inquiries - Get all inquiries (admin)
router.get('/', async (req, res) => {
  try {
    const result = await pool.query('SELECT * FROM inquiries ORDER BY created_at DESC');
    const inquiries = result.rows.map((row) => ({
      _id: row.id,
      name: row.name,
      email: row.email,
      phone: row.phone,
      subject: row.subject,
      message: row.message,
      status: row.status,
      createdAt: row.created_at,
      updatedAt: row.updated_at,
    }));
    res.json(inquiries);
  } catch (err) {
    console.error('Inquiry list error:', err);
    res.status(500).json({ message: err.message });
  }
});

// PUT /api/inquiries/:id - Update inquiry status
router.put('/:id', async (req, res) => {
  try {
    const { status } = req.body;
    const result = await pool.query(
      `UPDATE inquiries SET status = $1, updated_at = NOW() WHERE id = $2 RETURNING *`,
      [status, req.params.id]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({ message: 'Inquiry not found' });
    }

    const inquiry = result.rows[0];
    res.json({
      _id: inquiry.id,
      name: inquiry.name,
      email: inquiry.email,
      phone: inquiry.phone,
      subject: inquiry.subject,
      message: inquiry.message,
      status: inquiry.status,
      createdAt: inquiry.created_at,
      updatedAt: inquiry.updated_at,
    });
  } catch (err) {
    console.error('Inquiry update error:', err);
    res.status(400).json({ message: err.message });
  }
});

module.exports = router;
