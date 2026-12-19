import { db, run, get, isSeeded } from '../config/database.js';
import { hashPassword } from './authService.js';

export const UNVERIFIED_NOTE =
  'Demonstration entry. Details are summarised from widely published information about the scheme and must be verified on the official government portal before applying.';

function iso(daysFromNow) {
  const d = new Date();
  d.setDate(d.getDate() + daysFromNow);
  return d.toISOString().slice(0, 10);
}

export const scholarships = [
  {
    name: 'Central Sector Scheme of Scholarship for College and University Students',
    department: 'Ministry of Education',
    scope: 'Central',
    description:
      'A merit-based scholarship for meritorious students from low-income families pursuing higher education after Class 12.',
    amount: 'As per official guidelines',
    eligibilitySummary:
      'Meritorious students in the top percentile of their Class 12 board, from families with limited income, pursuing a recognised college or university course.',
    documents: ['Class 12 marksheet', 'Income certificate', 'Bank account details', 'Aadhaar', 'College bonafide certificate'],
    openDate: null,
    closeDate: null,
    officialUrl: 'https://scholarships.gov.in',
    educationLevels: ['Class 12', 'Undergraduate', 'Postgraduate'],
    categories: ['General', 'OBC', 'SC', 'ST', 'EWS', 'Minority'],
    maxIncome: 450000,
    gender: 'Any',
    states: ['All'],
    featured: 1,
    criteria: [
      { field: 'education_level', operator: 'in', value: ['Class 12', 'Undergraduate', 'Postgraduate'], label: 'Enrolled at Class 12, undergraduate or postgraduate level', required: 1 },
      { field: 'annual_income', operator: 'lte', value: 450000, label: 'Annual family income within the configured limit', required: 1 },
      { field: 'previous_percentage', operator: 'gte', value: 80, label: 'Strong previous academic performance (demo threshold: 80%)', required: 1 },
    ],
  },
  {
    name: 'Post Matric Scholarship for Scheduled Caste Students',
    department: 'Ministry of Social Justice & Empowerment',
    scope: 'Central',
    description:
      'Financial assistance to Scheduled Caste students studying at post-matriculation or post-secondary stages.',
    amount: 'Tuition and maintenance support (see official portal)',
    eligibilitySummary:
      'Students belonging to Scheduled Caste category, studying after Class 10, with family income within the prescribed limit.',
    documents: ['Caste certificate', 'Income certificate', 'Previous marksheet', 'Bank details', 'Aadhaar'],
    openDate: null,
    closeDate: null,
    officialUrl: 'https://scholarships.gov.in',
    educationLevels: ['Diploma', 'Undergraduate', 'Postgraduate'],
    categories: ['SC'],
    maxIncome: 250000,
    gender: 'Any',
    states: ['All'],
    featured: 1,
    criteria: [
      { field: 'category', operator: 'eq', value: 'SC', label: 'Applicant belongs to the Scheduled Caste category', required: 1 },
      { field: 'education_level', operator: 'in', value: ['Diploma', 'Undergraduate', 'Postgraduate'], label: 'Pursuing post-matriculation education', required: 1 },
      { field: 'annual_income', operator: 'lte', value: 250000, label: 'Annual family income within the configured limit', required: 1 },
    ],
  },
  {
    name: 'Post Matric Scholarship for Scheduled Tribe Students',
    department: 'Ministry of Tribal Affairs',
    scope: 'Central',
    description:
      'Scholarship support for Scheduled Tribe students pursuing post-matriculation courses.',
    amount: 'Tuition and maintenance support (see official portal)',
    eligibilitySummary:
      'Students belonging to Scheduled Tribe category, studying after Class 10, with family income within the prescribed limit.',
    documents: ['ST certificate', 'Income certificate', 'Previous marksheet', 'Bank details', 'Aadhaar'],
    openDate: null,
    closeDate: null,
    officialUrl: 'https://scholarships.gov.in',
    educationLevels: ['Diploma', 'Undergraduate', 'Postgraduate'],
    categories: ['ST'],
    maxIncome: 250000,
    gender: 'Any',
    states: ['All'],
    featured: 0,
    criteria: [
      { field: 'category', operator: 'eq', value: 'ST', label: 'Applicant belongs to the Scheduled Tribe category', required: 1 },
      { field: 'education_level', operator: 'in', value: ['Diploma', 'Undergraduate', 'Postgraduate'], label: 'Pursuing post-matriculation education', required: 1 },
      { field: 'annual_income', operator: 'lte', value: 250000, label: 'Annual family income within the configured limit', required: 1 },
    ],
  },
  {
    name: 'Pre Matric Scholarship for SC/ST Students',
    department: 'Ministry of Social Justice & Empowerment',
    scope: 'Central',
    description:
      'Scholarship for Scheduled Caste and Scheduled Tribe students studying in Classes 9 and 10.',
    amount: 'As per official guidelines',
    eligibilitySummary:
      'SC/ST students in Classes 9 or 10 with family income within the prescribed limit.',
    documents: ['Caste certificate', 'Income certificate', 'School bonafide certificate', 'Bank details'],
    openDate: null,
    closeDate: null,
    officialUrl: 'https://scholarships.gov.in',
    educationLevels: ['Class 9', 'Class 10'],
    categories: ['SC', 'ST'],
    maxIncome: 250000,
    gender: 'Any',
    states: ['All'],
    featured: 0,
    criteria: [
      { field: 'category', operator: 'in', value: ['SC', 'ST'], label: 'Applicant belongs to SC or ST category', required: 1 },
      { field: 'education_level', operator: 'in', value: ['Class 9', 'Class 10'], label: 'Studying in Class 9 or Class 10', required: 1 },
      { field: 'annual_income', operator: 'lte', value: 250000, label: 'Annual family income within the configured limit', required: 1 },
    ],
  },
  {
    name: 'PM YASASVI Scholarship',
    department: 'Ministry of Social Justice & Empowerment',
    scope: 'Central',
    description:
      'Scholarship for students from Other Backward Classes, Economically Backward Classes and De-notified Tribes.',
    amount: 'As per official guidelines',
    eligibilitySummary:
      'OBC/EBC/DNT students in the identified classes with family income within the prescribed limit.',
    documents: ['Caste/EWS certificate', 'Income certificate', 'Previous marksheet', 'Bank details', 'Aadhaar'],
    openDate: null,
    closeDate: null,
    officialUrl: 'https://scholarships.gov.in',
    educationLevels: ['Class 9', 'Class 11', 'Undergraduate'],
    categories: ['OBC', 'EWS'],
    maxIncome: 250000,
    gender: 'Any',
    states: ['All'],
    featured: 1,
    criteria: [
      { field: 'category', operator: 'in', value: ['OBC', 'EWS'], label: 'Applicant belongs to OBC or EWS category', required: 1 },
      { field: 'education_level', operator: 'in', value: ['Class 9', 'Class 11', 'Undergraduate'], label: 'Studying in an eligible class or level', required: 1 },
      { field: 'annual_income', operator: 'lte', value: 250000, label: 'Annual family income within the configured limit', required: 1 },
    ],
  },
  {
    name: 'National Means-cum-Merit Scholarship (NMMSS)',
    department: 'Ministry of Education',
    scope: 'Central',
    description:
      'Scholarship to encourage meritorious students from economically weaker sections to continue education at the secondary stage.',
    amount: 'As per official guidelines',
    eligibilitySummary:
      'Meritorious Class 9 students from low-income families studying in government or local body schools.',
    documents: ['Class 8 marksheet', 'Income certificate', 'School certificate', 'Bank details'],
    openDate: null,
    closeDate: null,
    officialUrl: 'https://scholarships.gov.in',
    educationLevels: ['Class 9'],
    categories: ['General', 'OBC', 'SC', 'ST', 'EWS', 'Minority'],
    maxIncome: 350000,
    gender: 'Any',
    states: ['All'],
    featured: 0,
    criteria: [
      { field: 'education_level', operator: 'eq', value: 'Class 9', label: 'Currently studying in Class 9', required: 1 },
      { field: 'annual_income', operator: 'lte', value: 350000, label: 'Annual family income within the configured limit', required: 1 },
      { field: 'previous_percentage', operator: 'gte', value: 55, label: 'Minimum academic performance (demo threshold: 55%)', required: 1 },
    ],
  },
  {
    name: 'AICTE Pragati Scholarship for Girls',
    department: 'All India Council for Technical Education (AICTE)',
    scope: 'Central',
    description:
      'Scholarship to support girl students pursuing technical education at AICTE-approved institutions.',
    amount: 'As per official guidelines',
    eligibilitySummary:
      'Girl students admitted to a technical degree or diploma programme at an AICTE-approved institution, with family income within the prescribed limit.',
    documents: ['Admission proof', 'Income certificate', 'Previous marksheet', 'Bank details', 'Aadhaar'],
    openDate: null,
    closeDate: null,
    officialUrl: 'https://www.aicte-india.org',
    educationLevels: ['Diploma', 'Undergraduate'],
    categories: ['General', 'OBC', 'SC', 'ST', 'EWS', 'Minority'],
    maxIncome: 800000,
    gender: 'Female',
    states: ['All'],
    featured: 1,
    criteria: [
      { field: 'gender', operator: 'eq', value: 'Female', label: 'Applicant is a girl student', required: 1 },
      { field: 'education_level', operator: 'in', value: ['Diploma', 'Undergraduate'], label: 'Pursuing a technical diploma or degree', required: 1 },
      { field: 'annual_income', operator: 'lte', value: 800000, label: 'Annual family income within the configured limit', required: 1 },
    ],
  },
  {
    name: 'AICTE Saksham Scholarship for Differently Abled Students',
    department: 'All India Council for Technical Education (AICTE)',
    scope: 'Central',
    description:
      'Scholarship to encourage differently abled students to pursue technical education.',
    amount: 'As per official guidelines',
    eligibilitySummary:
      'Students with a specified disability pursuing a technical degree or diploma at an AICTE-approved institution.',
    documents: ['Disability certificate', 'Admission proof', 'Income certificate', 'Bank details', 'Aadhaar'],
    openDate: null,
    closeDate: null,
    officialUrl: 'https://www.aicte-india.org',
    educationLevels: ['Diploma', 'Undergraduate'],
    categories: ['General', 'OBC', 'SC', 'ST', 'EWS', 'Minority'],
    maxIncome: 800000,
    gender: 'Any',
    states: ['All'],
    featured: 0,
    criteria: [
      { field: 'disability', operator: 'truthy', value: true, label: 'Applicant has a specified disability', required: 1 },
      { field: 'education_level', operator: 'in', value: ['Diploma', 'Undergraduate'], label: 'Pursuing a technical diploma or degree', required: 1 },
      { field: 'annual_income', operator: 'lte', value: 800000, label: 'Annual family income within the configured limit', required: 1 },
    ],
  },
  {
    name: 'Karnataka e-PASS Post Matric Scholarship',
    department: 'Government of Karnataka – e-PASS',
    scope: 'Karnataka',
    description:
      'Karnataka state scholarship and fee-reimbursement support for students from eligible categories studying after matriculation.',
    amount: 'Fee reimbursement and maintenance support (see official portal)',
    eligibilitySummary:
      'Karnataka students from eligible social categories pursuing post-matric courses, with family income within the state-prescribed limit.',
    documents: ['Karnataka domicile proof', 'Caste certificate', 'Income certificate', 'Previous marksheet', 'Bank details'],
    openDate: null,
    closeDate: null,
    officialUrl: 'https://karepass.cgg.gov.in',
    educationLevels: ['Class 11', 'Class 12', 'Diploma', 'Undergraduate', 'Postgraduate'],
    categories: ['SC', 'ST', 'OBC'],
    maxIncome: 250000,
    gender: 'Any',
    states: ['Karnataka'],
    featured: 1,
    criteria: [
      { field: 'state', operator: 'eq', value: 'Karnataka', label: 'Applicant is a Karnataka student', required: 1 },
      { field: 'category', operator: 'in', value: ['SC', 'ST', 'OBC'], label: 'Belongs to an eligible social category', required: 1 },
      { field: 'education_level', operator: 'in', value: ['Class 11', 'Class 12', 'Diploma', 'Undergraduate', 'Postgraduate'], label: 'Pursuing post-matriculation education', required: 1 },
      { field: 'annual_income', operator: 'lte', value: 250000, label: 'Annual family income within the state-prescribed limit', required: 1 },
    ],
  },
  {
    name: 'Karnataka Vidyasiri Food & Accommodation Assistance',
    department: 'Government of Karnataka – Social Welfare Department',
    scope: 'Karnataka',
    description:
      'Food and accommodation assistance for eligible Karnataka students residing in hostels while pursuing higher education.',
    amount: 'Monthly maintenance assistance (see official portal)',
    eligibilitySummary:
      'Karnataka students from eligible categories, staying in hostels, with family income within the state-prescribed limit.',
    documents: ['Karnataka domicile proof', 'Caste certificate', 'Income certificate', 'Hostel certificate', 'Bank details'],
    openDate: null,
    closeDate: null,
    officialUrl: 'https://karepass.cgg.gov.in',
    educationLevels: ['Diploma', 'Undergraduate', 'Postgraduate'],
    categories: ['SC', 'ST'],
    maxIncome: 250000,
    gender: 'Any',
    states: ['Karnataka'],
    featured: 0,
    criteria: [
      { field: 'state', operator: 'eq', value: 'Karnataka', label: 'Applicant is a Karnataka student', required: 1 },
      { field: 'category', operator: 'in', value: ['SC', 'ST'], label: 'Belongs to SC or ST category', required: 1 },
      { field: 'annual_income', operator: 'lte', value: 250000, label: 'Annual family income within the state-prescribed limit', required: 1 },
    ],
  },
  {
    name: 'Karnataka Raitha Vidyanidhi Scholarship',
    department: 'Government of Karnataka – Agriculture Department',
    scope: 'Karnataka',
    description:
      'Scholarship support for the children of farmers in Karnataka pursuing higher education.',
    amount: 'As per official guidelines',
    eligibilitySummary:
      "Karnataka students whose parent/guardian is a farmer, with family income within the state-prescribed limit.",
    documents: ['Farmer certificate / RTC', 'Karnataka domicile proof', 'Income certificate', 'Previous marksheet', 'Bank details'],
    openDate: null,
    closeDate: null,
    officialUrl: 'https://karepass.cgg.gov.in',
    educationLevels: ['Diploma', 'Undergraduate', 'Postgraduate'],
    categories: ['General', 'OBC', 'SC', 'ST', 'EWS', 'Minority'],
    maxIncome: 250000,
    gender: 'Any',
    states: ['Karnataka'],
    featured: 1,
    criteria: [
      { field: 'state', operator: 'eq', value: 'Karnataka', label: 'Applicant is a Karnataka student', required: 1 },
      { field: 'parent_occupation', operator: 'eq', value: 'Farmer', label: "Parent/guardian's occupation is farming", required: 1 },
      { field: 'annual_income', operator: 'lte', value: 250000, label: 'Annual family income within the state-prescribed limit', required: 1 },
    ],
  },
  {
    name: 'Minority Pre/Post Matric Scholarship',
    department: 'Ministry of Minority Affairs',
    scope: 'Central',
    description:
      'Scholarship support for students belonging to notified minority communities pursuing school or higher education.',
    amount: 'As per official guidelines',
    eligibilitySummary:
      'Students from notified minority communities with family income within the prescribed limit.',
    documents: ['Minority community certificate', 'Income certificate', 'Previous marksheet', 'Bank details', 'Aadhaar'],
    openDate: null,
    closeDate: null,
    officialUrl: 'https://scholarships.gov.in',
    educationLevels: ['Class 9', 'Class 10', 'Class 11', 'Class 12', 'Diploma', 'Undergraduate', 'Postgraduate'],
    categories: ['Minority'],
    maxIncome: 200000,
    gender: 'Any',
    states: ['All'],
    featured: 0,
    criteria: [
      { field: 'category', operator: 'eq', value: 'Minority', label: 'Applicant belongs to a notified minority community', required: 1 },
      { field: 'annual_income', operator: 'lte', value: 200000, label: 'Annual family income within the configured limit', required: 1 },
    ],
  },
  {
    name: 'Karnataka Post-Matric Scholarship (SSP)',
    department: 'Government of Karnataka – State Scholarship Portal (SSP)',
    scope: 'Karnataka',
    description:
      'Karnataka State Scholarship Portal (SSP) applications for post-matriculation scholarships (Class 11 and above) listed by the state welfare departments.',
    amount: 'As per the official SSP scheme guidelines',
    eligibilitySummary:
      'Karnataka students from categories notified on the SSP portal studying at post-matriculation levels, subject to the income and document conditions published for the chosen scheme.',
    documents: ['SSP registration / application number', 'Karnataka domicile proof', 'Caste or community certificate', 'Income certificate', 'Previous marksheet', 'Bank account details'],
    openDate: null,
    closeDate: null,
    officialUrl: 'https://ssp.karnataka.gov.in/',
    educationLevels: ['Class 11', 'Class 12', 'ITI', 'Diploma', 'Undergraduate', 'Postgraduate'],
    categories: ['SC', 'ST', 'OBC', 'Minority'],
    maxIncome: null,
    gender: 'Any',
    states: ['Karnataka'],
    featured: 1,
    criteria: [
      { field: 'state', operator: 'eq', value: 'Karnataka', label: 'Applicant is a Karnataka student', required: 1 },
      { field: 'education_level', operator: 'in', value: ['Class 11', 'Class 12', 'ITI', 'Diploma', 'Undergraduate', 'Postgraduate'], label: 'Post-matriculation study (Class 11 and above)', required: 1 },
      { field: 'category', operator: 'in', value: ['SC', 'ST', 'OBC', 'Minority'], label: 'Belongs to a category notified on the SSP portal', required: 1 },
      { field: 'annual_income', operator: 'gte', value: 0, label: 'Optional: family income must be within the limit published for the chosen SSP scheme (verify on the official portal)', required: 0 },
    ],
  },
  {
    name: 'Karnataka Pre-Matric Scholarship (SSP)',
    department: 'Government of Karnataka – State Scholarship Portal (SSP)',
    scope: 'Karnataka',
    description:
      'Karnataka State Scholarship Portal (SSP) applications for pre-matriculation scholarships covering Classes 1 to 10, as listed by the state welfare departments.',
    amount: 'As per the official SSP scheme guidelines',
    eligibilitySummary:
      'Karnataka students studying in Classes 1 to 10 in categories notified on the SSP portal, subject to the income and document conditions published for the chosen scheme.',
    documents: ['SSP registration / application number', 'Karnataka domicile proof', 'Caste or community certificate', 'Income certificate if prescribed', 'School bonafide certificate', 'Bank account details'],
    openDate: null,
    closeDate: null,
    officialUrl: 'https://ssp.karnataka.gov.in/',
    educationLevels: ['Class 1', 'Class 2', 'Class 3', 'Class 4', 'Class 5', 'Class 6', 'Class 7', 'Class 8', 'Class 9', 'Class 10'],
    categories: ['SC', 'ST', 'OBC', 'Minority'],
    maxIncome: null,
    gender: 'Any',
    states: ['Karnataka'],
    featured: 1,
    criteria: [
      { field: 'state', operator: 'eq', value: 'Karnataka', label: 'Applicant is a Karnataka student', required: 1 },
      { field: 'education_level', operator: 'in', value: ['Class 1', 'Class 2', 'Class 3', 'Class 4', 'Class 5', 'Class 6', 'Class 7', 'Class 8', 'Class 9', 'Class 10'], label: 'Pre-matriculation study (Classes 1 to 10)', required: 1 },
      { field: 'category', operator: 'in', value: ['SC', 'ST', 'OBC', 'Minority'], label: 'Belongs to a category notified for a pre-matric SSP scheme', required: 1 },
      { field: 'annual_income', operator: 'gte', value: 0, label: 'Optional: family income must be within the limit published for the chosen pre-matric SSP scheme (verify on the official portal)', required: 0 },
    ],
  },
];

