
import { useCallback, useRef, useState } from 'react';
import * as Crypto from 'expo-crypto';

import {
  recordPatientMedicationDose,
  type RecordMedicationDosePayload,
  type RecordedMedicationDose,
} from '../services/medicationService';

/*
|--------------------------------------------------------------------------
| CURA - Doctor-Defined Medication Dose Recording
|--------------------------------------------------------------------------
|
| Each fixed scheduled occasion is tracked separately.
| The doctor determines the prescribed administration times.
|
| A retry uses the original UUID, timestamp, and occasion.
| Actual intake is recorded only after patient confirmation.
*/

export type ScheduledDoseOccasion = {
  schedule_date: string;
  schedule_time: string;
};

function getRequestKey(
  prescriptionItemId: number,
  occasion?: ScheduledDoseOccasion
): string {
  if (!occasion) {
    return `${prescriptionItemId}:unscheduled`;
  }

  return (
    `${prescriptionItemId}:` +
    `${occasion.schedule_date}:` +
    `${occasion.schedule_time}`
  );
}

export default function useRecordMedicationDose() {
  const pendingRequestsRef = useRef<
    Map<string, RecordMedicationDosePayload>
  >(new Map());

  const inFlightRef = useRef(false);

  const [recordingMedicationId, setRecordingMedicationId] =
    useState<number | null>(null);

  const [pendingMedicationIds, setPendingMedicationIds] =
    useState<number[]>([]);

  const [pendingOccasionKeys, setPendingOccasionKeys] =
    useState<string[]>([]);

  const [error, setError] = useState<string | null>(null);

  const [lastRecordedDose, setLastRecordedDose] =
    useState<RecordedMedicationDose | null>(null);

  const updatePendingState = useCallback(() => {
    const requests = [
      ...pendingRequestsRef.current.values(),
    ];

    setPendingMedicationIds([
      ...new Set(
        requests.map(
          (request) => request.prescription_item_id
        )
      ),
    ]);

    setPendingOccasionKeys([
      ...pendingRequestsRef.current.keys(),
    ]);
  }, []);

  const recordDose = useCallback(
    async (
      prescriptionItemId: number,
      occasion?: ScheduledDoseOccasion
    ): Promise<boolean> => {
      if (inFlightRef.current) {
        return false;
      }

      if (
        !Number.isSafeInteger(prescriptionItemId) ||
        prescriptionItemId <= 0
      ) {
        setError('Invalid medication selection.');
        return false;
      }

      if (
        occasion &&
        (
          !occasion.schedule_date ||
          !occasion.schedule_time
        )
      ) {
        setError('Invalid prescribed medication occasion.');
        return false;
      }

      const requestKey = getRequestKey(
        prescriptionItemId,
        occasion
      );

      let payload =
        pendingRequestsRef.current.get(requestKey);

      if (!payload) {
        const basePayload = {
          prescription_item_id: prescriptionItemId,
          request_id: Crypto.randomUUID(),
          taken_at: new Date().toISOString(),
        };

        payload = occasion
          ? {
              ...basePayload,
              schedule_date: occasion.schedule_date,
              schedule_time: occasion.schedule_time,
            }
          : basePayload;

        pendingRequestsRef.current.set(
          requestKey,
          payload
        );
      }

      inFlightRef.current = true;
      setRecordingMedicationId(prescriptionItemId);
      setError(null);

      try {
        const recorded = await recordPatientMedicationDose(
          payload
        );

        pendingRequestsRef.current.delete(requestKey);

        updatePendingState();
        setLastRecordedDose(recorded);

        return true;
      } catch {
        // Preserve the original request for uncertain retries.
        // The backend may have saved the record before
        // the response was lost.

        updatePendingState();

        setError(
          'Could not verify this dose confirmation. ' +
          'Check your medication history before retrying. ' +
          'A retry will use the same request.'
        );

        return false;
      } finally {
        inFlightRef.current = false;
        setRecordingMedicationId(null);
      }
    },
    [updatePendingState]
  );

  return {
    recordDose,
    recordingMedicationId,
    pendingMedicationIds,
    pendingOccasionKeys,
    error,
    lastRecordedDose,
  };
}
