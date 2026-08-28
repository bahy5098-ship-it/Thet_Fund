const bcrypt = require('bcryptjs');
const pool = require('../config/db');

async function listUsers(req, res) {
  try {
    const [rows] = await pool.query(
      'SELECT id, name, email, role, status, last_login, created_at FROM users ORDER BY created_at DESC'
    );
    res.json(rows);
  } catch (err) {
    console.error('Could not load users:', err);
    res.status(500).json({ message: 'Could not load users.' });
  }
}

async function createUser(req, res) {
  try {
    const { name, email, password, role } = req.body;
    if (!name || !email || !password || !role) {
      return res.status(400).json({ message: 'Name, email, password, and role are required.' });
    }
    const hash = await bcrypt.hash(password, 10);
    const [result] = await pool.execute(
      `INSERT INTO users (name, email, password, role, status) VALUES (?,?,?,?,'active')`,
      [name, email, hash, role]
    );
    res.status(201).json({ id: result.insertId, message: 'User created.' });
  } catch (err) {
    console.error('Could not create user:', err);
    res.status(500).json({ message: 'Could not create user.' });
  }
}

async function updateUser(req, res) {
  try {
    const { name, role, status } = req.body;
    await pool.execute('UPDATE users SET name=?, role=?, status=? WHERE id=?', [name, role, status, req.params.id]);
    res.json({ message: 'User updated.' });
  } catch (err) {
    console.error('Could not update user:', err);
    res.status(500).json({ message: 'Could not update user.' });
  }
}

module.exports = { listUsers, createUser, updateUser };
