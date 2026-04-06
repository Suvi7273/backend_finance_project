const db = require('../config/db');
const { validationResult } = require('express-validator');

// GET /api/users
async function listUsers(req, res) {
  try {
    const [rows] = await db.query(
      'SELECT id, name, email, role, status, created_at FROM users ORDER BY created_at DESC'
    );
    return res.json(rows);
  } catch (err) {
    console.error('listUsers error:', err);
    return res.status(500).json({ message: 'Internal server error.' });
  }
}

// GET /api/users/:id
async function getUser(req, res) {
  const { id } = req.params;
  try {
    const [rows] = await db.query(
      'SELECT id, name, email, role, status, created_at FROM users WHERE id = ?',
      [id]
    );
    if (rows.length === 0) {
      return res.status(404).json({ message: 'User not found.' });
    }
    return res.json(rows[0]);
  } catch (err) {
    console.error('getUser error:', err);
    return res.status(500).json({ message: 'Internal server error.' });
  }
}

// PATCH /api/users/:id
// Allows admin to update role and/or status of any user.
async function updateUser(req, res) {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(400).json({ errors: errors.array() });
  }

  const { id } = req.params;
  const { role, status } = req.body;

  // Prevent admin from accidentally deactivating themselves
  if (parseInt(id) === req.user.id && status === 'inactive') {
    return res.status(400).json({ message: 'You cannot deactivate your own account.' });
  }

  const fields = [];
  const values = [];

  if (role)   { fields.push('role = ?');   values.push(role); }
  if (status) { fields.push('status = ?'); values.push(status); }

  if (fields.length === 0) {
    return res.status(400).json({ message: 'Nothing to update. Provide role or status.' });
  }

  values.push(id);

  try {
    const [result] = await db.query(
      `UPDATE users SET ${fields.join(', ')} WHERE id = ?`,
      values
    );
    if (result.affectedRows === 0) {
      return res.status(404).json({ message: 'User not found.' });
    }
    return res.json({ message: 'User updated successfully.' });
  } catch (err) {
    console.error('updateUser error:', err);
    return res.status(500).json({ message: 'Internal server error.' });
  }
}

// DELETE /api/users/:id  — sets status to inactive (soft delete)
async function deleteUser(req, res) {
  const { id } = req.params;

  if (parseInt(id) === req.user.id) {
    return res.status(400).json({ message: 'You cannot delete your own account.' });
  }

  try {
    const [result] = await db.query(
      "UPDATE users SET status = 'inactive' WHERE id = ?",
      [id]
    );
    if (result.affectedRows === 0) {
      return res.status(404).json({ message: 'User not found.' });
    }
    return res.json({ message: 'User deactivated successfully.' });
  } catch (err) {
    console.error('deleteUser error:', err);
    return res.status(500).json({ message: 'Internal server error.' });
  }
}

module.exports = { listUsers, getUser, updateUser, deleteUser };
