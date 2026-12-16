import { test } from 'node:test';
import assert from 'node:assert/strict';
import { createFakeGladys } from '@gladysassistant/integration-sdk/testing';
import { createBikeService } from '../src/devices/index.js';
import { SCENE_ACTIONS } from '../src/scenes.js';
import { normalizeConfig } from '../src/config.js';
import { fakeCowboy } from './helpers.js';

const config = normalizeConfig({ email: 'a@b.c', password: 'secret' });

test('refresh_bike returns the fresh values and fires no trigger', async (t) => {
  const cloud = fakeCowboy();
  t.mock.method(globalThis, 'fetch', cloud.fetch);
  const gladys = createFakeGladys();
  const service = createBikeService();
  service.configure(config);
  const outputs = await SCENE_ACTIONS.refresh_bike(gladys, { fields: {}, service, config });
  assert.deepEqual(outputs, { battery: 80, range: 60, distance_today: 5.25 });
  assert.equal(gladys.fake.sceneEvents.length, 0);
  assert.ok(gladys.fake.states.length > 0, 'states are published too');
});

test('refresh_bike fails when the account is not configured', async () => {
  const service = createBikeService();
  await assert.rejects(
    SCENE_ACTIONS.refresh_bike(createFakeGladys(), { fields: {}, service, config }),
    /not configured/,
  );
});
