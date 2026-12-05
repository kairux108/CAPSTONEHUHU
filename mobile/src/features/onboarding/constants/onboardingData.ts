import {
  WelcomeAssets,
} from '../../welcome/constants/welcomeAssets';

import type {
  OnboardingSlide,
} from '../types/onboarding';

export const ONBOARDING_SLIDES = [
  {
    id: 'welcome',

    eyebrow: 'Care, made simpler',

    title: 'Welcome to CURA',

    description:
      'Your healthcare companion for clinic visits, personal health records, and everyday care.',

    illustration:
      WelcomeAssets.onboarding.welcome,
  },

  {
    id: 'appointments',

    eyebrow: 'Plan your visit',

    title: 'Book & manage appointments',

    description:
      'Schedule clinic visits and follow your queue updates so you know what comes next.',

    illustration:
      WelcomeAssets.onboarding.appointments,
  },

  {
    id: 'medications',

    eyebrow: 'Stay on track',

    title: 'Track your medications',

    description:
      'View your prescriptions and keep track of your medication schedule, all in one place.',

    illustration:
      WelcomeAssets.onboarding.medications,
  },
] as const satisfies readonly OnboardingSlide[];
