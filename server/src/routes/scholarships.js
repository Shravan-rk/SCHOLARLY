import { Router } from 'express';
import { all, get, run } from '../db.js';
import { serializeCriteria, serializeScholarship } from '../serialize.js';

const router = Router();

function matchesFilters(s, q) {
  const search = (q.q || '').trim().toLowerCase();
  if (search && !`${s.name} ${s.department} ${s.scope}`.toLowerCase().includes(search)) return false;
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

router.get('/', (req, res) => {
  const rows = all('SELECT * FROM scholarships').map(serializeScholarship);
  let list = rows.filter((s) => matchesFilters(s, req.query));

  if (req.query.featured === 'true') list = list.filter((s) => s.featured);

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

  const departments = [...new Set(rows.map((s) => s.department).filter(Boolean))].sort();
  res.json({ scholarships: list, total: list.length, departments });
});

router.get('/:id', (req, res) => {
  const row = get('SELECT * FROM scholarships WHERE id = ?', [Number(req.params.id)]);
  if (!row) return res.status(404).json({ message: 'Scholarship not found.' });

  const scholarship = serializeScholarship(row);
  const criteria = all(
    'SELECT * FROM eligibility_criteria WHERE entity_type = ? AND entity_id = ?',
    ['scholarship', scholarship.id]
  ).map(serializeCriteria);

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

  res.json({ scholarship, criteria, saved });
});

export default router;
