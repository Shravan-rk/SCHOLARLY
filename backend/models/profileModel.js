import { get, run } from '../config/database.js';

function numberOrNull(value) {
  if (value === '' || value === null || value === undefined) return null;
  const n = Number(value);
  return Number.isFinite(n) ? n : null;
}

function truthy(value) {
  return value === true || value === 1 || value === 'true' || value === 'Yes' || value === 'yes';
}

function textOrNull(value) {
  if (value === null || value === undefined || value === '') return null;
  return typeof value === 'boolean' ? String(value) : value;
}

export function normalizeProfileInput(body = {}) {
  return {
    age: numberOrNull(body.age),
    gender: body.gender || null,
    state: body.state || null,
    district: body.district || null,
    category: body.category || null,
    education_level: body.educationLevel || null,
    course_name: body.courseName || null,
    college_name: body.collegeName || null,
    academic_year: body.academicYear || null,
    previous_percentage: numberOrNull(body.previousPercentage),
    academic_status: body.academicStatus || null,
    annual_income: numberOrNull(body.annualIncome),
    parent_occupation: body.parentOccupation || null,
    occupation: textOrNull(body.occupation),
    student_status: textOrNull(body.studentStatus),
    farmer_status: textOrNull(body.farmerStatus),
    residence: body.residence || null,
    disability: truthy(body.disability) ? 1 : 0,
    special_categories: JSON.stringify(
      Array.isArray(body.specialCategories)
        ? body.specialCategories.filter(Boolean)
        : String(body.specialCategories || '')
            .split(',')
            .map((s) => s.trim())
            .filter(Boolean)
    ),
  };
}

export function computeCompletion(row) {
  if (!row) return 0;
  const values = [
    row.age, row.gender, row.state, row.district, row.category, row.education_level,
    row.course_name, row.college_name, row.academic_year, row.previous_percentage,
    row.academic_status, row.annual_income, row.parent_occupation,
    row.occupation, row.student_status, row.farmer_status, row.residence,
  ];
  const filled = values.filter((v) => v !== null && v !== undefined && v !== '').length;
  const bonus = row.disability ? 1 : 0;
  return Math.round(((filled + bonus) / (values.length + 1)) * 100);
}

export function upsertProfile(userId, body) {
  const m = normalizeProfileInput(body);
  const existing = get('SELECT * FROM student_profiles WHERE user_id = ?', [userId]);

  if (existing) {
    run(
        `UPDATE student_profiles SET
          age = ?, gender = ?, state = ?, district = ?, category = ?, education_level = ?,
          course_name = ?, college_name = ?, academic_year = ?, previous_percentage = ?,
          academic_status = ?, annual_income = ?, parent_occupation = ?, occupation = ?,
          student_status = ?, farmer_status = ?, residence = ?,
          disability = ?, special_categories = ?, updated_at = datetime('now')
         WHERE user_id = ?`,
      [
        m.age, m.gender, m.state, m.district, m.category, m.education_level,
        m.course_name, m.college_name, m.academic_year, m.previous_percentage,
        m.academic_status, m.annual_income, m.parent_occupation, m.occupation,
        m.student_status, m.farmer_status, m.residence,
        m.disability, m.special_categories, userId,
      ]
    );
  } else {
    run(
      `INSERT INTO student_profiles
        (user_id, age, gender, state, district, category, education_level, course_name, college_name,
         academic_year, previous_percentage, academic_status, annual_income, parent_occupation, occupation,
         student_status, farmer_status, residence, disability, special_categories, updated_at)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, datetime('now'))`,
      [
        userId, m.age, m.gender, m.state, m.district, m.category, m.education_level,
        m.course_name, m.college_name, m.academic_year, m.previous_percentage, m.academic_status,
        m.annual_income, m.parent_occupation, m.occupation, m.student_status, m.farmer_status,
        m.residence, m.disability, m.special_categories,
      ]
    );
  }

  return get('SELECT * FROM student_profiles WHERE user_id = ?', [userId]);
}
