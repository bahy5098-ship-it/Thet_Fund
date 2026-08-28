const pool = require('../config/db');

async function listInstitutions(req, res) {
  try {
    const [rows] = await pool.query(
      `SELECT inst.*, COUNT(i.id) AS intern_count
       FROM institutions inst LEFT JOIN interns i ON i.institution_id = inst.id
       GROUP BY inst.id ORDER BY inst.name ASC`
    );
    res.json(rows);
  } catch (err) {
    res.status(500).json({ message: 'Could not load institutions.', error: err.message });
  }
}

async function getInstitution(req, res) {
  try {
    const [rows] = await pool.execute('SELECT * FROM institutions WHERE id = ?', [req.params.id]);
    if (!rows[0]) return res.status(404).json({ message: 'Institution not found.' });
    res.json(rows[0]);
  } catch (err) {
    res.status(500).json({ message: 'Could not load institution.', error: err.message });
  }
}

async function createInstitution(req, res) {
  try {
    const { name, type, location, contact_person, email, phone } = req.body;
    if (!name || !type) return res.status(400).json({ message: 'Name and type are required.' });
    const [result] = await pool.execute(
      `INSERT INTO institutions (name, type, location, contact_person, email, phone, status)
       VALUES (?,?,?,?,?,?,'active')`,
      [name, type, location || null, contact_person || null, email || null, phone || null]
    );
    res.status(201).json({ id: result.insertId, message: 'Institution created.' });
  } catch (err) {
    res.status(500).json({ message: 'Could not create institution.', error: err.message });
  }
}

async function updateInstitution(req, res) {
  try {
    const { name, type, location, contact_person, email, phone, status } = req.body;
    await pool.execute(
      `UPDATE institutions SET name=?, type=?, location=?, contact_person=?, email=?, phone=?, status=? WHERE id=?`,
      [name, type, location || null, contact_person || null, email || null, phone || null, status || 'active', req.params.id]
    );
    res.json({ message: 'Institution updated.' });
  } catch (err) {
    res.status(500).json({ message: 'Could not update institution.', error: err.message });
  }
}

module.exports = { listInstitutions, getInstitution, createInstitution, updateInstitution };
