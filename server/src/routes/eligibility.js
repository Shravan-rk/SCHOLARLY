import { Router } from 'express';
import { all, get, run } from '../db.js';
import { matchEligibility } from '../eligibility.js';
import { serializeCriteria, serializeProfile, serializeScholarship, serializeScheme } from '../serialize.js';
import { upsertProfile } from '../profileStore.js';

const router = Router();

function groupCriteria(entityType) {
  const rows = all('SELECT * FROM eligibility_criteria WHERE entity_type = ?', [entityType]);
  const map = new Map();
  for (const row of rows) {
    const list = map.get(row.entity_id) || [];
    list.push(serializeCriteria(row));
    map.set(row.entity_id, list);
  }
  return map;
}

function buildProfile(input = {}) {
  return {
    age: input.age === '' || input.age === undefined ? null : Number(input.age),
    gender: input.gender || null,
    state: input.state || null,
    district: input.district || null,
    category: input.category || null,
    educationLevel: input.educationLevel || null,
    courseName: input.courseName || null,
    collegeName: input.collegeName || null,
    academicYear: input.academicYear || null,
    previousPercentage:
      input.previousPercentage === '' || input.previousPercentage === undefined
        ? null
        : Number(input.previousPercentage),
    academicStatus: input.academicStatus || null,
    annualIncome:
      input.annualIncome === '' || input.annualIncome === undefined
        ? null
        : Number(input.annualIncome),
    parentOccupation: input.parentOccupation || null,
    residence: input.residence || null,
    disability: input.disability === true || input.disability === 'Yes' || input.disability === 'yes',
    specialCategories: Array.isArray(input.specialCategories) ? input.specialCategories : [],
  };
}

const ORDER = { eligible: 0, potentially_eligible: 1, not_eligible: 2 };

router.post('/check', (req, res) => {
  const raw = req.body?.profile || req.body || {};
  const profile = buildProfile(raw);

  if (!profile.age && !profile.educationLevel && !profile.annualIncome && !profile.category) {
    return res.status(422).json({
      message: 'Please provide at least your age, education level, category or family income to run a check.',
    });
  }

  const scholarshipCriteria = groupCriteria('scholarship');
  const schemeCriteria = groupCriteria('scheme');

  const scholarshipResults = all('SELECT * FROM scholarships')
    .map((row) => {
      const entity = serializeScholarship(row);
      const criteria = scholarshipCriteria.get(entity.id) || [];
      const match = matchEligibility(profile, criteria);
      return { type: 'scholarship', entity, ...match };
    })
    .sort((a, b) => ORDER[a.status] - ORDER[b.status] || a.entity.name.localeCompare(b.entity.name));

  const schemeResults = all('SELECT * FROM government_schemes')
    .map((row) => {
      const entity = serializeScheme(row);
      const criteria = schemeCriteria.get(entity.id) || [];
      const match = matchEligibility(profile, criteria);
      return { type: 'scheme', entity, ...match };
    })
    .sort((a, b) => ORDER[a.status] - ORDER[b.status] || a.entity.name.localeCompare(b.entity.name));

  const summary = {
    eligible: scholarshipResults.concat(schemeResults).filter((r) => r.status === 'eligible').length,
    potentially: scholarshipResults.concat(schemeResults).filter((r) => r.status === 'potentially_eligible').length,
    notEligible: scholarshipResults.concat(schemeResults).filter((r) => r.status === 'not_eligible').length,
    total: scholarshipResults.length + schemeResults.length,
  };

  let checkId = null;
  if (req.user) {
    const savedProfile = upsertProfile(req.user.id, raw);
    const result = run(
      'INSERT INTO eligibility_checks (user_id, profile_snapshot, results_summary) VALUES (?, ?, ?)',
      [req.user.id, JSON.stringify(serializeProfile(savedProfile)), JSON.stringify(summary)]
    );
    checkId = result.lastInsertRowid;
  }

  res.json({
    checkId,
    authenticated: !!req.user,
    profile,
    summary,
    scholarships: scholarshipResults,
    schemes: schemeResults,
    generatedAt: new Date().toISOString(),
    disclaimer:
      'These results are a preliminary automated match against the conditions configured in this demo. They are not an official eligibility determination. Always verify with the official government portal.',
  });
});

router.get('/latest', (req, res) => {
  if (!req.user) return res.status(401).json({ message: 'Authentication required.' });
  const row = get(
    'SELECT * FROM eligibility_checks WHERE user_id = ? ORDER BY id DESC LIMIT 1',
    [req.user.id]
  );
  if (!row) return res.json({ latest: null });
  res.json({ latest: { id: row.id, createdAt: row.created_at, summary: JSON.parse(row.results_summary) } });
});

export default router;
