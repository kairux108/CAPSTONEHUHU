
import test from 'node:test';
import assert from 'node:assert/strict';

import {
  selectCalendarMedications,
} from './selectCalendarMedications.ts';

/*
|--------------------------------------------------------------------------
| CURA - Individual Medication Calendar Tests
|--------------------------------------------------------------------------
|
| All records below are fictional development data.
*/

const medications = [
  {
    id: 101,
    prescription_id: 10,
    medicine: 'TEST ONLY - Medication A',
  },
  {
    id: 102,
    prescription_id: 10,
    medicine: 'TEST ONLY - Medication B',
  },
  {
    id: 103,
    prescription_id: 10,
    medicine: 'TEST ONLY - Medication C',
  },
  {
    id: 201,
    prescription_id: 20,
    medicine: 'TEST ONLY - Medication A',
  },
];

test('all medications shows only the selected prescription', () => {
  const result = selectCalendarMedications(
    medications,
    10,
    null
  );

  assert.deepEqual(
    result.map((medication) => medication.id),
    [101, 102, 103]
  );
});

test('selecting Medication A displays only Medication A', () => {
  const result = selectCalendarMedications(
    medications,
    10,
    101
  );

  assert.deepEqual(
    result.map((medication) => medication.id),
    [101]
  );
});

test('selecting Medication B displays only Medication B', () => {
  const result = selectCalendarMedications(
    medications,
    10,
    102
  );

  assert.deepEqual(
    result.map((medication) => medication.id),
    [102]
  );
});

test('rejects a medication belonging to another prescription', () => {
  const result = selectCalendarMedications(
    medications,
    10,
    201
  );

  assert.deepEqual(result, []);
});

test('does not confuse medications with identical names', () => {
  const result = selectCalendarMedications(
    medications,
    20,
    201
  );

  assert.equal(result.length, 1);
  assert.equal(result[0].id, 201);
});
