// -----------------------------------------------------------------------------
// Bike service: the link between the Cowboy cloud and Gladys.
//
//   - refresh(): read the bike, its recent trips, publish the states and fire
//     the scene triggers (low battery, trip finished);
//   - poller: Gladys polls once a minute at most, the configured interval is
//     applied by skipping polls.
// -----------------------------------------------------------------------------

import { createLogger, DEVICE_POLL_FREQUENCIES } from '@gladysassistant/integration-sdk';
import { CowboyClient } from '../cowboy.js';
import { parseBike, parseTrip, todayDistance } from '../bikeData.js';
import {
  BATTERY_LOW_TRIGGER,
  DEVICE_TYPE,
  TRIP_FINISHED_TRIGGER,
  buildBikeDevice,
  buildStates,
} from './bike.js';

export { SCENE_TRIGGER_KEYS } from './bike.js';

const logger = createLogger({ name: 'bike' });

// Gladys' poll ticks drift by a few ms: a read due within the next half-minute
// runs now, so a 300 s interval does not slip to 360 s.
const POLL_TOLERANCE_MS = DEVICE_POLL_FREQUENCIES.EVERY_MINUTES / 2;
const HEARTBEAT_MS = 30 * 60 * 1000;

export function createBikeService() {
  let client = null;
  let credentials = '';
  let snapshot = null;
  let lastTripId = null;
  let batteryWasLow = null;
  let lastRead = null;

  async function fireTriggers(gladys, config) {
    const { bike, lastTrip } = snapshot;
    const device = gladys.externalIds(DEVICE_TYPE, bike.id).device;

    // Trip finished: a new trip id, never on the first read (history).
    if (lastTrip) {
      if (lastTripId !== null && lastTripId !== lastTrip.id) {
        await gladys.publishSceneEvent(TRIP_FINISHED_TRIGGER, {
          device,
          title: lastTrip.title,
          distance: lastTrip.distance,
          duration: lastTrip.duration,
        });
      }
      lastTripId = lastTrip.id;
    }

    // Low battery: fire once when crossing the threshold, re-arm above it.
    if (bike.battery !== null) {
      const threshold = config?.low_battery_threshold ?? 20;
      const isLow = bike.battery < threshold;
      if (isLow && batteryWasLow === false) {
        await gladys.publishSceneEvent(BATTERY_LOW_TRIGGER, {
          device,
          battery: bike.battery,
        });
      }
      batteryWasLow = isLow;
    }
  }

  return {
    /** Last known data, or null before the first successful refresh. */
    get snapshot() {
      return snapshot;
    },

    /** Apply a (new) configuration: a change of account resets the state. */
    configure(config) {
      const key = `${config.email}\n${config.password}`;
      if (key === credentials && client) {
        return;
      }
      credentials = key;
      snapshot = null;
      lastTripId = null;
      batteryWasLow = null;
      lastRead = null;
      client =
        config.email && config.password
          ? new CowboyClient({ email: config.email, password: config.password })
          : null;
    },

    get configured() {
      return client !== null;
    },

    /** Discovery payload: the bike of the account (empty when not configured). */
    async discover(gladys) {
      if (!client) {
        return [];
      }
      const current = snapshot ?? (await this.refresh(gladys, { publish: false }));
      return [buildBikeDevice(gladys, current.bike)];
    },

    deviceExternalId(gladys) {
      return snapshot ? gladys.externalIds(DEVICE_TYPE, snapshot.bike.id).device : null;
    },

    /**
     * Read the cloud, publish the states, fire the triggers. Resolves the new
     * snapshot; throws when the cloud cannot be read.
     */
    async refresh(gladys, { config, publish = true, triggers = true } = {}) {
      if (!client) {
        throw new Error('Cowboy account not configured');
      }
      const bike = parseBike(await client.getBike());
      const [recent, highlights] = await Promise.all([
        client.getTripsRecent().catch(() => null),
        client.getTripsHighlights().catch(() => null),
      ]);
      const lastTrip = parseTrip(recent?.trips?.[0]);
      snapshot = { bike, lastTrip, todayDistance: todayDistance(highlights), readAt: new Date() };
      if (publish) {
        // A discovery read publishes nothing: the first poll must still run.
        lastRead = Date.now();
        await gladys.publishChangedStates(buildStates(gladys, snapshot), {
          heartbeat: HEARTBEAT_MS,
        });
        // Triggers stay out of a refresh the user asked for from a scene: a scene
        // bound to the event could otherwise loop through its own action.
        if (triggers) {
          await fireTriggers(gladys, config);
        }
      }
      return snapshot;
    },

    /** `onPoll` dispatcher. Resolves true when the cloud was read. */
    async poll(gladys, device, config) {
      if (!client || device.external_id !== this.deviceExternalId(gladys)) {
        return false;
      }
      if (
        lastRead !== null &&
        Date.now() - lastRead < config.poll_frequency * 1000 - POLL_TOLERANCE_MS
      ) {
        return false;
      }
      try {
        await this.refresh(gladys, { config });
      } catch (err) {
        logger.error(`Poll failed: ${err.message}`);
        throw err;
      }
      return true;
    },
  };
}
