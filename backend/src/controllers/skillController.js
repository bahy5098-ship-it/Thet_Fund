const pool = require('../config/db');

async function listSkills(req, res) {
  try {
    const [rows] = await pool.query('SELECT * FROM skills ORDER BY category, name');
    res.json(rows);
  } catch (err) {
    console.error('Could not load skills:', err);
    res.status(500).json({ message: 'Could not load skills.' });
  }
}

async function createSkill(req, res) {
  try {
    const { name, category } = req.body;
    if (!name || !category) return res.status(400).json({ message: 'Name and category are required.' });
    const [result] = await pool.execute('INSERT INTO skills (name, category) VALUES (?,?)', [name, category]);
    res.status(201).json({ id: result.insertId, message: 'Skill created.' });
  } catch (err) {
    console.error('Could not create skill:', err);
    res.status(500).json({ message: 'Could not create skill.' });
  }
}

module.exports = { listSkills, createSkill };
