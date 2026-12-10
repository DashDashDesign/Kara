'use strict';
// Kara: tiny local server. No dependencies, Node 18 or newer.
// It serves the web page and talks to your ComfyUI.

const http = require('node:http');
const { spawn } = require('node:child_process');
const fs = require('node:fs');
const fsp = require('node:fs/promises');
const path = require('node:path');
const { Readable } = require('node:stream');
const crypto = require('node:crypto');

const env = require('./lib/env');
const keyfile = require('./lib/keyfile');

env.load(); // reads .env (API key, mode) before anything else

const comfy = require('./lib/comfy');
const limits = require('./lib/limits');
const more = require('./lib/providers');
const install = require('./lib/install');
const updater = require('./lib/update');
const { buildPrompt, PACK_LAYOUT, packOptions, packCounts } = require('./lib/prompt');
const mcpb = require('./lib/mcpb');
const mcpOauth = require('./lib/mcp-oauth');
const custom = require('./lib/custom');
const { resolveSize, refModeOf, packRefs, engineOf } = require('./lib/models');

const PORT = Number(process.env.PORT || 3210);
const ROOT = __dirname;
const PUBLIC = path.join(ROOT, 'public');
const WORKFLOWS = path.join(ROOT, 'workflows');
const DEFAULT_WORKFLOW = process.env.WORKFLOW || 'zimage_turbo_t2i.api.json';

const MIME = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.svg': 'image/svg+xml',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.webp': 'image/webp',
  '.ico': 'image/x-icon',
  '.webmanifest': 'application/manifest+json',
};

async function readJson(file) {
  return JSON.parse(await fsp.readFile(file, 'utf8'));
}

function send(res, status, data) {
  const body = JSON.stringify(data);
  res.writeHead(status, { 'content-type': 'application/json; charset=utf-8', 'cache-control': 'no-store' });
  res.end(body);
}

function readBody(req) {
  return new Promise((resolve, reject) => {
    let size = 0;
    const chunks = [];
    req.on('data', (c) => {
      size += c.length;
      if (size > 40_000_000) {
        reject(new Error('Request too large'));
        req.destroy();
        return;
      }
      chunks.push(c);
    });
    req.on('end', () => {
      try {
        const text = Buffer.concat(chunks).toString('utf8');
        resolve(text ? JSON.parse(text) : {});
      } catch (err) {
        reject(new Error('Invalid JSON'));
      }
    });
    req.on('error', reject);
  });
}

async function listWorkflows() {
  const files = await fsp.readdir(WORKFLOWS);
  return files.filter((f) => f.endsWith('.api.json')).sort();
}

async function loadWorkflow(name) {
  const safe = path.basename(name || DEFAULT_WORKFLOW);
  if (!safe.endsWith('.api.json')) throw new Error('Unknown workflow.');
  return readJson(path.join(WORKFLOWS, safe));
}

function randomSeed() {
  return Math.floor(Math.random() * 2 ** 32);
}


// The .env line that holds each provider's key. Comfy Cloud and Comfy Router take the same Comfy key (platform.comfy.org).
const KEY_NAMES = { cloud: 'COMFY_CLOUD_API_KEY', router: 'COMFY_CLOUD_API_KEY', magnific: 'MAGNIFIC_API_KEY', kie: 'KIE_API_KEY', fal: 'FAL_KEY', ...Object.fromEntries(more.IDS.map((p) => [p, more.SPECS[p].env])) };

// Provider settings as the page may see them: which provider, and whether a key is saved. Never the key itself.
function settingsInfo() {
  return {
    editable: true,
    byok: false,
    provider: comfy.mode(),
    providers: comfy.PROVIDERS,
    comfyUrl: (process.env.COMFY_URL || 'http://127.0.0.1:8188').trim(),
    comfyDir: (process.env.COMFY_DIR || '').trim(),
    hasHfToken: !!(process.env.HF_TOKEN || '').trim(),
    hasKey: Object.fromEntries(Object.entries(KEY_NAMES).map(([p, name]) => [p, !!(process.env[name] || '').trim() || (p === 'imagineart' && mcpOauth.status('imagineart').connected)])),
    // Providers connected with the user's own account instead of a key.
    accounts: { imagineart: mcpOauth.status('imagineart').connected },
    // A real API key is saved (hasKey also counts a connected account).
    ownKey: { imagineart: !!(process.env.IMAGINEART_API_KEY || '').trim() },
  };
}

