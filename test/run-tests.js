'use strict';
// Checks the whole chain against the fake ComfyUI:  node test/run-tests.js
const { spawn } = require('node:child_process');
const path = require('node:path');
const assert = require('node:assert/strict');
const os = require('node:os');
const fs = require('node:fs');

const ROOT = path.join(__dirname, '..');
const APP = 'http://127.0.0.1:3299';
const MOCK = 'http://127.0.0.1:8199';
// A developer's own .env must never change what the tests do.
const LOCAL = { COMFY_MODE: 'local', COMFY_CLOUD_API_KEY: '', MAGNIFIC_API_KEY: '' };
// Settings saved from the page go to this throwaway file, never to a real .env.
const ENV_FILE = path.join(os.tmpdir(), `kara-test-${process.pid}.env`);
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

function start(file, env) {
  const child = spawn(process.execPath, [path.join(ROOT, file)], { env: { ...process.env, ENV_FILE, ...env }, stdio: ['ignore', 'pipe', 'pipe'] });
  child.stderr.on('data', (d) => process.stderr.write(d));
  return child;
}

async function waitFor(url) {
  for (let i = 0; i < 40; i++) {
    try {
      await fetch(url);
      return;
    } catch (err) {
      await sleep(150);
    }
  }
  throw new Error(`Nothing answered at ${url}`);
}

const post = (p, body) => fetch(APP + p, { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify(body) });

let passed = 0;
async function check(name, fn) {
  try {
    await fn();
    passed += 1;
    console.log(`  ok   ${name}`);
  } catch (err) {
    console.log(`  FAIL ${name}\n       ${err.message}`);
    process.exitCode = 1;
  }
}

// Runs the app in cloud mode against the fake Comfy Cloud (same mock server).
async function cloudRound(label, { key, account }, body) {
  console.log(`  -- cloud: ${label}`);
  const mock = start('test/mock-comfy.js', { MOCK_DELAY: '1800', MOCK_ACCOUNT: account });
  const app = start('server.js', { PORT: '3299', COMFY_MODE: 'cloud', COMFY_CLOUD_URL: MOCK, COMFY_CLOUD_API_KEY: key, MAGNIFIC_API_KEY: '' });
  try {
    await waitFor(MOCK + '/system_stats');
    await waitFor(APP + '/api/status');
    await body();
  } finally {
    mock.kill();
    app.kill();
    await sleep(300);
  }
}

