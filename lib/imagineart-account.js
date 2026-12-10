'use strict';
// ImagineArt through the user's own account (official MCP connection, see mcp-oauth.js) instead of an API key.
// The credits are those of the account's plan. Same shape as the other providers' clients: ping, queue, job, balance.
// Names, formats and sizes below come from the server's own tool description (read 10 Dec 2026).
// Reference images are not sent yet (the account's upload needs a separate step).

const oauth = require('./mcp-oauth');
const { pickRatio } = require('./providers');

const ID = 'imagineart';
const PREFIX = 'imagineart:a.';

const { ACCOUNT_MODELS } = require('./imagineart-models');

const connected = () => oauth.status(ID).connected;
const text = (r) => ((r && r.content) || []).map((c) => c.text).filter(Boolean).join(' ').slice(0, 300);
const assetOf = (r) => ((r && r.structuredContent && r.structuredContent.assets) || [])[0];

let org = '';
async function orgId() {
  if (org) return org;
  const r = await oauth.callTool(ID, 'select_organization', {});
  const list = (r.structuredContent && r.structuredContent.organizations) || [];
  const mine = list.find((o) => o.isCurrent) || list.find((o) => o.isPrimary) || list[0];
  if (!mine) throw new Error('ImagineArt: no organization found on this account.');
  org = mine.id;
  return org;
}

async function tool(name, args) {
  let r;
  try {
    r = await oauth.callTool(ID, name, args);
  } catch (err) {
    if (/not connected|connect again/.test(err.message)) org = '';
    throw err;
  }
  if (r && r.isError) throw new Error(`ImagineArt: ${text(r) || 'the account refused this request'}`);
  return r;
}

function client() {
  return {
    ping: async () => (connected()
      ? { ok: true, mode: ID, url: 'https://mcp.imagine.art', device: 'ImagineArt (account)' }
      : { ok: false, mode: ID, code: 'nokey', error: 'ImagineArt account not connected.' }),

    // Credits as the API counts them (0.003 $ each, shared with the API key balance); the display shows them divided by 100.
    async balance() {
      if (!connected()) return { error: 'nokey' };
      try {
        const r = await tool('get_balance', { org_id: await orgId() });
        const s = r.structuredContent || {};
        return Number.isFinite(s.current) ? { amount: s.current, unit: 'credits', account: true, plan: s.plan } : { error: 'http' };
      } catch (err) {
        return { error: 'http' };
      }
    },

    async queue(ask) {
      if (!connected()) throw new Error('Connect your ImagineArt account first (Balance and keys window).');
      const m = Object.prototype.hasOwnProperty.call(ACCOUNT_MODELS, ask.model) ? ACCOUNT_MODELS[ask.model] : null;
      if (!m) throw new Error(`ImagineArt does not offer ${ask.model} through the account in Kara.`);
      const args = { prompt: ask.prompt, model: m.name, aspect_ratio: pickRatio(m.ratios, ask.width, ask.height), org_id: await orgId() };
      if (m.res) args.resolution = (m.res.find(([id]) => id === String(ask.resolution || '').toLowerCase()) || m.res[0])[1];
      if (m.quality) args.quality = m.quality;
      const r = await tool('generate_image', args);
      const asset = assetOf(r);
      if (!asset || !asset.id) throw new Error(`ImagineArt did not start the image: ${text(r)}`);
      return `${PREFIX}${asset.id}`;
    },

    async job(jobId) {
      const id = String(jobId).slice(PREFIX.length);
      if (!String(jobId).startsWith(PREFIX) || !/^[A-Za-z0-9-]{8,80}$/.test(id)) return { status: 'error', urls: [], error: 'Unknown ImagineArt request.' };
      let r;
      try {
        r = await tool('fetch_status', { id, org_id: await orgId() });
      } catch (err) {
        if (/not connected|connect again|refused/.test(err.message)) return { status: 'error', urls: [], error: err.message };
        return { status: 'queued', urls: [], error: null };
      }
      const a = assetOf(r) || {};
      if (a.status === 'complete') {
        const url = a.mediaUrl;
        return /^https:\/\//.test(url || '') ? { status: 'done', urls: [url], error: null } : { status: 'error', urls: [], error: 'ImagineArt finished without an image.' };
      }
      if (a.status === 'error' || a.status === 'failed') return { status: 'error', urls: [], error: `ImagineArt could not generate this image${text(r) ? `: ${text(r)}` : '.'}` };
      return { status: a.status === 'generating' ? 'running' : 'queued', urls: [], error: null };
    },
  };
}

module.exports = { client, connected, ACCOUNT_MODELS, PREFIX };
