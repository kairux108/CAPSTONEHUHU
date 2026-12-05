import WelcomeMotionButton, {
  WelcomeMotionArrow,
} from '../animations/WelcomeMotionButton';

import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';

import {
  StyleSheet,
  Text,
  View,
} from 'react-native';

import { useResponsiveLayout } from '../hooks/useResponsiveLayout';

import WelcomeSection from './WelcomeSection';

import type {
  ScrollRevealMetrics,
} from '../hooks/useWelcomeScrollMotion';

type Props = {
  onGetStarted: () => void;
  reduceMotion: ScrollRevealMetrics['reduceMotion'];
};

export default function ClosingSection({
  onGetStarted,
  reduceMotion,
}: Props) {
  const {
    isCompact,
    contentWidth,
  } = useResponsiveLayout();

  const headingSize = isCompact
    ? 32
    : Math.min(
        41,
        Math.max(34, contentWidth * 0.10)
      );

  return (
    <LinearGradient
      colors={[
        '#128F7B',
        '#07594F',
        '#063E39',
      ]}
      locations={[0, 0.48, 1]}
      start={{ x: 1, y: 0 }}
      end={{ x: 0, y: 1 }}
      style={styles.background}
    >
      <View
        pointerEvents="none"
        accessible={false}
        style={styles.glow}
      />

      <WelcomeSection style={styles.section}>
        <View style={styles.eyebrowRow}>
          <View style={styles.eyebrowLine} />

          <Text style={styles.eyebrow}>
            YOUR CARE STARTS HERE
          </Text>
        </View>

        <Text
          accessibilityRole="header"
          style={[
            styles.heading,
            {
              fontSize: headingSize,
              lineHeight: headingSize * 1.15,
            },
          ]}
        >
          Take charge of your care.
        </Text>

        <Text style={styles.description}>
          Get started with CURA to access
          healthcare services at a
          participating facility.
        </Text>

        <WelcomeMotionButton
          reduceMotion={reduceMotion}
          accessibilityRole="button"
          accessibilityLabel="Get started"
          accessibilityHint="Opens CURA onboarding"
          onPress={onGetStarted}
          style={({ pressed }) => [
            styles.button,
            pressed && styles.buttonPressed,
          ]}
        >
          <LinearGradient
            colors={[
              '#F5FFF9',
              '#D9F2E6',
            ]}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 1 }}
            style={styles.buttonContent}
          >
            <Text style={styles.buttonText}>
              Get started
            </Text>

            <WelcomeMotionArrow>
<Ionicons
              name="arrow-forward-outline"
              size={20}
              color="#07584D"
            />
</WelcomeMotionArrow>
          </LinearGradient>
        </WelcomeMotionButton>

        <Text style={styles.disclaimer}>
          CURA supports healthcare coordination
          and is not a substitute for medical
          advice or emergency care. If you have
          a medical emergency, contact local
          emergency services.
        </Text>
      </WelcomeSection>
    </LinearGradient>
  );
}

const styles = StyleSheet.create({
  background: {
    position: 'relative',
    overflow: 'hidden',
  },

  glow: {
    position: 'absolute',
    top: -140,
    right: -100,
    width: 320,
    height: 320,
    borderRadius: 160,
    backgroundColor: 'rgba(139, 227, 196, 0.07)',
  },

  section: {
    paddingTop: 43,
    paddingBottom: 28,
  },

  eyebrowRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 7,
    marginBottom: 16,
  },

  eyebrowLine: {
    width: 19,
    height: 1,
    backgroundColor: '#B6DFD1',
  },

  eyebrow: {
    flexShrink: 1,
    fontSize: 10,
    fontWeight: '700',
    letterSpacing: 1.75,
    color: '#B6DFD1',
  },

  heading: {
    fontWeight: '700',
    letterSpacing: -1.4,
    color: '#FFFFFF',
  },

  description: {
    marginTop: 16,
    fontSize: 15,
    lineHeight: 25,
    color: '#E0F2E9',
  },

  button: {
    marginTop: 25,
    borderRadius: 17,
    backgroundColor: '#E7F8EF',
    shadowColor: '#042E2B',
    shadowOpacity: 0.30,
    shadowRadius: 12,
    shadowOffset: {
      width: 0,
      height: 6,
    },
    elevation: 4,
  },

  buttonContent: {
    minHeight: 56,
    borderRadius: 17,
    paddingHorizontal: 18,
    paddingVertical: 16,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 9,
  },

  buttonText: {
    flexShrink: 1,
    textAlign: 'center',
    fontSize: 15,
    fontWeight: '700',
    color: '#07584D',
  },

  buttonPressed: {
    opacity: 0.85,
  },

  disclaimer: {
    marginTop: 22,
    fontSize: 11,
    lineHeight: 18,
    color: '#E0F2E9',
  },
});
