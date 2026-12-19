import test from 'node:test';
import assert from 'node:assert/strict';
import { parseJson } from '../config/database.js';
import { serializeCriteria, serializeScholarship } from '../models/serializers.js';

test('parseJson safely handles serialized and invalid values', () => {
  assert.deepEqual(parseJson('["Aadhaar","Income certificate"]', []), ['Aadhaar', 'Income certificate']);
  assert.deepEqual(parseJson('not-json', ['fallback']), ['fallback']);
  assert.deepEqual(parseJson(null, []), []);
});

test('serializers map database rows to frontend field names', () => {
  const row = {
    id: 1,
    name: 'Demo Scholarship',
    department: 'Education',
    scope: 'Karnataka',
    description: 'Demo',
    amount: '₹10,000',
    eligibility_summary: 'Demo rules',
    documents: '["Aadhaar"]',
    open_date: null,
    close_date: null,
    official_url: 'https://example.gov.in',
    education_levels: '["Undergraduate"]',
    categories: '["OBC"]',
    max_income: 250000,
    gender: 'Any',
    states: '["Karnataka"]',
    verified: 0,
    data_source: 'Demo',
    featured: 1,
    created_at: '2026-01-01',
  };
  const serialized = serializeScholarship(row);
  assert.equal(serialized.eligibilitySummary, 'Demo rules');
  assert.deepEqual(serialized.documents, ['Aadhaar']);
  assert.equal(serialized.featured, true);
  assert.equal(serialized.verified, false);

  const criterion = serializeCriteria({
    id: 1,
    entity_type: 'scholarship',
    entity_id: 1,
    field: 'category',
    operator: 'eq',
    value: '"OBC"',
    label: 'OBC category',
    required: 0,
  });
  assert.equal(criterion.value, 'OBC');
  assert.equal(criterion.required, false);
});
