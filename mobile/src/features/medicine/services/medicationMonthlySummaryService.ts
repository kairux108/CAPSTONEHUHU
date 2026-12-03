
import api from '../../../services/api';

/*
|--------------------------------------------------------------------------
| CURA - Monthly Medication Summary Service
|--------------------------------------------------------------------------
|
| Retrieves patient-reported medication confirmation counts
| for the selected prescription and calendar month.
|
| Optional prescriptionItemId:
| - Omitted: All medications in the prescription
| - Provided: One specific medication
|
| This service is read-only.
*/

export type MedicationMonthlyDay = {
  date: string;
  confirmed_count: number;
};

export type MedicationMonthlySummary = {
  month: string;
  prescription_id: number;
  days: MedicationMonthlyDay[];
};

export async function getMedicationMonthlySummary(
  month: string,
  prescriptionId: number,
  prescriptionItemId?: number
): Promise<MedicationMonthlySummary> {
  const response = await api.get<MedicationMonthlySummary>(
    '/patient/medication-doses/monthly',
    {
      params: {
        month,
        prescription_id: prescriptionId,
        ...(prescriptionItemId !== undefined
          ? { prescription_item_id: prescriptionItemId }
          : {}),
      },
    }
  );

  const data = response.data;

  if (
    !data ||
    data.month !== month ||
    data.prescription_id !== prescriptionId ||
    !Array.isArray(data.days) ||
    !data.days.every(
      (day) =>
        typeof day.date === 'string' &&
        /^\d{4}-\d{2}-\d{2}$/.test(day.date) &&
        Number.isInteger(day.confirmed_count) &&
        day.confirmed_count > 0
    )
  ) {
    throw new Error(
      'Invalid monthly medication summary response.'
    );
  }

  return data;
}
