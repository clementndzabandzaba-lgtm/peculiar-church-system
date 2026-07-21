const BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:4000/api';

// Registered by AuthContext so any request anywhere in the app can trigger a
// logout + redirect the moment a token is rejected (expired, revoked, or the
// account was deactivated/deleted mid-session), instead of every call site
// having to special-case 401s itself.
let unauthorizedHandler = null;
export function setUnauthorizedHandler(fn) {
  unauthorizedHandler = fn;
}

async function request(path, { method = 'GET', body, token } = {}) {
  const headers = { 'Content-Type': 'application/json' };
  if (token) headers.Authorization = `Bearer ${token}`;

  const res = await fetch(`${BASE_URL}${path}`, {
    method,
    headers,
    body: body ? JSON.stringify(body) : undefined,
  });

  if (res.status === 204) return null;

  const data = await res.json().catch(() => null);
  if (!res.ok) {
    if (res.status === 401 && !path.startsWith('/auth') && unauthorizedHandler) {
      unauthorizedHandler();
    }
    const error = new Error(data?.error || `Request failed with status ${res.status}`);
    error.status = res.status;
    throw error;
  }
  return data;
}

export const api = {
  get: (path, token) => request(path, { token }),
  post: (path, body, token) => request(path, { method: 'POST', body, token }),
  put: (path, body, token) => request(path, { method: 'PUT', body, token }),
  del: (path, token) => request(path, { method: 'DELETE', token }),
};

export const ASSET_BASE_URL = BASE_URL.replace(/\/api$/, '');

export function assetUrl(path) {
  if (!path) return '';
  return path.startsWith('http') ? path : `${ASSET_BASE_URL}${path}`;
}

export async function uploadFile(file, token) {
  const form = new FormData();
  form.append('file', file);
  const res = await fetch(`${BASE_URL}/uploads`, {
    method: 'POST',
    headers: { Authorization: `Bearer ${token}` },
    body: form,
  });
  const data = await res.json().catch(() => null);
  if (!res.ok) {
    if (res.status === 401 && unauthorizedHandler) unauthorizedHandler();
    const error = new Error(data?.error || `Upload failed with status ${res.status}`);
    error.status = res.status;
    throw error;
  }
  return data.url;
}

// Unauthenticated — used for the registration profile picture, before an
// account (and therefore a token) exists.
export async function uploadPublicFile(file) {
  const form = new FormData();
  form.append('file', file);
  const res = await fetch(`${BASE_URL}/public/upload-avatar`, {
    method: 'POST',
    body: form,
  });
  const data = await res.json().catch(() => null);
  if (!res.ok) {
    const error = new Error(data?.error || `Upload failed with status ${res.status}`);
    error.status = res.status;
    throw error;
  }
  return data.url;
}