export const schemes = [
  {
    name: 'Pradhan Mantri Kisan Samman Nidhi (PM-KISAN)',
    department: 'Ministry of Agriculture & Farmers Welfare',
    category: 'Farmer Welfare',
    scope: 'Central',
    description:
      'Direct income support to eligible landholding farmer families across the country.',
    benefits: 'Direct income support paid in three annual instalments (see official portal for the current amount).',
    eligibilitySummary: 'Landholding farmer families, subject to exclusion criteria defined by the scheme.',
    documents: ['Aadhaar', 'Land records', 'Bank account details'],
    applicationProcess:
      'Register through the official PM-KISAN portal or a Common Service Centre, then complete e-KYC and land verification.',
    officialUrl: 'https://pmkisan.gov.in',
    featured: 1,
    criteria: [
      { field: 'parent_occupation', operator: 'eq', value: 'Farmer', label: 'Occupation is farming', required: 1 },
      { field: 'residence', operator: 'in', value: ['Rural', 'Urban'], label: 'Residence is in India', required: 0 },
    ],
  },
  {
    name: 'Ayushman Bharat Pradhan Mantri Jan Arogya Yojana (PM-JAY)',
    department: 'Ministry of Health & Family Welfare',
    category: 'Health and Family Welfare',
    scope: 'Central',
    description:
      'Health assurance scheme providing cashless secondary and tertiary care hospitalisation support to eligible families.',
    benefits: 'Health cover per eligible family per year as per scheme guidelines, with cashless treatment at empanelled hospitals.',
    eligibilitySummary:
      'Eligible families identified through socio-economic criteria and the scheme database.',
    documents: ['Aadhaar', 'Ration card / eligibility proof', 'Mobile number'],
    applicationProcess: 'Check eligibility on the PM-JAY portal and obtain an Ayushman Card through a Common Service Centre or empanelled hospital.',
    officialUrl: 'https://pmjay.gov.in',
    featured: 1,
    criteria: [
      { field: 'annual_income', operator: 'lte', value: 500000, label: 'Low-income household (demo threshold: annual income up to ₹5,00,000)', required: 1 },
    ],
  },
  {
    name: 'PM Vishwakarma',
    department: 'Ministry of Micro, Small & Medium Enterprises',
    category: 'Employment and Skill Development',
    scope: 'Central',
    description:
      'Support for traditional artisans and craftspeople, including skill training, toolkit incentives and collateral-free credit.',
    benefits: 'Skill training, toolkit incentive, and access to collateral-free credit as per scheme guidelines.',
    eligibilitySummary:
      'Traditional artisans and craftspeople engaged in one of the notified trades, aged 18 or above.',
    documents: ['Aadhaar', 'Bank account details', 'Proof of trade/occupation', 'Mobile number'],
    applicationProcess: 'Register at the nearest Common Service Centre or through the official PM Vishwakarma portal.',
    officialUrl: 'https://pmvishwakarma.gov.in',
    featured: 0,
    criteria: [
      { field: 'age', operator: 'gte', value: 18, label: 'Applicant is 18 years or older', required: 1 },
      { field: 'parent_occupation', operator: 'in', value: ['Artisan', 'Self-employed', 'Other'], label: 'Engaged in an artisan or craft trade', required: 0 },
    ],
  },
  {
    name: 'Sukanya Samriddhi Yojana',
    department: 'Ministry of Finance / India Post',
    category: 'Women Empowerment',
    scope: 'Central',
    description:
      'A small savings scheme for a girl child that helps build a fund for education and marriage expenses.',
    benefits: 'Attractive interest rate and tax benefits as per scheme rules (see official portal for current rates).',
    eligibilitySummary: 'A girl child below the prescribed age can have an account opened by a parent or guardian.',
    documents: ["Girl child's birth certificate", "Guardian's identity proof", 'Address proof', 'Photograph'],
    applicationProcess: 'Open an account at a post office or authorised bank branch with the required documents.',
    officialUrl: 'https://www.indiapost.gov.in',
    featured: 1,
    criteria: [
      { field: 'gender', operator: 'eq', value: 'Female', label: 'Beneficiary is a girl child', required: 1 },
      { field: 'age', operator: 'lte', value: 10, label: 'Girl child is within the eligible age for opening an account', required: 1 },
    ],
  },
  {
    name: 'Beti Bachao Beti Padhao',
    department: 'Ministry of Women & Child Development',
    category: 'Women Empowerment',
    scope: 'Central',
    description:
      'A national initiative to improve the survival, protection and education of the girl child.',
    benefits: 'Awareness, advocacy and convergence support for girl-child education and welfare (see official portal).',
    eligibilitySummary: 'Broadly targeted at girl children and their families; specific benefits vary by component and state.',
    documents: ['As required by the specific component or state programme'],
    applicationProcess: 'Connect with the local Women & Child Development office or district administration for available components.',
    officialUrl: 'https://wcd.nic.in',
    featured: 0,
    criteria: [
      { field: 'gender', operator: 'eq', value: 'Female', label: 'Beneficiary is a girl child', required: 1 },
    ],
  },
  {
    name: 'Mahatma Gandhi National Rural Employment Guarantee Act (MGNREGA)',
    department: 'Ministry of Rural Development',
    category: 'Employment and Skill Development',
    scope: 'Central',
    description:
      'Guarantees at least 100 days of wage employment in a financial year to rural households whose adult members volunteer to do unskilled manual work.',
    benefits: 'Wage employment for eligible rural households as per the Act and applicable wage rates.',
    eligibilitySummary: 'Rural households with adult members willing to do unskilled manual work.',
    documents: ['Aadhaar', 'Ration card', 'Photograph', 'Bank account details', 'Residence proof'],
    applicationProcess: 'Apply for a Job Card at the local Gram Panchayat, then request work as per the Act.',
    officialUrl: 'https://nrega.nic.in',
    featured: 0,
    criteria: [
      { field: 'residence', operator: 'eq', value: 'Rural', label: 'Rural household', required: 1 },
      { field: 'age', operator: 'gte', value: 18, label: 'Applicant is an adult (18+)', required: 1 },
    ],
  },
  {
    name: 'Pradhan Mantri Kaushal Vikas Yojana (PMKVY)',
    department: 'Ministry of Skill Development & Entrepreneurship',
    category: 'Employment and Skill Development',
    scope: 'Central',
    description:
      'A flagship skill development scheme offering short-term training and certification to improve employability.',
    benefits: 'Free short-term skill training, assessment and certification, and placement support.',
    eligibilitySummary: 'Youth seeking skill training, generally aged 15 and above, subject to course-specific requirements.',
    documents: ['Aadhaar', 'Educational certificates (if any)', 'Bank account details', 'Photograph'],
    applicationProcess: 'Find a nearby training centre and enrol through the official Skill India portal.',
    officialUrl: 'https://www.skillindiadigital.gov.in',
    featured: 1,
    criteria: [
      { field: 'age', operator: 'gte', value: 15, label: 'Applicant is 15 years or older', required: 1 },
    ],
  },
  {
    name: 'National Apprenticeship Promotion Scheme (NAPS)',
    department: 'Ministry of Skill Development & Entrepreneurship',
    category: 'Employment and Skill Development',
    scope: 'Central',
    description:
      'Promotes apprenticeship training and provides financial support to employers for engaging apprentices.',
    benefits: 'Apprenticeship training with stipend support as per scheme norms.',
    eligibilitySummary: 'Candidates with the minimum educational qualification required for the relevant apprenticeship trade.',
    documents: ['Aadhaar', 'Educational certificates', 'Bank account details', 'Photograph'],
    applicationProcess: 'Register on the apprenticeship portal, search for opportunities and apply to establishments.',
    officialUrl: 'https://www.apprenticeshipindia.gov.in',
    featured: 0,
    criteria: [
      { field: 'age', operator: 'gte', value: 14, label: 'Applicant meets the minimum age for apprenticeship', required: 1 },
      { field: 'education_level', operator: 'in', value: ['Class 10', 'Class 12', 'ITI', 'Diploma', 'Undergraduate'], label: 'Has the minimum educational qualification', required: 0 },
    ],
  },
  {
    name: 'Pradhan Mantri Ujjwala Yojana (PMUY)',
    department: 'Ministry of Petroleum & Natural Gas',
    category: 'Social Welfare',
    scope: 'Central',
    description:
      'Provides deposit-free LPG connections to women from eligible low-income households.',
    benefits: 'LPG connection support and related benefits as per scheme guidelines.',
    eligibilitySummary: 'Adult women from eligible low-income households without an existing LPG connection.',
    documents: ['Aadhaar', 'Ration card / income proof', 'Bank account details', 'Address proof'],
    applicationProcess: 'Apply through the official PMUY portal or at a nearby LPG distributor.',
    officialUrl: 'https://www.pmuy.gov.in',
    featured: 0,
    criteria: [
      { field: 'gender', operator: 'eq', value: 'Female', label: 'Applicant is an adult woman', required: 1 },
      { field: 'annual_income', operator: 'lte', value: 100000, label: 'Low-income household (demo threshold: annual income up to ₹1,00,000)', required: 1 },
    ],
  },
  {
    name: 'Atal Pension Yojana (APY)',
    department: 'Ministry of Finance / PFRDA',
    category: 'Financial Assistance',
    scope: 'Central',
    description:
      'A government-backed pension scheme focused on unorganised sector workers, providing a guaranteed minimum pension after 60.',
    benefits: 'Guaranteed minimum pension after age 60, based on the contribution chosen.',
    eligibilitySummary: 'Indian citizens aged 18 to 40 with a savings bank or post office account.',
    documents: ['Aadhaar', 'Savings bank account details', 'Mobile number'],
    applicationProcess: 'Join through a bank or post office branch, or via the APY net-banking journey.',
    officialUrl: 'https://www.npscra.nsdl.co.in',
    featured: 0,
    criteria: [
      { field: 'age', operator: 'gte', value: 18, label: 'Applicant is at least 18 years old', required: 1 },
      { field: 'age', operator: 'lte', value: 40, label: 'Applicant is not older than 40 years', required: 1 },
    ],
  },
  {
    name: 'Pradhan Mantri Suraksha Bima Yojana (PMSBY)',
    department: 'Ministry of Finance / Department of Financial Services',
    category: 'Financial Assistance',
    scope: 'Central',
    description:
      'A low-cost accidental insurance scheme for bank account holders.',
    benefits: 'Accidental death and disability cover as per scheme terms (see official portal).',
    eligibilitySummary: 'Bank account holders aged 18 to 70 who opt in and pay the annual premium.',
    documents: ['Aadhaar', 'Savings bank account details', 'Consent form'],
    applicationProcess: 'Enrol through your bank branch, mobile banking or the Jan Suraksha portal.',
    officialUrl: 'https://www.jansuraksha.gov.in',
    featured: 0,
    criteria: [
      { field: 'age', operator: 'gte', value: 18, label: 'Applicant is at least 18 years old', required: 1 },
      { field: 'age', operator: 'lte', value: 70, label: 'Applicant is not older than 70 years', required: 1 },
    ],
  },
  {
    name: 'Karnataka Sandhya Suraksha Yojana',
    department: 'Government of Karnataka – Social Welfare Department',
    category: 'Social Welfare',
    scope: 'Karnataka',
    description:
      'A social security pension scheme for eligible senior citizens in Karnataka.',
    benefits: 'Monthly pension assistance as per state government norms.',
    eligibilitySummary: 'Senior citizens residing in Karnataka who meet the state-prescribed age and income criteria.',
    documents: ['Age proof', 'Karnataka residence proof', 'Income certificate', 'Bank account details', 'Aadhaar'],
    applicationProcess: 'Apply through the Karnataka Seva Sindhu portal or the local Taluk Social Welfare office.',
    officialUrl: 'https://sevasindhu.karnataka.gov.in/category/Sandhya%20Suraksha%20Yojane.html',
    featured: 0,
    criteria: [
      { field: 'state', operator: 'eq', value: 'Karnataka', label: 'Resident of Karnataka', required: 1 },
      { field: 'age', operator: 'gte', value: 60, label: 'Applicant is 60 years or older', required: 1 },
    ],
  },
  {
    name: 'Karnataka Yeshasvini Health Scheme',
    department: 'Government of Karnataka – Co-operation Department',
    category: 'Health and Family Welfare',
    scope: 'Karnataka',
    description:
      'A health insurance scheme for members of co-operative societies in Karnataka, with a focus on farmers.',
    benefits: 'Cashless treatment support at network hospitals as per scheme norms.',
    eligibilitySummary: 'Members of registered co-operative societies in Karnataka who enrol and pay the prescribed contribution.',
    documents: ['Co-operative society membership proof', 'Aadhaar', 'Bank account details', 'Photograph'],
    applicationProcess: 'Enrol through the local co-operative society or the official Yeshasvini portal during the enrolment window.',
    officialUrl: 'https://karnataka.gov.in',
    featured: 0,
    criteria: [
      { field: 'state', operator: 'eq', value: 'Karnataka', label: 'Resident of Karnataka', required: 1 },
      { field: 'parent_occupation', operator: 'eq', value: 'Farmer', label: 'Farmer / co-operative society member', required: 0 },
    ],
  },
  {
    name: 'Gruha Lakshmi',
    department: 'Government of Karnataka – Women & Child Development Department',
    category: 'Women Empowerment',
    scope: 'Karnataka',
    description:
      'Karnataka welfare scheme for women heads of household, with details and verification through the state Women & Child Development Department.',
    benefits: 'Monthly assistance as notified by the Government of Karnataka (see the official scheme page for current details).',
    eligibilitySummary:
      'Women heads of household residing in Karnataka who meet the conditions published on the official scheme page.',
    documents: ['Aadhaar', 'Karnataka residence proof', 'Ration card', 'Bank account details', 'Head-of-household proof'],
    applicationProcess: 'Check the official scheme page or apply through a nearby Anganwadi centre / Karnataka Seva Sindhu service.',
    officialUrl: 'https://dwcd.karnataka.gov.in/41/gruhalakshmi-scheme/en',
    featured: 1,
    criteria: [
      { field: 'state', operator: 'eq', value: 'Karnataka', label: 'Resident of Karnataka', required: 1 },
      { field: 'gender', operator: 'eq', value: 'Female', label: 'Applicant is a woman', required: 1 },
      { field: 'special_categories', operator: 'includes', value: 'Woman head of household', label: 'Woman head of household (verify on the official scheme page)', required: 0 },
    ],
  },
  {
    name: 'Pradhan Mantri Fasal Bima Yojana (PMFBY) / Crop Insurance',
    department: 'Ministry of Agriculture & Farmers Welfare / Government of Karnataka',
    category: 'Farmer Welfare',
    scope: 'Central',
    description:
      'Crop insurance for farmers, with enrolment through the official PMFBY portal or the Karnataka state portal (Samrakshane).',
    benefits: 'Insurance cover for notified crops and risks as per the official scheme guidelines.',
    eligibilitySummary: 'Farmers growing notified crops who enrol within the notified window and pay the prescribed premium.',
    documents: ['Aadhaar', 'Land records / sowing proof', 'Bank account details', 'Application form'],
    applicationProcess: 'Enrol through the official PMFBY portal, the Karnataka Samrakshane portal, a bank or a Common Service Centre.',
    officialUrl: 'https://pmfby.gov.in/',
    featured: 0,
    criteria: [
      { field: 'farmer_status', operator: 'truthy', value: true, label: 'Applicant is a farmer', required: 1 },
      { field: 'state', operator: 'eq', value: 'Karnataka', label: 'Karnataka enrolment (check state timings on Samrakshane)', required: 0 },
    ],
  },
  {
    name: 'Karnataka Krishi Bhagya',
    department: 'Government of Karnataka – Agriculture Department',
    category: 'Farmer Welfare',
    scope: 'Karnataka',
    description:
      'Karnataka farmer support programme promoting integrated farming, water conservation and farm development activities.',
    benefits: 'Support for farm development activities as notified by the Department of Agriculture (see the official portal).',
    eligibilitySummary: 'Eligible Karnataka farmers who meet the conditions published by the Agriculture Department.',
    documents: ['Aadhaar', 'Karnataka land records', 'Farmer registration proof', 'Bank account details'],
    applicationProcess: 'Apply through the official Raitha Mitra / Agriculture Department portal or the local agriculture office.',
    officialUrl: 'https://raitamitra.karnataka.gov.in',
    featured: 0,
    criteria: [
      { field: 'state', operator: 'eq', value: 'Karnataka', label: 'Resident and farmer in Karnataka', required: 1 },
      { field: 'farmer_status', operator: 'truthy', value: true, label: 'Applicant is a farmer', required: 1 },
    ],
  },
  {
    name: 'Karnataka Yuva Nidhi',
    department: 'Government of Karnataka – Skill Development, Entrepreneurship and Livelihood Department',
    category: 'Employment and Skill Development',
    scope: 'Karnataka',
    description:
      'Karnataka scheme for unemployed youth who have completed a recognised diploma, ITI or degree programme.',
    benefits: 'Unemployment assistance for a notified period as described on the official scheme page.',
    eligibilitySummary:
      'Karnataka youth who have completed the prescribed qualification and are unemployed, subject to official verification.',
    documents: ['Aadhaar', 'Karnataka residence proof', 'Diploma / ITI / degree certificate', 'Bank account details', 'Unemployment declaration'],
    applicationProcess: 'Check the official Yuva Nidhi scheme page and apply through the prescribed state portal or helpdesk.',
    officialUrl: 'https://kaushalya.karnataka.gov.in/21/yuvanidhi-scheme/en',
    featured: 1,
    criteria: [
      { field: 'state', operator: 'eq', value: 'Karnataka', label: 'Resident of Karnataka', required: 1 },
      { field: 'education_level', operator: 'in', value: ['ITI', 'Diploma', 'Undergraduate', 'Postgraduate'], label: 'Completed a recognised diploma, ITI or degree course', required: 0 },
      { field: 'occupation', operator: 'in', value: ['Unemployed', 'Not employed', 'Student', 'Fresher'], label: 'Currently unemployed or seeking a first job (verify on the official scheme page)', required: 0 },
    ],
  },
  {
    name: 'Pradhan Mantri MUDRA Yojana (PM MUDRA)',
    department: 'Ministry of Finance / MUDRA',
    category: 'Financial Assistance',
    scope: 'Central',
    description:
      'Collateral-free credit support for non-farm micro and small enterprises through banks and other lending institutions.',
    benefits: 'Credit support for a micro-enterprise under the applicable MUDRA loan category (see the official portal).',
    eligibilitySummary: 'Indian citizens engaged in, or planning, a non-farm income-generating micro-enterprise.',
    documents: ['Aadhaar', 'Business plan / proof of activity', 'Bank account details', 'Identity and address proof'],
    applicationProcess: 'Apply through a bank branch, a digital lending platform or use the official MUDRA portal for guidance.',
    officialUrl: 'https://www.mudra.org.in/',
    featured: 0,
    criteria: [
      { field: 'occupation', operator: 'in', value: ['Self-employed', 'Business', 'Entrepreneur', 'Shop owner', 'Artisan', 'Unemployed'], label: 'Self-employed, running a micro-enterprise, or planning one (verify on the official portal)', required: 0 },
      { field: 'age', operator: 'gte', value: 18, label: 'Applicant is an adult', required: 0 },
    ],
  },
  {
    name: 'Karnataka SSP Student Scholarships (Information & Application)',
    department: 'Government of Karnataka – State Scholarship Portal (SSP)',
    category: 'Education and Scholarships',
    scope: 'Karnataka',
    description:
      'Information and application access for Karnataka scholarships listed on the official State Scholarship Portal, including post-matric and pre-matric schemes.',
    benefits: 'Access to the official SSP portal for applications, status and scheme-wise conditions.',
    eligibilitySummary:
      'Karnataka students enrolled in a course listed on the SSP portal, subject to the conditions of the selected scheme.',
    documents: ['SSP account / application number', 'Karnataka domicile proof', 'Caste or community certificate if applicable', 'Income certificate if applicable', 'Bonafide certificate'],
    applicationProcess: 'Create an account on the official SSP portal, select a post-matric or pre-matric scheme and submit the required documents.',
    officialUrl: 'https://ssp.karnataka.gov.in/',
    featured: 0,
    criteria: [
      { field: 'state', operator: 'eq', value: 'Karnataka', label: 'Resident / student in Karnataka', required: 1 },
      { field: 'student_status', operator: 'truthy', value: true, label: 'Applicant is a student', required: 1 },
    ],
  },
];

