import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';

import Animated, {
  useAnimatedStyle,
  useSharedValue,
  type SharedValue,
} from 'react-native-reanimated';

import {
  StyleSheet,
  Text,
  View,
} from 'react-native';

import { WelcomeTheme } from '../constants/welcomeTheme';
import { useResponsiveLayout } from '../hooks/useResponsiveLayout';

import WelcomeSection from './WelcomeSection';
import ScrollReveal from '../animations/ScrollReveal';
import type { ScrollRevealMetrics } from '../hooks/useWelcomeScrollMotion';

const ARROW_DOTS = [
  [3, 12],
  [11, 10],
  [19, 10],
  [27, 12],
  [35, 15],
  [43, 19],
  [50, 25],
  [54, 32],
  [54, 40],
  [50, 47],
  [43, 51],
  [36, 49],
  [32, 43],
  [34, 35],
  [40, 29],
  [48, 25],
  [56, 25],
  [64, 28],
  [71, 34],
  [76, 41],
  [79, 49],
  [80, 57],
  [79, 65],
  [76, 73],
] as const;

type ArrowDotProps = {
  x: number;
  y: number;
  index: number;
  progress: SharedValue<number>;
};

function ArrowDot({
  x,
  y,
  index,
  progress,
}: ArrowDotProps) {
  const animatedStyle = useAnimatedStyle(() => {
    const step =
      progress.get() * (ARROW_DOTS.length + 2);

    return {
      opacity: Math.max(
        0,
        Math.min(1, step - index)
      ),
    };
  });

  return (
    <Animated.View
      style={[
        styles.arrowDot,
        {
          left: x,
          top: y,
        },
        animatedStyle,
      ]}
    />
  );
}

type StoryArrowProps = {
  progress: SharedValue<number>;
};

function StoryArrow({
  progress,
}: StoryArrowProps) {
  const tipStyle = useAnimatedStyle(() => ({
    opacity: Math.max(
      0,
      Math.min(
        1,
        progress.get() *
          (ARROW_DOTS.length + 2) -
          ARROW_DOTS.length
      )
    ),
  }));

  return (
    <View
      style={styles.arrow}
      accessible={false}
      accessibilityElementsHidden
      importantForAccessibility="no-hide-descendants"
      pointerEvents="none"
    >
      {ARROW_DOTS.map(([x, y], index) => (
        <ArrowDot
          key={index}
          x={x}
          y={y}
          index={index}
          progress={progress}
        />
      ))}

      <Animated.View
        style={[
          styles.arrowTip,
          tipStyle,
        ]}
      >
        <Ionicons
          name="chevron-down-outline"
          size={25}
          color="#339580"
        />
      </Animated.View>
    </View>
  );
}

type Props = {
  motion: ScrollRevealMetrics;
};

