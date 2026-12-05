export type StartupRoute =
  | '/welcome'
  | '/(auth)/login'
  | '/(tabs)/home';

type StartupState = {
  authLoading: boolean;
  authenticated: boolean;
  onboardingCompleted: boolean | null;
};

export function resolveStartupRoute({
  authLoading,
  authenticated,
  onboardingCompleted,
}: StartupState): StartupRoute | null {
  // Wait until the existing authentication
  // provider finishes restoring the session.

  if (authLoading) {
    return null;
  }

  // Authentication always takes priority.

  if (authenticated) {
    return '/(tabs)/home';
  }

  // Wait for the onboarding preference.

  if (onboardingCompleted === null) {
    return null;
  }

  return onboardingCompleted
    ? '/(auth)/login'
    : '/welcome';
}
