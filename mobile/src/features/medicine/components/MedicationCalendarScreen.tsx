import { useEffect, useMemo, useState } from 'react';
import { formatMedicationTime } from '../utils/formatMedicationTime';
import {
  ActivityIndicator,
  Pressable,
  StyleSheet,
  Text,
  View,
} from 'react-native';

import { Colors } from '../../../constants/colors';
import type { PatientMedication } from '../services/medicationService';
import useScheduledMedicationDoses from '../hooks/useScheduledMedicationDoses';
import useMedicationMonthlySummary from '../hooks/useMedicationMonthlySummary';
import { getMedicationOccasionStatus, type MedicationOccasionStatus } from '../utils/medicationOccasionStatus';
import { buildMedicationCalendarMonth } from '../utils/medicationCalendar';
import { getMedicationDayIndicator } from '../utils/medicationDayIndicator';
import { selectCalendarMedications } from '../utils/selectCalendarMedications';
import { groupMedicationTimes } from '../utils/groupMedicationTimes';

const PHILIPPINE_UTC_OFFSET_MS = 8 * 60 * 60 * 1000;
const WEEKDAYS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];

function philippineToday(): string {
  return new Date(Date.now() + PHILIPPINE_UTC_OFFSET_MS)
    .toISOString()
    .slice(0, 10);
}

function formatMonth(year: number, month: number): string {
  return new Date(Date.UTC(year, month - 1, 1)).toLocaleDateString(
    'en-PH',
    { timeZone: 'UTC', month: 'long', year: 'numeric' }
  );
}

function formatSelectedDate(value: string): string {
  return new Date(`${value}T00:00:00Z`).toLocaleDateString('en-PH', {
    timeZone: 'UTC',
    year: 'numeric',
    month: 'long',
    day: 'numeric',
  });
}

type MedicationCalendarScreenProps = {
  prescriptionId: number;
  medications: PatientMedication[];
  onBack: () => void;
};

const statusLabels: Record<MedicationOccasionStatus, string> = {
  reported_taken: 'Reported taken (patient-reported)',
  upcoming: 'Upcoming prescribed time',
  not_confirmed: 'Not confirmed — not necessarily missed',
  not_scheduled: 'Before prescription issuance',
  unavailable: 'Confirmation status unavailable',
};

/**
 * Date-specific, read-only calendar.
 * Displays fixed-time occasions only; no dose reporting is performed here.
 * Interval, meal, custom and PRN instructions remain in prescription details.
 */
