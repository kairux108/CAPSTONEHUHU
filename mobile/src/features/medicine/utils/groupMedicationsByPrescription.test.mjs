import test from 'node:test';
import assert from 'node:assert/strict';

import {
  groupMedicationsByPrescription,
} from './groupMedicationsByPrescription.ts';

/*
|--------------------------------------------------------------------------
| CURA - Prescription Overview Tests
|--------------------------------------------------------------------------
|
| These are fictional development records.
| No real patient records are modified.
*/

const medications = [
  {
    id: 101,
    prescription_id: 10,
    medicine: 'TEST ONLY - Medication A',
    issued_at: '2026-11-28T07:23:00+08:00',
  },
  {
    id: 102,
    prescription_id: 10,
    medicine: 'TEST ONLY - Medication B',
    issued_at: '2026-11-28T07:23:00+08:00',
  },
  {
    id: 201,
    prescription_id: 20,
    medicine: 'TEST ONLY - Medication C',
    issued_at: '2026-11-29T08:00:00+08:00',
  },
];

test('groups medications belonging to the same prescription', () => {
  const result = groupMedicationsByPrescription(medications);

  assert.equal(result.length, 2);
  assert.equal(result[0].prescription_id, 10);
  assert.equal(result[0].medications.length, 2);
});

test('keeps different prescriptions separate', () => {
  const result = groupMedicationsByPrescription(medications);

  assert.equal(result[1].prescription_id, 20);
  assert.equal(result[1].medications.length, 1);
  assert.equal(
    result[1].medications[0].medicine,
    'TEST ONLY - Medication C'
  );
});

test('returns an empty array when no medications exist', () => {
  const result = groupMedicationsByPrescription([]);

  assert.deepEqual(result, []);
});

test('preserves each medication record', () => {
  const result = groupMedicationsByPrescription(medications);

  assert.deepEqual(result[0].medications, [
    medications[0],
    medications[1],
  ]);
});

test('does not modify the original medication list', () => {
  const original = [...medications];

  groupMedicationsByPrescription(medications);

  assert.deepEqual(medications, original);
});

test('groups medications correctly when records are mixed', () => {
  const mixedMedications = [
    {
      id: 101,
      prescription_id: 10,
      medicine: 'TEST ONLY - Medication A',
    },
    {
      id: 201,
      prescription_id: 20,
      medicine: 'TEST ONLY - Medication B',
    },
    {
      id: 102,
      prescription_id: 10,
      medicine: 'TEST ONLY - Medication C',
    },
  ];

  const result =
    groupMedicationsByPrescription(mixedMedications);

  assert.equal(result.length, 2);

  assert.deepEqual(
    result[0].medications.map((medication) => medication.id),
    [101, 102]
  );

  assert.deepEqual(
    result[1].medications.map((medication) => medication.id),
    [201]
  );
});

test('keeps identical medicine names in separate prescriptions', () => {
  const differentPrescriptions = [
    {
      id: 301,
      prescription_id: 30,
      medicine: 'TEST ONLY - Medication A',
    },
    {
      id: 401,
      prescription_id: 40,
      medicine: 'TEST ONLY - Medication A',
    },
  ];

  const result =
    groupMedicationsByPrescription(differentPrescriptions);

  assert.equal(result.length, 2);

  assert.equal(result[0].prescription_id, 30);
  assert.equal(result[1].prescription_id, 40);

  assert.equal(result[0].medications[0].id, 301);
  assert.equal(result[1].medications[0].id, 401);
});

test('preserves prescriptions from different doctors', () => {
  const medications = [
    {
      id: 101,
      prescription_id: 10,
      prescriber_name: 'TEST DOCTOR A',
      medicine: 'TEST ONLY - Medication A',
    },
    {
      id: 201,
      prescription_id: 20,
      prescriber_name: 'TEST DOCTOR B',
      medicine: 'TEST ONLY - Medication A',
    },
    {
      id: 102,
      prescription_id: 10,
      prescriber_name: 'TEST DOCTOR A',
      medicine: 'TEST ONLY - Medication B',
    },
  ];

  const result =
    groupMedicationsByPrescription(medications);

  // Two separate prescriptions.
  assert.equal(result.length, 2);

  // Doctor A's prescription contains two medications.
  assert.equal(result[0].prescription_id, 10);
  assert.equal(result[0].medications.length, 2);

  assert.deepEqual(
    result[0].medications.map(
      (medication) => medication.prescriber_name
    ),
    ['TEST DOCTOR A', 'TEST DOCTOR A']
  );

  // Doctor B's prescription remains separate.
  assert.equal(result[1].prescription_id, 20);
  assert.equal(result[1].medications.length, 1);

  assert.equal(
    result[1].medications[0].prescriber_name,
    'TEST DOCTOR B'
  );
});

test('supports more than two medicines in one prescription', () => {
  const medications = Array.from(
    { length: 6 },
    (_, index) => ({
      id: index + 1,
      prescription_id: 10,
      prescriber_name: 'TEST DOCTOR A',
      medicine: `TEST ONLY - Medication ${index + 1}`,
    })
  );

  const result = groupMedicationsByPrescription(medications);

  assert.equal(result.length, 1);
  assert.equal(result[0].prescription_id, 10);
  assert.equal(result[0].medications.length, 6);

  assert.deepEqual(
    result[0].medications.map((medicine) => medicine.id),
    [1, 2, 3, 4, 5, 6]
  );
});
