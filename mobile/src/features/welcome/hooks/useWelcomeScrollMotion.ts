import { useEffect, useState } from 'react';
import { AccessibilityInfo } from 'react-native';

import {
  useAnimatedScrollHandler,
  useSharedValue,
  type SharedValue,
} from 'react-native-reanimated';

export type ScrollRevealMetrics = {
  scrollY: SharedValue<number>;
  viewportHeight: SharedValue<number>;
  originY: SharedValue<number>;
  reduceMotion: SharedValue<boolean | null>;
};

export function useWelcomeScrollMotion() {
  const [isReduceMotionEnabled, setIsReduceMotionEnabled] =
    useState(true);
  const scrollY = useSharedValue(0);
  const viewportHeight = useSharedValue(0);

  const reduceMotion =
    useSharedValue<boolean | null>(null);

  useEffect(() => {
    let active = true;
    let receivedEvent = false;

    const subscription =
      AccessibilityInfo.addEventListener(
        'reduceMotionChanged',
        (enabled) => {
          receivedEvent = true;

          if (active) {
            reduceMotion.set(enabled);
            setIsReduceMotionEnabled(enabled);
          }
        }
      );

    AccessibilityInfo.isReduceMotionEnabled()
      .then((enabled) => {
        if (active && !receivedEvent) {
          reduceMotion.set(enabled);
          setIsReduceMotionEnabled(enabled);
        }
      })
      .catch(() => {
        if (active && !receivedEvent) {
          reduceMotion.set(true);
          setIsReduceMotionEnabled(true);
        }
      });

    return () => {
      active = false;
      subscription.remove();
    };
  }, [reduceMotion]);

  const onScroll = useAnimatedScrollHandler({
    onScroll: (event) => {
      scrollY.set(
        Math.max(0, event.contentOffset.y)
      );

      viewportHeight.set(
        event.layoutMeasurement.height
      );
    },
  });

  return {
    scrollY,
    viewportHeight,
    reduceMotion,
    isReduceMotionEnabled,
    onScroll,
  };
}
