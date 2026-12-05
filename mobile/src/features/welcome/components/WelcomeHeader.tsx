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

type Props = {
  onHelpPress: () => void;
};

export default function WelcomeHeader({
  onHelpPress,
}: Props) {
  const {
    isCompact,
    horizontalPadding,
    maxContentWidth,
  } = useResponsiveLayout();

  return (
    <LinearGradient
      colors={['#E6F5EF', '#D3EEE5']}
      start={{ x: 0, y: 0 }}
      end={{ x: 1, y: 0.3 }}
    >
      <View
        style={[
          styles.container,
          {
            paddingHorizontal: horizontalPadding,
            maxWidth: maxContentWidth,
          },
        ]}
      >
        <View
          style={styles.brand}
          accessible
          accessibilityLabel="CURA Healthcare"
        >
          <Image
            source={WelcomeAssets.logo.symbol}
            resizeMode="contain"
            style={{
              width: isCompact ? 34 : 40,
              height: isCompact ? 34 : 40,
            }}
          />

          <View style={styles.brandLockup}>
            <Image
              source={WelcomeAssets.logo.wordmark}
              resizeMode="contain"
              style={{
                width: isCompact ? 72 : 83,
                height: isCompact ? 16 : 18,
              }}
            />

            <Text style={styles.subtitle}>
              Healthcare
            </Text>
          </View>
        </View>

        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Help"
          accessibilityHint="Opens frequently asked questions"
          onPress={onHelpPress}
          style={({ pressed }) => [
            styles.helpButton,
            pressed && styles.helpPressed,
          ]}
        >
          <Ionicons
            name="help-circle-outline"
            size={19}
            color="#075B52"
          />

          <Text style={styles.helpText}>
            Help
          </Text>
        </Pressable>
      </View>
    </LinearGradient>
  );
}

const styles = StyleSheet.create({
  container: {
    width: '100%',
    alignSelf: 'center',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    flexWrap: 'wrap',
    gap: 12,
    paddingTop: 12,
    paddingBottom: 15,
  },

  brand: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    minHeight: 48,
  },

  brandLockup: {
    alignItems: 'flex-start',
    justifyContent: 'center',
    gap: 3,
  },

  subtitle: {
    color: '#405F58',
    fontSize: 10,
    fontWeight: '500',
    letterSpacing: 0.2,
  },

  helpButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 7,
    minHeight: 44,
    paddingHorizontal: 13,
    paddingVertical: 8,
    borderRadius: WelcomeTheme.radius.round,
    borderWidth: 1,
    borderColor: '#B4D8CC',
    backgroundColor: 'rgba(247, 255, 251, 0.68)',
  },

  helpPressed: {
    backgroundColor: '#CCE9E1',
  },

  helpText: {
    fontSize: 13,
    fontWeight: '600',
    color: '#075B52',
  },
});
