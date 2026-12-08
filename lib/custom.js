'use strict';
// Models added by the user: paste the page of a model at fal, Kara reads its public sheet and builds the settings.
// Saved in user/custom-models.json (a file an update never touches), merged into the list of models at each request.
// Images only, from fal, Replicate, WaveSpeed, Black Forest Labs and Comfy Router (the providers that publish their sheets).
// Each model keeps its "spec" in the shape of its provider (fal.js, providers.js, router.js).
// Replicate's sheet needs the user's token: GET https://api.replicate.com/v1/models/{owner}/{name}
// fal's public sheet: GET https://api.fal.ai/v1/models?endpoint_id=...&expand=openapi-3.0 (no key needed).

const fs = require('node:fs');
const path = require('node:path');
const fal = require('./fal');
const more = require('./providers');
const router = require('./router');

const FILE = () => path.join(process.env.KARA_USER_DIR || path.join(__dirname, '..', 'user'), 'custom-models.json');
const MAX_MODELS = 60;

// What we know how to fill in. A required field outside this list (and without a default) would make every image fail.
const KNOWN = new Set(['prompt', 'image_size', 'aspect_ratio', 'resolution', 'num_images', 'seed', 'output_format', 'image_url', 'image_urls', 'enable_prompt_expansion', 'sync_mode']);

class Problem extends Error {
  constructor(code, detail = '') {
    super(code);
    this.detail = String(detail);
  }
}

// "https://fal.ai/models/fal-ai/flux/dev/api" -> "fal-ai/flux/dev". Also takes a bare endpoint id, or a fal.run / queue.fal.run address.
function parseUrl(input) {
  let s = String(input || '').trim();
  if (!s) throw new Problem('empty');
  let p;
  if (/^https?:\/\//i.test(s)) {
    let u;
    try {
      u = new URL(s);
    } catch (err) {
      throw new Problem('url');
    }
    const host = u.hostname.toLowerCase();
    if (host === 'fal.ai' || host === 'www.fal.ai') {
      if (!u.pathname.startsWith('/models/')) throw new Problem('notmodel');
      p = u.pathname.slice('/models/'.length);
    } else if (host === 'fal.run' || host === 'queue.fal.run') p = u.pathname.slice(1);
    else throw new Problem('provider');
  } else p = s.replace(/^\/+/, '').replace(/^models\//, '');
  const parts = p.split('/').filter(Boolean);
  // The tabs of a model page.
  while (parts.length > 2 && ['api', 'playground', 'llms.txt', 'examples', 'openapi.json'].includes(parts[parts.length - 1])) parts.pop();
  if (parts.length < 2 || parts.length > 8 || parts.some((x) => !/^[A-Za-z0-9._-]+$/.test(x))) throw new Problem('url');
  return parts.join('/');
}

function resolveRef(doc, node) {
  let n = node;
  for (let i = 0; i < 6 && n && n.$ref; i++) {
    const ref = String(n.$ref);
    if (!ref.startsWith('#/')) return {};
    n = ref.slice(2).split('/').reduce((o, k) => (o ? o[decodeURIComponent(k)] : undefined), doc);
  }
  return n || {};
}

// An enum may sit in a schema, an anyOf, or a $ref.
function enumOf(doc, node) {
  const n = resolveRef(doc, node);
  if (Array.isArray(n.enum)) return n.enum;
  for (const k of ['anyOf', 'oneOf', 'allOf']) {
    for (const sub of n[k] || []) {
      const e = enumOf(doc, sub);
      if (e) return e;
    }
  }
  return null;
}

function hasSizeObject(doc, node) {
  const n = resolveRef(doc, node);
  if (n.properties && n.properties.width && n.properties.height) return true;
  return ['anyOf', 'oneOf', 'allOf'].some((k) => (n[k] || []).some((sub) => hasSizeObject(doc, sub)));
}

const slug = (s) => String(s).toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '').slice(0, 60);

// image_size names like landscape_16_9, portrait_4_3, square_hd -> ratio "16:9"...
function presetRatios(values) {
  const out = {};
  for (const v of values) {
    const s = String(v);
    let r = null;
    const m = s.match(/_(\d+)_(\d+)$/);
    if (m) r = `${m[1]}:${m[2]}`;
    else if (/^square/.test(s)) r = '1:1';
    if (r && (!out[r] || /hd$/.test(s))) out[r] = v;
  }
  return out;
}

