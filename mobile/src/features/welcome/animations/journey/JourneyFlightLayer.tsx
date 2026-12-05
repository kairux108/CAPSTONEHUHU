import { useMemo } from 'react';

import {
  StyleSheet,
  View,
} from 'react-native';

import Animated from 'react-native-reanimated';

import Svg from 'react-native-svg';

import type {
  JourneyLayout,
} from '../../types/journey';

import type {
  ScrollRevealMetrics,
} from '../../hooks/useWelcomeScrollMotion';

import {
  buildJourneyTracks,
} from './journeyGeometry';

import {
  useJourneyMotion,
} from './useJourneyMotion';

import PaperPlane from './PaperPlane';
import JourneyTrail from './JourneyTrail';

type Props = {
  layout: JourneyLayout;
  motion: ScrollRevealMetrics;
};

export default function JourneyFlightLayer({
  layout,
  motion,
}: Props) {
  const tracks = useMemo(
    () => buildJourneyTracks(layout),
    [layout]
  );

  const {
    progress,
    planeStyle,
  } = useJourneyMotion(
    layout,
    tracks,
    motion
  );

  if (tracks.length !== 3) {
    return null;
  }

  const { width } = layout.stage;

  return (
    <View
      pointerEvents="none"
      accessible={false}
      accessibilityElementsHidden
      importantForAccessibility="no-hide-descendants"
      style={styles.overlay}
    >
      {tracks.map((track) => (
        <JourneyTrail
          key={track.index}
          track={track}
          progress={progress}
          stageWidth={width}
        />
      ))}

      <Animated.View
        pointerEvents="none"
        style={[
          styles.plane,
          planeStyle,
        ]}
      >
        <Svg
          width={38}
          height={26}
          viewBox="-19 -13 38 26"
        >
          <PaperPlane />
        </Svg>
      </Animated.View>
    </View>
  );
}

const styles = StyleSheet.create({
  overlay: {
    position: 'absolute',
    top: 0,
    right: 0,
    bottom: 0,
    left: 0,
    zIndex: 3,
  },

  plane: {
    position: 'absolute',
    top: 0,
    left: 0,
    width: 38,
    height: 26,
  },
});
