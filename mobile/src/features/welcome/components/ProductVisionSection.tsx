import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';

import Animated, {
  useAnimatedStyle,
  useSharedValue,
} from 'react-native-reanimated';

import ScrollReveal from '../animations/ScrollReveal';
import MotionStep from '../animations/MotionStep';

import type {
  ScrollRevealMetrics,
} from '../hooks/useWelcomeScrollMotion';

import {
  Image,
  StyleSheet,
  Text,
  View,
} from 'react-native';

import { WelcomeAssets } from '../constants/welcomeAssets';
import { WelcomeTheme } from '../constants/welcomeTheme';
import { useResponsiveLayout } from '../hooks/useResponsiveLayout';

import QueuePhoneMockup from './QueuePhoneMockup';
import WelcomeSection from './WelcomeSection';

const BENEFITS = [
  'Know when to visit',
  'Stay informed about your care',
  'Manage your health in one place',
] as const;

type Props = {
  motion: ScrollRevealMetrics;
};

export default function ProductVisionSection({
  motion,
}: Props) {
  const progress = useSharedValue(1);

  const visualMotion = useAnimatedStyle(() => {
    const value = progress.get();

    return {
      transform: [
        { translateX: (1 - value) * -16 },
        { translateY: (1 - value) * 22 },
      ],
    };
  });

  const copyMotion = useAnimatedStyle(() => {
    const value = progress.get();

    return {
      transform: [
        { translateX: (1 - value) * 16 },
      ],
    };
  });

  const glowMotion = useAnimatedStyle(() => ({
    opacity: progress.get() * 0.65,
    transform: [
      {
        scale: 0.94 + progress.get() * 0.06,
      },
    ],
  }));
  const {
    contentWidth,
    isLargeText,
    isCompact,
  } = useResponsiveLayout();

  const stacked =
    isLargeText || contentWidth < 290;

  const visualWidth = stacked
    ? Math.min(220, contentWidth)
    : Math.round(contentWidth * 0.45);

  const phoneWidth = Math.min(
    145,
    visualWidth * 0.82
  );

  const visualHeight =
    phoneWidth * (260 / 145) + 56;

  return (
    <LinearGradient
      colors={['#E5F4ED', '#EAF7F2']}
    >
      <WelcomeSection style={styles.section}>
        <ScrollReveal
          metrics={motion}
          progressValue={progress}
          direction="none"
          replay
        >
        <View
          style={[
            styles.layout,
            stacked && styles.stacked,
          ]}
        >
          <Animated.View
            accessible
            accessibilityRole="image"
            accessibilityLabel="Illustration of a hand holding a CURA phone with example queue position three and appointment progress"
            style={[
              styles.visual,
              visualMotion,
              {
                width: visualWidth,
                height: visualHeight,
              },
            ]}
          >
            <Animated.View
              style={[
                styles.glow,
                glowMotion,
                {
                  width: visualWidth,
                  height: visualWidth,
                  borderRadius: visualWidth / 2,
                },
              ]}
            />

            <Image
              source={WelcomeAssets.illustrations.hand}
              resizeMode="contain"
              style={[
                styles.hand,
                {
                  width: visualWidth,
                  height: visualHeight * 0.76,
                },
              ]}
            />

            <View style={styles.phonePosition}>
              <QueuePhoneMockup
                width={phoneWidth}
                progress={progress}
              />
            </View>
          </Animated.View>

          <Animated.View
            style={[
              styles.copy,
              copyMotion,
              stacked && styles.fullWidth,
            ]}
          >
            <Text
              accessibilityRole="header"
              style={[
                styles.heading,
                {
                  fontSize: isCompact ? 23 : 27,
                  lineHeight: isCompact ? 28 : 32,
                },
              ]}
            >
              Care that fits your life.
            </Text>

            <Text style={styles.description}>
              Know what comes next, from booking a
              visit to following your care plan.
            </Text>

            <Text style={styles.description}>
              CURA is designed to support
              coordination between patients and
              healthcare teams.
            </Text>

            <View style={styles.benefits}>
              {BENEFITS.map((benefit, index) => (
                <MotionStep
                  key={benefit}
                  index={index}
                  progress={progress}
                  style={styles.benefit}
                >
                  <View style={styles.checkIcon}>
                    <Ionicons
                      name="checkmark"
                      size={12}
                      color="#07665D"
                    />
                  </View>

                  <Text style={styles.benefitText}>
                    {benefit}
                  </Text>
                </MotionStep>
              ))}
            </View>
          </Animated.View>
        </View>
      </ScrollReveal>
      </WelcomeSection>
    </LinearGradient>
  );
}

const styles = StyleSheet.create({
  section: {
    paddingTop: 45,
    paddingBottom: 45,
  },

  layout: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 19,
  },

  stacked: {
    flexDirection: 'column',
    gap: 20,
  },

  visual: {
    position: 'relative',
    alignItems: 'center',
    justifyContent: 'center',
  },

  glow: {
    position: 'absolute',
    top: 40,
    backgroundColor: '#D6EDE3',
    opacity: 0.65,
  },

  hand: {
    position: 'absolute',
    bottom: 0,
    left: 0,
  },

  phonePosition: {
    position: 'absolute',
    top: 7,
    alignSelf: 'center',
    transform: [{ rotate: '-4deg' }],
  },

  copy: {
    flex: 1,
    minWidth: 0,
    gap: 13,
  },

  fullWidth: {
    flex: 0,
    width: '100%',
  },

  heading: {
    fontWeight: '700',
    letterSpacing: -1,
    color: WelcomeTheme.colors.deepForestTeal,
  },

  description: {
    fontSize: 12,
    lineHeight: 20,
    color: '#52665F',
  },

  benefits: {
    marginTop: 3,
    gap: 10,
  },

  benefit: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 7,
  },

  checkIcon: {
    width: 17,
    height: 17,
    borderRadius: 5,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#D6EDE3',
  },

  benefitText: {
    flex: 1,
    fontSize: 11,
    lineHeight: 17,
    fontWeight: '500',
    color: '#28584E',
  },
});
