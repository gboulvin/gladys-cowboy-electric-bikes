// -----------------------------------------------------------------------------
// Client of the (unofficial) Cowboy cloud API, the one the Cowboy app and the
// Home Assistant integration (elsbrock/cowboy-ha) talk to.
//
// Sign-in returns the session in response headers (Access-Token, Uid, Client):
// they are kept in memory only, and the client signs in again when the session
// expires or is rejected (HTTP 401). Credentials and tokens are never logged.
// -----------------------------------------------------------------------------

const BASE_URL = 'https://app-api.cowboy.bike';
// Public application token, sent by every Cowboy client (see cowboy-ha).
const APP_TOKEN = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9';
const CLIENT_TYPE = 'HomeAssistant-App';
const TIMEOUT_MS = 30_000;

export class CowboyError extends Error {
  constructor(message, { status } = {}) {
    super(message);
    this.name = 'CowboyError';
    this.status = status;
  }
}

export class CowboyClient {
  constructor({ email, password }) {
    this.email = email;
    this.password = password;
    this.session = null;
    this.bikeId = null;
  }

  async #request(method, path, { body, auth } = {}) {
    const headers = {
      'content-type': 'application/json',
      'X-Cowboy-App-Token': APP_TOKEN,
      'Client-Type': CLIENT_TYPE,
    };
    if (auth) {
      headers['Access-Token'] = this.session.accessToken;
      headers.Uid = this.session.uid;
      headers.Client = this.session.client;
    }
    let response;
    try {
      response = await fetch(`${BASE_URL}${path}`, {
        method,
        headers,
        body: body === undefined ? undefined : JSON.stringify(body),
        signal: AbortSignal.timeout(TIMEOUT_MS),
      });
    } catch (err) {
      throw new CowboyError(`Cowboy API unreachable: ${err.message}`);
    }
    return response;
  }

  /** Sign in, remember the session and the bike of the account. */
  async login() {
    if (!this.email || !this.password) {
      throw new CowboyError('Cowboy email and password are required');
    }
    const response = await this.#request('POST', '/auth/sign_in', {
      body: { email: this.email, password: this.password },
    });
    if (!response.ok) {
      throw new CowboyError(`Cowboy sign-in refused (HTTP ${response.status})`, {
        status: response.status,
      });
    }
    this.session = {
      accessToken: response.headers.get('Access-Token'),
      uid: response.headers.get('Uid'),
      client: response.headers.get('Client'),
    };
    const json = await response.json();
    this.bikeId = json?.data?.bike?.id ?? this.bikeId;
    if (!this.session.accessToken || !this.bikeId) {
      throw new CowboyError('Unexpected Cowboy sign-in response');
    }
    return json;
  }

  async #get(path) {
    if (!this.session) {
      await this.login();
    }
    let response = await this.#request('GET', path, { auth: true });
    if (response.status === 401) {
      await this.login();
      response = await this.#request('GET', path, { auth: true });
    }
    if (!response.ok) {
      throw new CowboyError(`Cowboy API error on ${path} (HTTP ${response.status})`, {
        status: response.status,
      });
    }
    return response.json();
  }

  async getBike() {
    if (!this.bikeId) {
      await this.login();
    }
    return this.#get(`/bikes/${this.bikeId}`);
  }

  getTripsRecent() {
    return this.#get('/trips/recent');
  }

  getTripsHighlights() {
    return this.#get('/trips/highlights');
  }

  getReleases() {
    return this.#get('/releases');
  }
}
