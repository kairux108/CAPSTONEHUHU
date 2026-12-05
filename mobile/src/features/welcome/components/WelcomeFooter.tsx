import {
  StyleSheet,
  Text,
  View,
} from 'react-native';

import WelcomeSection from './WelcomeSection';

export default function WelcomeFooter() {
  return (
    <View style={styles.background}>
      <WelcomeSection style={styles.section}>
        <Text style={styles.text}>
          {'CURA  \u00B7  Your care, connected.'}
        </Text>
      </WelcomeSection>
    </View>
  );
}

const styles = StyleSheet.create({
  background: {
    backgroundColor: '#063E39',
    borderTopWidth: 1,
    borderTopColor: 'rgba(255, 255, 255, 0.10)',
  },

  section: {
    paddingTop: 19,
    paddingBottom: 22,
  },

  text: {
    fontSize: 12,
    lineHeight: 19,
    fontWeight: '500',
    textAlign: 'center',
    color: '#D3E9DF',
  },
});
