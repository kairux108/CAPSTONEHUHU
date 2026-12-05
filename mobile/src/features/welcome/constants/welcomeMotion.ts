export const WelcomeMotion = {
  button: {
    pressedScale: 0.97,
    pressDuration: 100,
    releaseDuration: 180,
    arrowDistance: 4,
  },
  duration: {
    fast: 180,
    standard: 350,
    reveal: 550,
    hero: 850,
  },

  distance: {
    small: 8,
    standard: 16,
    hero: 24,
  },

  rotation: {
    heroEntrance: 8,
  },

  stagger: {
    standard: 80,
  },
} as const;