// Only a page opened on this computer may change things: another website open in the same browser
// must not be able to start paid generations or rewrite .env. The browser always sends Host,
// and sends Origin on cross-site posts.
const LOCAL_HOSTS = new Set(['localhost', '127.0.0.1', '[::1]']);
function fromThisComputer(req) {
  const hostName = (h) => {
    try {
      return new URL(`http://${h}`).hostname;
    } catch (err) {
      return '';
    }
  };
  if (!LOCAL_HOSTS.has(hostName(req.headers.host || ''))) return false;
  const origin = req.headers.origin;
  if (!origin) return true;
  try {
    return LOCAL_HOSTS.has(new URL(origin).hostname);
  } catch (err) {
    return false;
  }
}

// Prompt from the menus; size from the sheet layout, or from "advanced render" when set.
async function promptAndSize(body) {
  const [options, models] = await Promise.all([readJson(path.join(ROOT, 'data', 'options.json')), readJson(path.join(ROOT, 'data', 'models.json')).then(custom.merge)]);
  // The face drawing as a guide, on a model whose ComfyUI engine has a ControlNet workflow (models.json, "guideWorkflow"):
  // the drawing steers the image itself, so the picture is a head and shoulders portrait in the drawing's proportions.
  const guideEngine = engineOf(models, body.model, comfy.mode()).engine;
  const guideWorkflow = body.guide && guideEngine && guideEngine.guideWorkflow ? guideEngine.guideWorkflow : null;
  if (guideWorkflow) {
    body = { ...body, guide: undefined, selection: { ...(body.selection || {}), layout: 'portrait' }, render: body.render ? { ...body.render, ratio: 'auto' } : body.render };
  }
  const refMode = refModeOf(models, body, comfy.mode());
  const packed = packRefs(models, body, comfy.mode());
  // Face export pack: a face-only prompt as if the face drawings were sent as reference images, whatever the model takes.
  const pack = PACK_LAYOUT[body.pack] ? body.pack : null;
  const built = pack
    ? buildPrompt(packOptions(options), { ...(body.selection || {}), layout: PACK_LAYOUT[pack] }, body.extra, null, packCounts(pack))
    : buildPrompt(options, body.selection, body.extra, refMode, packed.counts);
  const size = resolveSize(models, body.model, comfy.mode(), body.render, built.width, built.height);
  // A model that runs in ComfyUI may bring its own workflow (models.json, engine "workflow").
  const m = models.models.find((x) => x.id === size.model);
  const engine = m && m.engines ? m.engines[comfy.mode()] : null;
  // With reference images, the engine's editing workflow when it has one.
  const workflow = guideWorkflow || (engine && packed.refs.length && engine.editWorkflow ? engine.editWorkflow : engine && engine.workflow ? engine.workflow : null);
  return { prompt: built.prompt, width: size.width, height: size.height, resolution: size.resolution, model: size.model, refs: packed.refs, workflow, guided: !!guideWorkflow };
}

