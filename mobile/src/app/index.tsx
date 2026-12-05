import {
  useEffect,
  useState,
} from 'react';

import { Redirect } from 'expo-router';

import {
  ActivityIndicator,
  StyleSheet,
  View,
} from 'react-native';

import { Colors } from '../constants/colors';

import useAuth from '../features/auth/hooks/useAuth';

import {
  getOnboardingCompleted,
} from '../features/onboarding/services/onboardingStorage';

import {
  resolveStartupRoute,
} from '../features/onboarding/services/startupRouting';

export default function Index() {
  const {
    authenticated,
    loading,
  } = useAuth();

  const [
    onboardingCompleted,
    setOnboardingCompleted,
  ] = useState<boolean | null>(null);

  useEffect(() => {
    let active = true;

    void getOnboardingCompleted()
      .then((completed) => {
        if (active) {
          setOnboardingCompleted(completed);
        }
      })
      .catch(() => {
        if (active) {
          setOnboardingCompleted(false);
        }
      });

    return () => {
      active = false;
    };
  }, []);

  const destination = resolveStartupRoute({
    authLoading: loading,
    authenticated,
    onboardingCompleted,
  });

  if (destination === null) {
    return (
      <View style={styles.loading}>
        <ActivityIndicator
          size="large"
          color={Colors.primary}
          accessibilityLabel="Loading CURA"
        />
      </View>
    );
  }

  return (
    <Redirect href={destination} />
  );
}

const styles = StyleSheet.create({
  loading: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: Colors.background,
  },
});
