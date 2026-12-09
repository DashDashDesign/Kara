'use strict';
// Models you add yourself: paste the page of a model at fal or Replicate, Kara reads its sheet and sets it up.
// Works with the local app only (the online site has no place to keep your models).
(function () {
  const fr = () => (document.documentElement.lang || '').toLowerCase().startsWith('fr');
  const T = {
    en: {
      add: '+ Add a model',
      addTip: 'Add a model from fal, Replicate, WaveSpeed, Black Forest Labs or Comfy Router',
      title: 'Add your own model',
      intro: 'Paste the address of a model: fal, Replicate, WaveSpeed or Black Forest Labs. Kara reads its settings by itself. Images only.',
      orRouter: 'Or pick it in Comfy Router',
      url: 'https://…',
      read: 'Read this model',
      reading: 'Reading…',
      name: 'Name in Kara',
      maker: 'Maker (for the filters)',
      found: 'Found: {size}{res}{seed}{refs}.',
      sizeExact: 'any size', sizeRatio: 'aspect ratios', sizePreset: 'named sizes', sizeNone: 'fixed size',
      seed: ', seed', refs: ', up to {n} reference image(s)', noRefs: ', text only',
      priceNote: 'Its price and its time are not known: they show once you have made images.',
      save: 'Add to my models', cancel: 'Close',
      saved: 'Added. It is under "Imported", on the left.',
      badge: 'Imported', price: 'price unknown',
      test: 'Test (makes one paid image)', testing: 'Testing…', more: 'Test, model page, remove',
      testOk: '{name}: it works, {s} s{cost}. The image is now its preview.', cost: ', {c}', noCost: ', price not given by fal',
      page: 'Open its page at {p}',
      remove: 'Remove', removeAsk: 'Remove “{name}” from Kara? Nothing is deleted at the provider.',
      err: {
        empty: 'Paste an address first.',
        url: 'This does not look like the address of a model page.',
        notmodel: 'This is a fal page, but not a model page. It should look like fal.ai/models/fal-ai/flux/dev.',
        provider: 'This provider does not publish the settings of its models, so they cannot be added.',
        nokeyp: 'Your {d} key is needed. Add it in Balance and keys, then try again.',
        badkey: 'The provider refused your key. Check it in Balance and keys.',
        family: 'Comfy Router sends this model a kind of request Kara does not know yet.',
        unknown: 'This model was not found. Check the address.',
        deprecated: 'fal has retired this model.',
        nosheet: 'fal gives no public sheet for this model, so Kara cannot set it up.',
        notimage: 'This is not an image model (video, sound… are not handled here).',
        noprompt: 'This model has no text field, Kara cannot use it.',
        needsimage: 'This model needs a starting image and cannot draw from text alone. Kara cannot use it yet.',
        required: 'This model asks for settings Kara does not know ({d}).',
        nosize: 'Kara cannot match the sizes this model offers.',
        offline: 'Cannot reach the provider. Check your internet connection.',
        noname: 'Give it a name.',
        exists: 'You already added this model.',
        toomany: 'Too many added models. Remove some first.',
        nokey: 'No fal key yet. Add it in Balance and keys, then try again.',
        failed: 'The model refused the test: {d}',
        slow: 'No image after 2 minutes. The model may be busy or not working: try again later.',
        noimage: 'The model answered but sent no image.',
      },
    },
    fr: {
      add: '+ Ajouter un modèle',
      addTip: 'Ajouter un modèle de fal, Replicate, WaveSpeed, Black Forest Labs ou Comfy Router',
      title: 'Ajouter votre propre modèle',
      intro: 'Collez l’adresse d’un modèle : fal, Replicate, WaveSpeed ou Black Forest Labs. Kara lit ses réglages toute seule. Images seulement.',
      orRouter: 'Ou choisissez-le chez Comfy Router',
      url: 'https://…',
      read: 'Lire ce modèle',
      reading: 'Lecture…',
      name: 'Nom dans Kara',
      maker: 'Créateur (pour les filtres)',
      found: 'Trouvé : {size}{res}{seed}{refs}.',
      sizeExact: 'toutes tailles', sizeRatio: 'formats d’image', sizePreset: 'tailles nommées', sizeNone: 'taille fixe',
      seed: ', graine', refs: ', jusqu’à {n} image(s) de référence', noRefs: ', texte seulement',
      priceNote: 'Son prix et sa durée ne sont pas connus : ils s’afficheront après vos premières images.',
      save: 'Ajouter à mes modèles', cancel: 'Fermer',
      saved: 'Ajouté. Il est dans « Importés », à gauche.',
      badge: 'Importé', price: 'prix inconnu',
      test: 'Tester (fait une image payante)', testing: 'Test en cours…', more: 'Tester, page du modèle, retirer',
      testOk: '{name} : ça marche, {s} s{cost}. L’image devient son aperçu.', cost: ', {c}', noCost: ', prix non donné par fal',
      page: 'Voir sa page chez {p}',
      remove: 'Retirer', removeAsk: 'Retirer « {name} » de Kara ? Rien n’est supprimé chez le fournisseur.',
      err: {
        empty: 'Collez d’abord une adresse.',
        url: 'Cela ne ressemble pas à l’adresse d’une page de modèle.',
        notmodel: 'C’est une page de fal, mais pas une page de modèle. Elle doit ressembler à fal.ai/models/fal-ai/flux/dev.',
        provider: 'Ce fournisseur ne publie pas les réglages de ses modèles : impossible de les ajouter.',
        nokeyp: 'Il faut votre clé {d}. Ajoutez-la dans Solde et clés, puis réessayez.',
        badkey: 'Le fournisseur a refusé votre clé. Vérifiez-la dans Solde et clés.',
        family: 'Comfy Router attend pour ce modèle un type de demande que Kara ne connaît pas encore.',
        unknown: 'Ce modèle est introuvable. Vérifiez l’adresse.',
        deprecated: 'fal a retiré ce modèle.',
        nosheet: 'fal ne donne pas de fiche publique pour ce modèle : Kara ne peut pas le régler.',
        notimage: 'Ce n’est pas un modèle d’image (vidéo, son… ne sont pas gérés ici).',
        noprompt: 'Ce modèle n’a pas de champ de texte, Kara ne peut pas s’en servir.',
        needsimage: 'Ce modèle demande une image de départ et ne sait pas dessiner à partir du texte seul. Kara ne peut pas encore s’en servir.',
        required: 'Ce modèle demande des réglages que Kara ne connaît pas ({d}).',
        nosize: 'Kara ne retrouve pas les tailles que ce modèle propose.',
        offline: 'Impossible de joindre le fournisseur. Vérifiez votre connexion internet.',
        noname: 'Donnez-lui un nom.',
        exists: 'Vous avez déjà ajouté ce modèle.',
        toomany: 'Trop de modèles ajoutés. Retirez-en d’abord.',
        nokey: 'Pas encore de clé fal. Ajoutez-la dans Solde et clés, puis réessayez.',
        failed: 'Le modèle a refusé le test : {d}',
        slow: 'Pas d’image après 2 minutes. Le modèle est peut-être occupé ou en panne : réessayez plus tard.',
        noimage: 'Le modèle a répondu mais n’a pas envoyé d’image.',
      },
    },
  };
  const t = () => (fr() ? T.fr : T.en);
  const say = (code, d) => (t().err[code] || code).replace('{d}', d || '');
  const post = (path, body) => fetch(path, { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify(body || {}) }).then((r) => r.json());

  let enabled = false;
  const mine = new Map(); // id -> { name, endpoint }
  const testing = new Set();
  async function refreshMine() {
    try {
      const r = await fetch('/api/custom-models', { cache: 'no-store' });
      const d = r.ok ? await r.json() : null;
      enabled = !!(d && Array.isArray(d.models));
      mine.clear();
      if (enabled) for (const m of d.models) mine.set(m.id, m);
    } catch (err) {
      enabled = false;
    }
  }

  const style = document.createElement('style');
  style.textContent = `
    .custom-add{width:100%;margin-top:12px;text-align:center;color:var(--accent);border-color:rgba(62,207,96,.4)}
    dialog.custom-dlg{max-width:min(520px,calc(100vw - 32px));width:520px}
    dialog.custom-dlg h2{margin:0 0 6px;font:600 22px var(--titres)}
    dialog.custom-dlg p{margin:0 0 12px}
    dialog.custom-dlg .c-intro{color:var(--txt-72);font-size:14px}
    dialog.custom-dlg input{width:100%;padding:10px 12px;margin:0 0 10px;border-radius:10px;border:1px solid var(--bord);background:var(--bg-3);color:var(--txt);font:400 15px var(--corps)}
    dialog.custom-dlg select{width:100%;padding:9px 10px;margin:0 0 10px;border-radius:10px;border:1px solid var(--bord);background:var(--bg-3);color:var(--txt);font:400 14px var(--corps)}
    dialog.custom-dlg label{display:block;font:500 12px var(--mono);color:var(--txt-60);margin:0 0 4px}
    dialog.custom-dlg .c-row{display:flex;gap:8px;justify-content:flex-end;flex-wrap:wrap}
    dialog.custom-dlg .c-msg{font-size:14px;min-height:20px}
    dialog.custom-dlg .c-msg.bad{color:var(--accent-2)}
    dialog.custom-dlg .c-msg.good{color:var(--accent)}
    dialog.custom-dlg .c-found{font-size:14px;color:var(--txt-72)}
    .model-tile .corner.mine{color:var(--accent)}
    .c-more{position:absolute;right:6px;top:6px;display:grid;place-items:center;width:28px;height:24px;border-radius:7px;background:rgba(0,0,0,.65);color:#fff;font:700 15px/1 var(--corps);cursor:pointer}
    .c-more:hover,.c-more:focus-visible{background:var(--accent);color:#0a0a0a;outline:none}
    .c-menu{position:fixed;z-index:20;display:flex;flex-direction:column;min-width:230px;padding:5px;border:1px solid rgba(255,255,255,.18);border-radius:12px;background:#1b1b1d;box-shadow:0 16px 40px rgba(0,0,0,.65)}
    .c-menu button{border:0;border-radius:8px;background:none;color:var(--txt);padding:9px 12px;text-align:left;font:500 14px var(--corps);cursor:pointer}
    .c-menu button:hover,.c-menu button:focus-visible{background:rgba(255,255,255,.09);outline:none}
    .c-menu button:disabled{opacity:.5;cursor:default}
    .c-busy{position:absolute;inset:0;display:grid;place-items:center;background:rgba(0,0,0,.6);color:var(--accent);font:600 12px var(--corps);text-align:center}
  `;
  document.head.appendChild(style);

  let dlg;
  function open() {
    dlg = document.createElement('dialog');
    dlg.className = 'ask custom-dlg';
    const L = t();
    dlg.innerHTML = `<h2></h2><p class="c-intro"></p>
      <label></label><input type="text" class="c-url" autocomplete="off" spellcheck="false">
      <div class="c-router" hidden><label></label><select></select></div>
      <div class="c-after" hidden>
        <p class="c-found"></p>
        <label class="l-name"></label><input type="text" class="c-name" maxlength="60">
        <label class="l-maker"></label><input type="text" class="c-maker" maxlength="60">
        <p class="c-found c-note"></p>
      </div>
      <p class="c-msg" role="status"></p>
      <div class="c-row"><button type="button" class="ghost c-close"></button><button type="button" class="ghost c-read"></button><button type="button" class="ghost c-save" hidden></button></div>`;
    const q = (s) => dlg.querySelector(s);
    q('h2').textContent = L.title;
    q('.c-intro').textContent = L.intro;
    q('label').textContent = 'URL';
    q('.c-url').placeholder = L.url;
    q('.l-name').textContent = L.name;
    q('.l-maker').textContent = L.maker;
    q('.c-note').textContent = L.priceNote;
    q('.c-close').textContent = L.cancel;
    q('.c-read').textContent = L.read;
    q('.c-save').textContent = L.save;
    const msg = (text, kind) => {
      q('.c-msg').textContent = text || '';
      q('.c-msg').className = `c-msg ${kind || ''}`;
    };
    let url = '';
    const reset = () => {
      q('.c-after').hidden = true;
      q('.c-save').hidden = true;
    };
    q('.c-url').addEventListener('input', () => {
      reset();
      msg('');
    });
    const read = async () => {
      url = q('.c-url').value.trim();
      reset();
      q('.c-read').disabled = true;
      q('.c-read').textContent = L.reading;
      msg('');
      try {
        const r = await post('/api/custom-models/inspect', { url });
        if (r.error) return msg(say(r.error, r.detail), 'bad');
        const s = r.summary;
        const size = { exact: L.sizeExact, ratio: L.sizeRatio, preset: L.sizePreset, none: L.sizeNone }[s.size];
        q('.c-found:not(.c-note)').textContent = L.found
          .replace('{size}', size)
          .replace('{res}', s.resolutions.length > 1 || s.size === 'ratio' ? ` (${s.resolutions.join(', ')})` : '')
          .replace('{seed}', s.seed ? L.seed : '')
          .replace('{refs}', s.refs ? L.refs.replace('{n}', s.refs) : L.noRefs);
        q('.c-name').value = r.name;
        q('.c-maker').value = r.creator;
        q('.c-after').hidden = false;
        q('.c-save').hidden = false;
      } catch (err) {
        msg(say('offline'), 'bad');
      } finally {
        q('.c-read').disabled = false;
        q('.c-read').textContent = L.read;
      }
    };
    q('.c-read').addEventListener('click', read);
    q('.c-url').addEventListener('keydown', (e) => {
      if (e.key === 'Enter') read();
    });
    q('.c-save').addEventListener('click', async () => {
      q('.c-save').disabled = true;
      try {
        const r = await post('/api/custom-models', { url, name: q('.c-name').value, creator: q('.c-maker').value });
        if (r.error) return msg(say(r.error, r.detail), 'bad');
        await refreshMine();
        if (window.KaraApp) await window.KaraApp.reloadModels(true);
        msg(L.saved, 'good');
        q('.c-save').hidden = true;
        q('.c-read').hidden = true;
        q('.c-url').disabled = true;
      } catch (err) {
        msg(say('offline'), 'bad');
      } finally {
        q('.c-save').disabled = false;
      }
    });
    q('.c-close').addEventListener('click', () => dlg.close());
    dlg.addEventListener('close', () => dlg.remove());
    // Comfy Router has no page to copy: its models are listed (empty without a Comfy key).
    fetch('/api/custom-models/catalog').then((r) => r.json()).then((d) => {
      if (!d.models || !d.models.length) return;
      const pick = q('.c-router select');
      pick.append(new Option('…', ''), ...d.models.map((id) => new Option(id, id)));
      pick.addEventListener('change', () => {
        if (!pick.value) return;
        q('.c-url').value = `https://api.comfy.org/v2/models/${pick.value}`;
        read();
      });
      q('.c-router label').textContent = L.orRouter;
      q('.c-router').hidden = false;
    }).catch(() => {});
    document.body.appendChild(dlg);
    dlg.showModal();
    q('.c-url').focus();
  }

  // Tiles of your models: the badge, the price, the "..." button. Right click on a tile opens the same menu.
  function decorate() {
    if (!enabled) return;
    const list = document.getElementById('modelList');
    if (!list) return;
    const side = list.querySelector('.sheet-side');
    // Only in the online view, and after the providers menu.
    const local = !!list.querySelector('.where-switch button:last-child[aria-pressed="true"]');
    if (side && local) side.querySelectorAll('.custom-add').forEach((el) => el.remove());
    if (side && !local && !side.querySelector('.custom-add')) {
      const b = document.createElement('button');
      b.type = 'button';
      b.className = 'ghost small custom-add';
      b.textContent = t().add;
      b.title = t().addTip;
      b.addEventListener('click', open);
      side.append(b);
    }
    for (const tile of list.querySelectorAll('.model-tile')) {
      const id = tile.dataset.model;
      if (!mine.has(id) || tile.dataset.custom) continue;
      tile.dataset.custom = '1';
      const corner = tile.querySelector('.corner');
      if (corner) {
        corner.textContent = t().badge;
        corner.classList.add('mine');
      }
      const price = tile.querySelector('.m-price');
      if (price && !price.textContent.trim()) price.textContent = t().price;
      const thumb = tile.querySelector('.thumb');
      if (!thumb) continue;
      if (corner) corner.style.maxWidth = 'calc(100% - 46px)';
      const more = document.createElement('span');
      more.className = 'c-more';
      more.textContent = '⋯';
      more.title = t().more;
      more.tabIndex = 0;
      more.setAttribute('role', 'button');
      more.setAttribute('aria-label', t().more);
      const show = (e) => {
        e.preventDefault();
        e.stopPropagation();
        const r = more.getBoundingClientRect();
        openMenu(id, r.left, r.bottom + 4);
      };
      more.addEventListener('click', show);
      more.addEventListener('keydown', (e) => {
        if (e.key === 'Enter' || e.key === ' ') show(e);
      });
      thumb.appendChild(more);
      if (testing.has(id)) busy(thumb);
    }
  }
  function busy(thumb) {
    if (thumb.querySelector('.c-busy')) return;
    const b = document.createElement('span');
    b.className = 'c-busy';
    b.textContent = t().testing;
    thumb.appendChild(b);
  }
  const tileOf = (id) => document.querySelector(`#modelList .model-tile[data-model="${id}"]`);
  function note(text, good) {
    const line = document.getElementById('modelInfo');
    if (!line) return;
    line.textContent = text;
    line.style.color = good ? 'var(--accent)' : 'var(--accent-2)';
    setTimeout(() => { line.style.color = ''; }, 8000);
  }
  async function runTest(id) {
    if (testing.has(id)) return;
    testing.add(id);
    const tile = tileOf(id);
    if (tile) busy(tile.querySelector('.thumb'));
    let r = null;
    try {
      r = await post('/api/custom-models/test', { id });
    } catch (err) {
      r = { ok: false, error: 'offline' };
    }
    testing.delete(id);
    if (window.KaraApp) await window.KaraApp.reloadModels();
    const L = t();
    if (!r.ok) return note(say(r.error, r.detail), false);
    if (!r.test) return; // an older server still running
    const usd = r.test.usd;
    const cost = usd == null ? L.noCost : L.cost.replace('{c}', `${usd.toFixed(usd < 0.1 ? 3 : 2)} $`);
    note(L.testOk.replace('{name}', mine.get(id).name).replace('{s}', Math.round(r.test.seconds)).replace('{cost}', cost), true);
  }

  let menu = null;
  function closeMenu() {
    if (menu) menu.remove();
    menu = null;
  }
  function openMenu(id, x, y) {
    closeMenu();
    const host = document.getElementById('modelDlg');
    const m = mine.get(id);
    if (!host || !m) return;
    const L = t();
    menu = document.createElement('div');
    menu.className = 'c-menu';
    menu.setAttribute('role', 'menu');
    const item = (text, act) => {
      const b = document.createElement('button');
      b.type = 'button';
      b.setAttribute('role', 'menuitem');
      b.textContent = text;
      b.addEventListener('click', () => {
        closeMenu();
        act();
      });
      menu.appendChild(b);
      return b;
    };
    item(testing.has(id) ? L.testing : L.test, () => runTest(id)).disabled = testing.has(id);
    const [who, page] = {
      replicate: ['Replicate', `https://replicate.com/${m.endpoint}`],
      wavespeed: ['WaveSpeed', `https://wavespeed.ai/models/${m.endpoint}`],
      bfl: ['Black Forest Labs', 'https://docs.bfl.ai'],
      router: ['Comfy', `https://docs.comfy.org/development/comfy-router/models/${m.endpoint}/code`],
    }[m.provider] || ['fal', `https://fal.ai/models/${m.endpoint}`];
    item(L.page.replace('{p}', who), () => window.open(page, '_blank', 'noopener'));
    item(L.remove, async () => {
      if (!(await window.KaraApp.ask(L.removeAsk.replace('{name}', m.name), L.remove))) return;
      await post('/api/custom-models/remove', { id });
      await refreshMine();
      if (window.KaraApp) await window.KaraApp.reloadModels();
    });
    menu.addEventListener('keydown', (e) => {
      if (e.key !== 'Escape') return;
      e.preventDefault();
      e.stopPropagation();
      closeMenu();
    });
    host.appendChild(menu);
    // Kept inside the screen. (If the window is the frame of reference of "fixed", its corner is taken off.)
    menu.style.left = '0px';
    menu.style.top = '0px';
    const zero = menu.getBoundingClientRect();
    menu.style.left = `${Math.max(8, Math.min(x, window.innerWidth - zero.width - 8)) - zero.left}px`;
    menu.style.top = `${Math.max(8, Math.min(y, window.innerHeight - zero.height - 8)) - zero.top}px`;
    menu.querySelector('button').focus({ preventScroll: true });
  }
  document.addEventListener('contextmenu', (e) => {
    const tile = e.target.closest && e.target.closest('#modelList .model-tile');
    if (!tile || !tile.dataset.custom) return;
    e.preventDefault();
    openMenu(tile.dataset.model, e.clientX, e.clientY);
  });
  document.addEventListener('pointerdown', (e) => {
    if (menu && !menu.contains(e.target)) closeMenu();
  }, true);
  document.addEventListener('wheel', closeMenu, { passive: true });

  refreshMine().then(() => {
    const list = document.getElementById('modelList');
    if (list) new MutationObserver(decorate).observe(list, { childList: true, subtree: true });
    decorate();
  });
})();
