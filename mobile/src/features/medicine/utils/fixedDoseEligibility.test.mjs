
import test from 'node:test';
import assert from 'node:assert/strict';

import { canConfirmFixedDose } from './fixedDoseEligibility.ts';

// Synthetic test values only, not real medication instructions.
const base = {
  date: '2026-11-23',
  time: '09:00',
  issuedAt: '2026-11-23T08:00:00+08:00',
  historyVerified: true,
  alreadyRecorded: false,
};

test('upcoming occasion cannot be confirmed', () => {
  const result = canConfirmFixedDose({
    ...base,
    nowMs: Date.parse('2026-11-23T08:59:00+08:00'),
  });

  assert.equal(result, false);
});

test('eligible occasion can be confirmed', () => {
  const result = canConfirmFixedDose({
    ...base,
    nowMs: Date.parse('2026-11-23T09:00:00+08:00'),
  });

  assert.equal(result, true);
});

test('already recorded occasion cannot be confirmed again', () => {
  const result = canConfirmFixedDose({
    ...base,
    nowMs: Date.parse('2026-11-23T10:00:00+08:00'),
    alreadyRecorded: true,
  });

  assert.equal(result, false);
});

test('unverified medication history blocks confirmation', () => {
  const result = canConfirmFixedDose({
    ...base,
    nowMs: Date.parse('2026-11-23T10:00:00+08:00'),
    historyVerified: false,
  });

  assert.equal(result, false);
});

test('occasion before prescription issuance is rejected', () => {
  const result = canConfirmFixedDose({
    ...base,
    issuedAt: '2026-11-23T10:00:00+08:00',
    nowMs: Date.parse('2026-11-23T11:00:00+08:00'),
  });

  assert.equal(result, false);
});
