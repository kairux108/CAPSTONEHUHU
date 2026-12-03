
import {
  useCallback,
  useEffect,
  useState,
} from 'react';

import {
  getMedicationMonthlySummary,
  type MedicationMonthlySummary,
} from '../services/medicationMonthlySummaryService';

/*
|--------------------------------------------------------------------------
| CURA - Monthly Medication Summary Hook
|--------------------------------------------------------------------------
|
| Features:
| - Loads confirmations for the selected calendar month
| - Supports all medications or one selected medication
| - Prevents outdated responses from replacing newer data
| - Supports manual refresh
| - Keeps medication confirmation data read-only
*/

type MonthlySummaryState = {
  requestKey: string;
  summary: MedicationMonthlySummary | null;
  error: string | null;
};

export default function useMedicationMonthlySummary(
  month: string,
  prescriptionId: number,
  prescriptionItemId?: number
) {
  const [refreshVersion, setRefreshVersion] = useState(0);

  const [state, setState] = useState<MonthlySummaryState>({
    requestKey: '',
    summary: null,
    error: null,
  });

  const requestKey = JSON.stringify([
    month,
    prescriptionId,
    prescriptionItemId ?? null,
    refreshVersion,
  ]);

  /*
  |--------------------------------------------------------------------------
  | Load Monthly Medication Summary
  |--------------------------------------------------------------------------
  */

  useEffect(() => {
    let cancelled = false;

    getMedicationMonthlySummary(
      month,
      prescriptionId,
      prescriptionItemId
    )
      .then((result) => {
        if (cancelled) {
          return;
        }

        setState({
          requestKey,
          summary: result,
          error: null,
        });
      })
      .catch(() => {
        if (cancelled) {
          return;
        }

        setState({
          requestKey,
          summary: null,
          error:
            'Unable to load monthly medication confirmations.',
        });
      });

    return () => {
      cancelled = true;
    };
  }, [
    month,
    prescriptionId,
    prescriptionItemId,
    requestKey,
  ]);

  /*
  |--------------------------------------------------------------------------
  | Manual Refresh
  |--------------------------------------------------------------------------
  */

  const refreshMonthlySummary = useCallback(() => {
    setRefreshVersion((previous) => previous + 1);
  }, []);

  /*
  |--------------------------------------------------------------------------
  | Prevent Displaying Outdated Data
  |--------------------------------------------------------------------------
  */

  const isCurrentRequest = state.requestKey === requestKey;

  return {
    summary: isCurrentRequest ? state.summary : null,
    loading: !isCurrentRequest,
    error: isCurrentRequest ? state.error : null,
    refreshMonthlySummary,
  };
}