async function handleApi(req, res, url) {
  const route = url.pathname;

  if (req.method === 'GET' && route === '/api/config') {
    const [options, presets, models, workflows] = await Promise.all([
      readJson(path.join(ROOT, 'data', 'options.json')),
      readJson(path.join(ROOT, 'data', 'presets.json')),
      readJson(path.join(ROOT, 'data', 'models.json')).then(custom.merge),
      listWorkflows(),
    ]);
    // The version number of package.json, shown in About (read each time: an update changes it).
    const pkg = await readJson(path.join(ROOT, 'package.json')).catch(() => ({}));
    return send(res, 200, { options, presets, models, settings: settingsInfo(), workflows, defaultWorkflow: DEFAULT_WORKFLOW, comfyUrl: comfy.base(), mode: comfy.mode(), version: pkg.version || '', mcpFile: path.join(ROOT, 'mcp.js'), mcpNode: process.execPath });
  }

  // The Claude Desktop extension, made from this very copy of Kara (so it always matches), for the MCP window's download button.
  if (req.method === 'GET' && route === '/api/mcpb') {
    const made = mcpb.build(ROOT);
    res.writeHead(200, { 'content-type': 'application/octet-stream', 'content-disposition': 'attachment; filename="Kara.mcpb"', 'content-length': made.bytes.length, 'cache-control': 'no-store' });
    return res.end(made.bytes);
  }

  if (req.method === 'GET' && route === '/api/status') {
    return send(res, 200, await comfy.ping());
  }

  // Models you add yourself from the page of a model at fal (lib/custom.js). Saved in user/custom-models.json.
  if (route === '/api/custom-models' && req.method === 'GET') return send(res, 200, { models: custom.load().map((m) => ({ id: m.id, name: m.name, endpoint: m.endpoint, provider: m.provider || 'fal' })) });
  if (route === '/api/custom-models/inspect' && req.method === 'POST') {
    const body = await readBody(req);
    try {
      const base = await readJson(path.join(ROOT, 'data', 'models.json'));
      const r = await custom.inspect(body.url, base.ratios.map((x) => x.id));
      return send(res, 200, { endpoint: r.endpoint, name: r.name, creator: r.creator, summary: r.summary, found: r.found });
    } catch (err) {
      if (err instanceof custom.Problem) return send(res, 200, { error: err.message, detail: err.detail || '' });
      throw err;
    }
  }
  if (route === '/api/custom-models' && req.method === 'POST') {
    const body = await readBody(req);
    try {
      const base = await readJson(path.join(ROOT, 'data', 'models.json'));
      // Read again on the server: the page only sends the address, the name and the maker.
      const r = await custom.inspect(body.url, base.ratios.map((x) => x.id));
      const entry = custom.add({ endpoint: r.endpoint, name: body.name || r.name, creator: body.creator || r.creator, found: r.found });
      return send(res, 200, { ok: true, id: entry.id });
    } catch (err) {
      if (err instanceof custom.Problem) return send(res, 200, { error: err.message, detail: err.detail || '' });
      throw err;
    }
  }
  if (route === '/api/custom-models/catalog' && req.method === 'GET') return send(res, 200, { models: await custom.catalog().catch(() => []) });
  if (route === '/api/custom-models/remove' && req.method === 'POST') {
    const body = await readBody(req);
    return send(res, 200, { ok: custom.remove(String(body.id || '')) });
  }
  // One image to see whether the model works with your key: it becomes its preview, with the time and the price.
  // It costs what one image costs.
  if (route === '/api/custom-models/test' && req.method === 'POST') {
    const body = await readBody(req);
    const m = custom.load().find((x) => x.id === body.id);
    if (!m) return send(res, 200, { ok: false, error: 'unknown' });
    const provider = m.provider || 'fal';
    const key = custom.keyOf(provider);
    if (!key) return send(res, 200, { ok: false, error: 'nokeyp', detail: custom.PROVIDERS[provider].name });
    const client = provider === 'fal' ? require('./lib/fal').client({ key, queue: process.env.FAL_QUEUE_URL, api: process.env.FAL_API_URL })
      : provider === 'router' ? require('./lib/router').client({ key, api: process.env.COMFY_ROUTER_URL || undefined })
        : more.client(provider, { key, api: process.env[more.SPECS[provider].urlEnv] });
    try {
      const started = Date.now();
      const id = await client.queue({ prompt: 'studio portrait photo of a woman with wavy brown hair, white shirt, neutral grey background, head and shoulders', seed: randomSeed(), width: 1024, height: 1024, model: m.id, resolution: m.resolutions[0].id, refs: [] });
      for (let i = 0; i < 120; i++) {
        await new Promise((r) => setTimeout(r, 1000));
        const j = await client.job(id);
        if (j.status === 'error') return send(res, 200, { ok: false, error: 'failed', detail: j.error });
        if (j.status !== 'done') continue;
        const inline = j.inline && j.inline[0];
        if (!j.urls.length && !inline) return send(res, 200, { ok: false, error: 'noimage' });
        const seconds = (Date.now() - started) / 1000;
        // Some models send the image itself instead of a link.
        const out = inline ? new Response(Buffer.from(inline.data, 'base64'), { headers: { 'content-type': inline.type } }) : await fetch(j.urls[0], { signal: AbortSignal.timeout(60000) });
        const image = Buffer.from(await out.arrayBuffer());
        if (!out.ok || !image.length || image.length > 30e6) return send(res, 200, { ok: false, error: 'noimage' });
        const type = out.headers.get('content-type') || '';
        const ext = type.includes('jpeg') ? 'jpg' : type.includes('webp') ? 'webp' : 'png';
        // Only fal gives a price per call; WaveSpeed's base price is already kept with the model.
        const usd = provider === 'fal' ? custom.costOf(await client.price(m.endpoint), j.mp) : null;
        return send(res, 200, { ok: true, test: custom.setTest(m.id, { image, ext, seconds, usd }) });
      }
      return send(res, 200, { ok: false, error: 'slow' });
    } catch (err) {
      return send(res, 200, { ok: false, error: 'failed', detail: err.message });
    }
  }
  if (route === '/api/custom-models/preview' && req.method === 'GET') {
    const wanted = new URL(req.url, 'http://localhost').searchParams.get('id');
    const file = custom.previewFile(custom.load().find((x) => x.id === wanted));
    const image = file && (await fsp.readFile(file).catch(() => null));
    if (!image) return send(res, 404, { error: 'No preview.' });
    res.writeHead(200, { 'content-type': file.endsWith('.jpg') ? 'image/jpeg' : file.endsWith('.webp') ? 'image/webp' : 'image/png', 'cache-control': 'no-cache' });
    return res.end(image);
  }

  if (req.method === 'POST' && route === '/api/preview') {
    const body = await readBody(req);
    const { prompt, width, height, guided } = await promptAndSize(body);
    return send(res, 200, { prompt, width, height, guided });
  }

  if (req.method === 'POST' && route === '/api/generate') {
    const body = await readBody(req);
    const made = await promptAndSize(body);
    const { width, height, resolution, model, refs, workflow: own, guided } = made;
    // A prompt longer than the model takes is cut, and the page is told.
    const fitted = limits.fit(made.prompt, comfy.mode(), model);
    const prompt = fitted.prompt;
    const seed = Number.isInteger(body.seed) && body.seed >= 0 ? body.seed : randomSeed();
    const template = await loadWorkflow(own || body.workflow);
    // A ComfyUI workflow that takes images: they are sent to ComfyUI first, then wired in by name.
    const images = comfy.takesImages(template) ? await comfy.uploadImages(refs) : [];
    const [guide] = guided && typeof body.guide === 'string' ? await comfy.uploadImages([body.guide]) : [];
    if (guided && !guide) return send(res, 400, { error: 'The face drawing did not arrive.' });
    // The ControlNet strength from the page's slider, kept between 0.2 and 0.9.
    const asked = Number(body.guideStrength);
    const guideStrength = guided && Number.isFinite(asked) ? Math.min(0.9, Math.max(0.2, asked)) : undefined;
    const workflow = comfy.inject(template, { prompt, seed, width, height, model, resolution, refs, images, guide, guideStrength });
    const promptId = await comfy.queue(workflow);
    return send(res, 200, { promptId, seed, prompt, width, height, ...(fitted.cut ? { trimmed: { from: fitted.from, to: fitted.to, max: fitted.max } } : {}) });
  }

  if (req.method === 'GET' && route === '/api/job') {
    const id = url.searchParams.get('id') || '';
    if (!id) return send(res, 400, { error: 'Missing id.' });
    const result = await comfy.job(id);
    result.images = result.images.map((img) => ({
      ...img,
      url: `/api/image?${new URLSearchParams({ filename: img.filename, subfolder: img.subfolder, type: img.type, provider: comfy.mode() })}`,
    }));
    return send(res, 200, result);
  }

  if (req.method === 'GET' && route === '/api/image') {
    const filename = url.searchParams.get('filename') || '';
    if (!filename || filename.includes('..')) return send(res, 400, { error: 'Bad filename.' });
    const upstream = await comfy.view({
      filename,
      subfolder: url.searchParams.get('subfolder') || '',
      type: url.searchParams.get('type') || 'output',
    });
    if (!upstream.ok) return send(res, upstream.status, { error: 'Image not found in ComfyUI.' });
    res.writeHead(200, {
      'content-type': upstream.headers.get('content-type') || 'image/png',
      'cache-control': 'private, max-age=3600',
    });
    return Readable.fromWeb(upstream.body).pipe(res);
  }

  if (req.method === 'GET' && route === '/api/settings') return send(res, 200, settingsInfo());

  if (req.method === 'GET' && route === '/api/balance') {
    const provider = url.searchParams.get('provider') || comfy.mode();
    return send(res, 200, { provider, ...(await comfy.balance(provider)) });
  }

  if (req.method === 'POST' && route === '/api/settings') {
    const body = await readBody(req);
    const provider = comfy.PROVIDERS.includes(body.provider) ? body.provider : null;
    if (!provider) return send(res, 400, { error: 'Unknown provider.' });
    // Saves the key (and the ComfyUI address); the provider itself is chosen for each generation by the page.
    const updates = {};
    if (provider === 'local' && body.comfyUrl) {
      let u;
      try {
        u = new URL(String(body.comfyUrl));
      } catch (err) {
        return send(res, 400, { error: 'This ComfyUI address is not valid.' });
      }
      if (!/^https?:$/.test(u.protocol)) return send(res, 400, { error: 'This ComfyUI address is not valid.' });
      updates.COMFY_URL = u.origin;
    }
    if (provider === 'local' && typeof body.comfyDir === 'string') {
      const dir = body.comfyDir.trim();
      if (dir && (!path.isAbsolute(dir) || dir.length > 400 || /[\r\n]/.test(dir))) return send(res, 400, { error: 'This folder is not valid: give the full path of the ComfyUI folder.' });
      updates.COMFY_DIR = dir;
    }
    // The Hugging Face token (read only), for the model files behind a licence: saved, never sent back.
    if (provider === 'local' && typeof body.hfToken === 'string' && body.hfToken.trim()) {
      const tok = body.hfToken.trim();
      if (tok.length > 300 || /\s/.test(tok)) return send(res, 400, { error: 'This Hugging Face token does not look right.' });
      updates.HF_TOKEN = tok;
    }
    const key = typeof body.key === 'string' ? body.key.trim() : '';
    if (key) {
      if (key.length > 300 || /\s/.test(key)) return send(res, 400, { error: 'This key does not look right.' });
      if (KEY_NAMES[provider]) updates[KEY_NAMES[provider]] = key;
    }
    // "Forget my key": empties the key line, for example before lending the computer.
    if (body.forget === true && !key) {
      if (KEY_NAMES[provider]) updates[KEY_NAMES[provider]] = '';
      if (provider === 'local') updates.HF_TOKEN = '';
    }
    env.save(updates);
    return send(res, 200, settingsInfo());
  }

  // Key file: the keys of .env locked with a password (lib/keyfile.js), to take them to another computer.
  // Locked and opened here, so the keys themselves never reach the page. Comfy Cloud and Comfy Router share
  // one key: it travels as "router", the name the website uses too.
  const FILE_PROVIDERS = Object.keys(KEY_NAMES).filter((p) => p !== 'cloud');
  if (req.method === 'POST' && route === '/api/keys/export') {
    const body = await readBody(req);
    const wanted = Array.isArray(body.providers) ? body.providers : FILE_PROVIDERS;
    const keys = {};
    for (const p of FILE_PROVIDERS) {
      const key = (process.env[KEY_NAMES[p]] || '').trim();
      if (key && wanted.includes(p)) keys[p] = key;
    }
    if (!Object.keys(keys).length) return send(res, 400, { error: 'No key to export.', code: 'nokeys' });
    try {
      return send(res, 200, { file: await keyfile.lock(keys, body.password), providers: Object.keys(keys) });
    } catch (err) {
      return send(res, 400, { error: err.message, code: err.code });
    }
  }
  if (req.method === 'POST' && route === '/api/keys/import') {
    const body = await readBody(req);
    let opened;
    try {
      opened = await keyfile.unlock(body.file, body.password);
    } catch (err) {
      return send(res, 400, { error: err.message, code: err.code });
    }
    const updates = {};
    const imported = [];
    for (const p of FILE_PROVIDERS) {
      if (!opened.keys[p]) continue;
      updates[KEY_NAMES[p]] = opened.keys[p];
      imported.push(p);
    }
    env.save(updates);
    return send(res, 200, { imported, settings: settingsInfo() });
  }

  // Model files for ComfyUI on this computer: what is missing, and downloading it.
  if (req.method === 'GET' && route === '/api/local/models') {
    return send(res, 200, await install.status(url.searchParams.get('model') || 'z-image-turbo'));
  }
  if (req.method === 'POST' && route === '/api/local/install') {
    const body = await readBody(req);
    try {
      await install.install(String(body.model || 'z-image-turbo'));
    } catch (err) {
      return send(res, 400, { error: err.message });
    }
    return send(res, 200, await install.status(String(body.model || 'z-image-turbo')));
  }

  if (req.method === 'POST' && route === '/api/local/delete') {
    const body = await readBody(req);
    try {
      const out = await install.remove(String(body.model || ''));
      return send(res, 200, { ...out, status: await install.status(String(body.model)) });
    } catch (err) {
      return send(res, 400, { error: err.message });
    }
  }
  if (req.method === 'POST' && route === '/api/local/install/cancel') {
    const body = await readBody(req);
    install.cancel();
    return send(res, 200, await install.status(String(body.model || install.progress.model || 'z-image-turbo')));
  }

  // Is there a newer version on GitHub, and install it (the page then asks to restart the app).
  if (req.method === 'GET' && route === '/api/update') {
    try {
      return send(res, 200, await updater.status());
    } catch (err) {
      return send(res, 200, { error: err.message });
    }
  }
  if (req.method === 'POST' && route === '/api/update') {
    try {
      return send(res, 200, await updater.update());
    } catch (err) {
      return send(res, 500, { error: err.message });
    }
  }
  // Restart after an update: a fresh copy of this server (same Node, same folder) takes over the port.
  if (req.method === 'POST' && route === '/api/restart') {
    send(res, 200, { ok: true });
    setTimeout(restart, 300);
    return;
  }
  if (req.method === 'POST' && route === '/api/cancel') {
    await comfy.interrupt();
    return send(res, 200, { ok: true });
  }

  // An agent (mcp.js) at the controls of the open page: orders go to the newest open page as server-sent events,
  // the page answers on /api/remote/result. Only from this computer.
  if (route.startsWith('/api/remote/')) {
    if (!fromThisComputer(req)) return send(res, 403, { error: 'Only this computer can drive Kara.' });
    if (req.method === 'GET' && route === '/api/remote/events') {
      res.writeHead(200, { 'content-type': 'text/event-stream', 'cache-control': 'no-store', connection: 'keep-alive' });
      res.write('retry: 2000\n\n');
      remotePages.push(res);
      const ping = setInterval(() => res.write(': ping\n\n'), 20000);
      req.on('close', () => {
        clearInterval(ping);
        const at = remotePages.indexOf(res);
        if (at >= 0) remotePages.splice(at, 1);
      });
      return;
    }
    if (req.method === 'GET' && route === '/api/remote/status') return send(res, 200, { pages: remotePages.length });
    if (req.method === 'POST' && route === '/api/remote/command') {
      const body = await readBody(req);
      if (!['apply', 'generate'].includes(body.type)) return send(res, 400, { error: 'Unknown command.' });
      if (!remotePages.length) return send(res, 409, { error: 'No Kara page is open.', code: 'nopage' });
      const id = crypto.randomUUID();
      const { wait, ...order } = body;
      remotePages[remotePages.length - 1].write(`event: command\ndata: ${JSON.stringify({ ...order, id })}\n\n`);
      if (!wait) return send(res, 200, { id, delivered: true });
      const answer = await new Promise((resolve) => {
        const timer = setTimeout(() => {
          remoteWaiting.delete(id);
          resolve({ ok: false, error: 'The page did not answer in time.' });
        }, 16 * 60 * 1000);
        remoteWaiting.set(id, (result) => {
          clearTimeout(timer);
          remoteWaiting.delete(id);
          resolve(result);
        });
      });
      return send(res, 200, answer);
    }
    if (req.method === 'POST' && route === '/api/remote/result') {
      const body = await readBody(req);
      const done = remoteWaiting.get(body.id);
      if (!done) return send(res, 404, { error: 'Nobody is waiting for this answer.' });
      done(body);
      return send(res, 200, { ok: true });
    }
  }

  // Connection to a platform account (official MCP + OAuth), ImagineArt first. Only from this computer.
  const oauthRoute = route.match(/^\/api\/oauth\/([a-z]+)\/(start|callback|status|tools|call|disconnect)$/);
  if (oauthRoute && mcpOauth.PLATFORMS[oauthRoute[1]]) {
    const [, platform, action] = oauthRoute;
    const host = String(req.headers.host || '');
    if (!/^(localhost|127\.0\.0\.1)(:\d+)?$/.test(host)) return send(res, 403, { error: 'Only from this computer.' });
    const back = `http://${host}/api/oauth/${platform}/callback`;
    const page = (text) => { res.writeHead(200, { 'content-type': 'text/html; charset=utf-8' }); return res.end(`<!doctype html><meta charset="utf-8"><body style="font:18px system-ui;padding:3rem;text-align:center">${text}<p><a href="/">Back to Kara</a></p>`); };
    try {
      if (action === 'status') return send(res, 200, mcpOauth.status(platform));
      if (action === 'start') {
        res.writeHead(302, { location: await mcpOauth.begin(platform, back) });
        return res.end();
      }
      if (action === 'callback') {
        if (url.searchParams.get('error')) return page(`Sign-in cancelled (${String(url.searchParams.get('error')).replace(/[<>&]/g, '')}).`);
        await mcpOauth.finish(url.searchParams.get('state') || '', url.searchParams.get('code') || '');
        return page('Connected. You can close this tab.');
      }
      if (action === 'tools') return send(res, 200, { tools: await mcpOauth.listTools(platform) });
      if (action === 'call' && req.method === 'POST') {
        // Read-only tools only for now (no credit spent): balance, organizations, model list, job status.
        const body = await readBody(req);
        if (!['get_balance', 'select_organization', 'list_options', 'fetch_status'].includes(body.name)) return send(res, 400, { error: 'This tool is not allowed yet.' });
        return send(res, 200, await mcpOauth.callTool(platform, body.name, body.args || {}));
      }
      if (action === 'disconnect' && req.method === 'POST') { mcpOauth.disconnect(platform); return send(res, 200, { ok: true }); }
    } catch (err) {
      if (action === 'callback') return page(`Could not connect: ${String(err.message).replace(/[<>&]/g, '')}`);
      return send(res, 502, { error: err.message });
    }
  }

  return send(res, 404, { error: 'Not found.' });
}

