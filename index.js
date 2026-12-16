// -----------------------------------------------------------------------------
// Entry point of the Gladys external integration: SDK wiring only. The Cowboy
// logic lives in src/ (client, bike service, scenes, widgets). Handlers are
// registered BEFORE connect().
//
// The SDK reads GLADYS_HOST_API_URL, GLADYS_INTEGRATION_TOKEN and
// GLADYS_INTEGRATION_SELECTOR from the environment by itself.
// -----------------------------------------------------------------------------

import { GladysIntegration, logger } from '@gladysassistant/integration-sdk';
import { ACTIONS } from './src/actions.js';
import { normalizeConfig } from './src/config.js';
import { createBikeService } from './src/devices/index.js';
import { tr } from './src/i18n.js';
import { SCENE_ACTIONS } from './src/scenes.js';
import { WIDGETS, refreshWidgets } from './src/widgets.js';

const gladys = new GladysIntegration();
const service = createBikeService();

// Current configuration (hot-reloaded via onConfigUpdated).
let config = normalizeConfig();

// Apply the config, (re)publish the bike and report the connection status.
async function connectAccount() {
  service.configure(config);
  if (!service.configured) {
    await gladys.setConnectionStatus(
      false,
      tr(
        'Enter your Cowboy email and password in the configuration.',
        "Renseignez l'e-mail et le mot de passe Cowboy dans la configuration.",
        'Cowboy-E-Mail und Passwort in der Konfiguration eintragen.',
        'Introduzca el correo y la contraseña de Cowboy en la configuración.',
      ),
    );
    return;
  }
  try {
    await gladys.publishDiscoveredDevices(await service.discover(gladys));
    await gladys.setConnectionStatus(true);
  } catch (err) {
    // Never log the credentials: the message only carries the HTTP status.
    logger.error(`Cowboy connection failed: ${err.message}`);
    await gladys
      .setConnectionStatus(
        false,
        tr(
          'Cannot sign in to Cowboy: check the email, the password and the connection.',
          'Connexion à Cowboy impossible : vérifiez e-mail, mot de passe et connexion.',
          'Anmeldung bei Cowboy nicht möglich: E-Mail, Passwort und Verbindung prüfen.',
          'No se puede iniciar sesión en Cowboy: revise correo, contraseña y conexión.',
        ),
      )
      .catch(() => {});
  }
  refreshWidgets(gladys);
}

// --- Discovery: Gladys asks for the list of devices --------------------------
gladys.onScanRequest(async () => {
  logger.info('onScanRequest -> publishing the bike');
  await gladys.publishDiscoveredDevices(await service.discover(gladys));
});

// --- Polling: Gladys asks to refresh a device (once a minute at most) --------
gladys.onPoll(async (device) => {
  if (!(await service.poll(gladys, device, config))) {
    logger.debug(`onPoll skipped for ${device.external_id}`);
    return;
  }
  refreshWidgets(gladys);
});

// --- Configuration actions (manifest `actions`) -------------------------------
for (const [actionKey, handler] of Object.entries(ACTIONS)) {
  gladys.onAction(actionKey, () => handler(gladys, { service, config }));
}

// --- Scene actions -----------------------------------------------------------
for (const [actionKey, handler] of Object.entries(SCENE_ACTIONS)) {
  gladys.onSceneAction(actionKey, (fields) => handler(gladys, { fields, service, config }));
}

// --- Dashboard widgets -------------------------------------------------------
for (const [widgetKey, widget] of Object.entries(WIDGETS)) {
  gladys.onWidgetGet(widgetKey, (request) => widget.get(gladys, { ...request, service, config }));
  if (typeof widget.action === 'function') {
    gladys.onWidgetAction(widgetKey, (actionKey, params, { settings }) =>
      widget.action(gladys, { actionKey, params, settings, service, config }),
    );
  }
}

// --- Configuration updated by the user ---------------------------------------
gladys.onConfigUpdated(async (newConfig) => {
  logger.info('onConfigUpdated -> new configuration received');
  config = normalizeConfig(newConfig);
  await connectAccount();
});

// --- Connection lifecycle ----------------------------------------------------
gladys.on('connected', async () => {
  try {
    config = normalizeConfig(await gladys.getConfig());
    await connectAccount();
  } catch (err) {
    logger.error('Post-connection initialization failed', err);
  }
});

gladys.handleShutdown((signal) => {
  logger.info(`Received ${signal} -> graceful shutdown`);
});

logger.info('Starting the Cowboy (electric bikes) integration...');
gladys.connect().catch((err) => {
  logger.error('Initial connection failed', err);
  process.exit(1);
});
