import { StyleSheet } from 'react-native';
import { Colors } from '../../../constants/colors';

import {
  jest,
  describe,
  beforeEach,
  afterEach,
  test,
  expect,
} from '@jest/globals';

import {
  render,
  screen,
  fireEvent,
} from '@testing-library/react-native';

import MedicationCalendarScreen from './MedicationCalendarScreen';
import type { PatientMedication } from '../services/medicationService';

// Fictional confirmation for Medication A only.
jest.mock('../hooks/useScheduledMedicationDoses', () => ({
  __esModule: true,
  default: () => ({
    doses: [
      {
        prescription_item_id: 101,
        scheduled_for: '2026-11-29T00:00:00.000Z',
      },
    ],
    loading: false,
    error: null,
    refreshScheduledDoses: jest.fn(),
  }),
}));

jest.mock('../hooks/useMedicationMonthlySummary', () => ({
  __esModule: true,
  default: () => ({
    summary: {
      days: [
        {
          date: '2026-11-29',
          confirmed_count: 1,
        },
      ],
    },
    loading: false,
    error: null,
    refreshMonthlySummary: jest.fn(),
  }),
}));

// Fictional medications prescribed at the same time.
const medications = [
  {
    id: 101,
    prescription_id: 20,
    medicine: 'TEST ONLY - Medication A',
    strength: 'Test strength A',
    schedule_type: 'fixed',
    as_needed: false,
    administration_times: ['08:00'],
    issued_at: '2026-11-28T08:00:00+08:00',
  },
  {
    id: 102,
    prescription_id: 20,
    medicine: 'TEST ONLY - Medication B',
    strength: 'Test strength B',
    schedule_type: 'fixed',
    as_needed: false,
    administration_times: ['08:00'],
    issued_at: '2026-11-28T08:00:00+08:00',
  },
] as unknown as PatientMedication[];

