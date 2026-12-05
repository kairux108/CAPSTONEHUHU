import type {
  LayoutRectangle,
} from 'react-native';

import type {
  CareJourneyId,
} from '../constants/careJourneyData';

export type JourneyCardLayout =
  LayoutRectangle & {
    id: CareJourneyId;
  };

export type JourneyLayout = {
  stage: LayoutRectangle;
  cards: JourneyCardLayout[];
};
