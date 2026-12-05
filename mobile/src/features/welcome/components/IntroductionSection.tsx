import WelcomeMotionButton, {
  WelcomeMotionArrow,
} from '../animations/WelcomeMotionButton';

import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';

import {
  Image,
  Pressable,
  StyleSheet,
  Text,
  View,
} from 'react-native';

import { WelcomeAssets } from '../constants/welcomeAssets';
import { WelcomeTheme } from '../constants/welcomeTheme';
import { useResponsiveLayout } from '../hooks/useResponsiveLayout';

import WelcomeSection from './WelcomeSection';
import ScrollReveal from '../animations/ScrollReveal';
import type { ScrollRevealMetrics } from '../hooks/useWelcomeScrollMotion';

const LABELS = [
  'Patient-centered',
  'AI-assisted care',
  'Connected care',
  'Easy appointments',
] as const;

const INFORMATION = [
  {
    label: 'Designed for',
    value: 'Patients',
  },
  {
    label: 'Connected with',
    value: 'Healthcare teams',
  },
  {
    label: 'Our focus',
    value: 'Better access',
  },
] as const;

type Props = {
  motion: ScrollRevealMetrics;
  onGetStarted: () => void;
  onExplore: () => void;
};

export default function IntroductionSection({
  onGetStarted,
  onExplore,
  motion,
}: Props) {
  const {
    isCompact,
    isLargeText,
    contentWidth,
  } = useResponsiveLayout();

  const titleSize = isCompact
    ? 34
    : Math.min(43, Math.max(36, contentWidth * 0.11));

  const tileHeight = Math.min(
    190,
    Math.max(130, (contentWidth - 14) / 2)
  );

  return (
    <LinearGradient
      colors={['#EAF7F2', '#E1F2EB']}
    >
      <WelcomeSection style={styles.section}>
        <View style={styles.eyebrowRow}>
          <View style={styles.eyebrowLine} />

          <Text style={styles.eyebrow}>
            INTRODUCING CURA
          </Text>
        </View>

        <Text
          accessibilityRole="header"
          style={[
            styles.heading,
            {
              fontSize: titleSize,
              lineHeight: titleSize * 1.12,
            },
          ]}
        >
          {'Your health.\nYour care.\n'}
          <Text style={styles.highlight}>
            All connected.
          </Text>
        </Text>

        <Text style={styles.description}>
          Manage your clinic visits, health records
          and medication schedules in one place.
          CURA connects you with your healthcare
          team, every step of the way.
        </Text>

        <View style={styles.actions}>
          <WelcomeMotionButton
          reduceMotion={motion.reduceMotion}
            accessibilityRole="button"
            onPress={onGetStarted}
            style={({ pressed }) => [
              styles.primary,
              pressed && styles.pressed,
            ]}
          >
            <LinearGradient
              colors={['#08564E', '#087A6C']}
              start={{ x: 0, y: 0 }}
              end={{ x: 1, y: 1 }}
              style={styles.primaryContent}
            >
              <Text style={styles.primaryText}>
                Get started
              </Text>

              <WelcomeMotionArrow>
<Ionicons
                name="arrow-forward-outline"
                size={20}
                color="#FFFFFF"
              />
</WelcomeMotionArrow>
            </LinearGradient>
          </WelcomeMotionButton>

          <Pressable
            accessibilityRole="button"
            onPress={onExplore}
            style={({ pressed }) => [
              styles.explore,
              pressed && styles.pressed,
            ]}
          >
            <Text style={styles.exploreText}>
              Explore CURA
            </Text>

            <Ionicons
              name="arrow-down-outline"
              size={17}
              color="#07665D"
            />
          </Pressable>
        </View>

        <View style={styles.labels}>
          {LABELS.map((label) => (
            <View
              key={label}
              style={[
                styles.chip,
                {
                  width: isLargeText
                    ? '100%'
                    : '48%',
                },
              ]}
            >
              <Text style={styles.chipText}>
                {label}
              </Text>
            </View>
          ))}
        </View>

        <View
          style={[
            styles.information,
            isLargeText && styles.verticalInformation,
          ]}
        >
          {INFORMATION.map((item) => (
            <View
              key={item.label}
              style={[
                styles.informationItem,
                isLargeText && styles.fullWidth,
              ]}
            >
              <Text style={styles.informationLabel}>
                {item.label}
              </Text>

              <Text style={styles.informationValue}>
                {item.value}
              </Text>
            </View>
          ))}
        </View>

        <ScrollReveal metrics={motion}>
        <View
          style={[
            styles.tiles,
            isLargeText && styles.verticalTiles,
          ]}
        >
          <LinearGradient
            colors={['#F1FBF6', '#C8E6DB']}
            style={[
              styles.tile,
              { height: tileHeight },
              isLargeText && styles.fullWidth,
            ]}
          >
            <Image
              source={WelcomeAssets.logo.full}
              resizeMode="contain"
              accessibilityLabel="CURA logo"
              accessible
              style={styles.logoImage}
            />
          </LinearGradient>

          <LinearGradient
            colors={['#0D665E', '#B7DCD4']}
            style={[
              styles.tile,
              { height: tileHeight },
              isLargeText && styles.fullWidth,
            ]}
          >
            <Image
              source={WelcomeAssets.illustrations.clinician}
              resizeMode="contain"
              accessibilityLabel="Illustrated healthcare professional"
              accessible
              style={styles.clinicianImage}
            />

            <View style={styles.caption}>
              <Text style={styles.captionText}>
                Care comes first.
              </Text>
            </View>
          </LinearGradient>
        </View>
        </ScrollReveal>
      </WelcomeSection>
    </LinearGradient>
  );
}

