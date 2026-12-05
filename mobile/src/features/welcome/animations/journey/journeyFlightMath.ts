import type {
  JourneyCubic,
  JourneyTrack,
  JourneyPoint,
} from './journeyGeometry';

export type FlightSample = JourneyPoint & {
  distance: number;
};

export type SampledFlightTrack = {
  index: number;
  gap: number;
  length: number;
  samples: FlightSample[];
};

export function cubicPoint(
  curve: JourneyCubic,
  t: number
): JourneyPoint {
  const u = 1 - t;

  const a = u * u * u;
  const b = 3 * u * u * t;
  const c = 3 * u * t * t;
  const d = t * t * t;

  return {
    x:
      a * curve.start.x +
      b * curve.control1.x +
      c * curve.control2.x +
      d * curve.end.x,

    y:
      a * curve.start.y +
      b * curve.control1.y +
      c * curve.control2.y +
      d * curve.end.y,
  };
}

// Precompute approximate arc lengths only
// when the measured layout changes.

export function sampleFlightTrack(
  track: JourneyTrack
): SampledFlightTrack {
  const samples: FlightSample[] = [
    {
      ...track.start,
      distance: 0,
    },
  ];

  let length = 0;
  let previous = track.start;

  for (const segment of track.segments) {
    for (let step = 1; step <= 48; step++) {
      const current = cubicPoint(
        segment,
        step / 48
      );

      length += Math.hypot(
        current.x - previous.x,
        current.y - previous.y
      );

      samples.push({
        ...current,
        distance: length,
      });

      previous = current;
    }
  }

  return {
    index: track.index,
    gap: track.gap,
    length,
    samples,
  };
}

export function clamp01(value: number) {
  'worklet';

  return Math.max(0, Math.min(1, value));
}

// Scroll anchors follow the original V23
// viewport positioning strategy.

export function getJourneyProgress(
  cardTops: number[],
  stageTop: number,
  viewportHeight: number,
  scrollY: number
) {
  'worklet';

  if (
    cardTops.length !== 4 ||
    viewportHeight <= 0 ||
    stageTop < 0
  ) {
    return 0;
  }

  const first =
    stageTop +
    cardTops[0] -
    viewportHeight * 0.68;

  if (scrollY <= first) {
    return 0;
  }

  for (let index = 0; index < 3; index++) {
    const start =
      stageTop +
      cardTops[index] -
      viewportHeight * 0.68;

    const end =
      stageTop +
      cardTops[index + 1] -
      viewportHeight * 0.68;

    if (scrollY < end) {
      return index + clamp01(
        (scrollY - start) /
        Math.max(1, end - start)
      );
    }
  }

  return 3;
}

// Binary search the sampled path instead
// of recalculating curves every scroll frame.

export function getPointAtProgress(
  track: SampledFlightTrack,
  progress: number
) {
  'worklet';

  const target =
    track.length * clamp01(progress);

  const samples = track.samples;

  let low = 0;
  let high = samples.length - 1;

  while (high - low > 1) {
    const mid = Math.floor(
      (low + high) / 2
    );

    if (samples[mid].distance < target) {
      low = mid;
    } else {
      high = mid;
    }
  }

  const a = samples[low];
  const b = samples[high];

  const ratio = clamp01(
    (target - a.distance) /
    Math.max(
      0.000001,
      b.distance - a.distance
    )
  );

  return {
    x: a.x + (b.x - a.x) * ratio,
    y: a.y + (b.y - a.y) * ratio,
  };
}
