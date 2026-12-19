const COMPARE_KEY = 'scholarly_compare';
const MAX_COMPARE = 3;

function normalize(item) {
  return {
    type: item.type === 'scheme' ? 'scheme' : 'scholarship',
    id: item.id,
    name: item.name || '',
    department: item.department || '',
    category: item.category || '',
    benefit: item.benefit ?? item.amount ?? '',
    officialUrl: item.officialUrl || '',
    ...(item.eligibilitySummary ? { eligibilitySummary: item.eligibilitySummary } : {}),
  };
}

function read() {
  try {
    const raw = localStorage.getItem(COMPARE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return parsed
      .filter((item) => item && (item.type === 'scholarship' || item.type === 'scheme') && item.id !== undefined && item.id !== null)
      .map(normalize)
      .slice(0, MAX_COMPARE);
  } catch {
    return [];
  }
}

function write(items) {
  const next = items.slice(0, MAX_COMPARE);
  try {
    localStorage.setItem(COMPARE_KEY, JSON.stringify(next));
  } catch {}
  if (typeof window !== 'undefined') {
    window.dispatchEvent(new CustomEvent('comparechange', { detail: { items: next } }));
  }
  return next;
}

export function getCompareItems() {
  return read();
}

export function isCompared(type, id) {
  return read().some((item) => item.type === type && String(item.id) === String(id));
}

export function toggleCompare(item) {
  const current = read();
  if (!item || item.id === undefined || item.id === null) {
    return { ok: false, added: false, items: current, message: 'This item cannot be compared.' };
  }
  const existing = current.find((x) => x.type === item.type && String(x.id) === String(item.id));
  if (existing) {
    const next = current.filter((x) => x !== existing);
    write(next);
    return { ok: true, added: false, items: next };
  }
  if (current.length >= MAX_COMPARE) {
    return {
      ok: false,
      added: false,
      items: current,
      message: `You can compare up to ${MAX_COMPARE} items. Remove one before adding another.`,
    };
  }
  const next = [...current, normalize(item)];
  write(next);
  return { ok: true, added: true, items: next };
}

export function removeCompare(type, id) {
  const next = read().filter((item) => !(item.type === type && String(item.id) === String(id)));
  return write(next);
}

export function clearCompare() {
  return write([]);
}
