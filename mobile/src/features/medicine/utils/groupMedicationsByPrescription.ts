
/*
|--------------------------------------------------------------------------
| CURA - Group Medications by Prescription
|--------------------------------------------------------------------------
|
| Purpose:
| - Group medicines belonging to the same prescription
| - Keep different prescriptions separate
| - Preserve all original medication records
| - Preserve the original order
|
| This function does not modify patient data or
| calculate medication schedules.
*/

export type PrescriptionMedicationGroup<T> = {
  prescription_id: number;
  medications: T[];
};

export function groupMedicationsByPrescription<
  T extends { prescription_id: number }
>(
  medications: readonly T[]
): PrescriptionMedicationGroup<T>[] {
  const groups = new Map<number, T[]>();

  for (const medication of medications) {
    const prescriptionId = medication.prescription_id;

    const existingGroup = groups.get(prescriptionId);

    if (existingGroup) {
      existingGroup.push(medication);
    } else {
      groups.set(prescriptionId, [medication]);
    }
  }

  return Array.from(
    groups,
    ([prescription_id, items]) => ({
      prescription_id,
      medications: items,
    })
  );
}