// The settings of a model from its OpenAPI sheet. Returns { spec, ratios, resolutions, maxRefs, display } or throws Problem(code, detail).
function readSheet(endpoint, sheet, appRatios) {
  const entry = sheet && Array.isArray(sheet.models) ? sheet.models[0] : null;
  if (!entry) throw new Problem('unknown');
  const meta = entry.metadata || {};
  if (meta.status === 'deprecated') throw new Problem('deprecated');
  const doc = entry.openapi;
  if (!doc || doc.error || !doc.components) throw new Problem('nosheet');
  const category = String(meta.category || '');
  if (category && !/^(text|image)-to-image$/.test(category)) throw new Problem('notimage', category);
  const post = doc.paths && doc.paths[`/${endpoint}`] && doc.paths[`/${endpoint}`].post;
  const body = post && post.requestBody && post.requestBody.content && post.requestBody.content['application/json'];
  let input = body ? resolveRef(doc, body.schema) : null;
  if (!input || !input.properties) {
    const name = Object.keys(doc.components.schemas || {}).find((k) => /Input$/.test(k));
    input = name ? doc.components.schemas[name] : null;
  }
  if (!input || !input.properties) throw new Problem('nosheet');
  const props = input.properties;
  if (!props.prompt) throw new Problem('noprompt');
  const outName = Object.keys(doc.components.schemas || {}).find((k) => /Output$/.test(k));
  const outProps = (outName && doc.components.schemas[outName].properties) || {};
  if (outName && !outProps.images && !outProps.image) throw new Problem('notimage', 'no image in the answer');
  // A starting image that is mandatory: this model edits, it cannot draw from text alone.
  const required = input.required || [];
  if (required.includes('image_url') || required.includes('image_urls')) throw new Problem('needsimage');
  const odd = required.filter((k) => !KNOWN.has(k) && (props[k] || {}).default === undefined);
  if (odd.length) throw new Problem('required', odd.join(', '));

  const spec = { text: endpoint, maxRefs: 0 };
  const ratioIds = new Set(appRatios);
  let ratios = 'all';
  let resolutions;
  const ratioEnum = props.aspect_ratio ? enumOf(doc, props.aspect_ratio) : null;
  const sizeEnum = props.image_size ? enumOf(doc, props.image_size) : null;
  if (ratioEnum) {
    const own = ratioEnum.map(String).filter((r) => /^\d+:\d+$/.test(r));
    ratios = own.filter((r) => ratioIds.has(r));
    if (!ratios.length) throw new Problem('nosize');
    spec.size = 'ratio';
    spec.ratios = own;
  } else if (props.image_size && hasSizeObject(doc, props.image_size)) {
    spec.size = 'exact';
    spec.snap = 16;
    spec.max = 2048;
    resolutions = [{ id: '1mp', en: '1 MP', fr: '1 MP', mp: 1 }, { id: '2mp', en: '2 MP', fr: '2 MP', mp: 2 }];
  } else if (sizeEnum) {
    const map = presetRatios(sizeEnum);
    const keys = Object.keys(map).filter((r) => ratioIds.has(r));
    if (!keys.length) throw new Problem('nosize');
    spec.size = 'preset';
    spec.presets = map;
    ratios = keys;
  } else spec.size = 'none';
  if (props.resolution) {
    const e = (enumOf(doc, props.resolution) || []).map(String).filter((v) => /^\d(\.\d)?k$/i.test(v));
    if (e.length) {
      const values = {};
      for (const v of e) values[v.toLowerCase()] = v;
      spec.res = { field: 'resolution', values };
      resolutions = e.map((v) => {
        const n = parseFloat(v);
        return { id: v.toLowerCase(), en: v.toUpperCase(), fr: v.toUpperCase(), mp: Math.round(n * n * 100) / 100 };
      });
    }
  }
  if (!resolutions && spec.size === 'ratio') resolutions = [{ id: '1mp', en: '1 MP', fr: '1 MP', mp: 1 }];
  if (!resolutions) resolutions = [{ id: '1mp', en: '1 MP', fr: '1 MP', mp: 1 }];
  if (props.num_images) spec.one = true;
  else spec.one = false;
  if (props.seed) spec.seed = true;
  const formats = props.output_format ? (enumOf(doc, props.output_format) || []).map(String).filter((f) => ['png', 'jpeg'].includes(f)) : [];
  if (formats.includes('png')) spec.png = true;
  if (formats.length) spec.formats = formats;
  if (props.enable_prompt_expansion) spec.extra = { enable_prompt_expansion: false };
  const refField = props.image_urls ? 'image_urls' : props.image_url ? 'image_url' : null;
  if (refField) {
    spec.edit = endpoint;
    spec.refsField = refField;
    const arr = resolveRef(doc, props.image_urls || {});
    spec.maxRefs = refField === 'image_url' ? 1 : Math.max(1, Math.min(16, Number(arr.maxItems) || 10));
  }
  return { spec, ratios, resolutions, display: String(meta.display_name || '').slice(0, 60), license: String(meta.license_type || ''), thumb: meta.thumbnail_url || '' };
}

