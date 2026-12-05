import * as SecureStore from 'expo-secure-store';

import { Platform } from 'react-native';

import {
  createOnboardingPreference,
  type OnboardingStorageAdapter,
} from './onboardingPreference';

const storage: OnboardingStorageAdapter = {
  async getItem(key) {
    if (Platform.OS === 'web') {
      return globalThis.localStorage.getItem(key);
    }

    return SecureStore.getItemAsync(key);
  },

  async setItem(key, value) {
    if (Platform.OS === 'web') {
      globalThis.localStorage.setItem(key, value);
      return;
    }

    await SecureStore.setItemAsync(
      key,
      value
    );
  },
};

export const {
  getOnboardingCompleted,
  markOnboardingCompleted,
} = createOnboardingPreference(storage);
