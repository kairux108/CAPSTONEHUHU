
/*
|--------------------------------------------------------------------------
| CURA - Medication Occasion Status
|--------------------------------------------------------------------------
|
| Determines the status of a doctor-prescribed fixed-time occasion.
|
| Important:
| - No confirmation does NOT mean the patient missed a dose.
| - Confirmations are patient-reported.
| - This function never records or changes medication data.
| - Dates are interpreted in Philippine Standard Time (UTC+8).
*/

export type MedicationOccasionStatus =
  | 'reported_taken'
  | 'upcoming'
  | 'not_confirmed'
  | 'not_scheduled'
  | 'unavailable';

type ScheduledDoseRecord = {
  prescription_item_id: number;
  scheduled_for: string;
};

type MedicationOccasionInput = {
  prescriptionItemId: number;
  scheduleDate: string;
  scheduleTime: string;
  issuedAt: string | null;
  nowIso: string;
  scheduledDoses: readonly ScheduledDoseRecord[] | null;
};

const PHILIPPINE_OFFSET_MS = 8 * 60 * 60 * 1000;

export function getMedicationOccasionStatus({
  prescriptionItemId,
  scheduleDate,
  scheduleTime,
  issuedAt,
  nowIso,
  scheduledDoses,
}: MedicationOccasionInput): MedicationOccasionStatus {
  // Validate the prescribed date and time.
  const validDate =
    /^\d{4}-(0[1-9]|1[0-2])-(0[1-9]|[12]\d|3[01])$/.test(
      scheduleDate
    );

  const validTime =
    /^([01]\d|2[0-3]):[0-5]\d$/.test(scheduleTime);

  if (
    !validDate ||
    !validTime ||
    !Number.isInteger(prescriptionItemId) ||
    prescriptionItemId <= 0
  ) {
    return 'unavailable';
  }

  // Convert the prescribed Philippine date/time to an instant.
  const scheduledAt = Date.parse(
    `${scheduleDate}T${scheduleTime}:00+08:00`
  );

  const issuedAtMs = Date.parse(issuedAt ?? '');
  const nowMs = Date.parse(nowIso);

  if (
    !Number.isFinite(scheduledAt) ||
    !Number.isFinite(issuedAtMs) ||
    !Number.isFinite(nowMs)
  ) {
    return 'unavailable';
  }

  // Reject impossible calendar dates such as February 30.
  const normalizedPhilippineDateTime = new Date(
    scheduledAt + PHILIPPINE_OFFSET_MS
  ).toISOString().slice(0, 16);

  if (
    normalizedPhilippineDateTime !==
    `${scheduleDate}T${scheduleTime}`
  ) {
    return 'unavailable';
  }

  // A prescription cannot have an occasion before issuance.
  if (scheduledAt < issuedAtMs) {
    return 'not_scheduled';
  }

  // Without verified history, do not assume anything.
  if (scheduledDoses === null) {
    return 'unavailable';
  }

  // Match both the medication ID and the scheduled instant.
  const alreadyRecorded = scheduledDoses.some(
    (dose) =>
      dose.prescription_item_id === prescriptionItemId &&
      Date.parse(dose.scheduled_for) === scheduledAt
  );

  if (alreadyRecorded) {
    return 'reported_taken';
  }

  // The doctor's prescribed time has not arrived.
  if (scheduledAt > nowMs) {
    return 'upcoming';
  }

  // The time passed without a verified confirmation.
  // This does not prove the patient missed the dose.
  return 'not_confirmed';
}
