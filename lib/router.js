'use strict';
// Comfy Router (api.comfy.org): one Comfy key, many image models, paid in Comfy credits.
// This is Comfy's Developer Platform API, next to ComfyUI on this PC and Comfy Cloud.
// Only plain fetch, so the same file runs in Node 18+ and on Cloudflare Workers.
// The key is sent only to Comfy (X-API-Key). Never to the browser, never to image links.
// Docs (read 30 Oct 2026): https://docs.comfy.org/development/comfy-router/queue.md
//   one page per model: https://docs.comfy.org/development/comfy-router/models/<provider>/<model>/code.md
// Each model takes its own native body and returns its own native result, so each family below
// says how to build the body and where the image is in the answer.

const API = 'https://api.comfy.org';

// Node 18 has no global `crypto`; the Worker does. The key only has to be unique per request.
const uuid = () => (globalThis.crypto && globalThis.crypto.randomUUID ? globalThis.crypto.randomUUID()
  : 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, (c) => { const r = (Math.random() * 16) | 0; return (c === 'x' ? r : (r & 3) | 8).toString(16); }));

const RES_124 = { '1k': '1K', '2k': '2K', '4k': '4K' };
const GEMINI_RATIOS = ['1:1', '2:3', '3:2', '3:4', '4:3', '4:5', '5:4', '9:16', '16:9', '21:9'];
const FLUX3_RATIOS = ['21:9', '2:1', '16:9', '3:2', '7:5', '4:3', '5:4', '1:1', '4:5', '3:4', '5:7', '2:3', '9:16', '1:2', '9:21'];
const KREA_RATIOS = ['1:1', '4:5', '3:4', '2:3', '9:16', '5:4', '4:3', '3:2', '16:9', '21:9'];
const KREA2_RATIOS = ['1:1', '4:5', '2:3', '9:16', '4:3', '3:2', '16:9', '2.35:1'];

const RECRAFT_SIZES = { '1:1': '2048x2048', '2:1': '3072x1536', '1:2': '1536x3072', '3:2': '2560x1664', '2:3': '1664x2560', '4:3': '2432x1792', '3:4': '1792x2432', '5:4': '2304x1792', '4:5': '1792x2304', '16:9': '2688x1536', '9:16': '1536x2688' };
// The standard (about 1 MP) Recraft V4 models and the older V2 / V3 each take their own list of sizes (recraft.ai appendix).
const RECRAFT_1MP = { '1:1': '1024x1024', '2:1': '1536x768', '1:2': '768x1536', '3:2': '1280x832', '2:3': '832x1280', '4:3': '1216x896', '3:4': '896x1216', '5:4': '1152x896', '4:5': '896x1152', '16:9': '1344x768', '9:16': '768x1344' };
const RECRAFT_V3 = { '1:1': '1024x1024', '2:1': '2048x1024', '1:2': '1024x2048', '3:2': '1536x1024', '2:3': '1024x1536', '4:3': '1365x1024', '3:4': '1024x1365', '5:4': '1280x1024', '4:5': '1024x1280', '16:9': '1820x1024', '9:16': '1024x1820' };
const RECRAFT_LISTS = { mp1: RECRAFT_1MP, v3: RECRAFT_V3 };
const IDEOGRAM4_SIZES = { '1:1': '2048x2048', '4:5': '1792x2240', '5:4': '2240x1792', '3:4': '1728x2304', '4:3': '2304x1728', '2:3': '1664x2496', '3:2': '2496x1664', '9:16': '1440x2560', '16:9': '2560x1440', '1:2': '1440x2880', '2:1': '2880x1440' };

