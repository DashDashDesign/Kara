'use strict';
// Connects Kara to a platform's official MCP server with the user's own account (OAuth, no API key).
// 1. Finds where to sign in (the server publishes it), 2. registers Kara as an app, 3. the user signs in
// in the browser, 4. Kara keeps the access it is given in .oauth.json (next to .env, never shared) and
// talks to the platform's MCP server with it. No dependency.

const fs = require('node:fs');
const path = require('node:path');
const crypto = require('node:crypto');

const STORE = () => process.env.OAUTH_FILE || path.join(__dirname, '..', '.oauth.json');

// The platforms that have a connection like this. Only ImagineArt for now.
const PLATFORMS = {
  imagineart: { name: 'ImagineArt', mcp: 'https://mcp.imagine.art/mcp', scope: 'openid email mcp:tools' },
};

const b64url = (buf) => Buffer.from(buf).toString('base64url');

function readStore() {
  try { return JSON.parse(fs.readFileSync(STORE(), 'utf8')); } catch (err) { return {}; }
}
function writeStore(data) {
  fs.writeFileSync(STORE(), `${JSON.stringify(data, null, 2)}\n`, { mode: 0o600 });
}
function patch(id, values) {
  const all = readStore();
  all[id] = { ...(all[id] || {}), ...values };
  writeStore(all);
  return all[id];
}

async function getJson(url, init) {
  const res = await fetch(url, { signal: AbortSignal.timeout(20_000), ...init });
  const text = await res.text();
  let body = null;
  try { body = text ? JSON.parse(text) : null; } catch (err) { /* not JSON */ }
  return { res, body, text };
}

// Where to sign in: the server names its authorization server, which lists its addresses.
async function discover(id) {
  const p = PLATFORMS[id];
  const origin = new URL(p.mcp).origin;
  const { res, body } = await getJson(`${origin}/.well-known/oauth-protected-resource`);
  if (!res.ok || !body) throw new Error(`${p.name}: no sign-in information found`);
  const issuer = (body.authorization_servers || [])[0];
  if (!issuer) throw new Error(`${p.name}: no authorization server announced`);
  // The metadata sits under the issuer's own path, or (as here) on the MCP server itself.
  for (const url of [`${origin}/.well-known/oauth-authorization-server`, `${issuer.replace(/\/$/, '')}/.well-known/oauth-authorization-server`]) {
    const r = await getJson(url).catch(() => null);
    if (r && r.res.ok && r.body && r.body.authorization_endpoint) return { resource: body.resource || `${origin}/`, ...r.body };
  }
  throw new Error(`${p.name}: sign-in addresses not found`);
}

// Kara introduces itself once per return address (the server hands back a client_id).
async function register(id, meta, redirectUri) {
  const saved = readStore()[id];
  if (saved && saved.client && saved.client.redirectUri === redirectUri && saved.client.id) return saved.client.id;
  if (!meta.registration_endpoint) throw new Error(`${PLATFORMS[id].name} does not accept new apps`);
  const { res, body, text } = await getJson(meta.registration_endpoint, {
    method: 'POST',
    headers: { 'content-type': 'application/json' },
    body: JSON.stringify({
      client_name: 'Kara',
      redirect_uris: [redirectUri],
      grant_types: ['authorization_code', 'refresh_token'],
      response_types: ['code'],
      token_endpoint_auth_method: 'none',
    }),
  });
  if (!res.ok || !body || !body.client_id) throw new Error(`${PLATFORMS[id].name} refused the registration (${res.status}) ${text.slice(0, 200)}`);
  patch(id, { client: { id: body.client_id, redirectUri } });
  return body.client_id;
}

const pending = new Map(); // state -> { id, verifier, redirectUri, at }

// The address to send the user to.
async function begin(id, redirectUri) {
  const p = PLATFORMS[id];
  if (!p) throw new Error('Unknown platform');
  const meta = await discover(id);
  const clientId = await register(id, meta, redirectUri);
  const verifier = b64url(crypto.randomBytes(48));
  const state = b64url(crypto.randomBytes(18));
  for (const [k, v] of pending) if (Date.now() - v.at > 10 * 60_000) pending.delete(k);
  pending.set(state, { id, verifier, redirectUri, at: Date.now() });
  const u = new URL(meta.authorization_endpoint);
  u.search = new URLSearchParams({
    response_type: 'code',
    client_id: clientId,
    redirect_uri: redirectUri,
    scope: p.scope,
    state,
    code_challenge: b64url(crypto.createHash('sha256').update(verifier).digest()),
    code_challenge_method: 'S256',
    resource: meta.resource,
  }).toString();
  patch(id, { meta: { token: meta.token_endpoint, resource: meta.resource } });
  return u.toString();
}

