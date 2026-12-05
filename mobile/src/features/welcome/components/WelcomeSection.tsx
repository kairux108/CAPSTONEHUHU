import type { ReactNode } from 'react';

import {
  StyleSheet,
  View,
  type StyleProp,
  type ViewStyle,
} from 'react-native';

import { useResponsiveLayout } from '../hooks/useResponsiveLayout';

type Props = {
  children: ReactNode;
  style?: StyleProp<ViewStyle>;
};

export default function WelcomeSection({
  children,
  style,
}: Props) {
  const {
    horizontalPadding,
    sectionSpacing,
    maxContentWidth,
  } = useResponsiveLayout();

  return (
    <View
      style={[
        styles.container,
        {
          maxWidth: maxContentWidth,
          paddingHorizontal: horizontalPadding,
          paddingVertical: sectionSpacing,
        },
        style,
      ]}
    >
      {children}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    width: '100%',
    alignSelf: 'center',
  },
});