describe('CURA Medication Calendar', () => {
  beforeEach(() => {
    jest.useFakeTimers();
    jest.setSystemTime(new Date('2026-11-29T01:00:00.000Z'));
  });

  afterEach(() => {
    jest.useRealTimers();
  });

  // TEST 1:
  // Two medications share the same prescribed time,
  // but their confirmation statuses remain independent.
  test('groups two medications but keeps their statuses separate', async () => {
    await render(
      <MedicationCalendarScreen
        prescriptionId={20}
        medications={medications}
        onBack={jest.fn()}
      />
    );

    // Both medications share one 08:00 time group.
    expect(screen.getByText('8:00 AM')).toBeTruthy();
    expect(screen.getByText('2 medications')).toBeTruthy();

    // Both medications remain visible.
    expect(
      screen.getAllByText('TEST ONLY - Medication A')
    ).toHaveLength(2);

    expect(
      screen.getAllByText('TEST ONLY - Medication B')
    ).toHaveLength(2);

    // Medication A is confirmed; Medication B is not.
    expect(
      screen.getByText('Reported taken (patient-reported)')
    ).toBeTruthy();

    expect(
      screen.getByText('Not confirmed — not necessarily missed')
    ).toBeTruthy();
  });

  // TEST 2:
  // Switching medication filters must preserve
  // separate medication confirmation statuses.
  test('medication filters preserve independent confirmation statuses', async () => {
    await render(
      <MedicationCalendarScreen
        prescriptionId={20}
        medications={medications}
        onBack={jest.fn()}
      />
    );

    // STEP A: Select Medication B.
    // Medication B has no reported confirmation.
    await fireEvent.press(
      screen.getByLabelText(
        'Show calendar for TEST ONLY - Medication B'
      )
    );

    expect(
      screen.getByText('Not confirmed — not necessarily missed')
    ).toBeTruthy();

    expect(
      screen.queryByText('Reported taken (patient-reported)')
    ).toBeNull();

    expect(
      screen.getByText('1 medication')
    ).toBeTruthy();

    // STEP B: Select Medication A.
    // Medication A has a reported confirmation.
    await fireEvent.press(
      screen.getByLabelText(
        'Show calendar for TEST ONLY - Medication A'
      )
    );

    expect(
      screen.getByText('Reported taken (patient-reported)')
    ).toBeTruthy();

    expect(
      screen.queryByText('Not confirmed — not necessarily missed')
    ).toBeNull();

    expect(
      screen.getByText('1 medication')
    ).toBeTruthy();

    // STEP C: Return to All Medications.
    // Both medications and their statuses should appear.
    await fireEvent.press(
      screen.getByText('All Medications')
    );

    expect(
      screen.getByText('2 medications')
    ).toBeTruthy();

    expect(
      screen.getByText('Reported taken (patient-reported)')
    ).toBeTruthy();

    expect(
      screen.getByText('Not confirmed — not necessarily missed')
    ).toBeTruthy();
  });

  // TEST 3:
  // Changing dates must update medication occasion statuses.
  test('calendar date switching displays correct medication statuses', async () => {
    await render(
      <MedicationCalendarScreen
        prescriptionId={20}
        medications={medications}
        onBack={jest.fn()}
      />
    );

    // November 29:
    // Medication A has a confirmation.
    // Medication B does not.
    expect(
      screen.getByText('Reported taken (patient-reported)')
    ).toBeTruthy();

    expect(
      screen.getByText('Not confirmed — not necessarily missed')
    ).toBeTruthy();

    // Select November 30.
    await fireEvent.press(
      screen.getByLabelText('Select November 30, 2026')
    );

    // Both medication occasions are still in the future.
    expect(
      screen.getAllByText('Upcoming prescribed time')
    ).toHaveLength(2);

    // November 29 confirmation must not appear
    // as a confirmation for November 30.
    expect(
      screen.queryByText('Reported taken (patient-reported)')
    ).toBeNull();

    // Return to November 29.
    await fireEvent.press(
      screen.getByLabelText('Select November 29, 2026')
    );

    // The original independent statuses must return.
    expect(
      screen.getByText('Reported taken (patient-reported)')
    ).toBeTruthy();

    expect(
      screen.getByText('Not confirmed — not necessarily missed')
    ).toBeTruthy();
  });

  // TEST 4:
  // The calendar must not mix medications
  // belonging to different prescriptions.
  test('shows only medications from the selected prescription', async () => {
    const medicationsFromDifferentPrescriptions: PatientMedication[] = [
      ...medications,
      {
        ...medications[0],
        id: 201,
        prescription_id: 21,
        medicine: 'TEST ONLY - Medication C',
      },
    ];

    await render(
      <MedicationCalendarScreen
        prescriptionId={20}
        medications={medicationsFromDifferentPrescriptions}
        onBack={jest.fn()}
      />
    );

    // Prescription #20 contains Medication A and B.
    expect(
      screen.getByText('2 medications')
    ).toBeTruthy();

    expect(
      screen.getAllByText('TEST ONLY - Medication A')
    ).toHaveLength(2);

    expect(
      screen.getAllByText('TEST ONLY - Medication B')
    ).toHaveLength(2);

    // Medication C belongs to Prescription #21.
    // It must not appear in the selected calendar.
    expect(
      screen.queryByText('TEST ONLY - Medication C')
    ).toBeNull();

    // Medication C must not appear as a filter either.
    expect(
      screen.queryByLabelText(
        'Show calendar for TEST ONLY - Medication C'
      )
    ).toBeNull();
  });

  // TEST 5:
  // As-needed medications must remain visible,
  // but must not be assigned an invented fixed time.
  test('keeps as-needed medication separate from fixed-time groups', async () => {
    const asNeededMedication = {
      ...medications[0],
      id: 103,
      medicine: 'TEST ONLY - As Needed Medication',
      schedule_type: 'custom',
      as_needed: true,
      administration_times: null,
    } as PatientMedication;

    await render(
      <MedicationCalendarScreen
        prescriptionId={20}
        medications={[...medications, asNeededMedication]}
        onBack={jest.fn()}
      />
    );

    // Only A and B belong to the 08:00 fixed-time group.
    expect(screen.getByText('8:00 AM')).toBeTruthy();
    expect(screen.getByText('2 medications')).toBeTruthy();

    // The as-needed medication remains visible
    // in both the filter and the separate details section.
    expect(
      screen.getAllByText('TEST ONLY - As Needed Medication')
    ).toHaveLength(2);

    // The calendar explains that no fixed time
    // has been assigned to the as-needed medicine.
    expect(
      screen.getByText(
        /Fixed clock-time occasions are not available/
      )
    ).toBeTruthy();

  });

  // TEST 6:
  // An unconfirmed past occasion should be highlighted red.
  // This does NOT mean the medication was definitely missed.
  test('highlights past unconfirmed occasions in red', async () => {
    await render(
      <MedicationCalendarScreen
        prescriptionId={20}
        medications={medications}
        onBack={jest.fn()}
      />
    );

    // Medication B is scheduled at 08:00.
    // The fictional current time is 09:00.
    // Medication B has no reported confirmation.
    const unconfirmedStatus = screen.getByText(
      'Not confirmed — not necessarily missed'
    );

    const unconfirmedStyle = StyleSheet.flatten(
      unconfirmedStatus.props.style
    );

    // Past and unconfirmed should be highlighted red.
    expect(unconfirmedStyle.color).toBe(Colors.danger);

    // Medication A is already reported taken.
    // It must not receive the unconfirmed warning color.
    const reportedStatus = screen.getByText(
      'Reported taken (patient-reported)'
    );

    const reportedStyle = StyleSheet.flatten(
      reportedStatus.props.style
    );

    expect(reportedStyle.color).not.toBe(Colors.danger);
  });

});
