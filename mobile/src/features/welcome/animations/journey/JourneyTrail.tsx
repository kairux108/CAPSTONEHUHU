import { useMemo } from 'react';

import Animated, {
  useAnimatedProps,
  useDerivedValue,
  type SharedValue,
} from 'react-native-reanimated';

import Svg, { Path } from 'react-native-svg';

import type {
  JourneyTrack,
} from './journeyGeometry';

import {
  clamp01,
  getPointAtProgress,
  sampleFlightTrack,
} from './journeyFlightMath';

const AnimatedPath =
  Animated.createAnimatedComponent(Path);

// Set to false for a static-trail
// performance fallback if necessary.
const ENABLE_PROGRESSIVE_TRAIL = true;

type Props = {
  track: JourneyTrack;
  progress: SharedValue<number>;
  stageWidth: number;
};

function ActiveTrail({
  track,
  progress,
}: Omit<Props, 'stageWidth'>) {
  // Calculate partial paths once per layout,
  // rather than during every scroll frame.

  const frames = useMemo(() => {
    const sampled = sampleFlightTrack(track);

    const count = Math.max(
      1,
      Math.ceil(sampled.length / 4)
    );

    const paths: string[] = [];

    const format = (
      value: number
    ) => value.toFixed(2);

    const start =
      `M ${format(track.start.x)} ` +
      `${format(track.start.y)}`;

    let prefix = start;
    let cursor = 1;

    paths.push(start);

    for (
      let frame = 1;
      frame < count;
      frame++
    ) {
      const fraction = frame / count;

      const distance =
        sampled.length * fraction;

      while (
        cursor < sampled.samples.length &&
        sampled.samples[cursor].distance <
          distance
      ) {
        const sample =
          sampled.samples[cursor];

        prefix +=
          ` L ${format(sample.x)} ` +
          `${format(sample.y)}`;

        cursor++;
      }

      const point = getPointAtProgress(
        sampled,
        fraction
      );

      paths.push(
        prefix +
        ` L ${format(point.x)} ` +
        `${format(point.y)}`
      );
    }

    // Use the exact original Bezier path
    // for the completed trail.

    paths.push(track.d);

    return paths;
  }, [track]);

  const index = track.index;

  const frameCount = frames.length - 1;

  // Update only when progress reaches
  // the next precomputed trail frame.

  const frameIndex = useDerivedValue(() => {
    const value = clamp01(
      progress.get() - index
    );

    return Math.floor(
      value * frameCount
    );
  });

  const animatedProps = useAnimatedProps(() => {
    const frame = frameIndex.get();

    return {
      d: frames[frame],
      opacity: frame > 0 ? 0.95 : 0,
    };
  });

  return (
    <AnimatedPath
      d={frames[0]}
      fill="none"
      stroke="#08776A"
      strokeWidth={2.3}
      strokeDasharray={[4, 6]}
      strokeLinecap="round"
      strokeLinejoin="round"
      animatedProps={animatedProps}
    />
  );
}

export default function JourneyTrail({
  track,
  progress,
  stageWidth,
}: Props) {
  // Render only the individual gap,
  // not the entire journey surface.

  const top = track.start.y - 2;
  const height = track.gap;

  return (
    <Svg
      width={stageWidth}
      height={height}
      viewBox={
        `0 ${top} ${stageWidth} ${height}`
      }
      style={{
        position: 'absolute',
        top,
        left: 0,
      }}
    >
      <Path
        d={track.d}
        fill="none"
        stroke="#459F8B"
        strokeWidth={1.5}
        strokeDasharray={[3, 6]}
        strokeLinecap="round"
        opacity={0.5}
      />

      {ENABLE_PROGRESSIVE_TRAIL && (
        <ActiveTrail
          track={track}
          progress={progress}
        />
      )}
    </Svg>
  );
}
