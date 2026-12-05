import { Image } from 'expo-image';

import Animated, {
  Easing,
  ReduceMotion,
  useAnimatedStyle,
  withTiming,
} from 'react-native-reanimated';

import {
  StyleSheet,
  Text,
} from 'react-native';

import {
  useResponsiveLayout,
} from '../../welcome/hooks/useResponsiveLayout';

import {
  OnboardingTheme,
} from '../constants/onboardingTheme';

import type {
  OnboardingSlide as SlideData,
} from '../types/onboarding';

type Props = {
  slide: SlideData;
  active?: boolean;
  reduceMotion?: boolean;
  availableWidth?: number;
};

export default function OnboardingSlide({
  slide,
  active = true,
  reduceMotion = false,
  availableWidth,
}: Props) {
  const {
    width,
    height,
    horizontalPadding,
    isLargeText,
  } = useResponsiveLayout();

  const compactHeight =
    height <= 740 || isLargeText;

  const illustrationWidth = Math.max(
    0,
    Math.min(
      availableWidth ??
        Math.min(
          width,
          OnboardingTheme.layout.maxWidth
        ) - horizontalPadding * 2,

      isLargeText || height < 620
        ? 240
        : compactHeight
          ? OnboardingTheme.layout.illustrationCompactWidth
          : OnboardingTheme.layout.illustrationMaxWidth
    )
  );

  const headingSize = Math.max(
    28,
    Math.min(38, width * 0.073)
  );

  const panelMotion = useAnimatedStyle(() => {
    return {
      opacity: reduceMotion
        ? 1
        : withTiming(active ? 1 : 0.8, {
            duration: 300,
            easing: Easing.out(Easing.cubic),
            reduceMotion: ReduceMotion.System,
          }),
    };
  });

  const illustrationMotion = useAnimatedStyle(() => {
    return {
      transform: [
        {
          scale: reduceMotion
            ? 1
            : withTiming(active ? 1 : 0.94, {
                duration: 300,
                easing: Easing.out(Easing.cubic),
                reduceMotion: ReduceMotion.System,
              }),
        },
      ],
    };
  });

  return (
    <Animated.View
      style={[styles.panel, panelMotion]}
    >
      <Animated.View
        style={[
          { width: illustrationWidth },
          illustrationMotion,
        ]}
      >
        <Image
          source={slide.illustration}
          contentFit="contain"
          accessible={false}
          style={[
            styles.illustration,
            { width: illustrationWidth },
          ]}
        />
      </Animated.View>

      <Text
        style={[
          styles.eyebrow,
          {
            marginTop:
              compactHeight ? 14 : 22,
          },
        ]}
      >
        {slide.eyebrow}
      </Text>

      <Text
        accessibilityRole="header"
        style={[
          styles.heading,
          {
            fontSize: headingSize,
          },
        ]}
      >
        {slide.title}
      </Text>

      <Text style={styles.description}>
        {slide.description}
      </Text>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  panel: {
    width: '100%',
    flexGrow: 1,
    flexShrink: 0,
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 12,
  },

  illustration: {
    aspectRatio:
      OnboardingTheme.layout.illustrationAspectRatio,

    borderRadius:
      OnboardingTheme.layout.illustrationRadius,

    borderWidth: 1,

    borderColor:
      OnboardingTheme.colors.illustrationBorder,
  },

  eyebrow: {
    color: OnboardingTheme.colors.accent,
    fontSize: 10,
    fontWeight: '800',
    letterSpacing: 1.7,
    textTransform: 'uppercase',
    textAlign: 'center',
    marginBottom: 10,
  },

  heading: {
    color: OnboardingTheme.colors.heading,
    fontWeight: '800',
    letterSpacing: -1.35,
    textAlign: 'center',
    maxWidth: 385,
    marginBottom: 12,
  },

  description: {
    color: OnboardingTheme.colors.description,
    fontSize: 14,
    lineHeight: 23,
    maxWidth: 335,
    textAlign: 'center',
  },
});
