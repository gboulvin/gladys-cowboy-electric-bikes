import { test } from 'node:test';
import assert from 'node:assert/strict';
import { createFakeGladys } from '@gladysassistant/integration-sdk/testing';
import { createBikeService } from '../src/devices/index.js';
import { ACTIONS } from '../src/actions.js';
import { normalizeConfig } from '../src/config.js';
import { fakeCowboy } from './helpers.js';

const config = normalizeConfig({ email: 'a@b.c', password: 'secret' });

test('test_connection reads the bike without publishing anything', async (t) => {
  t.mock.method(globalThis, 'fetch', fakeCowboy().fetch);
  const gladys = createFakeGladys();
  const service = createBikeService();
  service.configure(config);
  const message = await ACTIONS.test_connection(gladys, { service });
  assert.match(message.en, /Connected/);
  assert.match(message.fr, /Connecté/);
  assert.equal(gladys.fake.states.length, 0);
  assert.equal(gladys.fake.sceneEvents.length, 0);
});

test('test_connection asks for the credentials when not configured', async () => {
  const message = await ACTIONS.test_connection(createFakeGladys(), {
    service: createBikeService(),
  });
  assert.match(message.en, /Enter your Cowboy/);
});

test('test_connection reports a generic message when the cloud fails', async (t) => {
  t.mock.method(globalThis, 'fetch', async () => {
    throw new Error('boom secret');
  });
  const service = createBikeService();
  service.configure(config);
  const message = await ACTIONS.test_connection(createFakeGladys(), { service });
  assert.match(message.en, /Cannot sign in/);
  assert.ok(!JSON.stringify(message).includes('secret'));
});