async function fetchSheet(endpoint, fetchFn = fetch, api = process.env.FAL_API_URL || fal.API) {
  let res;
  try {
    res = await fetchFn(`${api.replace(/\/+$/, '')}/v1/models?endpoint_id=${encodeURIComponent(endpoint).replace(/%2F/g, '/')}&expand=openapi-3.0`, { signal: AbortSignal.timeout(20000) });
  } catch (err) {
    throw new Problem('offline');
  }
  if (res.status === 404) throw new Problem('unknown');
  if (!res.ok) throw new Problem('offline', `HTTP ${res.status}`);
  return res.json().catch(() => null);
}

function load() {
  try {
    const d = JSON.parse(fs.readFileSync(FILE(), 'utf8'));
    return Array.isArray(d.models) ? d.models.filter((m) => m && /^custom-[a-z0-9-]+$/.test(m.id) && m.spec && (m.spec.text || m.spec.path || m.spec.route)) : [];
  } catch (err) {
    return [];
  }
}

function save(list) {
  const file = FILE();
  fs.mkdirSync(path.dirname(file), { recursive: true });
  const tmp = `${file}.tmp`;
  fs.writeFileSync(tmp, `${JSON.stringify({ models: list }, null, 2)}\n`);
  fs.renameSync(tmp, file);
}

// Makes the saved models known to the fal client (it reads its table by model id).
function register(list = load()) {
  for (const k of Object.keys(fal.MODELS)) if (k.startsWith('custom-')) delete fal.MODELS[k];
  const tables = { replicate: more.SPECS.replicate.models, wavespeed: more.SPECS.wavespeed.models, bfl: more.SPECS.bfl.models, router: router.MODELS };
  for (const t of Object.values(tables)) for (const k of Object.keys(t)) if (k.startsWith('custom-')) delete t[k];
  for (const m of list) (tables[m.provider] || fal.MODELS)[m.id] = m.spec;
}

/* ---------- Replicate ---------- */

// "https://replicate.com/owner/name/api" -> "owner/name", or null when it is not a Replicate address.
function parseReplicate(input) {
  let u;
  try {
    u = new URL(String(input || '').trim());
  } catch (err) {
    return null;
  }
  if (!/^(www\.)?replicate\.com$/i.test(u.hostname)) return null;
  const parts = u.pathname.split('/').filter(Boolean).slice(0, 2);
  if (parts.length < 2 || parts.some((x) => !/^[A-Za-z0-9._-]+$/.test(x))) throw new Problem('url');
  return parts.join('/');
}

