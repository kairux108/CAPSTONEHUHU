import {
  createContext,
  useContext,
  useState,
  type ReactNode,
} from 'react';

import {
  Pressable,
  type PressableProps,
  type GestureResponderEvent,
} from 'react-native';

import Animated, {
  Easing,
  ReduceMotion,
  useAnimatedStyle,
  useSharedValue,
  withTiming,
  type SharedValue,
} from 'react-native-reanimated';

import { WelcomeMotion } from '../constants/welcomeMotion';

const AnimatedPressable =
  Animated.createAnimatedComponent(Pressable);

type MotionContextValue = {
  progress: SharedValue<number>;
  reduceMotion: SharedValue<boolean | null>;
};

const MotionContext =
  createContext<MotionContextValue | null>(null);

type Props = Omit<PressableProps, 'children'> & {
  children: ReactNode;
  reduceMotion: SharedValue<boolean | null>;
};

export default function WelcomeMotionButton({
  children,
  reduceMotion,
  style,
  onPressIn,
  onPressOut,
  ...props
}: Props) {
  const [pressed, setPressed] = useState(false);
  const progress = useSharedValue(0);

  const buttonMotion = useAnimatedStyle(() => {
    const value = reduceMotion.get() === false
      ? progress.get()
      : 0;

    return {
      transform: [
        {
          scale:
            1 -
            value *
              (1 - WelcomeMotion.button.pressedScale),
        },
      ],
    };
  });

  const handlePressIn = (
    event: GestureResponderEvent
  ) => {
    setPressed(true);

    progress.set(
      withTiming(1, {
        duration: WelcomeMotion.button.pressDuration,
        easing: Easing.out(Easing.cubic),
        reduceMotion: ReduceMotion.System,
      })
    );

    onPressIn?.(event);
  };

  const handlePressOut = (
    event: GestureResponderEvent
  ) => {
    setPressed(false);

    progress.set(
      withTiming(0, {
        duration: WelcomeMotion.button.releaseDuration,
        easing: Easing.out(Easing.cubic),
        reduceMotion: ReduceMotion.System,
      })
    );

    onPressOut?.(event);
  };

  const pressableState = {
    pressed,
    hovered: false,
  };

  const originalStyle =
    typeof style === 'function'
      ? style(pressableState)
      : style;

  return (
    <MotionContext.Provider
      value={{ progress, reduceMotion }}
    >
      <AnimatedPressable
        {...props}
        onPressIn={handlePressIn}
        onPressOut={handlePressOut}
        style={[
          originalStyle,
          buttonMotion,
        ]}
      >
        {children}
      </AnimatedPressable>
    </MotionContext.Provider>
  );
}

export function WelcomeMotionArrow({
  children,
}: {
  children: ReactNode;
}) {
  const motion = useContext(MotionContext);

  const progress = motion?.progress;
  const reduceMotion = motion?.reduceMotion;

  const arrowMotion = useAnimatedStyle(() => {
    const value =
      reduceMotion?.get() === false
        ? progress?.get() ?? 0
        : 0;

    return {
      transform: [
        {
          translateX:
            value *
            WelcomeMotion.button.arrowDistance,
        },
      ],
    };
  });

  return (
    <Animated.View
      pointerEvents="none"
      accessible={false}
      importantForAccessibility="no-hide-descendants"
      style={arrowMotion}
    >
      {children}
    </Animated.View>
  );
}
