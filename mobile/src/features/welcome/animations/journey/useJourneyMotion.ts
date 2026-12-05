import {
  useMemo,
} from 'react';

import {
  useAnimatedStyle,
  useDerivedValue,
} from 'react-native-reanimated';

import type {
  JourneyLayout,
} from '../../types/journey';

import type {
  ScrollRevealMetrics,
} from '../../hooks/useWelcomeScrollMotion';

import type {
  JourneyTrack,
} from './journeyGeometry';

import {
  clamp01,
  getJourneyProgress,
  getPointAtProgress,
  sampleFlightTrack,
} from './journeyFlightMath';

export function useJourneyMotion(
  layout: JourneyLayout,
  tracks: JourneyTrack[],
  metrics: ScrollRevealMetrics
) {
  const {
    scrollY,
    viewportHeight,
    originY,
    reduceMotion,
  } = metrics;

  const stageOffset = layout.stage.y;

  const cardTops = useMemo(
    () => layout.cards.map(
      (card) => card.y
    ),
    [layout]
  );

  const sampledTracks = useMemo(
    () => tracks.map(sampleFlightTrack),
    [tracks]
  );

  const progress = useDerivedValue(() => {
    if (
      reduceMotion.get() !== false ||
      originY.get() < 0 ||
      viewportHeight.get() <= 0 ||
      sampledTracks.length !== 3
    ) {
      return 0;
    }

    return getJourneyProgress(
      cardTops,
      originY.get() + stageOffset,
      viewportHeight.get(),
      scrollY.get()
    );
  });

  const planeStyle = useAnimatedStyle(() => {
    const value = progress.get();

    if (
      reduceMotion.get() !== false ||
      sampledTracks.length !== 3 ||
      value <= 0.001 ||
      value >= 3
    ) {
      return {
        opacity: 0,
        transform: [
          { translateX: 0 },
          { translateY: 0 },
          { rotate: '0deg' },
          { scale: 0.7 },
        ],
      };
    }

    const index = Math.min(
      2,
      Math.floor(value)
    );

    const t = clamp01(value - index);
    const track = sampledTracks[index];

    const point = getPointAtProgress(
      track,
      t
    );

    // Sample either side of the current
    // position to calculate flight direction.

    const before = getPointAtProgress(
      track,
      Math.max(0, t - 0.015)
    );

    const after = getPointAtProgress(
      track,
      Math.min(1, t + 0.015)
    );

    const angle =
      Math.atan2(
        after.y - before.y,
        after.x - before.x
      ) *
      180 / Math.PI;

    const landing = clamp01(
      (t - 0.8) / 0.2
    );

    const baseScale = Math.min(
      1,
      track.gap / 36
    );

    const scale =
      baseScale *
      (1 - landing * 0.18);

    const opacity = Math.min(
      1,
      t * 15,
      (1 - t) * 16
    );

    return {
      opacity,

      transform: [
        {
          translateX: point.x - 19,
        },
        {
          translateY: point.y - 13,
        },
        {
          rotate: `${angle}deg`,
        },
        {
          scale,
        },
      ],
    };
  });

  return {
    progress,
    planeStyle,
  };
}
