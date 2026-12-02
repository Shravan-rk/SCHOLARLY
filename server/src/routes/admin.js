import { Router } from 'express';
import { all, get, run } from '../db.js';
import { requireAdmin } from '../middleware.js';
import { serializeCriteria, serializeScholarship, serializeScheme } from '../serialize.js';

const router = Router();
router.use(requireAdmin);

const toArrayJson = (v) => JSON.stringify(Array.isArray(v) ? v : []);
const toNum = (v) => (v === '' || v === null || v === undefined ? null : Number(v));
const toBool = (v) => (v ? 1 : 0);

function replaceCriteria(entityType, entityId, criteria) {
  run('DELETE FROM eligibility_criteria WHERE entity_type = ? AND entity_id = ?', [entityType, entityId]);
  if (!Array.isArray(criteria)) return;
  for (const c of criteria) {
    if (!c || !c.field || !c.operator) continue;
    run(
      `INSERT INTO eligibility_criteria (entity_type, entity_id, field, operator, value, label, required)
       VALUES (?, ?, ?, ?, ?, ?, ?)`,
      [
        entityType,
        entityId,
        c.field,
        c.operator,
        JSON.stringify(c.value),
        c.label || `${c.field} ${c.operator}`,
        c.required === false ? 0 : 1,
      ]
    );
  }
}

/* ---------------- Scholarships ---------------- */

router.post('/scholarships', (req, res) => {
  const b = req.body || {};
  if (!b.name) return res.status(422).json({ message: 'Scholarship name is required.' });

  const result = run(
    `INSERT INTO scholarships
      (name, department, scope, description, amount, eligibility_summary, documents, open_date, close_date,
       official_url, education_levels, categories, max_income, gender, states, verified, data_source, featured)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
    [
      b.name, b.department || null, b.scope || 'Central', b.description || null, b.amount || null,
      b.eligibilitySummary || null, toArrayJson(b.documents), b.openDate || null, b.closeDate || null,
      b.officialUrl || null, toArrayJson(b.educationLevels), toArrayJson(b.categories),
      toNum(b.maxIncome), b.gender || 'Any', toArrayJson(b.states && b.states.length ? b.states : ['All']),
      toBool(b.verified), b.dataSource || null, toBool(b.featured),
    ]
  );
  replaceCriteria('scholarship', result.lastInsertRowid, b.criteria);
  const row = get('SELECT * FROM scholarships WHERE id = ?', [result.lastInsertRowid]);
  res.status(201).json({ scholarship: serializeScholarship(row), message: 'Scholarship created.' });
});

router.put('/scholarships/:id', (req, res) => {
  const existing = get('SELECT * FROM scholarships WHERE id = ?', [Number(req.params.id)]);
  if (!existing) return res.status(404).json({ message: 'Scholarship not found.' });
  const b = req.body || {};

  run(
    `UPDATE scholarships SET
      name = ?, department = ?, scope = ?, description = ?, amount = ?, eligibility_summary = ?,
      documents = ?, open_date = ?, close_date = ?, official_url = ?, education_levels = ?,
      categories = ?, max_income = ?, gender = ?, states = ?, verified = ?, data_source = ?, featured = ?
     WHERE id = ?`,
    [
      b.name ?? existing.name,
      b.department ?? existing.department,
      b.scope ?? existing.scope,
      b.description ?? existing.description,
      b.amount ?? existing.amount,
      b.eligibilitySummary ?? existing.eligibility_summary,
      b.documents !== undefined ? toArrayJson(b.documents) : existing.documents,
      b.openDate !== undefined ? b.openDate || null : existing.open_date,
      b.closeDate !== undefined ? b.closeDate || null : existing.close_date,
      b.officialUrl ?? existing.official_url,
      b.educationLevels !== undefined ? toArrayJson(b.educationLevels) : existing.education_levels,
      b.categories !== undefined ? toArrayJson(b.categories) : existing.categories,
      b.maxIncome !== undefined ? toNum(b.maxIncome) : existing.max_income,
      b.gender ?? existing.gender,
      b.states !== undefined ? toArrayJson(b.states) : existing.states,
      b.verified !== undefined ? toBool(b.verified) : existing.verified,
      b.dataSource !== undefined ? b.dataSource : existing.data_source,
      b.featured !== undefined ? toBool(b.featured) : existing.featured,
      existing.id,
    ]
  );
  if (b.criteria !== undefined) replaceCriteria('scholarship', existing.id, b.criteria);

  const row = get('SELECT * FROM scholarships WHERE id = ?', [existing.id]);
  res.json({ scholarship: serializeScholarship(row), message: 'Scholarship updated.' });
});

router.delete('/scholarships/:id', (req, res) => {
  const id = Number(req.params.id);
  if (!get('SELECT id FROM scholarships WHERE id = ?', [id])) {
    return res.status(404).json({ message: 'Scholarship not found.' });
  }
  run('DELETE FROM eligibility_criteria WHERE entity_type = ? AND entity_id = ?', ['scholarship', id]);
  run("DELETE FROM recently_viewed WHERE entity_type = 'scholarship' AND entity_id = ?", [id]);
  run('DELETE FROM scholarships WHERE id = ?', [id]);
  res.json({ message: 'Scholarship deleted.' });
});

/* ---------------- Government schemes ---------------- */

router.post('/schemes', (req, res) => {
  const b = req.body || {};
  if (!b.name) return res.status(422).json({ message: 'Scheme name is required.' });

  const result = run(
    `INSERT INTO government_schemes
      (name, department, category, scope, description, benefits, eligibility_summary, documents,
       application_process, official_url, verified, data_source, featured)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
    [
      b.name, b.department || null, b.category || 'Social Welfare', b.scope || 'Central',
      b.description || null, b.benefits || null, b.eligibilitySummary || null, toArrayJson(b.documents),
      b.applicationProcess || null, b.officialUrl || null, toBool(b.verified), b.dataSource || null,
      toBool(b.featured),
    ]
  );
  replaceCriteria('scheme', result.lastInsertRowid, b.criteria);
  const row = get('SELECT * FROM government_schemes WHERE id = ?', [result.lastInsertRowid]);
  res.status(201).json({ scheme: serializeScheme(row), message: 'Scheme created.' });
});