function insertCriteria(entityType, entityId, list) {
  for (const c of list) {
    run(
      `INSERT INTO eligibility_criteria (entity_type, entity_id, field, operator, value, label, required)
       VALUES (?, ?, ?, ?, ?, ?, ?)`,
      [entityType, entityId, c.field, c.operator, JSON.stringify(c.value), c.label, c.required ? 1 : 0]
    );
  }
}

function insertScholarship(s) {
  const result = run(
    `INSERT INTO scholarships
      (name, department, scope, description, amount, eligibility_summary, documents, open_date, close_date,
       official_url, education_levels, categories, max_income, gender, states, verified, data_source, featured, sort_order)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 0, ?, ?, ?)`,
    [
      s.name, s.department, s.scope, s.description, s.amount, s.eligibilitySummary,
      JSON.stringify(s.documents), s.openDate, s.closeDate, s.officialUrl,
      JSON.stringify(s.educationLevels), JSON.stringify(s.categories), s.maxIncome,
      s.gender, JSON.stringify(s.states), UNVERIFIED_NOTE, s.featured ? 1 : 0,
      0,
    ]
  );
  insertCriteria('scholarship', result.lastInsertRowid, s.criteria);
  return result.lastInsertRowid;
}

function insertScheme(s) {
  const result = run(
    `INSERT INTO government_schemes
      (name, department, category, scope, description, benefits, eligibility_summary, documents,
       application_process, official_url, verified, data_source, featured)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 0, ?, ?)`,
    [
      s.name, s.department, s.category, s.scope, s.description, s.benefits,
      s.eligibilitySummary, JSON.stringify(s.documents), s.applicationProcess,
      s.officialUrl, UNVERIFIED_NOTE, s.featured ? 1 : 0,
    ]
  );
  insertCriteria('scheme', result.lastInsertRowid, s.criteria);
  return result.lastInsertRowid;
}

