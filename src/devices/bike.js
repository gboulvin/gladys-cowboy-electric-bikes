// -----------------------------------------------------------------------------
// Device type: COWBOY BIKE (one per Cowboy account, like the Home Assistant
// integration: each bike has its own account).
//
// The external id uses the bike id given by Cowboy, never its nickname, which
// the user can change.
// -----------------------------------------------------------------------------

import {
  DEVICE_FEATURE_CATEGORIES,
  DEVICE_FEATURE_TYPES,
  DEVICE_FEATURE_UNITS,
  DEVICE_POLL_FREQUENCIES,
} from '@gladysassistant/integration-sdk';

export const DEVICE_TYPE = 'bike';

// Feature keys are forever (see CLAUDE.md): never rename them.
export const FEATURE = {
  BATTERY: 'battery',
  RANGE: 'range',
  HEALTH: 'battery-health',
  ODOMETER: 'odometer',
  DURATION: 'total-duration',
  LAST_TRIP: 'last-trip',
};

// Scene trigger keys fired by the service, declared in the manifest.
export const BATTERY_LOW_TRIGGER = 'battery_low';
export const TRIP_FINISHED_TRIGGER = 'trip_finished';
export const SCENE_TRIGGER_KEYS = [BATTERY_LOW_TRIGGER, TRIP_FINISHED_TRIGGER];

export function buildBikeDevice(gladys, bike) {
  const ids = gladys.externalIds(DEVICE_TYPE, bike.id);
  const feature = (key, name, category, type, extra) => ({
    name,
    external_id: ids.feature(key),
    category,
    type,
    min: 0,
    max: 0,
    read_only: true,
    has_feedback: false,
    keep_history: true,
    ...extra,
  });
  return {
    name: bike.nickname || 'Cowboy',
    external_id: ids.device,
    // Polled once a minute at most; the configured interval is applied by the
    // poller, which skips the polls in between.
    should_poll: true,
    poll_frequency: DEVICE_POLL_FREQUENCIES.EVERY_MINUTES,
    features: [
      feature(
        FEATURE.BATTERY,
        'Battery',
        DEVICE_FEATURE_CATEGORIES.BATTERY,
        DEVICE_FEATURE_TYPES.BATTERY.INTEGER,
        { unit: DEVICE_FEATURE_UNITS.PERCENT, max: 100 },
      ),
      feature(
        FEATURE.RANGE,
        'Remaining range',
        DEVICE_FEATURE_CATEGORIES.ELECTRICAL_VEHICLE_BATTERY,
        DEVICE_FEATURE_TYPES.ELECTRICAL_VEHICLE_BATTERY.BATTERY_RANGE_ESTIMATE,
        { unit: DEVICE_FEATURE_UNITS.KM, max: 500 },
      ),
      feature(
        FEATURE.HEALTH,
        'Battery health',
        DEVICE_FEATURE_CATEGORIES.MAINTENANCE,
        DEVICE_FEATURE_TYPES.MAINTENANCE.LIFE_REMAINING,
        { unit: DEVICE_FEATURE_UNITS.PERCENT, max: 100 },
      ),
      feature(
        FEATURE.ODOMETER,
        'Total distance',
        DEVICE_FEATURE_CATEGORIES.ELECTRICAL_VEHICLE_STATE,
        DEVICE_FEATURE_TYPES.ELECTRICAL_VEHICLE_STATE.ODOMETER,
        { unit: DEVICE_FEATURE_UNITS.KM, max: 1_000_000 },
      ),
      feature(
        FEATURE.DURATION,
        'Total riding time',
        DEVICE_FEATURE_CATEGORIES.DURATION,
        DEVICE_FEATURE_TYPES.DURATION.INTEGER,
        { unit: DEVICE_FEATURE_UNITS.SECONDS, max: 1_000_000_000 },
      ),
      feature(
        FEATURE.LAST_TRIP,
        'Last trip',
        DEVICE_FEATURE_CATEGORIES.TEXT,
        DEVICE_FEATURE_TYPES.TEXT.TEXT,
      ),
    ],
  };
}

/** States to publish for a snapshot; values the API did not give are skipped. */
export function buildStates(gladys, snapshot) {
  const { bike, lastTrip } = snapshot;
  const ids = gladys.externalIds(DEVICE_TYPE, bike.id);
  const numeric = [
    [FEATURE.BATTERY, bike.battery],
    [FEATURE.RANGE, bike.range],
    [FEATURE.HEALTH, bike.health],
    [FEATURE.ODOMETER, bike.totalDistance],
    [FEATURE.DURATION, bike.totalDuration],
  ];
  const states = numeric
    .filter(([, value]) => value !== null)
    .map(([key, value]) => ({ device_feature_external_id: ids.feature(key), state: value }));
  if (lastTrip) {
    states.push({
      device_feature_external_id: ids.feature(FEATURE.LAST_TRIP),
      text: describeTrip(lastTrip),
    });
  }
  return states;
}

export function describeTrip(trip) {
  const parts = [];
  if (trip.title) parts.push(trip.title);
  if (trip.distance !== null) parts.push(`${trip.distance.toFixed(1)} km`);
  if (trip.duration !== null) parts.push(`${Math.round(trip.duration / 60)} min`);
  return parts.join(' - ') || 'Trip';
}