const remotePages = [];
const remoteWaiting = new Map();

function serveStatic(req, res, url) {
  let rel = decodeURIComponent(url.pathname);
  if (rel === '/') rel = '/index.html';
  const file = path.normalize(path.join(PUBLIC, rel));
  if (!file.startsWith(PUBLIC + path.sep)) {
    res.writeHead(403);
    return res.end('Forbidden');
  }
  fs.stat(file, (err, stat) => {
    if (err || !stat.isFile()) {
      res.writeHead(404);
      return res.end('Not found');
    }
    res.writeHead(200, { 'content-type': MIME[path.extname(file)] || 'application/octet-stream', 'cache-control': 'no-cache' });
    fs.createReadStream(file).pipe(res);
  });
}

const server = http.createServer(async (req, res) => {
  const url = new URL(req.url, `http://${req.headers.host || 'localhost'}`);
  try {
    if (req.method !== 'GET' && req.method !== 'HEAD' && !fromThisComputer(req)) return send(res, 403, { error: 'Requests from other sites are refused.' });
    // The provider for this request: header x-user-provider (sent by the page), or ?provider= on image links.
    const provider = String(req.headers['x-user-provider'] || url.searchParams.get('provider') || '');
    if (url.pathname.startsWith('/api/')) return await comfy.withProvider(provider, () => handleApi(req, res, url));
    return serveStatic(req, res, url);
  } catch (err) {
    console.error(`[${new Date().toISOString()}] ${req.method} ${url.pathname}: ${err.message}`);
    // ComfyUI refuses a workflow whose model file it does not have: say what to do instead of its raw message.
    const missing = /Value not in list/.test(err.message || '') && /(unet_name|clip_name|vae_name|ckpt_name)/.test(err.message || '');
    if (!res.headersSent) return send(res, 500, { error: missing ? 'The model is not installed in ComfyUI. Open Balance and keys, choose "ComfyUI on your own machine", then "Install the model".' : err.message || 'Server error.', code: missing ? 'nomodel' : undefined });
    res.end();
  }
});

