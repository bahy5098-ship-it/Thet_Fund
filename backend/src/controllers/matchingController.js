const pool = require('../config/db');
const { computeMatch, matchCategory } = require('../utils/matching');

// GET /api/matching/:internId — recommended opportunities for one intern
async function matchForIntern(req, res) {
  try {
    const internId = req.params.internId;

    const [internRows] = await pool.execute('SELECT * FROM interns WHERE id = ?', [internId]);
    if (!internRows[0]) return res.status(404).json({ message: 'Intern not found.' });

    const [internSkillRows] = await pool.query('SELECT skill_id FROM intern_skills WHERE intern_id = ?', [internId]);
    const internSkillIds = internSkillRows.map((r) => r.skill_id);

    const [opportunities] = await pool.query(
      `SELECT * FROM opportunities WHERE status IN ('Open','Closing Soon') ORDER BY created_at DESC`
    );

    const results = [];
    for (const opp of opportunities) {
      const [reqSkillRows] = await pool.query('SELECT skill_id FROM opportunity_skills WHERE opportunity_id = ?', [opp.id]);
      const requiredSkillIds = reqSkillRows.map((r) => r.skill_id);
      const match = computeMatch(internSkillIds, requiredSkillIds);
      results.push({
        opportunity: opp,
        score: match.score,
        category: matchCategory(match.score),
        matchedCount: match.matchedCount,
        requiredCount: match.requiredCount,
      });
    }

    results.sort((a, b) => b.score - a.score);
    res.json({ intern: internRows[0], matches: results });
  } catch (err) {
    console.error('Could not compute matches:', err);
    res.status(500).json({ message: 'Could not compute matches.' });
  }
}

// GET /api/matching/opportunity/:opportunityId — candidate interns for one opportunity
async function matchForOpportunity(req, res) {
  try {
    const opportunityId = req.params.opportunityId;

    const [oppRows] = await pool.execute('SELECT * FROM opportunities WHERE id = ?', [opportunityId]);
    if (!oppRows[0]) return res.status(404).json({ message: 'Opportunity not found.' });

    const [reqSkillRows] = await pool.query('SELECT skill_id FROM opportunity_skills WHERE opportunity_id = ?', [opportunityId]);
    const requiredSkillIds = reqSkillRows.map((r) => r.skill_id);

    const [interns] = await pool.query(`SELECT * FROM interns WHERE status NOT IN ('Cancelled')`);

    const results = [];
    for (const intern of interns) {
      const [internSkillRows] = await pool.query('SELECT skill_id FROM intern_skills WHERE intern_id = ?', [intern.id]);
      const internSkillIds = internSkillRows.map((r) => r.skill_id);
      const match = computeMatch(internSkillIds, requiredSkillIds);
      const [reqSkillDetails, matchedSkillDetails] = [null, null];
      results.push({
        intern,
        score: match.score,
        category: matchCategory(match.score),
        matchedCount: match.matchedCount,
        requiredCount: match.requiredCount,
      });
    }

    results.sort((a, b) => b.score - a.score);
    res.json({ opportunity: oppRows[0], candidates: results });
  } catch (err) {
    console.error('Could not compute candidates:', err);
    res.status(500).json({ message: 'Could not compute candidates.' });
  }
}

module.exports = { matchForIntern, matchForOpportunity };