// Our model id -> Router model id and family. maxRefs: reference images it takes.
const MODELS = {
  'nano-banana-pro': { route: 'vertexai/gemini-3-pro-image', family: 'gemini', maxRefs: 8, res: RES_124 },
  'nano-banana-2-1': { route: 'vertexai/gemini-nano-banana-2.1', family: 'gemini', maxRefs: 10, res: RES_124 },
  'nano-banana-2': { route: 'vertexai/gemini-3.1-flash-image', family: 'gemini', maxRefs: 10, res: RES_124 },
  'nano-banana-2-lite': { route: 'vertexai/gemini-3.1-flash-lite-image', family: 'gemini', maxRefs: 10 },
  'nano-banana': { route: 'vertexai/gemini-2.5-flash-image', family: 'gemini', maxRefs: 3 },
  'gpt-image-2': { route: 'openai/gpt-image-2', family: 'openai', maxRefs: 16 },
  'gpt-image-2-5-flare': { route: 'openai/gpt-image-2.5-flare', family: 'openai', maxRefs: 16 },
  'gpt-image-2-5-sunburst': { route: 'openai/gpt-image-2.5-sunburst', family: 'openai', maxRefs: 16 },
  'seedream-5-pro': { route: 'byteplus/seedream-5-0-pro-260628', family: 'seedream', maxRefs: 10, res: { '1k': '1K', '2k': '2K' } },
  'seedream-5-lite': { route: 'byteplus/seedream-5-0-260128', family: 'seedream', maxRefs: 14, res: { '2k': '2K', '3k': '3K', '4k': '4K' } },
  'seedream-5-flash': { route: 'byteplus/seedream-5-0-flash-260915', family: 'seedream', maxRefs: 10, res: { '1k': '1K', '2k': '2K' } },
  'flux-3': { route: 'bfl/flux-3-image', family: 'flux3', maxRefs: 10, res: { '1k': '1k', '1.5k': '1.5k', '2k': '2k', '4k': '4k' } },
  'qwen-3': { route: 'qwen/qwen-image-3.0', family: 'qwen3', maxRefs: 3, res: { '1k': 1, '2k': 2 } },
  'qwen-3-pro': { route: 'qwen/qwen-image-3.0-pro', family: 'qwen3', maxRefs: 3, res: { '1k': 1, '2k': 2 } },
  'flux-2-pro': { route: 'bfl/flux-2-pro', family: 'flux2', maxRefs: 9, res: { '1k': 1, '2k': 2 } },
  'flux-2-max': { route: 'bfl/flux-2-max', family: 'flux2', maxRefs: 9, res: { '1k': 1, '2k': 2 } },
  'krea-2-turbo': { route: 'krea/krea-2-medium-turbo', family: 'krea', maxRefs: 0, res: { '1k': '1K' }, ratios: KREA2_RATIOS },
  'krea-3': { route: 'krea/krea-3', family: 'krea', maxRefs: 0, res: { '1k': '1k', '2k': '2k' } },
  'gpt-image-2-6-flare': { route: 'openai/gpt-image-2.6-flare', family: 'openai', maxRefs: 16 },
  'gpt-image-2-6-sunburst': { route: 'openai/gpt-image-2.6-sunburst', family: 'openai', maxRefs: 16 },
  // Schemas read 7 Dec 2026 (docs.comfy.org/router-schemas)
  'ideogram-4-6': { route: 'ideogram/ideogram-4-6', family: 'ideogram', maxRefs: 5, quality: 'medium', step: 32 },
  'seedream-5-5': { route: 'byteplus/seedream-5-5-261028', family: 'seedream55', maxRefs: 10 },
  'flux-3-1': { route: 'bfl/flux-3.1-image', family: 'flux31', maxRefs: 10, res: { '1k': '1k', '2k': '2k', '4k': '4k' } },
  'kling-4': { route: 'kling/kling-image-4.0', family: 'kling', maxRefs: 10, res: { '2k': '2k', '4k': '4k', '8k': '8k' } },
  'minimax-h3': { route: 'minimax/minimax-h3-image', family: 'h3', maxRefs: 16, res: RES_124 },
  'grok-imagine-2': { route: 'xai/grok-imagine-image-2.0', family: 'grok', maxRefs: 5, res: { '1k': '1k', '2k': '2k' } },
  'recraft-4-1-pro': { route: 'recraft/recraftv4_1_pro', family: 'recraft', maxRefs: 0 },
  'ideogram-4-5': { route: 'ideogram/ideogram-4-5', family: 'ideogram', maxRefs: 5 },
  // Schemas read 8 Dec 2026
  'seedream-4': { route: 'byteplus/seedream-4-0-250828', family: 'seedream4', maxRefs: 10, res: { '1k': 1, '2k': 2, '4k': 4 } },
  'seedream-4-5': { route: 'byteplus/seedream-4-5-251128', family: 'seedream4', maxRefs: 10, res: { '2k': 2, '4k': 4 } },
  'ideogram-4': { route: 'ideogram/ideogram-v4', family: 'ideogram4', maxRefs: 0 },
  'krea-2': { route: 'krea/krea-2', family: 'krea', maxRefs: 0, res: { '1k': '1K' }, ratios: KREA2_RATIOS },
  'krea-2-large': { route: 'krea/krea-2-large', family: 'krea', maxRefs: 0, res: { '1k': '1K' }, ratios: KREA2_RATIOS },
  'krea-2-medium': { route: 'krea/krea-2-medium', family: 'krea', maxRefs: 0, res: { '1k': '1K' }, ratios: KREA2_RATIOS },
  'recraft-2': { route: 'recraft/recraftv2', family: 'recraft', maxRefs: 0, sizes: 'v3' },
  'recraft-3': { route: 'recraft/recraftv3', family: 'recraft', maxRefs: 0, sizes: 'v3' },
  'recraft-4': { route: 'recraft/recraftv4', family: 'recraft', maxRefs: 0, sizes: 'mp1' },
  'recraft-4-pro': { route: 'recraft/recraftv4_pro', family: 'recraft', maxRefs: 0 },
  'recraft-4-1': { route: 'recraft/recraftv4_1', family: 'recraft', maxRefs: 0, sizes: 'mp1' },
  'recraft-4-1-flash': { route: 'recraft/recraftv4_1_flash_v2', family: 'recraft', maxRefs: 0, sizes: 'mp1' },
  'recraft-4-1-utility': { route: 'recraft/recraftv4_1_utility', family: 'recraft', maxRefs: 0, sizes: 'mp1' },
  'recraft-4-1-utility-pro': { route: 'recraft/recraftv4_1_utility_pro', family: 'recraft', maxRefs: 0 },
  'grok-imagine': { route: 'xai/grok-imagine-image', family: 'grok', maxRefs: 1, res: { '1k': '1k', '2k': '2k' } },
  'grok-imagine-pro': { route: 'xai/grok-imagine-image-pro', family: 'grok', maxRefs: 1, res: { '1k': '1k', '2k': '2k' } },
  'grok-imagine-quality': { route: 'xai/grok-imagine-image-quality', family: 'grok', maxRefs: 1, res: { '1k': '1k', '2k': '2k' } },
};

