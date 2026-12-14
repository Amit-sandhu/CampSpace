/*
 * BEGINNER GUIDE: src/lib/api.js
 * Small helper for talking to the CampSpace backend (server/index.js).
 * Syllabus topics visible here: Fetch API / async-await, Browser storage / JSON, error handling.
 *
 * In development, Vite forwards every /api/... request to the backend (see vite.config.js),
 * so BASE can stay empty. When the site is deployed somewhere else, set VITE_API_URL
 * (for example https://campspace-api.onrender.com) in your hosting settings.
 */

const BASE = (import.meta.env.VITE_API_URL || '').replace(/\/$/, '');

<<<<<<< HEAD
export const STORAGE_LOCATION_PRESETS = [
  'MySQL Cloud (campspace_db)',
  'Desktop/CampSpace',
  'Documents/CampSpace',
];

export function getStoredLocation(appKey) {
  try {
    return (
      localStorage.getItem(`campspace-location-${appKey}`) ||
      STORAGE_LOCATION_PRESETS[0]
    );
  } catch {
    return STORAGE_LOCATION_PRESETS[0];
  }
}

export function setStoredLocation(appKey, location) {
  try {
    localStorage.setItem(
      `campspace-location-${appKey}`,
      location || STORAGE_LOCATION_PRESETS[0],
    );
  } catch {
    // ignore storage errors
  }
}

// The backend identifies people by the email stored in the CampSpace login session.
export function currentUser() {
  try {
    const session = JSON.parse(
      localStorage.getItem('campspace_session') || 'null',
    );
=======
// The backend identifies people by the email stored in the CampSpace login session.
export function currentUser() {
  try {
    const session = JSON.parse(localStorage.getItem('campspace_session') || 'null');
>>>>>>> 8d62025f1099419805a127fa12a8132c45588cdd
    return (session && session.email) || 'guest';
  } catch {
    return 'guest';
  }
}

// api('/api/snippets')  or  api('/api/run', { method: 'POST', body: { ... } })
<<<<<<< HEAD
// Includes simple retry logic for transient network failures.
// Throws an Error. error.offline === true means the backend could not be reached at all.
export async function api(path, options = {}, legacyBody) {
  // Older apps call api(path, 'POST', body); newer ones call api(path, { method, body }).
  if (typeof options === 'string')
    options = { method: options.toUpperCase(), body: legacyBody };
  const {
    method = 'GET',
    body,
    timeoutMs = 45000,
    retries = method === 'GET' ? 1 : 0,
  } = options || {};
=======
// Throws an Error. error.offline === true means the backend could not be reached at all.
export async function api(path, { method = 'GET', body, timeoutMs = 45000 } = {}) {
>>>>>>> 8d62025f1099419805a127fa12a8132c45588cdd
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);

  let response;
  try {
    response = await fetch(BASE + path, {
      method,
      headers: {
        'Content-Type': 'application/json',
        'x-campspace-user': currentUser(),
      },
      body: body === undefined ? undefined : JSON.stringify(body),
      signal: controller.signal,
    });
  } catch (cause) {
<<<<<<< HEAD
    clearTimeout(timer);
    if (retries > 0) {
      await new Promise((r) => setTimeout(r, 300));
      return api(path, { method, body, timeoutMs, retries: retries - 1 });
    }
    const error = new Error(
      'Cannot reach the CampSpace backend. Is "npm run server" running?',
    );
=======
    const error = new Error('Cannot reach the CampSpace backend. Is "npm run server" running?');
>>>>>>> 8d62025f1099419805a127fa12a8132c45588cdd
    error.offline = true;
    throw error;
  } finally {
    clearTimeout(timer);
  }

  // A dev proxy with nothing behind it answers 500/502/504 with a non-JSON body.
  let data = null;
  try {
    data = await response.json();
  } catch {
<<<<<<< HEAD
    const error = new Error(
      'Cannot reach the CampSpace backend. Is "npm run server" running?',
    );
=======
    const error = new Error('Cannot reach the CampSpace backend. Is "npm run server" running?');
>>>>>>> 8d62025f1099419805a127fa12a8132c45588cdd
    error.offline = true;
    throw error;
  }

  if (!response.ok) {
<<<<<<< HEAD
    const error = new Error(
      data && data.error ? data.error : `Request failed (${response.status})`,
    );
=======
    const error = new Error(data && data.error ? data.error : `Request failed (${response.status})`);
>>>>>>> 8d62025f1099419805a127fa12a8132c45588cdd
    error.status = response.status;
    throw error;
  }
  return data;
}
