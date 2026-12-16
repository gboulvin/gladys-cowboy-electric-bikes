// Pure helpers turning the raw Cowboy payloads into the values the integration
// publishes. Same formulas as the Home Assistant integration.

const num = (value) => {
  if (typeof value === 'boolean' || value === null || value === undefined || value === '') {
    return null;
  }
  const n = Number(value);
  return Number.isFinite(n) ? n : null;
};

function fullBatteryRange(bike) {
  if (bike.last_ride_mode == null || !Array.isArray(bike.autonomies)) {
    return null;
  }
  for (const autonomy of bike.autonomies) {
    if (autonomy?.ride_mode === bike.last_ride_mode) {
      const range = num(autonomy.full_battery_range);
      if (range !== null) {
        return range;
      }
    }
  }
  return null;
}

/** Estimated remaining range, in km. */
export function remainingRange(bike) {
  const charge = num(bike.battery_state_of_charge);
  const full = fullBatteryRange(bike) ?? num(bike.autonomy);
  return charge === null || full === null ? null : (charge / 100) * full;
}

/** Battery health, in percent. */
export function batteryHealth(bike) {
  const current = num(bike.autonomy);
  const full = fullBatteryRange(bike);
  return current === null || full === null || full <= 0 ? null : (current / full) * 100;
}

/** The values of a bike snapshot, `null` when the API does not give one. */
export function parseBike(bike) {
  const round = (v) => (v === null ? null : Math.round(v));
  return {
    id: String(bike.id ?? ''),
    nickname: bike.nickname || null,
    battery: round(num(bike.battery_state_of_charge)),
    range: round(remainingRange(bike)),
    health: round(batteryHealth(bike)),
    // Distance in km, duration in seconds (as served by the API).
    totalDistance: round(num(bike.total_distance)),
    totalDuration: round(num(bike.total_duration)),
    seenAt: bike.seen_at ?? null,
    address: bike.position?.address ?? null,
    latitude: num(bike.position?.latitude),
    longitude: num(bike.position?.longitude),
    firmware: bike.firmware_version ?? null,
  };
}

/** A recent trip: distance in km, duration in seconds. */
export function parseTrip(trip) {
  if (!trip || typeof trip !== 'object') {
    return null;
  }
  return {
    id: String(trip.id ?? trip.ended_at ?? ''),
    title: trip.title ?? null,
    distance: num(trip.distance),
    duration: num(trip.moving_time),
    endedAt: trip.ended_at ?? null,
  };
}

/** Distance ridden today (km) from the `/trips/highlights` list. */
export function todayDistance(highlights) {
  if (!Array.isArray(highlights)) {
    return null;
  }
  const entry = highlights.find((h) => h?.type === 'today_highlight');
  return num(entry?.payload?.distance);
}
