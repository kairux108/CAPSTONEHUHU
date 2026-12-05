import { LinearGradient } from 'expo-linear-gradient';

import {
  Image,
  StyleSheet,
  View,
} from 'react-native';

import { WelcomeAssets } from '../constants/welcomeAssets';
import { WelcomeTheme } from '../constants/welcomeTheme';
import { useResponsiveLayout } from '../hooks/useResponsiveLayout';

import HeroPhoneMockup from './HeroPhoneMockup';
import HeroEntrance from '../animations/HeroEntrance';

export default function HeroSection() {
  const {
    width,
    maxContentWidth,
  } = useResponsiveLayout();

  const availableWidth = Math.min(
    width,
    maxContentWidth
  );

  const phoneWidth = Math.min(
    220,
    availableWidth * 0.54
  );

  const phoneHeight = phoneWidth * (363 / 207);
  const heroHeight = phoneHeight + 24;

  return (
    <LinearGradient
      colors={[
        '#D3EEE5',
        '#A9DED0',
        '#D5EEE5',
        '#EAF7F2',
      ]}
      locations={[0, 0.35, 0.70, 1]}
      style={styles.background}
    >
      <View
        style={[
          styles.container,
          {
            maxWidth: maxContentWidth,
            height: heroHeight,
          },
        ]}
        accessible
        accessibilityRole="image"
        accessibilityLabel="Illustration of the CURA mobile app"
      >
        <Image
          source={WelcomeAssets.logo.wordmark}
          resizeMode="contain"
          style={[
            styles.wordmark,
            {
              width: availableWidth * 0.94,
              height: availableWidth * 0.25,
              top: heroHeight * 0.25,
            },
          ]}
        />

        <View
          style={[
            styles.phonePosition,
            {
              top: 24,
              transform: [{ rotate: '-15deg' }],
            },
          ]}
        >
          <HeroEntrance>
              <HeroPhoneMockup width={phoneWidth} />
            </HeroEntrance>
        </View>

        <LinearGradient
          pointerEvents="none"
          colors={[
            'rgba(234, 247, 242, 0)',
            WelcomeTheme.colors.cloudMint,
          ]}
          style={styles.bottomFade}
        />
      </View>
    </LinearGradient>
  );
}

const styles = StyleSheet.create({
  background: {
    width: '100%',
  },

  container: {
    width: '100%',
    alignSelf: 'center',
    alignItems: 'center',
    overflow: 'hidden',
  },

  wordmark: {
    position: 'absolute',
    alignSelf: 'center',
    tintColor: '#68B2A4',
    opacity: 0.9,
  },

  phonePosition: {
    position: 'absolute',
    alignSelf: 'center',
  },

  bottomFade: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    height: 72,
  },
});
