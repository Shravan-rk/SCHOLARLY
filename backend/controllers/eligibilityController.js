import { all, get, run } from '../config/database.js';
import { STATUS_META, matchEligibility } from '../services/eligibilityService.js';
import { serializeCriteria, serializeProfile, serializeScholarship, serializeScheme } from '../models/serializers.js';
import { upsertProfile } from '../models/profileModel.js';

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

function numberOrNull(value) {
  if (value === '' || value === undefined || value === null) return null;
  const n = Number(value);
  return Number.isFinite(n) ? n : null;
}

function buildProfile(input = {}) {
  return {
    age: numberOrNull(input.age),
    gender: input.gender || null,
    state: input.state || null,
    district: input.district || null,
    category: input.category || null,
    educationLevel: input.educationLevel || null,
    courseName: input.courseName || null,
    collegeName: input.collegeName || null,
    academicYear: input.academicYear || null,
    previousPercentage: numberOrNull(input.previousPercentage),
    academicStatus: input.academicStatus || null,
    annualIncome: numberOrNull(input.annualIncome),
    parentOccupation: input.parentOccupation || null,
    occupation: input.occupation ?? null,
    studentStatus: input.studentStatus ?? null,
    farmerStatus: input.farmerStatus ?? null,
    residence: input.residence || null,
    disability: input.disability === true || input.disability === 1 || input.disability === 'Yes' || input.disability === 'yes' || input.disability === 'true',
    specialCategories: Array.isArray(input.specialCategories) ? input.specialCategories : [],
  };
}

const ORDER = { eligible: 0, potentially_eligible: 1, not_eligible: 2 };

function decorate(entity, criteria, profile, type) {
  const match = matchEligibility(profile, criteria);
  return {
    type,
    entity,
    ...match,
    statusMeta: STATUS_META[match.status],
  };
}

export function check(req, res) {
  const raw = req.body?.profile || req.body || {};
  const profile = buildProfile(raw);

  const invalidAge = profile.age !== null && (profile.age < 1 || profile.age > 110);
  const invalidIncome = profile.annualIncome !== null && profile.annualIncome < 0;
  const invalidPercentage = profile.previousPercentage !== null && (profile.previousPercentage < 0 || profile.previousPercentage > 100);
  if (invalidAge || invalidIncome || invalidPercentage) {
    return res.status(422).json({ message: 'Please enter valid age, income and percentage values.' });
  }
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
      return decorate(entity, scholarshipCriteria.get(entity.id) || [], profile, 'scholarship');
    })
    .sort((a, b) => ORDER[a.status] - ORDER[b.status] || a.entity.name.localeCompare(b.entity.name));

  const schemeResults = all('SELECT * FROM government_schemes')
    .map((row) => {
      const entity = serializeScheme(row);
      return decorate(entity, schemeCriteria.get(entity.id) || [], profile, 'scheme');
    })
    .sort((a, b) => ORDER[a.status] - ORDER[b.status] || a.entity.name.localeCompare(b.entity.name));

  const allResults = [...scholarshipResults, ...schemeResults];
  const summary = {
    eligible: allResults.filter((item) => item.status === 'eligible').length,
    potentially: allResults.filter((item) => item.status === 'potentially_eligible').length,
    notEligible: allResults.filter((item) => item.status === 'not_eligible').length,
    total: allResults.length,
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

  return res.json({
    checkId,
    authenticated: !!req.user,
    profile,
    summary,
    statusMeta: STATUS_META,
    scholarships: scholarshipResults,
    schemes: schemeResults,
    generatedAt: new Date().toISOString(),
    disclaimer:
      'Preliminary automated match. Final eligibility is decided by the concerned government department. Always verify on the official government portal.',
  });
}

export function latest(req, res) {
  if (!req.user) return res.status(401).json({ message: 'Authentication required.' });
  const row = get(
    'SELECT * FROM eligibility_checks WHERE user_id = ? ORDER BY id DESC LIMIT 1',
    [req.user.id]
  );
  if (!row) return res.json({ latest: null });
  return res.json({ latest: { id: row.id, createdAt: row.created_at, summary: JSON.parse(row.results_summary) } });
}
