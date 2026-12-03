
import test from 'node:test';
import assert from 'node:assert/strict';

import {
  groupMedicationTimes,
} from './groupMedicationTimes.ts';

const medications = [
  {
    id: 101,
    medicine: 'TEST ONLY - Medication A',
    schedule_type: 'fixed',
    as_needed: false,
    administration_times: ['08:00', '20:00'],
  },
  {
    id: 102,
    medicine: 'TEST ONLY - Medication B',
    schedule_type: 'fixed',
    as_needed: false,
    administration_times: ['08:00'],
  },
  {
    id: 103,
    medicine: 'TEST ONLY - Medication C',
    schedule_type: 'fixed',
    as_needed: false,
    administration_times: ['12:00'],
  },
];

test('groups two medications at the same prescribed time', () => {
  const result = groupMedicationTimes(medications);

  const morning = result.find(
    (group) => group.time === '08:00'
  );

  assert.deepEqual(
    morning?.medications.map((medication) => medication.id),
    [101, 102]
  );
});

test('preserves separate medication identities', () => {
  const result = groupMedicationTimes(medications);

  const evening = result.find(
    (group) => group.time === '20:00'
  );

  assert.deepEqual(
    evening?.medications.map((medication) => medication.id),
    [101]
  );
});

test('orders prescribed times chronologically', () => {
  const result = groupMedicationTimes(medications);

  assert.deepEqual(
    result.map((group) => group.time),
    ['08:00', '12:00', '20:00']
  );
});

test('does not invent fixed times for as-needed medication', () => {
  const result = groupMedicationTimes([
    {
      id: 104,
      medicine: 'TEST ONLY - Medication D',
      schedule_type: 'custom',
      as_needed: true,
      administration_times: null,
    },
  ]);

  assert.deepEqual(result, []);
});

test('handles an empty medication list', () => {
  assert.deepEqual(groupMedicationTimes([]), []);
});

test('does not duplicate a medication when prescribed times are equivalent', () => {
  const result = groupMedicationTimes([
    {
      id: 105,
      medicine: 'TEST ONLY - Medication E',
      schedule_type: 'fixed',
      as_needed: false,
      administration_times: ['08:00', '08:00:00'],
    },
  ]);

  // Both formats represent the same clock time.
  assert.equal(result.length, 1);
  assert.equal(result[0].time, '08:00');

  // The medication must appear only once.
  assert.deepEqual(
    result[0].medications.map((medication) => medication.id),
    [105]
  );
});
