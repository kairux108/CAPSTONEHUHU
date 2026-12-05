import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';

import {
  StyleSheet,
  Text,
  View,
} from 'react-native';

import { WelcomeTheme } from '../constants/welcomeTheme';
import { useResponsiveLayout } from '../hooks/useResponsiveLayout';

import WelcomeSection from './WelcomeSection';
import ScrollReveal from '../animations/ScrollReveal';
import type { ScrollRevealMetrics } from '../hooks/useWelcomeScrollMotion';

const BENEFITS = [
  {
    title: 'Before your visit',
    description:
      'Organize symptoms, concerns and basic details in one guided flow.',
  },
  {
    title: 'For your care team',
    description:
      'Helps staff prepare for your consultation and improve coordination.',
  },
] as const;

type Props = {
  motion: ScrollRevealMetrics;
};

export default function FeaturedAISection({
  motion,
}: Props) {
  const {
    isCompact,
    isLargeText,
    contentWidth,
  } = useResponsiveLayout();

  const stacked =
    isLargeText || contentWidth < 280;

  return (
    <LinearGradient
      colors={['#DCEFE7', '#E3F3EC']}
    >
      <WelcomeSection style={styles.section}>
        <ScrollReveal
          metrics={motion}
          replay
        >
        <LinearGradient
          colors={[
            '#CEEADE',
            '#F0FAF5',
            '#BBDFD2',
            '#D4EEE4',
          ]}
          locations={[0, 0.42, 0.74, 1]}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 1 }}
          style={styles.card}
        >
          <View
            style={[
              styles.topRow,
              stacked && styles.stacked,
            ]}
          >
            <View style={styles.copy}>
              <View style={styles.eyebrowRow}>
                <Ionicons
                  name="heart-outline"
                  size={14}
                  color="#07665D"
                />

                <Text style={styles.eyebrow}>
                  FEATURED CARE TOOL
                </Text>
              </View>

              <Text
                accessibilityRole="header"
                style={[
                  styles.heading,
                  {
                    fontSize: isCompact ? 21 : 23,
                    lineHeight: isCompact ? 26 : 28,
                  },
                ]}
              >
                Smarter symptom intake for
                better-prepared visits.
              </Text>
            </View>

            <LinearGradient
              colors={['#108C7F', '#07665D']}
              style={styles.iconBox}
            >
              <Ionicons
                name="pulse-outline"
                size={30}
                color="#FFFFFF"
              />
            </LinearGradient>
          </View>

          <Text style={styles.description}>
            Share your symptoms before your visit so
            your healthcare team can review the
            important details ahead of time.
          </Text>

          <View
            style={[
              styles.benefits,
              stacked && styles.verticalBenefits,
            ]}
          >
            {BENEFITS.map((benefit) => (
              <View
                key={benefit.title}
                style={[
                  styles.benefitCard,
                  stacked && styles.fullWidth,
                ]}
              >
                <Text style={styles.benefitTitle}>
                  {benefit.title}
                </Text>

                <Text style={styles.benefitDescription}>
                  {benefit.description}
                </Text>
              </View>
            ))}
          </View>
        </LinearGradient>
        </ScrollReveal>

        <View style={styles.disclaimer}>
          <Ionicons
            name="information-circle-outline"
            size={17}
            color="#52665F"
          />

          <Text style={styles.disclaimerText}>
            AI-assisted symptom intake helps organize
            your symptoms for review by a healthcare
            professional. It supports care coordination
            and preparation, but it does not provide
            a medical diagnosis.
          </Text>
        </View>
      </WelcomeSection>
    </LinearGradient>
  );
}

const styles = StyleSheet.create({
  section: {
    paddingTop: 0,
    paddingBottom: 24,
  },

  card: {
    paddingHorizontal: 19,
    paddingVertical: 22,
    borderRadius: 25,
    borderWidth: 1,
    borderColor: '#C1DED4',

    shadowColor: '#063E39',
    shadowOpacity: 0.09,
    shadowRadius: 14,
    shadowOffset: {
      width: 0,
      height: 5,
    },
    elevation: 3,
  },

  topRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 12,
  },

  stacked: {
    flexDirection: 'column-reverse',
  },

  copy: {
    flex: 1,
    minWidth: 0,
    alignSelf: 'stretch',
  },

  eyebrowRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    marginBottom: 12,
  },

  eyebrow: {
    flexShrink: 1,
    fontSize: 10,
    fontWeight: '700',
    letterSpacing: 0.7,
    color: WelcomeTheme.colors.medicalTeal,
  },

  heading: {
    fontWeight: '700',
    letterSpacing: -0.7,
    color: WelcomeTheme.colors.deepForestTeal,
  },

  iconBox: {
    width: 51,
    height: 51,
    flexShrink: 0,
    borderRadius: 17,
    alignItems: 'center',
    justifyContent: 'center',
  },

  description: {
    marginTop: 13,
    fontSize: 13,
    lineHeight: 21,
    color: '#305C52',
  },

  benefits: {
    flexDirection: 'row',
    gap: 9,
    marginTop: 17,
  },

  verticalBenefits: {
    flexDirection: 'column',
  },

  benefitCard: {
    flex: 1,
    minWidth: 0,
    paddingHorizontal: 11,
    paddingVertical: 13,
    borderRadius: 15,
    borderWidth: 1,
    borderColor: '#C5E1D6',
    backgroundColor: 'rgba(245, 252, 248, 0.75)',
    gap: 7,
  },

  fullWidth: {
    flex: 0,
    width: '100%',
  },

  benefitTitle: {
    fontSize: 12,
    fontWeight: '700',
    color: WelcomeTheme.colors.deepForestTeal,
  },

  benefitDescription: {
    fontSize: 11,
    lineHeight: 17,
    color: '#52665F',
  },

  disclaimer: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 7,
    marginTop: 15,
    paddingHorizontal: 3,
  },

  disclaimerText: {
    flex: 1,
    fontSize: 11,
    lineHeight: 17,
    color: '#52665F',
  },
});
