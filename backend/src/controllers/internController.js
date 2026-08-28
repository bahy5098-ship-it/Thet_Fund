const pool = require('../config/db');

async function attachSkills(interns) {
  if (interns.length === 0) return interns;
  const ids = interns.map((i) => i.id);
  const [skillRows] = await pool.query(
    `SELECT isk.intern_id, s.id, s.name, s.category
     FROM intern_skills isk JOIN skills s ON s.id = isk.skill_id
     WHERE isk.intern_id IN (?)`,
    [ids]
  );
  const byIntern = {};
  skillRows.forEach((r) => {
    if (!byIntern[r.intern_id]) byIntern[r.intern_id] = [];
    byIntern[r.intern_id].push({ id: r.id, name: r.name, category: r.category });
  });
  return interns.map((i) => ({ ...i, skills: byIntern[i.id] || [] }));
}

async function listInterns(req, res) {
  try {
    const { search = '', status = '', institution_id = '' } = req.query;
    let sql = `SELECT i.*, inst.name AS institution_name
               FROM interns i LEFT JOIN institutions inst ON inst.id = i.institution_id
               WHERE 1=1`;
    const params = [];
    if (search) {
      sql += ' AND (i.full_name LIKE ? OR i.email LIKE ?)';
      params.push(`%${search}%`, `%${search}%`);
    }
    if (status) {
      sql += ' AND i.status = ?';
      params.push(status);
    }
    if (institution_id) {
      sql += ' AND i.institution_id = ?';
      params.push(institution_id);
    }
    sql += ' ORDER BY i.created_at DESC';
    const [rows] = await pool.query(sql, params);
    const withSkills = await attachSkills(rows);
    res.json(withSkills);
  } catch (err) {
    console.error('Could not load interns:', err);
    res.status(500).json({ message: 'Could not load interns.' });
  }
}

async function getIntern(req, res) {
  try {
    const [rows] = await pool.execute(
      `SELECT i.*, inst.name AS institution_name
       FROM interns i LEFT JOIN institutions inst ON inst.id = i.institution_id
       WHERE i.id = ?`,
      [req.params.id]
    );
    if (!rows[0]) return res.status(404).json({ message: 'Intern not found.' });
    const [withSkills] = [(await attachSkills(rows))[0]];

    const [placements] = await pool.query(
      `SELECT p.*, o.title AS opportunity_title, o.organisation
       FROM placements p JOIN opportunities o ON o.id = p.opportunity_id
       WHERE p.intern_id = ? ORDER BY p.created_at DESC`,
      [req.params.id]
    );

    res.json({ ...withSkills, placements });
  } catch (err) {
    console.error('Could not load intern:', err);
    res.status(500).json({ message: 'Could not load intern.' });
  }
}

async function createIntern(req, res) {
  try {
    const { full_name, email, phone, institution_id, programme, academic_level, gender, status, start_date, end_date, skill_ids } = req.body;
    if (!full_name || !email) {
      return res.status(400).json({ message: 'Full name and email are required.' });
    }
    const [result] = await pool.execute(
      `INSERT INTO interns (full_name, email, phone, institution_id, programme, academic_level, gender, status, start_date, end_date)
       VALUES (?,?,?,?,?,?,?,?,?,?)`,
      [full_name, email, phone || null, institution_id || null, programme || null, academic_level || null,
        gender || 'Other', status || 'Registered', start_date || null, end_date || null]
    );
    const internId = result.insertId;
    if (Array.isArray(skill_ids)) {
      for (const skillId of skill_ids) {
        await pool.execute('INSERT IGNORE INTO intern_skills (intern_id, skill_id) VALUES (?,?)', [internId, skillId]);
      }
    }
    res.status(201).json({ id: internId, message: 'Intern created.' });
  } catch (err) {
    console.error('Could not create intern:', err);
    res.status(500).json({ message: 'Could not create intern.' });
  }
}

async function updateIntern(req, res) {
  try {
    const { full_name, email, phone, institution_id, programme, academic_level, gender, status, start_date, end_date, placement_organisation, skill_ids } = req.body;
    await pool.execute(
      `UPDATE interns SET full_name=?, email=?, phone=?, institution_id=?, programme=?, academic_level=?,
       gender=?, status=?, start_date=?, end_date=?, placement_organisation=? WHERE id=?`,
      [full_name, email, phone || null, institution_id || null, programme || null, academic_level || null,
        gender || 'Other', status || 'Registered', start_date || null, end_date || null, placement_organisation || null, req.params.id]
    );
    if (Array.isArray(skill_ids)) {
      await pool.execute('DELETE FROM intern_skills WHERE intern_id = ?', [req.params.id]);
      for (const skillId of skill_ids) {
        await pool.execute('INSERT IGNORE INTO intern_skills (intern_id, skill_id) VALUES (?,?)', [req.params.id, skillId]);
      }
    }
    res.json({ message: 'Intern updated.' });
  } catch (err) {
    console.error('Could not update intern:', err);
    res.status(500).json({ message: 'Could not update intern.' });
  }
}

async function deleteIntern(req, res) {
  try {
    await pool.execute('UPDATE interns SET status = \'Cancelled\' WHERE id = ?', [req.params.id]);
    res.json({ message: 'Intern deactivated.' });
  } catch (err) {
    console.error('Could not deactivate intern:', err);
    res.status(500).json({ message: 'Could not deactivate intern.' });
  }
}

module.exports = { listInterns, getIntern, createIntern, updateIntern, deleteIntern };