function clearAll() {
  db.exec(`
    DELETE FROM recently_viewed;
    DELETE FROM application_reminders;
    DELETE FROM application_tracking;
    DELETE FROM document_checklists;
    DELETE FROM eligibility_checks;
    DELETE FROM saved_scholarships;
    DELETE FROM saved_schemes;
    DELETE FROM eligibility_criteria;
    DELETE FROM scholarships;
    DELETE FROM government_schemes;
    DELETE FROM student_profiles;
    DELETE FROM users;
    DELETE FROM sqlite_sequence;
  `);
}

function seedUsersAndActivity(scholarshipIds, schemeIds) {
  const admin = run(
    `INSERT INTO users (full_name, email, mobile, password_hash, role) VALUES (?, ?, ?, ?, 'admin')`,
    ['Scholarly Admin', 'admin@scholarly.in', '9000000001', hashPassword('Admin@123')]
  );

  const student = run(
    `INSERT INTO users (full_name, email, mobile, password_hash, role) VALUES (?, ?, ?, ?, 'student')`,
    ['Ananya Rao', 'student@scholarly.in', '9000000002', hashPassword('Student@123')]
  );

  run(
    `INSERT INTO student_profiles
      (user_id, age, gender, state, district, category, education_level, course_name, college_name,
       academic_year, previous_percentage, academic_status, annual_income, parent_occupation, occupation,
       student_status, farmer_status, residence, disability, special_categories, updated_at)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, datetime('now'))`,
    [
      student.lastInsertRowid, 20, 'Female', 'Karnataka', 'Bengaluru Urban', 'OBC',
      'Undergraduate', 'B.E. Computer Science', 'Visvesvaraya Technological University',
      '2nd Year', 82, 'Pursuing', 250000, 'Farmer', 'Student', 'Yes', 'No', 'Rural', 0, '[]',
    ]
  );

  if (scholarshipIds[0]) {
    run('INSERT INTO saved_scholarships (user_id, scholarship_id) VALUES (?, ?)', [
      student.lastInsertRowid, scholarshipIds[0],
    ]);
    run(
      `INSERT INTO application_reminders (user_id, scholarship_id, remind_on, note, status)
       VALUES (?, ?, ?, ?, 'active')`,
      [student.lastInsertRowid, scholarshipIds[0], iso(21), 'Check documents and apply before the portal closes.']
    );
  }
  if (schemeIds[0]) {
    run('INSERT INTO saved_schemes (user_id, scheme_id) VALUES (?, ?)', [
      student.lastInsertRowid, schemeIds[0],
    ]);
  }

  return { adminId: admin.lastInsertRowid, studentId: student.lastInsertRowid };
}

export function seed({ force = false } = {}) {
  if (isSeeded() && !force) {
    return { seeded: false, message: 'Database already contains data. Use --force to reseed.' };
  }

  clearAll();

  const scholarshipIds = scholarships.map(insertScholarship);
  const schemeIds = schemes.map(insertScheme);
  seedUsersAndActivity(scholarshipIds, schemeIds);

  return {
    seeded: true,
    scholarships: scholarshipIds.length,
    schemes: schemeIds.length,
    message: 'Seed complete.',
  };
}

const isDirectRun =
  process.argv[1] && process.argv[1].replaceAll('\\', '/').endsWith('seedService.js');
if (isDirectRun) {
  const force = process.argv.includes('--force');
  const result = seed({ force });
  console.log(result.message);
  console.log(`Scholarships: ${result.scholarships ?? 'unchanged'}, Schemes: ${result.schemes ?? 'unchanged'}`);
}