router.put('/schemes/:id', (req, res) => {
  const existing = get('SELECT * FROM government_schemes WHERE id = ?', [Number(req.params.id)]);
  if (!existing) return res.status(404).json({ message: 'Scheme not found.' });
  const b = req.body || {};

  run(
    `UPDATE government_schemes SET
      name = ?, department = ?, category = ?, scope = ?, description = ?, benefits = ?,
      eligibility_summary = ?, documents = ?, application_process = ?, official_url = ?,
      verified = ?, data_source = ?, featured = ?
     WHERE id = ?`,
    [
      b.name ?? existing.name,
      b.department ?? existing.department,
      b.category ?? existing.category,
      b.scope ?? existing.scope,
      b.description ?? existing.description,
      b.benefits ?? existing.benefits,
      b.eligibilitySummary ?? existing.eligibility_summary,
      b.documents !== undefined ? toArrayJson(b.documents) : existing.documents,
      b.applicationProcess ?? existing.application_process,
      b.officialUrl ?? existing.official_url,
      b.verified !== undefined ? toBool(b.verified) : existing.verified,
      b.dataSource !== undefined ? b.dataSource : existing.data_source,
      b.featured !== undefined ? toBool(b.featured) : existing.featured,
      existing.id,
    ]
  );
  if (b.criteria !== undefined) replaceCriteria('scheme', existing.id, b.criteria);

  const row = get('SELECT * FROM government_schemes WHERE id = ?', [existing.id]);
  res.json({ scheme: serializeScheme(row), message: 'Scheme updated.' });
});

router.delete('/schemes/:id', (req, res) => {
  const id = Number(req.params.id);
  if (!get('SELECT id FROM government_schemes WHERE id = ?', [id])) {
    return res.status(404).json({ message: 'Scheme not found.' });
  }
  run('DELETE FROM eligibility_criteria WHERE entity_type = ? AND entity_id = ?', ['scheme', id]);
  run("DELETE FROM recently_viewed WHERE entity_type = 'scheme' AND entity_id = ?", [id]);
  run('DELETE FROM government_schemes WHERE id = ?', [id]);
  res.json({ message: 'Scheme deleted.' });
});

