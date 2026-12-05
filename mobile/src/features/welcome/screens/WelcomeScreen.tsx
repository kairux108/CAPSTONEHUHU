import { StatusBar } from 'expo-status-bar';
import { useRouter } from 'expo-router';

import {
  useRef,
  useState,
  type ComponentRef,
} from 'react';

import {
  StyleSheet,
  View,
} from 'react-native';

import Animated, {
  useSharedValue,
} from 'react-native-reanimated';

import { SafeAreaView } from 'react-native-safe-area-context';

import WelcomeHeader from '../components/WelcomeHeader';
import HeroSection from '../components/HeroSection';
import IntroductionSection from '../components/IntroductionSection';
import FeatureBannerSection from '../components/FeatureBannerSection';
import FeaturedAISection from '../components/FeaturedAISection';
import CareJourneySection from '../components/CareJourneySection';
import ProblemSolutionSection from '../components/ProblemSolutionSection';
import ProductVisionSection from '../components/ProductVisionSection';
import PatientExperienceSection from '../components/PatientExperienceSection';
import ClosingSection from '../components/ClosingSection';
import WelcomeFooter from '../components/WelcomeFooter';
import HelpModal from '../components/HelpModal';

import { WelcomeTheme } from '../constants/welcomeTheme';
import { useWelcomeScrollMotion } from '../hooks/useWelcomeScrollMotion';

export default function WelcomeScreen() {
  const router = useRouter();
  const [helpVisible, setHelpVisible] = useState(false);

  const scrollRef =
    useRef<ComponentRef<typeof Animated.ScrollView>>(null);

  const featureTop = useRef<number | null>(null);

  const {
    scrollY,
    viewportHeight,
    reduceMotion,
    isReduceMotionEnabled,
    onScroll,
  } = useWelcomeScrollMotion();

  const introOriginY = useSharedValue(-1);
  const featureOriginY = useSharedValue(-1);
  const aiOriginY = useSharedValue(-1);
  const journeyOriginY = useSharedValue(-1);
  const storyOriginY = useSharedValue(-1);
  const visionOriginY = useSharedValue(-1);
  const patientOriginY = useSharedValue(-1);

  const handleGetStarted = () => {
    router.replace('/onboarding');
  };

  const handleExplore = () => {
    if (featureTop.current !== null) {
      scrollRef.current?.scrollTo({
        y: featureTop.current,
        animated: false,
      });
    }
  };

  return (
    <SafeAreaView style={styles.container}>
      <StatusBar style="dark" />

      <Animated.ScrollView
        ref={scrollRef}
        onScroll={onScroll}
        scrollEventThrottle={16}
        removeClippedSubviews={false}
        onLayout={(event) => {
          viewportHeight.set(
            event.nativeEvent.layout.height
          );
        }}
        style={styles.scroll}
        contentContainerStyle={styles.content}
        showsVerticalScrollIndicator={false}
        contentInsetAdjustmentBehavior="never"
      >
        <WelcomeHeader
          onHelpPress={() => setHelpVisible(true)}
        />

        <HeroSection />

        <View
          collapsable={false}
          onLayout={(event) => {
            introOriginY.set(
              event.nativeEvent.layout.y
            );
          }}
        >
          <IntroductionSection
            motion={{
              scrollY,
              viewportHeight,
              originY: introOriginY,
              reduceMotion,
            }}
            onGetStarted={handleGetStarted}
            onExplore={handleExplore}
          />
        </View>

        <View
          collapsable={false}
          onLayout={(event) => {
            const top =
              event.nativeEvent.layout.y;

            featureTop.current = top;
            featureOriginY.set(top);
          }}
        >
          <FeatureBannerSection
            motion={{
              scrollY,
              viewportHeight,
              originY: featureOriginY,
              reduceMotion,
            }}
          />
        </View>

        <View
          collapsable={false}
          onLayout={(event) => {
            aiOriginY.set(
              event.nativeEvent.layout.y
            );
          }}
        >
          <FeaturedAISection
            motion={{
              scrollY,
              viewportHeight,
              originY: aiOriginY,
              reduceMotion,
            }}
          />
        </View>

        <View
          collapsable={false}
          onLayout={(event) => {
            journeyOriginY.set(
              event.nativeEvent.layout.y
            );
          }}
        >
          <CareJourneySection
            isReduceMotionEnabled={isReduceMotionEnabled}
            motion={{
              scrollY,
              viewportHeight,
              originY: journeyOriginY,
              reduceMotion,
            }}
          />
        </View>

        <View
          collapsable={false}
          onLayout={(event) => {
            storyOriginY.set(
              event.nativeEvent.layout.y
            );
          }}
        >
          <ProblemSolutionSection
            motion={{
              scrollY,
              viewportHeight,
              originY: storyOriginY,
              reduceMotion,
            }}
          />
        </View>

        <View
          collapsable={false}
          onLayout={(event) => {
            visionOriginY.set(
              event.nativeEvent.layout.y
            );
          }}
        >
          <ProductVisionSection
            motion={{
              scrollY,
              viewportHeight,
              originY: visionOriginY,
              reduceMotion,
            }}
          />
        </View>

        <View
          collapsable={false}
          onLayout={(event) => {
            patientOriginY.set(
              event.nativeEvent.layout.y
            );
          }}
        >
          <PatientExperienceSection
            motion={{
              scrollY,
              viewportHeight,
              originY: patientOriginY,
              reduceMotion,
            }}
          />
        </View>

        <ClosingSection
          reduceMotion={reduceMotion}
          onGetStarted={handleGetStarted}
        />

        <WelcomeFooter />
      </Animated.ScrollView>

      <HelpModal
        visible={helpVisible}
        onClose={() => setHelpVisible(false)}
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#E6F5EF',
  },

  scroll: {
    flex: 1,
    backgroundColor: WelcomeTheme.colors.cloudMint,
  },

  content: {
    flexGrow: 1,
  },
});
