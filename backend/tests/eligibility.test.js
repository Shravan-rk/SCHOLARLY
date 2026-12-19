import test from 'node:test';
import assert from 'node:assert/strict';
import { evaluateCriterion, matchEligibility, STATUS_META } from '../services/eligibilityService.js';

test('evaluateCriterion handles equality, numeric and missing values', () => {
  assert.equal(evaluateCriterion({ category: 'SC' }, { field: 'category', operator: 'eq', value: 'SC', label: 'SC category' }).status, 'pass');
  assert.equal(evaluateCriterion({ annualIncome: 300000 }, { field: 'annual_income', operator: 'lte', value: 250000, label: 'Income limit' }).status, 'fail');
  assert.equal(evaluateCriterion({ age: null }, { field: 'age', operator: 'gte', value: 18, label: 'Minimum age' }).status, 'unknown');
});

test('matchEligibility returns exact status categories with guidance metadata', () => {
  const profile = { category: 'SC', annualIncome: 200000, educationLevel: 'Undergraduate' };
  const eligible = matchEligibility(profile, [
    { field: 'category', operator: 'eq', value: 'SC', label: 'SC category', required: true },
    { field: 'annual_income', operator: 'lte', value: 250000, label: 'Income limit', required: true },
  ]);
  assert.equal(eligible.status, 'eligible');
  assert.ok(STATUS_META.eligible.guidance);

  const notEligible = matchEligibility(profile, [
    { field: 'category', operator: 'eq', value: 'ST', label: 'ST category', required: true },
  ]);
  assert.equal(notEligible.status, 'not_eligible');
  assert.ok(STATUS_META.not_eligible.guidance);

  const potential = matchEligibility(profile, [
    { field: 'state', operator: 'eq', value: 'Karnataka', label: 'Karnataka resident', required: true },
  ]);
  assert.equal(potential.status, 'potentially_eligible');
  assert.ok(STATUS_META.potentially_eligible.guidance);
});