function readReplicate(endpoint, model, appRatios) {
  const version = model && model.latest_version;
  const doc = version && version.openapi_schema;
  const schemas = doc && doc.components && doc.components.schemas;
  const input = schemas && schemas.Input;
  if (!input || !input.properties) throw new Problem('nosheet');
  const props = input.properties;
  if (!props.prompt) throw new Problem('noprompt');
  const out = schemas.Output || {};
  const uri = out.format === 'uri' || (out.type === 'array' && out.items && out.items.format === 'uri');
  const example = JSON.stringify((model.default_example && model.default_example.output) || '');
  if (!uri || props.duration || props.fps || props.num_frames || /\.(mp4|webm|mov|wav|mp3|glb)\b/i.test(example)) throw new Problem('notimage');
  const required = (input.required || []).filter((k) => k !== 'prompt' && (props[k] || {}).default === undefined);
  if (required.some((k) => /image/.test(k))) throw new Problem('needsimage');
  if (required.length) throw new Problem('required', required.join(', '));

  const spec = { path: model.is_official ? endpoint : `${endpoint}:${version.id}`, maxRefs: 0 };
  let ratios = 'all';
  let size = 'none';
  const ratioEnum = props.aspect_ratio ? enumOf(doc, props.aspect_ratio) : null;
  if (ratioEnum) {
    const own = ratioEnum.map(String).filter((r) => /^\d+:\d+$/.test(r));
    ratios = own.filter((r) => appRatios.includes(r));
    if (!ratios.length) throw new Problem('nosize');
    spec.ratios = own;
    size = 'ratio';
  } else if (props.width && props.height) {
    spec.size = 'wh';
    spec.max = 1440;
    size = 'exact';
  }
  let resolutions = [{ id: '1mp', en: '1 MP', fr: '1 MP', mp: 1 }];
  for (const field of ['resolution', 'image_size', 'size']) {
    const e = props[field] ? (enumOf(doc, props[field]) || []).map(String).filter((v) => /^\d(\.\d)?k$/i.test(v)) : [];
    if (!e.length) continue;
    spec.res = Object.fromEntries(e.map((v) => [v.toLowerCase(), v]));
    spec.resField = field;
    resolutions = e.map((v) => ({ id: v.toLowerCase(), en: v.toUpperCase(), fr: v.toUpperCase(), mp: Math.round(parseFloat(v) ** 2 * 100) / 100 }));
    break;
  }
  if (props.seed) spec.seed = true;
  if (props.output_format && (enumOf(doc, props.output_format) || []).includes('png')) spec.extra = { output_format: 'png' };
  const list = ['image_input', 'input_images', 'images', 'image_urls', 'reference_images'].find((k) => props[k] && resolveRef(doc, props[k]).type === 'array');
  const single = ['input_image', 'image_prompt', 'image_input', 'image'].find((k) => props[k] && props[k].type === 'string');
  if (list) {
    spec.refsField = list;
    spec.maxRefs = Math.max(1, Math.min(10, Number(resolveRef(doc, props[list]).maxItems) || 4));
  } else if (single) {
    spec.refsField = single;
    spec.refs = 'one';
    spec.maxRefs = 1;
  }
  return { provider: 'replicate', spec, ratios, resolutions, size };
}

async function inspectReplicate(endpoint, appRatios, fetchFn = fetch) {
  const key = (process.env.REPLICATE_API_TOKEN || '').trim();
  if (!key) throw new Problem('nokeyp', 'Replicate');
  const api = (process.env.REPLICATE_URL || more.SPECS.replicate.api).replace(/\/+$/, '');
  let res;
  try {
    res = await fetchFn(`${api}/models/${endpoint}`, { headers: more.SPECS.replicate.auth(key), signal: AbortSignal.timeout(20000) });
  } catch (err) {
    throw new Problem('offline');
  }
  if (res.status === 404) throw new Problem('unknown');
  if (res.status === 401 || res.status === 403) throw new Problem('badkey');
  if (!res.ok) throw new Problem('offline', `HTTP ${res.status}`);
  const found = readReplicate(endpoint, await res.json().catch(() => null), appRatios);
  const [owner, name] = endpoint.split('/');
  const summary = { size: found.size, resolutions: found.resolutions.map((r) => r.en), seed: !!found.spec.seed, refs: found.spec.maxRefs, one: true };
  return { endpoint, name: name.replace(/[-_]+/g, ' ').replace(/\b\w/g, (c) => c.toUpperCase()).slice(0, 60), creator: owner, found, summary };
}

/* ---------- WaveSpeed, Black Forest Labs, Comfy Router ---------- */

const PROVIDERS = {
  fal: { name: 'fal', env: 'FAL_KEY' },
  replicate: { name: 'Replicate', env: 'REPLICATE_API_TOKEN' },
  wavespeed: { name: 'WaveSpeed', env: 'WAVESPEED_API_KEY' },
  bfl: { name: 'Black Forest Labs', env: 'BFL_API_KEY' },
  router: { name: 'Comfy Router', env: 'COMFY_CLOUD_API_KEY' },
};
const keyOf = (provider) => (process.env[PROVIDERS[provider].env] || '').trim();

