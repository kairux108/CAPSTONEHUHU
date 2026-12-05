import { Ionicons } from '@expo/vector-icons';
import { Image } from 'expo-image';

import {
  Pressable,
  StyleSheet,
  Text,
  View,
} from 'react-native';

import {
  WelcomeAssets,
} from '../../welcome/constants/welcomeAssets';

import {
  OnboardingTheme,
} from '../constants/onboardingTheme';

type Props = {
  onBack?: () => void;
  backLabel?: string;
  onSkip?: () => void;
};

export default function OnboardingHeader({
  onBack,
  backLabel = 'Previous screen',
  onSkip,
}: Props) {
  return (
    <View style={styles.header}>
      <View style={styles.left}>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel={backLabel}
          disabled={!onBack}
          onPress={onBack}
          style={({ pressed }) => [
            styles.back,
            pressed && styles.pressed,
          ]}
        >
          <Ionicons
            name="arrow-back"
            size={21}
            color={OnboardingTheme.colors.control}
          />
        </Pressable>
      </View>

      <View
        accessible
        accessibilityLabel="CURA"
        style={styles.brand}
      >
        <Image
          source={WelcomeAssets.logo.symbol}
          contentFit="contain"
          accessible={false}
          style={styles.symbol}
        />

        <Image
          source={WelcomeAssets.logo.wordmark}
          contentFit="contain"
          accessible={false}
          style={styles.wordmark}
        />
      </View>

      <View style={styles.right}>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Skip onboarding"
          accessibilityHint="Continue without viewing the remaining introduction pages"
          disabled={!onSkip}
          onPress={onSkip}
          style={({ pressed }) => [
            styles.skip,
            pressed && styles.pressed,
          ]}
        >
          <Text style={styles.skipText}>
            Skip
          </Text>
        </Pressable>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  header: {
    width: '100%',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 10,
    marginBottom: 15,
    minHeight: 44,
  },

  left: {
    flex: 1,
    alignItems: 'flex-start',
    minWidth: 44,
  },

  right: {
    flex: 1,
    alignItems: 'flex-end',
    minWidth: 44,
  },

  back: {
    width: 44,
    height: 44,
    borderRadius: 22,
    borderWidth: 1,
    borderColor:
      OnboardingTheme.colors.controlBorder,
    backgroundColor: '#F8FDFA8C',
    alignItems: 'center',
    justifyContent: 'center',
  },

  brand: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },

  symbol: {
    width: 31,
    height: 31,
  },

  wordmark: {
    width: 64,
    height: 25,
  },

  skip: {
    minHeight: 44,
    minWidth: 44,
    paddingHorizontal: 4,
    alignItems: 'center',
    justifyContent: 'center',
  },

  skipText: {
    flexShrink: 1,
    textAlign: 'center',
    fontSize: 13,
    fontWeight: '700',
    color: OnboardingTheme.colors.control,
  },

  pressed: {
    opacity: 0.65,
  },
});
