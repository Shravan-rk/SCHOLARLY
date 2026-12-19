const FIELD_ALIASES = {
  age: 'age',
  gender: 'gender',
  state: 'state',
  district: 'district',
  category: 'category',
  education_level: 'educationLevel',
  educationLevel: 'educationLevel',
  course_name: 'courseName',
  courseName: 'courseName',
  college_name: 'collegeName',
  collegeName: 'collegeName',
  academic_year: 'academicYear',
  academicYear: 'academicYear',
  percentage: 'previousPercentage',
  previous_percentage: 'previousPercentage',
  previousPercentage: 'previousPercentage',
  academic_status: 'academicStatus',
  academicStatus: 'academicStatus',
  income: 'annualIncome',
  annual_income: 'annualIncome',
  annualIncome: 'annualIncome',
  occupation: 'occupation',
  self_occupation: 'occupation',
  selfOccupation: 'occupation',
  parent_occupation: 'parentOccupation',
  parentOccupation: 'parentOccupation',
  student_status: 'studentStatus',
  studentStatus: 'studentStatus',
  farmer_status: 'farmerStatus',
  farmerStatus: 'farmerStatus',
  residence: 'residence',
  disability: 'disability',
  special_categories: 'specialCategories',
  specialCategories: 'specialCategories',
};

function normalizeString(value) {
  return String(value).trim().toLowerCase();
}

function isMissing(value) {
  return (
    value === null ||
    value === undefined ||
    value === '' ||
    (typeof value === 'number' && Number.isNaN(value))
  );
}

function asArray(value) {
  if (Array.isArray(value)) return value;
  if (value === null || value === undefined) return [];
  return [value];
}

function toFiniteNumber(value) {
  const n = Number(value);
  return Number.isFinite(n) ? n : null;
}

function formatValue(value) {
  if (Array.isArray(value)) return value.join(', ');
  if (typeof value === 'boolean') return value ? 'Yes' : 'No';
  return String(value);
}

function compareWithOperator(fieldValue, operator, expected) {
  switch (operator) {
    case 'eq':
      return normalizeString(fieldValue) === normalizeString(expected);
    case 'neq':
      return normalizeString(fieldValue) !== normalizeString(expected);
    case 'in':
      return asArray(expected).some((v) => normalizeString(v) === normalizeString(fieldValue));
    case 'not_in':
      return !asArray(expected).some((v) => normalizeString(v) === normalizeString(fieldValue));
    case 'lte': {
      const a = toFiniteNumber(fieldValue);
      const b = toFiniteNumber(expected);
      if (a === null || b === null) return null;
      return a <= b;
    }
    case 'gte': {
      const a = toFiniteNumber(fieldValue);
      const b = toFiniteNumber(expected);
      if (a === null || b === null) return null;
      return a >= b;
    }
    case 'gt': {
      const a = toFiniteNumber(fieldValue);
      const b = toFiniteNumber(expected);
      if (a === null || b === null) return null;
      return a > b;
    }
    case 'lt': {
      const a = toFiniteNumber(fieldValue);
      const b = toFiniteNumber(expected);
      if (a === null || b === null) return null;
      return a < b;
    }
    case 'includes':
      return asArray(fieldValue).some((v) => normalizeString(v) === normalizeString(expected));
    case 'truthy':
      return fieldValue === true || fieldValue === 1 || normalizeString(fieldValue) === 'true' || normalizeString(fieldValue) === 'yes';
    case 'falsy':
      return !(fieldValue === true || fieldValue === 1 || normalizeString(fieldValue) === 'true' || normalizeString(fieldValue) === 'yes');
    default:
      return null;
  }
}

/**
 * Evaluate a single criterion against a normalized profile.
 * Returns { status: 'pass' | 'fail' | 'unknown', actual, expected, reason }
 */
export function evaluateCriterion(profile, criterion) {
  const key = FIELD_ALIASES[criterion.field] || criterion.field;
  const actual = profile ? profile[key] : undefined;
  const expected = criterion.value;

  if (isMissing(actual)) {
    return {
      status: 'unknown',
      actual: null,
      expected,
      reason: `We need your ${criterion.field.replaceAll('_', ' ')} to confirm this condition.`,
    };
  }

  const result = compareWithOperator(actual, criterion.operator, expected);

  if (result === null) {
    return {
      status: 'unknown',
      actual,
      expected,
      reason: `Could not verify: ${criterion.label}`,
    };
  }

  if (result) {
    return {
      status: 'pass',
      actual,
      expected,
      reason: criterion.label,
    };
  }

  return {
    status: 'fail',
    actual,
    expected,
    reason: `${criterion.label} (your entry: ${formatValue(actual)})`,
  };
}

/**
 * Match a profile against a set of criteria.
 * Classification rules:
 *  - Any required criterion fails -> not_eligible
 *  - No required failure but a required/optional criterion is unknown or an
 *    optional criterion fails -> potentially_eligible (needs verification)
 *  - All required pass and all optional pass -> eligible
 */
export function matchEligibility(profile, criteria) {
  const evaluations = criteria.map((criterion) => ({
    criterion,
    ...evaluateCriterion(profile, criterion),
  }));

  const required = evaluations.filter((e) => e.criterion.required);
  const optional = evaluations.filter((e) => !e.criterion.required);

  const requiredFailures = required.filter((e) => e.status === 'fail');
  const requiredUnknown = required.filter((e) => e.status === 'unknown');
  const optionalIssues = optional.filter((e) => e.status !== 'pass');

  let status = 'eligible';
  if (requiredFailures.length > 0) status = 'not_eligible';
  else if (requiredUnknown.length > 0 || optionalIssues.length > 0) status = 'potentially_eligible';

  return {
    status,
    evaluations: evaluations.map((e) => ({
      field: e.criterion.field,
      operator: e.criterion.operator,
      label: e.criterion.label,
      required: !!e.criterion.required,
      status: e.status,
      actual: e.actual,
      expected: e.expected,
      reason: e.reason,
    })),
    matchedCount: required.filter((e) => e.status === 'pass').length,
    requiredCount: required.length,
    failedCount: requiredFailures.length,
    unknownCount: requiredUnknown.length,
  };
}

export const STATUS_META = {
  eligible: {
    label: 'Eligible based on entered details.',
    shortLabel: 'Likely eligible',
    description:
      'You appear to meet the listed conditions. Final eligibility is decided by the concerned government department.',
    guidance: 'Review the document checklist, then apply only through the official portal linked below.',
  },
  potentially_eligible: {
    label: 'Possibly eligible – verification required.',
    shortLabel: 'Verify details',
    description:
      'Some conditions could not be fully verified. Add the missing details and confirm the current rules on the official portal.',
    guidance: 'Update the missing profile fields or contact the department before applying.',
  },
  not_eligible: {
    label: 'Not eligible based on entered details.',
    shortLabel: 'Not matching',
    description:
      'One or more listed conditions are not met. Rules and exceptions can change, so confirm on the official portal.',
    guidance: 'Check related schemes, correct any entered details, or review the official eligibility rules.',
  },
};
