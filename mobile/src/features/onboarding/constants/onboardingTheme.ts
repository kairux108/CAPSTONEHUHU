import {
  WelcomeTheme,
} from '../../welcome/constants/welcomeTheme';

export const OnboardingTheme = {
  ...WelcomeTheme,

  colors: {
    ...WelcomeTheme.colors,

    backgroundTop: '#D9EFE7',
    backgroundMiddle: '#ECF8F2',
    backgroundBottom: '#F7FCF8',

    heading: '#123C34',
    description: '#476B61',

    accent: '#0B6E62',
    control: '#075C51',
    controlBorder: '#A9D3C6',

    buttonStart: '#07564E',
    buttonEnd: '#0C8B79',

    inactiveDot: '#B4D5CA',
    footerText: '#58796E',
    illustrationBorder: '#9FCEBD55',
  },

  layout: {
    maxWidth: 540,

    illustrationMaxWidth: 410,

    illustrationCompactWidth: 310,

    illustrationAspectRatio: 360 / 330,

    illustrationRadius: 28,

    buttonHeight: 54,
    buttonRadius: 18,

    minimumTouchSize: 44,
  },
} as const;
