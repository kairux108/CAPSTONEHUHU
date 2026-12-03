
/**
 * Formats doctor-prescribed 24-hour times for patients.
 *
 * 10:15 -> 10:15 AM
 * 22:15 -> 10:15 PM
 *
 * Display only. Does not modify the stored schedule.
 */
export function formatMedicationTime(time: string): string {
  const match = /^([01]\d|2[0-3]):([0-5]\d)(?::[0-5]\d)?$/.exec(time);

  if (!match) {
    return time;
  }

  const hour = Number(match[1]);
  const minute = match[2];

  const displayHour = hour % 12 || 12;
  const period = hour < 12 ? 'AM' : 'PM';

  return `${displayHour}:${minute} ${period}`;
}
