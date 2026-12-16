// Integration configuration, filled in by the user from the manifest
// `config_schema`. The SDK fetches it (`gladys.getConfig()`) and notifies
// every change (`gladys.onConfigUpdated()`); this module gives defaults and
// normalizes it so the rest of the code never deals with `undefined`.

// MUST stay consistent with the `default` values of the manifest.
export const DEFAULT_CONFIG = {
  email: '',
  password: '',
  // Seconds between two reads of the Cowboy cloud. Gladys polls at most once a
  // minute: slower intervals are applied by skipping polls (see the poller).
  poll_frequency: 300,
  // Battery level (%) under which the `battery_low` scene trigger fires.
  low_battery_threshold: 20,
};

const clamp = (value, min, max) => Math.min(max, Math.max(min, value));

function numberOr(value, fallback) {
  const n = Number(value ?? fallback);
  return Number.isFinite(n) ? n : fallback;
}

/**
 * Merge the user config with the defaults.
 * @param {Record<string, unknown>} raw config returned by the SDK
 */
export function normalizeConfig(raw = {}) {
  return {
    ...DEFAULT_CONFIG,
    ...raw,
    email: String(raw.email ?? '').trim(),
    password: String(raw.password ?? ''),
    poll_frequency: clamp(numberOr(raw.poll_frequency, DEFAULT_CONFIG.poll_frequency), 60, 3600),
    low_battery_threshold: clamp(
      numberOr(raw.low_battery_threshold, DEFAULT_CONFIG.low_battery_threshold),
      1,
      99,
    ),
  };
}