const has = (id) => Object.prototype.hasOwnProperty.call(MODELS, id);
const DATA_URL = /^data:image\/(png|jpeg|webp);base64,([A-Za-z0-9+/]+=*)$/;

function pickRatio(ratios, width, height) {
  const want = Math.log(width / height);
  let best = ratios[0];
  let bestD = Infinity;
  for (const r of ratios) {
    const [w, h] = r.split(':').map(Number);
    const d = Math.abs(Math.log(w / h) - want);
    if (d < bestD) {
      bestD = d;
      best = r;
    }
  }
  return best;
}

// Width x height kept in proportion, both multiples of 16, about one megapixel per "1k" (GPT Image and Ideogram take an exact size).
function exactSize(width, height, scale = 1, step = 16) {
  const ratio = width / height;
  const area = 1024 * 1024 * scale * scale;
  const w = Math.round(Math.sqrt(area * ratio) / step) * step;
  const h = Math.round(Math.sqrt(area / ratio) / step) * step;
  return `${w}x${h}`;
}

// Width and height in proportion, multiples of 16, about one megapixel times scale squared, no side above max.
function fitSize(width, height, scale, max) {
  const ratio = width / height;
  const area = 1024 * 1024 * scale * scale;
  let w = Math.sqrt(area * ratio);
  let h = Math.sqrt(area / ratio);
  const over = Math.max(w, h) / max;
  if (over > 1) {
    w /= over;
    h /= over;
  }
  return [Math.max(256, Math.floor(w / 16) * 16), Math.max(256, Math.floor(h / 16) * 16)];
}

function resValue(m, resolution) {
  if (!m.res) return null;
  return m.res[String(resolution || '').toLowerCase()] || m.res[Object.keys(m.res)[0]];
}

