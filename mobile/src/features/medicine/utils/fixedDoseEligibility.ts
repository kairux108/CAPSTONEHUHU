
export type FixedDoseEligibilityInput = {
  date: string;
  time: string;
  issuedAt: string | null;
  nowMs: number;
  historyVerified: boolean;
  alreadyRecorded: boolean;
};

export function canConfirmFixedDose(
  input: FixedDoseEligibilityInput
): boolean {
  const {
    date,
    time,
    issuedAt,
    nowMs,
    historyVerified,
    alreadyRecorded,
  } = input;

  // Never enable confirmation if history is unavailable
  // or the occasion was already confirmed.
  if (!historyVerified || alreadyRecorded) {
    return false;
  }

  // The occasion must come from a valid doctor-defined
  // date and administration time.
  if (
    !/^\d{4}-\d{2}-\d{2}$/.test(date) ||
    !/^([01]\d|2[0-3]):[0-5]\d$/.test(time) ||
    !issuedAt
  ) {
    return false;
  }

  const scheduledAt = Date.parse(
    `${date}T${time}:00+08:00`
  );

  const issuedAtMs = Date.parse(issuedAt);

  if (
    !Number.isFinite(scheduledAt) ||
    !Number.isFinite(issuedAtMs) ||
    !Number.isFinite(nowMs)
  ) {
    return false;
  }

  // Never enable a fixed occasion that predates issuance
  // or has not arrived yet.
  return (
    scheduledAt >= issuedAtMs &&
    nowMs >= scheduledAt
  );
}
