
import {
  useCallback,
  useEffect,
  useState,
} from 'react';

import {
  getPatientScheduledMedicationDoses,
  type PatientScheduledMedicationDose,
} from '../services/medicationService';

/*
|--------------------------------------------------------------------------
| CURA - Scheduled Medication Dose History Hook
|--------------------------------------------------------------------------
|
| Loads patient-reported confirmations for a selected
| Philippine calendar date.
|
| A null result means the data has not been verified.
| An empty array means the request succeeded but no
| scheduled confirmations were returned.
*/

export default function useScheduledMedicationDoses(
  date: string
) {
  const [doses, setDoses] = useState<
    PatientScheduledMedicationDose[] | null
  >(null);

  const [loading, setLoading] = useState(true);

  const [error, setError] = useState<string | null>(
    null
  );

  const [refreshKey, setRefreshKey] = useState(0);

  useEffect(() => {
    let active = true;

    const loadScheduledDoses = async () => {
      setLoading(true);
      setError(null);
      setDoses(null);

      try {
        const result =
          await getPatientScheduledMedicationDoses(
            date
          );

        if (!active) return;

        setDoses(result);
      } catch {
        if (!active) return;

        setError(
          'Unable to verify scheduled medication ' +
          'confirmations. Please try again.'
        );
      } finally {
        if (active) {
          setLoading(false);
        }
      }
    };

    void loadScheduledDoses();

    return () => {
      active = false;
    };
  }, [date, refreshKey]);

  const refreshScheduledDoses = useCallback(() => {
    setRefreshKey((current) => current + 1);
  }, []);

  return {
    doses,
    loading,
    error,
    refreshScheduledDoses,
  };
}
