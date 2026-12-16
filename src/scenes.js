// -----------------------------------------------------------------------------
// Scene actions (manifest `scene_actions`), handled here by key and registered
// by index.js with `gladys.onSceneAction`. The scene TRIGGERS (battery_low,
// trip_finished) are fired by the bike service, see src/devices/index.js.
// -----------------------------------------------------------------------------

import { createLogger } from '@gladysassistant/integration-sdk';

const logger = createLogger({ name: 'scenes' });

export const SCENE_ACTIONS = {
  // Read the Cowboy cloud now and return the fresh values to the scene. A
  // failed read throws: it fails this action only.
  async refresh_bike(gladys, { service, config }) {
    logger.info('Scene action refresh_bike');
    const { bike, todayDistance } = await service.refresh(gladys, { config, triggers: false });
    return {
      battery: bike.battery,
      range: bike.range,
      distance_today: todayDistance,
    };
  },
};
