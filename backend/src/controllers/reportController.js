const pool = require('../config/db');

async function internshipReport(req, res) {
  try {
    const [rows] = await pool.query(
      `SELECT i.id, i.full_name, i.email, inst.name AS institution, i.programme, i.status, i.start_date, i.end_date
       FROM interns i LEFT JOIN institutions inst ON inst.id = i.institution_id ORDER BY i.full_name`
    );
    res.json(rows);
  } catch (err) {
    console.error('Could not build internship report:', err);
    res.status(500).json({ message: 'Could not build internship report.' });
  }
}

async function institutionReport(req, res) {
  try {
    const [rows] = await pool.query(
      `SELECT inst.name, inst.type, COUNT(i.id) AS total_interns,
       SUM(CASE WHEN i.status = 'Placed' OR i.status = 'Active' THEN 1 ELSE 0 END) AS placed_or_active,
       SUM(CASE WHEN i.status = 'Completed' THEN 1 ELSE 0 END) AS completed
       FROM institutions inst LEFT JOIN interns i ON i.institution_id = inst.id
       GROUP BY inst.id ORDER BY inst.name`
    );
    res.json(rows);
  } catch (err) {
    console.error('Could not build institution report:', err);
    res.status(500).json({ message: 'Could not build institution report.' });
  }
}

async function skillsReport(req, res) {
  try {
    const [rows] = await pool.query(
      `SELECT s.name, s.category, COUNT(isk.id) AS intern_count
       FROM skills s LEFT JOIN intern_skills isk ON isk.skill_id = s.id
       GROUP BY s.id ORDER BY intern_count DESC`
    );
    res.json(rows);
  } catch (err) {
    console.error('Could not build skills report:', err);
    res.status(500).json({ message: 'Could not build skills report.' });
  }
}

async function placementReport(req, res) {
  try {
    const [rows] = await pool.query(
      `SELECT p.id, i.full_name AS intern, o.title AS opportunity, o.organisation, p.supervisor, p.status, p.start_date, p.end_date
       FROM placements p JOIN interns i ON i.id = p.intern_id JOIN opportunities o ON o.id = p.opportunity_id
       ORDER BY p.created_at DESC`
    );
    res.json(rows);
  } catch (err) {
    console.error('Could not build placement report:', err);
    res.status(500).json({ message: 'Could not build placement report.' });
  }
}

module.exports = { internshipReport, institutionReport, skillsReport, placementReport };