const styles = StyleSheet.create({
  section: {
    paddingTop: 12,
    paddingBottom: 42,
  },

  eyebrowRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 7,
    marginBottom: 13,
  },

  eyebrowLine: {
    width: 19,
    height: 1,
    backgroundColor: '#108C7F',
  },

  eyebrow: {
    flexShrink: 1,
    fontSize: 10,
    fontWeight: '700',
    letterSpacing: 1.75,
    color: '#126C60',
  },

  heading: {
    fontWeight: '700',
    letterSpacing: -1.9,
    color: '#142D29',
  },

  highlight: {
    color: WelcomeTheme.colors.medicalTeal,
  },

  description: {
    marginTop: 16,
    fontSize: 15,
    lineHeight: 25,
    color: '#52665F',
  },

  actions: {
    marginTop: 25,
    gap: 8,
  },

  primary: {
    borderRadius: 17,
    backgroundColor: '#08564E',
    shadowColor: '#07594E',
    shadowOpacity: 0.15,
    shadowRadius: 12,
    shadowOffset: {
      width: 0,
      height: 5,
    },
    elevation: 3,
  },

  primaryContent: {
    minHeight: 56,
    borderRadius: 17,
    padding: 16,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 9,
  },

  primaryText: {
    fontSize: 15,
    fontWeight: '700',
    color: '#FFFFFF',
    flexShrink: 1,
    textAlign: 'center',
  },

  pressed: {
    opacity: 0.8,
  },

  explore: {
    minHeight: 44,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 7,
  },

  exploreText: {
    fontSize: 14,
    fontWeight: '600',
    color: '#07665D',
    flexShrink: 1,
  },

  labels: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
    rowGap: 8,
    marginTop: 20,
  },

  chip: {
    minHeight: 36,
    paddingHorizontal: 8,
    paddingVertical: 8,
    justifyContent: 'center',
    borderRadius: WelcomeTheme.radius.round,
    borderWidth: 1,
    borderColor: '#C2DED4',
    backgroundColor: 'rgba(245, 252, 248, 0.65)',
  },

  chipText: {
    fontSize: 11,
    lineHeight: 16,
    fontWeight: '600',
    textAlign: 'center',
    color: '#315C55',
  },

  information: {
    flexDirection: 'row',
    gap: 10,
    marginTop: 23,
    paddingBottom: 21,
    borderBottomWidth: 1,
    borderBottomColor: '#BAD8CF',
  },

  verticalInformation: {
    flexDirection: 'column',
  },

  informationItem: {
    flex: 1,
    minWidth: 0,
    gap: 5,
  },

  informationLabel: {
    fontSize: 11,
    color: '#4F756B',
  },

  informationValue: {
    fontSize: 13,
    fontWeight: '600',
    color: '#142D29',
  },

  tiles: {
    flexDirection: 'row',
    gap: 14,
    marginTop: 18,
  },

  verticalTiles: {
    flexDirection: 'column',
  },

  tile: {
    flex: 1,
    borderRadius: 21,
    borderWidth: 1,
    borderColor: '#C1DED4',
    overflow: 'hidden',
    alignItems: 'center',
    justifyContent: 'center',
  },

  fullWidth: {
    width: '100%',
    flex: 0,
  },

  logoImage: {
    width: '84%',
    height: '86%',
  },

  clinicianImage: {
    width: '100%',
    height: '100%',
  },

  caption: {
    position: 'absolute',
    left: 8,
    bottom: 8,
    maxWidth: '90%',
    paddingHorizontal: 8,
    paddingVertical: 5,
    borderRadius: 8,
    backgroundColor: '#154C46',
  },

  captionText: {
    color: '#FFFFFF',
    fontSize: 10,
    fontWeight: '600',
  },
});
