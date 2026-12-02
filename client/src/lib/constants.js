export const STATES = [
  'Andhra Pradesh', 'Arunachal Pradesh', 'Assam', 'Bihar', 'Chhattisgarh', 'Goa', 'Gujarat',
  'Haryana', 'Himachal Pradesh', 'Jharkhand', 'Karnataka', 'Kerala', 'Madhya Pradesh',
  'Maharashtra', 'Manipur', 'Meghalaya', 'Mizoram', 'Nagaland', 'Odisha', 'Punjab',
  'Rajasthan', 'Sikkim', 'Tamil Nadu', 'Telangana', 'Tripura', 'Uttar Pradesh', 'Uttarakhand',
  'West Bengal', 'Andaman and Nicobar Islands', 'Chandigarh', 'Dadra and Nagar Haveli and Daman and Diu',
  'Delhi', 'Jammu and Kashmir', 'Ladakh', 'Lakshadweep', 'Puducherry',
];

export const CATEGORIES = ['General', 'OBC', 'SC', 'ST', 'EWS', 'Minority'];

export const EDUCATION_LEVELS = [
  'Class 9', 'Class 10', 'Class 11', 'Class 12', 'ITI', 'Diploma', 'Undergraduate', 'Postgraduate',
];

export const GENDERS = ['Male', 'Female', 'Other'];

export const RESIDENCE_TYPES = ['Rural', 'Urban'];

export const OCCUPATIONS = [
  'Farmer', 'Government Employee', 'Private Employee', 'Business', 'Self-employed',
  'Artisan', 'Daily Wage Worker', 'Unemployed', 'Other',
];

export const ACADEMIC_STATUS = ['Pursuing', 'Completed', 'Discontinued'];

export const SCHEME_CATEGORIES = [
  'Education and Scholarships',
  'Farmer Welfare',
  'Women Empowerment',
  'Employment and Skill Development',
  'Financial Assistance',
  'Social Welfare',
  'Health and Family Welfare',
];

export const STATUS_META = {
  eligible: {
    label: 'Eligible',
    short: 'Eligible',
    description: 'All configured eligibility conditions are met based on the details you provided.',
    badge: 'bg-emerald-50 text-emerald-700 border-emerald-200',
    dot: 'bg-emerald-500',
    ring: 'ring-emerald-200',
    icon: 'check',
  },
  potentially_eligible: {
    label: 'Potentially Eligible',
    short: 'Potential',
    description: 'Some conditions could not be fully verified. Please review the notes and confirm with the official source.',
    badge: 'bg-amber-50 text-amber-700 border-amber-200',
    dot: 'bg-amber-500',
    ring: 'ring-amber-200',
    icon: 'help',
  },
  not_eligible: {
    label: 'Not Eligible',
    short: 'Not eligible',
    description: 'One or more required conditions are not met based on the details you provided.',
    badge: 'bg-rose-50 text-rose-700 border-rose-200',
    dot: 'bg-rose-500',
    ring: 'ring-rose-200',
    icon: 'x',
  },
};

export const CRITERIA_FIELDS = [
  { value: 'age', label: 'Age' },
  { value: 'gender', label: 'Gender' },
  { value: 'state', label: 'State' },
  { value: 'category', label: 'Category' },
  { value: 'education_level', label: 'Education level' },
  { value: 'percentage', label: 'Previous percentage' },
  { value: 'income', label: 'Annual family income' },
  { value: 'parent_occupation', label: 'Parent occupation' },
  { value: 'residence', label: 'Residence' },
  { value: 'disability', label: 'Disability status' },
];

export const CRITERIA_OPERATORS = [
  { value: 'eq', label: 'equals' },
  { value: 'in', label: 'is one of' },
  { value: 'lte', label: 'less than or equal to' },
  { value: 'gte', label: 'greater than or equal to' },
  { value: 'includes', label: 'includes' },
  { value: 'truthy', label: 'is true' },
];

export function formatINR(value) {
  if (value === null || value === undefined || value === '') return '—';
  const n = Number(value);
  if (!Number.isFinite(n)) return String(value);
  return `₹${n.toLocaleString('en-IN')}`;
}

export function formatDate(value) {
  if (!value) return null;
  const d = new Date(value);
  if (Number.isNaN(d.getTime())) return value;
  return d.toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' });
}
