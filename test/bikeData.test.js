import { test } from 'node:test';
import assert from 'node:assert/strict';
import {
  batteryHealth,
  parseBike,
  parseTrip,
  remainingRange,
  todayDistance,
} from '../src/bikeData.js';
import { BIKE } from './helpers.js';

test('range uses the full range of the last ride mode, then the autonomy', () => {
  assert.equal(remainingRange(BIKE), 60); // 80 % of 75 km
  assert.equal(remainingRange({ ...BIKE, autonomies: [] }), 48); // 80 % of 60 km
  assert.equal(remainingRange({ battery_state_of_charge: 50 }), null);
});

test('battery health compares the autonomy to the full range', () => {
  assert.equal(batteryHealth(BIKE), 80);
  assert.equal(batteryHealth({ ...BIKE, autonomies: [] }), null);
});

test('parseBike rounds values and tolerates missing fields', () => {
  const bike = parseBike(BIKE);
  assert.equal(bike.battery, 80);
  assert.equal(bike.totalDistance, 1234);
  assert.equal(bike.address, '1 rue de Rivoli, Paris');
  const empty = parseBike({ id: 1 });
  assert.equal(empty.battery, null);
  assert.equal(empty.range, null);
});

test('trips and highlights', () => {
  assert.equal(parseTrip(null), null);
  assert.equal(parseTrip({ id: 3, distance: '2.5', moving_time: 60 }).distance, 2.5);
  assert.equal(todayDistance([{ type: 'today_highlight', payload: { distance: 3 } }]), 3);
  assert.equal(todayDistance([]), null);
  assert.equal(todayDistance(null), null);
});
