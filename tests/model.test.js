import test from 'node:test';
import assert from 'node:assert/strict';
import { BASE_STUDENTS, BASE_POLICY, HOUSING_CHOICES, OPPORTUNITIES, weeklyTime, householdLedger, opportunityCheck, policyCost, withPolicies } from '../src/model.js';

test('the starting weeks and household ledgers match the visible story', () => {
  assert.equal(weeklyTime(BASE_STUDENTS.ari).flexible.toFixed(1), '30.7');
  assert.equal(weeklyTime(BASE_STUDENTS.sam).flexible.toFixed(1), '16.8');
  assert.equal(householdLedger(BASE_STUDENTS.ari).cushion, 450);
  assert.equal(householdLedger(BASE_STUDENTS.sam).cushion, 70);
});

test('a housing choice changes both money and commuting time without claiming causation', () => {
  const near = { ...BASE_STUDENTS.sam, ...HOUSING_CHOICES.near };
  assert.equal(householdLedger(near).cushion, -230);
  assert.equal(weeklyTime(near).flexible.toFixed(1), '21.8');
  const far = { ...BASE_STUDENTS.sam, ...HOUSING_CHOICES.far };
  assert.equal(householdLedger(far).cushion, 270);
  assert.equal(weeklyTime(far).flexible.toFixed(1), '14.3');
});

test('opportunity requirements report the distinct barriers', () => {
  const lab = OPPORTUNITIES.find(item => item.id === 'lab');
  assert.equal(opportunityCheck(BASE_STUDENTS.ari, lab).possible, true);
  const samCheck = opportunityCheck(BASE_STUDENTS.sam, lab);
  assert.equal(samCheck.possible, false);
  assert.equal(samCheck.reasons.length, 2);
  assert.match(samCheck.reasons.join(' '), /\$10/);
  assert.match(samCheck.reasons.join(' '), /school lab/);
});

test('policies respect the timeline and shared budget', () => {
  assert.equal(policyCost(['housing', 'transit'], BASE_POLICY), 5);
  assert.equal(policyCost(['housing', 'transit', 'school'], BASE_POLICY), 8);
  const today = withPolicies(BASE_STUDENTS.sam, ['housing', 'transit'], BASE_POLICY, 'now');
  assert.deepEqual(today, BASE_STUDENTS.sam);
  const later = withPolicies(BASE_STUDENTS.sam, ['housing', 'transit'], BASE_POLICY, 'later');
  assert.equal(later.housing, 1350);
  assert.equal(later.commute, 40);
  assert.equal(later.transport, 140);
  assert.equal(householdLedger(later).cushion, 210);
  assert.equal(weeklyTime(later).flexible.toFixed(1), '19.3');
});

test('extreme edits cannot make negative housing, transport, commute, or flexible time', () => {
  const policy = structuredClone(BASE_POLICY);
  policy.housing.rentReduction = 10000;
  policy.transit.commuteReduction = 10000;
  policy.transit.transportReduction = 10000;
  const changed = withPolicies(BASE_STUDENTS.sam, ['housing', 'transit'], policy);
  assert.equal(changed.housing, 0);
  assert.equal(changed.transport, 0);
  assert.equal(changed.commute, 0);
  assert.equal(weeklyTime({ ...changed, work: 200 }).flexible, 0);
});
