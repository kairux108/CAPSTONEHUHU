import { LinearGradient } from 'expo-linear-gradient';
import { useJourneyLayout } from '../hooks/useJourneyLayout';

import JourneyFlightLayer from '../animations/journey/JourneyFlightLayer';
import JourneyProgress from '../animations/journey/JourneyProgress';

import JourneyArrivalCard, {
  useJourneyCardProgress,
} from '../animations/journey/JourneyArrivalCard';

import type {
  ScrollRevealMetrics,
} from '../hooks/useWelcomeScrollMotion';

import {
  StyleSheet,
  Text,
  View,
} from 'react-native';

import {
  CARE_JOURNEY,
} from '../constants/careJourneyData';

import { WelcomeTheme } from '../constants/welcomeTheme';
import { useResponsiveLayout } from '../hooks/useResponsiveLayout';

import CareJourneyCard from './CareJourneyCard';
import WelcomeSection from './WelcomeSection';

type Props = {
  motion: ScrollRevealMetrics;
  isReduceMotionEnabled: boolean;
};

export default function CareJourneySection({
  motion,
  isReduceMotionEnabled,
}: Props) {
  const {
    geometry,
    recordStageLayout,
    recordCardLayout,
  } = useJourneyLayout();
  const {
    width,
    contentWidth,
    isLargeText,
  } = useResponsiveLayout();

  const fullWidth =
    isReduceMotionEnabled ||
    isLargeText ||
    contentWidth < 270;

  const cardWidth = fullWidth
    ? contentWidth
    : Math.round(
        contentWidth * (width <= 360 ? 0.90 : 0.83)
      );

  const cardSpacing = fullWidth
    ? 20
    : width <= 360
      ? 96
      : width >= 430
        ? 140
        : 120;

  const cardProgress = useJourneyCardProgress(
    fullWidth ? null : geometry,
    motion
  );

  return (
    <LinearGradient
      colors={[
        '#E3F3EC',
        '#DCEFE7',
        '#E3F3EC',
      ]}
    >
      <WelcomeSection style={styles.section}>
        <View style={styles.toolbar}>
          <View style={styles.toolbarCopy}>
            <Text
              accessibilityRole="header"
              style={styles.toolbarTitle}
            >
              Explore your care journey
            </Text>

            <Text style={styles.toolbarCaption}>
              Discover each healthcare service
            </Text>
          </View>

          <JourneyProgress
            layout={fullWidth ? null : geometry}
            motion={motion}
          />
        </View>

        <View
          collapsable={false}
          onLayout={(event) => {
            recordStageLayout(
              event.nativeEvent.layout
            );
          }}
          style={[
            styles.journeyStage,
            {
              gap: cardSpacing,
            },
          ]}
        >
          {CARE_JOURNEY.map((item, index) => (
            <View
              key={item.id}
              collapsable={false}
              onLayout={(event) => {
                recordCardLayout(
                  item.id,
                  event.nativeEvent.layout
                );
              }}
              style={[
                styles.cardWrapper,
                {
                  width: cardWidth,
                  alignSelf:
                    item.alignment === 'left'
                      ? 'flex-start'
                      : 'flex-end',
                },
              ]}
            >
              <JourneyArrivalCard
                index={index}
                progress={cardProgress}
              >
                <CareJourneyCard
                  item={item}
                  style={styles.card}
                />
              </JourneyArrivalCard>
            </View>
          ))}

          {!fullWidth && geometry !== null && (
            <JourneyFlightLayer
              layout={geometry}
              motion={motion}
            />
          )}
        </View>
      </WelcomeSection>
    </LinearGradient>
  );
}

const styles = StyleSheet.create({
  section: {
    paddingTop: 8,
    paddingBottom: 42,
  },

  toolbar: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    flexWrap: 'wrap',
    gap: 12,
    paddingBottom: 13,
    marginBottom: 24,
    borderBottomWidth: 1,
    borderBottomColor: '#BEDBD0',
  },

  toolbarCopy: {
    flex: 1,
    minWidth: 0,
    gap: 5,
  },

  toolbarTitle: {
    fontSize: 15,
    fontWeight: '700',
    letterSpacing: -0.3,
    color: WelcomeTheme.colors.deepForestTeal,
  },

  toolbarCaption: {
    fontSize: 12,
    fontWeight: '500',
    lineHeight: 18,
    color: '#52665F',
  },


  journeyStage: {
    width: '100%',
    position: 'relative',
  },

  cardWrapper: {
    position: 'relative',
  },

  card: {
    width: '100%',
  },
});
