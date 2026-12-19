import { all, db, get, run } from '../config/database.js';

const ENTITY_TABLES = {
  scholarship: 'scholarships',
  scheme: 'government_schemes',
};

function validType(type) {
  return ENTITY_TABLES[type] ? type : null;
}

function entityExists(type, id) {
  const numericId = Number(id);
  if (!Number.isInteger(numericId)) return false;
  return !!get(`SELECT id FROM ${ENTITY_TABLES[type]} WHERE id = ?`, [numericId]);
}

function serialize(row) {
  return {
    key: row.item_key,
    label: row.label,
    completed: !!row.completed,
    updatedAt: row.updated_at,
  };
}

function listForEntity(userId, type, id) {
  return all(
    `SELECT item_key, label, completed, updated_at FROM document_checklists
     WHERE user_id = ? AND entity_type = ? AND entity_id = ?
     ORDER BY rowid`,
    [userId, type, Number(id)]
  ).map(serialize);
}

export function listAll(req, res) {
  const rows = all(
    `SELECT entity_type, entity_id, item_key, label, completed, updated_at
     FROM document_checklists WHERE user_id = ? ORDER BY entity_type, entity_id, rowid`,
    [req.user.id]
  );
  const groups = {};
  for (const row of rows) {
    const key = `${row.entity_type}:${row.entity_id}`;
    if (!groups[key]) groups[key] = [];
    groups[key].push(serialize(row));
  }
  return res.json({ items: groups });
}

export function listEntity(req, res) {
  const type = validType(req.params.type);
  if (!type || !entityExists(type, req.params.id)) {
    return res.status(404).json({ message: 'Opportunity not found.' });
  }
  return res.json({ items: listForEntity(req.user.id, type, req.params.id) });
}

export function replaceEntity(req, res) {
  const type = validType(req.params.type);
  if (!type || !entityExists(type, req.params.id)) {
    return res.status(404).json({ message: 'Opportunity not found.' });
  }
  const incoming = Array.isArray(req.body?.items) ? req.body.items : [];
  const normalized = incoming
    .filter((item) => item && typeof item.key === 'string' && item.key.trim())
    .map((item) => ({
      key: String(item.key).trim(),
      label: String(item.label || item.key).trim(),
      completed: item.completed ? 1 : 0,
    }))
    .slice(0, 40);

  const entityId = Number(req.params.id);
  db.exec('BEGIN');
  try {
    run(
      'DELETE FROM document_checklists WHERE user_id = ? AND entity_type = ? AND entity_id = ?',
      [req.user.id, type, entityId]
    );
    for (const item of normalized) {
      run(
        `INSERT INTO document_checklists (user_id, entity_type, entity_id, item_key, label, completed)
         VALUES (?, ?, ?, ?, ?, ?)`,
        [req.user.id, type, entityId, item.key, item.label, item.completed]
      );
    }
    db.exec('COMMIT');
  } catch (error) {
    db.exec('ROLLBACK');
    return res.status(500).json({ message: 'Could not save the document checklist.' });
  }

  return res.json({
    items: listForEntity(req.user.id, type, entityId),
    message: 'Document checklist saved.',
  });
}

export function toggle(req, res) {
  const type = validType(req.params.type);
  if (!type || !entityExists(type, req.params.id)) {
    return res.status(404).json({ message: 'Opportunity not found.' });
  }
  const key = String(req.body?.key || '').trim();
  if (!key) return res.status(422).json({ message: 'Document key is required.' });
  const label = String(req.body?.label || key).trim();
  const entityId = Number(req.params.id);
  const existing = get(
    `SELECT id, completed FROM document_checklists
     WHERE user_id = ? AND entity_type = ? AND entity_id = ? AND item_key = ?`,
    [req.user.id, type, entityId, key]
  );
  if (existing) {
    run('UPDATE document_checklists SET completed = ?, updated_at = datetime(\'now\') WHERE id = ?', [
      existing.completed ? 0 : 1,
      existing.id,
    ]);
  } else {
    run(
      `INSERT INTO document_checklists (user_id, entity_type, entity_id, item_key, label, completed)
       VALUES (?, ?, ?, ?, ?, 1)`,
      [req.user.id, type, entityId, key, label]
    );
  }
  return res.json({ items: listForEntity(req.user.id, type, entityId) });
}

export function remove(req, res) {
  const type = validType(req.params.type);
  if (!type) return res.status(404).json({ message: 'Opportunity not found.' });
  run(
    `DELETE FROM document_checklists
     WHERE user_id = ? AND entity_type = ? AND entity_id = ? AND item_key = ?`,
    [req.user.id, type, Number(req.params.id), req.params.key]
  );
  return res.json({ items: listForEntity(req.user.id, type, req.params.id) });
}