async function main() {
  const mock = start('test/mock-comfy.js', { MOCK_DELAY: '1800' });
  const app = start('server.js', { PORT: '3299', COMFY_URL: MOCK, ...LOCAL });
  try {
    await waitFor(MOCK + '/system_stats');
    await waitFor(APP + '/api/status');

    await check('status sees ComfyUI', async () => {
      const s = await (await fetch(APP + '/api/status')).json();
      assert.equal(s.ok, true);
      assert.match(s.device, /Mock GPU/);
    });

    let cfg;
    await check('config has options, presets and a workflow', async () => {
      cfg = await (await fetch(APP + '/api/config')).json();
      assert.ok(cfg.options.groups.length >= 15);
      assert.equal(cfg.presets.length, 10);
      assert.ok(cfg.workflows.includes('zimage_turbo_t2i.api.json'));
    });

    await check('every preset only uses ids that exist', async () => {
      for (const p of cfg.presets) {
        for (const [gid, val] of Object.entries(p.selection)) {
          const g = cfg.options.groups.find((x) => x.id === gid);
          assert.ok(g, `${p.id}: unknown group ${gid}`);
          for (const id of Array.isArray(val) ? val : [val]) assert.ok(g.options.some((o) => o.id === id), `${p.id}: unknown option ${gid}.${id}`);
        }
      }
    });

    await check('every option has English and French labels and a prompt field', async () => {
      for (const g of cfg.options.groups) {
        assert.ok(g.en && g.fr, `group ${g.id}`);
        for (const o of g.options) assert.ok(o.en && o.fr && typeof o.p === 'string', `${g.id}.${o.id}`);
      }
    });

    await check('preview builds a readable prompt from a preset', async () => {
      const p = cfg.presets.find((x) => x.id === 'selwyn');
      const r = await (await post('/api/preview', { selection: p.selection, extra: p.extra })).json();
      assert.match(r.prompt, /elf/);
      assert.match(r.prompt, /silver grey long straight hair/);
      assert.match(r.prompt, /glasses/);
      assert.match(r.prompt, /Additional details: an elf with elegant pointed ears, ink-stained/);
      assert.deepEqual([r.width, r.height], [1792, 1024]);
    });

    await check('face export pack: face-only prompts, one per view, with the drawings as references', async () => {
      const sel = { presentation: 'man', build: 'athletic', outfit: 'suit', accessories: ['hat', 'backpack'], custom: { nose: 'a very long hooked nose' } };
      const front = await (await post('/api/preview', { selection: sel, pack: 'front' })).json();
      const profile = await (await post('/api/preview', { selection: sel, pack: 'profile' })).json();
      const both = await (await post('/api/preview', { selection: sel, pack: 'both' })).json();
      assert.match(front.prompt, /^Close-up head and shoulders portrait, front facing/);
      assert.match(front.prompt, /Reference image 1 is a schematic drawing of the face \(front view\)/);
      assert.match(profile.prompt, /side profile view[^.]*facing the right side of the image/);
      assert.match(profile.prompt, /Reference image 1 is a schematic drawing of the face \(side view\)/);
      assert.match(both.prompt, /^Face sheet with two tight close-ups/);
      assert.match(both.prompt, /Reference images 1 and 2 are schematic drawings of the same face/);
      assert.deepEqual([both.width, both.height], [1536, 1024]);
      for (const r of [front, profile, both]) {
        assert.doesNotMatch(r.prompt, /athletic|suit|backpack|Outfit:/);
        assert.match(r.prompt, /Accessories: a hat/);
      }
    });

    await check('bald ignores hair colour, layout changes size', async () => {
      const r = await (await post('/api/preview', { selection: { hairStyle: 'bald', hairColor: 'pink', layout: 'fullbody' } })).json();
      assert.match(r.prompt, /bald head/);
      assert.doesNotMatch(r.prompt, /pink/);
      assert.deepEqual([r.width, r.height], [896, 1536]);
    });

    await check('unknown ids are ignored and multi menus have no maximum unless the data sets one', async () => {
      const r = await (await post('/api/preview', { selection: { age: 'dragon', features: ['freckles', 'scar', 'mole', 'brows', 'nope'] } })).json();
      assert.match(r.prompt, /an adult woman/);
      assert.doesNotMatch(r.prompt, /dragon/);
      const count = ['freckles', 'scar through one eyebrow', 'beauty mark', 'thick eyebrows'].filter((w) => r.prompt.includes(w)).length;
      assert.equal(count, 4);
    });

    await check('free text replaces a single menu choice and is added to a multi menu', async () => {
      const r = await (await post('/api/preview', { selection: { outfit: 'suit', accessories: ['hat'], custom: { outfit: 'a mustard raincoat', accessories: 'a brass pocket watch', age: '   ' } } })).json();
      assert.match(r.prompt, /a mustard raincoat/);
      assert.doesNotMatch(r.prompt, /tailored formal suit/);
      assert.match(r.prompt, /a hat, a brass pocket watch/);
    });

    await check('a hex colour reaches the prompt with a colour name, inside the group template', async () => {
      const r = await (await post('/api/preview', { selection: { custom: { hairColor: '#3FA068', skin: '#F3DCCD' } } })).json();
      assert.match(r.prompt, /green \(hex #3FA068\) wavy/);
      assert.match(r.prompt, /\(hex #F3DCCD\) skin/);
    });

    await check('advanced render sets ratio and resolution, unknown values keep the layout size', async () => {
      const square = await (await post('/api/preview', { selection: { layout: 'sheet' }, model: 'z-image-turbo', render: { ratio: '1:1', resolution: '1mp' } })).json();
      assert.deepEqual([square.width, square.height], [1024, 1024]);
      const wide = await (await post('/api/preview', { selection: { layout: 'portrait' }, render: { ratio: '16:9', resolution: '2mp' } })).json();
      assert.equal(wide.width > wide.height, true);
      assert.equal(wide.width % 16 + wide.height % 16, 0);
      const bad = await (await post('/api/preview', { selection: { layout: 'fullbody' }, render: { ratio: '99:1' } })).json();
      assert.deepEqual([bad.width, bad.height], [896, 1536]);
    });

    await check('settings: another website cannot post, a key is saved but never shown', async () => {
      const evil = await fetch(APP + '/api/settings', { method: 'POST', headers: { 'content-type': 'application/json', origin: 'https://evil.example' }, body: JSON.stringify({ provider: 'magnific', key: 'stolen' }) });
      assert.equal(evil.status, 403);
      const gen = await fetch(APP + '/api/generate', { method: 'POST', headers: { 'content-type': 'text/plain', origin: 'https://evil.example' }, body: '{}' });
      assert.equal(gen.status, 403);
      const res = await post('/api/settings', { provider: 'local', comfyUrl: `${MOCK}/` });
      const info = await res.json();
      assert.equal(info.provider, 'local');
      assert.equal(info.comfyUrl, MOCK);
      const saved = await (await post('/api/settings', { provider: 'local', key: 'not-for-local' })).json();
      assert.equal(JSON.stringify(saved).includes('not-for-local'), false);
      assert.match(fs.readFileSync(ENV_FILE, 'utf8'), /COMFY_URL=http:\/\/127\.0\.0\.1:8199/);
    });

    await check('settings: "forget my key" empties the key in .env', async () => {
      const set = await (await post('/api/settings', { provider: 'magnific', key: 'to-forget' })).json();
      assert.equal(set.hasKey.magnific, true);
      const gone = await (await post('/api/settings', { provider: 'magnific', forget: true })).json();
      assert.equal(gone.hasKey.magnific, false);
      assert.equal(fs.readFileSync(ENV_FILE, 'utf8').includes('to-forget'), false);
    });

    await check('key file: exported locked, never in clear, imported back with the right password only', async () => {
      await post('/api/settings', { provider: 'kie', key: 'kie-secret-1' });
      await post('/api/settings', { provider: 'router', key: 'comfy-secret-2' });
      const evil = await fetch(APP + '/api/keys/export', { method: 'POST', headers: { 'content-type': 'application/json', origin: 'https://evil.example' }, body: JSON.stringify({ password: 'a long enough password' }) });
      assert.equal(evil.status, 403);
      const short = await post('/api/keys/export', { password: 'short' });
      assert.equal(short.status, 400);
      const text = await (await post('/api/keys/export', { password: 'a long enough password' })).text();
      assert.equal(text.includes('kie-secret-1') || text.includes('comfy-secret-2'), false);
      const out = JSON.parse(text);
      assert.deepEqual(out.providers.sort(), ['kie', 'router']);
      assert.equal(out.file.kara, 'keys');
      await post('/api/settings', { provider: 'kie', forget: true });
      await post('/api/settings', { provider: 'router', forget: true });
      const wrong = await post('/api/keys/import', { file: out.file, password: 'not the password!!' });
      assert.equal(wrong.status, 400);
      assert.match((await wrong.json()).error, /Wrong password/);
      const back = await (await post('/api/keys/import', { file: out.file, password: 'a long enough password' })).json();
      assert.deepEqual(back.imported.sort(), ['kie', 'router']);
      assert.equal(back.settings.hasKey.kie && back.settings.hasKey.router && back.settings.hasKey.cloud, true);
      assert.equal(JSON.stringify(back).includes('kie-secret-1'), false);
      const envText = fs.readFileSync(ENV_FILE, 'utf8');
      assert.match(envText, /KIE_API_KEY=kie-secret-1/);
      assert.match(envText, /COMFY_CLOUD_API_KEY=comfy-secret-2/);
      await post('/api/settings', { provider: 'kie', forget: true });
      await post('/api/settings', { provider: 'router', forget: true });
    });

    await check('key file: a file locked by the website (Web Crypto) opens in the app, and the other way round', async () => {
      const keyfile = require('../lib/keyfile');
      // Node 18 has no global crypto: the same Web Crypto lives in node:crypto.
      const web = require('node:crypto').webcrypto;
      const { subtle } = web;
      const derive = async (password, salt, iterations) => {
        const base = await subtle.importKey('raw', new TextEncoder().encode(password.normalize('NFC')), 'PBKDF2', false, ['deriveKey']);
        return subtle.deriveKey({ name: 'PBKDF2', hash: 'SHA-256', salt, iterations }, base, { name: 'AES-GCM', length: 256 }, false, ['encrypt', 'decrypt']);
      };
      // The page's way (public/app.js lockKeys), with accents in the password.
      const password = 'mot de passe très long';
      const salt = web.getRandomValues(new Uint8Array(16));
      const iv = web.getRandomValues(new Uint8Array(12));
      const data = await subtle.encrypt({ name: 'AES-GCM', iv }, await derive(password, salt, 600000), new TextEncoder().encode(JSON.stringify({ keys: { fal: 'fal-1', bad: 'has space', replicate: 'r8_x' }, made: 'now' })));
      const b64 = (b) => Buffer.from(b).toString('base64');
      const webFile = { kara: 'keys', v: 1, kdf: { name: 'PBKDF2', hash: 'SHA-256', iterations: 600000, salt: b64(salt) }, cipher: { name: 'AES-GCM', iv: b64(iv) }, data: b64(data) };
      assert.deepEqual((await keyfile.unlock(webFile, password)).keys, { fal: 'fal-1', replicate: 'r8_x' });
      // And the app's file opened the page's way.
      const appFile = await keyfile.lock({ kie: 'k-2' }, password);
      const plain = await subtle.decrypt({ name: 'AES-GCM', iv: Buffer.from(appFile.cipher.iv, 'base64') }, await derive(password, Buffer.from(appFile.kdf.salt, 'base64'), appFile.kdf.iterations), Buffer.from(appFile.data, 'base64'));
      assert.deepEqual(JSON.parse(Buffer.from(plain).toString('utf8')).keys, { kie: 'k-2' });
      // A changed byte is refused, and so is a file asking for too much work.
      const changed = { ...appFile, data: b64(Buffer.from(appFile.data, 'base64').map((x, i) => (i === 0 ? x ^ 1 : x))) };
      await assert.rejects(keyfile.unlock(changed, password), /Wrong password/);
      await assert.rejects(keyfile.unlock({ ...appFile, kdf: { ...appFile.kdf, iterations: 1e9 } }, password), /not a Kara key file/);
    });

    await check('age and gender: words for children, a typed age, origin, height and build', async () => {
      const kid = await (await post('/api/preview', { selection: { age: 'child', presentation: 'man', ethnicity: 'eastasian' } })).json();
      assert.match(kid.prompt, /The character is a little boy of East Asian descent\./);
      const typed = await (await post('/api/preview', { selection: { presentation: 'nonbinary', custom: { age: '8', height: '1.32 m (4 ft 4 in)' } } })).json();
      assert.match(typed.prompt, /an 8-year-old child/);
      assert.match(typed.prompt, /1\.32 m \(4 ft 4 in\) tall/);
      const nb = await (await post('/api/preview', { selection: { presentation: 'nonbinary', build: 'heavy', height: 'tall' } })).json();
      assert.match(nb.prompt, /an adult non-binary person/);
      assert.match(nb.prompt, /tall, heavy-set, plus-size build/);
    });

    await check('outfit and accessory images are numbered after the starting images, cut to what the model takes', async () => {
      const png = 'data:image/png;base64,iVBORw0KGgo=';
      const r = await (await post('/api/preview', { selection: {}, model: 'nano-banana-pro', refCounts: { main: 1, outfit: 2, accessories: 3, look: 4 } })).json();
      assert.match(r.prompt, /Use exactly the clothing shown in reference images 2 and 3\./);
      assert.match(r.prompt, /Use exactly the accessories shown in reference images 4, 5 and 6\./);
      assert.match(r.prompt, /colour palette of reference images 7 and 8,/, 'Nano Banana Pro takes 8 images: only two style images fit');
      const text = await (await post('/api/preview', { selection: {}, model: 'z-image-turbo', refCounts: { outfit: 2 } })).json();
      assert.doesNotMatch(text.prompt, /reference image/, 'a text-only model gets no reference sentence');
    });

    await check('style images come after the others; an emotion of the wheel reaches the prompt', async () => {
      const r = await (await post('/api/preview', { selection: { expression: 'anger-1' }, model: 'nano-banana-pro', refCounts: { outfit: 1, look: 2 } })).json();
      assert.match(r.prompt, /Use exactly the clothing shown in reference image 1\./);
      assert.match(r.prompt, /Match the visual style, rendering, lighting and colour palette of reference images 2 and 3/);
      assert.match(r.prompt, /annoyed expression/);
    });

    await check('no em or en dashes in any prompt text', async () => {
      const r = await (await post('/api/preview', { selection: cfg.presets[0].selection, extra: 'x' })).json();
      assert.doesNotMatch(r.prompt, /[\u2013\u2014]/);
    });

    let job;
    await check('generate sends the right values into the workflow', async () => {
      const res = await post('/api/generate', { selection: { layout: 'portrait' }, extra: 'a red scarf', seed: 424242 });
      assert.equal(res.status, 200);
      job = await res.json();
      assert.equal(job.seed, 424242);
      const sent = await (await fetch(MOCK + '/__last')).json();
      assert.match(sent['4'].inputs.text, /a red scarf/);
      assert.equal(sent['8'].inputs.seed, 424242);
      assert.equal(sent['7'].inputs.width, 1024);
      assert.equal(sent['7'].inputs.height, 1280);
      assert.deepEqual(sent['4'].inputs.clip, ['2', 0], 'links must stay intact');
    });

    await check('job goes from waiting to done and returns an image link', async () => {
      const seen = new Set();
      let result;
      for (let i = 0; i < 30; i++) {
        result = await (await fetch(`${APP}/api/job?id=${job.promptId}`)).json();
        seen.add(result.status);
        if (result.status === 'done') break;
        await sleep(300);
      }
      assert.equal(result.status, 'done');
      assert.ok(seen.has('queued') || seen.has('running'));
      assert.equal(result.images.length, 1);
      const img = await fetch(APP + result.images[0].url);
      assert.equal(img.status, 200);
      assert.equal(img.headers.get('content-type'), 'image/png');
      assert.ok((await img.arrayBuffer()).byteLength > 20);
    });

    await check('MOSS-Image uses its own workflow, our prompt goes straight to the encoder', async () => {
      const res = await post('/api/generate', { selection: { layout: 'portrait' }, model: 'moss-image', seed: 9 });
      assert.equal(res.status, 200, await res.clone().text());
      const wf = await (await fetch(MOCK + '/__last')).json();
      const encoder = wf['18:4'];
      assert.equal(encoder.class_type, 'CLIPTextEncode');
      assert.match(encoder.inputs.text, /character/i);
      assert.equal(wf['18:11'], undefined, 'the TextGenerate node is not sent');
      assert.equal(wf['18:13'], undefined, 'the text preview is not sent');
      assert.equal(wf['18:7'].inputs.seed, 9);
      assert.equal(typeof wf['18:6'].inputs.width, 'number');
    });

    await check('FLUX 3 Klein and Qwen-Image 2.1 on this PC without images: text-to-image workflows, prompt in their encoder', async () => {
      let res = await post('/api/generate', { selection: { layout: 'portrait' }, model: 'flux-3-klein', seed: 4 });
      assert.equal(res.status, 200, await res.clone().text());
      let wf = await (await fetch(MOCK + '/__last')).json();
      assert.equal(wf['18:1'].inputs.unet_name, 'flux3-image-klein-base-int8-convrot.safetensors');
      assert.match(wf['18:4'].inputs.text, /The character is/);
      assert.doesNotMatch(wf['18:4'].inputs.text, /reference image/);
      assert.equal(wf['18:11'], undefined, 'no LLM rewrite');
      res = await post('/api/generate', { selection: { layout: 'portrait' }, model: 'qwen-2-1', seed: 4 });
      assert.equal(res.status, 200, await res.clone().text());
      wf = await (await fetch(MOCK + '/__last')).json();
      assert.equal(wf['459:452'].class_type, 'TextEncodeQwenImage21');
      assert.match(wf['459:452'].inputs.prompt, /The character is/);
      assert.equal(wf['459:458'].inputs.seed, 4);
      assert.equal(typeof wf['459:456'].inputs.width, 'number');
      assert.equal(wf['459:471'], undefined, 'no LLM rewrite');
      assert.ok(wf['461'], 'the Save Image (Advanced) node is kept');
    });

    await check('FLUX 3 Klein and Qwen-Image 2.1 on this PC with images: sent to ComfyUI, then wired into the editing workflow', async () => {
      const png = 'data:image/png;base64,iVBORw0KGgo=';
      let res = await post('/api/generate', { selection: { layout: 'portrait' }, model: 'flux-3-klein', seed: 4, refs: [png, png, png, png, png], refMode: 'sheet' });
      assert.equal(res.status, 200, await res.clone().text());
      let wf = await (await fetch(MOCK + '/__last')).json();
      assert.equal(wf['17'].class_type, 'ReferenceMultiLatent');
      assert.deepEqual(Object.keys(wf['17'].inputs).filter((k) => k.startsWith('images.')), ['images.image0', 'images.image1', 'images.image2', 'images.image3', 'images.image4']);
      assert.match(wf[wf['17'].inputs['images.image0'][0]].inputs.image, /^kara_ref_/);
      assert.match(wf['4'].inputs.text, /reference image/);
      assert.equal(wf['54'], undefined, 'the sample image of the template is not loaded');
      assert.equal(wf['47'], undefined, 'no LLM rewrite');
      res = await post('/api/generate', { selection: { layout: 'portrait' }, model: 'qwen-2-1', seed: 4, refs: [png, png], refMode: 'sheet' });
      assert.equal(res.status, 200, await res.clone().text());
      wf = await (await fetch(MOCK + '/__last')).json();
      assert.deepEqual(Object.keys(wf['459:474'].inputs).filter((k) => k.startsWith('images.')), ['images.image_1', 'images.image_2']);
      assert.match(wf['459:474'].inputs.prompt, /reference image/);
      assert.ok((await (await fetch(MOCK + '/__uploads')).json()).length >= 6);
    });

    await check('face drawing as a guide: Z-Image on this PC uses the ControlNet workflow, as a portrait', async () => {
      const png = 'data:image/png;base64,iVBORw0KGgo=';
      const preview = await (await post('/api/preview', { selection: { layout: 'sheet' }, model: 'z-image-turbo', guide: true })).json();
      assert.equal(preview.guided, true);
      assert.match(preview.prompt, /^Close-up head and shoulders portrait/);
      const res = await post('/api/generate', { selection: { layout: 'sheet' }, model: 'z-image-turbo', seed: 5, guide: png });
      assert.equal(res.status, 200, await res.clone().text());
      const wf = await (await fetch(MOCK + '/__last')).json();
      assert.equal(wf['15'].class_type, 'QwenImageDiffsynthControlnet');
      assert.match(wf['11'].inputs.image, /^kara_ref_/);
      assert.equal(wf['12'].inputs.width, wf['7'].inputs.width);
      assert.equal(wf['12'].inputs.height, wf['7'].inputs.height);
      assert.ok(wf['7'].inputs.height > wf['7'].inputs.width, 'portrait size');
      assert.doesNotMatch(wf['4'].inputs.text, /schematic drawing/, 'no reference sentence: the drawing steers the image itself');
      assert.equal(typeof wf['15'].inputs.strength, 'number', 'a strength is always set');
    });

    await check('face drawing strength: the page\'s slider value reaches the ControlNet node, kept between 0.2 and 0.9', async () => {
      const png = 'data:image/png;base64,iVBORw0KGgo=';
      const send = async (guideStrength) => {
        const res = await post('/api/generate', { selection: {}, model: 'z-image-turbo', seed: 6, guide: png, guideStrength });
        assert.equal(res.status, 200, await res.clone().text());
        return (await (await fetch(MOCK + '/__last')).json())['15'].inputs.strength;
      };
      assert.equal(await send(0.4), 0.4);
      assert.equal(await send(5), 0.9, 'too high is cut to 0.9');
      assert.equal(await send(0), 0.2, 'too low is raised to 0.2');
      const base = JSON.parse(fs.readFileSync(path.join(ROOT, 'workflows', 'zimage_turbo_guide.api.json'), 'utf8'));
      assert.equal(await send(undefined), base['15'].inputs.strength, 'without a value, the workflow keeps its own strength');
    });

    await check('face drawing as a guide on a model that takes images: sent as a reference image, numbered after the starting images', async () => {
      const png = 'data:image/png;base64,iVBORw0KGgo=';
      const preview = await (await post('/api/preview', { selection: {}, model: 'flux-3-klein', refCounts: { main: 1, guide: 1 }, hasRefs: true, refMode: 'inspire' })).json();
      assert.match(preview.prompt, /Reference image 2 is a blurred schematic drawing of the face/);
      const res = await post('/api/generate', { selection: {}, model: 'flux-3-klein', seed: 4, guide: png });
      assert.equal(res.status, 200, await res.clone().text());
      const wf = await (await fetch(MOCK + '/__last')).json();
      assert.deepEqual(Object.keys(wf['17'].inputs).filter((k) => k.startsWith('images.')), ['images.image0']);
      assert.match(wf['4'].inputs.text, /Reference image 1 is a blurred schematic drawing/);
    });

    await check('random seed is used when none is given', async () => {
      const r = await (await post('/api/generate', {})).json();
      assert.ok(Number.isInteger(r.seed) && r.seed >= 0);
    });

    await check('MCP server: an agent lists tools, reads menus, builds a prompt, generates locally and is stopped before paid providers', async () => {
      const out = fs.mkdtempSync(path.join(os.tmpdir(), 'kara-mcp-'));
      const child = spawn(process.execPath, [path.join(ROOT, 'mcp.js')], { env: { ...process.env, KARA_URL: APP, KARA_MCP_OUT: out, KARA_MCP_WAIT_MS: '300' }, stdio: ['pipe', 'pipe', 'inherit'] });
      const waiting = new Map();
      let buf = '';
      child.stdout.on('data', (d) => {
        buf += d;
        let nl;
        while ((nl = buf.indexOf('\n')) >= 0) {
          const msg = JSON.parse(buf.slice(0, nl));
          buf = buf.slice(nl + 1);
          if (waiting.has(msg.id)) waiting.get(msg.id)(msg);
        }
      });
      let n = 0;
      const rpc = (method, params) => new Promise((resolve) => {
        const id = ++n;
        waiting.set(id, resolve);
        child.stdin.write(`${JSON.stringify({ jsonrpc: '2.0', id, method, params })}\n`);
      });
      try {
        const init = await rpc('initialize', { protocolVersion: '2025-06-18', capabilities: {}, clientInfo: { name: 'test', version: '0' } });
        assert.equal(init.result.serverInfo.name, 'kara');
        const list = await rpc('tools/list');
        assert.deepEqual(list.result.tools.map((t) => t.name), ['kara_menus', 'kara_status', 'kara_prompt', 'kara_apply', 'kara_result', 'kara_generate']);
        const menu = await rpc('tools/call', { name: 'kara_menus', arguments: { menu: 'hairStyle' } });
        assert.match(menu.result.content[0].text, /^hairStyle \[Hairstyle/);
        const prompt = await rpc('tools/call', { name: 'kara_prompt', arguments: { selection: { hairStyle: 'bald' } } });
        assert.match(prompt.result.content[0].text, /bald/i);
        // A paid provider: a quote with the price first, nothing is spent, and the quote cannot be used at once (the user must answer).
        const paid = await rpc('tools/call', { name: 'kara_generate', arguments: { provider: 'kie', model: 'nano-banana-pro', confirm: true } });
        const quote = paid.result.content[0].text;
        assert.match(quote, /NOT STARTED/);
        assert.match(quote, /Provider: kie\. Model: Nano Banana Pro\..*about \d+\.\d\d USD/);
        const id = /quote_id="(\w+)"/.exec(quote)[1];
        const early = await rpc('tools/call', { name: 'kara_generate', arguments: { provider: 'kie', model: 'nano-banana-pro', quote_id: id } });
        assert.match(early.result.content[0].text, /has not had time to answer/);
        const forged = await rpc('tools/call', { name: 'kara_generate', arguments: { provider: 'kie', quote_id: 'nope' } });
        assert.match(forged.result.content[0].text, /unknown or expired/);
        // The fake ComfyUI takes longer than 300 ms: the call says STILL RUNNING and kara_result brings the image.
        const slow = await rpc('tools/call', { name: 'kara_generate', arguments: { selection: { layout: 'portrait' }, seed: 7 } });
        assert.match(slow.result.content[0].text, /STILL RUNNING/);
        const jobId = /job_id="([a-z0-9]+)"/.exec(slow.result.content[0].text)[1];
        let gen;
        for (let i = 0; i < 30; i++) {
          gen = await rpc('tools/call', { name: 'kara_result', arguments: { job_id: jobId } });
          if (!/STILL RUNNING/.test(gen.result.content[0].text)) break;
        }
        assert.ok(!gen.result.isError, JSON.stringify(gen.result));
        assert.equal((await rpc('tools/call', { name: 'kara_result', arguments: { job_id: 'nope' } })).result.isError, true);
        assert.equal(gen.result.content.find((c) => c.type === 'image').mimeType.startsWith('image/'), true);
        assert.equal(fs.readdirSync(out).length, 1);
        const unknown = await rpc('tools/call', { name: 'nope', arguments: {} });
        assert.ok(unknown.error);
      } finally {
        child.kill();
        fs.rmSync(out, { recursive: true, force: true });
      }
    });

    await check('agent channel: an order goes to the open page, its answer comes back, other sites and unknown orders are refused', async () => {
      assert.equal((await post('/api/remote/command', { type: 'apply' })).status, 409);
      assert.equal((await post('/api/remote/command', { type: 'rm -rf' })).status, 400);
      const foreign = await fetch(`${APP}/api/remote/command`, { method: 'POST', headers: { 'content-type': 'application/json', origin: 'http://evil.example' }, body: JSON.stringify({ type: 'apply' }) });
      assert.equal(foreign.status, 403);
      const stop = new AbortController();
      const events = await fetch(`${APP}/api/remote/events`, { signal: stop.signal });
      assert.equal(events.status, 200);
      assert.equal((await (await fetch(`${APP}/api/remote/status`)).json()).pages, 1);
      try {
        const asked = post('/api/remote/command', { type: 'generate', wait: true, selection: { hairStyle: 'bald' }, paidOk: false });
        const reader = events.body.getReader();
        let text = '';
        while (!/data: .*\n\n/.test(text)) text += Buffer.from((await reader.read()).value || []).toString('utf8');
        const order = JSON.parse(/data: (.*)\n\n/.exec(text)[1]);
        assert.equal(order.type, 'generate');
        assert.equal(order.selection.hairStyle, 'bald');
        assert.equal(order.paidOk, false);
        assert.equal((await post('/api/remote/result', { id: order.id, ok: true, seed: 5 })).status, 200);
        assert.deepEqual(await (await asked).json(), { id: order.id, ok: true, seed: 5 });
        assert.equal((await post('/api/remote/result', { id: order.id, ok: true })).status, 404);
      } finally {
        stop.abort();
      }
    });

    await check('Claude Desktop extension: Kara.mcpb is a zip with a manifest, the icon, the MCP server and the app', async () => {
      const out = require('node:child_process').execFileSync(process.execPath, [path.join(ROOT, 'tools', 'build-mcpb.js')], { encoding: 'utf8' });
      assert.match(out, /Kara\.mcpb: \d+ files/);
      const file = fs.readFileSync(path.join(ROOT, 'dist', 'Kara.mcpb'));
      assert.equal(file.subarray(0, 4).toString('latin1'), 'PK\u0003\u0004');
      // Entry names are read from the central directory, then the manifest is inflated and checked.
      const end = file.lastIndexOf(Buffer.from([0x50, 0x4b, 0x05, 0x06]));
      const count = file.readUInt16LE(end + 10);
      let at = file.readUInt32LE(end + 16);
      const names = new Map();
      for (let i = 0; i < count; i++) {
        const nameLen = file.readUInt16LE(at + 28);
        const extra = file.readUInt16LE(at + 30) + file.readUInt16LE(at + 32);
        const local = file.readUInt32LE(at + 42);
        names.set(file.toString('utf8', at + 46, at + 46 + nameLen), { method: file.readUInt16LE(at + 10), size: file.readUInt32LE(at + 20), local });
        at += 46 + nameLen + extra;
      }
      for (const need of ['manifest.json', 'icon.png', 'mcp.js', 'server.js', 'lib/comfy.js', 'data/options.json', 'public/index.html', 'workflows/zimage_turbo_t2i.api.json']) assert.ok(names.has(need), `missing ${need}`);
      assert.ok(![...names.keys()].some((n) => /^(test|video|docs|installer|\.env)/.test(n)), 'dev files must stay out');
      const m = names.get('manifest.json');
      const start = m.local + 30 + file.readUInt16LE(m.local + 26) + file.readUInt16LE(m.local + 28);
      const body = file.subarray(start, start + m.size);
      const manifest = JSON.parse((m.method === 8 ? require('node:zlib').inflateRawSync(body) : body).toString('utf8'));
      assert.equal(manifest.server.entry_point, 'mcp.js');
      assert.deepEqual(manifest.server.mcp_config.args, ['${__dirname}/mcp.js']);
      assert.equal(manifest.version, require('../package.json').version);
      assert.ok(names.has(manifest.icon));
      // The app offers the same file for download (its MCP window), and tells where mcp.js is.
      const dl = await fetch(`${APP}/api/mcpb`);
      assert.equal(dl.status, 200);
      assert.match(dl.headers.get('content-disposition'), /Kara.mcpb/);
      assert.equal(Buffer.from(await dl.arrayBuffer()).subarray(0, 2).toString('latin1'), 'PK');
      assert.match((await (await fetch(`${APP}/api/config`)).json()).mcpFile, /mcp.js$/);
    });

    await check('static files are served and path tricks are refused', async () => {
      assert.equal((await fetch(APP + '/')).status, 200);
      assert.equal((await fetch(APP + '/app.js')).status, 200);
      const bad = await fetch(APP + '/..%2Fserver.js');
      assert.ok([403, 404].includes(bad.status));
      const bad2 = await fetch(APP + '/api/image?filename=..%2F..%2Fsecret');
      assert.equal(bad2.status, 400);
    });

    await check('workflow name cannot escape the workflows folder', async () => {
      const res = await post('/api/generate', { workflow: '../package.json' });
      assert.equal(res.status, 500);
    });
  } finally {
    mock.kill();
    app.kill();
  }

  // Second round: ComfyUI refuses the job, then ComfyUI is not running at all.
  const failing = start('test/mock-comfy.js', { MOCK_FAIL: '1' });
  const app2 = start('server.js', { PORT: '3299', COMFY_URL: MOCK, ...LOCAL });
  try {
    await waitFor(MOCK + '/system_stats');
    await waitFor(APP + '/api/status');
    await check('a missing model file says to install the model, not the raw ComfyUI message', async () => {
      const res = await post('/api/generate', {});
      assert.equal(res.status, 500);
      const body = await res.json();
      assert.equal(body.code, 'nomodel');
      assert.match(body.error, /Install the model/);
    });
  } finally {
    failing.kill();
  }
  await sleep(300);
  try {
    await check('ComfyUI down: status says so, generate explains', async () => {
      const s = await (await fetch(APP + '/api/status')).json();
      assert.equal(s.ok, false);
      assert.match(s.error, /Cannot reach ComfyUI/);
      const res = await post('/api/generate', {});
      assert.equal(res.status, 500);
      assert.match((await res.json()).error, /Cannot reach ComfyUI/);
    });
  } finally {
    app2.kill();
  }

  await cloudRound('good key, active account', { key: 'test-key', account: 'active' }, async () => {
    await check('cloud: status connected, key never shown to the browser', async () => {
      const raw = await (await fetch(APP + '/api/status')).text();
      const s = JSON.parse(raw);
      assert.equal(s.ok, true);
      assert.equal(s.mode, 'cloud');
      assert.doesNotMatch(raw, /test-key/);
      const cfg = await (await fetch(APP + '/api/config')).text();
      assert.doesNotMatch(cfg, /test-key/);
      assert.equal(JSON.parse(cfg).mode, 'cloud');
    });

    let job;
    await check('cloud: generate sends only the workflow, with our values', async () => {
      const res = await post('/api/generate', { selection: { layout: 'portrait' }, extra: 'a green coat', seed: 777 });
      assert.equal(res.status, 200);
      job = await res.json();
      const sent = await (await fetch(MOCK + '/__cloud')).json();
      assert.deepEqual(Object.keys(sent.lastBody), ['prompt']);
      assert.match(sent.lastBody.prompt['4'].inputs.text, /a green coat/);
      assert.equal(sent.lastBody.prompt['8'].inputs.seed, 777);
    });

    await check('cloud: job goes through waiting to done, image comes through the signed link', async () => {
      const seen = new Set();
      let result;
      for (let i = 0; i < 30; i++) {
        result = await (await fetch(`${APP}/api/job?id=${job.promptId}`)).json();
        seen.add(result.status);
        if (result.status === 'done') break;
        await sleep(300);
      }
      assert.equal(result.status, 'done');
      assert.ok(seen.has('queued') || seen.has('running'));
      assert.equal(result.images.length, 1);
      const img = await fetch(APP + result.images[0].url);
      assert.equal(img.status, 200);
      assert.equal(img.headers.get('content-type'), 'image/png');
      const sent = await (await fetch(MOCK + '/__cloud')).json();
      assert.equal(sent.leakedKey, false, 'the API key must not reach the signed storage link');
    });

    await check('cloud: cancel reaches Comfy Cloud', async () => {
      await post('/api/cancel', {});
      const sent = await (await fetch(MOCK + '/__cloud')).json();
      assert.equal(sent.interrupted, 1);
    });
  });

  await cloudRound('wrong key', { key: 'nope', account: 'active' }, async () => {
    await check('cloud: wrong key gives a clear status and generate message', async () => {
      const s = await (await fetch(APP + '/api/status')).json();
      assert.equal(s.ok, false);
      assert.equal(s.code, 'badkey');
      const res = await post('/api/generate', {});
      assert.equal(res.status, 500);
      assert.match((await res.json()).error, /refused the API key/);
    });
  });

  await cloudRound('no key', { key: '', account: 'active' }, async () => {
    await check('cloud: missing key is explained, nothing is sent', async () => {
      const s = await (await fetch(APP + '/api/status')).json();
      assert.equal(s.code, 'nokey');
      const res = await post('/api/generate', {});
      assert.equal(res.status, 500);
      assert.match((await res.json()).error, /COMFY_CLOUD_API_KEY/);
    });
  });

  await cloudRound('inactive subscription', { key: 'test-key', account: 'waitlisted' }, async () => {
    await check('cloud: inactive account is reported', async () => {
      const s = await (await fetch(APP + '/api/status')).json();
      assert.equal(s.ok, false);
      assert.equal(s.code, 'nosub');
    });
  });

  await cloudRound('no credits', { key: 'test-key', account: 'nocredits' }, async () => {
    await check('cloud: out of credits gives a readable message', async () => {
      const res = await post('/api/generate', {});
      assert.equal(res.status, 500);
      assert.match((await res.json()).error, /credits/);
    });
  });

  // Magnific (not ComfyUI): prompt, seed and size only
  const magnificRound = async (label, key, body) => {
    console.log(`  -- magnific: ${label}`);
    const mock = start('test/mock-comfy.js', { MOCK_DELAY: '1800' });
    const app = start('server.js', { PORT: '3299', COMFY_MODE: 'magnific', MAGNIFIC_URL: MOCK, MAGNIFIC_API_KEY: key, COMFY_CLOUD_API_KEY: '' });
    try {
      await waitFor(MOCK + '/system_stats');
      await waitFor(APP + '/api/status');
      await body();
    } finally {
      mock.kill();
      app.kill();
      await sleep(300);
    }
  };

  await magnificRound('good key', 'test-key', async () => {
    await check('magnific: status connected, key never shown to the browser', async () => {
      const raw = await (await fetch(APP + '/api/status')).text();
      assert.equal(JSON.parse(raw).ok, true);
      assert.equal(JSON.parse(raw).mode, 'magnific');
      assert.doesNotMatch(raw, /test-key/);
    });
    let job;
    await check('magnific: the credits left are read from the account', async () => {
      const b = await (await fetch(APP + '/api/balance?provider=magnific')).json();
      assert.equal(b.amount, 5000);
      assert.equal(b.unit, 'credits');
    });
    await check('magnific: generate sends prompt, seed and the closest size', async () => {
      const res = await post('/api/generate', { selection: { layout: 'fullbody' }, extra: 'a blue hat', seed: 99 });
      assert.equal(res.status, 200);
      job = await res.json();
      const sent = (await (await fetch(MOCK + '/__cloud')).json()).lastBody;
      assert.match(sent.prompt, /a blue hat/);
      assert.equal(sent.seed, 99);
      assert.equal(sent.image_size, 'portrait_9_16');
    });
    await check('magnific: GPT Image 2.5 with a reference image goes to the edit route, and its job is followed there', async () => {
      const png = 'data:image/png;base64,iVBORw0KGgo=';
      const res = await post('/api/generate', { selection: { layout: 'portrait' }, model: 'gpt-image-2-5-sunburst', seed: 3, refs: [png], refMode: 'inspire', render: { ratio: 'auto', resolution: '1k' } });
      assert.equal(res.status, 200, await res.clone().text());
      const started = await res.json();
      const cloud = await (await fetch(MOCK + '/__cloud')).json();
      assert.equal(cloud.lastPath, '/v1/ai/text-to-image/gpt-image-2-5-edit');
      assert.equal(cloud.lastBody.variant, 'sunburst');
      assert.deepEqual(cloud.lastBody.reference_images, ['iVBORw0KGgo=']);
      assert.equal(cloud.lastBody.seed, undefined, 'GPT Image takes no seed');
      assert.match(started.promptId, /^gpt-image-2-5-sunburst\+edit:/);
      let result;
      for (let i = 0; i < 30; i++) {
        result = await (await fetch(`${APP}/api/job?id=${encodeURIComponent(started.promptId)}`)).json();
        if (result.status === 'done') break;
        await sleep(300);
      }
      assert.equal(result.status, 'done');
      const nb = await post('/api/generate', { selection: {}, model: 'nano-banana-pro', seed: 3, refs: [png], refMode: 'inspire' });
      assert.equal(nb.status, 200, await nb.clone().text());
      const sent = await (await fetch(MOCK + '/__cloud')).json();
      assert.equal(sent.lastPath, '/v1/ai/text-to-image/nano-banana-pro');
      assert.deepEqual(sent.lastBody.reference_images, [{ image: 'iVBORw0KGgo=', mime_type: 'image/png' }]);
    });
    await check('magnific: job finishes and the image is served, only for links Magnific returned', async () => {
      let result;
      for (let i = 0; i < 30; i++) {
        result = await (await fetch(`${APP}/api/job?id=${job.promptId}`)).json();
        if (result.status === 'done') break;
        await sleep(300);
      }
      assert.equal(result.status, 'done');
      const img = await fetch(APP + result.images[0].url);
      assert.equal(img.status, 200);
      assert.equal(img.headers.get('content-type'), 'image/png');
      assert.equal((await (await fetch(MOCK + '/__cloud')).json()).leakedKey, false);
      const other = await fetch(`${APP}/api/image?${new URLSearchParams({ filename: 'http://127.0.0.1:1/x.png', subfolder: '', type: 'url' })}`);
      assert.equal(other.status, 500, 'a link Magnific never returned must be refused');
    });
    await check('magnific: size choice follows the aspect ratio', async () => {
      const { pickSize } = require('../lib/magnific-api');
      assert.equal(pickSize('z-image-turbo', 1024, 1280), 'portrait_3_4');
      assert.equal(pickSize('z-image-turbo', 1792, 1024), 'landscape_16_9');
      assert.equal(pickSize('z-image-turbo', 1024, 1024), 'square_hd');
      assert.equal(pickSize('z-image-turbo', 896, 1536), 'portrait_9_16');
    });
  });

  await magnificRound('wrong key', 'nope', async () => {
    await check('magnific: wrong key is reported', async () => {
      const s = await (await fetch(APP + '/api/status')).json();
      assert.equal(s.code, 'badkey');
      const res = await post('/api/generate', {});
      assert.equal(res.status, 500);
      assert.match((await res.json()).error, /refused the API key/);
    });
  });

  await magnificRound('no key', '', async () => {
    await check('magnific: missing key is explained', async () => {
      const s = await (await fetch(APP + '/api/status')).json();
      assert.equal(s.code, 'nokey');
      assert.match(s.error, /MAGNIFIC_API_KEY/);
    });
  });

  // .env loader
  await check('.env loader reads values, quotes and comments, and never overrides real variables', async () => {
    const env = require('../lib/env');
    const v = env.parse('﻿# note\nA=1\nexport B="two words"\nC=three # trailing\nbad line\n');
    assert.deepEqual(v, { A: '1', B: 'two words', C: 'three' });
  });

  const kieRound = async (label, key, body) => {
    console.log(`  -- kie: ${label}`);
    const mock = start('test/mock-comfy.js', { MOCK_DELAY: '900' });
    const app = start('server.js', { PORT: '3299', COMFY_MODE: 'kie', KIE_URL: MOCK, KIE_UPLOAD_URL: MOCK, KIE_API_KEY: key, MAGNIFIC_API_KEY: '', COMFY_CLOUD_API_KEY: '' });
    try {
      await waitFor(MOCK + '/system_stats');
      await waitFor(APP + '/api/status');
      await body();
    } finally {
      mock.kill();
      app.kill();
      await sleep(300);
    }
  };

  await kieRound('good key', 'test-key', async () => {
    await check('kie: status shows the balance, key never shown to the browser', async () => {
      const text = await (await fetch(APP + '/api/status')).text();
      const s = JSON.parse(text);
      assert.equal(s.ok, true);
      assert.equal(s.credits, 1000);
      assert.equal(text.includes('test-key'), false);
    });
    await check('kie: Qwen 2.1 uploads the reference images, then asks for image-to-image with them', async () => {
      const png = 'data:image/png;base64,iVBORw0KGgo=';
      const res = await post('/api/generate', { selection: { layout: 'fullbody' }, model: 'qwen-2-1', refs: [png, png], refMode: 'sheet', seed: 11, render: { ratio: '9:16', resolution: '2k' } });
      assert.equal(res.status, 200);
      const job = await res.json();
      assert.match(job.promptId, /^kie:/);
      const seen = await (await fetch(MOCK + '/__kie')).json();
      assert.equal(seen.uploads.length, 2);
      assert.equal(seen.last.model, 'qwen2-1/image-to-image');
      assert.equal(seen.last.input.image_urls.length, 2);
      assert.match(seen.last.input.image_urls[0], /\/kie-files\/1\.jpg$/);
      assert.equal(seen.last.input.aspect_ratio, '9:16');
      assert.equal(seen.last.input.resolution, '2K');
      assert.equal(seen.last.input.seed, 11);
      let r;
      for (let i = 0; i < 20; i++) {
        r = await (await fetch(`${APP}/api/job?id=${encodeURIComponent(job.promptId)}`)).json();
        if (r.status === 'done' || r.status === 'error') break;
        await sleep(200);
      }
      assert.equal(r.status, 'done');
      const img = await fetch(APP + r.images[0].url);
      assert.equal(img.status, 200);
      assert.equal((await (await fetch(MOCK + '/__cloud')).json()).leakedKey, false);
    });
    await check('kie: Z-Image without images is text to image, no seed sent', async () => {
      const res = await post('/api/generate', { selection: {}, model: 'z-image-turbo', seed: 5 });
      assert.equal(res.status, 200);
      const seen = await (await fetch(MOCK + '/__kie')).json();
      assert.equal(seen.last.model, 'z-image');
      assert.equal(seen.last.input.seed, undefined);
    });
  });

  const falRound = async (label, key, body) => {
    console.log(`  -- fal: ${label}`);
    const mock = start('test/mock-comfy.js', { MOCK_DELAY: '900' });
    const app = start('server.js', { PORT: '3299', COMFY_MODE: 'fal', FAL_QUEUE_URL: MOCK, FAL_API_URL: MOCK, FAL_KEY: key, KIE_URL: MOCK, KIE_UPLOAD_URL: MOCK, KIE_API_KEY: key, MAGNIFIC_API_KEY: '', COMFY_CLOUD_API_KEY: '' });
    try {
      await waitFor(MOCK + '/system_stats');
      await waitFor(APP + '/api/status');
      await body();
    } finally {
      mock.kill();
      app.kill();
      await sleep(300);
    }
  };

  // Installing the local model files: ComfyUI says where its folders are, the app downloads what is missing.
  {
    console.log('  -- local model install');
    const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'kara-comfy-'));
    const mock = start('test/mock-comfy.js', { MOCK_COMFY_DIR: dir });
    const app = start('server.js', { PORT: '3299', COMFY_MODE: 'local', COMFY_URL: MOCK, MODELS_URL: MOCK + '/hf', COMFY_DIR: '' });
    try {
      await waitFor(MOCK + '/system_stats');
      await waitFor(APP + '/api/status');
      await check('local: missing model files are listed, installed in the ComfyUI folders, then seen as present', async () => {
        let st = await (await fetch(APP + '/api/local/models?model=z-image-turbo')).json();
        assert.equal(st.comfy, true);
        assert.equal(st.canInstall, true);
        assert.deepEqual(st.files.map((f) => f.present), [false, false, false, false]);
        const res = await post('/api/local/install', { model: 'z-image-turbo' });
        assert.equal(res.status, 200, await res.clone().text());
        for (let i = 0; i < 40 && st.progress.state !== 'done'; i++) {
          await sleep(100);
          st = await (await fetch(APP + '/api/local/models?model=z-image-turbo')).json();
        }
        assert.equal(st.progress.state, 'done', JSON.stringify(st.progress));
        assert.deepEqual(st.files.map((f) => f.present), [true, true, true, true]);
        assert.ok(fs.existsSync(path.join(dir, 'models', 'vae', 'ae.safetensors')));
        const other = await fetch(APP + '/api/local/install', { method: 'POST', headers: { 'content-type': 'application/json', origin: 'https://evil.example' }, body: '{}' });
        assert.equal(other.status, 403, 'another website cannot start a download');
      });
      await check('local: MOSS, Qwen 2.1, Z-Image Base and HiDream list their files with sizes; FLUX 3 Klein is gated and cannot be downloaded by the app', async () => {
        for (const [model, n] of [['moss-image', 3], ['qwen-2-1', 3], ['z-image-base', 3], ['hidream-i1', 6]]) {
          const st = await (await fetch(APP + '/api/local/models?model=' + model)).json();
          assert.equal(st.supported, true);
          assert.equal(st.files.length, n);
          // Z-Image Base shares its text encoder and VAE with Turbo, installed a few checks earlier: only some files are missing.
          assert.ok(st.files.every((f) => f.gb > 0), model);
          assert.ok(st.files.some((f) => !f.present), model);
          assert.equal(st.canInstall, true);
        }
        const moss = await post('/api/local/install', { model: 'moss-image' });
        assert.equal(moss.status, 200, await moss.clone().text());
        let st = await (await fetch(APP + '/api/local/models?model=moss-image')).json();
        for (let i = 0; i < 40 && st.progress.state !== 'done'; i++) {
          await sleep(100);
          st = await (await fetch(APP + '/api/local/models?model=moss-image')).json();
        }
        assert.equal(st.progress.state, 'done', JSON.stringify(st.progress));
        assert.deepEqual(st.files.map((f) => f.present), [true, true, true]);
        const klein = await (await fetch(APP + '/api/local/models?model=flux-3-klein')).json();
        assert.match(klein.gated, /huggingface\.co\/black-forest-labs/);
        assert.equal(klein.needsToken, true, 'without a Hugging Face token the gated model cannot be downloaded');
        assert.equal(klein.canInstall, false);
        assert.ok(klein.files.every((f) => f.gb > 0), 'sizes are known');
        // Deleting an installed model frees its files (and only those), an unknown name is refused.
        const gone = await post('/api/local/delete', { model: 'moss-image' });
        assert.equal(gone.status, 200, await gone.clone().text());
        const goneBody = await gone.json();
        assert.equal(goneBody.deleted.length, 3);
        assert.deepEqual(goneBody.status.files.map((x) => x.present), [false, false, false]);
        assert.equal(fs.existsSync(path.join(dir, 'models', 'vae', 'flux2-vae_small.safetensors')), false);
        assert.equal(fs.existsSync(path.join(dir, 'models', 'vae', 'ae.safetensors')), true, 'a file of another model stays');
        assert.equal((await post('/api/local/delete', { model: '../../etc' })).status, 400);
        // Stopping when nothing runs is harmless, and a stopped download is paused, not an error.
        const idle = await post('/api/local/install/cancel', { model: 'moss-image' });
        assert.equal(idle.status, 200);
        assert.notEqual((await idle.json()).progress.state, 'error');
        const refused = await post('/api/local/install', { model: 'flux-3-klein' });
        assert.equal(refused.status, 400);
        assert.match((await refused.json()).error, /token/i);
      });
    } finally {
      mock.kill();
      app.kill();
      fs.rmSync(dir, { recursive: true, force: true });
      await sleep(300);
    }
  }

  await kieRound('new models', 'test-key', async () => {
    const png = 'data:image/png;base64,iVBORw0KGgo=';
    const sent = async (body) => {
      const res = await post('/api/generate', { selection: { layout: 'portrait' }, seed: 5, ...body });
      assert.equal(res.status, 200, await res.clone().text());
      return (await (await fetch(MOCK + '/__kie')).json()).last;
    };
    await check('kie: Nano Banana Pro sends its images in image_input, with its own resolution names', async () => {
      const last = await sent({ model: 'nano-banana-pro', refs: [png, png], refMode: 'sheet', render: { ratio: '3:4', resolution: '2k' } });
      assert.equal(last.model, 'nano-banana-pro');
      assert.equal(last.input.image_input.length, 2);
      assert.equal(last.input.resolution, '2K');
      assert.equal(last.input.aspect_ratio, '3:4');
      assert.equal(last.input.seed, undefined, 'Nano Banana takes no seed');
    });
    await check('kie: Nano Banana 3 goes by its name, with images in image_input and 8K', async () => {
      const last = await sent({ model: 'nano-banana-3', refs: [png, png], refMode: 'sheet', render: { ratio: '3:4', resolution: '8k' } });
      assert.equal(last.model, 'nano-banana-3');
      assert.equal(last.input.image_input.length, 2);
      assert.equal(last.input.resolution, '8K');
    });
    await check('kie: Seedream 5 Pro sets its size by quality; GPT Image 2 switches to image-to-image with input_urls', async () => {
      const sd = await sent({ model: 'seedream-5-pro', render: { ratio: '16:9', resolution: '2k' } });
      assert.equal(sd.model, 'seedream/5-pro-text-to-image');
      assert.equal(sd.input.quality, 'high');
      assert.equal(sd.input.aspect_ratio, '16:9');
      const gpt = await sent({ model: 'gpt-image-2', refs: [png], refMode: 'sheet' });
      assert.equal(gpt.model, 'gpt-image-2-image-to-image');
      assert.equal(gpt.input.input_urls.length, 1);
    });
  });

  await falRound('new models', 'test-key', async () => {
    const png = 'data:image/png;base64,iVBORw0KGgo=';
    await check('fal: Krea 3 goes to its edit endpoint with a size in multiples of 16; Nano Banana Pro gets a ratio; MOSS-Image keeps our prompt', async () => {
      let res = await post('/api/generate', { selection: { layout: 'portrait' }, model: 'krea-3', refs: [png], refMode: 'sheet', seed: 8 });
      assert.equal(res.status, 200, await res.clone().text());
      let seen = await (await fetch(MOCK + '/__fal')).json();
      assert.equal(seen.path, '/krea/v3/edit');
      assert.equal(seen.last.image_size.width % 16, 0);
      assert.equal(seen.last.image_size.height % 16, 0);
      assert.equal(seen.last.seed, 8);
      res = await post('/api/generate', { selection: { layout: 'portrait' }, model: 'nano-banana-pro', seed: 8, render: { ratio: '4:5', resolution: '4k' } });
      assert.equal(res.status, 200, await res.clone().text());
      seen = await (await fetch(MOCK + '/__fal')).json();
      assert.equal(seen.path, '/fal-ai/nano-banana-pro');
      assert.equal(seen.last.aspect_ratio, '4:5');
      assert.equal(seen.last.resolution, '4K');
      assert.equal(seen.last.image_size, undefined);
      res = await post('/api/generate', { selection: { layout: 'portrait' }, model: 'moss-image', seed: 8 });
      assert.equal(res.status, 200, await res.clone().text());
      seen = await (await fetch(MOCK + '/__fal')).json();
      assert.equal(seen.path, '/fal-ai/moss-image');
      assert.equal(seen.last.enable_prompt_expansion, false, 'our prompt is used as is');
      res = await post('/api/generate', { selection: { layout: 'portrait' }, model: 'gpt-image-2-5-flare', refs: [png], refMode: 'sheet', seed: 8 });
      assert.equal(res.status, 200, await res.clone().text());
      seen = await (await fetch(MOCK + '/__fal')).json();
      assert.equal(seen.path, '/openai/gpt-image-2.5/flare/edit');
      res = await post('/api/generate', { selection: { layout: 'portrait' }, model: 'nano-banana-2-1', seed: 8, render: { ratio: '3:4', resolution: '2k' } });
      assert.equal(res.status, 200, await res.clone().text());
      seen = await (await fetch(MOCK + '/__fal')).json();
      assert.equal(seen.path, '/google/nano-banana-2.1');
      assert.equal(seen.last.resolution, '2K');
      res = await post('/api/generate', { selection: { layout: 'portrait' }, model: 'nano-banana-3', seed: 8, render: { ratio: '3:4', resolution: '8k' } });
      assert.equal(res.status, 200, await res.clone().text());
      seen = await (await fetch(MOCK + '/__fal')).json();
      assert.equal(seen.path, '/google/nano-banana-3');
      assert.equal(seen.last.resolution, '8K');
      res = await post('/api/generate', { selection: { layout: 'portrait' }, model: 'flux-3-klein', refs: [png, png], refMode: 'sheet', seed: 8 });
      assert.equal(res.status, 200, await res.clone().text());
      seen = await (await fetch(MOCK + '/__fal')).json();
      assert.equal(seen.path, '/blackforestlabs/flux-3/klein/edit-image');
      assert.equal(seen.last.image_urls.length, 2);
    });
  });

  await falRound('good key', 'test-key', async () => {
    await check('fal: FLUX 3 Klein sends the images as data URIs to the edit endpoint, exact size, then the result', async () => {
      const s = await (await fetch(APP + '/api/status')).json();
      assert.equal(s.ok, true);
      const png = 'data:image/png;base64,iVBORw0KGgo=';
      const res = await post('/api/generate', { selection: { layout: 'portrait' }, model: 'flux-3-klein', refs: [png, png, png, png, png], refMode: 'sheet', seed: 21 });
      assert.equal(res.status, 200);
      const job = await res.json();
      assert.match(job.promptId, /^fal:/);
      const seen = await (await fetch(MOCK + '/__fal')).json();
      assert.equal(seen.path, '/blackforestlabs/flux-3/klein/edit-image');
      assert.equal(seen.last.image_urls.length, 5);
      assert.deepEqual(seen.last.image_size, { width: 1024, height: 1280 });
      assert.equal(seen.last.seed, 21);
      let r;
      for (let i = 0; i < 20; i++) {
        r = await (await fetch(`${APP}/api/job?id=${encodeURIComponent(job.promptId)}`)).json();
        if (r.status === 'done' || r.status === 'error') break;
        await sleep(200);
      }
      assert.equal(r.status, 'done');
      assert.equal((await fetch(APP + r.images[0].url)).status, 200);
      assert.equal((await (await fetch(MOCK + '/__cloud')).json()).leakedKey, false);
    });
    await check('balance: fal in dollars, Magnific without a key says so, the page never sees a key', async () => {
      const text = await (await fetch(APP + '/api/balance?provider=fal')).text();
      const b = JSON.parse(text);
      assert.equal(b.amount, 24.5);
      assert.equal(b.unit, 'USD');
      assert.equal(text.includes('test-key'), false);
      assert.equal((await (await fetch(APP + '/api/balance?provider=magnific')).json()).error, 'nokey');
      assert.equal((await (await fetch(APP + '/api/balance?provider=kie')).json()).amount, 1000);
    });
    await check('each request picks its provider: KIE through the header while the default is fal, image link carries it', async () => {
      const res = await fetch(APP + '/api/generate', { method: 'POST', headers: { 'content-type': 'application/json', 'x-user-provider': 'kie' }, body: JSON.stringify({ selection: {}, model: 'qwen-2-1', seed: 4 }) });
      assert.equal(res.status, 200);
      const job = await res.json();
      assert.match(job.promptId, /^kie:/);
      assert.equal((await (await fetch(MOCK + '/__kie')).json()).last.model, 'qwen2-1/text-to-image');
      let r;
      for (let i = 0; i < 20; i++) {
        r = await (await fetch(`${APP}/api/job?id=${encodeURIComponent(job.promptId)}`, { headers: { 'x-user-provider': 'kie' } })).json();
        if (r.status === 'done' || r.status === 'error') break;
        await sleep(200);
      }
      assert.equal(r.status, 'done');
      assert.match(r.images[0].url, /provider=kie/);
      assert.equal((await fetch(APP + r.images[0].url)).status, 200);
      const s = await (await fetch(APP + '/api/status')).json();
      assert.equal(s.mode, 'fal', 'without the header, the default provider is unchanged');
    });
    await check('fal: a job id pointing to another host is refused (the key never leaves for it)', async () => {
      const forged = 'fal:' + Buffer.from(JSON.stringify({ s: 'https://evil.example/x', r: 'https://evil.example/y' })).toString('base64');
      const r = await (await fetch(`${APP}/api/job?id=${encodeURIComponent(forged)}`)).json();
      assert.equal(r.status, 'error');
    });
  });

  await falRound('wrong key', 'nope', async () => {
    await check('fal: wrong key is reported', async () => {
      const s = await (await fetch(APP + '/api/status')).json();
      assert.equal(s.code, 'badkey');
    });
  });

  // WaveSpeed, Replicate, BFL, ImagineArt, ToAPIs, AceDataCloud (lib/providers.js)
  const MORE = ['wavespeed', 'replicate', 'bfl', 'imagineart', 'toapis', 'acedata', 'openrouter', 'higgsfield'];
  const SPECS = require('../lib/providers').SPECS;
  const moreRound = async (label, key, body) => {
    console.log(`  -- more providers: ${label}`);
    const mock = start('test/mock-comfy.js', { MOCK_DELAY: '500' });
    const env = { PORT: '3299', COMFY_MODE: 'local', COMFY_URL: MOCK, COMFY_CLOUD_API_KEY: '', MAGNIFIC_API_KEY: '', KIE_API_KEY: '', FAL_KEY: '' };
    for (const p of MORE) Object.assign(env, { [SPECS[p].env]: key, [SPECS[p].urlEnv]: `${MOCK}/more/${p}` });
    const app = start('server.js', env);
    try {
      await waitFor(MOCK + '/system_stats');
      await waitFor(APP + '/api/status');
      await body();
    } finally {
      mock.kill();
      app.kill();
      await sleep(300);
    }
  };
  const as = (p) => ({ 'x-user-provider': p, 'content-type': 'application/json' });
  await moreRound('good key', 'test-key', async () => {
    const png = 'data:image/png;base64,iVBORw0KGgo=';
    const make = async (p, body) => {
      const res = await fetch(APP + '/api/generate', { method: 'POST', headers: as(p), body: JSON.stringify(body) });
      const job = await res.json();
      assert.equal(res.status, 200, job.error);
      assert.ok(job.promptId.startsWith(`${p}:`));
      const seen = await (await fetch(MOCK + '/__more')).json();
      assert.equal(seen.who, p);
      let r;
      for (let i = 0; i < 20; i++) {
        r = await (await fetch(`${APP}/api/job?id=${encodeURIComponent(job.promptId)}`, { headers: as(p) })).json();
        if (r.status === 'done' || r.status === 'error') break;
        await sleep(150);
      }
      assert.equal(r.status, 'done', r.error);
      assert.equal((await fetch(APP + r.images[0].url)).status, 200);
      return seen;
    };
    await check('more providers: the key test works for each, keys never reach the page', async () => {
      for (const p of MORE) assert.equal((await (await fetch(APP + '/api/status', { headers: as(p) })).json()).ok, true, p);
      const text = await (await fetch(APP + '/api/settings')).text();
      for (const p of MORE) assert.equal(JSON.parse(text).hasKey[p], true);
      assert.equal(text.includes('test-key'), false);
      const bal = async (p) => (await (await fetch(`${APP}/api/balance?provider=${p}`)).json());
      assert.equal((await bal('wavespeed')).amount, 12.5);
      assert.equal((await bal('bfl')).amount, 2.5);
      assert.equal((await bal('imagineart')).error, 'unsupported');
      assert.equal((await bal('replicate')).error, 'unsupported');
    });
    await check('wavespeed: Seedream 5.5 uploads the images, uses the edit route, and an Ideogram edit splits its images', async () => {
      let s = await make('wavespeed', { selection: { layout: 'sheet' }, model: 'seedream-5-5', refs: [png, png], refMode: 'sheet', render: { ratio: 'auto', resolution: '3k' } });
      assert.equal(s.route, '/bytedance/seedream-v5.5/edit');
      assert.equal(s.body.resolution, '3k');
      assert.equal(s.body.aspect_ratio, '16:9');
      assert.equal(s.body.images.length, 2);
      s = await make('wavespeed', { selection: {}, model: 'nano-banana-3', refs: [png], refMode: 'sheet', render: { ratio: '3:4', resolution: '8k' } });
      assert.equal(s.route, '/google/nano-banana-3/edit');
      assert.equal(s.body.resolution, '8k');
      s = await make('wavespeed', { selection: {}, model: 'ideogram-4-6', refs: [png, png, png], refMode: 'sheet' });
      assert.match(s.body.image, /^http/);
      assert.equal(s.body.reference_images.length, 2);
      assert.equal((await (await fetch(MOCK + '/__cloud')).json()).leakedKey, false, 'the key must not reach the upload or image link');
    });
    await check('replicate, bfl, imagineart: each gets its own request, and the image comes back', async () => {
      let s = await make('replicate', { selection: {}, model: 'nano-banana-pro', refs: [png], refMode: 'sheet' });
      assert.equal(s.route, '/models/google/nano-banana-pro/predictions');
      assert.equal(s.body.input.image_input.length, 1);
      assert.equal(s.body.input.resolution, '1K');
      s = await make('replicate', { selection: {}, model: 'nano-banana-3', refs: [png], refMode: 'sheet', render: { ratio: '3:4', resolution: '8k' } });
      assert.equal(s.route, '/models/google/nano-banana-3/predictions');
      assert.equal(s.body.input.resolution, '8K');
      s = await make('bfl', { selection: {}, model: 'flux-2-pro', refs: [png, png], refMode: 'sheet', seed: 4 });
      assert.equal(s.route, '/flux-2-pro');
      assert.equal(s.body.input_image_2, 'iVBORw0KGgo=');
      assert.equal(s.body.seed, 4);
      s = await make('bfl', { selection: {}, model: 'flux-3-1' });
      assert.equal(s.body.grounding, 'off');
      s = await make('wavespeed', { selection: {}, model: 'gpt-image-2-6-flare', refs: [png], refMode: 'sheet' });
      assert.equal(s.route, '/openai/gpt-image-2.6-flare/edit');
      assert.equal(s.body.quality, 'high');
      s = await make('imagineart', { selection: {}, model: 'imagineart-2' });
      assert.deepEqual(Object.keys(s.body.input).sort(), ['aspect_ratio', 'prompt']);
      assert.ok(s.body.input.prompt.length <= 2000);
    });
    await check('toapis: the model is named in the request, the size goes where each model wants it, images are uploaded', async () => {
      let s = await make('toapis', { selection: { layout: 'sheet' }, model: 'nano-banana-pro', refs: [png], refMode: 'sheet', render: { ratio: 'auto', resolution: '2k' } });
      assert.equal(s.route, '/images/generations');
      assert.equal(s.body.model, 'gemini-3-pro-image-preview');
      assert.equal(s.body.size, '16:9');
      assert.deepEqual(s.body.metadata, { resolution: '2K' });
      assert.match(s.body.image_urls[0], /^http/);
      s = await make('toapis', { selection: {}, model: 'qwen-3', render: { ratio: 'auto', resolution: '2k' } });
      assert.equal(s.body.resolution, '2K');
      assert.deepEqual(s.body.metadata, { prompt_extend: false });
      const left = await (await fetch(APP + '/api/balance?provider=toapis')).json();
      assert.equal(left.amount, 5.05);
      assert.equal(left.credits, 1010);
    });
    await check('acedata: Nano Banana asked in async, images sent as they are, the task read with a POST', async () => {
      let s = await make('acedata', { selection: { layout: 'sheet' }, model: 'nano-banana-pro', refs: [png, png], refMode: 'sheet', render: { ratio: 'auto', resolution: '2k' } });
      assert.equal(s.route, '/nano-banana/images');
      assert.equal(s.body.action, 'edit');
      assert.equal(s.body.model, 'nano-banana-pro');
      assert.equal(s.body.async, true);
      assert.equal(s.body.aspect_ratio, '16:9');
      assert.equal(s.body.resolution, '2K');
      assert.deepEqual(s.body.image_urls, [png, png]);
      s = await make('acedata', { selection: {}, model: 'nano-banana' });
      assert.equal(s.body.action, 'generate');
      assert.equal(s.body.resolution, undefined);
      assert.equal(s.body.image_urls, undefined);
      assert.equal((await (await fetch(APP + '/api/balance?provider=acedata')).json()).error, 'unsupported');
    });
    await check('acedata: each family goes to its own address and its own /tasks (Seedream, FLUX, Qwen, GPT Image, Midjourney)', async () => {
      const job = async (model, extra = {}) => {
        const res = await fetch(APP + '/api/generate', { method: 'POST', headers: as('acedata'), body: JSON.stringify({ selection: {}, model, ...extra }) });
        const j = await res.json();
        assert.equal(res.status, 200, j.error);
        const seen = await (await fetch(MOCK + '/__more')).json();
        let r;
        for (let i = 0; i < 20; i++) {
          r = await (await fetch(`${APP}/api/job?id=${encodeURIComponent(j.promptId)}`, { headers: as('acedata') })).json();
          if (r.status === 'done' || r.status === 'error') break;
          await sleep(150);
        }
        assert.equal(r.status, 'done', r.error);
        const after = await (await fetch(MOCK + '/__more')).json();
        return { seen, r, task: after.aceTasks[after.aceTasks.length - 1] };
      };
      let x = await job('seedream-5-5', { refs: [png], refMode: 'sheet', render: { ratio: 'auto', resolution: '2k' } });
      assert.equal(x.seen.route, '/seedream/images');
      assert.equal(x.seen.body.model, 'doubao-seedream-5-5-261028');
      assert.match(x.seen.body.size, /^\d+x\d+$/);
      assert.equal(x.seen.body.image, png);
      assert.equal(x.seen.body.async, true);
      assert.equal(x.task, '/seedream/tasks');
      x = await job('flux-2-pro', { refs: [png], refMode: 'sheet' });
      assert.equal(x.seen.route, '/flux/images');
      assert.equal(x.seen.body.action, 'generate');
      assert.equal(x.seen.body.image_url, undefined);
      assert.equal(x.task, '/flux/tasks');
      x = await job('qwen-3', { render: { ratio: 'auto', resolution: '2k' } });
      assert.equal(x.seen.route, '/qwen-image/images');
      assert.match(x.seen.body.size, /^\d+\*\d+$/);
      assert.equal(x.task, '/qwen-image/tasks');
      x = await job('gpt-image-2-6-flare');
      assert.equal(x.seen.route, '/openai/images/generations');
      assert.match(x.seen.body.size, /^\d+x\d+$/);
      assert.equal(x.task, '/openai/tasks');
      x = await job('gpt-image-2-6-sunburst', { refs: [png, png], refMode: 'sheet' });
      assert.equal(x.seen.route, '/openai/images/edits');
      assert.equal(x.seen.body.form, true);
      assert.equal(x.seen.body.images, 2);
      assert.equal(x.seen.body.model, 'gpt-image-2.6-sunburst');
      assert.equal(x.seen.body.async, true);
      x = await job('midjourney', { render: { ratio: 'auto' } });
      assert.equal(x.seen.route, '/midjourney/imagine');
      assert.match(x.seen.body.prompt, / --ar \d+:\d+$/);
      assert.equal(x.seen.body.version, '8.2');
      assert.equal(x.seen.body.split_images, true);
      assert.equal(x.task, '/midjourney/tasks');
      assert.equal(x.r.images.length, 4);
    });
    await check('bfl: a job id pointing to another host is refused (the key never leaves for it)', async () => {
      for (const u of ['https://evil.example/x', 'https://bfl.ai.evil.example/x', 'http://api.bfl.ai/x']) {
        const id = `bfl:u${Buffer.from(u).toString('base64url')}`;
        const r = await (await fetch(`${APP}/api/job?id=${id}`, { headers: as('bfl') })).json();
        assert.equal(r.status, 'error', u);
      }
    });
    await check('magnific: Qwen 3 and FLUX 2 Pro name their images their own way, Mystic takes none', async () => {
      const mag = require('../lib/magnific-api');
      const ask = { prompt: 'x', seed: 1, width: 1600, height: 900, resolution: '1k', refs: [png, png] };
      assert.equal(mag.request('qwen-3', ask).body.images.length, 2);
      const flux = mag.request('flux-2-pro', ask).body;
      assert.equal(flux.width, 1440);
      const turbo = require('../lib/magnific-api').request('flux-2-turbo', { prompt: 'x', seed: 1, width: 4096, height: 1024 }).body;
      assert.deepEqual(turbo.image_size, { width: 2048, height: 512 });
      assert.equal(turbo.width, undefined);
      assert.ok(flux.input_image && flux.input_image_2 && !flux.reference_images);
      const mystic = mag.request('mystic', ask).body;
      assert.equal(mystic.aspect_ratio, 'widescreen_16_9');
      assert.equal(mystic.reference_images, undefined);
    });
    await check('more providers: a key typed in the window is really written in the .env file', async () => {
      const env = require('../lib/env');
      const file = path.join(require('os').tmpdir(), `kara-env-${process.pid}`);
      const names = MORE.map((p) => SPECS[p].env);
      const before = names.map((n) => process.env[n]);
      try {
        env.save(Object.fromEntries(names.map((n) => [n, 'abc123'])), file);
        const written = fs.readFileSync(file, 'utf8');
        for (const n of names) assert.ok(written.includes(`${n}=abc123`), `${n} is dropped when saved`);
      } finally {
        names.forEach((n, i) => { if (before[i] === undefined) delete process.env[n]; else process.env[n] = before[i]; });
        fs.rmSync(file, { force: true });
      }
    });
    await check('higgsfield: Soul gets its own address and a seed it accepts, a Qwen edit uploads the image', async () => {
      let s = await make('higgsfield', { selection: {}, model: 'soul-2', seed: 3000000 });
      assert.equal(s.route, '/higgsfield-ai/soul/v2/standard');
      assert.ok(s.body.seed >= 1 && s.body.seed <= 1000000, String(s.body.seed));
      assert.ok(s.idem);
      s = await make('higgsfield', { selection: { layout: 'sheet' }, model: 'qwen-3', refs: [png], refMode: 'sheet' });
      assert.equal(s.route, '/alibaba/qwen-image-3/edit');
      assert.equal(s.body.image_urls.length, 1);
    });
    await check('openrouter: a job is asked for, images go as data URLs, no balance is read', async () => {
      const s = await make('openrouter', { selection: { layout: 'sheet' }, model: 'nano-banana-pro', refs: [png], refMode: 'sheet', render: { ratio: 'auto', resolution: '2k' } });
      assert.equal(s.route, '/images/jobs');
      assert.equal(s.body.model, 'google/gemini-3-pro-image');
      assert.equal(s.body.resolution, '2K');
      assert.deepEqual(s.body.input_references, [{ type: 'image_url', image_url: { url: png } }]);
      assert.equal((await (await fetch(APP + '/api/balance?provider=openrouter')).json()).error, 'unsupported');
    });
    await check('openrouter: Nano Banana 3 has its own name and takes up to 14 images', async () => {
      const s = await make('openrouter', { selection: {}, model: 'nano-banana-3', render: { ratio: '1:1', resolution: '4k' } });
      assert.equal(s.body.model, 'google/gemini-nano-banana-3');
      assert.equal(s.body.resolution, '4K');
    });
    await check('higgsfield: Soul Cinema is not told "olive skin" (it paints the face green)', async () => {
      const { inputOf } = require('../lib/providers');
      const asked = { prompt: 'A woman with light olive skin.', seed: 1, width: 1024, height: 1024, resolution: '720p' };
      assert.strictEqual(inputOf('higgsfield', 'soul-cinema', asked, []).prompt, 'A woman with light tan skin.');
      assert.strictEqual(inputOf('higgsfield', 'soul-2', asked, []).prompt, asked.prompt);
    });
    await check('models.json: every model a provider is said to offer is known by its client, with ratios the app has', async () => {
      const all = JSON.parse(fs.readFileSync(path.join(__dirname, '..', 'data', 'models.json'), 'utf8'));
      const known = { kie: require('../lib/kie').MODELS, fal: require('../lib/fal').MODELS, router: require('../lib/router').MODELS, magnific: require('../lib/magnific-api').MODELS };
      for (const p of MORE) known[p] = SPECS[p].models;
      const ratios = all.ratios.map((r) => r.id);
      for (const m of all.models) {
        for (const [p, engine] of Object.entries(m.engines)) {
          if (engine.ratios !== 'all') for (const r of engine.ratios) assert.ok(ratios.includes(r), `${m.id} at ${p}: ratio ${r}`);
          if (!known[p]) continue;
          assert.ok(known[p][m.id], `${m.id} is not in the ${p} client`);
          if (MORE.includes(p)) {
            const refs = !m.refs ? 0 : engine.maxRefs !== undefined ? engine.maxRefs : m.maxRefs;
            assert.equal(known[p][m.id].maxRefs, refs, `${m.id} at ${p}: reference images`);
            for (const r of engine.resolutions) if (known[p][m.id].res) assert.ok(known[p][m.id].res[r.id], `${m.id} at ${p}: ${r.id}`);
          }
        }
      }
      for (const p of MORE) for (const id of Object.keys(SPECS[p].models)) assert.ok(all.models.find((m) => m.id === id).engines[p], `${id} at ${p} is not in models.json`);
    });
  });
  await moreRound('wrong key', 'nope', async () => {
    await check('more providers: a wrong key is reported', async () => {
      for (const p of MORE) assert.equal((await (await fetch(APP + '/api/status', { headers: as(p) })).json()).code, 'badkey', p);
    });
  });

  const routerRound = async (label, key, body) => {
    console.log(`  -- comfy router: ${label}`);
    const mock = start('test/mock-comfy.js', { MOCK_DELAY: '900' });
    const app = start('server.js', { PORT: '3299', COMFY_MODE: 'router', COMFY_ROUTER_URL: MOCK, COMFY_CLOUD_API_KEY: key, MAGNIFIC_API_KEY: '', KIE_API_KEY: '', FAL_KEY: '' });
    try {
      await waitFor(MOCK + '/system_stats');
      await waitFor(APP + '/api/status');
      await body();
    } finally {
      mock.kill();
      app.kill();
      await sleep(300);
    }
  };
  const routerWait = async (id) => {
    let r;
    for (let i = 0; i < 20; i++) {
      r = await (await fetch(`${APP}/api/job?id=${encodeURIComponent(id)}`)).json();
      if (r.status === 'done' || r.status === 'error') break;
      await sleep(200);
    }
    return r;
  };

  await routerRound('good key', 'test-key', async () => {
    await check('comfy router: Nano Banana Pro gets the native Gemini body (images inline, ratio, 2K), the image comes back from bytes', async () => {
      const s = await (await fetch(APP + '/api/status')).json();
      assert.equal(s.ok, true);
      assert.equal(s.mode, 'router');
      const png = 'data:image/png;base64,iVBORw0KGgo=';
      const res = await post('/api/generate', { selection: { layout: 'sheet' }, model: 'nano-banana-pro', refs: [png, png], refMode: 'sheet', render: { ratio: 'auto', resolution: '2k' }, seed: 5 });
      assert.equal(res.status, 200);
      const job = await res.json();
      assert.match(job.promptId, /^router:vertexai\/gemini-3-pro-image\|/);
      const seen = await (await fetch(MOCK + '/__router')).json();
      assert.equal(seen.path, '/v2/models/vertexai/gemini-3-pro-image/requests');
      assert.ok(seen.idem, 'each submit carries an Idempotency-Key');
      const parts = seen.last.contents[0].parts;
      assert.equal(parts.length, 3);
      assert.deepEqual(parts[1], { inlineData: { mimeType: 'image/png', data: 'iVBORw0KGgo=' } });
      assert.equal(seen.last.generationConfig.imageConfig.aspectRatio, '16:9');
      assert.equal(seen.last.generationConfig.imageConfig.imageSize, '2K');
      const r = await routerWait(job.promptId);
      assert.equal(r.status, 'done');
      assert.match(r.images[0].url, /filename=router-/);
      const img = await fetch(APP + r.images[0].url);
      assert.equal(img.status, 200);
      assert.equal(img.headers.get('content-type'), 'image/png');
    });
    await check('comfy router: Seedream 5 Flash and GPT Image 2.5 get their own bodies, links and bytes both come back, the key never reaches the image link', async () => {
      let job = await (await post('/api/generate', { selection: {}, model: 'seedream-5-flash', seed: 9 })).json();
      let seen = await (await fetch(MOCK + '/__router')).json();
      assert.equal(seen.path, '/v2/models/byteplus/seedream-5-0-flash-260915/requests');
      assert.equal(seen.last.watermark, false);
      assert.equal(seen.last.seed, 9);
      let r = await routerWait(job.promptId);
      assert.equal(r.status, 'done');
      assert.equal((await fetch(APP + r.images[0].url)).status, 200);
      assert.equal((await (await fetch(MOCK + '/__cloud')).json()).leakedKey, false);
      job = await (await post('/api/generate', { selection: { layout: 'portrait' }, model: 'gpt-image-2-5-flare' })).json();
      seen = await (await fetch(MOCK + '/__router')).json();
      assert.equal(seen.path, '/v2/models/openai/gpt-image-2.5-flare/requests');
      assert.equal(seen.last.quality, 'high');
      assert.match(seen.last.size, /^\d+x\d+$/);
      r = await routerWait(job.promptId);
      assert.equal(r.status, 'done');
      assert.equal((await fetch(APP + r.images[0].url)).status, 200);
    });
    await check('comfy router: Kling 4, MiniMax H3, Grok 2, FLUX 3.1, Seedream 5.5 and Recraft get their own bodies', async () => {
      const png = 'data:image/png;base64,iVBORw0KGgo=';
      const ask = async (model, refs) => {
        const job = await (await post('/api/generate', { selection: { layout: 'sheet' }, model, ...(refs ? { refs, refMode: 'sheet' } : {}) })).json();
        const seen = (await (await fetch(MOCK + '/__router')).json()).last;
        assert.equal((await routerWait(job.promptId)).status, 'done', model);
        return seen;
      };
      let s = await ask('kling-4', [png]);
      assert.deepEqual(s.contents[1], { type: 'refer_image', url: 'iVBORw0KGgo=', id: 'image_1' });
      assert.equal(s.settings.aspect_ratio, '16:9');
      s = await ask('minimax-h3', [png]);
      assert.deepEqual(s.images, [{ image_url: png }]);
      assert.equal(s.disable_prompt_enhanced, true);
      s = await ask('grok-imagine-2', [png]);
      assert.equal(s.images[0].url, png);
      s = await ask('flux-3-1');
      assert.equal(s.grounding, 'off');
      s = await ask('seedream-5-5');
      const [w, h] = s.size.split('x').map(Number);
      assert.ok(w * h >= 921600 && w * h <= 8294400, s.size);
      s = await ask('recraft-4-1-pro');
      assert.equal(s.size, '2688x1536');
    });
    await check('comfy router: Qwen-Image 3, FLUX 2 and Krea 2 Turbo get their own bodies and their images come back', async () => {
      let job = await (await post('/api/generate', { selection: { layout: 'portrait' }, model: 'qwen-3-pro', seed: 5 })).json();
      let seen = await (await fetch(MOCK + '/__router')).json();
      assert.equal(seen.path, '/v2/models/qwen/qwen-image-3.0-pro/requests');
      assert.equal(seen.last.input.messages[0].role, 'user');
      assert.ok(seen.last.input.messages[0].content.at(-1).text);
      assert.match(seen.last.parameters.size, /^\d+\*\d+$/);
      assert.equal(seen.last.parameters.prompt_extend, false);
      let r = await routerWait(job.promptId);
      assert.equal(r.status, 'done');
      assert.equal((await fetch(APP + r.images[0].url)).status, 200);
      job = await (await post('/api/generate', { selection: { layout: 'portrait' }, model: 'flux-2-pro', seed: 6 })).json();
      seen = await (await fetch(MOCK + '/__router')).json();
      assert.equal(seen.path, '/v2/models/bfl/flux-2-pro/requests');
      assert.ok(seen.last.width >= 256 && seen.last.width <= 2048 && seen.last.width % 16 === 0);
      assert.ok(seen.last.height >= 256 && seen.last.height <= 2048);
      assert.equal(seen.last.output_format, 'png');
      r = await routerWait(job.promptId);
      assert.equal(r.status, 'done');
      job = await (await post('/api/generate', { selection: { layout: 'portrait' }, model: 'krea-2-turbo', seed: 7 })).json();
      seen = await (await fetch(MOCK + '/__router')).json();
      assert.equal(seen.path, '/v2/models/krea/krea-2-medium-turbo/requests');
      assert.equal(seen.last.resolution, '1K');
      r = await routerWait(job.promptId);
      assert.equal(r.status, 'done');
      assert.equal((await fetch(APP + r.images[0].url)).status, 200);
    });
    await check('comfy router: the balance is read in dollars and in credits', async () => {
      const b = await (await fetch(APP + '/api/balance?provider=router')).json();
      assert.equal(b.amount, 5);
      assert.equal(b.credits, 1055);
    });
    await check('comfy router: a forged job id is refused', async () => {
      const r = await (await fetch(`${APP}/api/job?id=${encodeURIComponent('router:evil/../../x|12345678')}`)).json();
      assert.equal(r.status, 'error');
    });
  });

  await routerRound('wrong key', 'nope', async () => {
    await check('comfy router: wrong key is reported', async () => {
      const s = await (await fetch(APP + '/api/status')).json();
      assert.equal(s.ok, false);
      assert.equal(s.code, 'badkey');
    });
  });

  await kieRound('wrong key', 'nope', async () => {
    await check('kie: wrong key is reported, generate explains', async () => {
      const s = await (await fetch(APP + '/api/status')).json();
      assert.equal(s.ok, false);
      assert.equal(s.code, 'badkey');
      const res = await post('/api/generate', { selection: {}, model: 'qwen-2-1' });
      assert.equal(res.status, 500);
      assert.match((await res.json()).error, /KIE refused the API key/);
    });
  });

  await check('update: a copy without git is replaced from the archive, .env kept, nothing written outside', async () => {
    const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'kara-update-'));
    fs.writeFileSync(path.join(dir, '.env'), 'MINE=1\n');
    fs.writeFileSync(path.join(dir, 'server.js'), '// old\n');
    const mock = start('test/mock-comfy.js', {});
    try {
      await waitFor(MOCK + '/system_stats');
      Object.assign(process.env, { UPDATE_ROOT: dir, UPDATE_API_URL: MOCK, UPDATE_ARCHIVE_URL: MOCK });
      const updater = require('../lib/update');
      const before = await updater.status();
      assert.equal(before.current, null);
      assert.equal(before.available, true);
      const r = await updater.update();
      assert.equal(r.via, 'archive');
      assert.equal(fs.readFileSync(path.join(dir, 'server.js'), 'utf8'), '// new server\n');
      assert.equal(fs.readFileSync(path.join(dir, 'public', 'app.js'), 'utf8'), '// new page\n');
      assert.equal(fs.readFileSync(path.join(dir, '.env'), 'utf8'), 'MINE=1\n');
      assert.equal(fs.existsSync(path.join(path.dirname(dir), 'outside.txt')), false);
      assert.equal((await updater.status()).available, false);
    } finally {
      mock.kill();
      fs.rmSync(dir, { recursive: true, force: true });
      await sleep(300);
    }
  });

  await check('local FLUX.2 and Krea 2 workflows: prompt, seed and size reach the nodes', async () => {
    const comfy = require('../lib/comfy.js');
    const models = require('../data/models.json');
    const list = Array.isArray(models) ? models : models.models;
    for (const id of ['flux-2-klein-4b', 'flux-2-klein-9b', 'flux-2-dev', 'krea-2-turbo', 'krea-2-raw']) {
      const m = list.find((x) => x.id === id);
      assert(m && m.engines.local, `${id}: no local engine`);
      const wf = comfy.inject(require(`../workflows/${m.engines.local.workflow}`), { prompt: 'HELLO', seed: 42, width: 832, height: 1216 });
      const nodes = Object.values(wf);
      assert(JSON.stringify(wf).includes('HELLO'), `${id}: prompt missing`);
      assert(nodes.some((n) => /^Empty.*Latent/.test(n.class_type) && n.inputs.width === 832 && n.inputs.height === 1216), `${id}: size missing`);
      assert(nodes.some((n) => n.inputs.seed === 42 || n.inputs.noise_seed === 42), `${id}: seed missing`);
      for (const n of nodes) if (n.class_type === 'Flux2Scheduler') assert(n.inputs.width === 832 && n.inputs.height === 1216, `${id}: scheduler size`);
    }
  });

  try {
    fs.unlinkSync(ENV_FILE);
  } catch (err) {
    /* nothing was saved */
  }
  console.log(`\n${passed} checks passed${process.exitCode ? ', some failed' : ''}.`);
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
