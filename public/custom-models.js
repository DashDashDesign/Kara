'use strict';
// Models you add yourself: paste the page of a model at fal, Kara reads its public sheet and sets it up.
// Works with the local app only (the online site has no place to keep your models).
(function () {
  const fr = () => (document.documentElement.lang || '').toLowerCase().startsWith('fr');
  const T = {
    en: {
      add: '+ Add a model',
      addTip: 'Paste the page of a model found at fal',
      title: 'Add your own model',
      intro: 'Paste the address of a model page at fal (fal.ai/models/…). Kara reads its settings by itself. Images only.',
      url: 'fal.ai/models/…',
      read: 'Read this model',
      reading: 'Reading…',
      name: 'Name in Kara',
      maker: 'Maker (for the filters)',
      found: 'Found: {size}{res}{seed}{refs}.',
      sizeExact: 'any size', sizeRatio: 'aspect ratios', sizePreset: 'named sizes', sizeNone: 'fixed size',
      seed: ', seed', refs: ', up to {n} reference image(s)', noRefs: ', text only',
      priceNote: 'Its price and its time are not known: they show once you have made images.',
      save: 'Add to my models', cancel: 'Close',
      saved: 'Added. Find it in the list, with the "added by you" badge.',
      badge: 'Added by you', price: 'price unknown',
      test: 'Test', testing: 'Testing…', testTip: 'Makes one small image (it costs what one image costs)',
      testOk: 'It works: an image came back.',
      remove: 'Remove', removeAsk: 'Remove this model from Kara? (Nothing is deleted at fal.)',
      err: {
        empty: 'Paste an address first.',
        url: 'This does not look like the address of a model page.',
        notmodel: 'This is a fal page, but not a model page. It should look like fal.ai/models/fal-ai/flux/dev.',
        provider: 'For now only models from fal can be added.',
        unknown: 'fal does not know this model. Check the address.',
        deprecated: 'fal has retired this model.',
        nosheet: 'fal gives no public sheet for this model, so Kara cannot set it up.',
        notimage: 'This is not an image model (video, sound… are not handled here).',
        noprompt: 'This model has no text field, Kara cannot use it.',
        needsimage: 'This model needs a starting image and cannot draw from text alone. Kara cannot use it yet.',
        required: 'This model asks for settings Kara does not know ({d}).',
        nosize: 'Kara cannot match the sizes this model offers.',
        offline: 'Cannot reach fal. Check your internet connection.',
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
      addTip: 'Collez la page d’un modèle trouvé chez fal',
      title: 'Ajouter votre propre modèle',
      intro: 'Collez l’adresse de la page d’un modèle chez fal (fal.ai/models/…). Kara lit ses réglages toute seule. Images seulement.',
      url: 'fal.ai/models/…',
      read: 'Lire ce modèle',
      reading: 'Lecture…',
      name: 'Nom dans Kara',
      maker: 'Créateur (pour les filtres)',
      found: 'Trouvé : {size}{res}{seed}{refs}.',
      sizeExact: 'toutes tailles', sizeRatio: 'formats d’image', sizePreset: 'tailles nommées', sizeNone: 'taille fixe',
      seed: ', graine', refs: ', jusqu’à {n} image(s) de référence', noRefs: ', texte seulement',
      priceNote: 'Son prix et sa durée ne sont pas connus : ils s’afficheront après vos premières images.',
      save: 'Ajouter à mes modèles', cancel: 'Fermer',
      saved: 'Ajouté. Il est dans la liste, avec le badge « ajouté par vous ».',
      badge: 'Ajouté par vous', price: 'prix inconnu',
      test: 'Tester', testing: 'Test en cours…', testTip: 'Fait une petite image (elle coûte le prix d’une image)',
      testOk: 'Ça marche : une image est revenue.',
      remove: 'Retirer', removeAsk: 'Retirer ce modèle de Kara ? (Rien n’est supprimé chez fal.)',
      err: {
        empty: 'Collez d’abord une adresse.',
        url: 'Cela ne ressemble pas à l’adresse d’une page de modèle.',
        notmodel: 'C’est une page de fal, mais pas une page de modèle. Elle doit ressembler à fal.ai/models/fal-ai/flux/dev.',
        provider: 'Pour l’instant, seuls les modèles de fal peuvent être ajoutés.',
        unknown: 'fal ne connaît pas ce modèle. Vérifiez l’adresse.',
        deprecated: 'fal a retiré ce modèle.',
        nosheet: 'fal ne donne pas de fiche publique pour ce modèle : Kara ne peut pas le régler.',
        notimage: 'Ce n’est pas un modèle d’image (vidéo, son… ne sont pas gérés ici).',
        noprompt: 'Ce modèle n’a pas de champ de texte, Kara ne peut pas s’en servir.',
        needsimage: 'Ce modèle demande une image de départ et ne sait pas dessiner à partir du texte seul. Kara ne peut pas encore s’en servir.',
        required: 'Ce modèle demande des réglages que Kara ne connaît pas ({d}).',
        nosize: 'Kara ne retrouve pas les tailles que ce modèle propose.',
        offline: 'Impossible de joindre fal. Vérifiez votre connexion internet.',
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
  const mine = new Set();
  async function refreshMine() {
    try {
      const r = await fetch('/api/custom-models', { cache: 'no-store' });
      const d = r.ok ? await r.json() : null;
      enabled = !!(d && Array.isArray(d.models));
      mine.clear();
      if (enabled) for (const m of d.models) mine.add(m.id);
    } catch (err) {
      enabled = false;
    }
  }

  const style = document.createElement('style');
  style.textContent = `
    .custom-add{width:100%;text-align:center;color:var(--accent);border-color:rgba(62,207,96,.4)}
    dialog.custom-dlg{max-width:min(520px,calc(100vw - 32px));width:520px}
    dialog.custom-dlg h2{margin:0 0 6px;font:600 22px var(--titres)}
    dialog.custom-dlg p{margin:0 0 12px}
    dialog.custom-dlg .c-intro{color:var(--txt-72);font-size:14px}
    dialog.custom-dlg input{width:100%;padding:10px 12px;margin:0 0 10px;border-radius:10px;border:1px solid var(--bord);background:var(--bg-3);color:var(--txt);font:400 15px var(--corps)}
    dialog.custom-dlg label{display:block;font:500 12px var(--mono);color:var(--txt-60);margin:0 0 4px}
    dialog.custom-dlg .c-row{display:flex;gap:8px;justify-content:flex-end;flex-wrap:wrap}
    dialog.custom-dlg .c-msg{font-size:14px;min-height:20px}
    dialog.custom-dlg .c-msg.bad{color:var(--accent-2)}
    dialog.custom-dlg .c-msg.good{color:var(--accent)}
    dialog.custom-dlg .c-found{font-size:14px;color:var(--txt-72)}
    .model-tile .corner.mine{color:var(--accent)}
    #modelList{position:relative}
    .custom-tools{position:absolute;right:14px;bottom:8px;display:flex;align-items:center;gap:6px;background:#141416}
  `;
  document.head.appendChild(style);

  let dlg;
  function open() {
    dlg = document.createElement('dialog');
    dlg.className = 'ask custom-dlg';
    const L = t();
    dlg.innerHTML = `<h2></h2><p class="c-intro"></p>
      <label></label><input type="text" class="c-url" autocomplete="off" spellcheck="false">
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
        if (window.KaraApp) await window.KaraApp.reloadModels();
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
    document.body.appendChild(dlg);
    dlg.showModal();
    q('.c-url').focus();
  }

  // Tiles of your models: the badge, the price, and under the window's list a Test / Remove line.
  function decorate() {
    if (!enabled) return;
    const list = document.getElementById('modelList');
    if (!list) return;
    const side = list.querySelector('.sheet-side');
    if (side && !side.querySelector('.custom-add')) {
      const b = document.createElement('button');
      b.type = 'button';
      b.className = 'ghost small custom-add';
      b.textContent = t().add;
      b.title = t().addTip;
      b.addEventListener('click', open);
      side.prepend(b);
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
    }
    // The info line under the list names the model under the pointer: our buttons go there for the tile in focus.
  }
  function toolsFor(id, host) {
    const L = t();
    const bar = document.createElement('div');
    bar.className = 'custom-tools';
    const test = document.createElement('button');
    test.type = 'button';
    test.className = 'ghost small';
    test.textContent = L.test;
    test.title = L.testTip;
    const out = document.createElement('span');
    out.className = 'c-msg';
    test.addEventListener('click', async () => {
      test.disabled = true;
      test.textContent = L.testing;
      out.textContent = '';
      try {
        const r = await post('/api/custom-models/test', { id });
        out.textContent = r.ok ? L.testOk : say(r.error, r.detail);
        out.style.color = r.ok ? 'var(--accent)' : 'var(--accent-2)';
      } catch (err) {
        out.textContent = say('offline');
      } finally {
        test.disabled = false;
        test.textContent = L.test;
      }
    });
    const del = document.createElement('button');
    del.type = 'button';
    del.className = 'ghost small';
    del.textContent = L.remove;
    del.addEventListener('click', async () => {
      if (!window.confirm(L.removeAsk)) return;
      await post('/api/custom-models/remove', { id });
      await refreshMine();
      if (window.KaraApp) await window.KaraApp.reloadModels();
    });
    bar.append(test, del, out);
    host.appendChild(bar);
  }
  // Test and Remove: shown under the list for the tile that has the pointer or the focus.
  document.addEventListener('mouseover', (e) => {
    const tile = e.target.closest && e.target.closest('.model-tile');
    const host = document.getElementById('modelList');
    if (!tile || !host || !tile.dataset.custom) return;
    const bar = host.querySelector('.custom-tools');
    if (bar && bar.dataset.id === tile.dataset.model) return;
    if (bar) bar.remove();
    toolsFor(tile.dataset.model, host);
    host.querySelector('.custom-tools').dataset.id = tile.dataset.model;
  });

  refreshMine().then(() => {
    const list = document.getElementById('modelList');
    if (list) new MutationObserver(decorate).observe(list, { childList: true, subtree: true });
    decorate();
  });
})();
