import { test } from 'node:test';
import assert from 'node:assert/strict';
import { DEVICE_POLL_FREQUENCIES } from '@gladysassistant/integration-sdk';
import { createFakeGladys } from '@gladysassistant/integration-sdk/testing';
import { createBikeService } from '../src/devices/index.js';
import { FEATURE, buildBikeDevice, describeTrip } from '../src/devices/bike.js';
import { normalizeConfig } from '../src/config.js';
import { BIKE, fakeCowboy } from './helpers.js';

const config = normalizeConfig({ email: 'a@b.c', password: 'secret' });

function setup(t, state) {
  const cloud = fakeCowboy(state);
  t.mock.method(globalThis, 'fetch', cloud.fetch);
  const gladys = createFakeGladys();
  const service = createBikeService();
  service.configure(config);
  return { cloud, gladys, service };
}

test('the bike device is accepted by Gladys and carries every needed column', async () => {
  const gladys = createFakeGladys();
  const device = buildBikeDevice(gladys, { id: '4242', nickname: 'Mon Cowboy' });
  await gladys.publishDiscoveredDevices([device]);
  assert.equal(gladys.fake.discoveredDevices.length, 1);
  assert.equal(device.poll_frequency, DEVICE_POLL_FREQUENCIES.EVERY_MINUTES);
  assert.equal(device.should_poll, true);
  for (const feature of device.features) {
    const where = feature.name;
    assert.ok(feature.name, `${where}: name`);
    assert.ok(Number.isFinite(feature.min) && Number.isFinite(feature.max), `${where}: range`);
    assert.ok(feature.min <= feature.max, `${where}: min <= max`);
    assert.equal(typeof feature.read_only, 'boolean');
    assert.equal(typeof feature.has_feedback, 'boolean');
  }
});

test('the external id comes from the bike id, not from its nickname', () => {
  const gladys = createFakeGladys();
  const a = buildBikeDevice(gladys, { id: '7', nickname: 'A' });
  const b = buildBikeDevice(gladys, { id: '7', nickname: 'B' });
  assert.equal(a.external_id, b.external_id);
});

test('nothing to discover until the account is configured', async () => {
  const gladys = createFakeGladys();
  const service = createBikeService();
  service.configure(normalizeConfig());
  assert.equal(service.configured, false);
  assert.deepEqual(await service.discover(gladys), []);
});

test('discovery signs in and returns the bike without publishing states', async (t) => {
  const { gladys, service } = setup(t);
  const [device] = await service.discover(gladys);
  assert.equal(device.name, 'Mon Cowboy');
  assert.equal(gladys.fake.states.length, 0);
});

test('a poll publishes the states of the bike', async (t) => {
  const { gladys, service } = setup(t);
  const [device] = await service.discover(gladys);
  assert.equal(await service.poll(gladys, device, config), true);
  const id = (key) => `${device.external_id}:${key}`;
  assert.equal(gladys.fake.lastState(id(FEATURE.BATTERY)), 80);
  assert.equal(gladys.fake.lastState(id(FEATURE.RANGE)), 60);
  assert.equal(gladys.fake.lastState(id(FEATURE.ODOMETER)), 1234);
});

test('the poller applies the refresh interval of the config', async (t) => {
  t.mock.timers.enable({ apis: ['Date'] });
  const { gladys, service } = setup(t);
  const [device] = await service.discover(gladys);
  assert.equal(await service.poll(gladys, device, config), true);
  t.mock.timers.tick(DEVICE_POLL_FREQUENCIES.EVERY_MINUTES);
  assert.equal(await service.poll(gladys, device, config), false);
  t.mock.timers.tick(DEVICE_POLL_FREQUENCIES.EVERY_MINUTES * 4);
  assert.equal(await service.poll(gladys, device, config), true);
});

test('a failed read is retried at the next poll', async (t) => {
  const { cloud, gladys, service } = setup(t);
  const [device] = await service.discover(gladys);
  const realFetch = cloud.fetch;
  globalThis.fetch.mock.mockImplementation(async () => {
    throw new Error('down');
  });
  await assert.rejects(service.poll(gladys, device, config), /unreachable/);
  globalThis.fetch.mock.mockImplementation(realFetch);
  assert.equal(await service.poll(gladys, device, config), true);
});

test('another device is ignored by the poller', async (t) => {
  const { gladys, service } = setup(t);
  await service.discover(gladys);
  assert.equal(await service.poll(gladys, { external_id: 'other' }, config), false);
});

test('battery_low fires once when the level crosses the threshold, and re-arms', async (t) => {
  const { cloud, gladys, service } = setup(t);
  const [device] = await service.discover(gladys);
  const fire = async (battery) => {
    cloud.bike = { ...BIKE, battery_state_of_charge: battery };
    await service.refresh(gladys, { config });
  };
  await fire(50); // first read: nothing
  await fire(15); // crossing
  await fire(10); // still low: no new event
  assert.equal(gladys.fake.sceneEvents.length, 1);
  assert.equal(gladys.fake.sceneEvents[0].key, 'battery_low');
  assert.equal(gladys.fake.sceneEvents[0].data.battery, 15);
  assert.equal(gladys.fake.sceneEvents[0].data.device, device.external_id);
  await fire(90); // re-arm
  await fire(5);
  assert.equal(gladys.fake.sceneEvents.length, 2);
});

test('trip_finished fires for a new trip, never for the first read', async (t) => {
  const { cloud, gladys, service } = setup(t);
  await service.refresh(gladys, { config });
  assert.equal(gladys.fake.sceneEvents.length, 0);
  await service.refresh(gladys, { config });
  assert.equal(gladys.fake.sceneEvents.length, 0, 'same trip');
  cloud.trips = [{ id: 2, title: 'Evening', distance: 8, moving_time: 1200 }, ...cloud.trips];
  await service.refresh(gladys, { config });
  const [event] = gladys.fake.sceneEvents;
  assert.equal(event.key, 'trip_finished');
  assert.equal(event.data.distance, 8);
  assert.equal(event.data.title, 'Evening');
});

test('a refresh without triggers fires nothing', async (t) => {
  const { cloud, gladys, service } = setup(t);
  await service.refresh(gladys, { config });
  cloud.trips = [{ id: 9, distance: 1, moving_time: 60 }];
  await service.refresh(gladys, { config, triggers: false });
  assert.equal(gladys.fake.sceneEvents.length, 0);
});

test('a change of account resets the service', async (t) => {
  const { gladys, service } = setup(t);
  await service.refresh(gladys, { config });
  assert.ok(service.snapshot);
  service.configure(normalizeConfig({ email: 'x@y.z', password: 'other' }));
  assert.equal(service.snapshot, null);
});

test('describeTrip builds a short summary', () => {
  assert.equal(
    describeTrip({ title: 'Ride', distance: 5.25, duration: 900 }),
    'Ride - 5.3 km - 15 min',
  );
  assert.equal(describeTrip({ title: null, distance: null, duration: null }), 'Trip');
});