// The model's own request body.
function body(id, { prompt, seed, width, height, resolution, refs }) {
  const m = MODELS[id];
  const text = String(prompt).slice(0, 4000);
  const images = refs.slice(0, m.maxRefs);
  const res = resValue(m, resolution);
  switch (m.family) {
    case 'gemini': {
      const parts = [{ text }];
      for (const r of images) {
        const [, type, data] = r.match(DATA_URL);
        parts.push({ inlineData: { mimeType: `image/${type}`, data } });
      }
      const imageConfig = { aspectRatio: pickRatio(GEMINI_RATIOS, width, height) };
      if (res) imageConfig.imageSize = res;
      return { contents: [{ role: 'user', parts }], generationConfig: { responseModalities: ['IMAGE'], imageConfig } };
    }
    case 'openai': {
      const out = { prompt: text, quality: 'high', size: exactSize(width, height), output_format: 'png' };
      if (images.length) out.image = images;
      return out;
    }
    case 'seedream': {
      const out = { prompt: text, response_format: 'url', watermark: false, output_format: 'png', seed: Math.min(seed, 2147483647) };
      if (res) out.size = res;
      if (images.length) out.image = images;
      return out;
    }
    case 'seedream4': {
      // Seedream 4 and 4.5: the exact size in pixels (1K, 2K or 4K worth), and no output format.
      // Rounded up, so that 1K stays above the smallest size accepted; down at the largest, to stay under it.
      const k = Math.sqrt(((res || 2) ** 2 * 1048576) / (width * height));
      const round = res === 4 ? Math.floor : Math.ceil;
      const side = (v) => round((v * k) / 16 - (res === 4 ? 0 : 1e-9)) * 16;
      const out = { prompt: text, size: `${side(width)}x${side(height)}`, response_format: 'url', watermark: false, seed: Math.min(seed, 2147483647) };
      if (images.length) out.image = images;
      return out;
    }
    case 'ideogram4':
      return { text_prompt: text, resolution: IDEOGRAM4_SIZES[pickRatio(Object.keys(IDEOGRAM4_SIZES), width, height)] };
    case 'flux3': {
      const out = { prompt: text, aspect_ratio: pickRatio(FLUX3_RATIOS, width, height), resolution: res || '1k', grounding: false };
      if (images.length) out.images = images;
      return out;
    }
    case 'qwen3': {
      // One message: the reference images (1 to 3), then the text. The model rewrites the prompt unless told not to.
      const content = images.map((image) => ({ image }));
      content.push({ text });
      const [w, h] = fitSize(width, height, res || 1, 2560);
      return { input: { messages: [{ role: 'user', content }] }, parameters: { size: `${w}*${h}`, seed: Math.min(seed, 2147483647), prompt_extend: false, watermark: false } };
    }
    case 'flux2': {
      const [w, h] = fitSize(width, height, res || 1, 2048);
      const out = { prompt: text, width: w, height: h, output_format: 'png', prompt_upsampling: false, seed: Math.min(seed, 2147483647) };
      images.forEach((r, i) => { out[i ? `input_image_${i + 1}` : 'input_image'] = r.replace(DATA_URL, '$2'); });
      return out;
    }
    case 'krea':
      return { prompt: text, aspect_ratio: pickRatio(m.ratios || KREA_RATIOS, width, height), resolution: res || '1k', seed: Math.min(seed, 2147483647) };
    case 'ideogram': {
      const out = { prompt: text, quality: m.quality || 'high', seed: Math.min(seed, 2147483647) };
      // 4.6 takes the prompt rewriting switch only without images; 4.5 always took it.
      if (!images.length || !m.step) out.magic_prompt = 'off';
      if (images.length) out.images = images;
      if (!images.length || m.step) out.size = exactSize(width, height, 1, m.step);
      return out;
    }
    case 'seedream55': {
      // Between 921,600 and 8,294,400 pixels in all.
      const k = Math.min(Math.max(1, Math.sqrt(921600 / (width * height))), Math.sqrt(8294400 / (width * height)));
      const round = k > 1 ? Math.ceil : Math.floor;
      const side = (v) => round((v * k) / 16) * 16;
      const out = { prompt: text, size: `${side(width)}x${side(height)}`, output_format: 'png', response_format: 'url', watermark: false };
      if (images.length) out.image = images;
      return out;
    }
    case 'flux31': {
      const out = { prompt: text, aspect_ratio: pickRatio(FLUX3_RATIOS, width, height), resolution: res || '1k', grounding: 'off', mode: 'quality', output_format: 'png' };
      if (images.length) out.images = images;
      return out;
    }
    case 'kling': {
      const contents = [{ type: 'prompt', text }];
      images.forEach((r, i) => contents.push({ type: 'refer_image', url: r.replace(DATA_URL, '$2'), id: `image_${i + 1}` }));
      return { contents, settings: { aspect_ratio: pickRatio(['16:9', '9:16', '1:1', '4:3', '3:4', '3:2', '2:3', '21:9'], width, height), resolution: res || '2k', result_type: 'single', n: 1 } };
    }
    case 'h3': {
      const out = { prompt: text, area: res || '1K', aspect_ratio: pickRatio(GEMINI_RATIOS, width, height), disable_prompt_enhanced: true, output_format: 'png', n: 1 };
      if (images.length) out.images = images.map((image_url) => ({ image_url }));
      return out;
    }
    case 'grok': {
      const out = { prompt: text, n: 1, resolution: res || '1k', quality: 'medium', aspect_ratio: pickRatio(['1:1', '3:4', '4:3', '9:16', '16:9', '2:3', '3:2', '1:2', '2:1'], width, height) };
      if (images.length) out.images = images.map((url) => ({ type: 'image_url', url }));
      return out;
    }
    case 'recraft':
    {
      const sizes = RECRAFT_LISTS[m.sizes] || RECRAFT_SIZES;
      return { prompt: text, n: 1, size: sizes[pickRatio(Object.keys(sizes), width, height)] };
    }
    default:
      throw new Error(`Unknown Comfy Router model family: ${m.family}`);
  }
}