export default function MedicationCalendarScreen({
  prescriptionId,
  medications,
  onBack,
}: MedicationCalendarScreenProps) {
  const [selectedDate, setSelectedDate] = useState(philippineToday);
  const [selectedMedicationId, setSelectedMedicationId] = useState<number | null>(null);
  const [nowIso, setNowIso] = useState(() => new Date().toISOString());

  // Statuses update as prescribed times arrive, without recording any dose.
  useEffect(() => {
    const intervalId = setInterval(() => {
      setNowIso(new Date().toISOString());
    }, 30000);
    return () => clearInterval(intervalId);
  }, []);

  const {
    doses,
    loading,
    error,
    refreshScheduledDoses,
  } = useScheduledMedicationDoses(selectedDate);

  // Keep all medication filters within this prescription only.
  const prescriptionMedications = medications.filter(
    (medication) => medication.prescription_id === prescriptionId
  );
  const selectedMedications = selectCalendarMedications(
    medications,
    prescriptionId,
    selectedMedicationId
  );

  // Group fixed clock-time occasions for display only.
  // A matching time does not mean medications should be taken together.
  const timeGroups = groupMedicationTimes(selectedMedications);
  const groupedMedicationIds = new Set(
    timeGroups.flatMap((group) => group.medications.map((medication) => medication.id))
  );
  const medicationsWithoutFixedTimes = selectedMedications.filter(
    (medication) => !groupedMedicationIds.has(medication.id)
  );

  const monthKey = selectedDate.slice(0, 7);
  const {
    summary: monthlySummary,
    loading: monthlyLoading,
    error: monthlyError,
    refreshMonthlySummary,
  } = useMedicationMonthlySummary(
    monthKey,
    prescriptionId,
    selectedMedicationId ?? undefined
  );

  // A loading/failed daily request cannot establish that confirmation is absent.
  const verifiedDoses = loading || error ? null : doses;

  // If monthly data is temporarily unavailable, the selected date can
  // still show its independently verified daily confirmation indicator.
  const selectedDateIndicator = getMedicationDayIndicator({
    date: selectedDate,
    prescriptionItemIds: selectedMedications.map((medication) => medication.id),
    scheduledDoses: verifiedDoses,
  });

  const confirmedDates = new Set(
    monthlySummary?.days
      .filter((day) => day.confirmed_count > 0)
      .map((day) => day.date) ?? []
  );

  const hasReportedConfirmation = (date: string): boolean => {
    if (monthlySummary !== null) {
      return confirmedDates.has(date);
    }
    return date === selectedDate && selectedDateIndicator === 'has_confirmation';
  };

  const year = Number(selectedDate.slice(0, 4));
  const month = Number(selectedDate.slice(5, 7));

  const calendarDays = useMemo(
    () => buildMedicationCalendarMonth(year, month),
    [year, month]
  );

  const today = philippineToday();

  const changeMonth = (offset: number) => {
    const next = new Date(Date.UTC(year, month - 1 + offset, 1));
    const nextYear = next.getUTCFullYear();
    if (nextYear < 100 || nextYear > 9999) return;

    const nextMonth = String(next.getUTCMonth() + 1).padStart(2, '0');
    setSelectedDate(`${nextYear}-${nextMonth}-01`);
  };

  return (
    <View style={styles.container}>
      <Pressable
        onPress={onBack}
        accessibilityRole="button"
        accessibilityLabel="Back to prescription details"
        style={styles.backButton}
      >
        <Text style={styles.backText}>‹ Back to Prescription</Text>
      </Pressable>

      <Text style={styles.title}>Medication Calendar</Text>
      <Text style={styles.subtitle}>
        Prescription #{prescriptionId} · {prescriptionMedications.length} prescribed{' '}
        {prescriptionMedications.length === 1 ? 'medication' : 'medications'}
      </Text>

      <View style={styles.filterSection}>
        <Text style={styles.filterTitle}>Calendar view</Text>
        <View style={styles.filterWrap}>
          <Pressable
            onPress={() => setSelectedMedicationId(null)}
            accessibilityRole="button"
            accessibilityState={{ selected: selectedMedicationId === null }}
            style={[
              styles.filterButton,
              selectedMedicationId === null && styles.activeFilterButton,
            ]}
          >
            <Text style={[
              styles.filterText,
              selectedMedicationId === null && styles.activeFilterText,
            ]}>
              All Medications
            </Text>
          </Pressable>
          {prescriptionMedications.map((medication) => (
            <Pressable
              key={medication.id}
              onPress={() => setSelectedMedicationId(medication.id)}
              accessibilityRole="button"
              accessibilityState={{ selected: selectedMedicationId === medication.id }}
              accessibilityLabel={`Show calendar for ${medication.medicine}`}
              style={[
                styles.filterButton,
                selectedMedicationId === medication.id && styles.activeFilterButton,
              ]}
            >
              <Text style={[
                styles.filterText,
                selectedMedicationId === medication.id && styles.activeFilterText,
              ]}>
                {medication.medicine}
              </Text>
            </Pressable>
          ))}
        </View>
      </View>

      <View style={styles.calendarCard}>
        <View style={styles.monthHeader}>
          <Pressable
            onPress={() => changeMonth(-1)}
            accessibilityRole="button"
            accessibilityLabel="Previous month"
            style={styles.monthButton}
          >
            <Text style={styles.monthArrow}>‹</Text>
          </Pressable>

          <Text style={styles.monthTitle}>{formatMonth(year, month)}</Text>

          <Pressable
            onPress={() => changeMonth(1)}
            accessibilityRole="button"
            accessibilityLabel="Next month"
            style={styles.monthButton}
          >
            <Text style={styles.monthArrow}>›</Text>
          </Pressable>
        </View>

        <View style={styles.calendarGrid}>
          {WEEKDAYS.map((weekday) => (
            <View key={weekday} style={styles.dayCell}>
              <Text style={styles.weekdayText}>{weekday}</Text>
            </View>
          ))}

          {calendarDays.map((day, index) => (
            <View key={`${year}-${month}-${index}`} style={styles.dayCell}>
              {day === null ? (
                <View style={styles.dayButton} />
              ) : (
                <Pressable
                  onPress={() => setSelectedDate(day)}
                  accessibilityRole="button"
                  accessibilityLabel={`Select ${formatSelectedDate(day)}`}
                  accessibilityState={{ selected: day === selectedDate }}
                  style={[
                    styles.dayButton,
                    day === today && styles.todayCell,
                    day === selectedDate && styles.selectedCell,
                  ]}
                >
                  <Text
                    style={[
                      styles.dayNumber,
                      day === selectedDate && styles.selectedDayNumber,
                    ]}
                  >
                    {Number(day.slice(-2))}
                  </Text>
                  {hasReportedConfirmation(day) && (
                    <View style={styles.confirmationDot} />
                  )}
                </Pressable>
              )}
            </View>
          ))}
        </View>
        <View style={styles.indicatorLegend}>
          <View style={styles.legendDot} />
          <Text style={styles.legendText}>
            Green dot: at least one patient-reported confirmation on that
            prescribed date for the selected calendar view. It does not mean
            every dose was taken.
          </Text>
        </View>
        {monthlyLoading && (
          <View style={styles.loadingRow}>
            <ActivityIndicator size="small" color={Colors.primary} />
            <Text style={styles.legendText}>Loading monthly confirmation dates...</Text>
          </View>
        )}
        {monthlyError && (
          <Text style={styles.errorText}>
            Monthly indicators unavailable. Only the selected day can show
            a separately verified confirmation. Refresh to retry.
          </Text>
        )}
      </View>

      <View style={styles.dayDetailCard}>
        <View style={styles.dayDetailHeader}>
          <Text style={styles.dayDetailTitle}>
            {formatSelectedDate(selectedDate)}
          </Text>
          <Pressable
            onPress={() => {
              void refreshScheduledDoses();
              refreshMonthlySummary();
            }}
            accessibilityRole="button"
            accessibilityLabel="Refresh medication confirmations for selected date"
            style={styles.refreshButton}
          >
            <Text style={styles.refreshText}>Refresh</Text>
          </Pressable>
        </View>

        {loading && (
          <View style={styles.loadingRow}>
            <ActivityIndicator color={Colors.primary} />
            <Text style={styles.dayDetailDescription}>
              Checking this date&apos;s patient-reported confirmations...
            </Text>
          </View>
        )}

        {error && (
          <Text style={styles.errorText}>
            Could not verify confirmation history. Use Refresh to retry.
          </Text>
        )}

        {selectedMedications.length === 0 && (
          <Text style={styles.dayDetailDescription}>
            No medicines found for this prescription.
          </Text>
        )}
        {timeGroups.map((group) => (
          <View key={group.time} style={styles.timeGroupCard}>
            <View style={styles.timeGroupHeader}>
              <Text style={styles.timeGroupTitle}>
                {formatMedicationTime(group.time)}
              </Text>
              <Text style={styles.timeGroupCount}>
                {group.medications.length}{' '}
                {group.medications.length === 1 ? 'medication' : 'medications'}
              </Text>
            </View>
            {group.medications.map((medication) => {
              // Every medicine gets its own independent confirmation status.
              const status = getMedicationOccasionStatus({
                prescriptionItemId: medication.id,
                scheduleDate: selectedDate,
                scheduleTime: group.time,
                issuedAt: medication.issued_at,
                nowIso,
                scheduledDoses: verifiedDoses,
              });

              return (
                <View
                  key={`${group.time}-${medication.id}`}
                  style={styles.timeMedicationRow}
                >
                  <View style={styles.timeMedicationDetails}>
                    <Text style={styles.medicineName}>
                      {medication.medicine}
                    </Text>
                    {!!medication.strength && (
                      <Text style={styles.dayDetailDescription}>
                        {medication.strength}
                      </Text>
                    )}
                  </View>
                      <Text
                        style={[
                          styles.groupedStatusText,
                          status === 'not_confirmed' && {
                            color: '#DC2626', // Red - overdue, unconfirmed
                          },
                          status === 'reported_taken' && {
                            color: '#16A34A', // Green - patient-reported taken
                          },
                        ]}
                      >
                        {statusLabels[status]}
                      </Text>
                </View>
              );
            })}
          </View>
        ))}

        {medicationsWithoutFixedTimes.map((medication) => (
          <View key={medication.id} style={styles.medicationCard}>
            <Text style={styles.medicineName}>{medication.medicine}</Text>
            {!!medication.strength && (
              <Text style={styles.dayDetailDescription}>
                {medication.strength}
              </Text>
            )}
            <Text style={styles.dayDetailDescription}>
              Fixed clock-time occasions are not available for this medication.
              Review its doctor-provided schedule in Prescription Details.
            </Text>
          </View>
        ))}

        {timeGroups.length > 0 && (
          <Text style={styles.dayDetailDescription}>
            Medicines shown under the same time have matching prescribed clock
            times. Their dose confirmations are separate, and this grouping
            does not establish that they are safe to take together.
          </Text>
        )}

        <Text style={styles.safetyText}>
          Green dots summarize scheduled occasions with patient-reported
          confirmations, not treatment adherence. Dates without dots are not
          necessarily missed doses. These are fixed clock times from the
          prescription, not proof that treatment remains active on the selected
          date; the API does not provide a definitive course start/end date.
          Follow your prescriber&apos;s instructions.
        </Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { gap: 16 },
  backButton: { alignSelf: 'flex-start', paddingVertical: 8, paddingRight: 12 },
  backText: { color: Colors.primaryDark, fontWeight: '700', fontSize: 14 },
  title: { color: Colors.text, fontWeight: '800', fontSize: 24 },
  subtitle: { color: Colors.muted, fontSize: 13, lineHeight: 20 },
  filterSection: { gap: 8 },
  filterTitle: { color: Colors.text, fontSize: 13, fontWeight: '700' },
  filterWrap: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  filterButton: {
    backgroundColor: Colors.surface,
    borderColor: Colors.border,
    borderWidth: 1,
    borderRadius: 12,
    paddingHorizontal: 12,
    paddingVertical: 9,
  },
  activeFilterButton: {
    backgroundColor: Colors.primaryDark,
    borderColor: Colors.primaryDark,
  },
  filterText: { color: Colors.text, fontSize: 12, fontWeight: '600' },
  activeFilterText: { color: Colors.white },
  calendarCard: {
    backgroundColor: Colors.surface,
    borderColor: Colors.border,
    borderWidth: 1,
    borderRadius: 18,
    padding: 12,
    gap: 12,
  },
  monthHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  monthButton: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    minWidth: 40,
    alignItems: 'center',
  },
  monthArrow: { color: Colors.primaryDark, fontSize: 26 },
  monthTitle: { color: Colors.text, fontWeight: '800', fontSize: 16 },
  calendarGrid: { flexDirection: 'row', flexWrap: 'wrap' },
  dayCell: { width: '14.285714%', padding: 2, alignItems: 'center' },
  weekdayText: { color: Colors.muted, fontSize: 11, fontWeight: '700' },
  dayButton: {
    width: '100%',
    height: 42,
    justifyContent: 'center',
    alignItems: 'center',
    borderRadius: 10,
  },
  todayCell: { borderColor: Colors.primary, borderWidth: 1 },
  selectedCell: { backgroundColor: Colors.primaryDark },
  dayNumber: { color: Colors.text, fontSize: 13 },
  selectedDayNumber: { color: Colors.white, fontWeight: '800' },
  confirmationDot: {
    width: 7,
    height: 7,
    borderRadius: 4,
    backgroundColor: Colors.success,
    borderWidth: 1,
    borderColor: Colors.white,
    position: 'absolute',
    bottom: 3,
  },
  indicatorLegend: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  legendDot: { width: 7, height: 7, borderRadius: 4, backgroundColor: Colors.success },
  legendText: { color: Colors.muted, fontSize: 11, lineHeight: 16, flex: 1 },
  dayDetailCard: {
    backgroundColor: Colors.surface,
    borderRadius: 16,
    padding: 18,
    gap: 9,
  },
  dayDetailTitle: { color: Colors.text, fontSize: 16, fontWeight: '800', flex: 1 },
  dayDetailHeader: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  refreshButton: { borderRadius: 10, paddingHorizontal: 12, paddingVertical: 8, backgroundColor: Colors.background },
  refreshText: { fontSize: 12, fontWeight: '700', color: Colors.primaryDark },
  loadingRow: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  errorText: { color: Colors.danger, fontSize: 13, lineHeight: 19 },
  timeGroupCard: {
    borderTopWidth: 1,
    borderTopColor: Colors.border,
    paddingTop: 12,
    gap: 8,
  },
  timeGroupHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 8,
  },
  timeGroupTitle: {
    color: Colors.primaryDark,
    fontSize: 16,
    fontWeight: '800',
  },
  timeGroupCount: { color: Colors.muted, fontSize: 12 },
  timeMedicationRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 12,
    paddingVertical: 7,
  },
  timeMedicationDetails: { flex: 1, gap: 3 },
  groupedStatusText: {
    flex: 1,
    color: Colors.muted,
    fontSize: 12,
    lineHeight: 19,
  },
  medicationCard: { borderTopWidth: 1, borderTopColor: Colors.border, paddingTop: 12, gap: 7 },
  medicineName: { color: Colors.text, fontSize: 15, fontWeight: '700' },
  statusRow: { flexDirection: 'row', alignItems: 'flex-start', gap: 12, paddingVertical: 4 },
  statusTime: { color: Colors.text, width: 45, fontWeight: '700', fontSize: 13 },
  statusText: { color: Colors.muted, flex: 1, lineHeight: 19, fontSize: 12 },
  dayDetailDescription: { color: Colors.muted, fontSize: 13, lineHeight: 20 },
  safetyText: { color: Colors.muted, fontSize: 11, lineHeight: 18 },
});
