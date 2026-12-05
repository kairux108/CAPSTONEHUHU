import {
  useEffect,
  useRef,
  useState,
  type ComponentRef,
  type RefObject,
} from 'react';

import { LinearGradient } from 'expo-linear-gradient';
import { StatusBar } from 'expo-status-bar';
import { useRouter } from 'expo-router';

import {
  markOnboardingCompleted,
} from '../services/onboardingStorage';

import {
  ScrollView,
  StyleSheet,
  View,
  type NativeScrollEvent,
  type NativeSyntheticEvent,
} from 'react-native';

import {
  SafeAreaView,
} from 'react-native-safe-area-context';

import {
  useResponsiveLayout,
} from '../../welcome/hooks/useResponsiveLayout';

import {
  useWelcomeScrollMotion,
} from '../../welcome/hooks/useWelcomeScrollMotion';

import OnboardingHeader
  from '../components/OnboardingHeader';

import OnboardingFooter
  from '../components/OnboardingFooter';

import OnboardingSlide
  from '../components/OnboardingSlide';

import {
  ONBOARDING_SLIDES,
} from '../constants/onboardingData';

import {
  OnboardingTheme,
} from '../constants/onboardingTheme';

const LAST_INDEX =
  ONBOARDING_SLIDES.length - 1;

function clampIndex(index: number) {
  return Math.max(
    0,
    Math.min(LAST_INDEX, index)
  );
}

type PagerProps = {
  pageWidth: number;
  reduceMotion: boolean;
  activeIndex: number;
  pagerRef: RefObject<ComponentRef<typeof ScrollView> | null>;
  onPageChange: (index: number) => void;
};

function OnboardingPager({
  pageWidth,
  reduceMotion,
  activeIndex,
  pagerRef,
  onPageChange,
}: PagerProps) {
  // Preserve the selected page when the
  // viewport is resized or rotated.

  const [initialOffset] = useState(() => ({
    x: activeIndex * pageWidth,
    y: 0,
  }));

  const initialized = useRef(false);

  const handleScroll = (
    event: NativeSyntheticEvent<NativeScrollEvent>
  ) => {
    if (!initialized.current) {
      return;
    }

    const offset =
      event.nativeEvent.contentOffset.x;

    const index = clampIndex(
      Math.round(offset / pageWidth)
    );

    onPageChange(index);
  };

  return (
    <ScrollView
      ref={pagerRef}
      horizontal
      pagingEnabled
      decelerationRate="fast"
      showsHorizontalScrollIndicator={false}
      bounces={false}
      overScrollMode="never"
      directionalLockEnabled
      nestedScrollEnabled
      removeClippedSubviews={false}
      scrollEventThrottle={16}
      contentOffset={initialOffset}
      onScroll={handleScroll}
      onMomentumScrollEnd={handleScroll}
      onContentSizeChange={(width) => {
        if (
          !initialized.current &&
          width >=
            pageWidth * ONBOARDING_SLIDES.length - 1
        ) {
          pagerRef.current?.scrollTo({
            x: initialOffset.x,
            y: 0,
            animated: false,
          });

          initialized.current = true;
        }
      }}
      style={styles.pager}
      contentContainerStyle={
        styles.pagerContent
      }
    >
      {ONBOARDING_SLIDES.map((slide, index) => (
        <View
          key={slide.id}
          accessibilityElementsHidden={
            activeIndex !== index
          }
          importantForAccessibility={
            activeIndex === index
              ? 'auto'
              : 'no-hide-descendants'
          }
          style={[
            styles.page,
            {
              width: pageWidth,
            },
          ]}
        >
          <ScrollView
            nestedScrollEnabled
            showsVerticalScrollIndicator={false}
            contentContainerStyle={
              styles.pageContent
            }
          >
            <OnboardingSlide
              slide={slide}
              active={activeIndex === index}
              reduceMotion={reduceMotion}
              availableWidth={pageWidth}
            />
          </ScrollView>
        </View>
      ))}
    </ScrollView>
  );
}

