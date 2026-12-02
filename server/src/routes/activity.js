import { Router } from 'express';
import { all, get, run } from '../db.js';
import { requireAuth } from '../middleware.js';
import { serializeScholarship, serializeScheme } from '../serialize.js';
import { computeCompletion } from '../profileStore.js';

const router = Router();

/* ---------------- Saved scholarships & schemes ---------------- */

router.get('/saved', requireAuth, (req, res) => {
  const scholarships = all(
    `SELECT s.*, ss.created_at AS saved_at
     FROM saved_scholarships ss JOIN scholarships s ON s.id = ss.scholarship_id
     WHERE ss.user_id = ? ORDER BY ss.created_at DESC`,
    [req.user.id]
  ).map((row) => ({ ...serializeScholarship(row), savedAt: row.saved_at }));

  const schemes = all(
    `SELECT s.*, ss.created_at AS saved_at
     FROM saved_schemes ss JOIN government_schemes s ON s.id = ss.scheme_id
     WHERE ss.user_id = ? ORDER BY ss.created_at DESC`,
    [req.user.id]
  ).map((row) => ({ ...serializeScheme(row), savedAt: row.saved_at }));

  res.json({ scholarships, schemes });
});

router.post('/saved/scholarship/:id', requireAuth, (req, res) => {
  const id = Number(req.params.id);
  if (!get('SELECT id FROM scholarships WHERE id = ?', [id])) {
    return res.status(404).json({ message: 'Scholarship not found.' });
  }
  const existing = get('SELECT id FROM saved_scholarships WHERE user_id = ? AND scholarship_id = ?', [
    req.user.id, id,
  ]);
  if (existing) {
    run('DELETE FROM saved_scholarships WHERE id = ?', [existing.id]);
    return res.json({ saved: false, message: 'Removed from saved scholarships.' });
  }
  run('INSERT INTO saved_scholarships (user_id, scholarship_id) VALUES (?, ?)', [req.user.id, id]);
  res.json({ saved: true, message: 'Saved to your list.' });
});

router.post('/saved/scheme/:id', requireAuth, (req, res) => {
  const id = Number(req.params.id);
  if (!get('SELECT id FROM government_schemes WHERE id = ?', [id])) {
    return res.status(404).json({ message: 'Scheme not found.' });
  }
  const existing = get('SELECT id FROM saved_schemes WHERE user_id = ? AND scheme_id = ?', [
    req.user.id, id,
  ]);
  if (existing) {
    run('DELETE FROM saved_schemes WHERE id = ?', [existing.id]);
    return res.json({ saved: false, message: 'Removed from saved schemes.' });
  }
  run('INSERT INTO saved_schemes (user_id, scheme_id) VALUES (?, ?)', [req.user.id, id]);
  res.json({ saved: true, message: 'Saved to your list.' });
});

/* ---------------- Reminders ---------------- */

function serializeReminders(userId) {
  const scholarshipReminders = all(
    `SELECT r.*, s.name AS entity_name, s.close_date, s.official_url
     FROM application_reminders r JOIN scholarships s ON s.id = r.scholarship_id
     WHERE r.user_id = ? AND r.scholarship_id IS NOT NULL`,
    [userId]
  ).map((r) => ({
    id: r.id,
    type: 'scholarship',
    entityId: r.scholarship_id,
    entityName: r.entity_name,
    remindOn: r.remind_on,
    note: r.note,
    status: r.status,
    closeDate: r.close_date,
    officialUrl: r.official_url,
  }));

  const schemeReminders = all(
    `SELECT r.*, s.name AS entity_name, s.official_url
     FROM application_reminders r JOIN government_schemes s ON s.id = r.scheme_id
     WHERE r.user_id = ? AND r.scheme_id IS NOT NULL`,
    [userId]
  ).map((r) => ({
    id: r.id,
    type: 'scheme',
    entityId: r.scheme_id,
    entityName: r.entity_name,
    remindOn: r.remind_on,
    note: r.note,
    status: r.status,
    closeDate: null,
    officialUrl: r.official_url,
  }));

  return [...scholarshipReminders, ...schemeReminders].sort((a, b) => {
    if (!a.remindOn) return 1;
    if (!b.remindOn) return -1;
    return a.remindOn.localeCompare(b.remindOn);
  });
}

