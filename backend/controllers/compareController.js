import { get } from '../config/database.js';
import { serializeScholarship, serializeScheme } from '../models/serializers.js';

function loadItem(type, id) {
  const numericId = Number(id);
  if (!Number.isInteger(numericId)) return null;
  if (type === 'scholarship') {
    const row = get('SELECT * FROM scholarships WHERE id = ?', [numericId]);
    if (!row) return null;
    const item = serializeScholarship(row);
    return {
      type,
      id: item.id,
      name: item.name,
      department: item.department,
      category: item.categories?.[0] || 'Scholarship',
      scope: item.scope,
      benefit: item.amount || 'See official portal',
      eligibilitySummary: item.eligibilitySummary,
      documents: item.documents,
      officialUrl: item.officialUrl,
    };
  }
  if (type === 'scheme') {
    const row = get('SELECT * FROM government_schemes WHERE id = ?', [numericId]);
    if (!row) return null;
    const item = serializeScheme(row);
    return {
      type,
      id: item.id,
      name: item.name,
      department: item.department,
      category: item.category,
      scope: item.scope,
      benefit: item.benefits || 'See official portal',
      eligibilitySummary: item.eligibilitySummary,
      documents: item.documents,
      officialUrl: item.officialUrl,
    };
  }
  return null;
}

function compareItems(items, res) {
  const requested = Array.isArray(items) ? items.slice(0, 3) : [];
  const resolved = requested.map((item) => loadItem(item?.type, item?.id)).filter(Boolean);
  if (resolved.length === 0) {
    return res.status(422).json({ message: 'No valid scholarships or schemes were provided for comparison.' });
  }
  return res.json({
    items: resolved,
    rows: [
      { label: 'Type', key: 'type' },
      { label: 'Department', key: 'department' },
      { label: 'Category', key: 'category' },
      { label: 'Scope', key: 'scope' },
      { label: 'Benefit / amount', key: 'benefit' },
      { label: 'Eligibility summary', key: 'eligibilitySummary' },
      { label: 'Documents', key: 'documents' },
      { label: 'Official link', key: 'officialUrl' },
    ],
  });
}

export function compare(req, res) {
  return compareItems(req.body?.items, res);
}

export function compareQuery(req, res) {
  const raw = Array.isArray(req.query.items)
    ? req.query.items
    : String(req.query.items || '').split(',');
  const items = raw
    .filter(Boolean)
    .map((value) => {
      const [type, id] = String(value).split(':');
      return { type, id };
    });
  return compareItems(items, res);
}
