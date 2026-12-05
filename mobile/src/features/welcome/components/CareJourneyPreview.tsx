import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import type { ComponentProps } from 'react';

import {
  StyleSheet,
  Text,
  View,
} from 'react-native';

import type {
  CareJourneyItem,
} from '../constants/careJourneyData';

type IconName = ComponentProps<typeof Ionicons>['name'];

type RowProps = {
  title: string;
  subtitle: string;
  icon?: IconName;
  end?: string;
};

function PreviewRow({
  title,
  subtitle,
  icon,
  end,
}: RowProps) {
  return (
    <View style={styles.previewRow}>
      {icon && (
        <Ionicons
          name={icon}
          size={19}
          color="#108C7F"
        />
      )}

      <View style={styles.rowCopy}>
        <Text style={styles.rowTitle}>
          {title}
        </Text>

        <Text style={styles.rowSubtitle}>
          {subtitle}
        </Text>
      </View>

      {end && (
        <Text style={styles.rowEnd}>
          {end}
        </Text>
      )}
    </View>
  );
}

function AppointmentPreview() {
  return (
    <>
      <PreviewRow
        icon="calendar-outline"
        title="Upcoming appointment"
        subtitle="General consultation"
      />

      <PreviewRow
        title="Queue status"
        subtitle="Check updates before your visit"
        end="View"
      />
    </>
  );
}

function RecordsPreview() {
  return (
    <>
      <PreviewRow
        icon="document-text-outline"
        title="Consultation history"
        subtitle="Previous clinic visits"
        end=">"
      />

      <PreviewRow
        icon="medkit-outline"
        title="Prescriptions"
        subtitle="Medication instructions"
        end=">"
      />
    </>
  );
}

function SymptomsPreview() {
  return (
    <View style={styles.chat}>
      <View style={styles.chatBubble}>
        <Text style={styles.chatText}>
          How are you feeling today?
        </Text>
      </View>

      <View
        style={[
          styles.chatBubble,
          styles.replyBubble,
        ]}
      >
        <Text
          style={[
            styles.chatText,
            styles.replyText,
          ]}
        >
          I have a headache.
        </Text>
      </View>

      <View style={styles.chatBubble}>
        <Text style={styles.chatText}>
          When did it start?
        </Text>
      </View>
    </View>
  );
}

const MEDICATION_TIMES = [
  {
    label: 'Morning',
    completed: true,
  },
  {
    label: 'Noon',
    completed: false,
  },
  {
    label: 'Evening',
    completed: false,
  },
] as const;

function MedicationPreview() {
  return (
    <>
      <PreviewRow
        icon="medkit-outline"
        title="Your prescribed medicine"
        subtitle="Follow your care plan"
      />

      <View style={styles.medicationTimes}>
        {MEDICATION_TIMES.map((time) => (
          <View
            key={time.label}
            style={styles.timeCard}
          >
            <Text style={styles.timeLabel}>
              {time.label}
            </Text>

            <Ionicons
              name={
                time.completed
                  ? 'checkmark-circle'
                  : 'remove-outline'
              }
              size={18}
              color={
                time.completed
                  ? '#108C7F'
                  : '#8CAAA0'
              }
              accessibilityLabel={
                time.completed
                  ? 'Example completed dose'
                  : 'Example unmarked dose'
              }
            />
          </View>
        ))}
      </View>
    </>
  );
}

type Props = {
  item: CareJourneyItem;
};

export default function CareJourneyPreview({
  item,
}: Props) {
  return (
    <LinearGradient
      colors={['#D9EEE4', '#F0FAF5']}
      start={{ x: 0, y: 0 }}
      end={{ x: 1, y: 1 }}
      style={styles.container}
    >
      <View style={styles.header}>
        <Text style={styles.previewTitle}>
          {item.previewTitle}
        </Text>

        <Text style={styles.previewLabel}>
          Preview
        </Text>
      </View>

      {item.id === 'appointments' && (
        <AppointmentPreview />
      )}

      {item.id === 'records' && (
        <RecordsPreview />
      )}

      {item.id === 'symptoms' && (
        <SymptomsPreview />
      )}

      {item.id === 'medications' && (
        <MedicationPreview />
      )}
    </LinearGradient>
  );
}

const styles = StyleSheet.create({
  container: {
    padding: 12,
    gap: 8,
    borderRadius: 17,
    borderWidth: 1,
    borderColor: '#CBE3D8',
  },

  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    flexWrap: 'wrap',
    gap: 5,
    marginBottom: 2,
  },

  previewTitle: {
    flexShrink: 1,
    fontSize: 11,
    fontWeight: '700',
    color: '#35675B',
  },

  previewLabel: {
    fontSize: 9,
    fontWeight: '600',
    color: '#466B60',
  },

  previewRow: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 10,
    gap: 8,
    backgroundColor: '#FFFFFF',
    borderRadius: 11,
    borderWidth: 1,
    borderColor: '#D5E8DF',
  },

  rowCopy: {
    flex: 1,
    minWidth: 0,
    gap: 3,
  },

  rowTitle: {
    fontSize: 11,
    fontWeight: '600',
    color: '#14312E',
  },

  rowSubtitle: {
    fontSize: 10,
    lineHeight: 15,
    color: '#466B60',
  },

  rowEnd: {
    flexShrink: 0,
    fontSize: 10,
    fontWeight: '700',
    color: '#07665D',
  },

  chat: {
    gap: 8,
  },

  chatBubble: {
    alignSelf: 'flex-start',
    maxWidth: '92%',
    borderRadius: 11,
    paddingHorizontal: 10,
    paddingVertical: 9,
    backgroundColor: '#FFFFFF',
  },

  chatText: {
    fontSize: 11,
    lineHeight: 17,
    color: '#305C52',
  },

  replyBubble: {
    alignSelf: 'flex-end',
    backgroundColor: '#07665D',
  },

  replyText: {
    color: '#FFFFFF',
  },

  medicationTimes: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 5,
  },

  timeCard: {
    flexGrow: 1,
    flexBasis: 52,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 4,
    paddingVertical: 8,
    borderRadius: 9,
    backgroundColor: '#FFFFFF',
    gap: 6,
  },

  timeLabel: {
    fontSize: 10,
    fontWeight: '500',
    textAlign: 'center',
    color: '#305C52',
  },
});