function restart() {
  server.close();
  const child = spawn(process.execPath, process.argv.slice(1), { cwd: process.cwd(), env: { ...process.env, KARA_RESTART: '1' }, detached: true, stdio: 'ignore', windowsHide: true });
  child.unref();
  setTimeout(() => process.exit(0), 200);
}

// Started by a restart: the old copy may still hold the port for a moment.
let listenTries = 0;
server.on('error', (err) => {
  if (err.code === 'EADDRINUSE' && process.env.KARA_RESTART && listenTries++ < 40) return setTimeout(() => server.listen(PORT, '127.0.0.1'), 250);
  throw err;
});

custom.register();
server.listen(PORT, '127.0.0.1', () => {
  console.log('');
  console.log('  Kara (character designer)');
  console.log(`  Open:     http://localhost:${PORT}`);
  console.log(`  ${{ cloud: 'Comfy Cloud:', router: 'Comfy Router:', magnific: 'Magnific:', kie: 'KIE:', fal: 'fal:', local: 'ComfyUI:' }[comfy.mode()] || `${more.SPECS[comfy.mode()].name}:`}  ${comfy.base()}`);
  if (comfy.mode() !== 'local') {
    const key = (process.env[KEY_NAMES[comfy.mode()]] || '').trim();
    console.log(`  API key:  ${key ? `${key.length} characters, starts with "${key.slice(0, 6)}"` : 'none found'}`);
  }
  console.log('  Stop:     press Ctrl+C');
  console.log('');
});

// Started by an agent (mcp.js): stop when that agent is gone, so no invisible Kara is left running.
if (process.env.KARA_PARENT_PID) {
  const parent = Number(process.env.KARA_PARENT_PID);
  setInterval(() => {
    try {
      process.kill(parent, 0);
    } catch (err) {
      process.exit(0);
    }
  }, 5000).unref();
}