// The provider and the model behind an address, or null (then it is read as a fal address).
function parseOther(input) {
  let u;
  try {
    u = new URL(String(input || '').trim());
  } catch (err) {
    return null;
  }
  const host = u.hostname.toLowerCase().replace(/^www\./, '');
  const parts = u.pathname.split('/').filter(Boolean);
  const clean = (list, min) => {
    if (list.length < min || list.length > 8 || list.some((x) => !/^[A-Za-z0-9._-]+$/.test(x) || x === '..')) throw new Problem('url');
    return list.join('/');
  };
  const after = (word) => (parts.includes(word) ? parts.slice(parts.indexOf(word) + 1) : []);
  if (host === 'wavespeed.ai') return { provider: 'wavespeed', endpoint: clean(after('models'), 2) };
  if (host === 'api.bfl.ai') return { provider: 'bfl', endpoint: clean(after('v1'), 1) };
  if (host === 'api.comfy.org' || (host === 'docs.comfy.org' && parts.includes('comfy-router'))) return { provider: 'router', endpoint: clean(after('models').slice(0, 2), 2) };
  return null;
}

const ONE_MP = [{ id: '1mp', en: '1 MP', fr: '1 MP', mp: 1 }];
const kList = (values) => values.map((v) => ({ id: v.toLowerCase(), en: v.toUpperCase(), fr: v.toUpperCase(), mp: Math.round(parseFloat(v) ** 2 * 100) / 100 }));
const kValues = (doc, node) => (node ? (enumOf(doc, node) || []).map(String).filter((v) => /^\d(\.\d)?k$/i.test(v)) : []);

function refuseRequired(schema) {
  const props = schema.properties;
  const required = (schema.required || []).filter((k) => k !== 'prompt' && (props[k] || {}).default === undefined);
  if (required.some((k) => /image/.test(k))) throw new Problem('needsimage');
  if (required.length) throw new Problem('required', required.join(', '));
}

function readWaveSpeed(endpoint, list, appRatios) {
  const schemaOf = (e) => {
    const run = e && e.api_schema && (e.api_schema.api_schemas || []).find((x) => x.type === 'model_run');
    return run && run.request_schema && run.request_schema.properties ? run.request_schema : null;
  };
  const entry = (list || []).find((m) => m.model_id === endpoint);
  if (!entry) throw new Problem('unknown');
  if (entry.type === 'image-to-image') throw new Problem('needsimage');
  if (entry.type !== 'text-to-image') throw new Problem('notimage', entry.type || '');
  const schema = schemaOf(entry);
  if (!schema) throw new Problem('nosheet');
  const props = schema.properties;
  if (!props.prompt) throw new Problem('noprompt');
  refuseRequired(schema);
  const spec = { path: endpoint, maxRefs: 0 };
  let ratios = 'all';
  let size = 'none';
  const ratioEnum = props.aspect_ratio ? enumOf(schema, props.aspect_ratio) : null;
  if (ratioEnum) {
    const own = ratioEnum.map(String).filter((r) => /^\d+:\d+$/.test(r));
    ratios = own.filter((r) => appRatios.includes(r));
    if (!ratios.length) throw new Problem('nosize');
    spec.ratios = own;
    size = 'ratio';
  } else if (props.size && !enumOf(schema, props.size)) {
    spec.size = 'w*h';
    spec.max = Number(props.size.maximum) || 1536;
    size = 'exact';
  }
  let resolutions = ONE_MP;
  const k = kValues(schema, props.resolution);
  if (k.length) {
    spec.res = Object.fromEntries(k.map((v) => [v.toLowerCase(), v]));
    resolutions = kList(k);
  }
  if (props.seed) spec.seed = true;
  if (props.output_format && (enumOf(schema, props.output_format) || []).includes('png')) spec.extra = { output_format: 'png' };
  // The editing twin of the model, when there is one: it takes the reference images.
  const twin = [endpoint.replace(/\/text-to-image$/, '/edit'), `${endpoint}/edit`].find((p) => p !== endpoint && (list || []).some((m) => m.model_id === p));
  const edit = twin && schemaOf(list.find((m) => m.model_id === twin));
  // WaveSpeed names that field differently from one model to the next.
  const field = edit && ['images', 'image_urls', 'image'].find((k) => edit.properties[k]);
  if (field) {
    spec.edit = twin;
    spec.refsField = field;
    if (field === 'image') spec.refs = 'one';
    spec.maxRefs = field === 'image' ? 1 : Math.max(1, Math.min(10, Number(edit.properties[field].maxItems) || 4));
  }
  const usd = Number(entry.base_price) > 0 ? Number(entry.base_price) : null;
  return { provider: 'wavespeed', spec, ratios, resolutions, size, usd };
}

