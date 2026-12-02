import { Router } from 'express';
import { all, get, run } from '../db.js';
import { serializeCriteria, serializeScheme } from '../serialize.js';

const router = Router();

function matchesFilters(s, q) {
  const search = (q.q || '').trim().toLowerCase();
  if (search && !`${s.name} ${s.department} ${s.category}`.toLowerCase().includes(search)) return false;
  if (q.category && q.category !== 'All' && s.category !== q.category) return false;
  if (q.scope && s.scope !== q.scope) return false;
  if (q.department && s.department !== q.department) return false;
  return true;
}

router.get('/', (req, res) => {
  const rows = all('SELECT * FROM government_schemes').map(serializeScheme);
  let list = rows.filter((s) => matchesFilters(s, req.query));
  if (req.query.featured === 'true') list = list.filter((s) => s.featured);
  list.sort((a, b) => b.featured - a.featured || a.name.localeCompare(b.name));

  const departments = [...new Set(rows.map((s) => s.department).filter(Boolean))].sort();
  const categories = [...new Set(rows.map((s) => s.category).filter(Boolean))].sort();
  res.json({ schemes: list, total: list.length, departments, categories });
});

router.get('/:id', (req, res) => {
  const row = get('SELECT * FROM government_schemes WHERE id = ?', [Number(req.params.id)]);
  if (!row) return res.status(404).json({ message: 'Scheme not found.' });

  const scheme = serializeScheme(row);
  const criteria = all(
    'SELECT * FROM eligibility_criteria WHERE entity_type = ? AND entity_id = ?',
    ['scheme', scheme.id]
  ).map(serializeCriteria);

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

  res.json({ scheme, criteria, saved });
});

export default router;