export default function OnboardingScreen() {
  const router = useRouter();

  const [isCompleting, setIsCompleting] =
    useState(false);

  const completionLock = useRef(false);
  const mounted = useRef(true);

  useEffect(() => {
    mounted.current = true;

    return () => {
      mounted.current = false;
    };
  }, []);
  const {
    height,
    horizontalPadding,
    isLargeText,
  } = useResponsiveLayout();

  const {
    isReduceMotionEnabled,
  } = useWelcomeScrollMotion();

  const [activeIndex, setActiveIndex] =
    useState(0);

  const [pageWidth, setPageWidth] =
    useState(0);

  const activeIndexRef = useRef(0);

  const pagerRef =
    useRef<ComponentRef<typeof ScrollView>>(null);

  // A vertically scrollable single-page
  // layout protects content on short screens
  // and with larger accessibility fonts.

  const staticLayout =
    isReduceMotionEnabled ||
    isLargeText ||
    height < 620;

  const updatePage = (index: number) => {
    const nextIndex = clampIndex(index);

    if (activeIndexRef.current === nextIndex) {
      return;
    }

    activeIndexRef.current = nextIndex;

    setActiveIndex(nextIndex);
  };

  const goToPage = (index: number) => {
    if (completionLock.current) {
      return;
    }

    const nextIndex = clampIndex(index);

    if (staticLayout) {
      updatePage(nextIndex);
      return;
    }

    if (
      pageWidth <= 0 ||
      !pagerRef.current
    ) {
      return;
    }

    pagerRef.current.scrollTo({
      x: nextIndex * pageWidth,
      y: 0,
      animated: !isReduceMotionEnabled,
    });

    if (isReduceMotionEnabled) {
      updatePage(nextIndex);
    }
  };

  const handleComplete = async () => {
    if (completionLock.current) {
      return;
    }

    completionLock.current = true;
    setIsCompleting(true);

    try {
      const saved =
        await markOnboardingCompleted();

      if (!saved) {
        console.warn(
          '[CURA] Unable to save onboarding preference.'
        );
      }

      if (!mounted.current) {
        return;
      }

      router.replace('/(auth)/login');
    } catch {
      completionLock.current = false;

      if (mounted.current) {
        setIsCompleting(false);
      }

      console.warn(
        '[CURA] Unable to open the login screen.'
      );
    }
  };

  const handleWelcome = () => {
    router.replace('/welcome');
  };


  const handleNext = () => {
    if (completionLock.current) {
      return;
    }

    if (activeIndexRef.current === LAST_INDEX) {
      void handleComplete();
      return;
    }

    goToPage(activeIndexRef.current + 1);
  };

  const handleBack = () => {
    if (completionLock.current) {
      return;
    }

    if (activeIndexRef.current === 0) {
      handleWelcome();
      return;
    }

    goToPage(activeIndexRef.current - 1);
  };

  const header = (
    <OnboardingHeader
      onBack={
        isCompleting ? undefined : handleBack
      }
      onSkip={
        isCompleting
          ? undefined
          : () => {
              void handleComplete();
            }
      }
      backLabel={
        activeIndex === 0
          ? 'Back to welcome'
          : 'Previous screen'
      }
    />
  );

  const footer = (
    <OnboardingFooter
      activeIndex={activeIndex}
      reduceMotion={isReduceMotionEnabled}
      onNext={
        isCompleting ? undefined : handleNext
      }
      onPageSelect={goToPage}
    />
  );

  return (
    <LinearGradient
      colors={[
        OnboardingTheme.colors.backgroundTop,
        OnboardingTheme.colors.backgroundMiddle,
        OnboardingTheme.colors.backgroundBottom,
      ]}
      locations={[0, 0.55, 1]}
      start={{ x: 0, y: 0 }}
      end={{ x: 0.3, y: 1 }}
      style={styles.background}
    >
      <SafeAreaView style={styles.safeArea}>
        <StatusBar style="dark" />

        {staticLayout ? (
          <ScrollView
            key={`static-page-${activeIndex}`}
            showsVerticalScrollIndicator={false}
            contentContainerStyle={[
              styles.staticContent,
              {
                paddingHorizontal:
                  horizontalPadding,
              },
            ]}
          >
            {header}

            <OnboardingSlide
              reduceMotion
              slide={
                ONBOARDING_SLIDES[activeIndex]
              }
            />

            {footer}
          </ScrollView>
        ) : (
          <View
            style={[
              styles.container,
              {
                paddingHorizontal:
                  horizontalPadding,
              },
            ]}
          >
            {header}

            <View
              style={styles.pagerContainer}
              onLayout={(event) => {
                const width =
                  event.nativeEvent.layout.width;

                if (width > 0) {
                  setPageWidth(width);
                }
              }}
            >
              {pageWidth > 0 && (
                <OnboardingPager
                  key={pageWidth}
                  pageWidth={pageWidth}
                  reduceMotion={isReduceMotionEnabled}
                  activeIndex={activeIndex}
                  pagerRef={pagerRef}
                  onPageChange={updatePage}
                />
              )}
            </View>

            {footer}
          </View>
        )}
      </SafeAreaView>
    </LinearGradient>
  );
}

const styles = StyleSheet.create({
  background: {
    flex: 1,
  },

  safeArea: {
    flex: 1,
  },

  container: {
    flex: 1,
    width: '100%',
    maxWidth:
      OnboardingTheme.layout.maxWidth,
    alignSelf: 'center',
    paddingVertical: 20,
  },

  pagerContainer: {
    flex: 1,
    minHeight: 0,
  },

  pager: {
    flex: 1,
  },

  pagerContent: {
    alignItems: 'stretch',
  },

  page: {
    flexShrink: 0,
  },

  pageContent: {
    flexGrow: 1,
    justifyContent: 'center',
  },

  staticContent: {
    flexGrow: 1,
    width: '100%',
    maxWidth:
      OnboardingTheme.layout.maxWidth,
    alignSelf: 'center',
    justifyContent: 'center',
    paddingVertical: 20,
  },
});
