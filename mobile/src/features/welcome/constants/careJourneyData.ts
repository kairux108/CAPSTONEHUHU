import type { ComponentProps } from 'react';
import type { Ionicons } from '@expo/vector-icons';

type JourneyIcon = ComponentProps<typeof Ionicons>['name'];

export type CareJourneyId =
  | 'appointments'
  | 'records'
  | 'symptoms'
  | 'medications';

export type CareJourneyItem = {
  id: CareJourneyId;
  icon: JourneyIcon;
  tag: string;
  title: string;
  description: string;
  previewTitle: string;
  benefit: string;
  alignment: 'left' | 'right';
};

export const CARE_JOURNEY = [
  {
    id: 'appointments',
    icon: 'calendar-outline',
    tag: 'Visit care',
    title: 'Appointments & queue tracking',
    description:
      'Book a visit, view your schedule and stay updated on your queue in real time.',
    previewTitle: 'Your clinic visit',
    benefit:
      'Stay informed from arrival to consultation',
    alignment: 'left',
  },
  {
    id: 'records',
    icon: 'document-text-outline',
    tag: 'Records',
    title: 'Personal health records',
    description:
      'Access consultations, prescriptions and care history in one secure place.',
    previewTitle: 'Your health history',
    benefit:
      'A cleaner view of your medical information',
    alignment: 'right',
  },
  {
    id: 'symptoms',
    icon: 'heart-outline',
    tag: 'AI support',
    title: 'AI-assisted symptom intake',
    description:
      'Describe how you feel so your healthcare team can prepare before your visit begins.',
    previewTitle: 'Guided symptom intake',
    benefit:
      'Guides your input before consultation',
    alignment: 'left',
  },
  {
    id: 'medications',
    icon: 'medkit-outline',
    tag: 'Medication',
    title: 'Medication monitoring',
    description:
      'Keep track of prescribed medicines and stay on schedule with your care plan.',
    previewTitle: 'Medication schedule',
    benefit:
      'Supports consistency in treatment',
    alignment: 'right',
  },
] as const satisfies readonly CareJourneyItem[];