function readBfl(endpoint, doc, appRatios) {
  const op = doc && doc.paths && doc.paths[`/v1/${endpoint}`] && doc.paths[`/v1/${endpoint}`].post;
  if (!op) throw new Problem('unknown');
  if (/video|flux-tools|fill|expand|finetune/.test(endpoint)) throw new Problem('notimage');
  const body = op.requestBody && op.requestBody.content && op.requestBody.content['application/json'];
  const schema = body ? resolveRef(doc, body.schema) : null;
  if (!schema || !schema.properties) throw new Problem('nosheet');
  const props = schema.properties;
  if (!props.prompt) throw new Problem('noprompt');
  refuseRequired(schema);
  const spec = { path: endpoint, maxRefs: 0 };
  let ratios = 'all';
  let size = 'none';
  if (props.width && props.height) {
    spec.size = 'wh';
    spec.max = Number(props.width.maximum) || 1440;
    // The FLUX 1 models take sides in steps of 32.
    spec.step = 32;
    size = 'exact';
  } else if (props.aspect_ratio) {
    spec.ratios = ['1:1', '4:3', '3:4', '16:9', '9:16', '3:2', '2:3', '21:9', '9:21'];
    ratios = spec.ratios.filter((r) => appRatios.includes(r));
    size = 'ratio';
  }
  if (props.seed) spec.seed = true;
  if (props.output_format) spec.extra = { output_format: 'png' };
  if (props.input_image) {
    spec.refs = 'numbered';
    spec.refsField = 'input_image';
    spec.maxRefs = Object.keys(props).filter((k) => /^input_image(_\d+)?$/.test(k)).length;
  }
  return { provider: 'bfl', spec, ratios, resolutions: ONE_MP, size };
}

// Comfy Router sends each model its maker's own request: only the families Kara already speaks can be added.
const ROUTER_FAMILIES = [
  [/^vertexai\/gemini.*image/, 'gemini', 3],
  [/^openai\/gpt-image/, 'openai', 16],
  [/^byteplus\/seedream-4/, 'seedream4', 10, ['1k', '2k', '4k'], (v) => parseFloat(v)],
  [/^bfl\/flux-2/, 'flux2', 8, ['1k', '2k'], (v) => parseFloat(v)],
  [/^krea\/krea-2/, 'krea', 0, ['1k'], (v) => v.toUpperCase()],
  [/^xai\/grok-imagine-image/, 'grok', 1, ['1k'], (v) => v],
  [/^recraft\/recraft(?!.*(vector|styles))/, 'recraft', 0],
  [/^ideogram\/ideogram-v4/, 'ideogram4', 0],
  [/^qwen\/qwen-image/, 'qwen3', 3, ['1k'], (v) => parseFloat(v)],
  [/^kling\/kling-image(?!-o1)/, 'kling', 1, ['1k', '2k'], (v) => v],
];
const familyFor = (route) => ROUTER_FAMILIES.find(([re]) => re.test(route));
const ROUTER_MAKERS = { vertexai: 'Google', byteplus: 'ByteDance', bfl: 'black-forest-labs', xai: 'xAI', openai: 'OpenAI' };

// Would Comfy accept what Kara sends for this family? Router publishes the very schema it checks calls against.
function accepts(schema, body) {
  const props = schema.properties || {};
  if ((schema.required || []).some((k) => body[k] === undefined)) return false;
  return Object.entries(body).every(([k, v]) => {
    // A sheet that lists its fields but not ours speaks another language: refused, even if it tolerates extras.
    if (!props[k]) return !Object.keys(props).length;
    return !Array.isArray(props[k].enum) || props[k].enum.includes(v);
  });
}

function readRouter(endpoint, doc) {
  const known = familyFor(endpoint);
  if (!known) throw new Problem('family');
  const op = doc && doc.paths && doc.paths[`/v2/models/${endpoint}`] && doc.paths[`/v2/models/${endpoint}`].post;
  const content = op && op.requestBody && op.requestBody.content && op.requestBody.content['application/json'];
  const schema = content ? resolveRef(doc, content.schema) : null;
  if (!schema) throw new Problem('nosheet');
  const [, family, refs, res, value] = known;
  const spec = { route: endpoint, family, maxRefs: refs };
  if (res) spec.res = Object.fromEntries(res.map((v) => [v, value(v)]));
  if (/^krea\/krea-2/.test(endpoint)) spec.ratios = router.KREA2_RATIOS;
  if (family === 'recraft' && !/_pro/.test(endpoint)) spec.sizes = /v[23]$/.test(endpoint) ? 'v3' : 'mp1';
  const probe = (images, resolution) => {
    router.MODELS.__check = spec;
    try {
      return accepts(schema, router.body('__check', { prompt: 'x', seed: 1, width: 1024, height: 1024, resolution, refs: images }));
    } finally {
      delete router.MODELS.__check;
    }
  };
  if (!probe([], res && res[0])) throw new Problem('family');
  if (spec.maxRefs && !probe(['data:image/png;base64,AAAA'], res && res[0])) spec.maxRefs = 0;
  if (res) spec.res = Object.fromEntries(res.filter((v) => probe([], v)).map((v) => [v, value(v)]));
  const resolutions = res && Object.keys(spec.res).length ? kList(Object.keys(spec.res)) : ONE_MP;
  return { provider: 'router', spec, ratios: 'all', resolutions, size: 'ratio' };
}

