
/*
|--------------------------------------------------------------------------
| CURA - Medication Calendar Day Indicator
|--------------------------------------------------------------------------
|
| Purpose:
| - Identify dates with patient-reported dose confirmations
| - Keep different prescriptions separate
| - Compare dates using Philippine Standard Time (UTC+8)
| - Never interpret missing confirmations as missed doses
|
| This utility is read-only.
| It does not modify medication records.
*/

export type MedicationDayIndicator =
  | 'has_confirmation'
  | 'no_confirmation'
  | 'unavailable';

type ScheduledDoseRecord = {
  prescription_item_id: number;
  scheduled_for: string;
};

type MedicationDayIndicatorInput = {
  date: string;
  prescriptionItemIds: readonly number[];
  scheduledDoses: readonly ScheduledDoseRecord[] | null;
};

const PHILIPPINE_OFFSET_MS = 8 * 60 * 60 * 1000;

function getPhilippineDate(
  isoValue: string
): string | null {
  const timestamp = Date.parse(isoValue);

  if (!Number.isFinite(timestamp)) {
    return null;
  }

  const philippineTime = new Date(
    timestamp + PHILIPPINE_OFFSET_MS
  );

  return philippineTime.toISOString().slice(0, 10);
}

export function getMedicationDayIndicator({
  date,
  prescriptionItemIds,
  scheduledDoses,
}: MedicationDayIndicatorInput): MedicationDayIndicator {
  // No medication items belong to the selected prescription.
  if (prescriptionItemIds.length === 0) {
    return 'no_confirmation';
  }

  // Validate the selected calendar date.
  if (!/^\d{4}-\d{2}-\d{2}$/.test(date)) {
    return 'unavailable';
  }

  // Confirmation records could not be verified.
  if (scheduledDoses === null) {
    return 'unavailable';
  }

  const medicationIds = new Set(prescriptionItemIds);

  // Only consider confirmations belonging to this
  // prescription and this Philippine calendar date.
  const hasConfirmation = scheduledDoses.some((dose) => {
    if (!medicationIds.has(dose.prescription_item_id)) {
      return false;
    }

    const scheduledDate = getPhilippineDate(
      dose.scheduled_for
    );

    return scheduledDate === date;
  });

  if (hasConfirmation) {
    return 'has_confirmation';
  }

  // No matching confirmation in the supplied records.
  // This does not mean a medication dose was missed.
  return 'no_confirmation';
}
