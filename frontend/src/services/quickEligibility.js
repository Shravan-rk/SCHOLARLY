const FIELD_MAP = {
  age: 'age',
  gender: 'gender',
  state: 'state',
  category: 'category',
  education_level: 'education',
  educationLevel: 'education',
  percentage: 'percentage',
  previous_percentage: 'percentage',
  income: 'income',
  annual_income: 'income',
  occupation: 'occupation',
  parent_occupation: 'parentOccupation',
  student_status: 'studentStatus',
  farmer_status: 'farmerStatus',
  residence: 'residence',
  disability: 'disability',
  special_categories: 'specialCategories',
};

const normalize = (value) => String(value ?? '').trim().toLowerCase();
const missing = (value) => value === null || value === undefined || value === '';

function asArray(value) {
  if (Array.isArray(value)) return value;
  return missing(value) ? [] : [value];
}

function compare(actual, operator, expected) {
  switch (operator) {
    case 'eq':
      return normalize(actual) === normalize(expected);
    case 'in':
      return asArray(expected).some((v) => normalize(v) === normalize(actual));
    case 'lte':
      return Number(actual) <= Number(expected);
    case 'gte':
      return Number(actual) >= Number(expected);
    case 'gt':
      return Number(actual) > Number(expected);
    case 'lt':
      return Number(actual) < Number(expected);
    case 'includes':
      return asArray(actual).some((v) => normalize(v) === normalize(expected));
    case 'truthy':
      return normalize(actual) === 'yes' || normalize(actual) === 'true' || actual === 1 || actual === true;
    case 'falsy':
      return !(normalize(actual) === 'yes' || normalize(actual) === 'true' || actual === 1 || actual === true);
    default:
      return null;
  }
}

export function matchesCriterionField(entity, fields, value) {
  if (missing(value)) return true;
  const keys = Array.isArray(fields) ? fields : [fields];
  return (entity?.criteria || []).some((criterion) => {
    if (!keys.includes(criterion.field)) return false;
    const result = compare(value, criterion.operator, criterion.value);
    return result === true;
  });
}

export function quickEligibilityStatus(entity, filters = {}) {
  const criteria = entity?.criteria || [];
  if (criteria.length === 0) return 'potentially_eligible';

  let hasUnknown = false;
  for (const criterion of criteria) {
    const key = FIELD_MAP[criterion.field] || criterion.field;
    const actual = filters[key];
    if (missing(actual)) {
      if (criterion.required) hasUnknown = true;
      continue;
    }
    const result = compare(actual, criterion.operator, criterion.value);
    if (result === null) {
      if (criterion.required) hasUnknown = true;
      continue;
    }
    if (!result && criterion.required) return 'not_eligible';
  }

  return hasUnknown ? 'potentially_eligible' : 'eligible';
}
