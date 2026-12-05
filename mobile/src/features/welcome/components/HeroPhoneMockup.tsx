import { LinearGradient } from 'expo-linear-gradient';

import {
  Image,
  StyleSheet,
  Text,
  View,
} from 'react-native';

import { WelcomeAssets } from '../constants/welcomeAssets';
import { WelcomeTheme } from '../constants/welcomeTheme';

type Props = {
  width: number;
};

export default function HeroPhoneMockup({
  width,
}: Props) {
  const scale = width / 207;

  return (
    <View
      accessible={false}
      accessibilityElementsHidden
      importantForAccessibility="no-hide-descendants"
      pointerEvents="none"
      style={[
        styles.phone,
        {
          width,
          height: width * (363 / 207),
          borderRadius: 32 * scale,
          padding: 5 * scale,
        },
      ]}
    >
      <View
        style={[
          styles.screen,
          {
            borderRadius: 27 * scale,
            padding: 13 * scale,
          },
        ]}
      >
        <View
          style={[
            styles.notch,
            {
              width: 57 * scale,
              height: 15 * scale,
              top: 7 * scale,
            },
          ]}
        />

        <View style={styles.status}>
          <Text
            allowFontScaling={false}
            style={[
              styles.statusText,
              { fontSize: 8 * scale },
            ]}
          >
            9:41
          </Text>

          <View style={styles.indicators}>
            <View style={styles.signal} />
            <View style={styles.battery} />
          </View>
        </View>

        <View
          style={[
            styles.brand,
            { marginTop: 19 * scale },
          ]}
        >
          <Image
            source={WelcomeAssets.logo.symbol}
            resizeMode="contain"
            style={{
              width: 20 * scale,
              height: 20 * scale,
            }}
          />

          <Image
            source={WelcomeAssets.logo.wordmark}
            resizeMode="contain"
            style={{
              width: 55 * scale,
              height: 14 * scale,
            }}
          />
        </View>

        <LinearGradient
          colors={['#DFF4EF', '#CCECE5']}
          style={[
            styles.heroIcon,
            {
              width: 77 * scale,
              height: 77 * scale,
              borderRadius: 39 * scale,
              marginTop: 20 * scale,
              marginBottom: 10 * scale,
            },
          ]}
        >
          <Image
            source={WelcomeAssets.logo.symbol}
            resizeMode="contain"
            style={{
              width: 51 * scale,
              height: 51 * scale,
            }}
          />
        </LinearGradient>

        <Text
          allowFontScaling={false}
          style={[
            styles.title,
            {
              fontSize: 19 * scale,
              lineHeight: 21 * scale,
            },
          ]}
        >
          {'Your health.\nYour care.\n'}
          <Text style={styles.highlight}>
            All connected.
          </Text>
        </Text>

        <Text
          allowFontScaling={false}
          style={[
            styles.description,
            {
              fontSize: 9 * scale,
              lineHeight: 14 * scale,
              marginVertical: 10 * scale,
            },
          ]}
        >
          A simpler way to manage your healthcare,
          anytime and anywhere.
        </Text>

        <View
          style={[
            styles.button,
            {
              paddingVertical: 10 * scale,
              borderRadius: 15 * scale,
            },
          ]}
        >
          <Text
            allowFontScaling={false}
            style={[
              styles.buttonText,
              { fontSize: 9 * scale },
            ]}
          >
            Get started
          </Text>
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  phone: {
    backgroundColor: '#142221',
    borderWidth: 1,
    borderColor: '#778581',
    shadowColor: '#173C34',
    shadowOffset: {
      width: 8,
      height: 14,
    },
    shadowOpacity: 0.25,
    shadowRadius: 18,
    elevation: 10,
  },

  screen: {
    flex: 1,
    backgroundColor: '#FBFDFD',
    overflow: 'hidden',
  },

  notch: {
    position: 'absolute',
    alignSelf: 'center',
    borderRadius: 20,
    backgroundColor: '#142221',
  },

  status: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    minHeight: 14,
  },

  statusText: {
    fontWeight: '700',
    color: '#142221',
  },

  indicators: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 3,
  },

  signal: {
    width: 5,
    height: 5,
    borderRadius: 3,
    backgroundColor: '#142221',
  },

  battery: {
    width: 12,
    height: 6,
    borderRadius: 2,
    backgroundColor: '#142221',
  },

  brand: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
  },

  heroIcon: {
    alignSelf: 'center',
    alignItems: 'center',
    justifyContent: 'center',
  },

  title: {
    textAlign: 'center',
    fontWeight: '800',
    letterSpacing: -0.65,
    color: '#14312E',
  },

  highlight: {
    color: WelcomeTheme.colors.jadeTeal,
  },

  description: {
    textAlign: 'center',
    color: '#52665F',
  },

  button: {
    alignItems: 'center',
    backgroundColor: WelcomeTheme.colors.primaryDark,
  },

  buttonText: {
    fontWeight: '700',
    color: '#FFFFFF',
  },
});
