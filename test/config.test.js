import { test } from 'node:test';
import assert from 'node:assert/strict';
import { DEFAULT_CONFIG, normalizeConfig } from '../src/config.js';

test('defaults apply to an empty config', () => {
  assert.deepEqual(normalizeConfig(), DEFAULT_CONFIG);
});

test('values are coerced and bounded', () => {
  const config = normalizeConfig({
    email: '  me@example.com ',
    poll_frequency: '10',
    low_battery_threshold: '500',
  });
  assert.equal(config.email, 'me@example.com');
  assert.equal(config.poll_frequency, 60);
  assert.equal(config.low_battery_threshold, 99);
  assert.equal(normalizeConfig({ poll_frequency: 'abc' }).poll_frequency, 300);
});
