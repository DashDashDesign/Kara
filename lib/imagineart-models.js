'use strict';
// The ImagineArt models reachable through a connected ImagineArt account, with what each accepts.
// Names, formats and sizes come from the server's own tool description (read 10 Dec 2026).
// Kara model id -> { name: the account's model name, ratios, res: [[Kara id, value sent]], quality }

const R_GEM = ['1:1', '2:3', '3:2', '3:4', '4:3', '4:5', '5:4', '9:16', '16:9', '21:9'];
const R_5 = ['1:1', '4:3', '3:4', '16:9', '9:16'];
const R_GPT = ['1:1', '4:3', '3:4', '3:2', '16:9', '9:16', '21:9', '2:3'];
const R_GPT5 = [...R_GPT, '4:5'];
const R_SEED = ['1:1', '2:3', '3:2', '4:3', '3:4', '16:9', '9:16'];
const R_NB21 = ['1:1', '4:3', '3:4', '3:2', '2:3', '5:4', '4:5', '9:16', '16:9'];
const R_FLUX3 = ['1:1', '3:2', '2:3', '5:4', '4:5', '9:16', '16:9', '21:9', '4:3', '3:4'];
const R_KLING = ['16:9', '9:16', '1:1', '4:3', '3:4', '3:2', '2:3', '21:9'];
const R_IA2 = ['1:1', '9:16', '16:9', '4:3', '3:4', '2:3', '3:2', '21:9', '4:5', '5:4'];
const R_IA15 = ['1:1', '9:16', '16:9', '4:3', '3:4', '2:3', '3:2'];
const upper = (...ids) => ids.map((i) => [i, i.toUpperCase()]);
const same = (...ids) => ids.map((i) => [i, i]);

// Kara model id -> { name: the account's model name, ratios, res: [[Kara id, value sent]], quality }
const ACCOUNT_MODELS = {
  'imagineart-2': { name: 'imagine-art-2.0', ratios: R_IA2 },
  'imagineart-1-5-pro': { name: 'imagine-art-1.5-pro', ratios: R_IA15 },
  'imagineart-1-5': { name: 'imagine-art-1.5', ratios: R_IA15 },
  'z-image-turbo': { name: 'z-image-turbo', ratios: ['1:1', '4:3', '3:4', '3:2', '2:3', '9:16', '16:9'] },
  'nano-banana-pro': { name: 'nano-banana-pro', ratios: R_GEM, res: upper('1k', '2k', '4k') },
  'nano-banana': { name: 'nano-banana', ratios: R_GEM },
  'nano-banana-2': { name: 'nano-banana-2', ratios: R_GEM, res: upper('1k', '2k', '4k') },
  'nano-banana-2-1': { name: 'nano-banana-2.1', ratios: R_NB21, res: upper('1k', '2k', '4k') },
  'nano-banana-2-lite': { name: 'nano-banana-lite', ratios: R_GEM },
  'nano-banana-3': { name: 'nano-banana-3', ratios: [...R_NB21, '21:9'], res: upper('1k', '2k', '4k', '8k') },
  'gpt-image-2': { name: 'gpt-image-2', ratios: R_GPT, res: upper('1k', '2k', '4k'), quality: 'medium' },
  'gpt-image-2-5-flare': { name: 'gpt-image-2.5-flare', ratios: R_GPT5, res: upper('1k', '2k', '4k'), quality: 'medium' },
  'gpt-image-2-5-sunburst': { name: 'gpt-image-2.5-sunburst', ratios: R_GPT5, res: upper('1k', '2k', '4k'), quality: 'medium' },
  'gpt-image-2-6-flare': { name: 'gpt-image-2.6-flare', ratios: R_GPT5, res: upper('1k', '2k', '4k'), quality: 'medium' },
  'gpt-image-2-6-sunburst': { name: 'gpt-image-2.6-sunburst', ratios: R_GPT5, res: upper('1k', '2k', '4k'), quality: 'medium' },
  'seedream-5-pro': { name: 'seedream-v5-pro', ratios: R_SEED },
  'seedream-5-lite': { name: 'seedream-v5-lite', ratios: R_SEED, res: upper('2k', '4k') },
  'seedream-5-5': { name: 'seedream-v5.5', ratios: R_SEED, res: upper('1k', '2k') },
  'seedream-4-5': { name: 'seedream-v4.5', ratios: R_SEED },
  'seedream-4': { name: 'seedream-v4', ratios: R_SEED },
  'flux-3': { name: 'flux-3', ratios: R_FLUX3, res: same('1k', '2k', '4k') },
  'flux-3-1': { name: 'flux-3.1', ratios: R_FLUX3, res: same('1k', '2k', '4k') },
  'flux-2-max': { name: 'flux-2-max', ratios: R_5 },
  'flux-1-1-pro-ultra': { name: 'flux-1.1-pro-ultra', ratios: ['21:9', '16:9', '4:3', '3:2', '1:1', '2:3', '3:4', '9:16'] },
  'krea-3': { name: 'krea-3', ratios: R_5, res: upper('1k', '2k') },
  'qwen-3': { name: 'qwen-image-3', ratios: R_5 },
  'qwen-2-1': { name: 'qwen-image-2.1', ratios: R_5 },
  'ideogram-4': { name: 'ideogram-v4', ratios: R_5 },
  'ideogram-4-5': { name: 'ideogram-v4.5', ratios: R_5 },
  'ideogram-4-6': { name: 'ideogram-v4.6', ratios: R_5 },
  'kling-4': { name: 'kling-v4', ratios: R_KLING, res: upper('2k', '4k', '8k') },
  'grok-imagine-2': { name: 'grok-image-2', ratios: ['1:1', '4:3', '3:4', '3:2', '2:3', '16:9', '9:16', '21:9'], res: same('1k', '2k') },
  'recraft-4-1': { name: 'recraft-v4.1', ratios: R_5 },
};

module.exports = { ACCOUNT_MODELS };
