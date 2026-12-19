import { parseJson } from '../config/database.js';

export function serializeScholarship(row) {
  if (!row) return null;
  return {
    id: row.id,
    name: row.name,
    department: row.department,
    scope: row.scope,
    description: row.description,
    amount: row.amount,
    eligibilitySummary: row.eligibility_summary,
    documents: parseJson(row.documents, []),
    openDate: row.open_date,
    closeDate: row.close_date,
    officialUrl: row.official_url,
    educationLevels: parseJson(row.education_levels, []),
    categories: parseJson(row.categories, []),
    maxIncome: row.max_income,
    gender: row.gender,
    states: parseJson(row.states, []),
    verified: !!row.verified,
    dataSource: row.data_source,
    featured: !!row.featured,
    createdAt: row.created_at,
  };
}

export function serializeScheme(row) {
  if (!row) return null;
  return {
    id: row.id,
    name: row.name,
    department: row.department,
    category: row.category,
    scope: row.scope,
    description: row.description,
    benefits: row.benefits,
    eligibilitySummary: row.eligibility_summary,
    documents: parseJson(row.documents, []),
    applicationProcess: row.application_process,
    officialUrl: row.official_url,
    verified: !!row.verified,
    dataSource: row.data_source,
    featured: !!row.featured,
    createdAt: row.created_at,
  };
}

export function serializeCriteria(row) {
  if (!row) return null;
  return {
    id: row.id,
    entityType: row.entity_type,
    entityId: row.entity_id,
    field: row.field,
    operator: row.operator,
    value: parseJson(row.value, row.value),
    label: row.label,
    required: !!row.required,
  };
}

export function serializeProfile(row) {
  if (!row) return null;
  return {
    age: row.age,
    gender: row.gender,
    state: row.state,
    district: row.district,
    category: row.category,
    educationLevel: row.education_level,
    courseName: row.course_name,
    collegeName: row.college_name,
    academicYear: row.academic_year,
    previousPercentage: row.previous_percentage,
    academicStatus: row.academic_status,
    annualIncome: row.annual_income,
    parentOccupation: row.parent_occupation,
    occupation: row.occupation,
    studentStatus: row.student_status,
    farmerStatus: row.farmer_status,
    residence: row.residence,
    disability: !!row.disability,
    specialCategories: parseJson(row.special_categories, []),
    updatedAt: row.updated_at,
  };
}
