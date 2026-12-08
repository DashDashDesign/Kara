'use strict';
// Models added from a fal page: reading the address and the public sheet. No network.
const assert = require('node:assert');
const c = require('../lib/custom');
const fal = require('../lib/fal');

let n = 0;
const ok = (name, fn) => { fn(); n += 1; console.log(`  ok   ${name}`); };
const ratios = ['1:1', '4:5', '3:4', '2:3', '9:16', '5:4', '4:3', '3:2', '16:9', '21:9'];

ok('addresses', () => {
  assert.strictEqual(c.parseUrl('https://fal.ai/models/fal-ai/flux/dev'), 'fal-ai/flux/dev');
  assert.strictEqual(c.parseUrl('https://fal.ai/models/fal-ai/flux/dev/api?x=1#a'), 'fal-ai/flux/dev');
  assert.strictEqual(c.parseUrl('https://fal.ai/models/bytedance/seedream/v5/pro/text-to-image/playground'), 'bytedance/seedream/v5/pro/text-to-image');
  assert.strictEqual(c.parseUrl('fal-ai/flux/dev'), 'fal-ai/flux/dev');
  assert.strictEqual(c.parseUrl('https://fal.run/fal-ai/flux/dev'), 'fal-ai/flux/dev');
  for (const bad of ['', 'https://example.com/a/b', 'https://fal.ai/pricing', 'x', 'https://fal.ai/models/a/b c'])
    assert.throws(() => c.parseUrl(bad), c.Problem);
});

const ref = (name) => ({ $ref: `#/components/schemas/${name}` });
const sheet = (props, extra = {}, meta = { category: 'text-to-image' }) => ({
  models: [{ endpoint_id: 'a/b', metadata: meta, openapi: { paths: { '/a/b': { post: { requestBody: { content: { 'application/json': { schema: ref('In') } } } } } }, components: { schemas: { In: { required: ['prompt'], properties: props, ...extra }, Out: { properties: { images: {} } } } } } }],
});

ok('size by aspect ratio + resolution + references', () => {
  const r = c.readSheet('a/b', sheet({ prompt: {}, aspect_ratio: { enum: ['1:1', '16:9', 'auto'] }, resolution: { enum: ['1K', '2K'] }, seed: {}, num_images: {}, image_urls: { type: 'array', maxItems: 4 }, output_format: { enum: ['png', 'jpeg', 'webp'] } }), ratios);
  assert.strictEqual(r.spec.size, 'ratio');
  assert.deepStrictEqual(r.ratios, ['1:1', '16:9']);
  assert.deepStrictEqual(r.spec.res.values, { '1k': '1K', '2k': '2K' });
  assert.strictEqual(r.spec.maxRefs, 4);
  assert.ok(r.spec.seed && r.spec.png && r.spec.one);
});
ok('named sizes', () => {
  const r = c.readSheet('a/b', sheet({ prompt: {}, image_size: { enum: ['square_hd', 'square', 'landscape_16_9', 'portrait_4_3'] } }), ratios);
  assert.strictEqual(r.spec.size, 'preset');
  assert.strictEqual(r.spec.presets['1:1'], 'square_hd');
  fal.MODELS['custom-t'] = r.spec;
});
ok('refused: video, needs an image, unknown required field, no prompt', () => {
  assert.throws(() => c.readSheet('a/b', sheet({ prompt: {} }, {}, { category: 'text-to-video' }), ratios), (e) => e.message === 'notimage');
  assert.throws(() => c.readSheet('a/b', sheet({ prompt: {}, image_url: {} }, { required: ['prompt', 'image_url'] }), ratios), (e) => e.message === 'needsimage');
  assert.throws(() => c.readSheet('a/b', sheet({ prompt: {}, lora: {} }, { required: ['prompt', 'lora'] }), ratios), (e) => e.message === 'required' && e.detail === 'lora');
  assert.throws(() => c.readSheet('a/b', sheet({ other: {} }), ratios), (e) => e.message === 'noprompt');
  assert.throws(() => c.readSheet('a/b', { models: [] }, ratios), (e) => e.message === 'unknown');
});
console.log(`${n} passed`);
delete fal.MODELS['custom-t'];

// Replicate: address and sheet.
{
  const assert = require('node:assert');
  const custom = require('../lib/custom');
  assert.strictEqual(custom.parseReplicate('https://replicate.com/black-forest-labs/flux-schnell/api'), 'black-forest-labs/flux-schnell');
  assert.strictEqual(custom.parseReplicate('https://fal.ai/models/fal-ai/flux/dev'), null);
  const schemas = { Input: { required: ['prompt'], properties: { prompt: { type: 'string' }, seed: { type: 'integer' }, aspect_ratio: { allOf: [{ $ref: '#/components/schemas/ar' }], default: '1:1' }, image_input: { type: 'array', maxItems: 6 } } }, Output: { type: 'string', format: 'uri' }, ar: { enum: ['1:1', '16:9', 'custom'] } };
  const model = { is_official: false, latest_version: { id: 'abc123', openapi_schema: { components: { schemas } } } };
  const found = custom.readReplicate('me/thing', model, ['1:1', '16:9']);
  assert.deepStrictEqual(found.spec, { path: 'me/thing:abc123', maxRefs: 6, ratios: ['1:1', '16:9'], seed: true, refsField: 'image_input' });
  schemas.Output = { type: 'string' };
  assert.throws(() => custom.readReplicate('me/thing', model, ['1:1']), /notimage/);
  console.log('  ok   replicate: address, sheet, text answers refused');
}