async function getJson(url, headers, fetchFn) {
  let res;
  try {
    res = await fetchFn(url, { headers, signal: AbortSignal.timeout(30000) });
  } catch (err) {
    throw new Problem('offline');
  }
  if (res.status === 404) throw new Problem('unknown');
  if (!res.ok) throw new Problem(res.status === 401 || res.status === 403 ? 'badkey' : 'offline', `HTTP ${res.status}`);
  return res.json().catch(() => null);
}

const base = (env, fallback) => (process.env[env] || fallback).replace(/\/+$/, '');

async function inspectOther({ provider, endpoint }, appRatios, fetchFn = fetch) {
  const key = keyOf(provider);
  // BFL's sheet is public; the two others only open with a key.
  if (!key && provider !== 'bfl') throw new Problem('nokeyp', PROVIDERS[provider].name);
  let found;
  let creator = endpoint.split('/')[0];
  if (provider === 'wavespeed') {
    const answer = await getJson(`${base('WAVESPEED_URL', more.SPECS.wavespeed.api)}/models`, more.SPECS.wavespeed.auth(key), fetchFn);
    found = readWaveSpeed(endpoint, answer && answer.data, appRatios);
  } else if (provider === 'bfl') {
    const doc = await getJson(`${base('BFL_URL', more.SPECS.bfl.api).replace(/\/v1$/, '')}/openapi.json`, {}, fetchFn);
    found = readBfl(endpoint, doc, appRatios);
    creator = 'black-forest-labs';
  } else {
    if (!familyFor(endpoint)) throw new Problem('family');
    const doc = await getJson(`${base('COMFY_ROUTER_URL', router.API)}/v2/models/${endpoint}/openapi.json`, { 'X-API-Key': key }, fetchFn);
    found = readRouter(endpoint, doc);
    creator = ROUTER_MAKERS[creator] || creator;
  }
  const parts = endpoint.split('/').filter((x) => x !== 'text-to-image');
  const name = parts[parts.length - 1].replace(/[-_]+/g, ' ').replace(/\b\w/g, (c) => c.toUpperCase()).slice(0, 60);
  const summary = { size: found.size, resolutions: found.resolutions.map((r) => r.en), seed: !!found.spec.seed, refs: found.spec.maxRefs, one: true };
  return { endpoint, name, creator, found, summary };
}

// Comfy Router has no page to browse: its models Kara can add, offered as a list.
async function catalog(fetchFn = fetch) {
  const key = keyOf('router');
  if (!key) return [];
  const have = new Set(Object.values(router.MODELS).map((m) => m.route));
  const found = [];
  let cursor = '';
  for (let i = 0; i < 10; i++) {
    const page = await getJson(`${base('COMFY_ROUTER_URL', router.API)}/v2/models?limit=100${cursor ? `&cursor=${encodeURIComponent(cursor)}` : ''}`, { 'X-API-Key': key }, fetchFn);
    for (const m of (page && page.data) || []) if (familyFor(m.id) && !have.has(m.id)) found.push(m.id);
    cursor = page && page.has_more ? page.next_cursor : '';
    if (!cursor) break;
  }
  return found;
}

// The picture and the figures of the last test of a model: its preview, like a calibration.
const previewDir = () => path.join(path.dirname(FILE()), 'previews');
const previewFile = (m) => (m && m.test && /^custom-[a-z0-9-]+\.(png|jpg|webp)$/.test(m.test.file) ? path.join(previewDir(), m.test.file) : null);

// Price of that one image, in dollars, from fal's unit price. null when the unit cannot be turned into a price per image.
function costOf(price, mp) {
  if (!price || price.currency !== 'USD') return null;
  if (/^images?$/i.test(price.unit)) return price.amount;
  if (/^(processed )?megapixels?$/i.test(price.unit) && mp) return price.amount * Math.ceil(mp);
  return null;
}

