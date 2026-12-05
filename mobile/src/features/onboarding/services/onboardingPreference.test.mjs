import test from 'node:test';
import assert from 'node:assert/strict';

import {
  createOnboardingPreference,
  ONBOARDING_STORAGE_KEY,
} from './onboardingPreference.ts';

function createMemoryStorage(
  initialEntries = []
) {
  const values = new Map(initialEntries);

  const storage = {
    async getItem(key) {
      return values.get(key) ?? null;
    },

    async setItem(key, value) {
      values.set(key, value);
    },
  };

  return {
    storage,
    values,
  };
}

test('new installation has incomplete onboarding', async () => {
  const { storage } = createMemoryStorage();

  const preference =
    createOnboardingPreference(storage);

  assert.equal(
    await preference.getOnboardingCompleted(),
    false
  );
});

test('stored completion is restored correctly', async () => {
  const { storage } = createMemoryStorage([
    [ONBOARDING_STORAGE_KEY, '1'],
  ]);

  const preference =
    createOnboardingPreference(storage);

  assert.equal(
    await preference.getOnboardingCompleted(),
    true
  );
});

test('unexpected stored values are not completed', async () => {
  for (const value of [
    '',
    '0',
    'true',
    'invalid',
  ]) {
    const { storage } = createMemoryStorage([
      [ONBOARDING_STORAGE_KEY, value],
    ]);

    const preference =
      createOnboardingPreference(storage);

    assert.equal(
      await preference.getOnboardingCompleted(),
      false
    );
  }
});

test('completion is saved and can be restored', async () => {
  const { storage, values } =
    createMemoryStorage();

  const preference =
    createOnboardingPreference(storage);

  assert.equal(
    await preference.markOnboardingCompleted(),
    true
  );

  assert.equal(
    values.get(ONBOARDING_STORAGE_KEY),
    '1'
  );

  const restoredPreference =
    createOnboardingPreference(storage);

  assert.equal(
    await restoredPreference.getOnboardingCompleted(),
    true
  );
});

test('storage read failure returns incomplete', async () => {
  const preference =
    createOnboardingPreference({
      async getItem() {
        throw new Error('Storage unavailable');
      },

      async setItem() {},
    });

  assert.equal(
    await preference.getOnboardingCompleted(),
    false
  );
});

test('storage write failure reports unsuccessful save', async () => {
  const preference =
    createOnboardingPreference({
      async getItem() {
        return null;
      },

      async setItem() {
        throw new Error('Unable to save preference');
      },
    });

  assert.equal(
    await preference.markOnboardingCompleted(),
    false
  );
});

test('repeated completion remains idempotent', async () => {
  const { storage, values } =
    createMemoryStorage();

  const preference =
    createOnboardingPreference(storage);

  assert.equal(
    await preference.markOnboardingCompleted(),
    true
  );

  assert.equal(
    await preference.markOnboardingCompleted(),
    true
  );

  assert.equal(values.size, 1);

  assert.equal(
    values.get(ONBOARDING_STORAGE_KEY),
    '1'
  );
});

test('onboarding does not modify authentication storage', async () => {
  const { storage, values } =
    createMemoryStorage([
      ['cura_token', 'mock-test-token'],
    ]);

  const preference =
    createOnboardingPreference(storage);

  await preference.markOnboardingCompleted();

  assert.equal(
    values.get('cura_token'),
    'mock-test-token'
  );

  // Simulate removal of the auth token
  // during logout.

  values.delete('cura_token');

  assert.equal(
    await preference.getOnboardingCompleted(),
    true
  );
});
