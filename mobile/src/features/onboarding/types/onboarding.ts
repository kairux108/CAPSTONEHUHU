import type {
  ImageSource,
} from 'expo-image';

export type OnboardingSlideId =
  | 'welcome'
  | 'appointments'
  | 'medications';

export type OnboardingSlide = {
  id: OnboardingSlideId;
  eyebrow: string;
  title: string;
  description: string;
  illustration: ImageSource | number;
};
