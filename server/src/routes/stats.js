import { Router } from 'express';
import { get } from '../db.js';

const router = Router();

router.get('/public', (_req, res) => {
  res.json({
    scholarships: get('SELECT COUNT(*) AS c FROM scholarships').c,
    schemes: get('SELECT COUNT(*) AS c FROM government_schemes').c,
    students: get("SELECT COUNT(*) AS c FROM users WHERE role = 'student'").c,
    checks: get('SELECT COUNT(*) AS c FROM eligibility_checks').c,
    categories: get('SELECT COUNT(DISTINCT category) AS c FROM government_schemes').c,
  });
});

export default router;
