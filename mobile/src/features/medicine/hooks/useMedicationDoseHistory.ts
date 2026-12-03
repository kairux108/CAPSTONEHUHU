
import { useCallback, useEffect, useState } from 'react';

import {
  getPatientMedicationDoseHistory,
  type PatientMedicationDosePage,
} from '../services/medicationService';

/*
|--------------------------------------------------------------------------
| CURA - Patient Medication Dose History Hook
|--------------------------------------------------------------------------
| Handles:
| - Loading patient-reported medication history
| - Paginated API responses
| - Loading and error states
| - Manual refreshing
| - Ignoring outdated requests
*/

export default function useMedicationDoseHistory() {
  const [history, setHistory] =
    useState<PatientMedicationDosePage | null>(null);

  const [page, setPage] = useState(1);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [refreshKey, setRefreshKey] = useState(0);

  useEffect(() => {
    let active = true;

    const loadHistory = async () => {
      setLoading(true);
      setError(null);
      setHistory(null);

      try {
        const data = await getPatientMedicationDoseHistory(page);

        if (!active) return;

        setHistory(data);
      } catch {
        if (!active) return;

        setError(
          'Unable to load medication history. Please try again.'
        );
      } finally {
        if (active) {
          setLoading(false);
        }
      }
    };

    void loadHistory();

    return () => {
      active = false;
    };
  }, [page, refreshKey]);

  const changePage = useCallback((nextPage: number) => {
    if (!Number.isInteger(nextPage) || nextPage < 1) {
      return;
    }

    setPage(nextPage);
  }, []);

  const refreshHistory = useCallback(() => {
    // Return to the newest records after a refresh.
    setPage(1);
    setRefreshKey((current) => current + 1);
  }, []);

  return {
    history,
    page,
    loading,
    error,
    changePage,
    refreshHistory,
  };
}
