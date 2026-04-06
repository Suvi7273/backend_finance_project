const db = require('../config/db');
const { validationResult } = require('express-validator');

// GET /api/records
async function listRecords(req, res) {
  const { type, category, date_from, date_to } = req.query;

  const conditions = ['is_deleted = 0'];
  const values = [];

  if (type) { conditions.push('type = ?'); values.push(type); }
  if (category) { conditions.push('category = ?'); values.push(category); }
  if (date_from) { conditions.push('date >= ?'); values.push(date_from); }
  if (date_to) { conditions.push('date <= ?'); values.push(date_to); }

  const where = conditions.join(' AND ');

  try {
    const [rows] = await db.query(
      `SELECT r.*, u.name AS created_by_name
       FROM financial_records r
       LEFT JOIN users u ON r.created_by = u.id
       WHERE ${where}
       ORDER BY r.date DESC`,
      values
    );

    return res.json({
      data: rows,
    });
  } catch (err) {
    console.error('listRecords error:', err);
    return res.status(500).json({ message: 'Internal server error.' });
  }
}

// GET /api/records/:id
async function getRecord(req, res) {
  const { id } = req.params;
  try {
    const [rows] = await db.query(
      `SELECT r.*, u.name AS created_by_name
       FROM financial_records r
       LEFT JOIN users u ON r.created_by = u.id
       WHERE r.id = ? AND r.is_deleted = 0`,
      [id]
    );
    if (rows.length === 0) {
      return res.status(404).json({ message: 'Record not found.' });
    }
    return res.json(rows[0]);
  } catch (err) {
    console.error('getRecord error:', err);
    return res.status(500).json({ message: 'Internal server error.' });
  }
}

// POST /api/records  (admin only)
async function createRecord(req, res) {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(400).json({ errors: errors.array() });
  }

  const { amount, type, category, date, notes } = req.body;

  try {
    const [result] = await db.query(
      'INSERT INTO financial_records (amount, type, category, date, notes, created_by) VALUES (?, ?, ?, ?, ?, ?)',
      [amount, type, category, date, notes || null, req.user.id]
    );
    return res.status(201).json({
      message: 'Record created successfully.',
      recordId: result.insertId,
    });
  } catch (err) {
    console.error('createRecord error:', err);
    return res.status(500).json({ message: 'Internal server error.' });
  }
}

// PATCH /api/records/:id  (admin only)
async function updateRecord(req, res) {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(400).json({ errors: errors.array() });
  }

  const { id } = req.params;
  const { amount, type, category, date, notes } = req.body;

  const fields = [];
  const values = [];

  if (amount !== undefined) { fields.push('amount = ?'); values.push(amount); }
  if (type !== undefined) { fields.push('type = ?'); values.push(type); }
  if (category !== undefined) { fields.push('category = ?'); values.push(category); }
  if (date !== undefined) { fields.push('date = ?'); values.push(date); }
  if (notes !== undefined) { fields.push('notes = ?'); values.push(notes); }

  if (fields.length === 0) {
    return res.status(400).json({ message: 'No fields provided to update.' });
  }

  values.push(id);

  try {
    const [result] = await db.query(
      `UPDATE financial_records SET ${fields.join(', ')} WHERE id = ? AND is_deleted = 0`,
      values
    );
    if (result.affectedRows === 0) {
      return res.status(404).json({ message: 'Record not found.' });
    }
    return res.json({ message: 'Record updated successfully.' });
  } catch (err) {
    console.error('updateRecord error:', err);
    return res.status(500).json({ message: 'Internal server error.' });
  }
}

// DELETE /api/records/:id  (admin only — soft delete)
async function deleteRecord(req, res) {
  const { id } = req.params;
  try {
    const [result] = await db.query(
      'UPDATE financial_records SET is_deleted = 1 WHERE id = ? AND is_deleted = 0',
      [id]
    );
    if (result.affectedRows === 0) {
      return res.status(404).json({ message: 'Record not found.' });
    }
    return res.json({ message: 'Record deleted successfully.' });
  } catch (err) {
    console.error('deleteRecord error:', err);
    return res.status(500).json({ message: 'Internal server error.' });
  }
}

module.exports = { listRecords, getRecord, createRecord, updateRecord, deleteRecord };
