
import test from 'node:test';
import assert from 'node:assert/strict';

import {
  groupMedicationTimes,
} from './groupMedicationTimes.ts';

import {
  getMedicationOccasionStatus,
} from './medicationOccasionStatus.ts';

/*
|--------------------------------------------------------------------------
| CURA - Medications Sharing the Same Prescribed Time
|--------------------------------------------------------------------------
|
| Fictional test data only.
| No real patient records are modified.
*/

const medications = [
  {
    id: 101,
    medicine: 'TEST ONLY - Medication A',
    schedule_type: 'fixed',
    as_needed: false,
    administration_times: ['08:00'],
    issued_at: '2026-11-28T08:00:00+08:00',
  },
  {
    id: 102,
    medicine: 'TEST ONLY - Medication B',
    schedule_type: 'fixed',
    as_needed: false,
    administration_times: ['08:00'],
    issued_at: '2026-11-28T08:00:00+08:00',
  },
];

test('groups both medicines at 08:00 but keeps separate statuses', () => {
  const groups = groupMedicationTimes(medications);

  assert.equal(groups.length, 1);
  assert.equal(groups[0].time, '08:00');

  assert.deepEqual(
    groups[0].medications.map((medication) => medication.id),
    [101, 102]
  );

  // Only Medication A has a patient-reported confirmation.
  const scheduledDoses = [
    {
      prescription_item_id: 101,
      scheduled_for: '2026-11-29T00:00:00.000Z',
    },
  ];

  const statuses = groups[0].medications.map((medication) => ({
    id: medication.id,
    status: getMedicationOccasionStatus({
      prescriptionItemId: medication.id,
      scheduleDate: '2026-11-29',
      scheduleTime: groups[0].time,
      issuedAt: medication.issued_at,
      nowIso: '2026-11-29T09:00:00+08:00',
      scheduledDoses,
    }),
  }));

  assert.deepEqual(statuses, [
    { id: 101, status: 'reported_taken' },
    { id: 102, status: 'not_confirmed' },
  ]);
});