// Where the image is in each model's answer: links, or bytes inline.
function results(family, result) {
  const urls = [];
  const inline = [];
  const link = (u) => typeof u === 'string' && (/^https:\/\//.test(u) || /^http:\/\/127\.0\.0\.1/.test(u)) && urls.push(u);
  if (!result || typeof result !== 'object') return { urls, inline };
  if (family === 'gemini') {
    for (const c of result.candidates || []) {
      for (const p of (c.content && c.content.parts) || []) {
        if (p.inlineData && p.inlineData.data) inline.push({ type: p.inlineData.mimeType || 'image/png', data: p.inlineData.data });
        if (p.fileData && p.fileData.fileUri) link(p.fileData.fileUri);
      }
    }
  } else if (family === 'qwen3') {
    for (const c of (result.output && result.output.choices) || []) {
      for (const p of (c.message && c.message.content) || []) link(p.image);
    }
  } else if (family === 'flux3' || family === 'flux31' || family === 'flux2') {
    link(result.result && result.result.sample);
  } else if (family === 'kling') {
    for (const d of result.data || []) for (const o of d.outputs || []) link(o.url);
  } else if (family === 'krea') {
    for (const u of (result.result && result.result.urls) || []) link(u);
  } else {
    for (const d of result.data || []) {
      if (d.url) link(d.url);
      else if (d.b64_json) inline.push({ type: `image/${result.output_format || d.output_format || 'png'}`, data: d.b64_json });
    }
  }
  return { urls, inline };
}

function problem(status, errorType) {
  if (status === 401 || status === 403) {
    if (errorType === 'not_enabled') return { code: 'badkey', message: 'This Comfy key cannot use Comfy Router yet (not enabled).' };
    return { code: 'badkey', message: 'Comfy refused the API key. Check your Comfy API key (platform.comfy.org).' };
  }
  if (status === 402) return { code: 'credits', message: 'Not enough Comfy credits for this generation. Add credits on platform.comfy.org.' };
  if (status === 429) return { code: 'credits', message: 'Comfy Router says there are too many requests. Wait a moment, then try again.' };
  return null;
}

// The job id carries the Router model id and the request id: both address the request.
const pack = (route, requestId) => `router:${route}|${requestId}`;
function unpack(id) {
  const m = /^router:([a-z0-9._-]+\/[a-z0-9._-]+)\|([A-Za-z0-9-]{8,80})$/.exec(String(id));
  return m ? { route: m[1], requestId: m[2] } : null;
}
const familyOf = (route) => {
  const hit = Object.values(MODELS).find((m) => m.route === route);
  return hit ? hit.family : null;
};

// key, api: the Comfy key and base URL (the tests point it to a fake Router).
function client({ key, api = API }) {
  const base = String(api).replace(/\/+$/, '');
  const headers = (extra = {}) => ({ 'X-API-Key': key, ...extra });

  // A free call: one model's schema needs a valid key, and nothing is charged.
  async function ping() {
    if (!key) return { ok: false, mode: 'router', url: base, code: 'nokey', error: 'No Comfy API key.' };
    try {
      const res = await fetch(`${base}/v2/models/bfl/flux-3-image/openapi.json`, { headers: headers(), signal: AbortSignal.timeout(8000) });
      const errorType = res.headers.get('x-comfy-error-type');
      const p = problem(res.status, errorType);
      if (p) return { ok: false, mode: 'router', url: base, code: p.code, error: p.message };
      if (!res.ok) return { ok: false, mode: 'router', url: base, code: 'http', error: `Comfy Router answered HTTP ${res.status}` };
      return { ok: true, mode: 'router', url: base, device: 'Comfy Router' };
    } catch (err) {
      return { ok: false, mode: 'router', url: base, code: 'unreachable', error: 'Cannot reach Comfy Router. Check your internet connection.' };
    }
  }

  async function queue({ prompt, seed, width, height, model, resolution, refs }) {
    if (!key) throw new Error('No Comfy API key.');
    if (!has(model)) throw new Error(`Comfy Router does not offer ${model} in Kara.`);
    const m = MODELS[model];
    const images = (Array.isArray(refs) ? refs : []).filter((r) => typeof r === 'string' && r.length < 30_000_000 && DATA_URL.test(r));
    const payload = body(model, { prompt, seed, width, height, resolution, refs: images });
    let res;
    try {
      res = await fetch(`${base}/v2/models/${m.route}/requests`, {
        method: 'POST',
        headers: headers({ 'content-type': 'application/json', 'Idempotency-Key': uuid() }),
        body: JSON.stringify(payload),
        signal: AbortSignal.timeout(60000),
      });
    } catch (err) {
      throw new Error('Cannot reach Comfy Router. Check your internet connection.');
    }
    const answer = await res.json().catch(() => null);
    const p = problem(res.status, (answer && answer.error_type) || res.headers.get('x-comfy-error-type'));
    if (p) throw new Error(p.message);
    if (!res.ok) {
      const detail = answer && (answer.detail ? JSON.stringify(answer.detail) : answer.message || answer.error_type);
      throw new Error(`Comfy Router refused the job: ${detail || `HTTP ${res.status}`}`);
    }
    if (!answer || !answer.request_id) throw new Error('Comfy Router did not return a request id.');
    return pack(m.route, answer.request_id);
  }

  // { status, urls, inline: [{ type, data }], error }
  async function job(jobId) {
    const ids = unpack(jobId);
    const family = ids && familyOf(ids.route);
    if (!family) return { status: 'error', urls: [], inline: [], error: 'Unknown Comfy Router request.' };
    const at = `${base}/v2/models/${ids.route}/requests/${encodeURIComponent(ids.requestId)}`;
    let res;
    try {
      res = await fetch(`${at}/status`, { headers: headers(), signal: AbortSignal.timeout(10000) });
    } catch (err) {
      return { status: 'queued', urls: [], inline: [], error: null };
    }
    const st = await res.json().catch(() => ({}));
    const p = problem(res.status, st.error_type);
    if (p) return { status: 'error', urls: [], inline: [], error: p.message };
    if (st.status === 'IN_PROGRESS') return { status: 'running', urls: [], inline: [], error: null };
    if (st.status !== 'COMPLETED') return { status: 'queued', urls: [], inline: [], error: null };
    if (st.error_type) return { status: 'error', urls: [], inline: [], error: `Comfy Router could not generate this image (${st.error_type}).` };
    const out = await fetch(at, { headers: headers(), signal: AbortSignal.timeout(60000) });
    const result = await out.json().catch(() => null);
    if (!out.ok) {
      const kind = out.headers.get('x-comfy-error-type') || (result && result.error_type) || `HTTP ${out.status}`;
      return { status: 'error', urls: [], inline: [], error: `Comfy Router could not generate this image (${kind}).` };
    }
    const found = results(family, result);
    if (!found.urls.length && !found.inline.length) return { status: 'error', urls: [], inline: [], error: 'Comfy Router finished without an image (maybe refused by the model).' };
    return { status: 'done', urls: found.urls, inline: found.inline, error: null };
  }

  // The account's balance (the call ComfyUI itself makes; not in the Router docs). In US cents, whatever the field names say. $1 = 211 Comfy credits.
  async function balance() {
    if (!key) return { error: 'nokey' };
    try {
      const res = await fetch(`${base}/customers/balance`, { headers: headers(), signal: AbortSignal.timeout(8000) });
      if (res.status === 401 || res.status === 403) return { error: 'noright' };
      const b = res.ok ? await res.json() : {};
      const cents = [b.effective_balance_micros, b.amount_micros].find((v) => typeof v === 'number');
      if (!Number.isFinite(cents)) return { error: 'http' };
      return { amount: cents / 100, unit: 'USD', credits: Math.round(cents * 2.11) };
    } catch (err) {
      return { error: 'unreachable' };
    }
  }

  return { ping, queue, job, balance };
}

module.exports = { KREA2_RATIOS, client, MODELS, API, pickRatio, body, results };
