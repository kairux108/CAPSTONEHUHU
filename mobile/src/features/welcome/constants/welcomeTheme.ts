import { Theme } from '../../../constants/theme';

export const WelcomeTheme = {
  ...Theme,

  colors: {
    ...Theme.colors,

    deepForestTeal: '#063E39',
    medicalTeal: '#07665D',
    jadeTeal: '#108C7F',
    softJade: '#B6DFD1',
    cloudMint: '#EAF7F2',
    brandTeal: Theme.colors.primary,
  },
} as const;
