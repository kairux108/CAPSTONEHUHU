import test from 'node:test';
import assert from 'node:assert/strict';

import {
  resolveStartupRoute,
} from './startupRouting.ts';

test('waits while authentication is restoring', () => {
  for (const authenticated of [true, false]) {
    for (const onboardingCompleted of [
      null,
      true,
      false,
    ]) {
      assert.equal(
        resolveStartupRoute({
          authLoading: true,
          authenticated,
          onboardingCompleted,
        }),
        null
      );
    }
  }
});

test('authenticated patient goes home without onboarding', () => {
  assert.equal(
    resolveStartupRoute({
      authLoading: false,
      authenticated: true,
      onboardingCompleted: false,
    }),
    '/(tabs)/home'
  );
});

test('authenticated patient does not wait for onboarding storage', () => {
  assert.equal(
    resolveStartupRoute({
      authLoading: false,
      authenticated: true,
      onboardingCompleted: null,
    }),
    '/(tabs)/home'
  );
});

test('authenticated returning patient goes home', () => {
  assert.equal(
    resolveStartupRoute({
      authLoading: false,
      authenticated: true,
      onboardingCompleted: true,
    }),
    '/(tabs)/home'
  );
});

test('signed-out patient waits for onboarding preference', () => {
  assert.equal(
    resolveStartupRoute({
      authLoading: false,
      authenticated: false,
      onboardingCompleted: null,
    }),
    null
  );
});

test('first-time signed-out patient sees welcome', () => {
  assert.equal(
    resolveStartupRoute({
      authLoading: false,
      authenticated: false,
      onboardingCompleted: false,
    }),
    '/welcome'
  );
});

test('completed onboarding does not grant authenticated access', () => {
  assert.equal(
    resolveStartupRoute({
      authLoading: false,
      authenticated: false,
      onboardingCompleted: true,
    }),
    '/(auth)/login'
  );
});
