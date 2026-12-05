import {
  useCallback,
  useEffect,
  useMemo,
  useState,
} from 'react';

import type {
  LayoutRectangle,
} from 'react-native';

import {
  CARE_JOURNEY,
  type CareJourneyId,
} from '../constants/careJourneyData';

import type {
  JourneyCardLayout,
  JourneyLayout,
} from '../types/journey';

function sameLayout(
  previous: LayoutRectangle | null | undefined,
  next: LayoutRectangle
) {
  return (
    previous !== null &&
    previous !== undefined &&
    previous.x === next.x &&
    previous.y === next.y &&
    previous.width === next.width &&
    previous.height === next.height
  );
}

function validLayout(layout: LayoutRectangle) {
  return (
    Number.isFinite(layout.x) &&
    Number.isFinite(layout.y) &&
    Number.isFinite(layout.width) &&
    Number.isFinite(layout.height) &&
    layout.width > 0 &&
    layout.height > 0
  );
}

export function useJourneyLayout() {
  const [stage, setStage] =
    useState<LayoutRectangle | null>(null);

  const [cardLayouts, setCardLayouts] =
    useState<
      Partial<Record<CareJourneyId, LayoutRectangle>>
    >({});

  const recordStageLayout = useCallback(
    (layout: LayoutRectangle) => {
      setStage((previous) =>
        sameLayout(previous, layout)
          ? previous
          : { ...layout }
      );
    },
    []
  );

  const recordCardLayout = useCallback(
    (
      id: CareJourneyId,
      layout: LayoutRectangle
    ) => {
      setCardLayouts((previous) => {
        if (sameLayout(previous[id], layout)) {
          return previous;
        }

        return {
          ...previous,
          [id]: { ...layout },
        };
      });
    },
    []
  );

  const geometry = useMemo<JourneyLayout | null>(() => {
    if (!stage || !validLayout(stage)) {
      return null;
    }

    const cards: JourneyCardLayout[] = [];

    for (const item of CARE_JOURNEY) {
      const layout = cardLayouts[item.id];

      if (!layout || !validLayout(layout)) {
        return null;
      }

      // Ensure each card remains inside
      // the measured journey container.
      const tolerance = 1;

      if (
        layout.x < -tolerance ||
        layout.y < -tolerance ||
        layout.x + layout.width >
          stage.width + tolerance ||
        layout.y + layout.height >
          stage.height + tolerance
      ) {
        return null;
      }

      cards.push({
        id: item.id,
        ...layout,
      });
    }

    // Ensure cards are correctly ordered
    // without vertical overlap.

    for (let index = 1; index < cards.length; index++) {
      const previous = cards[index - 1];
      const current = cards[index];

      if (
        current.y <
        previous.y + previous.height - 1
      ) {
        return null;
      }
    }

    return {
      stage,
      cards,
    };
  }, [stage, cardLayouts]);

  // Development-only measurement report.

  useEffect(() => {
    if (__DEV__ && geometry) {
      console.info(
        '[CURA Journey] Layout ready:',
        JSON.stringify({
          stage: geometry.stage,
          cards: geometry.cards.map(
            (card, index) => ({
              ...card,
              bottom: card.y + card.height,
              gapAfter:
                index < geometry.cards.length - 1
                  ? geometry.cards[index + 1].y -
                    (card.y + card.height)
                  : null,
            })
          ),
        })
      );
    }
  }, [geometry]);

  return {
    geometry,
    recordStageLayout,
    recordCardLayout,
  };
}
