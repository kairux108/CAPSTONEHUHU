import { useMemo } from 'react';

import {
  StyleSheet,
  View,
} from 'react-native';

import Animated, {
  useAnimatedStyle,
  useDerivedValue,
  type DerivedValue,
} from 'react-native-reanimated';

import {
  CARE_JOURNEY,
} from '../../constants/careJourneyData';

import type {
  JourneyLayout,
} from '../../types/journey';

import type {
  ScrollRevealMetrics,
} from '../../hooks/useWelcomeScrollMotion';

import {
  getJourneyProgress,
} from './journeyFlightMath';

type DotProps = {
  index: number;
  currentIndex: DerivedValue<number>;
};

function ProgressDot({
  index,
  currentIndex,
}: DotProps) {
  const dotStyle = useAnimatedStyle(() => {
    const current = currentIndex.get();

    const isActive = current === index;
    const isComplete = current > index;

    return {
      backgroundColor: isActive
        ? '#07665D'
        : isComplete
          ? '#108C7F'
          : '#AACFC2',

      transform: [
        {
          scale: isActive ? 1.25 : 1,
        },
      ],
    };
  });

  return (
    <Animated.View
      style={[
        styles.dot,
        dotStyle,
      ]}
    />
  );
}

type Props = {
  layout: JourneyLayout | null;
  motion: ScrollRevealMetrics;
};

export default function JourneyProgress({
  layout,
  motion,
}: Props) {
  const {
    scrollY,
    viewportHeight,
    originY,
    reduceMotion,
  } = motion;

  const stageOffset =
    layout?.stage.y ?? 0;

  const cardTops = useMemo(
    () =>
      layout?.cards.map(
        (card) => card.y
      ) ?? [],
    [layout]
  );

  // Return an integer service index.
  // Indicator styles do not depend on
  // continuous fractional flight progress.

  const currentIndex = useDerivedValue(() => {
    const origin = originY.get();
    const viewport = viewportHeight.get();
    const scroll = scrollY.get();

    if (
      reduceMotion.get() !== false ||
      cardTops.length !== 4 ||
      origin < 0 ||
      viewport <= 0
    ) {
      return -1;
    }

    const stageTop =
      origin + stageOffset;

    const firstAnchor =
      stageTop +
      cardTops[0] -
      viewport * 0.68;

    if (scroll < firstAnchor) {
      return -1;
    }

    const progress = getJourneyProgress(
      cardTops,
      stageTop,
      viewport,
      scroll
    );

    return Math.min(
      3,
      Math.floor(progress)
    );
  });

  return (
    <View
      accessible={false}
      accessibilityElementsHidden
      importantForAccessibility="no-hide-descendants"
      style={styles.progress}
    >
      {CARE_JOURNEY.map((item, index) => (
        <ProgressDot
          key={item.id}
          index={index}
          currentIndex={currentIndex}
        />
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  progress: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
  },

  dot: {
    width: 7,
    height: 7,
    borderRadius: 4,
    backgroundColor: '#AACFC2',
  },
});
