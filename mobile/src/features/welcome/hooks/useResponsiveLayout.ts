import { useWindowDimensions } from 'react-native';

import { WelcomeTheme } from '../constants/welcomeTheme';

export function useResponsiveLayout() {
  const { width, height, fontScale } = useWindowDimensions();

  const isCompact = width < 360;
  const isLarge = width >= 430;
  const isLargeText = fontScale > 1.15;

  const horizontalPadding = isCompact
    ? WelcomeTheme.spacing.lg
    : isLarge
      ? WelcomeTheme.spacing.xxl
      : WelcomeTheme.spacing.xl;

  const sectionSpacing = isCompact
    ? WelcomeTheme.spacing.xxl
    : WelcomeTheme.spacing.xxxl;

  const maxContentWidth = 560;

  const contentWidth = Math.max(
    0,
    Math.min(width, maxContentWidth) - horizontalPadding * 2
  );

  const canUseSideBySide =
    contentWidth >= 350 && !isLargeText;

  return {
    width,
    height,
    fontScale,
    isCompact,
    isLarge,
    isLargeText,
    horizontalPadding,
    sectionSpacing,
    maxContentWidth,
    contentWidth,
    canUseSideBySide,
  };
}
