import api from '../../../services/api';

/*
|--------------------------------------------------------------------------
| CURA - Patient Medication Service
|--------------------------------------------------------------------------
| Read-only access to medications from issued prescriptions.
| Patient identity is determined by Laravel authentication.
*/

export type PatientMedication = {
  id: number;
  prescription_id: number;
  prescriber_name: string | null;
  medicine: string;
  strength: string | null;
  dosage: string | null;
  frequency: string | null;
  duration_days: number | null;
  duration: string | null;
  instructions: string | null;

  schedule_type: string | null;
  as_needed: boolean;
  administration_times: string[] | null;
  interval_hours: number | null;
  interval_scope: string | null;
  meal_relation: string | null;
  timing_instructions: string | null;

  issued_at: string | null;
};

type PatientMedicationsResponse = {
  medications: PatientMedication[];
};

/*
|--------------------------------------------------------------------------
| Retrieve Patient Medications
|--------------------------------------------------------------------------
*/

export async function getPatientMedications(): Promise<
  PatientMedication[]
> {
  const response = await api.get<PatientMedicationsResponse>(
    '/patient/medications'
  );

  if (!Array.isArray(response.data?.medications)) {
    throw new Error('Invalid medication response.');
  }

  return response.data.medications;
}

/*
|--------------------------------------------------------------------------
| CURA - Patient Medication Dose History
|--------------------------------------------------------------------------
| Patient-reported medication confirmations.
| Records are retrieved from the authenticated patient's history.
*/

export type PatientMedicationDoseLog = {
  id: number;
  prescription_item_id: number;
  medicine: string;
  strength: string | null;
  dosage: string | null;
  taken_at: string;
  scheduled_for: string | null;
  recorded_at: string;
};

export type PatientMedicationDosePage = {
  data: PatientMedicationDoseLog[];
  current_page: number;
  last_page: number;
  per_page: number;
  total: number;
};

type PatientMedicationDoseHistoryResponse = {
  dose_logs: PatientMedicationDosePage;
};

export async function getPatientMedicationDoseHistory(
  page = 1
): Promise<PatientMedicationDosePage> {
  const response =
    await api.get<PatientMedicationDoseHistoryResponse>(
      '/patient/medication-doses',
      {
        params: { page },
      }
    );

  const history = response.data?.dose_logs;

  if (
    !history ||
    !Array.isArray(history.data) ||
    typeof history.current_page !== 'number' ||
    typeof history.last_page !== 'number' ||
    typeof history.total !== 'number'
  ) {
    throw new Error('Invalid medication history response.');
  }

  return history;
}

/*
|--------------------------------------------------------------------------
| CURA - Patient Medication Dose Recording
|--------------------------------------------------------------------------
| A dose is recorded only after explicit patient confirmation.
| The backend determines patient ownership and validates eligibility.
*/


/*
|--------------------------------------------------------------------------
| Medication Dose Request
|--------------------------------------------------------------------------
|
| taken_at is the patient's reported actual intake time.
|
| schedule_date and schedule_time identify the doctor-
| prescribed occasion selected by the patient.
|
| Fixed schedules require both values.
| PRN and other unscheduled reporting workflows may
| omit them, subject to backend validation.
*/

type BaseMedicationDosePayload = {
  prescription_item_id: number;
  request_id: string;
  taken_at: string;
};

export type RecordMedicationDosePayload =
  BaseMedicationDosePayload &
    (
      | {
          schedule_date: string;
          schedule_time: string;
        }
      | {
          schedule_date?: never;
          schedule_time?: never;
        }
    );


export type RecordedMedicationDose = {
  id: number;
  prescription_item_id: number;
  taken_at: string;
  scheduled_for: string | null;
  recorded_at: string;
};

type RecordMedicationDoseResponse = {
  dose_log: RecordedMedicationDose;
};

export async function recordPatientMedicationDose(
  payload: RecordMedicationDosePayload
): Promise<RecordedMedicationDose> {
  const response = await api.post<RecordMedicationDoseResponse>(
    '/patient/medication-doses',
    payload
  );

  const doseLog = response.data?.dose_log;

  if (
    !doseLog ||
    typeof doseLog.id !== 'number' ||
    doseLog.prescription_item_id !== payload.prescription_item_id
  ) {
    throw new Error('Invalid medication dose response.');
  }

  return doseLog;
}

/*
|--------------------------------------------------------------------------
| CURA - Scheduled Medication Dose History
|--------------------------------------------------------------------------
|
| Retrieves patient-reported confirmations for one
| Philippine calendar date.
|
| The backend verifies patient ownership.
| This function does not calculate or prescribe dose times.
*/

export type PatientScheduledMedicationDose = {
  id: number;
  prescription_item_id: number;
  scheduled_for: string;
  taken_at: string;
};

type PatientScheduledMedicationDoseResponse = {
  date: string;
  scheduled_doses: PatientScheduledMedicationDose[];
};

export async function getPatientScheduledMedicationDoses(
  date: string
): Promise<PatientScheduledMedicationDose[]> {
  const response =
    await api.get<PatientScheduledMedicationDoseResponse>(
      '/patient/medication-doses/scheduled',
      {
        params: { date },
      }
    );

  const data = response.data;

  if (
    data?.date !== date ||
    !Array.isArray(data?.scheduled_doses) ||
    !data.scheduled_doses.every(
      (dose) =>
        Number.isSafeInteger(dose?.id) &&
        Number.isSafeInteger(dose?.prescription_item_id) &&
        typeof dose?.scheduled_for === 'string' &&
        typeof dose?.taken_at === 'string'
    )
  ) {
    throw new Error(
      'Invalid scheduled medication dose response.'
    );
  }

  return data.scheduled_doses;
}