/* ---------------- Criteria editing ---------------- */

router.get('/criteria/:type/:id', (req, res) => {
  const type = req.params.type === 'scheme' ? 'scheme' : 'scholarship';
  const rows = all('SELECT * FROM eligibility_criteria WHERE entity_type = ? AND entity_id = ?', [
    type, Number(req.params.id),
  ]);
  res.json({ criteria: rows.map(serializeCriteria) });
});

/* ---------------- Users ---------------- */

router.get('/users', (req, res) => {
  const users = all(
    `SELECT u.id, u.full_name, u.email, u.mobile, u.role, u.created_at,
            p.age, p.state, p.category, p.education_level, p.annual_income, p.updated_at
     FROM users u LEFT JOIN student_profiles p ON p.user_id = u.id
     ORDER BY u.created_at DESC`
  ).map((u) => ({
    id: u.id,
    fullName: u.full_name,
    email: u.email,
    mobile: u.mobile,
    role: u.role,
    createdAt: u.created_at,
    state: u.state,
    category: u.category,
    educationLevel: u.education_level,
    annualIncome: u.annual_income,
  }));
  res.json({ users });
});

router.patch('/users/:id/role', (req, res) => {
  const { role } = req.body || {};
  if (!['student', 'admin'].includes(role)) {
    return res.status(422).json({ message: 'Role must be student or admin.' });
  }
  const target = get('SELECT * FROM users WHERE id = ?', [Number(req.params.id)]);
  if (!target) return res.status(404).json({ message: 'User not found.' });
  if (target.id === req.user.id) {
    return res.status(400).json({ message: 'You cannot change your own role.' });
  }
  run('UPDATE users SET role = ? WHERE id = ?', [role, target.id]);
  res.json({ message: `Role updated to ${role}.` });
});

router.delete('/users/:id', (req, res) => {
  const target = get('SELECT * FROM users WHERE id = ?', [Number(req.params.id)]);
  if (!target) return res.status(404).json({ message: 'User not found.' });
  if (target.id === req.user.id) {
    return res.status(400).json({ message: 'You cannot delete your own account.' });
  }
  run('DELETE FROM users WHERE id = ?', [target.id]);
  res.json({ message: 'User removed.' });
});

/* ---------------- Admin statistics ---------------- */

router.get('/stats', (_req, res) => {
  const scholarships = get('SELECT COUNT(*) AS c FROM scholarships').c;
  const schemes = get('SELECT COUNT(*) AS c FROM government_schemes').c;
  const students = get("SELECT COUNT(*) AS c FROM users WHERE role = 'student'").c;
  const admins = get("SELECT COUNT(*) AS c FROM users WHERE role = 'admin'").c;
  const checks = get('SELECT COUNT(*) AS c FROM eligibility_checks').c;
  const saved = get('SELECT COUNT(*) AS c FROM saved_scholarships').c +
    get('SELECT COUNT(*) AS c FROM saved_schemes').c;
  const verifiedScholarships = get('SELECT COUNT(*) AS c FROM scholarships WHERE verified = 1').c;
  const verifiedSchemes = get('SELECT COUNT(*) AS c FROM government_schemes WHERE verified = 1').c;

  const schemesByCategory = all(
    'SELECT category AS name, COUNT(*) AS value FROM government_schemes GROUP BY category ORDER BY value DESC'
  );
  const scholarshipsByScope = all(
    'SELECT scope AS name, COUNT(*) AS value FROM scholarships GROUP BY scope'
  );
  const checksByDate = all(
    `SELECT date(created_at) AS name, COUNT(*) AS value FROM eligibility_checks
     GROUP BY date(created_at) ORDER BY name DESC LIMIT 14`
  ).reverse();

  res.json({
    totals: {
      scholarships,
      schemes,
      students,
      admins,
      checks,
      saved,
      verifiedScholarships,
      verifiedSchemes,
    },
    charts: { schemesByCategory, scholarshipsByScope, checksByDate },
  });
});

export default router;
