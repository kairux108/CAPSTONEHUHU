export const ONBOARDING_STORAGE_KEY =
  'cura_onboarding_completed_v1';

const COMPLETED_VALUE = '1';

export type OnboardingStorageAdapter = {
  getItem: (key: string) => Promise<string | null>;

  setItem: (
    key: string,
    value: string
  ) => Promise<void>;
};

export function createOnboardingPreference(
  storage: OnboardingStorageAdapter
) {
  async function getOnboardingCompleted(): Promise<boolean> {
    try {
      const value = await storage.getItem(
        ONBOARDING_STORAGE_KEY
      );

      return value === COMPLETED_VALUE;
    } catch {
      // An unavailable preference must not
      // prevent the patient from opening CURA.

      return false;
    }
  }

  async function markOnboardingCompleted(): Promise<boolean> {
    try {
      await storage.setItem(
        ONBOARDING_STORAGE_KEY,
        COMPLETED_VALUE
      );

      return true;
    } catch {
      // Do not report successful persistence
      // when the storage operation failed.

      return false;
    }
  }

  return {
    getOnboardingCompleted,
    markOnboardingCompleted,
  };
}
