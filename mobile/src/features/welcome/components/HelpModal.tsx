import { Ionicons } from '@expo/vector-icons';
import { useState } from 'react';

import {
  Modal,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';

import { SafeAreaView } from 'react-native-safe-area-context';

import { WelcomeTheme } from '../constants/welcomeTheme';

const FAQS = [
  {
    id: 'getting-started',
    question: 'How do I get started?',
    answer:
      'Select Get started to explore three short onboarding screens before continuing to the login screen.',
  },
  {
    id: 'features',
    question: 'What can I do with CURA?',
    answer:
      'Book clinic appointments, follow your queue, access available health records, share symptoms and manage medication schedules.',
  },
  {
    id: 'diagnosis',
    question: 'Can CURA diagnose my symptoms?',
    answer:
      'No. AI-assisted symptom intake organizes information for your healthcare professional. It does not replace medical advice or a diagnosis.',
  },
  {
    id: 'urgent-care',
    question: 'What if I need urgent care?',
    answer:
      'CURA is not an emergency service. In a medical emergency, contact local emergency services or seek immediate medical care.',
  },
] as const;

type Props = {
  visible: boolean;
  onClose: () => void;
};

type FAQ = (typeof FAQS)[number];

function FAQItem({ item }: { item: FAQ }) {
  const [expanded, setExpanded] = useState(false);

  return (
    <View style={styles.faqItem}>
      <Pressable
        accessibilityRole="button"
        accessibilityState={{ expanded }}
        onPress={() => setExpanded((current) => !current)}
        style={({ pressed }) => [
          styles.questionRow,
          pressed && styles.questionPressed,
        ]}
      >
        <Text style={styles.question}>
          {item.question}
        </Text>

        <Ionicons
          name={expanded ? 'chevron-up' : 'chevron-down'}
          size={18}
          color={WelcomeTheme.colors.medicalTeal}
        />
      </Pressable>

      {expanded && (
        <Text style={styles.answer}>
          {item.answer}
        </Text>
      )}
    </View>
  );
}

export default function HelpModal({
  visible,
  onClose,
}: Props) {
  return (
    <Modal
      visible={visible}
      transparent
      animationType="none"
      onRequestClose={onClose}
    >
      <SafeAreaView style={styles.overlay}>
        <Pressable
          accessible={false}
          importantForAccessibility="no"
          style={StyleSheet.absoluteFill}
          onPress={onClose}
        />

        <View
          style={styles.dialog}
          accessibilityViewIsModal
        >
          <View style={styles.header}>
            <Text
              accessibilityRole="header"
              style={styles.title}
            >
              How can we help?
            </Text>

            <Pressable
              accessibilityRole="button"
              accessibilityLabel="Close help"
              onPress={onClose}
              style={({ pressed }) => [
                styles.closeButton,
                pressed && styles.questionPressed,
              ]}
            >
              <Ionicons
                name="close"
                size={23}
                color={WelcomeTheme.colors.deepForestTeal}
              />
            </Pressable>
          </View>

          <ScrollView
            style={styles.scroll}
            contentContainerStyle={styles.content}
            showsVerticalScrollIndicator
          >
            <Text style={styles.introduction}>
              Find answers to common questions about
              getting started with CURA.
            </Text>

            {FAQS.map((item) => (
              <FAQItem key={item.id} item={item} />
            ))}
          </ScrollView>

          <Pressable
            accessibilityRole="button"
            onPress={onClose}
            style={({ pressed }) => [
              styles.primaryButton,
              pressed && styles.primaryPressed,
            ]}
          >
            <Text style={styles.primaryText}>
              Back to welcome page
            </Text>
          </Pressable>
        </View>
      </SafeAreaView>
    </Modal>
  );
}

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 16,
    backgroundColor: 'rgba(6, 62, 57, 0.42)',
  },

  dialog: {
    width: '100%',
    maxWidth: 460,
    maxHeight: '90%',
    padding: 20,
    borderRadius: 26,
    backgroundColor: '#F6FCF9',
    borderWidth: 1,
    borderColor: '#C5E1D9',
    elevation: 8,
  },

  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 12,
    marginBottom: 16,
  },

  title: {
    flex: 1,
    fontSize: 23,
    fontWeight: '700',
    letterSpacing: -0.6,
    color: WelcomeTheme.colors.deepForestTeal,
  },

  closeButton: {
    width: 44,
    height: 44,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: 22,
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: '#C5E1D9',
  },

  scroll: {
    flexGrow: 0,
    flexShrink: 1,
  },

  content: {
    paddingBottom: 12,
  },

  introduction: {
    fontSize: 14,
    lineHeight: 22,
    color: '#526B64',
    marginBottom: 12,
  },

  faqItem: {
    borderBottomWidth: 1,
    borderBottomColor: '#C5E1D9',
  },

  questionRow: {
    minHeight: 48,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 12,
    paddingVertical: 14,
  },

  questionPressed: {
    backgroundColor: '#E0F1EA',
  },

  question: {
    flex: 1,
    fontSize: 14,
    lineHeight: 21,
    fontWeight: '600',
    color: '#075B52',
  },

  answer: {
    fontSize: 13,
    lineHeight: 21,
    color: '#526B64',
    paddingBottom: 14,
  },

  primaryButton: {
    minHeight: 48,
    marginTop: 16,
    paddingHorizontal: 16,
    paddingVertical: 14,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: WelcomeTheme.radius.round,
    backgroundColor: WelcomeTheme.colors.medicalTeal,
  },

  primaryPressed: {
    backgroundColor: WelcomeTheme.colors.deepForestTeal,
  },

  primaryText: {
    fontSize: 14,
    fontWeight: '600',
    color: '#FFFFFF',
    textAlign: 'center',
  },
});
