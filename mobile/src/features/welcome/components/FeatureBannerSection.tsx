import { LinearGradient } from 'expo-linear-gradient';

import {
  StyleSheet,
  Text,
  View,
} from 'react-native';

import { useResponsiveLayout } from '../hooks/useResponsiveLayout';

import DashboardPhoneMockup from './DashboardPhoneMockup';
import WelcomeSection from './WelcomeSection';
import ScrollReveal from '../animations/ScrollReveal';
import type { ScrollRevealMetrics } from '../hooks/useWelcomeScrollMotion';

type Props = {
  motion: ScrollRevealMetrics;
};

export default function FeatureBannerSection({
  motion,
}: Props) {
  const {
    contentWidth,
    isLargeText,
  } = useResponsiveLayout();

  const stacked =
    contentWidth < 300 || isLargeText;

  const phoneWidth = stacked
    ? Math.min(170, contentWidth * 0.65)
    : Math.min(170, contentWidth * 0.43);

  return (
    <LinearGradient
      colors={['#E1F2EB', '#EAF7F2', '#DCEFE7']}
    >
      <WelcomeSection style={styles.section}>
        <View style={styles.sectionHeader}>
          <View style={styles.eyebrowRow}>
            <View style={styles.eyebrowLine} />

            <Text style={styles.eyebrow}>
              BUILT AROUND YOUR NEEDS
            </Text>
          </View>

          <Text style={styles.sectionLabel}>
            PATIENT SERVICES
          </Text>
        </View>

        <ScrollReveal metrics={motion}>
        <LinearGradient
          colors={['#B6DFD1', '#EAF8F1', '#C2E6D9']}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 1 }}
          style={[
            styles.banner,
            stacked && styles.stacked,
          ]}
        >
          <View style={styles.copy}>
            <Text
              accessibilityRole="header"
              style={styles.heading}
            >
              Care at your fingertips.
            </Text>

            <Text style={styles.description}>
              Manage your clinic visits and care
              in one place.
            </Text>
          </View>

          <View
            style={[
              styles.phoneArea,
              {
                width: stacked ? '100%' : '49%',
                height: stacked ? 235 : 248,
              },
            ]}
            accessible
            accessibilityRole="image"
            accessibilityLabel="Illustrative CURA dashboard with appointments, records, symptoms and medications"
          >
            <View style={styles.phonePosition}>
              <DashboardPhoneMockup width={phoneWidth} />
            </View>
          </View>
        </LinearGradient>
        </ScrollReveal>
      </WelcomeSection>
    </LinearGradient>
  );
}

const styles = StyleSheet.create({
  section: {
    paddingTop: 34,
    paddingBottom: 24,
  },

  sectionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    flexWrap: 'wrap',
    gap: 10,
    marginBottom: 19,
  },

  eyebrowRow: {
    flexDirection: 'row',
    alignItems: 'center',
    flexShrink: 1,
    gap: 6,
  },

  eyebrowLine: {
    width: 15,
    height: 1,
    backgroundColor: '#108C7F',
  },

  eyebrow: {
    flexShrink: 1,
    fontSize: 10,
    fontWeight: '700',
    letterSpacing: 1,
    color: '#126C60',
  },

  sectionLabel: {
    fontSize: 9,
    fontWeight: '600',
    letterSpacing: 1,
    color: '#4C766C',
  },

  banner: {
    flexDirection: 'row',
    alignItems: 'center',
    borderRadius: 25,
    borderWidth: 1,
    borderColor: '#C1DED4',
    overflow: 'hidden',
  },

  stacked: {
    flexDirection: 'column',
    alignItems: 'stretch',
  },

  copy: {
    flexGrow: 1,
    flexShrink: 1,
    paddingHorizontal: 18,
    paddingVertical: 25,
    gap: 12,
  },

  heading: {
    fontSize: 22,
    lineHeight: 26,
    fontWeight: '700',
    letterSpacing: -0.7,
    color: '#142D29',
  },

  description: {
    fontSize: 12,
    lineHeight: 19,
    color: '#305C52',
  },

  phoneArea: {
    alignSelf: 'flex-end',
    alignItems: 'center',
    justifyContent: 'flex-start',
  },

  phonePosition: {
    marginTop: 32,
    transform: [{ rotate: '-15deg' }],
  },
});
