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

import DashboardPhoneMockup from './DashboardPhoneMockup';
import WelcomeSection from './WelcomeSection';

const BENEFITS = [
  'Convenient appointment booking',
  'Clear queue updates',
  'Easy access to health records',
] as const;

type Props = {
  motion: ScrollRevealMetrics;
};

export default function PatientExperienceSection({
  motion,
}: Props) {
  const patientProgress = useSharedValue(1);
  const benefitProgress = useSharedValue(1);

  const portraitMotion = useAnimatedStyle(() => {
    const value = patientProgress.get();

    return {
      transform: [
        {
          translateX: (1 - value) * -16,
        },
      ],
    };
  });

  const copyMotion = useAnimatedStyle(() => {
    const value = patientProgress.get();

    return {
      transform: [
        {
          translateX: (1 - value) * 16,
        },
      ],
    };
  });

  const phoneMotion = useAnimatedStyle(() => {
    const value = benefitProgress.get();

    return {
      transform: [
        {
          translateX: (1 - value) * 16,
        },
        {
          translateY: (1 - value) * 20,
        },
        {
          rotate: '-20deg',
        },
      ],
    };
  });
  const {
    isCompact,
    isLargeText,
    contentWidth,
  } = useResponsiveLayout();

  const stacked =
    isLargeText || contentWidth < 290;

  const portraitWidth = stacked
    ? contentWidth
    : Math.round(contentWidth * 0.46);

  const phoneWidth = stacked
    ? Math.min(155, contentWidth * 0.6)
    : Math.min(150, contentWidth * 0.4);

  const headingSize = isCompact ? 27 : 31;

  return (
    <LinearGradient
      colors={['#EAF7F2', '#DCEFE6']}
    >
      <WelcomeSection style={styles.section}>
        <View style={styles.eyebrowRow}>
          <View style={styles.eyebrowLine} />

          <Text style={styles.eyebrow}>
            DESIGNED FOR PEOPLE
          </Text>
        </View>

        <ScrollReveal
          metrics={motion}
          replay
        >
        <Text
          accessibilityRole="header"
          style={[
            styles.heading,
            {
              fontSize: headingSize,
              lineHeight: headingSize * 1.2,
            },
          ]}
        >
          Made for everyday care.
        </Text>
        </ScrollReveal>

        <ScrollReveal
          metrics={motion}
          progressValue={patientProgress}
          direction="none"
          replay
        >
        <View
          style={[
            styles.patientRow,
            stacked && styles.stacked,
          ]}
        >
          <Animated.View
            style={[
              { width: portraitWidth },
              portraitMotion,
            ]}
          >
          <LinearGradient
            colors={['#2CAE93', '#B4F0DE']}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 1 }}
            style={[
              styles.portrait,
              {
                width: '100%',
                height: stacked
                  ? 210
                  : isCompact
                    ? 145
                    : 175,
              },
            ]}
          >
            <Image
              source={WelcomeAssets.illustrations.patient}
              resizeMode="contain"
              style={styles.patientImage}
              accessible
              accessibilityLabel="Illustration of Miguel, an example patient"
            />
          </LinearGradient>
          </Animated.View>

          <Animated.View
            style={[
              styles.patientCopy,
              copyMotion,
              stacked && styles.fullWidth,
            ]}
          >
            <Text style={styles.patientName}>
              Meet Miguel
            </Text>

            <Text style={styles.patientMeta}>
              Illustrative patient
            </Text>

            <Text style={styles.patientDescription}>
              Miguel wants to fit clinic visits
              around his work and keep track
              of his prescriptions.
            </Text>
          </Animated.View>
        </View>
        </ScrollReveal>

        <ScrollReveal
          metrics={motion}
          progressValue={benefitProgress}
          direction="none"
          replay
        >
        <LinearGradient
          colors={['#DCEFE6', '#C8E7D9']}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 1 }}
          style={[
            styles.benefitPanel,
            stacked && styles.stacked,
          ]}
        >
          <View style={styles.benefitCopy}>
            <Text style={styles.benefitHeading}>
              How CURA can help
            </Text>

            {BENEFITS.map((benefit, index) => (
              <MotionStep
                key={benefit}
                index={index}
                progress={benefitProgress}
                style={styles.benefitRow}
              >
                <View style={styles.checkBox}>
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

          <View
            accessible
            accessibilityRole="image"
            accessibilityLabel="Example CURA patient dashboard showing an upcoming visit and health services"
            style={[
              styles.phoneArea,
              {
                width: stacked ? '100%' : '47%',
                height: 230,
              },
            ]}
          >
            <Animated.View
              style={[
                styles.phonePosition,
                phoneMotion,
              ]}
            >
              <DashboardPhoneMockup
                width={phoneWidth}
                variant="patient"
              />
            </Animated.View>
          </View>

          <LinearGradient
            pointerEvents="none"
            colors={[
              'rgba(200, 231, 217, 0)',
              '#C8E7D9',
            ]}
            style={styles.bottomFade}
          />
        </LinearGradient>
        </ScrollReveal>

        <Text style={styles.note}>
          Example patient journey. The person
          and app screens shown are illustrative.
        </Text>
      </WelcomeSection>
    </LinearGradient>
  );
}

const styles = StyleSheet.create({
  section: {
    paddingTop: 39,
    paddingBottom: 43,
  },

  eyebrowRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 7,
    marginBottom: 15,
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
    textAlign: 'center',
    fontWeight: '700',
    letterSpacing: -1.2,
    color: WelcomeTheme.colors.deepForestTeal,
    marginBottom: 27,
  },

  patientRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 15,
  },

  stacked: {
    flexDirection: 'column',
    alignItems: 'stretch',
  },

  portrait: {
    borderRadius: 23,
    borderWidth: 1,
    borderColor: '#A9D9C8',
    overflow: 'hidden',
    justifyContent: 'flex-end',
    alignItems: 'center',
  },

  patientImage: {
    width: '100%',
    height: '100%',
  },

  patientCopy: {
    flex: 1,
    minWidth: 0,
    gap: 8,
  },

  fullWidth: {
    flex: 0,
    width: '100%',
  },

  patientName: {
    fontSize: 21,
    fontWeight: '700',
    color: WelcomeTheme.colors.deepForestTeal,
  },

  patientMeta: {
    fontSize: 12,
    fontWeight: '600',
    color: '#146C5C',
  },

  patientDescription: {
    fontSize: 12,
    lineHeight: 20,
    color: '#52665F',
  },

  benefitPanel: {
    position: 'relative',
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 21,
    minHeight: 215,
    borderRadius: 24,
    borderWidth: 1,
    borderColor: '#C1DED4',
    overflow: 'hidden',
  },

  benefitCopy: {
    flexGrow: 1,
    flexShrink: 1,
    minWidth: 0,
    paddingHorizontal: 16,
    paddingVertical: 20,
    gap: 13,
    zIndex: 1,
  },

  benefitHeading: {
    fontSize: 15,
    fontWeight: '700',
    color: WelcomeTheme.colors.deepForestTeal,
  },

  benefitRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 7,
  },

  checkBox: {
    width: 17,
    height: 17,
    borderRadius: 5,
    backgroundColor: '#F0FAF5',
    alignItems: 'center',
    justifyContent: 'center',
  },

  benefitText: {
    flex: 1,
    fontSize: 11,
    lineHeight: 18,
    color: '#28584E',
  },

  phoneArea: {
    alignItems: 'center',
    alignSelf: 'flex-end',
  },

  phonePosition: {
    marginTop: 24,

  },

  bottomFade: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    height: 35,
  },

  note: {
    marginTop: 13,
    fontSize: 11,
    lineHeight: 17,
    color: '#52665F',
  },
});
