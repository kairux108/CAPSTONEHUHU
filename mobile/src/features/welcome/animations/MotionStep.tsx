import type { ReactNode } from 'react';
import type { StyleProp, ViewStyle } from 'react-native';

import Animated, {
  useAnimatedStyle,
  type SharedValue,
} from 'react-native-reanimated';

type Props = {
  children: ReactNode;
  progress: SharedValue<number>;
  index: number;
  style?: StyleProp<ViewStyle>;
};

export default function MotionStep({
  children,
  progress,
  index,
  style,
}: Props) {
  const animatedStyle = useAnimatedStyle(() => {
    const start = 0.25 + index * 0.13;

    const value = Math.max(
      0,
      Math.min(
        1,
        (progress.get() - start) / 0.28
      )
    );

    return {
      opacity: value,
      transform: [
        {
          translateY: (1 - value) * 6,
        },
      ],
    };
  });

  return (
    <Animated.View
      style={[style, animatedStyle]}
    >
      {children}
    </Animated.View>
  );
}
