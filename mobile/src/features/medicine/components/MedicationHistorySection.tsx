import {
  ActivityIndicator,
  Pressable,
  StyleSheet,
  Text,
  View,
} from 'react-native';

import { Colors } from '../../../constants/colors';
import useMedicationDoseHistory from '../hooks/useMedicationDoseHistory';

function formatDateTime(value: string): string {
  const date = new Date(value);

  if (Number.isNaN(date.getTime())) {
    return 'Time unavailable';
  }

  return date.toLocaleString('en-PH', {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
    hour: 'numeric',
    minute: '2-digit',
  });
}

export default function MedicationHistorySection() {
  const {
    history,
    page,
    loading,
    error,
    changePage,
    refreshHistory,
  } = useMedicationDoseHistory();

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <View style={styles.heading}>
          <Text style={styles.title}>Medication History</Text>
          <Text style={styles.subtitle}>
            Doses you have reported as taken.
          </Text>
        </View>

        <Pressable
          onPress={refreshHistory}
          disabled={loading}
          accessibilityRole="button"
          accessibilityLabel="Refresh medication history"
          style={styles.refreshButton}
        >
          <Text style={styles.refreshText}>Refresh</Text>
        </Pressable>
      </View>

      {loading && (
        <View style={styles.message}>
          <ActivityIndicator color={Colors.primary} />
          <Text style={styles.muted}>
            Loading medication history...
          </Text>
        </View>
      )}

      {!loading && error && (
        <View style={styles.message}>
          <Text style={styles.error}>{error}</Text>

          <Pressable
            onPress={refreshHistory}
            accessibilityRole="button"
          >
            <Text style={styles.refreshText}>Try Again</Text>
          </Pressable>
        </View>
      )}

      {!loading && !error && history?.data.length === 0 && (
        <View style={styles.message}>
          <Text style={styles.muted}>
            No medication doses recorded yet.
          </Text>
        </View>
      )}

      {!loading && !error && history?.data.map((dose) => (
        <View key={dose.id} style={styles.doseCard}>
          <Text style={styles.medicineName}>
            {dose.medicine}
          </Text>

          {dose.strength && (
            <Text style={styles.muted}>{dose.strength}</Text>
          )}

          {dose.dosage && (
            <Text style={styles.muted}>
              Dosage: {dose.dosage}
            </Text>
          )}

          <View style={styles.divider} />

          <Text style={styles.detail}>
            Reported taken: {formatDateTime(dose.taken_at)}
          </Text>

          <Text style={styles.recordedAt}>
            Recorded: {formatDateTime(dose.recorded_at)}
          </Text>
        </View>
      ))}

      {!loading && !error && history && history.last_page > 1 && (
        <View style={styles.pagination}>
          <Pressable
            onPress={() => changePage(page - 1)}
            disabled={page <= 1}
            accessibilityRole="button"
            style={[
              styles.pageButton,
              page <= 1 && styles.disabled,
            ]}
          >
            <Text style={styles.pageButtonText}>Previous</Text>
          </Pressable>

          <Text style={styles.pageText}>
            {page} / {history.last_page}
          </Text>

          <Pressable
            onPress={() => changePage(page + 1)}
            disabled={page >= history.last_page}
            accessibilityRole="button"
            style={[
              styles.pageButton,
              page >= history.last_page && styles.disabled,
            ]}
          >
            <Text style={styles.pageButtonText}>Next</Text>
          </Pressable>
        </View>
      )}

      <Text style={styles.disclaimer}>
        This history contains patient-reported confirmations,
        not independently verified medication administration.
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    gap: 14,
    marginTop: 8,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 12,
  },
  heading: {
    flex: 1,
    gap: 4,
  },
  title: {
    color: Colors.text,
    fontSize: 20,
    fontWeight: '800',
  },
  subtitle: {
    color: Colors.muted,
    fontSize: 12,
  },
  refreshButton: {
    paddingHorizontal: 12,
    paddingVertical: 9,
    backgroundColor: Colors.surface,
    borderRadius: 10,
  },
  refreshText: {
    color: Colors.primaryDark,
    fontWeight: '700',
    fontSize: 12,
  },
  message: {
    backgroundColor: Colors.surface,
    padding: 24,
    borderRadius: 16,
    alignItems: 'center',
    gap: 10,
  },
  muted: {
    color: Colors.muted,
    fontSize: 12,
    lineHeight: 19,
  },
  error: {
    color: Colors.danger,
    fontSize: 13,
    textAlign: 'center',
  },
  doseCard: {
    backgroundColor: Colors.surface,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: Colors.border,
    padding: 16,
    gap: 7,
  },
  medicineName: {
    color: Colors.text,
    fontSize: 16,
    fontWeight: '800',
  },
  divider: {
    height: 1,
    backgroundColor: Colors.border,
    marginVertical: 5,
  },
  detail: {
    color: Colors.text,
    fontSize: 12,
    fontWeight: '600',
  },
  recordedAt: {
    color: Colors.muted,
    fontSize: 11,
  },
  pagination: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    gap: 10,
  },
  pageButton: {
    backgroundColor: Colors.surface,
    borderRadius: 10,
    paddingHorizontal: 15,
    paddingVertical: 10,
  },
  pageButtonText: {
    color: Colors.primaryDark,
    fontWeight: '700',
    fontSize: 12,
  },
  pageText: {
    color: Colors.muted,
    fontSize: 12,
  },
  disabled: {
    opacity: 0.4,
  },
  disclaimer: {
    color: Colors.muted,
    fontSize: 11,
    lineHeight: 18,
  },
});
