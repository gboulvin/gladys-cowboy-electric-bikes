// -----------------------------------------------------------------------------
// Dashboard widgets (manifest `widgets`): declarative content rendered by the
// Gladys core. `bike_status` shows the battery, the range, the last trip and
// the position of the bike, with a refresh button.
// -----------------------------------------------------------------------------

import { createLogger, WIDGET_COLORS } from '@gladysassistant/integration-sdk';
import { tr } from './i18n.js';
import { DEVICE_TYPE, FEATURE, describeTrip } from './devices/bike.js';

const logger = createLogger({ name: 'widgets' });

export const BIKE_STATUS_WIDGET = 'bike_status';
const ACTIONS = { REFRESH: 'refresh' };

export const WIDGETS = {
  [BIKE_STATUS_WIDGET]: {
    async get(gladys, { service }) {
      logger.debug(`onWidgetGet <- ${BIKE_STATUS_WIDGET}`);
      const snapshot = service.snapshot;
      if (!snapshot) {
        return {
          ttl_seconds: 60,
          components: [
            {
              type: 'text',
              text: tr(
                'No bike data yet: set up the account in the integration configuration.',
                "Pas encore de données : renseignez le compte dans la configuration de l'intégration.",
                'Noch keine Daten: Konto in der Konfiguration der Integration eintragen.',
                'Aún no hay datos: configure la cuenta en la configuración de la integración.',
              ),
            },
          ],
        };
      }
      const { bike, lastTrip, todayDistance } = snapshot;
      const ids = gladys.externalIds(DEVICE_TYPE, bike.id);
      const items = [];
      if (lastTrip) {
        items.push({
          label: tr('Last trip', 'Dernier trajet', 'Letzte Fahrt', 'Último viaje'),
          icon: 'navigation',
          value: describeTrip(lastTrip),
          color: WIDGET_COLORS.NEUTRAL,
        });
      }
      if (todayDistance !== null) {
        items.push({
          label: tr("Today's distance", "Distance aujourd'hui", 'Heute gefahren', 'Distancia hoy'),
          icon: 'trending-up',
          value: `${todayDistance.toFixed(1)} km`,
          color: WIDGET_COLORS.NEUTRAL,
        });
      }
      if (bike.address) {
        items.push({
          label: tr('Position', 'Position', 'Standort', 'Posición'),
          icon: 'map-pin',
          value: bike.address,
          color: WIDGET_COLORS.NEUTRAL,
        });
      }
      const components = [
        {
          type: 'value',
          label: tr('Battery', 'Batterie', 'Akku', 'Batería'),
          icon: 'battery-charging',
          device_feature: ids.feature(FEATURE.BATTERY),
        },
        {
          type: 'value',
          label: tr('Range', 'Autonomie', 'Reichweite', 'Autonomía'),
          icon: 'compass',
          device_feature: ids.feature(FEATURE.RANGE),
        },
      ];
      if (items.length > 0) {
        components.push({ type: 'status', items });
      }
      components.push({
        type: 'button',
        label: tr('Refresh', 'Actualiser', 'Aktualisieren', 'Actualizar'),
        icon: 'refresh-cw',
        style: 'secondary',
        action: { key: ACTIONS.REFRESH, params: {} },
      });
      // Computed rows come from the last read: the TTL is only a safety net,
      // every refresh nudges the widget (see refreshWidgets).
      return { ttl_seconds: 300, components };
    },

    async action(gladys, { actionKey, service, config }) {
      logger.info(`onWidgetAction <- ${BIKE_STATUS_WIDGET}.${actionKey}`);
      if (actionKey === ACTIONS.REFRESH) {
        await service.refresh(gladys, { config });
        return tr(
          'Bike data refreshed.',
          'Données du vélo actualisées.',
          'Fahrraddaten aktualisiert.',
          'Datos de la bici actualizados.',
        );
      }
      throw new Error(`Unknown widget action: ${actionKey}`);
    },
  },
};

/** Ask the core to re-pull every widget now instead of waiting for the TTL. */
export function refreshWidgets(gladys) {
  for (const key of Object.keys(WIDGETS)) {
    gladys.requestWidgetRefresh(key);
  }
}
