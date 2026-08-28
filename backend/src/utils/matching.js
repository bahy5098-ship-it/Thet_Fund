// Core "opportunity matching" logic — the flagship demo feature.
// Match Score = Number of Matched Skills / Number of Required Skills * 100

function computeMatch(internSkillIds, requiredSkillIds) {
  const internSet = new Set(internSkillIds);
  const required = requiredSkillIds || [];
  const matched = required.filter((id) => internSet.has(id));
  const missing = required.filter((id) => !internSet.has(id));
  const score = required.length === 0 ? 0 : Math.round((matched.length / required.length) * 100);
  return { score, matchedCount: matched.length, requiredCount: required.length, matchedSkillIds: matched, missingSkillIds: missing };
}

function matchCategory(score) {
  if (score >= 80) return 'Excellent Match';
  if (score >= 60) return 'Good Match';
  if (score >= 40) return 'Moderate Match';
  return 'Low Match';
}

module.exports = { computeMatch, matchCategory };
