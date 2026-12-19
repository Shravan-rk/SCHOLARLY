import { all, get, run } from '../config/database.js';
import { serializeScholarship, serializeScheme } from '../models/serializers.js';
import { computeCompletion } from '../models/profileModel.js';

export function saved(req, res) {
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

  return res.json({ scholarships, schemes });
}

export function toggleSavedScholarship(req, res) {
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
  return res.json({ saved: true, message: 'Saved to your list.' });
}

export function toggleSavedScheme(req, res) {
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
  return res.json({ saved: true, message: 'Saved to your list.' });
}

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

export function reminders(req, res) {
  return res.json({ reminders: serializeReminders(req.user.id) });
}

export function createReminder(req, res) {
  const { type, entityId, remindOn, note } = req.body || {};
  if (!['scholarship', 'scheme'].includes(type)) {
    return res.status(422).json({ message: 'Invalid reminder type.' });
  }
  const id = Number(entityId);
  if (!Number.isInteger(id)) return res.status(422).json({ message: 'Invalid entity.' });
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
  return res.status(201).json({ message: 'Reminder created.', reminders: serializeReminders(req.user.id) });
}

const REMINDER_STATUSES = ['active', 'in_progress', 'submitted', 'approved', 'rejected'];

export function updateReminder(req, res) {
  const status = req.body?.status;
  if (!REMINDER_STATUSES.includes(status)) {
    return res.status(422).json({ message: 'Invalid reminder status.' });
  }
  const reminder = get('SELECT id FROM application_reminders WHERE id = ? AND user_id = ?', [
    Number(req.params.id), req.user.id,
  ]);
  if (!reminder) return res.status(404).json({ message: 'Reminder not found.' });
  run('UPDATE application_reminders SET status = ? WHERE id = ? AND user_id = ?', [
    status, reminder.id, req.user.id,
  ]);
  return res.json({ message: 'Reminder status updated.', reminders: serializeReminders(req.user.id) });
}

export function deleteReminder(req, res) {
  const reminder = get('SELECT * FROM application_reminders WHERE id = ? AND user_id = ?', [
    Number(req.params.id), req.user.id,
  ]);
  if (!reminder) return res.status(404).json({ message: 'Reminder not found.' });
  run('DELETE FROM application_reminders WHERE id = ?', [reminder.id]);
  return res.json({ message: 'Reminder removed.', reminders: serializeReminders(req.user.id) });
}

export function recentlyViewed(req, res) {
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

  return res.json({ items });
}

export function dashboard(req, res) {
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

  return res.json({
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
}

const TRACKER_TYPES = ['scholarship', 'scheme', 'other'];
const TRACKER_STATUSES = ['active', 'in_progress', 'submitted', 'approved', 'rejected'];

function serializeTracker(row) {
  return {
    id: row.id,
    name: row.name,
    type: row.type,
    officialUrl: row.official_url,
    deadline: row.deadline,
    status: row.status,
    notes: row.notes,
    updatedAt: row.updated_at,
    createdAt: row.created_at,
  };
}

export function tracker(req, res) {
  const entries = all(
    'SELECT * FROM application_tracking WHERE user_id = ? ORDER BY created_at DESC',
    [req.user.id]
  ).map(serializeTracker);
  return res.json({ entries });
}

export function createTrackerEntry(req, res) {
  const { name, type, officialUrl, deadline, status, notes } = req.body || {};
  if (!name || !String(name).trim()) return res.status(422).json({ message: 'Please enter a name.' });
  const entryType = TRACKER_TYPES.includes(type) ? type : 'other';
  const entryStatus = TRACKER_STATUSES.includes(status) ? status : 'active';
  const result = run(
    `INSERT INTO application_tracking (user_id, name, type, official_url, deadline, status, notes)
     VALUES (?, ?, ?, ?, ?, ?, ?)`,
    [req.user.id, String(name).trim(), entryType, officialUrl || null, deadline || null, entryStatus, notes || null]
  );
  const row = get('SELECT * FROM application_tracking WHERE id = ?', [result.lastInsertRowid]);
  return res.status(201).json({ entry: serializeTracker(row), message: 'Tracker entry added.' });
}

export function updateTrackerEntry(req, res) {
  const existing = get('SELECT * FROM application_tracking WHERE id = ? AND user_id = ?', [
    Number(req.params.id), req.user.id,
  ]);
  if (!existing) return res.status(404).json({ message: 'Tracker entry not found.' });
  const b = req.body || {};
  if (b.name !== undefined && !String(b.name).trim()) {
    return res.status(422).json({ message: 'Please enter a name.' });
  }
  run(
    `UPDATE application_tracking SET name = ?, type = ?, official_url = ?, deadline = ?, status = ?, notes = ?
     WHERE id = ? AND user_id = ?`,
    [
      b.name !== undefined ? String(b.name).trim() : existing.name,
      TRACKER_TYPES.includes(b.type) ? b.type : existing.type,
      b.officialUrl !== undefined ? b.officialUrl || null : existing.official_url,
      b.deadline !== undefined ? b.deadline || null : existing.deadline,
      TRACKER_STATUSES.includes(b.status) ? b.status : existing.status,
      b.notes !== undefined ? b.notes || null : existing.notes,
      existing.id,
      req.user.id,
    ]
  );
  const row = get('SELECT * FROM application_tracking WHERE id = ?', [existing.id]);
  return res.json({ entry: serializeTracker(row), message: 'Tracker entry updated.' });
}

export function deleteTrackerEntry(req, res) {
  const existing = get('SELECT id FROM application_tracking WHERE id = ? AND user_id = ?', [
    Number(req.params.id), req.user.id,
  ]);
  if (!existing) return res.status(404).json({ message: 'Tracker entry not found.' });
  run('DELETE FROM application_tracking WHERE id = ?', [existing.id]);
  return res.json({ message: 'Tracker entry removed.' });
}
