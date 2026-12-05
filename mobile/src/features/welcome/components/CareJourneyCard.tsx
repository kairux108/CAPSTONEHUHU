import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';

import {
  StyleSheet,
  Text,
  View,
  type StyleProp,
  type ViewStyle,
} from 'react-native';

import type {
  CareJourneyItem,
} from '../constants/careJourneyData';

import { WelcomeTheme } from '../constants/welcomeTheme';
import { useResponsiveLayout } from '../hooks/useResponsiveLayout';

import CareJourneyPreview from './CareJourneyPreview';

type Props = {
  item: CareJourneyItem;
  style?: StyleProp<ViewStyle>;
};

export default function CareJourneyCard({
  item,
  style,
}: Props) {
  const { isCompact } = useResponsiveLayout();

  const colors =
    item.alignment === 'left'
      ? (['#FCFFFD', '#EDF8F2'] as const)
      : (['#F9FDFB', '#E6F4ED'] as const);

  return (
    <LinearGradient
      colors={colors}
      start={{ x: 0, y: 0 }}
      end={{ x: 1, y: 1 }}
      style={[
        styles.card,
        {
          padding: isCompact ? 16 : 21,
        },
        style,
      ]}
    >
      <View style={styles.topRow}>
        <LinearGradient
          colors={['#DDF3E9', '#C4E6D9']}
          style={styles.iconBox}
        >
          <Ionicons
            name={item.icon}
            size={23}
            color={WelcomeTheme.colors.medicalTeal}
          />
        </LinearGradient>

        <View style={styles.tag}>
          <Text style={styles.tagText}>
            {item.tag}
          </Text>
        </View>
      </View>

      <Text
        accessibilityRole="header"
        style={[
          styles.heading,
          {
            fontSize: isCompact ? 18 : 21,
            lineHeight: isCompact ? 23 : 26,
          },
        ]}
      >
        {item.title}
      </Text>

      <Text
        style={[
          styles.description,
          {
            fontSize: isCompact ? 13 : 14,
          },
        ]}
      >
        {item.description}
      </Text>

      <CareJourneyPreview item={item} />

      <View style={styles.benefit}>
        <Ionicons
          name="checkmark-circle-outline"
          size={17}
          color="#108C7F"
        />

        <Text style={styles.benefitText}>
          {item.benefit}
        </Text>
      </View>
    </LinearGradient>
  );
}

const styles = StyleSheet.create({
  card: {
    borderRadius: 26,
    borderWidth: 1,
    borderColor: '#C5E1D6',
    gap: 13,

    shadowColor: '#063E39',
    shadowOpacity: 0.09,
    shadowRadius: 14,
    shadowOffset: {
      width: 0,
      height: 5,
    },
    elevation: 3,
  },

  topRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    flexWrap: 'wrap',
    gap: 10,
  },

  iconBox: {
    width: 46,
    height: 46,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: '#C1E1D5',
    alignItems: 'center',
    justifyContent: 'center',
  },

  tag: {
    flexShrink: 1,
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 999,
    borderWidth: 1,
    borderColor: '#CBE4DA',
    backgroundColor: '#EEF8F2',
  },

  tagText: {
    fontSize: 10,
    fontWeight: '600',
    textAlign: 'center',
    color: '#35675B',
  },

  heading: {
    fontWeight: '700',
    letterSpacing: -0.65,
    color: WelcomeTheme.colors.deepForestTeal,
  },

  description: {
    lineHeight: 22,
    color: '#3E625A',
  },

  benefit: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 7,
  },

  benefitText: {
    flex: 1,
    fontSize: 11,
    lineHeight: 17,
    fontWeight: '500',
    color: '#35675B',
  },
});
