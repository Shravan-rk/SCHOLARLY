import { all, get, run } from '../config/database.js';
import { serializeCriteria, serializeScheme } from '../models/serializers.js';

function loadCriteria() {
  const map = new Map();
  for (const row of all('SELECT * FROM eligibility_criteria WHERE entity_type = ?', ['scheme'])) {
    const list = map.get(row.entity_id) || [];
    list.push(serializeCriteria(row));
    map.set(row.entity_id, list);
  }
  return map;
}

function matchesFilters(s, q) {
  const search = (q.q || '').trim().toLowerCase();
  if (search && !`${s.name} ${s.department} ${s.category} ${s.scope}`.toLowerCase().includes(search)) return false;
  if (q.category && q.category !== 'All' && s.category !== q.category) return false;
  if (q.scope && s.scope !== q.scope) return false;
  if (q.department && s.department !== q.department) return false;
  return true;
}

export function list(req, res) {
  const criteriaMap = loadCriteria();
  const rows = all('SELECT * FROM government_schemes').map((row) => ({
    ...serializeScheme(row),
    criteria: criteriaMap.get(row.id) || [],
  }));
  let list = rows.filter((item) => matchesFilters(item, req.query));
  if (req.query.featured === 'true') list = list.filter((item) => item.featured);
  list.sort((a, b) => b.featured - a.featured || a.name.localeCompare(b.name));

  const limit = Number(req.query.limit);
  if (Number.isInteger(limit) && limit > 0) list = list.slice(0, limit);

  const departments = [...new Set(rows.map((item) => item.department).filter(Boolean))].sort();
  const categories = [...new Set(rows.map((item) => item.category).filter(Boolean))].sort();
  res.json({ schemes: list, total: list.length, departments, categories });
}

export function detail(req, res) {
  const row = get('SELECT * FROM government_schemes WHERE id = ?', [Number(req.params.id)]);
  if (!row) return res.status(404).json({ message: 'Scheme not found.' });

  const criteria = loadCriteria().get(row.id) || [];
  const scheme = { ...serializeScheme(row), criteria };

  let saved = false;
  if (req.user) {
    saved = !!get('SELECT id FROM saved_schemes WHERE user_id = ? AND scheme_id = ?', [
      req.user.id, scheme.id,
    ]);
    run(
      `INSERT INTO recently_viewed (user_id, entity_type, entity_id, viewed_at)
       VALUES (?, 'scheme', ?, datetime('now'))
       ON CONFLICT(user_id, entity_type, entity_id) DO UPDATE SET viewed_at = datetime('now')`,
      [req.user.id, scheme.id]
    );
  }

  return res.json({ scheme, criteria, saved });
}
