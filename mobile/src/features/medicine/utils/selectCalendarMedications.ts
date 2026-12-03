
/*
|--------------------------------------------------------------------------
| CURA - Calendar Medication Selection
|--------------------------------------------------------------------------
|
| Purpose:
| - Show all medications from a selected prescription
| - Optionally filter to one specific medication
| - Prevent medications from other prescriptions mixing
| - Preserve original medication records and their order
|
| This function is read-only.
| It does not modify prescriptions or dose confirmations.
*/

export function selectCalendarMedications<
  T extends {
    id: number;
    prescription_id: number;
  }
>(
  medications: readonly T[],
  prescriptionId: number,
  prescriptionItemId: number | null
): T[] {
  return medications.filter((medication) => {
    // Only medications from the requested prescription.
    if (medication.prescription_id !== prescriptionId) {
      return false;
    }

    // null means "All Medications".
    if (prescriptionItemId === null) {
      return true;
    }

    // Otherwise show only the selected medication.
    return medication.id === prescriptionItemId;
  });
}