function saveTokens(id, body) {
  if (!body || !body.access_token) throw new Error('No access received');
  return patch(id, {
    tokens: {
      access: body.access_token,
      refresh: body.refresh_token || (readStore()[id].tokens || {}).refresh || '',
      expires: Date.now() + (Number(body.expires_in) || 3600) * 1000,
    },
    connectedAt: new Date().toISOString(),
  });
}

async function tokenCall(id, form) {
  const s = readStore()[id] || {};
  const { res, body, text } = await getJson(s.meta.token, {
    method: 'POST',
    headers: { 'content-type': 'application/x-www-form-urlencoded', accept: 'application/json' },
    body: new URLSearchParams({ client_id: s.client.id, ...form }).toString(),
  });
  if (!res.ok) throw new Error(`${PLATFORMS[id].name} sign-in refused (${res.status}) ${(body && (body.error_description || body.error)) || text.slice(0, 160)}`);
  return body;
}

// The user comes back from the platform with a code.
async function finish(state, code) {
  const wait = pending.get(state);
  if (!wait) throw new Error('This sign-in link has expired, start again');
  pending.delete(state);
  const body = await tokenCall(wait.id, { grant_type: 'authorization_code', code, redirect_uri: wait.redirectUri, code_verifier: wait.verifier });
  saveTokens(wait.id, body);
  return wait.id;
}

async function accessToken(id) {
  const t = (readStore()[id] || {}).tokens;
  if (!t) throw new Error(`${PLATFORMS[id].name} is not connected`);
  if (t.expires - Date.now() > 60_000) return t.access;
  if (!t.refresh) { disconnect(id); throw new Error(`${PLATFORMS[id].name}: the connection ran out, connect again`); }
  const body = await tokenCall(id, { grant_type: 'refresh_token', refresh_token: t.refresh });
  return saveTokens(id, body).tokens.access;
}

function disconnect(id) {
  const all = readStore();
  if (all[id]) { delete all[id].tokens; delete all[id].connectedAt; writeStore(all); }
}

function status(id) {
  const s = readStore()[id] || {};
  return { id, name: PLATFORMS[id].name, connected: Boolean(s.tokens), since: s.connectedAt || null };
}

// ---- A small MCP client (the "Streamable HTTP" way: one POST per message, answer as JSON or as an event stream) ----

function parseAnswer(text, type) {
  if (/text\/event-stream/.test(type)) {
    const out = [];
    for (const block of text.split(/\r?\n\r?\n/)) {
      const data = block.split(/\r?\n/).filter((l) => l.startsWith('data:')).map((l) => l.slice(5).trim()).join('\n');
      if (data) { try { out.push(JSON.parse(data)); } catch (err) { /* skip */ } }
    }
    return out;
  }
  try { const j = JSON.parse(text); return Array.isArray(j) ? j : [j]; } catch (err) { return []; }
}

async function session(id) {
  const p = PLATFORMS[id];
  const token = await accessToken(id);
  let sid = '';
  let n = 0;
  async function post(message, wait = true) {
    const res = await fetch(p.mcp, {
      method: 'POST',
      signal: AbortSignal.timeout(300_000),
      headers: {
        authorization: `Bearer ${token}`,
        'content-type': 'application/json',
        accept: 'application/json, text/event-stream',
        'mcp-protocol-version': '2025-06-18',
        ...(sid ? { 'mcp-session-id': sid } : {}),
      },
      body: JSON.stringify(message),
    });
    if (res.headers.get('mcp-session-id')) sid = res.headers.get('mcp-session-id');
    const text = await res.text();
    if (res.status === 401) { disconnect(id); throw new Error(`${p.name}: the connection was refused, connect again`); }
    if (!res.ok) throw new Error(`${p.name} answered ${res.status}: ${text.slice(0, 200)}`);
    if (!wait) return null;
    const hit = parseAnswer(text, res.headers.get('content-type') || '').find((m) => m.id === message.id);
    if (!hit) throw new Error(`${p.name}: no answer`);
    if (hit.error) throw new Error(`${p.name}: ${hit.error.message || JSON.stringify(hit.error)}`);
    return hit.result;
  }
  const call = (method, params) => post({ jsonrpc: '2.0', id: ++n, method, params });
  await call('initialize', { protocolVersion: '2025-06-18', capabilities: {}, clientInfo: { name: 'Kara', version: '1' } });
  await post({ jsonrpc: '2.0', method: 'notifications/initialized' }, false);
  return {
    tools: async () => {
      const all = [];
      let cursor;
      do {
        const r = await call('tools/list', cursor ? { cursor } : {});
        all.push(...(r.tools || []));
        cursor = r.nextCursor;
      } while (cursor);
      return all;
    },
    callTool: (name, args) => call('tools/call', { name, arguments: args || {} }),
  };
}

async function listTools(id) { return (await session(id)).tools(); }
async function callTool(id, name, args) { return (await session(id)).callTool(name, args); }

module.exports = { PLATFORMS, begin, finish, status, disconnect, listTools, callTool, accessToken, parseAnswer };
