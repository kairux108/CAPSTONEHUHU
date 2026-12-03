import { useEffect, useState } from 'react';
import { formatMedicationTime } from '../utils/formatMedicationTime';
import {
  ActivityIndicator,
  Alert,
  BackHandler,
  Pressable,
  RefreshControl,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';

import { SafeAreaView } from 'react-native-safe-area-context';

import { Colors } from '../../../constants/colors';
import useMedications from '../hooks/useMedications';
import useRecordMedicationDose, {
  type ScheduledDoseOccasion,
} from '../hooks/useRecordMedicationDose';
import { canConfirmFixedDose } from '../utils/fixedDoseEligibility';
import useScheduledMedicationDoses from '../hooks/useScheduledMedicationDoses';
import type {
  PatientMedication,
  PatientScheduledMedicationDose,
  RecordedMedicationDose,
} from '../services/medicationService';
import MarkAsTakenButton from './MarkAsTakenButton';
import MedicationHistorySection from './MedicationHistorySection';
import PrescriptionOverview from './PrescriptionOverview';
import MedicationCalendarScreen from './MedicationCalendarScreen';
import { groupMedicationsByPrescription } from '../utils/groupMedicationsByPrescription';


const PHILIPPINE_UTC_OFFSET_MS = 8 * 60 * 60 * 1000;

function getPhilippineToday(): string {
  const now = new Date();

  // Philippine Standard Time is UTC+8.
  const philippineTime = new Date(
    now.getTime() + PHILIPPINE_UTC_OFFSET_MS
  );

  return philippineTime.toISOString().slice(0, 10);
}

function getPhilippineDateTime(
  value: string
): string | null {
  const date = new Date(value);

  if (Number.isNaN(date.getTime())) {
    return null;
  }

  // Philippine Standard Time is UTC+8.
  const philippineTime = new Date(
    date.getTime() + PHILIPPINE_UTC_OFFSET_MS
  );

  // Returns YYYY-MM-DDTHH:mm
  return philippineTime.toISOString().slice(0, 16);
}

function formatDate(value: string | null): string {
  if (!value) return 'Not specified';

  const date = new Date(value);

  if (Number.isNaN(date.getTime())) {
    return 'Not specified';
  }

  return date.toLocaleDateString('en-PH', {
    timeZone: 'Asia/Manila',
    year: 'numeric',
    month: 'short',
    day: 'numeric',
  });
}

function getSchedule(medication: PatientMedication): string {
  if (
    medication.schedule_type === 'fixed' &&
    medication.administration_times?.length
  ) {
    return `Prescribed times: ${medication.administration_times
  .map(formatMedicationTime)
  .join(', ')}`;
  }

  if (
    medication.schedule_type === 'interval' &&
    medication.interval_hours
  ) {
    const scope =
      medication.interval_scope === 'while_awake'
        ? 'while awake'
        : medication.interval_scope === 'around_clock'
          ? 'including overnight'
          : null;

    return `Every ${medication.interval_hours} hours${
      scope ? ` (${scope})` : ''
    }`;
  }

  if (medication.schedule_type === 'meal') {
    const relations: Record<string, string> = {
      before: 'Before meals',
      with: 'With meals',
      after: 'After meals',
    };

    return medication.meal_relation
      ? relations[medication.meal_relation] ??
          'Meal-based schedule'
      : 'Meal-based schedule';
  }

  if (medication.schedule_type === 'custom') {
    return 'Doctor-defined schedule';
  }

  return 'Schedule not specified';
}

function Detail({
  label,
  value,
}: {
  label: string;
  value: string | number | null | undefined;
}) {
  return (
    <View style={styles.detail}>
      <Text style={styles.detailLabel}>{label}</Text>
      <Text style={styles.detailValue}>
        {value === null || value === undefined || value === ''
          ? 'Not specified'
          : String(value)}
      </Text>
    </View>
  );
}

/**
 * A single doctor-prescribed occasion for TODAY in Philippine time.
 * The app only offers reporting of a dose the patient already took.
 * This is not a recommendation to take a medication.
 */
type ScheduledOccasionRowProps = {
  medication: PatientMedication;
  nowMs: number;
  time: string;
  date: string;
  doses: PatientScheduledMedicationDose[] | null;
  loading: boolean;
  error: string | null;
  lastRecordedDose: RecordedMedicationDose | null;
  recordingMedicationId: number | null;
  activeOccasionKey: string | null;
  pendingOccasionKeys: string[];
  onConfirm: (id: number, occasion: ScheduledDoseOccasion) => void;
};

function ScheduledOccasionRow({
  medication,
  nowMs,
  time,
  date,
  doses,
  loading,
  error,
  lastRecordedDose,
  recordingMedicationId,
  activeOccasionKey,
  pendingOccasionKeys,
  onConfirm,
}: ScheduledOccasionRowProps) {
  // The API expects HH:mm; prescription values may include seconds.
  const standardTime = time.slice(0, 5);
  const validTime = /^([01]\d|2[0-3]):[0-5]\d$/.test(standardTime);
  const scheduledKey = `${date}T${standardTime}`;
  const requestKey = `${medication.id}:${date}:${standardTime}`;

  const alreadyRecorded =
    (doses?.some(
      (dose) =>
        dose.prescription_item_id === medication.id &&
        getPhilippineDateTime(dose.scheduled_for) === scheduledKey
    ) ?? false) ||
    (lastRecordedDose?.prescription_item_id === medication.id &&
      lastRecordedDose.scheduled_for !== null &&
      getPhilippineDateTime(lastRecordedDose.scheduled_for) === scheduledKey);

  const scheduledAt = validTime
    ? Date.parse(`${date}T${standardTime}:00+08:00`)
    : NaN;
  const issuedAt = medication.issued_at
    ? Date.parse(medication.issued_at)
    : NaN;

  const validOccurrence =
    Number.isFinite(scheduledAt) &&
    Number.isFinite(issuedAt) &&
    scheduledAt >= issuedAt;
  const isUpcoming = validOccurrence && nowMs < scheduledAt;


  const verifiedHistory = !loading && !error && doses !== null;

  const canConfirmPreviouslyTaken = canConfirmFixedDose({
    date,
    time: standardTime,
    issuedAt: medication.issued_at,
    nowMs,
    historyVerified: verifiedHistory,
    alreadyRecorded,
  });


  let status: string;
  if (alreadyRecorded) {
    status = 'Recorded - patient-reported dose';
  } else if (loading) {
    status = 'Checking confirmation...';
  } else if (error || doses === null) {
    status = 'Confirmation status unavailable; try Refresh.';
  } else if (!validTime || !Number.isFinite(issuedAt)) {
    status = 'Schedule details unavailable; contact the clinic.';
  } else if (!validOccurrence) {
    status = 'This occasion is before prescription issuance.';
  } else if (isUpcoming) {
    status = 'Upcoming prescribed time (not yet confirmable).';
  } else {
    status = 'No confirmation recorded for this occasion.';
  }

 return (
  <View style={styles.detail}>
    <Text style={styles.scheduleText}>
      {formatMedicationTime(time)}
    </Text>
    <Text style={styles.prescriptionInfo}>{status}</Text>

      {canConfirmPreviouslyTaken && (
        <MarkAsTakenButton
          medicineName={`${medication.medicine} (${formatMedicationTime(time)})`}
          prescriptionItemId={medication.id}
          recording={
            recordingMedicationId === medication.id &&
            activeOccasionKey === requestKey
          }
          disabled={recordingMedicationId !== null}
          retryPending={pendingOccasionKeys.includes(requestKey)}
          onConfirm={() =>
            onConfirm(medication.id, {
              schedule_date: date,
              schedule_time: standardTime,
            })
          }
        />
      )}
    </View>
  );
}

export default function MedicineScreen() {
  // Local screen navigation only; no new route or medication API change.
  const [selectedPrescriptionId, setSelectedPrescriptionId] =
    useState<number | null>(null);
  const [calendarOpen, setCalendarOpen] = useState(false);

  // Android Back: calendar -> prescription details -> all prescriptions.
  useEffect(() => {
    if (!calendarOpen && selectedPrescriptionId === null) return;

    const subscription = BackHandler.addEventListener(
      'hardwareBackPress',
      () => {
        if (calendarOpen) {
          setCalendarOpen(false);
        } else {
          setSelectedPrescriptionId(null);
        }
        return true;
      }
    );

    return () => subscription.remove();
  }, [calendarOpen, selectedPrescriptionId]);

  /*
  |--------------------------------------------------------------------------
  | CURA - Automatic Schedule Status Refresh
  |--------------------------------------------------------------------------
  |
  | Re-render the medication screen every 30 seconds.
  | This allows Upcoming statuses to change when the
  | prescribed time arrives.
  |
  | No medication is automatically marked as taken.
  */


  const [nowMs, setNowMs] = useState(() => Date.now());

  useEffect(() => {
    const intervalId = setInterval(() => {
      setNowMs(Date.now());
    }, 30000);

    return () => clearInterval(intervalId);
  }, []);

  const philippineDate = getPhilippineToday();
  const [activeOccasionKey, setActiveOccasionKey] = useState<string | null>(null);

  const {
    doses: scheduledDoses,
    loading: scheduledDosesLoading,
    error: scheduledDosesError,
    refreshScheduledDoses,
  } = useScheduledMedicationDoses(philippineDate);


  const {
    medications,
    loading,
    error,
    refreshMedications,
  } = useMedications();

  // Derive the selected prescription from the latest API data so that
  // refreshes do not leave the detail screen showing stale medications.
  const selectedPrescription = selectedPrescriptionId === null
    ? null
    : groupMedicationsByPrescription(medications).find(
        (group) => group.prescription_id === selectedPrescriptionId
      ) ?? null;

  const {
    recordDose,
    recordingMedicationId,
    pendingMedicationIds,
    pendingOccasionKeys,
    error: recordingError,
    lastRecordedDose,
  } = useRecordMedicationDose();

  const handleRefresh = () => {
    void refreshMedications();
    refreshScheduledDoses();
  };

  const handleConfirmTaken = async (
    prescriptionItemId: number,
    occasion?: ScheduledDoseOccasion
  ) => {
    const requestKey = occasion
      ? `${prescriptionItemId}:${occasion.schedule_date}:${occasion.schedule_time}`
      : `${prescriptionItemId}:unscheduled`;

    setActiveOccasionKey(requestKey);
    try {
      const success = await recordDose(prescriptionItemId, occasion);
      if (success) {
        if (occasion) refreshScheduledDoses();
        Alert.alert(
          'Confirmation Saved',
          'Your patient-reported medication dose has been recorded.'
        );
      }
    } finally {
      setActiveOccasionKey(null);
    }
  };

  // Show a read-only calendar for the currently selected prescription.
  // The existing overview and medication details remain unchanged.
  if (calendarOpen && selectedPrescriptionId !== null) {
    return (
      // Keep the scrolling calendar below Android's system status bar.
      // Placing the safe-area outside ScrollView also protects the header
      // when the patient scrolls through medication details.
      <SafeAreaView edges={['top']} style={styles.container}>
        <ScrollView
          style={styles.container}
          contentContainerStyle={styles.content}
        >
          <MedicationCalendarScreen
            prescriptionId={selectedPrescriptionId}
            medications={medications}
            onBack={() => setCalendarOpen(false)}
          />
        </ScrollView>
      </SafeAreaView>
    );
  }

  return (
    <ScrollView
      key={selectedPrescriptionId ?? 'overview'}
      style={styles.container}
      contentContainerStyle={styles.content}
      refreshControl={
        <RefreshControl
          refreshing={loading || scheduledDosesLoading}
          onRefresh={handleRefresh}
          colors={[Colors.primary]}
          tintColor={Colors.primary}
        />
      }
    >
      {/* Navigation: overview by default, one prescription when selected. */}
      {selectedPrescriptionId === null ? (
        <View style={styles.overviewToolbar}>
          <Text style={styles.overviewHint}>
            Select a prescription to view its medicines and prescribed schedules.
          </Text>
          <Pressable
            onPress={handleRefresh}
            disabled={loading || scheduledDosesLoading}
            accessibilityRole="button"
            accessibilityLabel="Refresh prescriptions"
            style={styles.refreshButton}
          >
            <Text style={styles.refreshText}>Refresh</Text>
          </Pressable>
        </View>
      ) : (
        <>
          <Pressable
            onPress={() => setSelectedPrescriptionId(null)}
            accessibilityRole="button"
            accessibilityLabel="Back to all prescriptions"
            style={styles.backButton}
          >
            <Text style={styles.backText}>‹ All Prescriptions</Text>
          </Pressable>

          <View style={styles.header}>
            <Text style={styles.title}>
              Prescription #{selectedPrescriptionId}
            </Text>
            <Text style={styles.subtitle}>
              {selectedPrescription?.medications[0]?.prescriber_name ||
                'Prescriber unavailable'}
              {selectedPrescription
                ? ` · ${selectedPrescription.medications.length} prescribed ${
                    selectedPrescription.medications.length === 1
                      ? 'medication'
                      : 'medications'
                  }`
                : ''}
            </Text>
          </View>

          <View style={styles.summary}>
            <View>
              <Text style={styles.summaryLabel}>Prescription issued</Text>
              <Text style={styles.detailIssuedDate}>
                {formatDate(
                  selectedPrescription?.medications[0]?.issued_at ?? null
                )}
              </Text>
            </View>
            <Pressable
              onPress={handleRefresh}
              disabled={loading || scheduledDosesLoading}
              accessibilityRole="button"
              accessibilityLabel="Refresh prescription details"
              style={styles.refreshButton}
            >
              <Text style={styles.refreshText}>Refresh</Text>
            </Pressable>
          </View>

          {!loading && !error && selectedPrescription && (
            <Pressable
              onPress={() => setCalendarOpen(true)}
              accessibilityRole="button"
              accessibilityLabel="View medication calendar for this prescription"
              style={styles.calendarButton}
            >
              <Text style={styles.calendarButtonText}>
                View Medication Calendar
              </Text>
              <Text style={styles.calendarButtonText}>›</Text>
            </Pressable>
          )}
        </>
      )}

      {/* Loading State */}
      {loading && (
        <View style={styles.center}>
          <ActivityIndicator
            size="large"
            color={Colors.primary}
          />

          <Text style={styles.muted}>
            Loading your medications...
          </Text>
        </View>
      )}

      {/* Medication Loading Error */}
      {!loading && error && (
        <View style={styles.messageCard}>
          <Text style={styles.errorTitle}>
            Unable to load medications
          </Text>

          <Text style={styles.muted}>
            {error}
          </Text>

          <Pressable
            onPress={refreshMedications}
            accessibilityRole="button"
            style={styles.retryButton}
          >
            <Text style={styles.retryText}>
              Try Again
            </Text>
          </Pressable>
        </View>
      )}

      {/* Issued prescriptions overview: no dose controls here. */}
      {!loading && !error && selectedPrescriptionId === null && (
        <PrescriptionOverview
          medications={medications}
          onSelectPrescription={setSelectedPrescriptionId}
        />
      )}

      {/* Prescription removed or no longer available after refreshing. */}
      {!loading && !error && selectedPrescriptionId !== null &&
        !selectedPrescription && (
        <View style={styles.messageCard}>
          <Text style={styles.emptyTitle}>Prescription unavailable</Text>
          <Text style={styles.muted}>
            This prescription is not present in your current issued records.
            Return to all prescriptions and refresh.
          </Text>
        </View>
      )}

      {/* Medication Recording Error */}
      {selectedPrescriptionId !== null && recordingError && (
        <View style={styles.messageCard}>
          <Text style={styles.errorTitle}>
            Dose confirmation not verified
          </Text>

          <Text style={styles.muted}>
            {recordingError}
          </Text>
        </View>
      )}

      {/* Prescribed Medication Cards */}
      {!loading &&
        !error &&
        selectedPrescription?.medications.map((medication) => (
          <View
            key={medication.id}
            style={styles.medicationCard}
          >
            <View style={styles.cardHeader}>
              <View style={styles.nameContainer}>
                <Text style={styles.medicineName}>
                  {medication.medicine}
                </Text>

                <Text style={styles.strength}>
                  {medication.strength ||
                    'Strength not specified'}
                </Text>
              </View>

              {medication.as_needed && (
                <View style={styles.prnBadge}>
                  <Text style={styles.prnText}>
                    As needed
                  </Text>
                </View>
              )}
            </View>

            <View style={styles.divider} />

            <Detail
              label="Dosage"
              value={medication.dosage}
            />

            <Detail
              label="Frequency"
              value={medication.frequency}
            />

            <Detail
              label="Duration"
              value={
                medication.duration ||
                (medication.duration_days
                  ? `${medication.duration_days} days`
                  : null)
              }
            />

            {/* Doctor-Prescribed Schedule */}
            <View style={styles.scheduleBox}>
              <Text style={styles.scheduleLabel}>
                Doctor-Prescribed Schedule
              </Text>

              <Text style={styles.scheduleText}>
                {getSchedule(medication)}
              </Text>
            </View>

            {medication.timing_instructions && (
              <Detail
                label="Timing Instructions"
                value={medication.timing_instructions}
              />
            )}

            {medication.instructions && (
              <Detail
                label="Medication Instructions"
                value={medication.instructions}
              />
            )}

            <View style={styles.divider} />

            {/* Prescription Information */}
            <Text style={styles.prescriptionInfo}>
              Prescription #{medication.prescription_id}
              {' · '}
              Issued {formatDate(medication.issued_at)}
            </Text>

            {/* Doctor-Defined Medication Confirmation */}
            {medication.schedule_type === 'fixed' &&
            !medication.as_needed ? (
              <View style={styles.scheduleBox}>
                <Text style={styles.scheduleLabel}>
                  Prescribed Medication Occasions
                </Text>

                {medication.administration_times?.length ? (
                  medication.administration_times.map((time) => (
                    <ScheduledOccasionRow
                      key={`${medication.id}-${time}`}
                      medication={medication}
                      nowMs={nowMs}
                      time={time}
                      date={philippineDate}
                      doses={scheduledDoses}
                      loading={scheduledDosesLoading}
                      error={scheduledDosesError}
                      lastRecordedDose={lastRecordedDose}
                      recordingMedicationId={recordingMedicationId}
                      activeOccasionKey={activeOccasionKey}
                      pendingOccasionKeys={pendingOccasionKeys}
                      onConfirm={(id, occasion) => {
                        void handleConfirmTaken(id, occasion);
                      }}
                    />
                  ))
                ) : (
                  <Text style={styles.scheduleText}>
                    Prescribed administration times are unavailable.
                    Please confirm the schedule with your clinic.
                  </Text>
                )}
              </View>
            ) : medication.as_needed ? (
              <MarkAsTakenButton
                medicineName={medication.medicine}
                prescriptionItemId={medication.id}
                recording={
                  recordingMedicationId === medication.id &&
                  activeOccasionKey === `${medication.id}:unscheduled`
                }
                disabled={recordingMedicationId !== null}
                retryPending={pendingMedicationIds.includes(
                  medication.id
                )}
                onConfirm={(id) => {
                  void handleConfirmTaken(id);
                }}
              />
            ) : (
              <View style={styles.scheduleBox}>
                <Text style={styles.scheduleText}>
                  Follow the medication instructions provided by your doctor.
                  Scheduled confirmation for this schedule type
                  is not yet available.
                </Text>
              </View>
            )}
          </View>
        ))}

      {/* The existing history fetches reports across ALL prescriptions. */}
      {selectedPrescriptionId !== null && selectedPrescription && (
        <>
          <Text style={styles.historyScope}>
            Medication history below includes patient-reported records from
            all your prescriptions, not just this prescription.
          </Text>
          <MedicationHistorySection
            key={lastRecordedDose?.id ?? 'initial'}
          />

          <View style={styles.notice}>
            <Text style={styles.noticeText}>
              Medication schedules are displayed as provided by your doctor.
              Medication history contains patient-reported confirmations and
              does not independently verify that a dose was taken. This page
              does not determine when medication is due. Follow your
              prescriber&apos;s instructions.
            </Text>
          </View>
        </>
      )}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.background,
  },

  content: {
    padding: 18,
    paddingBottom: 120,
    gap: 16,
  },

  overviewToolbar: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    gap: 12,
  },

  overviewHint: {
    flex: 1,
    fontSize: 12,
    lineHeight: 18,
    color: Colors.muted,
  },

  backButton: {
    alignSelf: 'flex-start',
    paddingVertical: 8,
    paddingRight: 12,
  },

  backText: {
    fontSize: 14,
    fontWeight: '700',
    color: Colors.primaryDark,
  },

  detailIssuedDate: {
    marginTop: 5,
    fontSize: 16,
    fontWeight: '700',
    color: Colors.text,
  },

  historyScope: {
    fontSize: 12,
    lineHeight: 18,
    color: Colors.muted,
  },

  calendarButton: {
    backgroundColor: Colors.surface,
    borderWidth: 1,
    borderColor: Colors.border,
    borderRadius: 14,
    paddingVertical: 15,
    paddingHorizontal: 16,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },

  calendarButtonText: {
    fontSize: 14,
    fontWeight: '700',
    color: Colors.primaryDark,
  },

  header: {
    gap: 7,
  },

  title: {
    fontSize: 26,
    fontWeight: '800',
    color: Colors.text,
  },

  subtitle: {
    fontSize: 13,
    lineHeight: 20,
    color: Colors.muted,
  },

  summary: {
    backgroundColor: Colors.surface,
    borderRadius: 18,
    padding: 18,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },

  summaryLabel: {
    fontSize: 12,
    color: Colors.muted,
  },

  summaryCount: {
    fontSize: 27,
    fontWeight: '800',
    color: Colors.primaryDark,
    marginTop: 5,
  },

  refreshButton: {
    backgroundColor: Colors.background,
    borderRadius: 12,
    paddingHorizontal: 17,
    paddingVertical: 11,
  },

  refreshText: {
    fontSize: 13,
    color: Colors.primaryDark,
    fontWeight: '700',
  },

  center: {
    alignItems: 'center',
    gap: 12,
    padding: 35,
  },

  muted: {
    color: Colors.muted,
    fontSize: 13,
    lineHeight: 20,
    textAlign: 'center',
  },

  messageCard: {
    backgroundColor: Colors.surface,
    padding: 25,
    borderRadius: 18,
    alignItems: 'center',
    gap: 12,
  },

  emptyTitle: {
    color: Colors.text,
    fontWeight: '700',
    fontSize: 16,
  },

  errorTitle: {
    color: Colors.danger,
    fontWeight: '700',
    fontSize: 16,
  },

  retryButton: {
    paddingHorizontal: 20,
    paddingVertical: 11,
    borderRadius: 12,
    backgroundColor: Colors.primary,
  },

  retryText: {
    color: Colors.white,
    fontWeight: '700',
  },

  medicationCard: {
    backgroundColor: Colors.surface,
    borderRadius: 18,
    padding: 18,
    gap: 12,
    borderWidth: 1,
    borderColor: Colors.border,
  },

  cardHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },

  nameContainer: {
    flex: 1,
    gap: 4,
  },

  medicineName: {
    fontSize: 17,
    fontWeight: '800',
    color: Colors.text,
  },

  strength: {
    fontSize: 12,
    color: Colors.muted,
  },

  prnBadge: {
    backgroundColor: Colors.warningBackground,
    borderRadius: 10,
    paddingHorizontal: 10,
    paddingVertical: 7,
  },

  prnText: {
    color: Colors.warning,
    fontSize: 11,
    fontWeight: '700',
  },

  divider: {
    height: 1,
    backgroundColor: Colors.border,
  },

  detail: {
    gap: 4,
  },

  detailLabel: {
    color: Colors.muted,
    fontSize: 11,
    fontWeight: '600',
  },

  detailValue: {
    color: Colors.text,
    fontSize: 13,
    lineHeight: 19,
  },

  scheduleBox: {
    padding: 14,
    backgroundColor: Colors.background,
    borderRadius: 12,
    gap: 6,
  },

  scheduleLabel: {
    color: Colors.primaryDark,
    fontWeight: '700',
    fontSize: 12,
  },

  scheduleText: {
    color: Colors.text,
    fontSize: 13,
    lineHeight: 20,
  },

  prescriptionInfo: {
    color: Colors.muted,
    fontSize: 11,
  },

  notice: {
    padding: 15,
    borderRadius: 14,
    backgroundColor: Colors.surface,
  },

  noticeText: {
    color: Colors.muted,
    fontSize: 11,
    lineHeight: 18,
  },
});