export default function ProblemSolutionSection({
  motion,
}: Props) {
  const storyCardsOffset = useSharedValue(-1);
  const arrowProgress = useSharedValue(1);
  const {
    isCompact,
    isLargeText,
    contentWidth,
  } = useResponsiveLayout();

  const fullWidth =
    isLargeText || contentWidth < 270;

  const cardWidth = fullWidth
    ? contentWidth
    : Math.round(
        contentWidth * (isCompact ? 0.84 : 0.76)
      );

  const headingSize = isCompact
    ? 27
    : Math.min(
        35,
        Math.max(29, contentWidth * 0.085)
      );

  return (
    <LinearGradient
      colors={[
        '#E3F3EC',
        '#D7EEE4',
        '#E5F4ED',
      ]}
    >
      <WelcomeSection style={styles.section}>
        <View style={styles.eyebrowRow}>
          <View style={styles.eyebrowLine} />

          <Text style={styles.eyebrow}>
            WHY CURA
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
          {'Less waiting.\nMore connected care.'}
        </Text>
        </ScrollReveal>

        <View
          style={styles.storyCards}
          collapsable={false}
          onLayout={(event) => {
            storyCardsOffset.set(
              event.nativeEvent.layout.y
            );
          }}
        >
          <ScrollReveal
            metrics={motion}
            parentOffsetY={storyCardsOffset}
            direction="left"
            replay
            style={{
              width: cardWidth,
              alignSelf: 'flex-start',
            }}
          >
          <LinearGradient
            colors={['#F7FCF9', '#EAF6EF']}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 1 }}
            style={[
              styles.card,
              styles.problem,
              { width: '100%' },
            ]}
          >
            <View style={styles.problemIcon}>
              <Ionicons
                name="alert-circle-outline"
                size={23}
                color="#07665D"
              />
            </View>

            <Text style={styles.problemTitle}>
              The challenge
            </Text>

            <Text style={styles.problemDescription}>
              Clinic visits can involve long queues,
              repeated registration and paper records
              that are difficult to keep track of.
            </Text>
          </LinearGradient>
          </ScrollReveal>

          {!fullWidth && (
            <ScrollReveal
              metrics={motion}
              parentOffsetY={storyCardsOffset}
              progressValue={arrowProgress}
              direction="none"
              replay
              style={{
                width: 110,
                alignSelf: 'flex-end',
              }}
            >
              <StoryArrow progress={arrowProgress} />
            </ScrollReveal>
          )}

          <ScrollReveal
            metrics={motion}
            parentOffsetY={storyCardsOffset}
            direction="right"
            replay
            style={{
              width: cardWidth,
              alignSelf: 'flex-end',
            }}
          >
          <LinearGradient
            colors={['#07584F', '#0C796A']}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 1 }}
            style={[
              styles.card,
              styles.solution,
              { width: '100%' },
            ]}
          >
            <View style={styles.solutionIcon}>
              <Ionicons
                name="checkmark"
                size={23}
                color="#E3FFF4"
              />
            </View>

            <Text style={styles.solutionTitle}>
              A simpler way
            </Text>

            <Text style={styles.solutionDescription}>
              With CURA, book a visit, follow your queue
              and access your available health records
              through one connected platform.
            </Text>
          </LinearGradient>
          </ScrollReveal>
        </View>
      </WelcomeSection>
    </LinearGradient>
  );
}

const styles = StyleSheet.create({
  section: {
    paddingTop: 42,
    paddingBottom: 42,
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
    marginBottom: 28,
  },

  storyCards: {
    width: '100%',
    position: 'relative',
    gap: 16,
  },

  card: {
    padding: 20,
    borderRadius: 24,
    borderWidth: 1,

    shadowColor: '#063E39',
    shadowOpacity: 0.09,
    shadowRadius: 14,
    shadowOffset: {
      width: 0,
      height: 5,
    },
    elevation: 3,
  },

  problem: {
    alignSelf: 'flex-start',
    borderColor: '#C0DDD1',
  },

  problemIcon: {
    width: 38,
    height: 38,
    borderRadius: 12,
    backgroundColor: '#D9EEE4',
    alignItems: 'center',
    justifyContent: 'center',
  },

  problemTitle: {
    marginTop: 12,
    marginBottom: 7,
    fontSize: 19,
    fontWeight: '700',
    color: WelcomeTheme.colors.deepForestTeal,
  },

  problemDescription: {
    fontSize: 14,
    lineHeight: 23,
    color: '#52665F',
  },

  solution: {
    alignSelf: 'flex-end',
    borderColor: '#07665D',
  },

  solutionIcon: {
    width: 38,
    height: 38,
    borderRadius: 12,
    backgroundColor: 'rgba(255, 255, 255, 0.13)',
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.20)',
    alignItems: 'center',
    justifyContent: 'center',
  },

  solutionTitle: {
    marginTop: 12,
    marginBottom: 7,
    fontSize: 19,
    fontWeight: '700',
    color: '#FFFFFF',
  },

  solutionDescription: {
    fontSize: 14,
    lineHeight: 23,
    color: '#E7FAF6',
  },

  arrow: {
    width: 100,
    height: 88,
    alignSelf: 'flex-end',
    marginRight: 10,
  },

  arrowDot: {
    position: 'absolute',
    width: 3,
    height: 3,
    borderRadius: 2,
    backgroundColor: '#339580',
  },

  arrowTip: {
    position: 'absolute',
    left: 65,
    top: 63,
  },
});
