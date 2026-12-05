import type { ReactNode } from 'react';
import type { StyleProp, ViewStyle } from 'react-native';

import Animated, {
  cancelAnimation,
  Easing,
  ReduceMotion,
  useAnimatedReaction,
  useAnimatedStyle,
  useSharedValue,
  withTiming,
  type SharedValue,
} from 'react-native-reanimated';

import { WelcomeMotion } from '../constants/welcomeMotion';

import type {
  ScrollRevealMetrics,
} from '../hooks/useWelcomeScrollMotion';

type Props = {
  children: ReactNode;
  metrics: ScrollRevealMetrics;
  replay?: boolean;
  direction?: 'up' | 'left' | 'right' | 'none';
  parentOffsetY?: SharedValue<number>;
  progressValue?: SharedValue<number>;
  style?: StyleProp<ViewStyle>;
};

export default function ScrollReveal({
  children,
  metrics,
  replay = false,
  direction = 'up',
  parentOffsetY,
  progressValue,
  style,
}: Props) {
  const {
    scrollY,
    viewportHeight,
    originY,
    reduceMotion,
  } = metrics;

  const localLayout = useSharedValue({
    y: 0,
    height: 0,
  });

  const internalProgress = useSharedValue(1);
  const progress = progressValue ?? internalProgress;

  const revealed = useSharedValue(false);

  useAnimatedReaction(
    () => {
      const motion = reduceMotion.get();

      if (motion === true) {
        return 3;
      }

      const origin = originY.get();
      const parentOffset = parentOffsetY?.get() ?? 0;
      const viewport = viewportHeight.get();
      const layout = localLayout.get();

      if (
        motion === null ||
        origin < 0 ||
        parentOffset < 0 ||
        viewport <= 0 ||
        layout.height <= 0
      ) {
        return 0;
      }

      const top = origin + parentOffset + layout.y;

      const threshold = Math.min(
        layout.height * 0.10,
        24
      );

      const visibleBottom =
        scrollY.get() + viewport;

      if (replay) {
        const visibleTop = scrollY.get();

        const visibleHeight =
          Math.min(
            visibleBottom,
            top + layout.height
          ) -
          Math.max(
            visibleTop,
            top
          );

        if (visibleHeight <= 0) {
          return 1;
        }

        return visibleHeight >= threshold
          ? 2
          : 4;
      }

      if (visibleBottom >= top + threshold) {
        return 2;
      }

      if (visibleBottom > top) {
        return 4;
      }

      return 1;
    },

    (status, previousStatus) => {
      // Reduced motion: reveal immediately.
      if (status === 3) {
        cancelAnimation(progress);
        progress.set(1);
        revealed.set(true);
        return;
      }

      if (replay && status === 1) {
        cancelAnimation(progress);
        progress.set(0);
        revealed.set(false);
        return;
      }

      if (status === 0 || revealed.get()) {
        return;
      }

      const initialMeasurement =
        previousStatus === null ||
        previousStatus === 0;

      // Never hide content already visible
      // when the initial layout is measured.
      if (
        initialMeasurement &&
        (status === 2 || status === 4)
      ) {
        progress.set(1);
        revealed.set(true);
        return;
      }

      // Prepare content below the viewport.
      if (status === 1) {
        progress.set(0);
        return;
      }

      // Reveal when the target enters view.
      if (status === 2) {
        revealed.set(true);

        progress.set(
          withTiming(1, {
            duration: WelcomeMotion.duration.reveal,
            easing: Easing.out(Easing.cubic),
            reduceMotion: ReduceMotion.System,
          })
        );
      }
    }
  );

  const animatedStyle = useAnimatedStyle(() => {
    const value = progress.get();

    const distance =
      (1 - value) *
      WelcomeMotion.distance.standard;

    let translateX = 0;
    let translateY = 0;

    if (direction === 'left') {
      translateX = -distance;
    } else if (direction === 'right') {
      translateX = distance;
    } else if (direction === 'up') {
      translateY = distance;
    }

    return {
      opacity: value,
      transform: [
        { translateX },
        { translateY },
      ],
    };
  });

  return (
    <Animated.View
      collapsable={false}
      onLayout={(event) => {
        const { y, height } =
          event.nativeEvent.layout;

        localLayout.set({
          y,
          height,
        });
      }}
      style={[style, animatedStyle]}
    >
      {children}
    </Animated.View>
  );
}
