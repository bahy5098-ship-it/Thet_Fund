const pool = require('../config/db');

async function listPlacements(req, res) {
  try {
    const { status = '' } = req.query;
    let sql = `SELECT p.*, i.full_name AS intern_name, o.title AS opportunity_title, o.organisation
               FROM placements p
               JOIN interns i ON i.id = p.intern_id
               JOIN opportunities o ON o.id = p.opportunity_id
               WHERE 1=1`;
    const params = [];
    if (status) {
      sql += ' AND p.status = ?';
      params.push(status);
    }
    sql += ' ORDER BY p.created_at DESC';
    const [rows] = await pool.query(sql, params);
    res.json(rows);
  } catch (err) {
    console.error('Could not load placements:', err);
    res.status(500).json({ message: 'Could not load placements.' });
  }
}

async function createPlacement(req, res) {
  try {
    const { intern_id, opportunity_id, supervisor, start_date, end_date, status } = req.body;
    if (!intern_id || !opportunity_id) {
      return res.status(400).json({ message: 'Intern and opportunity are required.' });
    }
    const [result] = await pool.execute(
      `INSERT INTO placements (intern_id, opportunity_id, supervisor, start_date, end_date, status)
       VALUES (?,?,?,?,?,?)`,
      [intern_id, opportunity_id, supervisor || null, start_date || null, end_date || null, status || 'Pending']
    );
    // Reflect placement on the intern's record
    await pool.execute(
      `UPDATE interns i JOIN opportunities o ON o.id = ? SET i.status = 'Placed', i.placement_organisation = o.organisation WHERE i.id = ?`,
      [opportunity_id, intern_id]
    );
    res.status(201).json({ id: result.insertId, message: 'Placement created.' });
  } catch (err) {
    console.error('Could not create placement:', err);
    res.status(500).json({ message: 'Could not create placement.' });
  }
}

async function updatePlacement(req, res) {
  try {
    const { supervisor, start_date, end_date, status } = req.body;
    await pool.execute(
      `UPDATE placements SET supervisor=?, start_date=?, end_date=?, status=? WHERE id=?`,
      [supervisor || null, start_date || null, end_date || null, status, req.params.id]
    );

    if (status === 'Active') {
      const [[placement]] = await pool.query('SELECT intern_id FROM placements WHERE id = ?', [req.params.id]);
      if (placement) await pool.execute('UPDATE interns SET status = \'Active\' WHERE id = ?', [placement.intern_id]);
    }
    if (status === 'Completed') {
      const [[placement]] = await pool.query('SELECT intern_id FROM placements WHERE id = ?', [req.params.id]);
      if (placement) await pool.execute('UPDATE interns SET status = \'Completed\' WHERE id = ?', [placement.intern_id]);
    }

    res.json({ message: 'Placement updated.' });
  } catch (err) {
    console.error('Could not update placement:', err);
    res.status(500).json({ message: 'Could not update placement.' });
  }
}

module.exports = { listPlacements, createPlacement, updatePlacement };
