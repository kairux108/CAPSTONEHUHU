
import test from 'node:test';
import assert from 'node:assert/strict';

import {
  getMedicationDayIndicator,
} from './medicationDayIndicator.ts';

const prescriptionItemIds = [101, 102];

const confirmedDose = {
  prescription_item_id: 101,
  scheduled_for: '2026-11-29T01:00:00.000Z',
  taken_at: '2026-11-29T01:05:00.000Z',
};

const base = {
  date: '2026-11-29',
  prescriptionItemIds,
  scheduledDoses: [confirmedDose],
};

test('identifies a reported confirmation', () => {
  assert.equal(
    getMedicationDayIndicator(base),
    'has_confirmation'
  );
});

test('does not confuse different prescriptions', () => {
  const result = getMedicationDayIndicator({
    ...base,
    scheduledDoses: [{
      ...confirmedDose,
      prescription_item_id: 999,
    }],
  });

  assert.equal(result, 'no_confirmation');
});

test('does not confuse different dates', () => {
  const result = getMedicationDayIndicator({
    ...base,
    date: '2026-11-28',
  });

  assert.equal(result, 'no_confirmation');
});

test('does not assume an unconfirmed date was missed', () => {
  const result = getMedicationDayIndicator({
    ...base,
    scheduledDoses: [],
  });

  assert.equal(result, 'no_confirmation');
  assert.notEqual(result, 'missed');
});

test('handles unavailable confirmation records', () => {
  const result = getMedicationDayIndicator({
    ...base,
    scheduledDoses: null,
  });

  assert.equal(result, 'unavailable');
});

test('does not display confirmations for an empty prescription', () => {
  const result = getMedicationDayIndicator({
    ...base,
    prescriptionItemIds: [],
  });

  assert.equal(result, 'no_confirmation');
});
