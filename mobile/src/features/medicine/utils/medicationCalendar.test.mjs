
import test from 'node:test';
import assert from 'node:assert/strict';

import {
  buildMedicationCalendarMonth,
} from './medicationCalendar.ts';

test('generates November 2026 correctly', () => {
  const days = buildMedicationCalendarMonth(2026, 11);

  assert.equal(days.length, 35);
  assert.equal(days[0], '2026-11-01');
  assert.equal(days[29], '2026-11-30');
  assert.equal(days[30], null);
});

test('handles months starting on Saturday', () => {
  const days = buildMedicationCalendarMonth(2026, 8);

  assert.equal(days.length, 42);
  assert.equal(days[0], null);
  assert.equal(days[6], '2026-08-01');
});

test('handles leap years correctly', () => {
  const days = buildMedicationCalendarMonth(2028, 2);

  assert.ok(days.includes('2028-02-29'));
  assert.equal(
    days.filter((day) => day !== null).length,
    29
  );
});

test('always generates complete calendar weeks', () => {
  const days = buildMedicationCalendarMonth(2026, 11);

  assert.equal(days.length % 7, 0);
});
