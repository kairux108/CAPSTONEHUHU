import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';

import {
  Pressable,
  StyleSheet,
  Text,
  View,
} from 'react-native';

import {
  ONBOARDING_SLIDES,
} from '../constants/onboardingData';

import {
  OnboardingTheme,
} from '../constants/onboardingTheme';

import OnboardingPagination
  from './OnboardingPagination';

type Props = {
  activeIndex: number;
  onNext?: () => void;
  reduceMotion?: boolean;
  onPageSelect: (index: number) => void;
};

export default function OnboardingFooter({
  activeIndex,
  onNext,
  reduceMotion = false,
  onPageSelect,
}: Props) {
  const isLast =
    activeIndex === ONBOARDING_SLIDES.length - 1;

  const label =
    isLast ? 'Get Started' : 'Next';

  return (
    <View style={styles.footer}>
      <OnboardingPagination
        activeIndex={activeIndex}
        reduceMotion={reduceMotion}
        onSelect={onPageSelect}
      />

      <Pressable
        accessibilityRole="button"
        accessibilityLabel={label}
        accessibilityHint={
          isLast
            ? 'Complete onboarding'
            : 'Continue to the next introduction page'
        }
        disabled={!onNext}
        onPress={onNext}
        style={({ pressed }) => [
          styles.button,
          pressed && styles.pressed,
        ]}
      >
        <LinearGradient
          colors={[
            OnboardingTheme.colors.buttonStart,
            OnboardingTheme.colors.buttonEnd,
          ]}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 0.5 }}
          style={styles.gradient}
        >
          <Text style={styles.buttonText}>
            {label}
          </Text>

          <Ionicons
            name="arrow-forward"
            size={20}
            color="#FFFFFF"
          />
        </LinearGradient>
      </Pressable>

      <Text style={styles.hint}>
        Your health. Your care. Your CURA.
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  footer: {
    width: '100%',
    marginTop: 18,
  },

  button: {
    width: '100%',
    borderRadius:
      OnboardingTheme.layout.buttonRadius,
  },

  gradient: {
    minHeight:
      OnboardingTheme.layout.buttonHeight,

    borderRadius:
      OnboardingTheme.layout.buttonRadius,

    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 9,
    paddingHorizontal: 16,
    paddingVertical: 14,
  },

  buttonText: {
    flexShrink: 1,
    textAlign: 'center',
    color: '#FFFFFF',
    fontSize: 15,
    fontWeight: '700',
  },

  hint: {
    color: OnboardingTheme.colors.footerText,
    fontSize: 11,
    textAlign: 'center',
    marginTop: 13,
    lineHeight: 17,
  },

  pressed: {
    opacity: 0.85,
  },
});