function setTest(id, { image, ext, seconds, usd }) {
  const list = load();
  const m = list.find((x) => x.id === id);
  if (!m) return null;
  fs.mkdirSync(previewDir(), { recursive: true });
  const old = previewFile(m);
  const file = `${id}.${ext}`;
  fs.writeFileSync(path.join(previewDir(), file), image);
  if (old && path.basename(old) !== file) fs.rmSync(old, { force: true });
  m.test = { file, seconds: Math.round(seconds * 10) / 10, usd, at: Date.now() };
  save(list);
  return m.test;
}

// The saved models, in the shape of data/models.json.
function toModels(list = load()) {
  return list.map((m) => ({
    id: m.id,
    name: m.name,
    open: false,
    custom: true,
    creator: m.creator,
    refs: m.spec.maxRefs > 0,
    maxRefs: m.spec.maxRefs,
    en: `Added by you from its page at ${PROVIDERS[m.provider || 'fal'].name}. Test it to get its picture and its time.`,
    fr: `Ajouté par vous depuis sa page chez ${PROVIDERS[m.provider || 'fal'].name}. Testez-le pour avoir son aperçu et sa durée.`,
    endpoint: m.endpoint,
    ...(m.test ? { img: `api/custom-models/preview?id=${m.id}&t=${m.test.at}` } : {}),
    engines: { [m.provider || 'fal']: { ratios: m.ratios, resolutions: m.resolutions, ...(m.spec.maxRefs ? { maxRefs: m.spec.maxRefs } : {}), ...(m.test ? { secs: m.test.seconds } : {}), ...(((m.test && m.test.usd) || m.usd) != null ? { price: { usd: (m.test && m.test.usd) || m.usd } } : {}) } },
  }));
}

// Reads the page the user pasted. Nothing is saved: the answer lets the page show what was found.
async function inspect(url, appRatios, fetchFn) {
  const replicate = parseReplicate(url);
  if (replicate) return inspectReplicate(replicate, appRatios, fetchFn);
  const other = parseOther(url);
  if (other) return inspectOther(other, appRatios, fetchFn);
  const endpoint = parseUrl(url);
  const found = readSheet(endpoint, await fetchSheet(endpoint, fetchFn), appRatios);
  const vendor = endpoint.split('/')[0];
  return { endpoint, name: found.display || endpoint.split('/').slice(-2).join(' '), creator: vendor, found, summary: describe(found) };
}

function describe({ spec, resolutions }) {
  return {
    size: spec.size,
    resolutions: resolutions.map((r) => r.en),
    seed: !!spec.seed,
    refs: spec.maxRefs || 0,
    one: spec.one,
  };
}

function add({ endpoint, name, creator, found }, existing = load()) {
  const provider = found.provider || 'fal';
  const id = `custom-${slug(provider === 'fal' ? endpoint : `${provider}-${endpoint}`)}`;
  const cleanName = String(name || '').trim().slice(0, 60);
  if (!cleanName) throw new Problem('noname');
  if (existing.some((m) => m.id === id)) throw new Problem('exists');
  if (existing.length >= MAX_MODELS) throw new Problem('toomany');
  const entry = { id, name: cleanName, creator: String(creator || '').trim().slice(0, 60), endpoint, provider, added: new Date().toISOString().slice(0, 10), spec: found.spec, ratios: found.ratios, resolutions: found.resolutions, ...(found.usd != null ? { usd: found.usd } : {}) };
  const list = [...existing, entry];
  save(list);
  register(list);
  return entry;
}

function remove(id) {
  const list = load();
  const next = list.filter((m) => m.id !== id);
  if (next.length === list.length) return false;
  const picture = previewFile(list.find((m) => m.id === id));
  if (picture) fs.rmSync(picture, { force: true });
  save(next);
  register(next);
  return true;
}

// models.json plus the user's own.
function merge(models) {
  const mine = toModels();
  return mine.length ? { ...models, models: [...models.models, ...mine] } : models;
}

module.exports = { PROVIDERS, keyOf, parseOther, readWaveSpeed, readBfl, readRouter, catalog, parseReplicate, readReplicate, setTest, costOf, previewFile, Problem, parseUrl, readSheet, inspect, add, remove, load, register, toModels, merge, FILE };
