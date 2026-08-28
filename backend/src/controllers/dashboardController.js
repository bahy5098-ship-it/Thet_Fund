const pool = require('../config/db');

async function getDashboard(req, res) {
  try {
    const [[{ total_interns }]] = await pool.query('SELECT COUNT(*) AS total_interns FROM interns');
    const [[{ active_internships }]] = await pool.query("SELECT COUNT(*) AS active_internships FROM interns WHERE status = 'Active'");
    const [[{ available_opportunities }]] = await pool.query("SELECT COUNT(*) AS available_opportunities FROM opportunities WHERE status IN ('Open','Closing Soon')");
    const [[{ partner_institutions }]] = await pool.query("SELECT COUNT(*) AS partner_institutions FROM institutions WHERE status = 'active'");
    const [[{ completed_internships }]] = await pool.query("SELECT COUNT(*) AS completed_internships FROM interns WHERE status = 'Completed'");
    const [[{ pending_placements }]] = await pool.query("SELECT COUNT(*) AS pending_placements FROM placements WHERE status = 'Pending'");

    const [internsByInstitution] = await pool.query(
      `SELECT inst.name AS label, COUNT(i.id) AS value
       FROM institutions inst LEFT JOIN interns i ON i.institution_id = inst.id
       GROUP BY inst.id ORDER BY value DESC`
    );

    const [internshipStatus] = await pool.query(
      `SELECT status AS label, COUNT(*) AS value FROM interns GROUP BY status`
    );

    const [opportunitiesBySector] = await pool.query(
      `SELECT COALESCE(sector, 'Other') AS label, COUNT(*) AS value FROM opportunities GROUP BY sector`
    );

    const [monthlyPlacements] = await pool.query(
      `SELECT DATE_FORMAT(created_at, '%b %Y') AS label, COUNT(*) AS value
       FROM placements GROUP BY DATE_FORMAT(created_at, '%Y-%m') ORDER BY MIN(created_at) ASC`
    );

    const [recentActivities] = await pool.query(
      `(SELECT 'placement' AS type, p.created_at AS ts,
          CONCAT(i.full_name, ' placed at ', o.organisation) AS description
        FROM placements p JOIN interns i ON i.id = p.intern_id JOIN opportunities o ON o.id = p.opportunity_id
        ORDER BY p.created_at DESC LIMIT 5)
       UNION ALL
       (SELECT 'opportunity' AS type, o.created_at AS ts,
          CONCAT('New opportunity posted: ', o.title, ' at ', o.organisation) AS description
        FROM opportunities o ORDER BY o.created_at DESC LIMIT 5)
       ORDER BY ts DESC LIMIT 8`
    );

    res.json({
      stats: {
        total_interns,
        active_internships,
        available_opportunities,
        partner_institutions,
        completed_internships,
        pending_placements,
      },
      charts: {
        interns_by_institution: internsByInstitution,
        internship_status: internshipStatus,
        opportunities_by_sector: opportunitiesBySector,
        monthly_placements: monthlyPlacements,
      },
      recent_activities: recentActivities,
    });
  } catch (err) {
    console.error('Could not load dashboard data:', err);
    res.status(500).json({ message: 'Could not load dashboard data.' });
  }
}

module.exports = { getDashboard };
