const pool = require('../config/db');

async function attachSkills(opportunities) {
  if (opportunities.length === 0) return opportunities;
  const ids = opportunities.map((o) => o.id);
  const [skillRows] = await pool.query(
    `SELECT os.opportunity_id, s.id, s.name, s.category
     FROM opportunity_skills os JOIN skills s ON s.id = os.skill_id
     WHERE os.opportunity_id IN (?)`,
    [ids]
  );
  const byOpp = {};
  skillRows.forEach((r) => {
    if (!byOpp[r.opportunity_id]) byOpp[r.opportunity_id] = [];
    byOpp[r.opportunity_id].push({ id: r.id, name: r.name, category: r.category });
  });
  return opportunities.map((o) => ({ ...o, required_skills: byOpp[o.id] || [] }));
}

async function listOpportunities(req, res) {
  try {
    const { search = '', status = '', sector = '' } = req.query;
    let sql = 'SELECT * FROM opportunities WHERE 1=1';
    const params = [];
    if (search) {
      sql += ' AND (title LIKE ? OR organisation LIKE ?)';
      params.push(`%${search}%`, `%${search}%`);
    }
    if (status) {
      sql += ' AND status = ?';
      params.push(status);
    }
    if (sector) {
      sql += ' AND sector = ?';
      params.push(sector);
    }
    sql += ' ORDER BY created_at DESC';
    const [rows] = await pool.query(sql, params);
    res.json(await attachSkills(rows));
  } catch (err) {
    console.error('Could not load opportunities:', err);
    res.status(500).json({ message: 'Could not load opportunities.' });
  }
}

async function getOpportunity(req, res) {
  try {
    const [rows] = await pool.execute('SELECT * FROM opportunities WHERE id = ?', [req.params.id]);
    if (!rows[0]) return res.status(404).json({ message: 'Opportunity not found.' });
    const [withSkills] = await attachSkills(rows);
    res.json(withSkills);
  } catch (err) {
    console.error('Could not load opportunity:', err);
    res.status(500).json({ message: 'Could not load opportunity.' });
  }
}

async function createOpportunity(req, res) {
  try {
    const { title, organisation, sector, description, location, positions, start_date, end_date, deadline, status, skill_ids } = req.body;
    if (!title || !organisation) {
      return res.status(400).json({ message: 'Title and organisation are required.' });
    }
    const [result] = await pool.execute(
      `INSERT INTO opportunities (title, organisation, sector, description, location, positions, start_date, end_date, deadline, status)
       VALUES (?,?,?,?,?,?,?,?,?,?)`,
      [title, organisation, sector || null, description || null, location || null, positions || 1,
        start_date || null, end_date || null, deadline || null, status || 'Open']
    );
    const oppId = result.insertId;
    if (Array.isArray(skill_ids)) {
      for (const skillId of skill_ids) {
        await pool.execute('INSERT IGNORE INTO opportunity_skills (opportunity_id, skill_id) VALUES (?,?)', [oppId, skillId]);
      }
    }
    res.status(201).json({ id: oppId, message: 'Opportunity created.' });
  } catch (err) {
    console.error('Could not create opportunity:', err);
    res.status(500).json({ message: 'Could not create opportunity.' });
  }
}

async function updateOpportunity(req, res) {
  try {
    const { title, organisation, sector, description, location, positions, start_date, end_date, deadline, status, skill_ids } = req.body;
    await pool.execute(
      `UPDATE opportunities SET title=?, organisation=?, sector=?, description=?, location=?, positions=?,
       start_date=?, end_date=?, deadline=?, status=? WHERE id=?`,
      [title, organisation, sector || null, description || null, location || null, positions || 1,
        start_date || null, end_date || null, deadline || null, status || 'Open', req.params.id]
    );
    if (Array.isArray(skill_ids)) {
      await pool.execute('DELETE FROM opportunity_skills WHERE opportunity_id = ?', [req.params.id]);
      for (const skillId of skill_ids) {
        await pool.execute('INSERT IGNORE INTO opportunity_skills (opportunity_id, skill_id) VALUES (?,?)', [req.params.id, skillId]);
      }
    }
    res.json({ message: 'Opportunity updated.' });
  } catch (err) {
    console.error('Could not update opportunity:', err);
    res.status(500).json({ message: 'Could not update opportunity.' });
  }
}

async function deleteOpportunity(req, res) {
  try {
    await pool.execute('UPDATE opportunities SET status = \'Closed\' WHERE id = ?', [req.params.id]);
    res.json({ message: 'Opportunity closed.' });
  } catch (err) {
    console.error('Could not close opportunity:', err);
    res.status(500).json({ message: 'Could not close opportunity.' });
  }
}

module.exports = { listOpportunities, getOpportunity, createOpportunity, updateOpportunity, deleteOpportunity };
