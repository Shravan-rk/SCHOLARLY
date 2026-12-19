import { all, get, run } from '../config/database.js';
import { serializeCriteria, serializeScholarship } from '../models/serializers.js';

function loadCriteria() {
  const map = new Map();
  for (const row of all('SELECT * FROM eligibility_criteria WHERE entity_type = ?', ['scholarship'])) {
    const list = map.get(row.entity_id) || [];
    list.push(serializeCriteria(row));
    map.set(row.entity_id, list);
  }
  return map;
}

function matchesFilters(s, q) {
  const search = (q.q || '').trim().toLowerCase();
  if (search && !`${s.name} ${s.department} ${s.scope} ${(s.categories || []).join(' ')}`.toLowerCase().includes(search)) return false;
  if (q.education && !s.educationLevels.includes(q.education)) return false;
  if (q.category && !s.categories.includes(q.category)) return false;
  if (q.state && !(s.states.includes('All') || s.states.includes(q.state))) return false;
  if (q.scope && s.scope !== q.scope) return false;
  if (q.department && s.department !== q.department) return false;
  if (q.income) {
    const income = Number(q.income);
    if (Number.isFinite(income) && s.maxIncome !== null && income > s.maxIncome) return false;
  }
  return true;
}

export function list(req, res) {
  const criteriaMap = loadCriteria();
  const rows = all('SELECT * FROM scholarships').map((row) => ({
    ...serializeScholarship(row),
    criteria: criteriaMap.get(row.id) || [],
  }));
  let list = rows.filter((item) => matchesFilters(item, req.query));
  if (req.query.featured === 'true') list = list.filter((item) => item.featured);

  const sort = req.query.sort;
  if (sort === 'deadline') {
    list.sort((a, b) => {
      if (!a.closeDate && !b.closeDate) return a.name.localeCompare(b.name);
      if (!a.closeDate) return 1;
      if (!b.closeDate) return -1;
      return a.closeDate.localeCompare(b.closeDate);
    });
  } else if (sort === 'income') {
    list.sort((a, b) => (a.maxIncome ?? Infinity) - (b.maxIncome ?? Infinity));
  } else {
    list.sort((a, b) => b.featured - a.featured || a.name.localeCompare(b.name));
  }

  const limit = Number(req.query.limit);
  if (Number.isInteger(limit) && limit > 0) list = list.slice(0, limit);

  const departments = [...new Set(rows.map((item) => item.department).filter(Boolean))].sort();
  const categories = [...new Set(rows.flatMap((item) => item.categories))].sort();
  res.json({ scholarships: list, total: list.length, departments, categories });
}

export function detail(req, res) {
  const row = get('SELECT * FROM scholarships WHERE id = ?', [Number(req.params.id)]);
  if (!row) return res.status(404).json({ message: 'Scholarship not found.' });

  const criteria = loadCriteria().get(row.id) || [];
  const scholarship = { ...serializeScholarship(row), criteria };

  let saved = false;
  if (req.user) {
    saved = !!get('SELECT id FROM saved_scholarships WHERE user_id = ? AND scholarship_id = ?', [
      req.user.id, scholarship.id,
    ]);
    run(
      `INSERT INTO recently_viewed (user_id, entity_type, entity_id, viewed_at)
       VALUES (?, 'scholarship', ?, datetime('now'))
       ON CONFLICT(user_id, entity_type, entity_id) DO UPDATE SET viewed_at = datetime('now')`,
      [req.user.id, scholarship.id]
    );
  }

  return res.json({ scholarship, criteria, saved });
}
