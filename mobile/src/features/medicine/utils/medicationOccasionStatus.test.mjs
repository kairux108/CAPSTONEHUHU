
import test from 'node:test';
import assert from 'node:assert/strict';

import {
  getMedicationOccasionStatus,
} from './medicationOccasionStatus.ts';

/*
|--------------------------------------------------------------------------
| CURA - Medication Calendar Status Tests
|--------------------------------------------------------------------------
|
| Fictional development records only.
| All example times use Philippine Standard Time (UTC+8).
*/

const base = {
  prescriptionItemId: 101,
  scheduleDate: '2026-11-29',
  scheduleTime: '09:00',
  issuedAt: '2026-11-28T08:00:00+08:00',
  nowIso: '2026-11-29T10:00:00+08:00',
  scheduledDoses: [],
};

test('shows reported taken when a matching confirmation exists', () => {
  const result = getMedicationOccasionStatus({
    ...base,
    scheduledDoses: [
      {
        prescription_item_id: 101,
        scheduled_for: '2026-11-29T01:00:00.000Z',
      },
    ],
  });

  assert.equal(result, 'reported_taken');
});

test('shows upcoming for a future prescribed time', () => {
  const result = getMedicationOccasionStatus({
    ...base,
    scheduleTime: '21:00',
  });

  assert.equal(result, 'upcoming');
});

test('shows not confirmed when a past occasion has no confirmation', () => {
  const result = getMedicationOccasionStatus(base);

  assert.equal(result, 'not_confirmed');
});

test('does not assume a dose was missed', () => {
  const result = getMedicationOccasionStatus({
    ...base,
    scheduledDoses: [],
  });

  assert.equal(result, 'not_confirmed');
  assert.notEqual(result, 'missed');
});

test('does not confuse confirmations from different medications', () => {
  const result = getMedicationOccasionStatus({
    ...base,
    scheduledDoses: [
      {
        prescription_item_id: 202,
        scheduled_for: '2026-11-29T01:00:00.000Z',
      },
    ],
  });

  assert.equal(result, 'not_confirmed');
});

test('shows unavailable when confirmation history cannot be verified', () => {
  const result = getMedicationOccasionStatus({
    ...base,
    scheduledDoses: null,
  });

  assert.equal(result, 'unavailable');
});

test('does not schedule occasions before prescription issuance', () => {
  const result = getMedicationOccasionStatus({
    ...base,
    issuedAt: '2026-11-29T12:00:00+08:00',
  });

  assert.equal(result, 'not_scheduled');
});

test('shows unavailable for an invalid prescribed time', () => {
  const result = getMedicationOccasionStatus({
    ...base,
    scheduleTime: 'invalid',
  });

  assert.equal(result, 'unavailable');
});
