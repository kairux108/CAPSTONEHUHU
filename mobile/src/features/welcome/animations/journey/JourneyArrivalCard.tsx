import {
  useMemo,
  type ReactNode,
} from 'react';

import {
  StyleSheet,
} from 'react-native';

import Animated, {
  useAnimatedStyle,
  useDerivedValue,
  type DerivedValue,
} from 'react-native-reanimated';

import type {
  JourneyLayout,
} from '../../types/journey';

import type {
  ScrollRevealMetrics,
} from '../../hooks/useWelcomeScrollMotion';

import {
  clamp01,
  getJourneyProgress,
} from './journeyFlightMath';

// One shared progress calculation for all four cards.

export function useJourneyCardProgress(
  layout: JourneyLayout | null,
  motion: ScrollRevealMetrics
) {
  const {
    scrollY,
    viewportHeight,
    originY,
    reduceMotion,
  } = motion;

  const stageOffset = layout?.stage.y ?? 0;

  const cardTops = useMemo(
    () =>
      layout?.cards.map(
        (card) => card.y
      ) ?? [],
    [layout]
  );

  return useDerivedValue(() => {
    const origin = originY.get();
    const viewport = viewportHeight.get();
    const scroll = scrollY.get();

    // Keep cards fully visible when motion
    // is disabled or layout is unavailable.

    if (
      reduceMotion.get() !== false ||
      cardTops.length !== 4 ||
      origin < 0 ||
      viewport <= 0
    ) {
      return -2;
    }

    const stageTop = origin + stageOffset;

    const firstAnchor =
      stageTop +
      cardTops[0] -
      viewport * 0.68;

    const entranceDistance = Math.min(
      180,
      viewport * 0.24
    );

    if (scroll < firstAnchor) {
      return clamp01(
        (scroll - firstAnchor + entranceDistance) /
        Math.max(1, entranceDistance)
      ) - 1;
    }

    return getJourneyProgress(
      cardTops,
      stageTop,
      viewport,
      scroll
    );
  });
}

type Props = {
  children: ReactNode;
  index: number;
  progress: DerivedValue<number>;
};

export default function JourneyArrivalCard({
  children,
  index,
  progress,
}: Props) {
  const reveal = useDerivedValue(() => {
    const value = progress.get();

    if (value === -2) {
      return 1;
    }

    const amount =
      index === 0
        ? clamp01(value + 1)
        : clamp01(
            (value - index + 0.55) /
            0.55
          );

    // Smootherstep: gradual start and finish.
    return (
      amount * amount * amount *
      (amount * (amount * 6 - 15) + 10)
    );
  });

  const cardStyle = useAnimatedStyle(() => {
    const value = reveal.get();

    const remaining = 1 - value;

    const direction =
      index % 2 === 0 ? -1 : 1;

    return {
      opacity: 0.60 + value * 0.40,

      transform: [
        {
          translateX:
            direction * remaining * 16,
        },
        {
          translateY:
            remaining * 22,
        },
        {
          scale:
            0.85 + value * 0.15,
        },
      ],
    };
  });

  const highlightStyle = useAnimatedStyle(() => {
    const value = progress.get();

    if (value === -2) {
      return {
        opacity: 0,
      };
    }

    const distance = value - index;

    const fadeIn = clamp01(
      (distance + 0.12) / 0.12
    );

    const fadeOut = 1 - clamp01(
      (distance - 0.15) / 0.75
    );

    const enter =
      fadeIn * fadeIn * (3 - 2 * fadeIn);

    const exit =
      fadeOut * fadeOut * (3 - 2 * fadeOut);

    return {
      opacity: 0.85 * enter * exit,
    };
  });

  return (
    <Animated.View
      style={[
        styles.container,
        cardStyle,
      ]}
    >
      {children}

      <Animated.View
        pointerEvents="none"
        accessible={false}
        accessibilityElementsHidden
        importantForAccessibility="no-hide-descendants"
        style={[
          styles.highlight,
          highlightStyle,
        ]}
      />
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  container: {
    width: '100%',
    position: 'relative',
  },

  highlight: {
    position: 'absolute',
    top: -1,
    bottom: -1,
    left: -1,
    right: -1,
    borderRadius: 27,
    borderWidth: 2,
    borderColor: '#108C7F',
  },
});
