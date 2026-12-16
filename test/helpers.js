// Fake Cowboy cloud: a replacement of globalThis.fetch, no network.
export const BIKE = {
  id: 4242,
  nickname: 'Mon Cowboy',
  battery_state_of_charge: 80,
  autonomy: 60,
  last_ride_mode: 'eco',
  autonomies: [{ ride_mode: 'eco', full_battery_range: 75 }],
  total_distance: 1234.4,
  total_duration: 360000,
  seen_at: '2026-12-16T10:00:00Z',
  position: { latitude: 48.85, longitude: 2.35, address: '1 rue de Rivoli, Paris' },
  firmware_version: '1.2.3',
};

export function fakeCowboy(state = {}) {
  const cloud = {
    bike: { ...BIKE },
    trips: [{ id: 1, title: 'Morning', distance: 5.25, moving_time: 900, ended_at: 'x' }],
    highlights: [{ type: 'today_highlight', payload: { distance: 5.25 } }],
    signIns: 0,
    rejectNext: false,
    calls: [],
    ...state,
  };
  cloud.fetch = async (url, init) => {
    const path = new URL(url).pathname;
    cloud.calls.push({ method: init.method, path, headers: init.headers });
    const json = (body, headers = {}) => ({
      ok: true,
      status: 200,
      headers: new Headers(headers),
      json: async () => body,
    });
    if (path === '/auth/sign_in') {
      cloud.signIns += 1;
      if (cloud.badPassword) return { ok: false, status: 401, headers: new Headers() };
      return json(
        { data: { bike: { id: cloud.bike.id } } },
        { 'Access-Token': `tok${cloud.signIns}`, Uid: 'u', Client: 'c' },
      );
    }
    if (cloud.rejectNext) {
      cloud.rejectNext = false;
      return { ok: false, status: 401, headers: new Headers() };
    }
    if (path === `/bikes/${cloud.bike.id}`) return json(cloud.bike);
    if (path === '/trips/recent') return json({ trips: cloud.trips });
    if (path === '/trips/highlights') return json(cloud.highlights);
    return { ok: false, status: 404, headers: new Headers() };
  };
  return cloud;
}
