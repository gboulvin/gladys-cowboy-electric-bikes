import { test } from 'node:test';
import assert from 'node:assert/strict';
import { validateWidgetContent } from '@gladysassistant/integration-sdk';
import { createFakeGladys } from '@gladysassistant/integration-sdk/testing';
import { createBikeService } from '../src/devices/index.js';
import { BIKE_STATUS_WIDGET, WIDGETS, refreshWidgets } from '../src/widgets.js';
import { normalizeConfig } from '../src/config.js';
import { fakeCowboy } from './helpers.js';

const config = normalizeConfig({ email: 'a@b.c', password: 'secret' });
const widget = WIDGETS[BIKE_STATUS_WIDGET];

test('without data the widget explains what to do', async () => {
  const service = createBikeService();
  const content = await widget.get(createFakeGladys(), { service, config });
  assert.deepEqual(validateWidgetContent(content), []);
  assert.equal(content.components[0].type, 'text');
});

test('with data the content is valid and its live tiles point to published features', async (t) => {
  t.mock.method(globalThis, 'fetch', fakeCowboy().fetch);
  const gladys = createFakeGladys();
  const service = createBikeService();
  service.configure(config);
  const [device] = await service.discover(gladys);
  const content = await widget.get(gladys, { service, config });
  assert.deepEqual(validateWidgetContent(content), []);
  const published = new Set(device.features.map((f) => f.external_id));
  const tiles = content.components.filter((c) => c.device_feature);
  assert.equal(tiles.length, 2);
  for (const tile of tiles) {
    assert.ok(published.has(tile.device_feature));
  }
  assert.ok(content.components.some((c) => c.type === 'status'));
  assert.ok(content.components.some((c) => c.type === 'button'));
});

test('the refresh button reads the cloud again', async (t) => {
  const cloud = fakeCowboy();
  t.mock.method(globalThis, 'fetch', cloud.fetch);
  const gladys = createFakeGladys();
  const service = createBikeService();
  service.configure(config);
  const message = await widget.action(gladys, { actionKey: 'refresh', service, config });
  assert.ok(message.en);
  assert.ok(gladys.fake.states.length > 0);
  await assert.rejects(widget.action(gladys, { actionKey: 'nope', service, config }), /Unknown/);
});

test('refreshWidgets nudges every widget', () => {
  const gladys = createFakeGladys();
  assert.doesNotThrow(() => refreshWidgets(gladys));
});
