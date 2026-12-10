'use strict';
// WaveSpeed, Replicate, Black Forest Labs (BFL), ImagineArt, ToAPIs, AceDataCloud, OpenRouter and Higgsfield: more ways to pay for an image.
// They all work the same way (send a request, ask until it is ready, get links), so one file describes them all.
// Only plain fetch, so the same file runs in Node 18+ and on Cloudflare Workers.
// A key is sent only to its own provider. Never to the browser, never to image or upload links.
// Docs (read 7 Dec 2026): https://wavespeed.ai/docs  https://replicate.com/docs/reference/http  https://docs.bfl.ai
//       https://docs.imagine.art/api  https://docs.toapis.com/llms-full.txt
//       https://platform.acedata.cloud/documents/nano-banana-images (+ its task query, POST /nano-banana/tasks, read 7 Dec 2026 in AceDataCloud's own MCPNanoBanana code)
// Never tried with real keys: checked against a fake server only (test/mock-comfy.js).

const { fit } = require('./limits.js');

const DATA_URL = /^data:(image\/(png|jpeg|webp));base64,([A-Za-z0-9+/]+=*)$/;
const SAFE_ID = /^[A-Za-z0-9_.-]{4,120}$/;
const isLink = (u) => typeof u === 'string' && (/^https:\/\//.test(u) || /^http:\/\/127\.0\.0\.1/.test(u));
const links = (list) => (Array.isArray(list) ? list : [list]).map((x) => (x && typeof x === 'object' ? x.url : x)).filter(isLink);
// Closest ratio the model offers.
function pickRatio(ratios, width, height) {
  const want = Math.log(width / height);
  const gap = (r) => { const [w, h] = r.split(':').map(Number); return Math.abs(Math.log(w / h) - want); };
  return ratios.reduce((best, r) => (gap(r) < gap(best) ? r : best), ratios[0]);
}

// Width and height in proportion, multiples of 16, no side above max.
function fitSize(width, height, max, step = 16) {
  const k = Math.min(1, max / Math.max(width, height));
  const snap = (v) => Math.max(256, Math.floor((v * k) / step) * step);
  return [snap(width), snap(height)];
}

const bytesOf = (ref) => {
  const m = DATA_URL.exec(ref);
  return { type: m[1], ext: m[2] === 'jpeg' ? 'jpg' : m[2], bytes: Uint8Array.from(atob(m[3]), (c) => c.charCodeAt(0)), base64: m[3] };
};

// The upload link belongs to a storage company: the key is never sent there.
async function putFile(url, headers, file) {
  if (!isLink(url)) throw new Error('No upload link for the reference image.');
  const res = await fetch(url, { method: 'PUT', headers: headers || {}, body: file.bytes, signal: AbortSignal.timeout(60000) });
  if (!res.ok) throw new Error(`The reference image could not be uploaded (HTTP ${res.status}).`);
}

// What each model takes:
//   path / edit: where to send the request, edit when reference images are given
//   ratios (+ ratioField): the aspect ratios it knows; editRatio false: no ratio when editing; size: 'wh' | 'w*h' sends pixels (max: longest side)
//   res (+ resField, or resField 'metadata' for a nested metadata.resolution): our resolution ids -> its values; refsField: where the image links go (refs: 'one' | 'first' | 'numbered'); seed; extra: fixed fields
const R_WS = ['1:1', '1:2', '2:1', '2:3', '3:2', '3:4', '4:3', '4:5', '5:4', '9:16', '16:9', '9:21', '21:9'];
const R_GEMINI = ['1:1', '2:3', '3:2', '3:4', '4:3', '4:5', '5:4', '9:16', '16:9', '21:9'];
const R_8 = ['1:1', '4:3', '3:4', '16:9', '9:16', '3:2', '2:3', '21:9'];
const R_FLUX = ['21:9', '2:1', '16:9', '3:2', '7:5', '4:3', '5:4', '1:1', '4:5', '3:4', '5:7', '2:3', '9:16', '1:2', '9:21'];
const R_GROK = ['1:1', '16:9', '9:16', '4:3', '3:4', '3:2', '2:3', '2:1', '1:2'];
const R_QWEN = ['1:1', '2:3', '3:2', '3:4', '4:3', '9:16', '16:9', '21:9'];
// A one-off name for a paid request, so that a resend is not billed twice.
// Node 18 has no global crypto, and the online version cannot require Node's.
const requestKey = () => (globalThis.crypto ? globalThis.crypto.randomUUID()
  : '10000000-1000-4000-8000-100000000000'.replace(/[018]/g, (c) => (c ^ ((Math.random() * 16) >> (c / 4))).toString(16)));
const same = (...ids) => Object.fromEntries(ids.map((i) => [i, i]));
const upper = (...ids) => Object.fromEntries(ids.map((i) => [i, i.toUpperCase()]));
const PNG = { output_format: 'png' };

const gptWs = (name) => ({ path: `${name}/text-to-image`, edit: `${name}/edit`, ratios: R_WS, res: same('1k', '2k', '4k'), refsField: 'images', maxRefs: 16, extra: { quality: 'high', ...PNG } });
const gptRep = (name) => ({ path: `openai/${name}`, ratios: ['1:1', '3:2', '2:3', '4:3', '3:4', '16:9', '9:16'], refsField: 'input_images', maxRefs: 16, extra: { quality: 'high', ...PNG } });
const R_FLUX2 = ['1:1', '16:9', '3:2', '2:3', '4:5', '5:4', '9:16', '3:4', '4:3'];

const WAVESPEED = {
  'muse-image': { path: 'meta/muse-image/text-to-image', edit: 'meta/muse-image/edit', ratios: ['1:1', '3:4', '2:3', '9:16', '4:3', '3:2', '16:9', '21:9', '9:21'], refsField: 'image_urls', maxRefs: 10, extra: PNG },
  'seedream-5-5': { path: 'bytedance/seedream-v5.5', edit: 'bytedance/seedream-v5.5/edit', ratios: R_WS, res: same('1k', '1.5k', '2k', '3k'), refsField: 'images', maxRefs: 10, extra: PNG },
  'flux-3-1': { path: 'black-forest-labs/flux-3.1-image/text-to-image', edit: 'black-forest-labs/flux-3.1-image/edit', ratios: R_FLUX, res: same('1k', '2k', '4k'), refsField: 'images', maxRefs: 10, extra: PNG },
  'kling-4': { path: 'kwaivgi/kling-image-v4.0/text-to-image', edit: 'kwaivgi/kling-image-v4.0/edit', ratios: R_8, res: same('2k', '4k', '8k'), refsField: 'images', maxRefs: 10, extra: { ...PNG, num_images: 1 } },
  'minimax-h3': { path: 'minimax/h3-image/text-to-image', edit: 'minimax/h3-image/edit', ratios: R_WS, res: same('1k', '2k', '4k'), refsField: 'images', maxRefs: 16, extra: PNG },
  'ideogram-4-6': { path: 'ideogram-ai/ideogram-v4.6', edit: 'ideogram-ai/ideogram-v4.6/edit', ratios: ['1:1', '4:3', '3:4', '3:2', '2:3', '16:9', '9:16'], res: same('1k', '2k', '4k'), refs: 'first', refsField: 'image', restField: 'reference_images', maxRefs: 5, extra: { quality: 'medium' }, textExtra: { enable_prompt_expansion: false } },
  'grok-imagine-2': { path: 'x-ai/grok-imagine-image-v2.0/text-to-image', edit: 'x-ai/grok-imagine-image-v2.0/edit', ratios: R_GROK, editRatio: false, res: same('1k', '2k'), refsField: 'images', maxRefs: 3, extra: { quality: 'medium' } },
  'recraft-4-1-pro': { path: 'recraft-ai/recraft-v4.1-pro/text-to-image', ratioField: 'image_size', ratios: ['1:1', '16:9', '9:16', '4:3', '3:4'], maxRefs: 0 },
  'mai-image-2-7': { path: 'microsoft/mai-image-2.7/text-to-image', edit: 'microsoft/mai-image-2.7/edit', ratios: ['1:1', '16:9', '9:16', '4:3', '3:4', '3:2', '2:3', '21:9', '9:21'], res: same('1k', '2k'), editRatio: false, editRes: false, refsField: 'images', maxRefs: 5 },
  'nano-banana-pro': { path: 'google/nano-banana-pro/text-to-image', edit: 'google/nano-banana-pro/edit', ratios: R_GEMINI, res: same('1k', '2k', '4k'), refsField: 'images', maxRefs: 8, extra: PNG },
  // Docs read 9 Dec 2026 (wavespeed.ai/models/google/nano-banana-3): resolution 1k to 8k, up to 14 images.
  'nano-banana-3': { path: 'google/nano-banana-3/text-to-image', edit: 'google/nano-banana-3/edit', ratios: R_GEMINI, res: same('1k', '2k', '4k', '8k'), refsField: 'images', maxRefs: 14, extra: PNG },
  'nano-banana-2-1': { path: 'google/nano-banana-2.1/text-to-image', edit: 'google/nano-banana-2.1/edit', ratios: R_GEMINI, res: same('1k', '2k', '4k'), refsField: 'images', maxRefs: 10, extra: PNG },
  'seedream-5-pro': { path: 'bytedance/seedream-v5.0-pro', edit: 'bytedance/seedream-v5.0-pro/edit', ratios: R_WS, res: same('1k', '1.5k', '2k'), refsField: 'images', maxRefs: 10, extra: PNG },
  'z-image-turbo': { path: 'wavespeed-ai/z-image/turbo', size: 'w*h', max: 1536, seed: true, maxRefs: 0, extra: PNG },
  'z-image-base': { path: 'wavespeed-ai/z-image/base', size: 'w*h', max: 1536, seed: true, maxRefs: 0, extra: PNG },
  'moss-image': { path: 'wavespeed-ai/moss-image/text-to-image', ratios: R_WS, res: same('1k', '1.5k', '2k'), seed: true, maxRefs: 0, extra: PNG },
  'hidream-i1': { path: 'wavespeed-ai/hidream-i1-full', size: 'w*h', max: 1536, seed: true, maxRefs: 0, extra: PNG },
  'qwen-2-1': { path: 'wavespeed-ai/qwen-image-2.1/text-to-image', edit: 'wavespeed-ai/qwen-image-2.1/edit', ratios: R_WS, res: same('1k', '1.5k', '2k'), refsField: 'images', maxRefs: 10, seed: true, extra: PNG },
  'qwen-3': { path: 'alibaba/qwen-image-3.0/text-to-image', edit: 'alibaba/qwen-image-3.0/edit', ratios: R_QWEN, res: same('1k', '2k'), refsField: 'images', maxRefs: 3, seed: true, extra: { enable_prompt_expansion: false } },
  'qwen-3-pro': { path: 'alibaba/qwen-image-3.0-pro/text-to-image', edit: 'alibaba/qwen-image-3.0-pro/edit', ratios: R_QWEN, res: same('1k', '2k'), refsField: 'images', maxRefs: 3, seed: true, extra: { enable_prompt_expansion: false } },
  'flux-3': { path: 'black-forest-labs/flux-3/text-to-image', edit: 'black-forest-labs/flux-3/image-edit', ratios: R_FLUX.filter((r) => r !== '9:21'), res: same('1k', '2k', '4k'), refsField: 'images', maxRefs: 10, extra: PNG },
  'flux-3-klein': { path: 'wavespeed-ai/flux-3-klein-image-distilled/text-to-image', edit: 'wavespeed-ai/flux-3-klein-image-distilled/edit', ratios: R_WS, res: same('1k', '1.5k', '2k'), refsField: 'images', maxRefs: 3, seed: true, extra: PNG },
  'flux-2-dev': { path: 'wavespeed-ai/flux-2-dev/text-to-image', size: 'w*h', max: 2048, seed: true, maxRefs: 0 },
  'flux-2-pro': { path: 'wavespeed-ai/flux-2-pro/text-to-image', edit: 'wavespeed-ai/flux-2-pro/edit', size: 'w*h', max: 2048, refsField: 'images', maxRefs: 3, seed: true },
  'flux-2-max': { path: 'wavespeed-ai/flux-2-max/text-to-image', edit: 'wavespeed-ai/flux-2-max/edit', size: 'w*h', max: 2048, refsField: 'images', maxRefs: 3, seed: true },
  'nano-banana-2': { path: 'google/nano-banana-2/text-to-image', edit: 'google/nano-banana-2/edit', ratios: R_GEMINI, res: same('1k', '2k', '4k'), refsField: 'images', maxRefs: 10, extra: PNG },
  'nano-banana-2-lite': { path: 'google/nano-banana-2-lite/text-to-image', edit: 'google/nano-banana-2-lite/edit', ratios: R_GEMINI, refsField: 'images', maxRefs: 10, extra: PNG },
  'nano-banana': { path: 'google/nano-banana/text-to-image', edit: 'google/nano-banana/edit', ratios: R_GEMINI, refsField: 'images', maxRefs: 10, extra: PNG },
  'gpt-image-2': gptWs('openai/gpt-image-2'),
  'gpt-image-2-5-flare': gptWs('openai/gpt-image-2.5-flare'),
  'gpt-image-2-5-sunburst': gptWs('openai/gpt-image-2.5-sunburst'),
  'gpt-image-2-6-flare': gptWs('openai/gpt-image-2.6-flare'),
  'gpt-image-2-6-sunburst': gptWs('openai/gpt-image-2.6-sunburst'),
  'seedream-5-lite': { path: 'bytedance/seedream-v5.0-lite', edit: 'bytedance/seedream-v5.0-lite/edit', size: 'w*h', max: 4096, refsField: 'images', maxRefs: 10, extra: PNG },
  'seedream-5-flash': { path: 'bytedance/seedream-v5.0-flash', edit: 'bytedance/seedream-v5.0-flash/edit', ratios: R_WS, res: same('1k', '1.5k', '2k'), refsField: 'images', maxRefs: 10, extra: PNG },
  'ideogram-4-5': { path: 'ideogram-ai/ideogram-v4.5', ratios: ['1:1', '4:3', '3:4', '3:2', '2:3', '16:9', '9:16'], res: same('1k', '2k'), maxRefs: 0, extra: { quality: 'medium', enable_prompt_expansion: false } },
  'krea-3': { path: 'krea/v3/text-to-image', edit: 'krea/v3/edit', size: 'w*h', max: 4096, refsField: 'images', maxRefs: 8, seed: true, extra: PNG },
  'krea-2-turbo': { path: 'wavespeed-ai/krea-v2/turbo', ratios: R_WS, res: same('1k'), seed: true, maxRefs: 0 },
};

const REPLICATE = {
  'kling-4': { path: 'kwaivgi/kling-v4-image', ratios: R_8, res: same('2k', '4k', '8k'), refsField: 'reference_images', maxRefs: 10 },
  'grok-imagine-2': { path: 'xai/grok-imagine-image-2', ratios: R_GROK, editRatio: false, res: same('1k', '2k'), refs: 'one', refsField: 'image', maxRefs: 1, extra: { quality: 'medium' } },
  'recraft-4-1-pro': { path: 'recraft-ai/recraft-v4.1-pro', ratios: ['1:1', '4:3', '3:4', '3:2', '2:3', '16:9', '9:16', '1:2', '2:1', '4:5', '5:4'], maxRefs: 0 },
  'nano-banana-pro': { path: 'google/nano-banana-pro', ratios: R_GEMINI, res: upper('1k', '2k', '4k'), refsField: 'image_input', maxRefs: 8, extra: PNG },
  'nano-banana-3': { path: 'google/nano-banana-3', ratios: R_GEMINI, res: upper('1k', '2k', '4k', '8k'), refsField: 'image_input', maxRefs: 14, extra: PNG },
  'nano-banana-2-1': { path: 'google/nano-banana-2.1', ratios: R_GEMINI, res: upper('1k', '2k', '4k'), refsField: 'image_input', maxRefs: 10, extra: PNG },
  'seedream-5-pro': { path: 'bytedance/seedream-5-pro', ratios: R_8, res: upper('1k', '2k'), resField: 'size', refsField: 'image_input', maxRefs: 10, extra: PNG },
  'flux-3': { path: 'black-forest-labs/flux-3-image', ratios: R_FLUX, res: same('1k', '1.5k', '2k', '4k'), refsField: 'images', maxRefs: 10, extra: PNG },
  'z-image-turbo': { path: 'prunaai/z-image-turbo', size: 'wh', max: 2048, seed: true, maxRefs: 0, extra: PNG },
  'z-image-base': { path: 'prunaai/z-image', size: 'wh', max: 2048, seed: true, maxRefs: 0, extra: PNG },
  'nano-banana-2': { path: 'google/nano-banana-2', ratios: R_GEMINI, res: upper('1k', '2k', '4k'), refsField: 'image_input', maxRefs: 10, extra: PNG },
  'nano-banana-2-lite': { path: 'google/nano-banana-2-lite', ratios: R_GEMINI, refsField: 'image_input', maxRefs: 10, extra: PNG },
  'nano-banana': { path: 'google/nano-banana', ratios: R_GEMINI, refsField: 'image_input', maxRefs: 10, extra: PNG },
  'gpt-image-2': gptRep('gpt-image-2'),
  'gpt-image-2-5-flare': gptRep('gpt-image-2.5-flare'),
  'gpt-image-2-5-sunburst': gptRep('gpt-image-2.5-sunburst'),
  'gpt-image-2-6-flare': gptRep('gpt-image-2.6-flare'),
  'gpt-image-2-6-sunburst': gptRep('gpt-image-2.6-sunburst'),
  'seedream-5-lite': { path: 'bytedance/seedream-5-lite', ratios: R_8, res: upper('2k', '3k'), resField: 'size', refsField: 'image_input', maxRefs: 14, extra: PNG },
  'flux-2-dev': { path: 'black-forest-labs/flux-2-dev', ratios: R_FLUX2, seed: true, maxRefs: 0, extra: PNG },
  'flux-2-pro': { path: 'black-forest-labs/flux-2-pro', ratios: R_FLUX2, res: { '1mp': '1 MP', '2mp': '2 MP' }, refsField: 'input_images', maxRefs: 8, seed: true, extra: PNG },
  'flux-2-max': { path: 'black-forest-labs/flux-2-max', ratios: R_FLUX2, res: { '1mp': '1 MP', '2mp': '2 MP' }, refsField: 'input_images', maxRefs: 8, seed: true, extra: PNG },
  'krea-3': { path: 'krea/krea-3', ratios: ['1:1', '4:5', '3:4', '2:3', '9:16', '5:4', '4:3', '3:2', '16:9', '21:9'], res: same('1k', '2k'), refsField: 'images', maxRefs: 8, seed: true },
};

const BFL = {
  'flux-3-1': { path: 'flux-3.1-image', ratios: R_FLUX, res: same('1k', '2k', '4k'), refsField: 'images', maxRefs: 10, extra: { grounding: 'off', mode: 'quality', ...PNG } },
  'flux-3': { path: 'flux-3-image', ratios: R_FLUX, res: same('1k', '1.5k', '2k', '4k'), refsField: 'images', maxRefs: 10, extra: { grounding: false } },
  'flux-3-klein': { path: 'flux-3-image-klein', ratios: R_FLUX, res: same('1k', '2k', '4k'), refsField: 'images', maxRefs: 10, seed: true, extra: PNG },
  'flux-2-pro': { path: 'flux-2-pro', size: 'wh', max: 2048, refs: 'numbered', refsField: 'input_image', maxRefs: 8, seed: true, extra: { disable_pup: true, ...PNG } },
  'flux-2-max': { path: 'flux-2-max', size: 'wh', max: 2048, refs: 'numbered', refsField: 'input_image', maxRefs: 8, seed: true, extra: { disable_pup: true, ...PNG } },
  // Sheets read 8 Dec 2026 (api.bfl.ai/openapi.json)
  'flux-2-flex': { path: 'flux-2-flex', size: 'wh', max: 2048, refs: 'numbered', refsField: 'input_image', maxRefs: 8, seed: true, extra: { prompt_upsampling: false, ...PNG } },
  'flux-2-klein-9b': { path: 'flux-2-klein-9b', size: 'wh', max: 2048, refs: 'numbered', refsField: 'input_image', maxRefs: 4, seed: true, extra: PNG },
  'flux-2-klein-4b': { path: 'flux-2-klein-4b', size: 'wh', max: 2048, refs: 'numbered', refsField: 'input_image', maxRefs: 4, seed: true, extra: PNG },
  'flux-kontext-max': { path: 'flux-kontext-max', ratios: R_FLUX, refs: 'numbered', refsField: 'input_image', maxRefs: 4, seed: true, extra: PNG },
  'flux-kontext-pro': { path: 'flux-kontext-pro', ratios: R_FLUX, refs: 'numbered', refsField: 'input_image', maxRefs: 4, seed: true, extra: PNG },
  'flux-1-1-pro-ultra': { path: 'flux-pro-1.1-ultra', ratios: R_FLUX, maxRefs: 0, seed: true, extra: PNG },
  'flux-1-1-pro': { path: 'flux-pro-1.1', size: 'wh', max: 1440, step: 32, maxRefs: 0, seed: true, extra: PNG },
  'flux-1-dev': { path: 'flux-dev', size: 'wh', max: 1440, step: 32, maxRefs: 0, seed: true, extra: PNG },
};

// imagineart-2.0-edit also exists, but it takes images as public links only and the API has no way to upload one.
const R_IA15 = ['1:1', '9:16', '16:9', '4:3', '3:4', '2:3', '3:2'];
const IMAGINEART = {
  'imagineart-1-5-pro': { path: 'imagineart-1.5-pro', ratios: R_IA15, maxRefs: 0 },
  'imagineart-1-5': { path: 'imagineart-1.5', ratios: R_IA15, maxRefs: 0 },
  'imagineart-2': { path: 'imagineart-2.0', ratios: ['1:1', '9:16', '16:9', '4:3', '3:4', '2:3', '3:2', '21:9', '4:5', '5:4'], maxRefs: 0 },
  'z-image-turbo': { path: 'z-image-turbo', ratios: ['1:1', '16:9', '4:3', '3:4', '3:2', '2:3', '21:9', '9:16'], maxRefs: 0 },
};
// The other models only exist through a connected ImagineArt account (lib/imagineart-account.js), never with an API key.
for (const [id, m] of Object.entries(require('./imagineart-models').ACCOUNT_MODELS)) {
  if (!IMAGINEART[id]) IMAGINEART[id] = { path: m.name, ratios: m.ratios, maxRefs: 0, accountOnly: true };
}

// ToAPIs: one address for every model (its name is in the request), the ratio in "size" (or "aspect_ratio"), images as links.
const toa = (path, more) => ({ path, ratioField: 'size', refsField: 'image_urls', ...more });
const R_TOA = ['1:1', '3:2', '2:3', '4:3', '3:4', '5:4', '4:5', '16:9', '9:16', '21:9'];
const R_TOA7 = ['1:1', '4:3', '3:4', '16:9', '9:16', '3:2', '2:3'];
const R_TOA9 = [...R_8, '9:21'];
const meta = (...ids) => ({ res: upper(...ids), resField: 'metadata' });
const gptToa = (path) => toa(path, { ratios: R_TOA, res: upper('1k', '2k', '4k'), maxRefs: 10, extra: { quality: 'high' } });
const qwenToa = (path) => toa(path, { ratios: R_TOA7, res: upper('1k', '2k'), maxRefs: 3, extra: { metadata: { prompt_extend: false } } });
const TOAPIS = {
  'nano-banana-pro': toa('gemini-3-pro-image-preview', { ratios: R_GEMINI, ...meta('1k', '2k', '4k'), maxRefs: 8 }),
  'nano-banana-2-1': toa('gemini-nano-banana-2.1', { ratios: R_GEMINI, ...meta('1k', '2k', '4k'), maxRefs: 10 }),
  'nano-banana-2': toa('gemini-3.1-flash-image-preview', { ratios: R_GEMINI, ...meta('1k', '2k', '4k'), maxRefs: 10 }),
  'nano-banana': toa('gemini-2.5-flash-image-preview', { ratios: R_GEMINI, maxRefs: 3 }),
  'gpt-image-2': toa('gpt-image-2', { ratios: [...R_TOA, '2:1', '1:2', '9:21'], res: same('1k', '2k', '4k'), maxRefs: 16 }),
  'gpt-image-2-5-flare': gptToa('gpt-image-2.5-flare'),
  'gpt-image-2-5-sunburst': gptToa('gpt-image-2.5-sunburst'),
  'gpt-image-2-6-flare': gptToa('gpt-image-2.6-flare'),
  'gpt-image-2-6-sunburst': gptToa('gpt-image-2.6-sunburst'),
  'qwen-3': qwenToa('qwen-image-3.0'),
  'qwen-3-pro': qwenToa('qwen-image-3.0-pro'),
  'flux-2-pro': toa('flux-2-pro', { ratios: R_TOA7, ...meta('1k', '2k'), maxRefs: 8 }),
  'flux-2-flex': toa('flux-2-flex', { ratios: R_TOA7, ...meta('1k', '2k'), maxRefs: 4 }),
  'seedream-5-5': toa('doubao-seedream-5-5', { ratioField: 'aspect_ratio', ratios: R_8, res: upper('1k', '1.5k', '2k', '3k'), maxRefs: 10 }),
  'seedream-5-pro': toa('doubao-seedream-5-0-pro', { ratios: R_TOA9, ...meta('1k', '2k'), maxRefs: 10 }),
  'seedream-5-lite': toa('doubao-seedream-5-0-lite', { ratios: R_TOA9, ...meta('2k', '3k'), maxRefs: 14 }),
  'seedream-4-5': toa('doubao-seedream-4-5', { ratios: R_TOA9, ...meta('2k', '4k'), maxRefs: 5 }),
  'seedream-4': toa('doubao-seedream-4-0', { ratios: R_TOA9, ...meta('1k', '2k', '4k'), maxRefs: 5 }),
  'kling-4': toa('kling-image-4.0', { ratioField: 'aspect_ratio', ratios: R_8, res: upper('2k', '4k', '8k'), maxRefs: 10 }),
  'minimax-h3': toa('minimax-h3-image', { ratioField: 'aspect_ratio', ratios: R_WS, res: upper('1k', '2k', '4k'), maxRefs: 16, extra: PNG }),
  'grok-imagine-2': toa('grok-image-2.0', { ratioField: 'aspect_ratio', ratios: R_TOA7, res: same('1k'), maxRefs: 5, extra: { quality: 'medium' } }),
};

// AceDataCloud: one key, one address per family of models (Nano Banana, Seedream, FLUX, Qwen-Image, GPT Image, Midjourney).
// Each is asked in async: it answers at once with a task id, then the task is read with a POST on that family's /tasks.
// Docs (read 8 Dec 2026): github.com/AceDataCloud/{NanoBananaAPI,SeedreamAPI,FluxAPI,QwenImageAPI,OpenAIAPI}/docs, and MidjourneyMCP (no public doc page).
// The job id keeps the family ("seedream.<task id>"), so the right /tasks is asked.
const MP = { '1k': 1, '1.5k': 2.25, '2k': 4, '3k': 9, '4k': 16, '1mp': 1, '2mp': 2 };
// Width and height in the asked proportion, about mp megapixels, multiples of 16, within a pixel budget and a longest side.
function pixels(width, height, resolution, { mp = 1, min = 0, max = Infinity, side = Infinity } = {}) {
  let area = Math.min(Math.max((MP[String(resolution || '').toLowerCase()] || mp) * 1048576, min), max);
  const r = width / height;
  let w = Math.sqrt(area * r);
  let h = w / r;
  const k = Math.min(1, side / Math.max(w, h));
  w = Math.floor((w * k) / 16) * 16;
  h = Math.floor((h * k) / 16) * 16;
  return [Math.max(256, w), Math.max(256, h)];
}
const R_ACE_FLUX = ['1:1', '16:9', '21:9', '3:2', '2:3', '4:5', '5:4', '3:4', '4:3', '9:16', '9:21'];
const R_MJ = ['1:1', '4:5', '3:4', '2:3', '9:16', '5:4', '4:3', '3:2', '16:9', '21:9'];
const nanoAce = (model, more = {}) => ({
  path: 'nano-banana', maxRefs: 10, ...more,
  input: (a, images) => ({
    action: images.length ? 'edit' : 'generate', model, prompt: a.prompt, count: 1,
    aspect_ratio: pickRatio(R_GEMINI, a.width, a.height),
    ...(more.res ? { resolution: more.res[String(a.resolution || '').toLowerCase()] || Object.values(more.res)[0] } : {}),
    ...(images.length ? { image_urls: images } : {}),
  }),
});
// Seedream takes its size in pixels ("2048x1152"), images as links or data URLs.
const seedAce = (model, maxRefs) => ({
  path: 'seedream', maxRefs,
  input: (a, images) => {
    const [w, h] = pixels(a.width, a.height, a.resolution, { side: 4096 });
    return { model, prompt: a.prompt, size: `${w}x${h}`, output_format: 'png', watermark: false, ...(images.length ? { image: images.length === 1 ? images[0] : images } : {}) };
  },
});
// FLUX 2 at AceDataCloud: text only (its editing is for Kontext models), the size as a ratio.
const fluxAce = (model) => ({
  path: 'flux', maxRefs: 0,
  input: (a) => ({ action: 'generate', model, prompt: a.prompt, size: pickRatio(R_ACE_FLUX, a.width, a.height), count: 1 }),
});
// Qwen-Image 3: images must be public links (no upload address), so text only here. Size "1024*1024", 512² to 2048².
const qwenAce = (model) => ({
  path: 'qwen-image', maxRefs: 0,
  input: (a) => {
    const [w, h] = pixels(a.width, a.height, a.resolution, { min: 262144, max: 4194304, side: 2048 });
    return { model, prompt: a.prompt, size: `${w}*${h}`, n: 1, prompt_extend: false, watermark: false };
  },
});
// GPT Image: OpenAI-style. Text to /openai/images/generations, images as files to /openai/images/edits.
// Size in pixels, multiples of 16, longest side 3840, at most 8,294,400 pixels.
const gptAce = (model) => ({
  path: 'openai-generate', edit: 'openai-edit', maxRefs: 16,
  input: (a, images) => {
    const [w, h] = pixels(a.width, a.height, a.resolution, { min: 655360, max: 8294400, side: 3840 });
    return { model, prompt: a.prompt, size: `${w}x${h}`, n: 1, quality: 'high', output_format: 'png', ...(images.length ? { images } : {}) };
  },
});
const ACEDATA = {
  'nano-banana-pro': nanoAce('nano-banana-pro', { res: upper('1k', '2k', '4k'), maxRefs: 8 }),
  'nano-banana-2-1': nanoAce('nano-banana-2.1', { res: upper('1k', '2k', '4k') }),
  'nano-banana-2': nanoAce('nano-banana-2', { res: upper('1k', '2k', '4k') }),
  'nano-banana-2-lite': nanoAce('nano-banana-2-lite'),
  'nano-banana': nanoAce('nano-banana'),
  'seedream-5-5': seedAce('doubao-seedream-5-5-261028', 10),
  'seedream-5-pro': seedAce('doubao-seedream-5-0-pro-260628', 10),
  'seedream-5-flash': seedAce('doubao-seedream-5-0-flash-260915', 10),
  'seedream-5-lite': seedAce('doubao-seedream-5-0-lite-260128', 14),
  'seedream-4-5': seedAce('doubao-seedream-4-5-251128', 5),
  'seedream-4': seedAce('doubao-seedream-4-0-250828', 5),
  'flux-2-pro': fluxAce('flux-2-pro'),
  'flux-2-flex': fluxAce('flux-2-flex'),
  'flux-2-max': fluxAce('flux-2-max'),
  'qwen-3': qwenAce('qwen-image-3.0'),
  'qwen-3-pro': qwenAce('qwen-image-3.0-pro'),
  'gpt-image-2': gptAce('gpt-image-2'),
  'gpt-image-2-5-flare': gptAce('gpt-image-2.5-flare'),
  'gpt-image-2-5-sunburst': gptAce('gpt-image-2.5-sunburst'),
  'gpt-image-2-6-flare': gptAce('gpt-image-2.6-flare'),
  'gpt-image-2-6-sunburst': gptAce('gpt-image-2.6-sunburst'),
  // Midjourney V8.2: text only (its image prompts are public links inside the prompt). The ratio goes in the prompt (--ar).
  // It makes a grid of four: split_images gives the four images one by one.
  midjourney: {
    path: 'midjourney', maxRefs: 0,
    input: (a) => ({ action: 'generate', prompt: `${a.prompt} --ar ${pickRatio(R_MJ, a.width, a.height)}`, version: '8.2', mode: 'fast', split_images: true, translation: false }),
  },
};
// Where each family is asked, and where its tasks are read.
const ACE_ROUTES = {
  'nano-banana': ['/nano-banana/images', 'nano-banana'],
  seedream: ['/seedream/images', 'seedream'],
  flux: ['/flux/images', 'flux'],
  'qwen-image': ['/qwen-image/images', 'qwen-image'],
  'openai-generate': ['/openai/images/generations', 'openai'],
  'openai-edit': ['/openai/images/edits', 'openai'],
  midjourney: ['/midjourney/imagine', 'midjourney'],
};
const ACE_TASKS = new Set(Object.values(ACE_ROUTES).map((r) => r[1]));
// GPT Image edits: the reference images go as files, in a form.
function aceForm(input) {
  const form = new FormData();
  for (const [k, v] of Object.entries(input)) {
    if (k === 'images') v.forEach((ref) => { const f = bytesOf(ref); form.append('image', new Blob([f.bytes], { type: f.type }), `reference.${f.ext}`); });
    else form.append(k, String(v));
  }
  return form;
}

// OpenRouter: one address for every model (its name is in the request), reference images sent as they are.
// Docs (read 8 Dec 2026): openrouter.ai/docs/guides/overview/multimodal/image-generation and GET /api/v1/images/models.
const orm = (path, maxRefs, ratios, more = {}) => ({ path, maxRefs, ratios: ratios.split(' '), refsField: 'input_references', ...more });
const OPENROUTER = {
  'flux-3-1': orm('black-forest-labs/flux-3-1-image', 10, '1:1 4:5 3:4 2:3 9:16 1:2 9:21 5:4 4:3 3:2 16:9 21:9 2:1', { res: upper('1k', '1.5k', '2k', '4k'), extra: { quality: 'high', output_format: 'png' } }),
  'flux-3': orm('black-forest-labs/flux-3-image', 10, '1:1 4:5 3:4 2:3 9:16 1:2 9:21 5:4 4:3 3:2 16:9 21:9 2:1', { res: upper('1k', '1.5k', '2k', '4k') }),
  'flux-3-klein': orm('black-forest-labs/flux-3-image-klein', 10, '1:1 4:5 3:4 2:3 9:16 1:2 9:21 5:4 4:3 3:2 16:9 21:9 2:1', { res: upper('1k', '1.5k', '2k', '4k'), seed: true, extra: { output_format: 'png' } }),
  'flux-2-pro': orm('black-forest-labs/flux.2-pro', 8, '1:1 4:5 3:4 2:3 9:16 4:3 3:2 16:9 21:9', { seed: true, extra: { output_format: 'png' } }),
  'flux-2-flex': orm('black-forest-labs/flux.2-flex', 8, '1:1 3:4 2:3 9:16 4:3 3:2 16:9 21:9', { seed: true, extra: { output_format: 'png' } }),
  'flux-2-max': orm('black-forest-labs/flux.2-max', 8, '1:1 3:4 2:3 9:16 4:3 3:2 16:9 21:9', { seed: true, extra: { output_format: 'png' } }),
  'flux-2-klein-4b': orm('black-forest-labs/flux.2-klein-4b', 4, '1:1 3:4 2:3 9:16 4:3 3:2 16:9 21:9', { seed: true, extra: { output_format: 'png' } }),
  'nano-banana-pro': orm('google/gemini-3-pro-image', 8, '1:1 4:5 3:4 2:3 9:16 5:4 4:3 3:2 16:9 21:9', { res: upper('1k', '2k', '4k') }),
  'nano-banana-3': orm('google/gemini-nano-banana-3', 14, '1:1 4:5 3:4 2:3 9:16 5:4 4:3 3:2 16:9 21:9', { res: upper('1k', '2k', '4k') }),
  'nano-banana-2-1': orm('google/gemini-nano-banana-2.1', 10, '1:1 4:5 3:4 2:3 9:16 5:4 4:3 3:2 16:9 21:9', { res: upper('1k', '2k', '4k') }),
  'nano-banana-2': orm('google/gemini-3.1-flash-image', 10, '1:1 4:5 3:4 2:3 9:16 5:4 4:3 3:2 16:9 21:9', { res: upper('1k', '2k', '4k') }),
  'nano-banana-2-lite': orm('google/gemini-3.1-flash-lite-image', 10, '1:1 4:5 3:4 2:3 9:16 5:4 4:3 3:2 16:9 21:9', { res: upper('1k') }),
  'nano-banana': orm('google/gemini-2.5-flash-image', 3, '1:1 4:5 3:4 2:3 9:16 5:4 4:3 3:2 16:9 21:9'),
  'gpt-image-2': orm('openai/gpt-image-2', 16, '1:1 4:5 3:4 2:3 9:16 1:2 5:4 4:3 3:2 16:9 21:9 2:1', { extra: { quality: 'high', output_format: 'png' } }),
  'gpt-image-2-5-flare': orm('openai/gpt-image-2.5-flare', 16, '1:1 4:5 3:4 2:3 9:16 1:2 5:4 4:3 3:2 16:9 21:9 2:1', { extra: { quality: 'high', output_format: 'png' } }),
  'gpt-image-2-5-sunburst': orm('openai/gpt-image-2.5-sunburst', 16, '1:1 4:5 3:4 2:3 9:16 1:2 5:4 4:3 3:2 16:9 21:9 2:1', { extra: { quality: 'high', output_format: 'png' } }),
  'gpt-image-2-6-flare': orm('openai/gpt-image-2.6-flare', 16, '1:1 4:5 3:4 2:3 9:16 1:2 5:4 4:3 3:2 16:9 21:9 2:1', { extra: { quality: 'high', output_format: 'png' } }),
  'gpt-image-2-6-sunburst': orm('openai/gpt-image-2.6-sunburst', 16, '1:1 4:5 3:4 2:3 9:16 1:2 5:4 4:3 3:2 16:9 21:9 2:1', { extra: { quality: 'high', output_format: 'png' } }),
  'seedream-5-5': orm('bytedance-seed/seedream-5-5', 10, '1:1 4:5 3:4 2:3 9:16 1:2 9:21 5:4 4:3 3:2 16:9 21:9 2:1', { res: upper('1k', '1.5k', '2k'), seed: true, extra: { output_format: 'png' } }),
  'seedream-5-pro': orm('bytedance-seed/seedream-5-0-pro', 10, '1:1 4:5 3:4 2:3 9:16 1:2 9:21 5:4 4:3 3:2 16:9 21:9 2:1', { res: upper('1k', '1.5k', '2k'), seed: true, extra: { output_format: 'png' } }),
  'seedream-5-lite': orm('bytedance-seed/seedream-5-0-lite', 14, '1:1 4:5 3:4 2:3 9:16 1:2 9:21 5:4 4:3 3:2 16:9 21:9 2:1', { res: upper('2k', '4k'), seed: true, extra: { output_format: 'png' } }),
  'seedream-5-flash': orm('bytedance-seed/seedream-5-0-flash', 10, '1:1 4:5 3:4 2:3 9:16 1:2 9:21 5:4 4:3 3:2 16:9 21:9 2:1', { res: upper('1k', '1.5k', '2k'), seed: true, extra: { output_format: 'png' } }),
  'seedream-4-5': orm('bytedance-seed/seedream-4.5', 10, '1:1 4:5 3:4 2:3 9:16 1:2 9:21 5:4 4:3 3:2 16:9 21:9 2:1', { res: upper('1k', '2k', '4k'), seed: true }),
  'recraft-2': orm('recraft/recraft-v2', 0, '1:1 4:5 3:4 2:3 9:16 1:2 5:4 4:3 3:2 16:9 2:1'),
  'recraft-3': orm('recraft/recraft-v3', 0, '1:1 4:5 3:4 2:3 9:16 1:2 5:4 4:3 3:2 16:9 2:1'),
  'recraft-4': orm('recraft/recraft-v4', 0, '1:1 4:5 3:4 2:3 9:16 1:2 5:4 4:3 3:2 16:9 2:1'),
  'recraft-4-pro': orm('recraft/recraft-v4-pro', 0, '1:1 4:5 3:4 2:3 9:16 1:2 5:4 4:3 3:2 16:9 2:1'),
  'recraft-4-1': orm('recraft/recraft-v4.1', 0, '1:1 4:5 3:4 2:3 9:16 1:2 5:4 4:3 3:2 16:9 2:1'),
  'recraft-4-1-pro': orm('recraft/recraft-v4.1-pro', 0, '1:1 4:5 3:4 2:3 9:16 1:2 5:4 4:3 3:2 16:9 2:1'),
  'recraft-4-1-flash': orm('recraft/recraft-v4.1-flash', 0, '1:1 4:5 3:4 2:3 9:16 1:2 5:4 4:3 3:2 16:9 2:1'),
  'recraft-4-1-utility': orm('recraft/recraft-v4.1-utility', 0, '1:1 4:5 3:4 2:3 9:16 1:2 5:4 4:3 3:2 16:9 2:1'),
  'recraft-4-1-utility-pro': orm('recraft/recraft-v4.1-utility-pro', 0, '1:1 4:5 3:4 2:3 9:16 1:2 5:4 4:3 3:2 16:9 2:1'),
  'grok-imagine-2': orm('x-ai/grok-imagine-image-2.0', 5, '1:1 3:4 2:3 9:16 1:2 4:3 3:2 16:9 21:9 2:1', { res: upper('1k', '2k'), extra: { quality: 'medium' } }),
  'krea-2-large': orm('krea/krea-2-large', 0, '1:1 4:5 3:4 2:3 9:16 4:3 3:2 16:9', { res: upper('1k'), seed: true }),
  'krea-2-medium': orm('krea/krea-2-medium', 0, '1:1 4:5 3:4 2:3 9:16 4:3 3:2 16:9', { res: upper('1k'), seed: true }),
  'qwen-3': orm('qwen/qwen-image-3', 3, '1:1 4:5 3:4 2:3 9:16 1:2 5:4 4:3 3:2 16:9 2:1', { res: upper('1k', '2k'), seed: true }),
  'qwen-3-pro': orm('qwen/qwen-image-3-pro', 3, '1:1 4:5 3:4 2:3 9:16 1:2 5:4 4:3 3:2 16:9 2:1', { res: upper('1k', '2k'), seed: true }),
  'muse-image': orm('meta/muse-image', 10, '1:1 4:5 3:4 2:3 9:16 1:2 9:21 5:4 4:3 3:2 16:9 21:9 2:1', { extra: { output_format: 'png' } }),
  'mai-image-2-7': orm('microsoft/mai-image-2.7', 5, '1:1 3:4 2:3 9:16 4:3 3:2 16:9'),
  'minimax-h3': orm('minimax/minimax-h3-image', 16, '1:1 4:5 3:4 2:3 9:16 1:2 9:21 5:4 4:3 3:2 16:9 21:9 2:1', { res: upper('1k', '2k', '4k'), extra: { output_format: 'png' } }),
};

// Higgsfield. Its own models (Soul) are text only here: their "character" is one trained in a Higgsfield account. Seeds from 1 to 1000000.
// Docs (read 8 Dec 2026): https://docs.higgsfield.ai/docs/llms.txt
const soul = (path) => ({ path, ratios: ['9:16', '16:9', '4:3', '3:4', '1:1', '2:3', '3:2'], res: same('720p', '1080p'), seed: true, seedMin: 1, seedMax: 1000000, maxRefs: 0, extra: { batch_size: 1, enhance_prompt: false } });
const HIGGSFIELD = {
  // With a reference image, Soul 2 has its own address and takes one image.
  'soul-2': { ...soul('higgsfield-ai/soul/v2/standard'), edit: 'higgsfield-ai/soul/v2/image-to-image', refsField: 'image_url', refs: 'one', maxRefs: 1 },
  // "olive skin" gives a green face on Soul Cinema (tried 2026-12-08).
  'soul-cinema': { ...soul('higgsfield-ai/soul/cinema'), words: [['olive skin', 'tan skin']] },
  soul: soul('higgsfield-ai/soul/standard'),
  'z-image-turbo': { path: 'z-image/turbo', ratios: R_QWEN, res: same('1k', '2k'), seed: true, maxRefs: 0, extra: { prompt_extend: false } },
  'grok-imagine-2': { path: 'xai/grok-imagine-image-2.0', ratios: R_GROK, res: same('1k', '2k'), refsField: 'image_urls', maxRefs: 10, extra: { quality: 'medium' } },
  'recraft-4-1-pro': { path: 'recraft/v4.1/pro/text-to-image', ratios: ['1:1', '2:1', '1:2', '3:2', '2:3', '4:3', '3:4', '5:4', '4:5', '16:9', '9:16'], res: same('2k'), maxRefs: 0, extra: PNG },
  'recraft-4-1': { path: 'recraft/v4.1/text-to-image', ratios: ['1:1', '2:1', '1:2', '3:2', '2:3', '4:3', '3:4', '5:4', '4:5', '16:9', '9:16'], res: same('1k'), maxRefs: 0, extra: PNG },
  'recraft-4-1-utility': { path: 'recraft/v4.1/utility/text-to-image', ratios: ['1:1', '2:1', '1:2', '3:2', '2:3', '4:3', '3:4', '5:4', '4:5', '16:9', '9:16'], res: same('1k'), maxRefs: 0, extra: PNG },
  'recraft-4-1-utility-pro': { path: 'recraft/v4.1/utility/pro/text-to-image', ratios: ['1:1', '2:1', '1:2', '3:2', '2:3', '4:3', '3:4', '5:4', '4:5', '16:9', '9:16'], res: same('2k'), maxRefs: 0, extra: PNG },
  'seedream-5-pro': { path: 'bytedance/seedream/v5.0/pro/text-to-image', edit: 'bytedance/seedream/v5.0/pro/edit', ratios: R_8, res: same('1k', '1.5k', '2k'), refsField: 'image_urls', maxRefs: 10 },
  'kling-4': { path: 'kling-image/v4.0/text-to-image', edit: 'kling-image/v4.0/edit', ratios: R_8, res: same('2k', '4k', '8k'), refsField: 'image_urls', maxRefs: 10 },
  'ideogram-4': { path: 'ideogram/v4.0', ratios: ['1:1', '2:1', '1:2', '3:2', '2:3', '4:3', '3:4', '5:4', '4:5', '16:9', '9:16'], res: same('2k'), maxRefs: 0 },
  'qwen-3': { path: 'alibaba/qwen-image-3/text-to-image', edit: 'alibaba/qwen-image-3/edit', ratios: R_QWEN, res: same('1k', '2k'), refsField: 'image_urls', maxRefs: 3, seed: true, extra: { prompt_extend: false, enable_thinking: false } },
};

const state = (s, done, failed, running) => (done.includes(s) ? 'done' : failed.includes(s) ? 'error' : running.includes(s) ? 'running' : 'queued');

// How to talk to each provider.
//   auth: the header that carries the key; ping: a free call that fails with a wrong key; amount: its balance, when it has one (read at wallet, else at ping)
//   send: where and what to post; id: the request id in the answer; poll: where to ask; read: { status, urls, error } from the answer
//   upload: turns a reference image into what the model takes (else the data URL is sent as it is)
const SPECS = {
  wavespeed: {
    name: 'WaveSpeed', env: 'WAVESPEED_API_KEY', urlEnv: 'WAVESPEED_URL', api: 'https://api.wavespeed.ai/api/v3', models: WAVESPEED,
    auth: (key) => ({ authorization: `Bearer ${key}` }),
    ping: '/balance',
    amount: (b) => ({ amount: Number(b.data && b.data.balance), unit: 'USD' }),
    send: (m, input) => [`/${m}`, input],
    id: (b) => b.data && b.data.id,
    poll: (id) => `/predictions/${id}/result`,
    read: ({ data = {} }) => ({ status: state(data.status, ['completed'], ['failed', 'cancelled', 'timeout', 'deleted'], ['processing']), urls: links(data.outputs || []), error: data.error }),
    async upload(call, ref) {
      const file = bytesOf(ref);
      const { data } = await call('/media/uploads', { filename: `reference.${file.ext}`, size: file.bytes.length });
      await putFile(data && data.upload && data.upload.url, data && data.upload && data.upload.headers, file);
      return data.download_url;
    },
  },
  replicate: {
    name: 'Replicate', env: 'REPLICATE_API_TOKEN', urlEnv: 'REPLICATE_URL', api: 'https://api.replicate.com/v1', models: REPLICATE,
    auth: (key) => ({ authorization: `Bearer ${key}` }),
    ping: '/account',
    // "owner/name:version" is a community model (one added by the user): it is run by its version.
    send: (m, input) => (m.includes(':') ? ['/predictions', { version: m.split(':')[1], input }] : [`/models/${m}/predictions`, { input }]),
    id: (b) => b.id,
    poll: (id) => `/predictions/${id}`,
    read: (b) => ({ status: state(b.status, ['succeeded'], ['failed', 'canceled', 'aborted'], ['processing']), urls: links(b.output), error: b.error }),
    async upload(call, ref) {
      const file = bytesOf(ref);
      const form = new FormData();
      form.append('content', new Blob([file.bytes], { type: file.type }), `reference.${file.ext}`);
      const b = await call('/files', form);
      return b.urls && b.urls.get;
    },
  },
  bfl: {
    name: 'Black Forest Labs', env: 'BFL_API_KEY', urlEnv: 'BFL_URL', api: 'https://api.bfl.ai/v1', models: BFL,
    auth: (key) => ({ 'x-key': key }),
    ping: '/credits',
    // 1 credit = 0.01 $
    amount: (b) => ({ amount: Number(b.credits) / 100, unit: 'USD' }),
    send: (m, input) => [`/${m}`, input],
    // BFL says where to ask (a regional server): that address is kept in the job id, and checked before the key is sent.
    id: (b) => b.polling_url && `u${toB64(b.polling_url)}`,
    poll: (id, base) => {
      const u = fromB64(id.slice(1));
      const host = (() => { try { return new URL(u); } catch (err) { return null; } })();
      if (!host) return null;
      const ours = (host.protocol === 'https:' && /(^|\.)bfl\.ai$/.test(host.hostname)) || host.origin === new URL(base).origin;
      return ours ? u : null;
    },
    read: (b) => ({ status: state(b.status, ['Ready'], ['Error', 'Failed', 'Request Moderated', 'Content Moderated', 'Task not found'], ['Pending', 'Reasoning', 'Generating']), urls: links([b.result && b.result.sample]), error: /Moderated/.test(b.status || '') ? 'refused by its content filter' : '' }),
    upload: async (call, ref) => bytesOf(ref).base64,
  },
  imagineart: {
    name: 'ImagineArt', env: 'IMAGINEART_API_KEY', urlEnv: 'IMAGINEART_URL', api: 'https://api.imagine.art/v1', models: IMAGINEART,
    auth: (key) => ({ authorization: `Bearer ${key}` }),
    // Free, and refused with a wrong key. The balance is closed to API keys ("requires a signed-in user").
    ping: '/cost',
    send: (m, input) => ['/image/generate', { model: m, input }],
    id: (b) => b.data && b.data.id,
    poll: (id) => `/generations/${id}/status`,
    read: ({ data = {} }) => ({ status: state(data.status, ['completed'], ['failed'], ['processing']), urls: links(data.images || []), error: '' }),
  },
  toapis: {
    name: 'ToAPIs', env: 'TOAPIS_API_KEY', urlEnv: 'TOAPIS_URL', api: 'https://toapis.com/v1', models: TOAPIS,
    auth: (key) => ({ authorization: `Bearer ${key}` }),
    ping: '/models',
    // An earlier address, the only one that takes this key (the new one asks for a key that manages the account). Dollars and credits.
    wallet: '/user/balance',
    amount: (b) => (b.unlimited_quota || typeof b.remain_balance !== 'number' ? {} : { amount: b.remain_balance, unit: 'USD', credits: b.remain_credits }),
    send: (m, input) => ['/images/generations', { model: m, ...input }],
    id: (b) => b.id || b.task_id,
    poll: (id) => `/images/generations/${id}`,
    read: (b) => ({ status: state(b.status, ['completed'], ['failed'], ['in_progress']), urls: links((b.result && b.result.data) || (b.url ? [b.url] : [])), error: b.error && (b.error.message || b.error) }),
    async upload(call, ref) {
      const file = bytesOf(ref);
      const form = new FormData();
      form.append('file', new Blob([file.bytes], { type: file.type }), `reference.${file.ext}`);
      const { data } = await call('/uploads/images', form);
      return data && data.url;
    },
  },
  acedata: {
    name: 'AceDataCloud', env: 'ACEDATA_API_KEY', urlEnv: 'ACEDATA_URL', api: 'https://api.acedata.cloud', models: ACEDATA,
    auth: (key) => ({ authorization: `Bearer ${key}` }),
    // No free address to test a key: reading a task that does not exist is free, and a wrong key is refused there.
    pingPost: ['/nano-banana/tasks', { id: 'kara-key-check', action: 'retrieve' }],
    send: (family, input) => {
      const [path] = ACE_ROUTES[family];
      const body = { ...input, async: true };
      return [path, family === 'openai-edit' ? aceForm(body) : body];
    },
    // The family's tasks address goes in the job id.
    id: (b, family) => b.task_id && `${ACE_ROUTES[family][1]}.${b.task_id}`,
    pollPost: (id) => {
      const dot = id.indexOf('.');
      const family = id.slice(0, dot);
      return ACE_TASKS.has(family) ? [`/${family}/tasks`, { id: id.slice(dot + 1), action: 'retrieve' }] : null;
    },
    read: (b) => {
      const r = b.response || {};
      const failed = r.success === false || /^(failed|error|cancell?ed)$/i.test(String(b.state || ''));
      const found = [...(Array.isArray(r.sub_image_urls) && r.sub_image_urls.length ? r.sub_image_urls : r.image_url ? [r.image_url] : []), ...(r.data || []).map((x) => x && (x.image_url || x.url))];
      return { status: r.success === true ? 'done' : failed ? 'error' : 'running', urls: links(found), error: r.error && (r.error.message || r.error) };
    },
  },
  openrouter: {
    name: 'OpenRouter', env: 'OPENROUTER_API_KEY', urlEnv: 'OPENROUTER_URL', api: 'https://openrouter.ai/api/v1', models: OPENROUTER,
    auth: (key) => ({ authorization: `Bearer ${key}` }),
    // Free, and works with an ordinary key. The balance of the account needs a "management" key: not read.
    ping: '/key',
    send: (m, input) => ['/images/jobs', { model: m, n: 1, ...input }],
    id: (b) => b.id,
    poll: (id) => `/images/jobs/${id}`,
    read: (b) => ({ status: state(b.status, ['completed'], ['failed', 'cancelled', 'expired'], ['in_progress']), urls: links(b.urls || b.data || []), error: b.error && (b.error.message || b.error) }),
    upload: async (call, ref) => ({ type: 'image_url', image_url: { url: ref } }),
  },
  higgsfield: {
    name: 'Higgsfield', env: 'HIGGSFIELD_API_KEY', urlEnv: 'HIGGSFIELD_URL', api: 'https://api.higgsfield.ai', models: HIGGSFIELD,
    // The key is "key id:secret", both given by the Higgsfield console.
    auth: (key) => ({ authorization: `Key ${key}` }),
    // A good key gets "not found" for a request that cannot exist (pingMissing).
    ping: '/requests/00000000-0000-0000-0000-000000000000/status',
    pingMissing: true,
    send: (m, input) => [`/${m}`, input, { 'idempotency-key': requestKey() }],
    id: (b) => b.request_id,
    poll: (id) => `/requests/${id}/status`,
    read: (b) => ({ status: state(b.status, ['completed'], ['failed', 'nsfw', 'canceled'], ['in_progress']), urls: links(b.images || []), error: b.status === 'nsfw' ? 'refused by its content filter' : '' }),
    async upload(call, ref) {
      const file = bytesOf(ref);
      const b = await call('/files/generate-upload-url', { content_type: file.type });
      await putFile(b.upload_url, b.upload_headers, file);
      return b.public_url;
    },
  },
};

const IDS = Object.keys(SPECS);
const has = (p) => Object.prototype.hasOwnProperty.call(SPECS, p);
// The provider a job id belongs to, or null.
const providerOf = (jobId) => {
  const p = String(jobId).split(':')[0];
  return has(p) ? p : null;
};

function toB64(s) {
  return btoa(s).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
}
function fromB64(s) {
  try {
    const b = s.replace(/-/g, '+').replace(/_/g, '/');
    return atob(b + '='.repeat((4 - (b.length % 4)) % 4));
  } catch (err) {
    return '';
  }
}

// The fields sent to a model, from what Kara knows.
function inputOf(provider, modelId, { prompt, seed, width, height, resolution }, images) {
  const m = SPECS[provider].models[modelId];
  // A model that builds its own request (AceDataCloud).
  if (m.input) return m.input({ prompt: fit(prompt, provider, modelId).prompt, seed, width, height, resolution }, images);
  const editing = images.length > 0;
  // words: wording a model misreads, and what to say instead.
  const said = (m.words || []).reduce((text, [from, to]) => text.split(from).join(to), prompt);
  const input = { prompt: fit(said, provider, modelId).prompt, ...(m.extra || {}), ...(editing ? {} : m.textExtra || {}) };
  if (m.ratios && !(editing && m.editRatio === false)) input[m.ratioField || 'aspect_ratio'] = pickRatio(m.ratios, width, height);
  if (m.size) {
    const [w, h] = fitSize(width, height, m.max, m.step);
    if (m.size === 'w*h') input.size = `${w}*${h}`;
    else Object.assign(input, { width: w, height: h });
  }
  if (m.res && !(editing && m.editRes === false)) {
    const value = m.res[String(resolution || '').toLowerCase()] || Object.values(m.res)[0];
    if (m.resField === 'metadata') input.metadata = { ...input.metadata, resolution: value };
    else input[m.resField || 'resolution'] = value;
  }
  if (m.seed) input.seed = m.seedMax ? (seed % m.seedMax) + (m.seedMin || 0) : Math.min(seed, 2147483647);
  if (editing) {
    if (m.refs === 'one') input[m.refsField] = images[0];
    else if (m.refs === 'first') {
      input[m.refsField] = images[0];
      if (images.length > 1) input[m.restField] = images.slice(1);
    } else if (m.refs === 'numbered') images.forEach((x, i) => { input[i ? `${m.refsField}_${i + 1}` : m.refsField] = x; });
    else input[m.refsField] = images;
  }
  return input;
}

// key, api: the provider's key and base URL (the tests point it to a fake server).
function client(provider, { key, api }) {
  const spec = SPECS[provider];
  const base = String(api || spec.api).replace(/\/+$/, '');
  const name = spec.name;

  function problem(status) {
    if (status === 401 || status === 403) return { code: 'badkey', message: `${name} refused the API key. Check your ${name} key.` };
    if (status === 402) return { code: 'credits', message: `Not enough ${name} credit for this generation.` };
    if (status === 429) return { code: 'credits', message: `${name} says there are too many requests. Wait a moment, then try again.` };
    return null;
  }

  function detailOf(b) {
    const d = b && (b.detail || b.message || (b.error && b.error.message) || b.error);
    return d ? (typeof d === 'string' ? d : JSON.stringify(d)).slice(0, 400) : '';
  }

  // POST JSON (or a form) to the provider, with the key.
  async function call(path, body, extra = {}) {
    const form = typeof FormData !== 'undefined' && body instanceof FormData;
    let res;
    try {
      res = await fetch(`${base}${path}`, { method: 'POST', headers: { ...spec.auth(key), ...(form ? {} : { 'content-type': 'application/json' }), ...extra }, body: form ? body : JSON.stringify(body), signal: AbortSignal.timeout(60000) });
    } catch (err) {
      throw new Error(`Cannot reach ${name}. Check your internet connection.`);
    }
    const answer = await res.json().catch(() => null);
    const p = problem(res.status);
    if (p) throw new Error(p.message);
    if (!res.ok || !answer) throw new Error(`${name} refused the job: ${detailOf(answer) || `HTTP ${res.status}`}`);
    return answer;
  }

  async function check(path = spec.ping) {
    if (!key) return { ok: false, code: 'nokey', error: `No ${name} API key.` };
    // pingPost: [path, body] read with a POST. Any answer but a refused key means the key works.
    const post = !path && spec.pingPost;
    try {
      const res = post
        ? await fetch(`${base}${post[0]}`, { method: 'POST', headers: { ...spec.auth(key), 'content-type': 'application/json' }, body: JSON.stringify(post[1]), signal: AbortSignal.timeout(8000) })
        : await fetch(`${base}${path}`, { headers: spec.auth(key), signal: AbortSignal.timeout(8000) });
      const p = problem(res.status);
      if (p && p.code === 'badkey') return { ok: false, code: p.code, error: p.message };
      if (post && res.status < 500) return { ok: true, body: {} };
      if (!res.ok && !(spec.pingMissing && res.status === 404)) return { ok: false, code: 'http', error: `${name} answered HTTP ${res.status}` };
      return { ok: true, body: await res.json().catch(() => ({})) };
    } catch (err) {
      return { ok: false, code: 'unreachable', error: `Cannot reach ${name}. Check your internet connection.` };
    }
  }

  // A free call: a wrong key fails here, nothing is spent.
  async function ping() {
    const r = await check();
    return r.ok ? { ok: true, mode: provider, url: base, device: name } : { ok: false, mode: provider, url: base, code: r.code, error: r.error };
  }

  async function balance() {
    if (!key) return { error: 'nokey' };
    if (!spec.amount) return { error: 'unsupported' };
    const r = await check(spec.wallet);
    if (!r.ok) return { error: r.code === 'badkey' ? 'noright' : r.code };
    const b = spec.amount(r.body || {});
    return Number.isFinite(b.amount) ? b : { error: 'http' };
  }

  async function queue(ask) {
    if (!key) throw new Error(`No ${name} API key.`);
    const m = Object.prototype.hasOwnProperty.call(spec.models, ask.model) ? spec.models[ask.model] : null;
    if (!m) throw new Error(`${name} does not offer ${ask.model} in Kara.`);
    const refs = (Array.isArray(ask.refs) ? ask.refs : []).filter((r) => typeof r === 'string' && r.length < 30_000_000 && DATA_URL.test(r)).slice(0, m.maxRefs);
    const images = spec.upload ? await Promise.all(refs.map((r) => spec.upload(call, r))) : refs;
    if (images.some((u) => !u)) throw new Error(`${name} did not accept the reference image.`);
    const route = images.length && m.edit ? m.edit : m.path;
    const [path, body, extra] = spec.send(route, inputOf(provider, ask.model, ask, images));
    const answer = await call(path, body, extra);
    const id = spec.id(answer, route);
    if (!id) throw new Error(`${name} did not return a request id.`);
    return `${provider}:${id}`;
  }

  // { status, urls, error }
  async function job(jobId) {
    const id = String(jobId).slice(provider.length + 1);
    const unknown = { status: 'error', urls: [], error: `Unknown ${name} request.` };
    if (!String(jobId).startsWith(`${provider}:`) || !(provider === 'bfl' ? /^u[A-Za-z0-9_-]{8,2000}$/ : SAFE_ID).test(id)) return unknown;
    // pollPost: [path, body], the request is read with a POST (AceDataCloud).
    const post = spec.pollPost && spec.pollPost(id);
    const path = spec.pollPost ? post && post[0] : spec.poll(id, base);
    if (!path) return unknown;
    let res;
    try {
      res = post
        ? await fetch(`${base}${path}`, { method: 'POST', headers: { ...spec.auth(key), 'content-type': 'application/json' }, body: JSON.stringify(post[1]), redirect: 'manual', signal: AbortSignal.timeout(15000) })
        : await fetch(/^https?:/.test(path) ? path : `${base}${path}`, { headers: spec.auth(key), redirect: 'manual', signal: AbortSignal.timeout(15000) });
    } catch (err) {
      return { status: 'queued', urls: [], error: null };
    }
    const p = problem(res.status);
    if (p && p.code === 'badkey') return { status: 'error', urls: [], error: p.message };
    if (p || res.status >= 500) return { status: 'queued', urls: [], error: null };
    const answer = await res.json().catch(() => null);
    if (!answer || !res.ok) return { status: 'error', urls: [], error: `${name} could not read this request: ${detailOf(answer) || `HTTP ${res.status}`}` };
    const r = spec.read(answer);
    if (r.status === 'error') return { status: 'error', urls: [], error: `${name} could not generate this image${r.error ? `: ${typeof r.error === 'string' ? r.error : JSON.stringify(r.error)}` : '.'}` };
    if (r.status !== 'done') return { status: r.status, urls: [], error: null };
    if (!r.urls.length) return { status: 'error', urls: [], error: `${name} finished without an image.` };
    return { status: 'done', urls: r.urls, error: null };
  }

  return { ping, queue, job, balance };
}

module.exports = { SPECS, IDS, has, providerOf, client, inputOf, pickRatio };
