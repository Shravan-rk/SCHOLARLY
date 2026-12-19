import { get } from '../config/database.js';

export function publicStats(_req, res) {
  return res.json({
    scholarships: get('SELECT COUNT(*) AS c FROM scholarships').c,
    schemes: get('SELECT COUNT(*) AS c FROM government_schemes').c,
    students: get("SELECT COUNT(*) AS c FROM users WHERE role = 'student'").c,
    checks: get('SELECT COUNT(*) AS c FROM eligibility_checks').c,
    categories: get('SELECT COUNT(DISTINCT category) AS c FROM government_schemes').c,
    tracked: get('SELECT COUNT(*) AS c FROM application_tracking').c,
    infoResources: get(
      `SELECT COUNT(*) AS c FROM (
         SELECT official_url FROM scholarships
         WHERE official_url IS NOT NULL AND official_url <> ''
         UNION
         SELECT official_url FROM government_schemes
         WHERE official_url IS NOT NULL AND official_url <> ''
       )`
    ).c,
  });
}
