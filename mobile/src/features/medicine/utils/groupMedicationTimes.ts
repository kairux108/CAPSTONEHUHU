
/*
|--------------------------------------------------------------------------
| CURA - Group Medications by Prescribed Time
|--------------------------------------------------------------------------
|
| - Groups fixed-time medication occasions for display.
| - Preserves each medication's individual identity.
| - Normalizes equivalent prescribed clock times.
| - Prevents duplicate medication entries in a time group.
| - Does not generate or change prescribed times.
| - Does not include as-needed medications.
| - Does not imply medicines are safe to take together.
*/

export type MedicationTimeGroup<T> = {
  time: string;
  medications: T[];
};

export function groupMedicationTimes<
  T extends {
    id: number;
    schedule_type: string | null;
    as_needed: boolean;
    administration_times: string[] | null;
  }
>(
  medications: readonly T[]
): MedicationTimeGroup<T>[] {
  const groups = new Map<string, T[]>();

  for (const medication of medications) {
    if (
      medication.schedule_type !== 'fixed' ||
      medication.as_needed ||
      !medication.administration_times
    ) {
      continue;
    }

    // Track normalized times for this medication.
    const uniqueTimes = new Set<string>();

    for (const prescribedTime of medication.administration_times) {
      const match =
        /^([01]\d|2[0-3]):([0-5]\d)(?::00)?$/.exec(prescribedTime);

      if (!match) continue;

      // Both "08:00" and "08:00:00" become "08:00".
      const time = `${match[1]}:${match[2]}`;

      // Prevent the same medication appearing twice
      // at an equivalent prescribed time.
      if (uniqueTimes.has(time)) continue;

      uniqueTimes.add(time);

      const existing = groups.get(time);

      if (existing) {
        existing.push(medication);
      } else {
        groups.set(time, [medication]);
      }
    }
  }

  return Array.from(groups, ([time, items]) => ({
    time,
    medications: items,
  })).sort((a, b) => a.time.localeCompare(b.time));
}
