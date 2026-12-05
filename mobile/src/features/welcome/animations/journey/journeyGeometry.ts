import type {
  JourneyLayout,
} from '../../types/journey';

export type JourneyPoint = {
  x: number;
  y: number;
};

export type JourneyCubic = {
  start: JourneyPoint;
  control1: JourneyPoint;
  control2: JourneyPoint;
  end: JourneyPoint;
};

export type JourneyTrack = {
  index: number;
  start: JourneyPoint;
  end: JourneyPoint;
  gap: number;
  segments: JourneyCubic[];
  d: string;
};

function point(
  x: number,
  y: number
): JourneyPoint {
  return { x, y };
}

function formatPoint(value: JourneyPoint) {
  return `${value.x} ${value.y}`;
}

function createPath(
  segments: JourneyCubic[]
) {
  const start = segments[0].start;

  return [
    `M ${formatPoint(start)}`,

    ...segments.map(
      (segment) =>
        `C ${formatPoint(segment.control1)} ` +
        `${formatPoint(segment.control2)} ` +
        `${formatPoint(segment.end)}`
    ),
  ].join(' ');
}

export function buildJourneyTracks(
  layout: JourneyLayout
): JourneyTrack[] {
  const { stage, cards } = layout;

  const tracks: JourneyTrack[] = [];

  if (cards.length !== 4 || stage.width <= 0) {
    return tracks;
  }

  for (
    let index = 0;
    index < cards.length - 1;
    index++
  ) {
    const from = cards[index];
    const to = cards[index + 1];

    const right = index % 2 === 0;
    const direction = right ? 1 : -1;

    // Keep endpoints outside card content.

    const x1 =
      from.x +
      from.width * (right ? 0.38 : 0.62);

    const y1 =
      from.y + from.height + 2;

    const x2 =
      to.x +
      to.width * (right ? 0.62 : 0.38);

    const y2 = to.y - 3;

    const dy = y2 - y1;

    if (dy <= 0) {
      return [];
    }

    const midX = (x1 + x2) / 2;
    const midY = (y1 + y2) / 2;

    const radius = Math.min(
      19,
      dy * 0.29,
      Math.abs(x2 - x1) * 0.24
    );

    // Prevent control points from extending
    // outside the measured stage.

    const boundedPoint = (
      x: number,
      y: number
    ) =>
      point(
        Math.max(0, Math.min(stage.width, x)),
        Math.max(y1, Math.min(y2, y))
      );

    const start = point(x1, y1);
    const end = point(x2, y2);

    const firstJoin = boundedPoint(
      midX + direction * radius * 0.55,
      midY
    );

    const secondJoin = boundedPoint(
      midX + direction * radius * 0.8,
      midY
    );

    const first: JourneyCubic = {
      start,

      control1: boundedPoint(
        x1,
        y1 + dy * 0.55
      ),

      control2: boundedPoint(
        midX + direction * radius * 1.7,
        midY - dy * 0.5
      ),

      end: firstJoin,
    };

    const second: JourneyCubic = {
      start: firstJoin,

      control1: boundedPoint(
        midX - direction * radius * 0.6,
        midY + dy * 0.50
      ),

      control2: boundedPoint(
        midX - direction * radius * 1.6,
        midY - dy * 0.4
      ),

      end: secondJoin,
    };

    // Convert the original SVG smooth cubic
    // command into an explicit control point.

    const reflectedControl = boundedPoint(
      2 * secondJoin.x - second.control2.x,
      2 * secondJoin.y - second.control2.y
    );

    const third: JourneyCubic = {
      start: secondJoin,

      control1: reflectedControl,

      control2: boundedPoint(
        x2,
        y2 - dy * 0.32
      ),

      end,
    };

    const segments = [
      first,
      second,
      third,
    ];

    tracks.push({
      index,
      start,
      end,

      gap:
        to.y -
        (from.y + from.height),

      segments,

      d: createPath(segments),
    });
  }

  return tracks;
}
