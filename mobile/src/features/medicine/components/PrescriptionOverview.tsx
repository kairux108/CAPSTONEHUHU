
import {
  Pressable,
  StyleSheet,
  Text,
  View,
} from 'react-native';

import { Colors } from '../../../constants/colors';

import type {
  PatientMedication,
} from '../services/medicationService';

import {
  groupMedicationsByPrescription,
} from '../utils/groupMedicationsByPrescription';

type PrescriptionOverviewProps = {
  medications: PatientMedication[];
  onSelectPrescription: (prescriptionId: number) => void;
};

function formatIssuedDate(value: string | null): string {
  if (!value) return 'Date unavailable';

  const date = new Date(value);

  if (Number.isNaN(date.getTime())) {
    return 'Date unavailable';
  }

  return date.toLocaleDateString('en-PH', {
    timeZone: 'Asia/Manila',
    year: 'numeric',
    month: 'short',
    day: 'numeric',
  });
}

export default function PrescriptionOverview({
  medications,
  onSelectPrescription,
}: PrescriptionOverviewProps) {
  const prescriptions =
    groupMedicationsByPrescription(medications);

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.title}>
          My Prescriptions
        </Text>

        <Text style={styles.subtitle}>
          View prescriptions issued by your doctors.
        </Text>
      </View>

      <View style={styles.summary}>
        <Text style={styles.summaryCount}>
          {prescriptions.length}
        </Text>

        <Text style={styles.summaryLabel}>
          Issued Prescriptions
        </Text>
      </View>

      {prescriptions.length === 0 && (
        <View style={styles.emptyCard}>
          <Text style={styles.emptyTitle}>
            No prescriptions available
          </Text>

          <Text style={styles.emptyText}>
            Your issued prescriptions will appear here.
          </Text>
        </View>
      )}

      {prescriptions.map((prescription) => {
        const firstMedication =
          prescription.medications[0];

        const medicineCount =
          prescription.medications.length;

        const previewMedications =
          prescription.medications.slice(0, 3);

        const remainingCount =
          Math.max(0, medicineCount - 3);

        return (
          <Pressable
            key={prescription.prescription_id}
            onPress={() =>
              onSelectPrescription(
                prescription.prescription_id
              )
            }
            accessibilityRole="button"
            accessibilityLabel={
              `View prescription ${prescription.prescription_id}`
            }
            style={styles.card}
          >
            <View style={styles.cardHeader}>
              <View style={styles.cardTitleGroup}>
                <Text style={styles.prescriptionTitle}>
                  Prescription #{prescription.prescription_id}
                </Text>

                <Text style={styles.doctorName}>
                  {firstMedication?.prescriber_name ||
                    'Prescriber unavailable'}
                </Text>
              </View>

              <View style={styles.issuedBadge}>
                <Text style={styles.issuedText}>
                  Issued
                </Text>
              </View>
            </View>

            <Text style={styles.issuedDate}>
              Issued: {formatIssuedDate(
                firstMedication?.issued_at ?? null
              )}
            </Text>

            <View style={styles.divider} />

            <Text style={styles.medicineCount}>
              {medicineCount} prescribed{' '}
              {medicineCount === 1
                ? 'medication'
                : 'medications'}
            </Text>

            {previewMedications.map((medication) => (
              <View
                key={medication.id}
                style={styles.medicineRow}
              >
                <Text style={styles.medicineBullet}>
                  •
                </Text>

                <Text style={styles.medicineName}>
                  {medication.medicine}
                </Text>
              </View>
            ))}

            {remainingCount > 0 && (
              <Text style={styles.moreText}>
                +{remainingCount} more{' '}
                {remainingCount === 1
                  ? 'medication'
                  : 'medications'}
              </Text>
            )}

            <View style={styles.viewDetails}>
              <Text style={styles.viewDetailsText}>
                View Prescription Details
              </Text>

              <Text style={styles.arrow}>
                ›
              </Text>
            </View>
          </Pressable>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    gap: 16,
  },

  header: {
    gap: 5,
  },

  title: {
    fontSize: 25,
    fontWeight: '800',
    color: Colors.text,
  },

  subtitle: {
    fontSize: 13,
    color: Colors.muted,
    lineHeight: 19,
  },

  summary: {
    backgroundColor: Colors.surface,
    padding: 18,
    borderRadius: 16,
    gap: 5,
  },

  summaryCount: {
    fontSize: 30,
    fontWeight: '800',
    color: Colors.primaryDark,
  },

  summaryLabel: {
    fontSize: 13,
    color: Colors.muted,
  },

  card: {
    backgroundColor: Colors.surface,
    borderRadius: 18,
    borderWidth: 1,
    borderColor: Colors.border,
    padding: 18,
    gap: 12,
  },

  cardHeader: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    justifyContent: 'space-between',
    gap: 10,
  },

  cardTitleGroup: {
    flex: 1,
    gap: 5,
  },

  prescriptionTitle: {
    fontSize: 17,
    fontWeight: '800',
    color: Colors.text,
  },

  doctorName: {
    fontSize: 13,
    color: Colors.muted,
  },

  issuedBadge: {
    backgroundColor: Colors.background,
    borderRadius: 10,
    paddingHorizontal: 10,
    paddingVertical: 6,
  },

  issuedText: {
    color: Colors.primaryDark,
    fontSize: 11,
    fontWeight: '700',
  },

  issuedDate: {
    color: Colors.muted,
    fontSize: 12,
  },

  divider: {
    height: 1,
    backgroundColor: Colors.border,
  },

  medicineCount: {
    color: Colors.text,
    fontSize: 13,
    fontWeight: '700',
  },

  medicineRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 8,
  },

  medicineBullet: {
    color: Colors.primary,
    fontSize: 16,
  },

  medicineName: {
    flex: 1,
    fontSize: 13,
    color: Colors.text,
  },

  moreText: {
    color: Colors.muted,
    fontSize: 12,
    fontWeight: '600',
  },

  viewDetails: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginTop: 5,
  },

  viewDetailsText: {
    color: Colors.primaryDark,
    fontSize: 13,
    fontWeight: '700',
  },

  arrow: {
    color: Colors.primaryDark,
    fontSize: 24,
    fontWeight: '700',
  },

  emptyCard: {
    backgroundColor: Colors.surface,
    padding: 24,
    borderRadius: 16,
    gap: 8,
  },

  emptyTitle: {
    fontSize: 15,
    fontWeight: '700',
    color: Colors.text,
  },

  emptyText: {
    fontSize: 13,
    color: Colors.muted,
  },
});
