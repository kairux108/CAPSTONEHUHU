
/*
|--------------------------------------------------------------------------
| CURA - Medication Calendar Utility
|--------------------------------------------------------------------------
|
| Purpose:
| - Generate calendar dates for a selected month
| - Start each calendar week on Sunday
| - Handle months with 28, 29, 30, or 31 days
| - Support leap years
| - Fill incomplete weeks with null values
|
| This utility generates dates only.
| It does NOT automatically mark medication doses as taken
| or missed.
*/

export type MedicationCalendarDay = string | null;

export function buildMedicationCalendarMonth(
  year: number,
  month: number
): MedicationCalendarDay[] {
  if (
    !Number.isInteger(year) ||
    year < 100 ||
    year > 9999 ||
    !Number.isInteger(month) ||
    month < 1 ||
    month > 12
  ) {
    throw new RangeError('Invalid calendar year or month.');
  }

  const days: MedicationCalendarDay[] = [];

  // Sunday = 0, Monday = 1, ..., Saturday = 6.
  // UTC prevents the device timezone from shifting dates.
  const firstWeekday = new Date(
    Date.UTC(year, month - 1, 1)
  ).getUTCDay();

  // Day 0 of the following month = final day of this month.
  const daysInMonth = new Date(
    Date.UTC(year, month, 0)
  ).getUTCDate();

  // Add empty cells before the first day.
  for (let index = 0; index < firstWeekday; index++) {
    days.push(null);
  }

  // Add actual dates in YYYY-MM-DD format.
  for (let day = 1; day <= daysInMonth; day++) {
    const formattedYear = String(year).padStart(4, '0');
    const formattedMonth = String(month).padStart(2, '0');
    const formattedDay = String(day).padStart(2, '0');

    days.push(
      `${formattedYear}-${formattedMonth}-${formattedDay}`
    );
  }

  // Fill the final week to a complete seven-day row.
  while (days.length % 7 !== 0) {
    days.push(null);
  }

  return days;
}
