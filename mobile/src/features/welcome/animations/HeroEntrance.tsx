import type { ReactNode } from 'react';

import Animated, {
  Easing,
  Keyframe,
  ReduceMotion,
} from 'react-native-reanimated';

import { WelcomeMotion } from '../constants/welcomeMotion';

const heroEntrance = new Keyframe({
  0: {
    opacity: 0,
    transform: [
      {
        translateY: WelcomeMotion.distance.hero,
      },
      {
        rotate: `${WelcomeMotion.rotation.heroEntrance}deg`,
      },
    ],
  },

  100: {
    opacity: 1,
    transform: [
      {
        translateY: 0,
      },
      {
        rotate: '0deg',
      },
    ],
    easing: Easing.out(Easing.cubic),
  },
})
  .duration(WelcomeMotion.duration.hero)
  .reduceMotion(ReduceMotion.System);

type Props = {
  children: ReactNode;
};

export default function HeroEntrance({
  children,
}: Props) {
  return (
    <Animated.View
      entering={heroEntrance}
      collapsable={false}
    >
      {children}
    </Animated.View>
  );
}
