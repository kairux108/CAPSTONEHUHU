import {
  Pressable,
  StyleSheet,
  View,
} from 'react-native';

import Animated, {
  Easing,
  ReduceMotion,
  useAnimatedStyle,
  withTiming,
} from 'react-native-reanimated';

import {
  ONBOARDING_SLIDES,
} from '../constants/onboardingData';

import {
  OnboardingTheme,
} from '../constants/onboardingTheme';

type DotProps = {
  active: boolean;
  reduceMotion: boolean;
  index: number;
  onPress: () => void;
};

function PaginationDot({
  active,
  reduceMotion,
  index,
  onPress,
}: DotProps) {
  const animatedStyle = useAnimatedStyle(() => {
    const targetWidth = active ? 24 : 8;

    return {
      width: reduceMotion
        ? targetWidth
        : withTiming(targetWidth, {
            duration: 260,
            easing: Easing.out(Easing.cubic),
            reduceMotion: ReduceMotion.System,
          }),

      backgroundColor: active
        ? '#0B6E62'
        : '#B4D5CA',
    };
  });

  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={
        `Go to page ${index + 1} of ${ONBOARDING_SLIDES.length}`
      }
      accessibilityState={{ selected: active }}
      onPress={onPress}
      style={styles.dotContainer}
    >
      <Animated.View
        style={[
          styles.dot,
          animatedStyle,
        ]}
      />
    </Pressable>
  );
}

type Props = {
  activeIndex: number;
  reduceMotion?: boolean;
  onSelect: (index: number) => void;
};

export default function OnboardingPagination({
  activeIndex,
  reduceMotion = false,
  onSelect,
}: Props) {
  return (
    <View style={styles.pagination}>
      {ONBOARDING_SLIDES.map((slide, index) => (
        <PaginationDot
          key={slide.id}
          active={activeIndex === index}
          reduceMotion={reduceMotion}
          index={index}
          onPress={() => onSelect(index)}
        />
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  pagination: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    gap: 5,
    marginBottom: 4,
  },

  dotContainer: {
    width: 44,
    height: 44,
    alignItems: 'center',
    justifyContent: 'center',
  },

  dot: {
    width: 8,
    height: 8,
    borderRadius: 12,
    backgroundColor:
      OnboardingTheme.colors.inactiveDot,
  },
});