router.get('/reminders', requireAuth, (req, res) => {
  res.json({ reminders: serializeReminders(req.user.id) });
});

router.post('/reminders', requireAuth, (req, res) => {
  const { type, entityId, remindOn, note } = req.body || {};
  if (!['scholarship', 'scheme'].includes(type)) {
    return res.status(422).json({ message: 'Invalid reminder type.' });
  }
  const id = Number(entityId);
  if (type === 'scholarship' && !get('SELECT id FROM scholarships WHERE id = ?', [id])) {
    return res.status(404).json({ message: 'Scholarship not found.' });
  }
  if (type === 'scheme' && !get('SELECT id FROM government_schemes WHERE id = ?', [id])) {
    return res.status(404).json({ message: 'Scheme not found.' });
  }
  run(
    `INSERT INTO application_reminders (user_id, scholarship_id, scheme_id, remind_on, note, status)
     VALUES (?, ?, ?, ?, ?, 'active')`,
    [req.user.id, type === 'scholarship' ? id : null, type === 'scheme' ? id : null, remindOn || null, note || null]
  );
  res.status(201).json({ message: 'Reminder created.', reminders: serializeReminders(req.user.id) });
});

router.delete('/reminders/:id', requireAuth, (req, res) => {
  const reminder = get('SELECT * FROM application_reminders WHERE id = ? AND user_id = ?', [
    Number(req.params.id), req.user.id,
  ]);
  if (!reminder) return res.status(404).json({ message: 'Reminder not found.' });
  run('DELETE FROM application_reminders WHERE id = ?', [reminder.id]);
  res.json({ message: 'Reminder removed.', reminders: serializeReminders(req.user.id) });
});

/* ---------------- Recently viewed ---------------- */

router.get('/recently-viewed', requireAuth, (req, res) => {
  const scholarshipViews = all(
    `SELECT r.viewed_at, s.* FROM recently_viewed r JOIN scholarships s ON s.id = r.entity_id
     WHERE r.user_id = ? AND r.entity_type = 'scholarship'`,
    [req.user.id]
  ).map((row) => ({ ...serializeScholarship(row), viewedAt: row.viewed_at, type: 'scholarship' }));

  const schemeViews = all(
    `SELECT r.viewed_at, s.* FROM recently_viewed r JOIN government_schemes s ON s.id = r.entity_id
     WHERE r.user_id = ? AND r.entity_type = 'scheme'`,
    [req.user.id]
  ).map((row) => ({ ...serializeScheme(row), viewedAt: row.viewed_at, type: 'scheme' }));

  const items = [...scholarshipViews, ...schemeViews]
    .sort((a, b) => String(b.viewedAt).localeCompare(String(a.viewedAt)))
    .slice(0, 8);

  res.json({ items });
});

/* ---------------- Aggregated dashboard payload ---------------- */

router.get('/dashboard', requireAuth, (req, res) => {
  const profile = get('SELECT * FROM student_profiles WHERE user_id = ?', [req.user.id]);
  const savedScholarships = get('SELECT COUNT(*) AS c FROM saved_scholarships WHERE user_id = ?', [req.user.id]).c;
  const savedSchemes = get('SELECT COUNT(*) AS c FROM saved_schemes WHERE user_id = ?', [req.user.id]).c;
  const checks = get('SELECT COUNT(*) AS c FROM eligibility_checks WHERE user_id = ?', [req.user.id]).c;
  const latest = get('SELECT * FROM eligibility_checks WHERE user_id = ? ORDER BY id DESC LIMIT 1', [req.user.id]);

  const recent = all(
    `SELECT r.viewed_at, r.entity_type, r.entity_id FROM recently_viewed r
     WHERE r.user_id = ? ORDER BY r.viewed_at DESC LIMIT 5`,
    [req.user.id]
  );

  res.json({
    completion: computeCompletion(profile),
    savedScholarships,
    savedSchemes,
    checks,
    latestCheck: latest
      ? { id: latest.id, createdAt: latest.created_at, summary: JSON.parse(latest.results_summary) }
      : null,
    reminders: serializeReminders(req.user.id).slice(0, 5),
    recent,
  });
});

export default router;
