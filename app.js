'use strict';
/* Everything is stored in this browser's IndexedDB. Nothing is sent anywhere. */

const APP = 36; // the same number as VERSION in sw.js, shown in Settings
const $ = (s, el = document) => el.querySelector(s);
const esc = v => String(v ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const uid = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 9);
const isoDay = d => new Date(d - d.getTimezoneOffset() * 6e4).toISOString().slice(0, 10);
const today = () => isoDay(new Date());
const niceDate = s => s ? new Date(s + 'T12:00').toLocaleDateString(undefined, { month: 'short', day: 'numeric', year: 'numeric' }) : '';
const plural = (n, one, many = one + 's') => `${n} ${n === 1 ? one : many}`;
const view = $('#view'), dlg = $('#dlg'), sheet = $('#sheet');

/* ---------- storage ---------- */
const STORES = ['items', 'wishes', 'looks', 'photos'];
let db;
const data = { items: [], wishes: [], looks: [] };

function openDB() {
  return new Promise((ok, no) => {
    const r = indexedDB.open('glam-stash', 2);
    r.onupgradeneeded = () => STORES.forEach(s => { if (!r.result.objectStoreNames.contains(s)) r.result.createObjectStore(s, { keyPath: 'id' }); });
    r.onsuccess = () => { r.result.onversionchange = () => r.result.close(); ok(r.result); };
    r.onerror = () => no(r.error);
  });
}
const ask = req => new Promise((ok, no) => { req.onsuccess = () => ok(req.result); req.onerror = () => no(req.error); });
// Runs all writes in one transaction, so a failure never leaves half a change behind.
function write(fn) {
  return new Promise((ok, no) => {
    const t = db.transaction(STORES, 'readwrite');
    t.oncomplete = () => ok();
    t.onerror = t.onabort = () => no(t.error);
    try { fn(name => t.objectStore(name)); } catch (e) { no(e); t.abort(); }
  });
}
const readAll = s => ask(db.transaction(s).objectStore(s).getAll());
async function reload() { for (const s of Object.keys(data)) data[s] = await readAll(s); }
async function commit(fn) {
  try { await write(fn); await reload(); return true; }
  catch (e) {
    console.error(e);
    await reload();
    toast(e && e.name === 'QuotaExceededError' ? 'Your phone is out of storage. That was not saved.' : 'That was not saved. Please try again.');
    return false;
  }
}
const getPhoto = async id => (await ask(db.transaction('photos').objectStore('photos').get(id)))?.data;
const item = id => data.items.find(i => i.id === id);
const look = id => data.looks.find(l => l.id === id);
const wish = id => data.wishes.find(w => w.id === id);

/* ---------- what we know about an item ---------- */
const isPalette = i => i.kind === PALETTE;
const shadesOf = i => isPalette(i) ? i.shades || [] : [];
const titleOf = i => i.shade || i.product || i.brand;
const catsOf = i => [i.cat, ...(isPalette(i) ? i.also || [] : [])];
const isLow = i => !!i.low || num(i.qty) <= 0;
const unit = (i, n = i.qty) => CATALOG[i.cat].unit[num(n) === 1 ? 0 : 1];
const finishOf = i => i.finish || i.topFinish;
const subOf = i => join(i.brand !== titleOf(i) && i.brand, i.shade && i.product, isPalette(i) ? `Palette, ${plural(shadesOf(i).length, 'shade')}` : i.effect || (i.kind !== 'Single' && i.kind), finishOf(i), i.base && 'Over ' + i.base.toLowerCase());
// Days it was worn, kept so the app can bring back what has been sitting unused.
const REST = 30;
const daysAgo = day => Math.round((new Date(today() + 'T12:00') - new Date(day + 'T12:00')) / 864e5);
const lastWorn = x => (x.worn || []).at(-1) || '';
const lastUsed = x => lastWorn(x) || isoDay(new Date(x.added || Date.now()));
const resting = x => daysAgo(lastUsed(x)) >= REST;
const unused = i => isPalette(i) && MAKEUP.includes(i.cat) && num(i.qty) > 0 && resting(i);
const wornText = x => { const d = lastWorn(x), n = d && daysAgo(d); return !d ? 'Not worn yet' : n < 1 ? 'Worn today' : n === 1 ? 'Worn yesterday' : `Last worn ${n} days ago`; };
const wearToday = (x, on) => ({ ...x, worn: [...(x.worn || []).filter(d => d !== today()), ...(on ? [today()] : [])].sort() });
const wornNow = x => lastWorn(x) === today();
const wearButton = (x, act) => `<button class="btn quiet wide" data-act="${act}" data-id="${esc(x.id)}" aria-pressed="${wornNow(x)}">${wornNow(x) ? '✓ Worn today (tap to undo)' : 'I wore this today'}</button>`;
const tags = i => isLow(i) ? '<span class="tag">Running low</span>' : '';
// Every color in an item, for the color filter and color sort.
const colorsOf = i => isPalette(i) ? shadesOf(i) : [{ name: titleOf(i), hex: i.hex, hex2: i.hex2, finish: finishOf(i), shift: i.shift }];
function paint(i) {
  if (!isPalette(i)) return !i.hex ? '' : i.hex2 ? `linear-gradient(135deg,${i.hex} 25%,${i.hex2} 75%)` : i.hex;
  const all = shadesOf(i).map(s => s.hex).filter(Boolean);
  return stripes(all.filter((_, n) => n % Math.ceil(all.length / 6) === 0));
}
const stripes = c => c.length < 2 ? c[0] || '' : `linear-gradient(90deg,${c.map((h, n) => `${h} ${n * 100 / c.length}% ${(n + 1) * 100 / c.length}%`).join(',')})`;

/* ---------- shared bits ---------- */
const fresh = { cat: '', all: false, f0: '', f1: '', family: '', show: '', q: '' };
let ui = { tab: 'stash', sort: 'name', ...fresh };
let updated = false; // a newer version is ready and waiting for a restart
let goBack = null, dirty = false, formPhoto, formCtx, toastTimer, readyBackup;

function toast(msg) {
  $('.toast')?.remove();
  const t = document.createElement('div');
  t.className = 'toast'; t.setAttribute('role', 'status'); t.textContent = msg;
  (dlg.open ? dlg : document.body).append(t);
  clearTimeout(toastTimer); toastTimer = setTimeout(() => t.remove(), 3200);
}
const icon = k => `<svg viewBox="0 0 24 24" aria-hidden="true">${CATALOG[k].icon}</svg>`;
function swatch(i) {
  const c = paint(i);
  return i.thumb ? `<span class="sw"><img src="${esc(i.thumb)}" alt="">${c ? `<i style="--c:${esc(c)}"></i>` : ''}</span>`
    : c ? `<span class="sw" style="--c:${esc(c)}"></span>` : `<span class="sw blank">${icon(i.cat)}</span>`;
}
const itemMain = (i, extra = '') => `${swatch(i)}<span class="main"><span class="name">${esc(titleOf(i))}</span><span class="sub">${esc(subOf(i))}</span>${extra}${tags(i)}</span>`;
const options = (list, sel, blank) => (blank !== undefined ? `<option value="">${esc(blank)}</option>` : '') +
  [...new Set(sel ? [...list, sel] : list)].map(o => `<option${o === sel ? ' selected' : ''}>${esc(o)}</option>`).join('');
const words = q => q.toLowerCase().split(/\s+/).filter(Boolean);
function haystack(i) {
  const fams = colorsOf(i).map(s => FAMILIES[familyOf(s.hex)]);
  return [...catsOf(i).map(c => CATALOG[c].label), i.brand, i.product, i.shade, i.location, i.notes, ...fams,
    ...CATALOG[i.cat].fields.map(f => i[f.k]), ...shadesOf(i).flatMap(s => [s.name, s.finish, s.shift])].join(' ').toLowerCase();
}
const byName = (a, b) => titleOf(a).localeCompare(titleOf(b), undefined, { numeric: true });

function openSheet(html, back) {
  closePicks(); sheet.innerHTML = html; dropEmptyLists(); goBack = back || null; dirty = false;
  if (!dlg.open) dlg.showModal();
  dlg.scrollTop = 0;
}
const closeSheet = () => { dlg.close(); sheet.innerHTML = ''; render(); };
const bar = (title, right = '<span></span>', left = 'Close') => `<div class="bar"><button data-act="back">${left}</button><b>${esc(title)}</b>${right}</div>`;
function leave() {
  if (dirty && !confirm('Leave without saving your changes?')) return;
  dirty = false;
  if (goBack) goBack(); else closeSheet();
}
// A small one-question sheet. The browser's own question box does not work everywhere.
let answer;
function askFor(title, label, input, save) {
  answer = save;
  openSheet(`${bar(title, '<button form="askForm" type="submit">Save</button>', 'Cancel')}<form id="askForm" data-form="ask" novalidate><label class="f"><span>${esc(label)}</span>${input}</label><button class="btn wide" type="submit">Save</button></form>`);
  $('#askForm').elements.value.select();
}
dlg.addEventListener('cancel', e => { e.preventDefault(); leave(); });

/* ---------- tabs ---------- */
function render() {
  document.querySelectorAll('.tabs button').forEach(b => b.dataset.tab === ui.tab ? b.setAttribute('aria-current', 'page') : b.removeAttribute('aria-current'));
  meta.set('tab', ui.tab === 'looks' ? 'looks' : '');
  ({ stash: vStash, looks: vLooks, wishlist: vWishlist, settings: vSettings })[ui.tab]();
}
const tiles = act => Object.entries(CATALOG).map(([k, c]) => `<button data-act="${act}" data-cat="${k}" style="--c:${c.tile || c.color};--i:${c.ink}">${icon(k)}<b>${c.label}</b>${act === 'cat' ? `<span>${data.items.filter(i => catsOf(i).includes(k)).length}</span>` : ''}</button>`).join('');
const facetOf = n => { const c = CATALOG[ui.cat]; return c && c.fields.find(f => f.k === c.facets[n]); };
// A palette counts under every finish it contains.
const facetVals = (i, k) => k === 'finish' && isPalette(i) ? shadesOf(i).map(s => s.finish) : [i[k]];
const pool = () => ui.cat ? data.items.filter(i => catsOf(i).includes(ui.cat)) : data.items;
// Shades that belong to the category being viewed.
const shadesHere = i => isPalette(i) ? shadesOf(i).filter(s => !ui.cat || (s.use || i.cat) === ui.cat) : colorsOf(i);

function vStash() {
  const home = !ui.cat && !ui.all, items = pool(), left = READY.some(p => !ownsPalette(p)) || SINGLES.some(s => !ownsSingle(s));
  const pick = (id, list, val, blank) => `<select id="${id}" class="${val ? 'on' : ''}" aria-label="${esc(blank)}">${options(list, val, blank + ': all')}</select>`;
  const facets = [0, 1].map(n => {
    const f = facetOf(n), vals = f ? [...new Set(items.flatMap(i => facetVals(i, f.k)).filter(Boolean))].sort() : [];
    if (!vals.includes(ui['f' + n])) ui['f' + n] = '';
    return vals.length ? pick('f' + n, vals, ui['f' + n], f.short || f.label) : '';
  });
  const fams = FAMILIES.filter((_, n) => items.some(i => shadesHere(i).some(s => familyOf(s.hex) === n)));
  if (!fams.includes(ui.family)) ui.family = '';
  view.innerHTML = `${home ? '' : '<button class="up" data-act="home">‹ All categories</button>'}
    <div class="head">${home ? '<img class="logo" src="logo.svg" alt="">' : ''}<h1>${home ? 'My Vanity' : ui.cat ? CATALOG[ui.cat].label : 'Everything'}</h1><button class="btn" data-act="add">Add</button></div>
    ${home ? installNote() + restNote() + backupNote() : ''}
    ${items.length ? `<input type="search" id="q" placeholder="Search ${ui.cat ? esc(CATALOG[ui.cat].label.toLowerCase()) : 'shades, brands, finishes'}" aria-label="Search" value="${esc(ui.q)}" autocomplete="off">` : ''}
    ${home ? `<div class="tiles">${left ? `<button class="btn${data.items.length ? ' quiet' : ''}" data-act="many">Tick off what I own</button>` : ''}${tiles('cat')}${data.items.length ? '<button class="btn quiet" data-act="all">See everything in one list</button>' : ''}</div>`
    : items.length ? `<div class="filters">${facets.join('')}${fams.length ? pick('family', fams, ui.family, 'Color') : ''}
      <select id="show" class="${ui.show ? 'on' : ''}" aria-label="Show">${[['', 'Show: all'], ['low', 'Running low'], ['rest', 'Not used lately']].map(([v, l]) => `<option value="${v}"${ui.show === v ? ' selected' : ''}>${l}</option>`).join('')}</select>
      <select id="sort" aria-label="Sort">${[['name', 'Sort: name'], ['brand', 'Sort: brand'], ['new', 'Sort: newest'], ['color', 'Sort: color']].map(([v, l]) => `<option value="${v}"${ui.sort === v ? ' selected' : ''}>${l}</option>`).join('')}</select></div>` : ''}
    <div id="results"></div>`;
  results();
}
function results() {
  const q = words(ui.q), grid = $('.tiles'), out = $('#results');
  // The first screen shows the tiles; a search swaps them for matching items.
  if (grid) { grid.hidden = !!q.length; if (!q.length) { out.innerHTML = ''; return; } }
  const list = pool().filter(i => [0, 1].every(n => !ui['f' + n] || facetVals(i, facetOf(n).k).includes(ui['f' + n]))
    && (!ui.family || shadesHere(i).some(s => FAMILIES[familyOf(s.hex)] === ui.family))
    && (!ui.show || (ui.show === 'low' ? isLow(i) : unused(i)))
    && q.every(w => haystack(i).includes(w)));
  if (!list.length) {
    out.innerHTML = q.length || pool().length ? '<div class="empty"><strong>Nothing matches</strong>Try a different search or filter.</div>'
      : `<div class="empty"><strong>Nothing here yet</strong>Tap Add to put in your first ${ui.cat ? CATALOG[ui.cat].one : 'item'}.</div>${hasReady(ui.cat) ? `<button class="btn wide" data-act="many" data-cat="${ui.cat}">Tick off what I own</button>` : ''}`;
    return;
  }
  if (ui.sort === 'color' && !grid) { out.innerHTML = byColor(list, q); return; }
  list.sort(ui.show === 'rest' ? (a, b) => lastUsed(a).localeCompare(lastUsed(b)) || byName(a, b) : ui.sort === 'new' ? (a, b) => b.added - a.added : ui.sort === 'brand' ? (a, b) => (a.brand || '\uffff').localeCompare(b.brand || '\uffff') || byName(a, b) : byName);
  out.innerHTML = `<ul class="list">${list.map(i => {
    const hits = q.length ? shadesOf(i).filter(s => q.some(w => s.name.toLowerCase().includes(w))).slice(0, 3) : [];
    return `<li><button class="row" data-act="open" data-id="${esc(i.id)}">${itemMain(i, hits.length ? `<span class="sub">Has ${esc(hits.map(s => s.name).join(', '))}</span>` : ui.show === 'rest' ? `<span class="sub">${wornText(i)}</span>` : '')}
      <span class="count">${esc(tidy(num(i.qty)))}<small>${unit(i)}</small></span></button></li>`;
  }).join('')}</ul>`;
}
// Sorting by color splits palettes into their shades, so every pink in the stash sits together.
function byColor(list, q) {
  const finish = [0, 1].find(n => facetOf(n)?.k === 'finish'), want = finish === undefined ? '' : ui['f' + finish];
  const rows = list.flatMap(i => {
    let ss = shadesHere(i);
    if (isPalette(i)) {
      if (want) ss = ss.filter(s => s.finish === want);
      const hit = q.length ? ss.filter(s => q.some(w => s.name.toLowerCase().includes(w))) : [];
      if (hit.length) ss = hit;
      if (!ss.length && !ui.family && !want) ss = [{ name: titleOf(i), hex: '' }];
    }
    return ss.map(s => ({ i, s, fam: familyOf(s.hex) }));
  }).filter(r => !ui.family || FAMILIES[r.fam] === ui.family);
  const groups = [...FAMILIES, 'No color picked'].map((name, n) => [name, rows.filter(r => r.fam === (n < FAMILIES.length ? n : -1))]).filter(g => g[1].length);
  return groups.map(([name, rs]) => `<h2>${name}</h2><ul class="list">${rs.sort((a, b) => a.s.hex && b.s.hex ? lightness(b.s.hex) - lightness(a.s.hex) : 0).map(({ i, s }) => !isPalette(i) ? `<li><button class="row" data-act="open" data-id="${esc(i.id)}">${itemMain(i)}</button></li>`
    : `<li><button class="row" data-act="open" data-id="${esc(i.id)}"><span class="sw${s.hex ? '' : ' blank'}" style="--c:${esc(s.hex)}">${s.hex ? '' : icon(i.cat)}</span><span class="main"><span class="name">${esc(s.name || 'Unnamed shade')}</span><span class="sub">${esc(join(`In ${titleOf(i)}`, i.brand !== titleOf(i) && i.brand, s.finish, s.shift))}</span></span></button></li>`).join('')}</ul>`).join('');
}

/* ---------- looks ----------
   Picks eyeshadows you own that go together. Each spot on the eye wants a certain lightness and finish,
   and the mood decides which hues may sit next to each other. */
const SPOTS = {
  'Inner corner': { l: .84, glow: true }, 'Lid': { l: .58, glow: true }, 'Crease': { l: .55, glow: false },
  'Light crease': { l: .68, glow: false }, 'Middle crease': { l: .52, glow: false }, 'Deep crease': { l: .37, glow: false },
  'Outer corner': { l: .24, glow: false }, 'Pop of color': { l: .5, vivid: true }
};
const CREASES = { 1: ['Crease'], 2: ['Light crease', 'Deep crease'], 3: ['Light crease', 'Middle crease', 'Deep crease'] };
// Only four spots are not crease, so bigger looks need more crease shades.
const creases = () => Math.max(mix.n - 4, Math.min(mix.creases, mix.n - 1));
function spotsNow() {
  const c = creases(), rest = ['Lid', 'Outer corner', 'Inner corner', 'Pop of color'].slice(0, mix.n - c);
  return ['Inner corner', 'Lid', ...CREASES[c], 'Outer corner', 'Pop of color'].filter(s => s.includes('rease') || rest.includes(s));
}
const MOODS = ['Surprise me', 'Everyday neutrals', 'One color', 'Soft blend', 'Bold contrast'];
const meta = { get: k => { try { return localStorage.getItem('glam-' + k); } catch { return null; } }, set: (k, v) => { try { localStorage.setItem('glam-' + k, v); } catch { /* optional */ } } };
const mix = { n: 4, creases: 1, mood: MOODS[0], from: meta.get('from') || '', from2: meta.get('from2') || '', shades: [], locked: [], face: {}, keep: {} };
// Which one or two palettes to make looks from. Remembered, so a trip only needs setting once.
function mixFrom(from, from2) {
  Object.assign(mix, { from, from2: from && from2 !== from ? from2 : '', shades: [], locked: [] });
  meta.set('from', mix.from);
  meta.set('from2', mix.from2);
}
function shadowPool() {
  return data.items.filter(i => !mix.from || i.id === mix.from || i.id === mix.from2).flatMap(i => (isPalette(i) ? shadesOf(i).filter(s => (s.use || i.cat) === 'eyeshadow') : i.cat === 'eyeshadow' ? colorsOf(i) : [])
    .filter(s => s.hex).map(s => ({ key: `${i.id}|${s.name}|${s.hex}`, itemId: i.id, name: s.name || 'Unnamed shade', hex: s.hex, finish: s.finish || '', shift: s.shift || '', from: isPalette(i) ? titleOf(i) : i.brand || '' })));
}
function hsl(hex) {
  const [r, g, b] = [1, 3, 5].map(n => parseInt(hex.slice(n, n + 2), 16) / 255), mx = Math.max(r, g, b), c = mx - Math.min(r, g, b);
  return { h: c ? ((mx === r ? (g - b) / c + 6 : mx === g ? (b - r) / c + 2 : (r - g) / c + 4) % 6) * 60 : 0, c, l: lightness(hex), plain: c < .12 || familyOf(hex) >= 7 };
}
/* One blush and one highlighter to go with the eyes. Warm eyes lean coral and gold, cool eyes lean pink and icy.
   They come from the whole stash, since one or two eyeshadow palettes rarely hold them. */
const FACE = { eyeliner: 'Eyeliner', blush: 'Blush', highlighter: 'Highlighter' }, CHEEKS = ['blush', 'highlighter'];
const skipLiner = () => meta.get('skipLiner') === 'yes';
const warmth = ([, a, b]) => b / Math.max(Math.hypot(a, b), .03);
const facePool = cat => data.items.filter(i => num(i.qty) > 0 && catsOf(i).includes(cat)).flatMap(i => colorsOf(i).filter(s => s.hex && (s.use || i.cat) === cat)
  .map(s => ({ key: `${i.id}|${s.name}|${s.hex}`, itemId: i.id, name: s.name || 'Unnamed shade', hex: s.hex, hex2: s.hex2, finish: s.finish || '', shift: s.shift || '', from: isPalette(i) ? titleOf(i) : i.brand || '' })));
// Eyeliner should repeat a color in the look but still stand out from the lid. Color-shifting ones come up more often.
function pickLiner() {
  if (skipLiner()) { mix.face.eyeliner = undefined; return; }
  const eyes = mix.shades.filter(Boolean).map(s => oklab(s.hex)), lid = mix.shades[spotsNow().indexOf('Lid')], before = mix.face.eyeliner?.key;
  const lidL = lid ? oklab(lid.hex)[0] : .7, size = c => Math.hypot(c[1], c[2]);
  // Each color of a big palette counts for less, so it does not crowd out the single liners.
  const all = facePool('eyeliner'), share = id => Math.sqrt(all.filter(x => x.itemId === id).length);
  mix.face.eyeliner = draw(all.map(s => {
    const mine = [s.hex, s.hex2].filter(Boolean).map(oklab);
    const echo = Math.max(...mine.flatMap(m => eyes.map(e => (m[1] * e[1] + m[2] * e[2]) / Math.max(size(m) * size(e), .0016))));
    return { s, w: Math.exp(2.5 * echo) * (.3 + Math.abs(mine[0][0] - lidL)) * (shifty(s.finish) ? 1.8 : 1) * (s.key === before ? .15 : 1) / share(s.itemId) };
  }));
}
function pickFace(cat) {
  if (cat === 'eyeliner') return pickLiner();
  const eyes = mix.shades.filter(Boolean).map(s => oklab(s.hex)), before = mix.face[cat]?.key;
  const [a, b] = [1, 2].map(n => eyes.reduce((t, c) => t + c[n], 0)), tone = warmth([0, a, b]);
  const goal = cat === 'blush' ? .35 + .4 * tone : .5 + .5 * tone;
  mix.face[cat] = draw(facePool(cat).map(s => ({ s, w: Math.exp(-(((warmth(oklab(s.hex)) - goal) / .25) ** 2)) * (s.key === before ? .15 : 1) + 1e-6 })));
}
function draw(list) { // a random pick where better scores come up more often
  let t = Math.random() * list.reduce((a, x) => a + x.w, 0);
  return (list.find(x => (t -= x.w) <= 0) || list[list.length - 1])?.s;
}
function shuffleLook() {
  const all = shadowPool(), spots = spotsNow(), before = mix.shades;
  const next = spots.map((_, n) => mix.locked[n] && before[n] || null);
  const used = new Set(next.filter(Boolean).map(s => s.key));
  const mood = mix.mood === MOODS[0] ? MOODS[1 + Math.floor(Math.random() * 4)] : mix.mood;
  // The main hue comes from a shade you kept, or from any colorful shade.
  const kept = next.filter(s => s && !hsl(s.hex).plain), bright = all.filter(s => !hsl(s.hex).plain);
  const lead = mood === MOODS[1] ? null : kept[0] || bright[Math.floor(Math.random() * bright.length)];
  const main = lead && hsl(lead.hex).h;
  spots.forEach((name, n) => {
    if (next[n]) return;
    const want = SPOTS[name];
    const list = all.filter(s => !used.has(s.key)).map(s => {
      const c = hsl(s.hex), d = main == null ? 0 : Math.min(Math.abs(c.h - main), 360 - Math.abs(c.h - main));
      let w = Math.exp(-(((c.l - want.l) / .2) ** 2));
      if (want.vivid) w = .05 + c.c;
      else if (s.finish) w *= (s.finish !== 'Matte' && s.finish !== 'Satin') === want.glow ? 1 : .4;
      if (main == null) w *= c.plain ? 1 : .03;
      else if (c.plain) w *= want.vivid ? .05 : .5;
      else w *= mood === 'One color' ? (d < 25 ? 1 : .03) : mood === 'Soft blend' ? (d < 60 ? 1 : .04) : d < 25 || d > 130 ? 1 : .04;
      if (before.some(b => b?.key === s.key)) w *= .25;
      return { s, w: w * w + 1e-9 };
    });
    next[n] = draw(list);
    if (next[n]) used.add(next[n].key);
  });
  // Crease shades run from lighter to deeper so they blend. A kept shade stays kept if it moves.
  const at = spots.flatMap((s, n) => s.includes('rease') ? [n] : []);
  const sorted = at.map(n => ({ s: next[n], lock: !!mix.locked[n] })).sort((a, b) => a.s && b.s ? lightness(b.s.hex) - lightness(a.s.hex) : 0);
  at.forEach((n, k) => { next[n] = sorted[k].s; mix.locked[n] = sorted[k].lock; });
  mix.shades = next;
  Object.keys(FACE).forEach(k => { if (!mix.keep[k]) pickFace(k); });
}
// Phones close the app while it is in the background, so the look on screen is kept and comes back as it was.
// Only keys are stored: the shades are looked up again, so an edited or deleted one is never shown.
function keepMix() {
  const face = Object.fromEntries(Object.keys(FACE).map(k => [k, mix.face[k]?.key]));
  meta.set('mix', JSON.stringify({ n: mix.n, creases: mix.creases, mood: mix.mood, locked: mix.locked, keep: mix.keep, shades: mix.shades.map(s => s?.key), face }));
}
function bringBackMix() {
  try {
    const m = JSON.parse(meta.get('mix'));
    if (!m || ![3, 4, 5, 6, 7].includes(m.n) || ![1, 2, 3].includes(m.creases) || !MOODS.includes(m.mood)) return;
    const all = shadowPool(), find = (list, key) => list.find(s => s.key === key);
    Object.assign(mix, { n: m.n, creases: m.creases, mood: m.mood, shades: m.shades.map(k => find(all, k) || null), locked: m.locked.map(Boolean), keep: { ...m.keep } });
    Object.keys(FACE).forEach(k => { mix.face[k] = find(facePool(k), m.face[k]); });
  } catch { /* start with a new look */ }
}
// Black or white, whichever is easier to read on that color.
function inkOn(hex) {
  const [r, g, b] = [1, 3, 5].map(n => parseInt(hex.slice(n, n + 2), 16) / 255).map(v => v <= .04045 ? v / 12.92 : ((v + .055) / 1.055) ** 2.4);
  return .2126 * r + .7152 * g + .0722 * b > .179 ? '#000' : '#fff';
}
const LOCK = on => `<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="5" y="11" width="14" height="10" rx="2.5"${on ? ' fill="currentColor"' : ''}/><path d="M8 11V7.5a4 4 0 0 1 ${on ? '8 0V11' : '7.6-1.8'}"/></svg>`;
const lookBar = (s, spot, lock = '') => `<li style="background:${esc(s.hex)};color:${inkOn(s.hex)}"><span><small>${esc(spot)}</small><b>${esc(s.name)}</b><small>${esc(join(s.from, s.finish, s.shift))}</small></span>${lock}</li>`;
function vLooks() {
  const all = shadowPool(), owned = data.items.filter(i => catsOf(i).includes('eyeshadow') && isPalette(i));
  const gone = id => id && !owned.some(i => i.id === id);
  if (gone(mix.from) || gone(mix.from2)) { mixFrom(gone(mix.from) ? gone(mix.from2) ? '' : mix.from2 : mix.from, gone(mix.from) || gone(mix.from2) ? '' : mix.from2); return vLooks(); }
  const have = new Set(all.map(s => s.key));
  mix.shades.forEach((s, n) => { if (s && !have.has(s.key)) { mix.shades[n] = null; mix.locked[n] = false; } }); // edited or deleted since
  if (all.length >= mix.n && (mix.shades.length !== mix.n || mix.shades.some(s => !s))) shuffleLook();
  const ready = all.length >= mix.n;
  // Swap out an eyeliner, blush or highlighter that was edited or deleted, and fill one in if it was just added.
  if (ready) Object.keys(FACE).forEach(k => { if (!facePool(k).some(s => s.key === mix.face[k]?.key)) { mix.keep[k] = false; pickFace(k); } });
  keepMix();
  const lockKey = (n, name, on) => `<button data-act="lock" data-n="${n}" aria-pressed="${!!on}" aria-label="Keep ${esc(name)}">${LOCK(on)}</button>`;
  const cheeks = CHEEKS.filter(k => mix.face[k]), missing = CHEEKS.filter(k => !mix.face[k]), liner = mix.face.eyeliner;
  view.innerHTML = `<div class="head"><h1>Looks</h1>${ready ? '<button class="btn quiet" data-act="saveLook">Save look</button>' : ''}</div>
    <div class="filters"><select id="mixMood" aria-label="Mood" style="flex-basis:100%">${options(MOODS, mix.mood)}</select>
      <select id="mixN" aria-label="How many shades">${[3, 4, 5, 6, 7].map(n => `<option value="${n}"${n === mix.n ? ' selected' : ''}>${n} shades</option>`).join('')}</select>
      <select id="mixCrease" aria-label="How many crease shades">${[1, 2, 3].filter(c => c >= mix.n - 4 && c < mix.n).map(c => `<option value="${c}"${c === creases() ? ' selected' : ''}>${plural(c, 'crease', 'creases')}</option>`).join('')}</select>
      ${owned.length ? `<select id="mixFrom" aria-label="Which eyeshadows to use" style="flex-basis:100%"><option value="">Use all my eyeshadows</option>${owned.sort(byName).map(i => `<option value="${esc(i.id)}"${i.id === mix.from ? ' selected' : ''}>Only ${esc(titleOf(i))}</option>`).join('')}</select>` : ''}
      ${mix.from && owned.length > 1 ? `<select id="mixFrom2" aria-label="Second palette" style="flex-basis:100%"><option value="">Add a second palette</option>${owned.filter(i => i.id !== mix.from).map(i => `<option value="${esc(i.id)}"${i.id === mix.from2 ? ' selected' : ''}>and ${esc(titleOf(i))}</option>`).join('')}</select>` : ''}</div>
    ${ready ? `<ul class="look">${mix.shades.map((s, n) => lookBar(s, spotsNow()[n], lockKey(n, s.name, mix.locked[n]))).join('')}</ul>
      <h2>Eyeliner</h2>${liner ? `<ul class="look">${lookBar(liner, 'If you want some', lockKey('eyeliner', liner.name, mix.keep.eyeliner))}</ul>` : skipLiner() ? '' : '<p class="soft">Add an eyeliner with a color to your stash to get a suggestion here.</p>'}
      ${liner || skipLiner() ? `<button class="btn quiet small" style="margin-top:8px" data-act="skipLiner">${skipLiner() ? 'Suggest an eyeliner' : 'Skip eyeliner'}</button>` : ''}
      <h2>For your cheeks</h2>${cheeks.length ? `<ul class="look cheeks">${cheeks.map(k => lookBar(mix.face[k], FACE[k], lockKey(k, mix.face[k].name, mix.keep[k]))).join('')}</ul>` : ''}
      ${missing.length ? `<p class="soft">Add a ${missing.join(' and a ')} with a color to your stash to get a suggestion here.</p>` : ''}
      <button class="btn wide" data-act="shuffle">Shuffle</button><p class="soft">Tap a lock to keep that shade while the others change.</p>`
      : `<div class="empty"><strong>Not enough colors yet</strong>${mix.from ? `${mix.from2 ? 'These palettes need' : 'This palette needs'} at least ${mix.n} shades with a color.` : `Add at least ${mix.n} eyeshadows with a color, or one palette with its shades, and this will put looks together for you.`}</div>`}
    ${data.looks.length ? `<h2>Saved looks</h2><ul class="list">${[...data.looks].sort((a, b) => b.added - a.added).map(l => `<li><button class="row" data-act="openLook" data-id="${esc(l.id)}">${l.thumb ? `<span class="sw" style="width:84px"><img src="${esc(l.thumb)}" alt=""></span>` : `<span class="sw" style="width:84px;--c:${esc(stripes(l.shades.filter(s => !isFace(s)).map(s => s.hex)))}"></span>`}<span class="main"><span class="name">${esc(l.name)}</span><span class="sub">${esc(l.shades.filter(s => !isFace(s)).map(s => s.name).join(', '))}</span><span class="sub">${wornText(l)}</span>${resting(l) ? '<span class="tag">Try it again</span>' : ''}</span></button></li>`).join('')}</ul>` : ''}`;
}
const isLiner = s => s.spot === FACE.eyeliner;
const isFace = s => Object.values(FACE).includes(s.spot);
async function showLook(l) {
  const eyes = l.shades.filter(s => !isFace(s)), liner = l.shades.filter(isLiner), cheeks = l.shades.filter(s => isFace(s) && !isLiner(s)), photo = l.thumb && (await getPhoto(l.id) || l.thumb);
  openSheet(`${bar('Saved look')}<h1>${esc(l.name)}</h1><p class="soft">${wornText(l)}</p>
    ${photo ? `<img class="hero mine" src="${esc(photo)}" alt="Your photo of ${esc(l.name)}">` : ''}
    <div class="photo"><label class="btn quiet">${photo ? 'Change photo' : 'Add a photo of how it turned out'}<input type="file" id="lookPhoto" data-id="${esc(l.id)}" accept="image/*"></label>${photo ? `<button class="btn danger" data-act="dropLookPhoto" data-id="${esc(l.id)}">Remove photo</button>` : ''}</div>
    <ul class="look">${eyes.map(s => lookBar(s, s.spot)).join('')}</ul>
    ${liner.length ? `<h2>Eyeliner</h2><ul class="look">${liner.map(s => lookBar(s, s.spot)).join('')}</ul>` : ''}
    ${cheeks.length ? `<h2>For your cheeks</h2><ul class="look cheeks">${cheeks.map(s => lookBar(s, s.spot)).join('')}</ul>` : ''}
    ${wearButton(l, 'wearLook')}
    <button class="btn danger wide" data-act="deleteLook" data-id="${esc(l.id)}">Delete this look</button>`);
}

/* ---------- wishlist ---------- */
const safeLink = u => /^https?:\/\//i.test(u || '') ? u : '';
// Accepts "sephora.com/..." or a full address. Returns null if it isn't a web address.
function cleanLink(text) {
  // Shop apps often share a sentence with the link inside it, so look for the link first.
  let u = (text.match(/https?:\/\/\S+/i) || [text])[0].trim();
  if (!u) return '';
  if (!/^[a-z][a-z0-9+.-]*:/i.test(u)) u = 'https://' + u;
  try { return safeLink(u) && !/\s/.test(u) && new URL(u).hostname.includes('.') ? u : null; } catch { return null; }
}
const siteName = u => { try { return new URL(u).hostname.replace(/^www\./, ''); } catch { return 'the web'; } };
function vWishlist() {
  const low = data.items.filter(isLow).sort(byName), list = [...data.wishes].sort((a, b) => b.added - a.added);
  view.innerHTML = `<div class="head"><h1>Wishlist</h1><button class="btn" data-act="newWish">Add</button></div>
    ${list.length ? `<ul class="list">${list.map(w => {
      const link = safeLink(w.link), id = `data-id="${esc(w.id)}"`;
      const near = overlap(w), like = near.filter(n => n.mine).length;
      return `<li class="wish"><button class="row" data-act="editWish" ${id}>${w.thumb ? `<span class="sw"><img src="${esc(w.thumb)}" alt=""></span>` : ''}<span class="main"><span class="name">${esc(w.name)}</span><span class="sub">${esc(join(w.cat && CATALOG[w.cat].label, w.price, w.notes))}</span></span><span class="soft">Edit</span></button>
        <div class="linkkeys">${link ? `<a class="btn small" href="${esc(link)}" target="_blank" rel="noopener noreferrer">Open on ${esc(siteName(link))}</a>` : ''}<button class="btn quiet small" data-act="overlap" ${id}>${near.length ? `${like} of ${near.length} like yours` : 'Compare with my stash'}</button><button class="btn quiet small" data-act="gotWish" ${id}>I got it</button></div></li>`;
    }).join('')}</ul>` : '<div class="empty"><strong>Your wishlist is empty</strong>Save things you want to buy or try, with a link to the product page.</div>'}
    <h2>Running low</h2>
    ${low.length ? `<ul class="list">${low.map(i => `<li class="row"><button class="row" style="padding:0" data-act="open" data-id="${esc(i.id)}">${itemMain(i)}</button><button class="btn quiet small" data-act="restock" data-id="${esc(i.id)}">Restock</button></li>`).join('')}</ul>`
      : '<p class="soft">Things in your stash that you mark as running low, or that reach zero, show up here.</p>'}`;
}
function wishForm(w) {
  const isNew = !w.id;
  formPhoto = undefined; formCtx = { id: w.id, cat: w.cat };
  openSheet(`${bar(isNew ? 'Add to wishlist' : 'Edit wish', '<button form="wishForm" type="submit">Save</button>', 'Cancel')}
    <form id="wishForm" data-form="wish" novalidate>
      <label class="f"><span>What is it?</span><input name="name" value="${esc(w.name)}" maxlength="200" data-list="dl-ready" autocomplete="off"></label>${suggest('dl-ready', READY.map(p => `${p.brand} ${p.product}`))}
      <label class="f"><span>Link to the product page</span><input name="link" inputmode="url" value="${esc(w.link)}" maxlength="4000" placeholder="Paste a link" autocapitalize="off" autocorrect="off" spellcheck="false" autocomplete="off"></label>
      <div class="pair"><label class="f"><span>Category</span><select name="cat"><option value="">Not set</option>${Object.entries(CATALOG).map(([k, c]) => `<option value="${k}"${w.cat === k ? ' selected' : ''}>${c.label}</option>`).join('')}</select></label>
      <label class="f"><span>Price</span><input name="price" value="${esc(w.price)}" maxlength="50" autocomplete="off"></label></div>
      ${photoField(w)}
      <div class="f"><span>Its colors<b id="shadeCount"></b></span>
        <p class="soft">Add these to see what you already have that looks like it. Fast way: add a photo or screenshot of it, tap Pick colors from the photo, then tap each shade.</p>
        <div id="shades" class="solo">${(w.shades || []).map(s => shadeRow(s, w.cat)).join('')}</div>
        <button type="button" class="btn quiet wide" data-act="addShade">Add a color</button></div>
      <label class="f"><span>Notes</span><textarea name="notes" maxlength="4000">${esc(w.notes)}</textarea></label>
      <button class="btn wide" type="submit">Save</button>
      ${isNew ? '' : `<button class="btn danger wide" type="button" data-act="deleteWish" data-id="${esc(w.id)}">Remove from wishlist</button>`}
    </form>`);
  countShades();
}
async function saveWish(form) {
  const el = form.elements, name = el.name.value.trim(), link = cleanLink(el.link.value);
  if (!name) { toast('Say what it is first.'); el.name.focus(); return; }
  if (link === null) { toast('That link does not look like a web address.'); el.link.focus(); return; }
  const old = formCtx.id ? wish(formCtx.id) : { id: uid(), added: Date.now() };
  const next = { id: old.id, added: old.added, name, link, cat: el.cat.value, price: el.price.value.trim(), notes: el.notes.value.trim(), thumb: formPhoto === undefined ? old.thumb : formPhoto?.thumb,
    shades: readShades(form).filter(s => s.name || s.hex).map(({ use, ...s }) => s) };
  if (await commit(s => { s('wishes').put(next); savePhoto(s, next.id); })) { dirty = false; closeSheet(); toast(`${name} saved`); }
}
/* What you already own that looks like a wish. Colors are compared the way the eye sees them (OKLab distance),
   and a matte never counts as a match for a shimmer or a color shifter. */
const plainText = t => (t || '').toLowerCase().replace(/[^a-z0-9]+/g, ' ').trim();
// The longest name wins, so "Spooktacular Face Palette" is not taken for "Spooktacular".
const readyFor = w => READY.filter(p => {
  const n = plainText(w.name), product = plainText(p.product);
  return (!w.cat || readyCats(p).includes(w.cat)) && (n === product || (n.includes(product) && n.includes(plainText(p.brand))));
}).sort((a, b) => b.product.length - a.product.length)[0];
const readyShades = p => p.shades.map(([name, hex, finish = '', shift = '', use = p.cat || 'eyeshadow']) => ({ name, hex, finish, shift, use }));
function wishShades(w) {
  const own = (w.shades || []).filter(s => s.hex), p = !own.length && readyFor(w);
  return p ? readyShades(p) : own;
}
const FLAT = ['Matte', 'Satin', 'Cream', 'Jelly', 'Glossy', 'Sheer', 'Dewy', 'Neon', 'Glow in the dark'];
const shineOf = f => !f ? '' : shifty(f) || f === 'Color changing' ? 'shift' : FLAT.includes(f) ? 'flat' : 'shine';
function oklab(hex) {
  const [r, g, b] = [1, 3, 5].map(n => { const v = parseInt(hex.slice(n, n + 2), 16) / 255; return v <= .04045 ? v / 12.92 : ((v + .055) / 1.055) ** 2.4; });
  const l = Math.cbrt(.4122214708 * r + .5363325363 * g + .0514459929 * b), m = Math.cbrt(.2119034982 * r + .6806995451 * g + .1073969566 * b), s = Math.cbrt(.0883024619 * r + .2817188376 * g + .6299787005 * b);
  return [.2104542553 * l + .793617785 * m - .0040720468 * s, 1.9779984951 * l - 2.428592205 * m + .4505937099 * s, .0259040371 * l + .7827717662 * m - .808675766 * s];
}
const CLOSE = .05, SAME = .022;
function overlap(w) {
  const want = wishShades(w);
  if (!want.length) return [];
  const mine = data.items.filter(i => num(i.qty) > 0).flatMap(i => colorsOf(i).filter(s => s.hex).map(s => ({ i, s, cat: s.use || i.cat, lab: oklab(s.hex) })));
  return want.map(s => {
    const lab = oklab(s.hex), shine = shineOf(s.finish), cat = s.use || w.cat;
    const hits = mine.filter(m => (!cat || m.cat === cat) && (!shine || !shineOf(m.s.finish) || shineOf(m.s.finish) === shine))
      .map(m => ({ ...m, far: Math.hypot(...lab.map((v, n) => (v - m.lab[n]) * (n ? 1 : .8))) })).filter(m => m.far <= CLOSE).sort((a, b) => a.far - b.far);
    return { s, mine: hits[0], more: hits.length - 1 };
  });
}
function showOverlap(id) {
  const w = wish(id);
  if (!w) return closeSheet();
  const all = overlap(w), like = all.filter(n => n.mine), fresh = all.filter(n => !n.mine), p = readyFor(w);
  const have = p && ownsPalette(p);
  const pair = (a, b) => `<span class="sw" style="width:84px;--c:${esc(stripes([a, b]))}"></span>`;
  openSheet(`${bar('In your stash')}<h1>${esc(w.name)}</h1>
    ${!all.length ? `<div class="empty"><strong>Add its colors first</strong>Add a photo or screenshot of it, then tap its shades to pick up the colors.</div><button class="btn wide" data-act="editWish" data-id="${esc(id)}">Add colors</button>`
    : `${have ? '<p><b>You already have this palette.</b></p>' : ''}<p>${like.length ? `${like.length} of ${plural(all.length, all.length === 1 ? 'color' : 'shade')} ${like.length === 1 ? 'is' : 'are'} close to what you have.` : 'Nothing in your stash is close to it.'}</p>
      ${like.length ? `<h2>You have something close</h2><p class="soft">Left is the wish, right is yours. Tap one to open it.</p><ul class="list">${like.map(({ s, mine: m, more }) => `<li><button class="row" data-act="openNear" data-id="${esc(m.i.id)}" data-wish="${esc(id)}">${pair(s.hex, m.s.hex)}<span class="main"><span class="name">${esc(s.name || 'This color')}</span>
        <span class="sub">${m.far <= SAME ? 'Almost the same as' : 'Close to'} ${esc(m.s.name || 'an unnamed shade')}${isPalette(m.i) ? ` in ${esc(titleOf(m.i))}` : ''}</span>${m.s.finish || m.s.shift ? `<span class="sub">${esc(join(m.s.finish, m.s.shift))}</span>` : ''}${more ? `<span class="sub">${plural(more, 'more shade')} like it</span>` : ''}</span></button></li>`).join('')}</ul>` : ''}
      ${fresh.length ? `<h2>New to you</h2><ul class="pans">${fresh.map(({ s }) => `<li><i style="--c:${esc(s.hex)}"></i>${esc(s.name)}<small>${esc(s.finish)}</small>${s.shift ? `<small>${esc(s.shift)}</small>` : ''}</li>`).join('')}</ul>` : ''}
      <p class="soft">This goes by color and finish, and photos are never exact, so use it as a guide.</p>`}`);
}
// Turns a wish into an item. The wish is only removed once the item is saved.
async function gotWish(w, cat) {
  const back = w.cat ? null : () => pickCategory(w.id);
  const photo = w.thumb && await getPhoto(w.id);
  const known = readyFor(w), p = known && (known.cat || 'eyeshadow') === cat && known, ss = wishShades(w);
  const colors = MAKEUP.includes(cat) && ss.length > 1 ? { kind: PALETTE, also: p && p.also || [], shades: ss.map(s => ({ ...s, use: p ? s.use : cat })) } : ss.length ? { shade: ss[0].name, hex: ss[0].hex, finish: ss[0].finish } : {};
  itemForm(cat, { product: p ? p.product : w.name, brand: p ? p.brand : '', notes: w.notes, wishId: w.id, thumb: photo ? w.thumb : undefined, ...colors }, back);
  if (photo) formPhoto = { full: photo, thumb: w.thumb };
}

/* ---------- settings ---------- */
const contents = b => `${plural(b.items.length, 'item')}, ${plural(b.looks.length, 'look')} and ${plural(b.wishes.length, 'wish', 'wishes')}`;
function vSettings() {
  const mode = applyTheme(), last = meta.get('lastBackup');
  view.innerHTML = `<div class="head"><h1>Settings</h1></div>
    <h2 style="margin-top:0">Appearance</h2>
    <div class="modes">${[['auto', 'Automatic'], ['light', 'Light'], ['dark', 'Dark']].map(([v, l]) => `<button data-act="theme" data-theme-choice="${v}" aria-pressed="${mode === v}">${l}</button>`).join('')}</div>
    <p class="soft">Automatic follows your phone's setting.</p>
    <h2>Backup</h2>
    <div class="note"><p><b>${last ? 'Last backup: ' + esc(niceDate(last)) : 'You have not made a backup yet'}</b></p>
    <p class="soft">Your ${contents(data)} are stored only on this device. If you delete the app or lose the phone, a backup file is the only way to get them back.</p></div>
    <button class="btn wide" data-act="backup">Save a backup file</button>
    <p class="soft">On iPhone, choose Save to Files, then pick iCloud Drive.</p>
    <h2>Restore</h2>
    <p class="soft">Open a backup file to bring everything back. It replaces what is in the app now.</p>
    <div class="photo"><label class="btn quiet">Choose a backup file<input type="file" id="restore" accept=".json,application/json"></label></div>
    <h2>App version</h2>
    <p>You have version ${APP}.</p>
    <button class="btn quiet wide" data-act="update">Check for an update</button>`;
}
// A nudge when it has been a month since the last backup, or a week of use without one.
function backupNote() {
  const all = [...data.items, ...data.wishes, ...data.looks];
  if (all.length < 5 || Date.now() < num(meta.get('backupSnooze'))) return '';
  const last = meta.get('lastBackup'), first = Math.min(...all.map(x => x.added || Date.now()));
  const days = (Date.now() - (last ? new Date(last + 'T12:00').getTime() : first)) / 864e5;
  if (days < (last ? 30 : 7)) return '';
  return `<div class="note warn"><b>${last ? 'Time for a new backup' : 'Make your first backup'}</b><p>${last ? `Your last one was ${esc(niceDate(last))}. ` : ''}Your stash is only on this device until you save a copy.</p>
    <div class="linkkeys"><button class="btn small" data-act="tab" data-tab="settings" style="background:var(--deep);color:#fff">Back up</button><button class="btn quiet small" data-act="snooze">Remind me later</button></div></div>`;
}
// Brings back the palette that has waited longest.
function restNote() {
  const list = data.items.filter(unused).sort((a, b) => lastUsed(a).localeCompare(lastUsed(b)) || byName(a, b));
  return list.length ? `<button class="note" data-act="resting">Not used lately: ${esc(titleOf(list[0]))}${list.length > 1 ? ` and ${list.length - 1} more` : ''} ›</button>` : '';
}
function installNote() {
  const standalone = navigator.standalone || matchMedia('(display-mode: standalone)').matches;
  if (standalone || !/iPhone|iPad|iPod/.test(navigator.userAgent)) return '';
  return `<div class="note warn"><b>Add this to your Home Screen first</b><p>In Safari, tap Share, then Add to Home Screen, and open it from the new icon. Things you add here in Safari will not appear in the Home Screen app.</p></div>`;
}

/* ---------- item: detail and form ---------- */
async function showItem(id) {
  const i = item(id);
  if (!i) return leave();
  const c = CATALOG[i.cat], shades = shadesOf(i), bg = paint(i), makeup = MAKEUP.includes(i.cat);
  const facts = [
    ['Brand', i.brand !== titleOf(i) && i.brand], [c.productLabel || 'Product', i.shade && i.product],
    ...c.fields.filter(f => f.type !== 'color').map(f => [f.label, i[f.k]]),
    ['Also under', isPalette(i) && (i.also || []).map(k => CATALOG[k].label).join(', ')],
    ['Last worn', niceDate(lastWorn(i))], ['Times worn', i.worn?.length > 1 && i.worn.length],
    ['Stored in', i.location], ['Notes', i.notes]
  ].filter(f => f[1]);
  const photo = i.thumb && (await getPhoto(id) || i.thumb);
  openSheet(`${bar(c.label, `<button data-act="edit" data-id="${esc(id)}">Edit</button>`)}
    ${photo ? `<img class="hero" style="--c:var(--card)" src="${esc(photo)}" alt="Photo of ${esc(titleOf(i))}">` : bg && !isPalette(i) ? `<div class="hero flat" style="--c:${esc(bg)}"></div>` : ''}
    <h1>${esc(titleOf(i))}</h1>
    ${shades.length ? `<h2>${plural(shades.length, 'shade')}</h2><ul class="pans">${shades.map(s => `<li><i style="--c:${esc(s.hex || 'var(--bg)')}"></i>${esc(s.name)}<small>${esc(join(s.finish, i.also?.length && CATALOG[s.use || i.cat].label))}</small>${s.shift ? `<small>${esc(s.shift)}</small>` : ''}</li>`).join('')}</ul>` : ''}
    <div class="note" style="margin-top:14px"><div class="stepper"><button data-act="step" data-id="${esc(id)}" data-by="-1" aria-label="One less">−</button>
      <div aria-live="polite"><b>${esc(tidy(num(i.qty)))}</b>${unit(i)}</div><button data-act="step" data-id="${esc(id)}" data-by="1" aria-label="One more">+</button></div>
      <label class="check"><input type="checkbox" data-change="low" data-id="${esc(id)}"${i.low ? ' checked' : ''}>Running low (shows in Wishlist)</label>
      ${makeup ? wearButton(i, 'wearItem') : ''}
      ${isPalette(i) && catsOf(i).includes('eyeshadow') ? `<button class="btn quiet wide" data-act="lookWith" data-id="${esc(id)}">Make a look with it</button>` : ''}</div>
    ${facts.length ? `<dl>${facts.map(([k, v]) => `<div><dt>${esc(k)}</dt><dd>${esc(v)}</dd></div>`).join('')}</dl>` : ''}`);
}

const photoField = o => `<div class="photo" id="photoBox">${photoInner(o.thumb)}</div><div id="tapper"></div>`;
const photoInner = thumb => `${thumb ? `<img src="${esc(thumb)}" alt="Current photo">` : ''}<label class="btn quiet">${thumb ? 'Change photo' : 'Add photo'}<input type="file" id="photo" accept="image/*"></label>${thumb ? `<button type="button" class="btn danger" data-act="dropPhoto">Remove</button><button type="button" class="btn quiet" data-act="tapPhoto">Pick colors from the photo</button>` : ''}`;
const suggest = (id, list) => `<datalist id="${id}">${[...new Set(list.filter(Boolean))].map(o => `<option value="${esc(o)}">`).join('')}</datalist>`;
const past = (k, cat) => data.items.filter(i => !cat || i.cat === cat).map(i => i[k]).filter(Boolean).sort();
const colorInput = (name, hex, label) => `<input type="color" ${name} class="${hex ? '' : 'unset'}" value="${esc(hex || '#c58a94')}" aria-label="${label}">`;
const readColor = el => el.classList.contains('unset') ? '' : el.value;
const colorField = (name, label, hex) => `<div class="color">${colorInput(`name="${name}"`, hex, label)}<span class="soft">${hex ? '' : 'Tap to pick a color'}</span><button type="button" class="x" data-act="clearColor" aria-label="Clear ${label.toLowerCase()}"${hex ? '' : ' hidden'}>×</button></div>`;

function field(f, i, cat) {
  const v = i[f.k] ?? f.def ?? '', cond = f.when || f.not;
  const attrs = cond ? ` data-when="${cond[0]}" data-is="${esc(cond[1].join('|'))}"${f.not ? ' data-not' : ''}` : '';
  if (f.type === 'color') return `<div class="f"${attrs}><span>${f.label}</span>${colorField(f.k, f.label, v)}</div>`;
  const gels = f.gels ? data.items.filter(x => x.cat === 'gel' && x.kind === 'Color').map(x => join(titleOf(x), x.brand !== titleOf(x) && x.brand)) : [];
  const ctl = f.type === 'select' ? `<select name="${f.k}">${options(f.opts, v, f.def ? undefined : 'Not set')}</select>`
    : `<input name="${f.k}" value="${esc(v)}" maxlength="200" autocomplete="off"${f.type === 'suggest' ? ` data-list="dl-${f.k}"` : ''}>${f.type === 'suggest' ? suggest('dl-' + f.k, [...f.opts, ...past(f.k, cat), ...gels]) : ''}`;
  return `<label class="f"${attrs}><span>${f.label}</span>${ctl}</label>`;
}
function applyWhen(form) {
  form.querySelectorAll('[data-when]').forEach(el => {
    const ctl = form.elements[el.dataset.when], hit = !!ctl && !ctl.closest('[hidden]') && el.dataset.is.split('|').includes(ctl.value);
    el.hidden = 'not' in el.dataset ? hit : !hit;
  });
  const label = $('#productLabel');
  if (label) label.textContent = form.elements.kind?.value === PALETTE ? 'Palette name' : CATALOG[formCtx.cat].productLabel || 'Product name';
  $('#shades')?.classList.toggle('solo', !form.querySelector('[name=also]:checked'));
}
const FINISHES = [...new Set(MAKEUP.flatMap(k => CATALOG[k].fields.find(f => f.k === 'finish').opts))];
const shifty = finish => finish === 'Duochrome' || finish === 'Multichrome';
// Makeup shares one list, because a palette can mix kinds. Nail items use their own finishes.
const finishesFor = cat => !cat || MAKEUP.includes(cat) ? FINISHES : CATALOG[cat].fields.find(f => f.k === 'finish')?.opts || [];
const shadeRow = (s, cat) => `<div class="shade">${colorInput('data-hex', s.hex, 'Shade color')}<input data-name value="${esc(s.name)}" maxlength="120" placeholder="Shade name" aria-label="Shade name" autocomplete="off" enterkeyhint="next"><button type="button" class="x" data-act="dropShade" aria-label="Remove shade">×</button>
  <div class="kinds"><select data-finish aria-label="Shade finish">${options(finishesFor(cat), s.finish, 'Finish')}</select><select data-use aria-label="Used as">${MAKEUP.map(k => `<option value="${k}"${(s.use || cat) === k ? ' selected' : ''}>${CATALOG[k].label}</option>`).join('')}</select></div>
  <input data-shift value="${esc(s.shift)}" maxlength="120" placeholder="Color shift, like purple to green" aria-label="Color shift" autocomplete="off" enterkeyhint="next"${shifty(s.finish) ? '' : ' hidden'}></div>`;
const readShades = form => [...form.querySelectorAll('.shade')].map(r => ({ name: $('[data-name]', r).value.trim(), hex: readColor($('[data-hex]', r)), finish: $('[data-finish]', r).value, shift: shifty($('[data-finish]', r).value) ? $('[data-shift]', r).value.trim() : '', use: $('[data-use]', r).value }));
function addShade(s = {}) {
  $('#shades').insertAdjacentHTML('beforeend', shadeRow({ name: '', hex: '', ...s }, formCtx.cat));
  dirty = true; countShades();
  return $('#shades').lastElementChild;
}
// A palette or a wish collects several shades. Anything else has one color.
const manyShades = () => !!$('#wishForm') || $('#itemForm').elements.kind?.value === PALETTE;
const countShades = () => {
  const n = $('#shades')?.children.length;
  if (n === undefined) return;
  $('#shadeCount').textContent = n ? ` (${n})` : '';
  if ($('#tapHint') && manyShades()) $('#tapHint').textContent = n ? `${plural(n, 'shade')} so far. Name them below.` : 'Tap each pan to add its shade.';
};

function itemForm(cat, i, back) {
  const c = CATALOG[cat], isNew = !i.id, makeup = MAKEUP.includes(cat);
  formPhoto = undefined; formCtx = { cat, id: i.id, back, wishId: i.wishId };
  const pal = 'data-when="kind" data-is="Palette"';
  openSheet(`${bar(isNew ? 'Add ' + c.one : 'Edit', '<button form="itemForm" type="submit">Save</button>', isNew && back ? 'Back' : 'Cancel')}
    <form id="itemForm" data-form="item" novalidate>
      ${isNew && !i.shades && !(i.shade && i.hex) && [...READY.flatMap(readyCats), ...SINGLES.map(s => s.cat)].includes(cat) ? `<button type="button" class="btn quiet wide" style="margin:0 0 14px" data-act="pickReady">Choose a ready-made ${c.one}</button>` : ''}
      ${c.fields.filter(f => f.top).map(f => field(f, i, cat)).join('')}
      <label class="f"><span>Brand</span><input name="brand" value="${esc(i.brand)}" maxlength="200" data-list="dl-brand" autocomplete="off"></label>
      <label class="f"${makeup ? ` ${pal} data-not` : ''}><span>${c.shadeLabel || 'Shade name'}</span><input name="shade" value="${esc(i.shade)}" maxlength="200" autocomplete="off"></label>
      <label class="f"><span id="productLabel"></span><input name="product" value="${esc(i.product)}" maxlength="200" data-list="dl-product" autocomplete="off"></label>
      ${suggest('dl-brand', past('brand'))}${suggest('dl-product', past('product', cat))}
      ${photoField(i)}
      <div class="f"${makeup ? ` ${pal} data-not` : ''}><span>Color</span>${colorField('hex', 'Color', i.hex)}</div>
      ${c.fields.filter(f => !f.top).map(f => field(f, i, cat)).join('')}
      ${makeup ? `<fieldset class="f" ${pal}><legend>Also has (pick all that fit)</legend><div class="multi">${MAKEUP.filter(k => k !== cat).map(k => `<label><input type="checkbox" name="also" value="${k}"${(i.also || []).includes(k) ? ' checked' : ''}><span>${CATALOG[k].label}</span></label>`).join('')}</div></fieldset>
      <div class="f" ${pal}><span>Shades in this palette<b id="shadeCount"></b></span>
        <p class="soft">Fast way: add a photo above, tap Pick colors from the photo, then tap each pan.</p>
        <div id="shades">${(i.shades || []).map(s => shadeRow(s, cat)).join('')}</div>
        <button type="button" class="btn quiet wide" data-act="addShade">Add a shade</button></div>` : ''}
      <label class="f"><span>${c.unit[1][0].toUpperCase() + c.unit[1].slice(1)} you have</span><input name="qty" type="number" inputmode="decimal" min="0" step="any" value="${esc(i.qty ?? 1)}"></label>
      <label class="f"><span>Where it's stored</span><input name="location" value="${esc(i.location)}" maxlength="200" data-list="dl-loc" autocomplete="off"></label>${suggest('dl-loc', past('location'))}
      <label class="f"><span>Notes</span><textarea name="notes" maxlength="4000">${esc(i.notes)}</textarea></label>
      <label class="check"><input type="checkbox" name="low"${i.low ? ' checked' : ''}>Running low</label>
      <button class="btn wide" type="submit">Save</button>
      ${isNew ? '<button class="btn quiet wide" type="submit" value="more">Save and add another like it</button>' : `<button class="btn danger wide" type="button" data-act="deleteItem" data-id="${esc(i.id)}">Delete this ${c.one}</button>`}
    </form>`, back);
  applyWhen($('#itemForm')); countShades();
}
// Palettes the app already knows. Picking one fills in the form, ready to check and save.
const readyCats = p => [p.cat || 'eyeshadow', ...(p.also || [])];
const hasReady = cat => READY.some(p => readyCats(p).includes(cat)) || SINGLES.some(s => s.cat === cat);
const ownsPalette = p => data.items.some(i => i.brand === p.brand && (i.product === p.product || (p.was && i.product === p.was)));
const ownsSingle = s => data.items.some(i => i.cat === s.cat && i.brand === s.brand && i.shade === s.shade);
const readyItem = (p, cat = p.cat || 'eyeshadow') => ({ kind: PALETTE, brand: p.brand, product: p.product, ...(p.formula ? { formula: p.formula } : CATALOG[cat].fields.some(f => f.k === 'formula') && { formula: CATALOG[cat].fields.find(f => f.k === 'formula').opts[0] }), also: readyCats(p).filter(k => k !== cat), shades: readyShades(p) });
const readySw = p => `<span class="sw" style="width:84px;--c:${stripes(p.shades.map(s => s[1]).filter((_, k) => k % Math.ceil(p.shades.length / 6) === 0))}"></span>`;
function pickReady(cat) {
  const have = '<span class="sub">Already in your stash</span>';
  const pals = READY.map((p, n) => !readyCats(p).includes(cat) ? '' : `<li><button class="row" data-act="useReady" data-n="${n}">${readySw(p)}<span class="main"><span class="name">${esc(p.product)}</span><span class="sub">${esc(join(p.brand, plural(p.shades.length, 'shade')))}</span>${ownsPalette(p) ? have : ''}</span></button></li>`).join('');
  const singles = SINGLES.map((s, n) => s.cat !== cat ? '' : `<li><button class="row" data-act="useSingle" data-n="${n}"><span class="sw" style="--c:${esc(paint(s))}"></span><span class="main"><span class="name">${esc(s.shade)}</span><span class="sub">${esc(join(s.brand, s.product, s.finish, s.shift))}</span>${ownsSingle(s) ? have : ''}</span></button></li>`).join('');
  openSheet(`${bar('Ready-made ' + CATALOG[cat].label.toLowerCase(), undefined, 'Back')}<button class="btn wide" style="margin:0 0 14px" data-act="many" data-cat="${cat}">Tick several at once</button>${singles ? `${pals ? '<h2>Singles</h2>' : ''}<ul class="list">${singles}</ul>` : ''}${pals ? `${singles ? '<h2>Palettes</h2>' : ''}<ul class="list">${pals}</ul>` : ''}
    <p class="soft">The colors come from product photos, so yours may look a little different. Tap any color to adjust it.</p>`, () => itemForm(cat, {}, null));
}
// Tick everything you own and add it in one go. Leave cat out to see every kind.
function pickMany(cat, back) {
  const row = (val, own, sw, name, sub) => `<li><label class="row"><input type="checkbox" name="pick" value="${val}"${own ? ' checked disabled' : ''}>${sw}<span class="main"><span class="name">${esc(name)}</span><span class="sub">${esc(sub)}</span>${own ? '<span class="sub">Already in your stash</span>' : ''}</span></label></li>`;
  const groups = Object.keys(CATALOG).map(k => [k,
    READY.map((p, n) => (cat ? cat === k && readyCats(p).includes(k) : (p.cat || 'eyeshadow') === k) ? row('p' + n, ownsPalette(p), readySw(p), p.product, join(p.brand, plural(p.shades.length, 'shade'))) : '').join(''),
    SINGLES.map((s, n) => s.cat === k && (!cat || cat === k) ? row('s' + n, ownsSingle(s), `<span class="sw" style="--c:${esc(paint(s))}"></span>`, s.shade, join(s.brand, s.product, s.finish)) : '').join('')]);
  const list = (title, rows) => rows && `<h2>${title}</h2><ul class="list">${rows}</ul>`;
  openSheet(`${bar('Tick what you own', '<button form="manyForm" type="submit">Add</button>', back ? 'Back' : 'Cancel')}
    <form id="manyForm" data-form="many" novalidate><button type="button" class="btn quiet wide" style="margin:0" data-act="tickAll"></button>
    ${groups.map(([k, pals, ones]) => list(`${CATALOG[k].label}${pals && ones ? ' palettes' : ''}`, pals) + list(`${CATALOG[k].label}${pals && ones ? ' singles' : ''}`, ones)).join('')}
    <div class="stick"><button class="btn wide" type="submit" id="manyGo"></button></div></form>`, back);
  countMany();
}
const manyOpen = () => [...document.querySelectorAll('#manyForm [name=pick]:not(:disabled)')];
function countMany() {
  const all = manyOpen(), n = all.filter(x => x.checked).length;
  $('#manyGo').textContent = n ? `Add ${plural(n, 'item')}` : 'Nothing ticked yet';
  const t = $('[data-act=tickAll]'); t.hidden = !all.length; t.textContent = n && n === all.length ? 'Untick everything' : 'Tick everything';
}
async function saveMany() {
  const picks = manyOpen().filter(x => x.checked).map(x => x.value);
  if (!picks.length) { toast('Tick at least one thing first.'); return; }
  const now = Date.now(), base = { brand: '', product: '', shade: '', hex: '', location: '', notes: '', qty: 1, low: false };
  const add = picks.map(v => { const n = Number(v.slice(1)), p = READY[n]; return { ...base, id: uid(), added: now, ...(v[0] === 'p' ? { cat: p.cat || 'eyeshadow', ...readyItem(p) } : SINGLES[n]) }; });
  if (await commit(s => add.forEach(i => s('items').put(i)))) { dirty = false; closeSheet(); toast(`${plural(add.length, 'item')} added to your stash`); }
}
function pickCategory(wishId = '') {
  openSheet(`${bar('What are you adding?')}${wishId ? '' : '<button class="btn wide" style="margin:0 0 14px" data-act="many">Tick off what I own</button>'}<div class="tiles" data-wish="${esc(wishId)}">${tiles('newItem')}</div>`);
}
const savePhoto = (store, id) => {
  if (formPhoto === null) store('photos').delete(id);
  else if (formPhoto) store('photos').put({ id, data: formPhoto.full });
};

async function saveItem(form, more) {
  const { cat, id, back, wishId } = formCtx, c = CATALOG[cat], el = form.elements;
  const shown = k => el[k] && !el[k].closest('[hidden]');
  const old = id ? item(id) : { id: uid(), added: Date.now() };
  const next = { id: old.id, added: old.added, cat, qty: num(el.qty.value), low: el.low.checked };
  if (old.worn) next.worn = old.worn;
  for (const k of ['brand', 'product', 'location', 'notes']) next[k] = el[k].value.trim();
  next.shade = shown('shade') ? el.shade.value.trim() : '';
  next.hex = shown('hex') ? readColor(el.hex) : '';
  if (!next.shade && !next.product) {
    const first = shown('shade') ? el.shade : el.product;
    toast(first === el.product ? 'Give the palette a name first.' : 'Add a shade or product name first.'); first.focus(); return;
  }
  if (!el.qty.checkValidity()) { toast('Use a number that is zero or more.'); el.qty.focus(); return; }
  for (const f of c.fields) if (shown(f.k)) next[f.k] = f.type === 'color' ? readColor(el[f.k]) : el[f.k].value.trim();
  if (isPalette(next)) {
    next.also = [...form.querySelectorAll('[name=also]:checked')].map(x => x.value);
    next.shades = readShades(form)
      .filter(s => s.name || s.hex).map(s => ({ ...s, use: next.also.includes(s.use) ? s.use : cat }));
  } else if (old.shades?.length && !confirm(`This will no longer be a palette, so its ${plural(old.shades.length, 'shade')} will be removed. Continue?`)) return;
  const same = (a, b) => (a || '').toLowerCase() === (b || '').toLowerCase();
  if (!id && data.items.some(i => i.cat === cat && same(i.brand, next.brand) && same(i.shade, next.shade) && same(i.product, next.product))
    && !confirm(`You already have ${titleOf(next)} in your stash. Add it again?`)) return;
  next.thumb = formPhoto === undefined ? old.thumb : formPhoto?.thumb;
  if (!await commit(s => { s('items').put(next); savePhoto(s, next.id); if (wishId) { s('wishes').delete(wishId); s('photos').delete(wishId); } })) return;
  dirty = false;
  if (more) {
    const like = { ...next, id: undefined, shade: '', hex: '', hex2: '', shift: '', thumb: undefined, notes: '', low: false, qty: 1, worn: undefined, shades: [] };
    if (isPalette(next)) like.product = '';
    itemForm(cat, like, wishId ? null : back); toast(`${titleOf(next)} saved`);
    $('#itemForm').elements[isPalette(next) ? 'product' : 'shade'].focus();
  } else if (id) { render(); showItem(id); }
  else { closeSheet(); toast(`${titleOf(next)} saved`); }
}

/* ---------- photos ---------- */
async function loadImage(src) { const img = new Image(); img.src = src; await img.decode(); return img; }
async function readPhoto(file, size = 1200) {
  const url = URL.createObjectURL(file);
  try {
    const img = await loadImage(url);
    const shrink = (max, q) => {
      const k = Math.min(1, max / Math.max(img.naturalWidth, img.naturalHeight)), cv = document.createElement('canvas');
      cv.width = Math.max(1, Math.round(img.naturalWidth * k)); cv.height = Math.max(1, Math.round(img.naturalHeight * k));
      const g = cv.getContext('2d'); g.fillStyle = '#fff'; g.fillRect(0, 0, cv.width, cv.height); g.drawImage(img, 0, 0, cv.width, cv.height);
      return cv.toDataURL('image/jpeg', q);
    };
    return { full: shrink(size, .8), thumb: shrink(160, .75) };
  } finally { URL.revokeObjectURL(url); }
}
// Shows the photo large. Each tap reads the color there: a new shade for a palette, the swatch for anything else.
async function tapPhoto() {
  if ($('#tapper').innerHTML) { $('#tapper').innerHTML = ''; return; }
  const src = formPhoto?.full || await getPhoto(formCtx.id), pal = manyShades;
  if (!src) return;
  const img = await loadImage(src);
  $('#tapper').innerHTML = `<p class="soft" id="tapHint" role="status">${pal() ? 'Tap each pan to add its shade.' : 'Tap the color you want.'}</p><div class="tapper"><canvas aria-label="Photo. Tap it to pick a color"></canvas></div>
    <div class="linkkeys" style="margin:0 0 14px"><button type="button" class="btn small" data-act="tapPhoto">Done</button><button type="button" class="btn quiet small" data-act="undoTap" hidden>Undo last tap</button></div>`;
  const cv = $('#tapper canvas'), g = cv.getContext('2d', { willReadFrequently: true });
  cv.width = img.naturalWidth; cv.height = img.naturalHeight; g.drawImage(img, 0, 0);
  cv.addEventListener('click', e => {
    const box = cv.getBoundingClientRect(), fx = (e.clientX - box.left) / box.width, fy = (e.clientY - box.top) / box.height;
    const r = Math.max(2, Math.round(cv.width / 100)), x = Math.max(0, Math.min(cv.width - 1, Math.round(fx * cv.width) - r)), y = Math.max(0, Math.min(cv.height - 1, Math.round(fy * cv.height) - r));
    const px = g.getImageData(x, y, Math.min(2 * r + 1, cv.width - x), Math.min(2 * r + 1, cv.height - y)).data, sum = [0, 0, 0];
    px.forEach((v, n) => { if (n % 4 < 3) sum[n % 4] += v; });
    const hex = '#' + sum.map(v => Math.round(v / (px.length / 4)).toString(16).padStart(2, '0')).join('');
    const dot = document.createElement('i');
    dot.style.cssText = `left:${fx * 100}%;top:${fy * 100}%;--c:${hex}`;
    if (pal()) {
      dot.row = addShade({ hex });
      $('[data-act=undoTap]').hidden = false;
    } else {
      $('.tapper i')?.remove();
      setColor($('#itemForm').elements.hex, hex); dirty = true; $('#tapHint').textContent = 'Got it. Tap again to change it.';
    }
    $('.tapper').append(dot);
  });
}
function setColor(input, hex) {
  if (hex) input.value = hex;
  input.classList.toggle('unset', !hex);
  const box = input.closest('.color');
  if (box) { $('.soft', box).textContent = hex ? '' : 'Tap to pick a color'; $('.x', box).hidden = !hex; }
}

/* ---------- backup ---------- */
async function backup() {
  // iPhone only opens the share sheet right after a tap. If gathering photos takes too long, a second tap finishes it.
  if (!readyBackup) {
    const out = { app: 'glam-stash', version: 1, saved: new Date().toISOString() };
    for (const s of STORES) out[s] = await readAll(s);
    readyBackup = new File([JSON.stringify(out)], `my-vanity-backup-${today()}.json`, { type: 'application/json' });
  }
  const file = readyBackup;
  if (navigator.canShare?.({ files: [file] })) {
    try { await navigator.share({ files: [file] }); }
    catch (e) {
      if (e.name === 'AbortError') { readyBackup = null; return; }
      toast('Your backup is ready. Tap the button again to save it.'); return;
    }
  } else {
    const a = document.createElement('a');
    a.href = URL.createObjectURL(file); a.download = file.name; a.click();
    setTimeout(() => URL.revokeObjectURL(a.href), 60000);
  }
  readyBackup = null; meta.set('lastBackup', today()); render(); toast('Backup file created');
}
function checkBackup(b) {
  const text = v => v === undefined || typeof v === 'string', hex = v => !v || HEX.test(v), days = v => v === undefined || (Array.isArray(v) && v.every(d => /^\d{4}-\d\d-\d\d$/.test(d)));
  const cats = v => v === undefined || (Array.isArray(v) && v.every(k => MAKEUP.includes(k)));
  const shades = v => v === undefined || (Array.isArray(v) && v.every(s => s && typeof s.name === 'string' && hex(s.hex) && text(s.finish) && text(s.shift) && (!s.use || MAKEUP.includes(s.use))));
  const ok = b && b.app === 'glam-stash' && b.version === 1 && STORES.every(s => Array.isArray(b[s]) && b[s].every(r => r && typeof r.id === 'string'))
    && b.items.every(i => Object.hasOwn(CATALOG, i.cat) && titleOf(i) && ['brand', 'product', 'shade', 'notes', 'location', 'thumb', ...CATALOG[i.cat].fields.map(f => f.k)].every(k => text(i[k]))
      && hex(i.hex) && hex(i.hex2) && days(i.worn) && cats(i.also)
      && shades(i.shades))
    && b.wishes.every(w => typeof w.name === 'string' && text(w.link) && shades(w.shades) && (!w.cat || Object.hasOwn(CATALOG, w.cat)))
    && b.looks.every(l => typeof l.name === 'string' && text(l.thumb) && days(l.worn) && Array.isArray(l.shades) && l.shades.length && l.shades.every(s => s && typeof s.name === 'string' && HEX.test(s.hex)));
  if (!ok) throw new Error('not a backup');
}
async function restore(file) {
  let b;
  try { b = JSON.parse(await file.text()); checkBackup(b); }
  catch { toast('That is not a My Vanity backup file. Nothing was changed.'); return; }
  if (!confirm(`Replace everything in the app with this backup?\n\nIt has ${contents(b)}. The ${contents(data)} in the app now will be removed.`)) return;
  if (await commit(s => STORES.forEach(n => { s(n).clear(); b[n].forEach(r => s(n).put(r)); }))) { render(); toast('Backup restored'); }
}

/* ---------- actions ---------- */
const go = to => { Object.assign(ui, fresh, to); render(); scrollTo(0, 0); };
async function redrawItem(id) { const y = dlg.scrollTop; render(); await showItem(id); dlg.scrollTop = y; }
const acts = {
  tab: el => { readyBackup = null; go({ tab: el.dataset.tab }); },
  home: () => go({}),
  cat: el => go({ cat: el.dataset.cat }),
  all: () => go({ all: true }),
  resting: () => go({ all: true, show: 'rest' }),
  back: leave,
  add: () => ui.cat ? itemForm(ui.cat, {}, null) : pickCategory(),
  newItem: el => { const w = wish(el.parentElement.dataset.wish); return w ? gotWish(w, el.dataset.cat) : itemForm(el.dataset.cat, {}, () => pickCategory()); },
  theme: el => { meta.set('theme', el.dataset.themeChoice); render(); },
  open: el => showItem(el.dataset.id),
  edit: el => { const id = el.dataset.id; itemForm(item(id).cat, item(id), () => showItem(id)); },
  step: async el => {
    const i = item(el.dataset.id), by = num(el.dataset.by);
    await commit(s => s('items').put({ ...i, qty: Math.max(0, Math.round((num(i.qty) + by) * 100) / 100) }));
    await redrawItem(i.id);
    $(`[data-act=step][data-by="${by}"]`)?.focus({ preventScroll: true });
  },
  wearItem: async el => { const i = item(el.dataset.id); await commit(s => s('items').put(wearToday(i, !wornNow(i)))); await redrawItem(i.id); },
  // Wearing a look counts for everything in it too.
  wearLook: async el => {
    const l = look(el.dataset.id), on = !wornNow(l), used = data.items.filter(i => l.shades.some(s => s.itemId === i.id));
    await commit(s => { s('looks').put(wearToday(l, on)); used.forEach(i => s('items').put(wearToday(i, on))); });
    const y = dlg.scrollTop; await showLook(look(l.id)); dlg.scrollTop = y;
  },
  lookWith: el => { mixFrom(el.dataset.id, ''); dlg.close(); sheet.innerHTML = ''; go({ tab: 'looks' }); },
  dropLookPhoto: async el => {
    if (!confirm('Remove this photo?')) return;
    const l = look(el.dataset.id);
    if (await commit(s => { s('looks').put({ ...l, thumb: undefined }); s('photos').delete(l.id); })) await showLook(look(l.id));
  },
  deleteItem: async el => {
    const i = item(el.dataset.id);
    if (!confirm(`Delete ${titleOf(i)}? This can't be undone.`)) return;
    if (await commit(s => { s('items').delete(i.id); s('photos').delete(i.id); })) { closeSheet(); toast(`${titleOf(i)} deleted`); }
  },
  dropPhoto: () => { formPhoto = null; dirty = true; $('#photoBox').innerHTML = photoInner(); $('#tapper').innerHTML = ''; },
  tapPhoto,
  undoTap: el => { const dots = document.querySelectorAll('.tapper i'), last = dots[dots.length - 1]; last?.row.remove(); last?.remove(); el.hidden = dots.length < 2; countShades(); },
  clearColor: el => { setColor($('input', el.closest('.color')), ''); dirty = true; },
  addShade: () => $('[data-name]', addShade()).focus(),
  dropShade: el => { const row = el.closest('.shade'); document.querySelectorAll('.tapper i').forEach(d => { if (d.row === row) d.remove(); }); if ($('[data-act=undoTap]')) $('[data-act=undoTap]').hidden = !$('.tapper i'); row.remove(); dirty = true; countShades(); },
  restock: el => {
    const i = item(el.dataset.id);
    askFor('Restock', `How many of ${titleOf(i)} did you get?`, '<input name="value" type="number" inputmode="decimal" min="0" step="any" value="1">', async input => {
      const n = Number(input.value);
      if (!(n > 0 && isFinite(n))) { toast('Enter a number greater than zero.'); input.focus(); return; }
      if (await commit(s => s('items').put({ ...i, qty: Math.round((num(i.qty) + n) * 100) / 100, low: false }))) { dirty = false; closeSheet(); toast(`${titleOf(i)} restocked`); }
    });
  },
  pickReady: () => { if (!dirty || confirm('Leave without saving your changes?')) pickReady(formCtx.cat); },
  useSingle: el => { const s = SINGLES[el.dataset.n]; itemForm(s.cat, { ...s }, () => pickReady(s.cat)); dirty = true; },
  many: el => { const k = el.dataset.cat; pickMany(k, !dlg.open ? null : k ? () => pickReady(k) : () => pickCategory()); },
  tickAll: () => { const all = manyOpen(), on = !all.every(x => x.checked); all.forEach(x => { x.checked = on; }); dirty = on; countMany(); },
  useReady: el => {
    const p = READY[el.dataset.n];
    const from = formCtx.cat;
    itemForm(from, readyItem(p, from), () => pickReady(from));
    dirty = true;
  },
  shuffle: () => { shuffleLook(); render(); $('[data-act=shuffle]').focus({ preventScroll: true }); },
  lock: el => { const n = el.dataset.n, set = n in FACE ? mix.keep : mix.locked; set[n] = !set[n]; render(); $(`[data-act=lock][data-n="${n}"]`).focus({ preventScroll: true }); },
  skipLiner: () => { meta.set('skipLiner', skipLiner() ? '' : 'yes'); mix.keep.eyeliner = false; pickLiner(); render(); $('[data-act=skipLiner]')?.focus({ preventScroll: true }); },
  saveLook: () => askFor('Save look', 'Name', `<input name="value" value="Look ${data.looks.length + 1}" maxlength="200" autocomplete="off">`, async input => {
    const name = input.value.trim();
    if (!name) { toast('Give it a name first.'); input.focus(); return; }
    const keep = (s, spot) => ({ itemId: s.itemId, name: s.name, hex: s.hex, finish: s.finish, shift: s.shift || '', from: s.from, spot });
    const shades = [...mix.shades.map((s, n) => keep(s, spotsNow()[n])), ...Object.keys(FACE).filter(k => mix.face[k]).map(k => keep(mix.face[k], FACE[k]))];
    if (await commit(s => s('looks').put({ id: uid(), added: Date.now(), name, shades }))) { dirty = false; closeSheet(); toast(`${name} saved`); }
  }),
  openLook: el => showLook(look(el.dataset.id)),
  deleteLook: async el => { if (confirm("Delete this look? This can't be undone.") && await commit(s => { s('looks').delete(el.dataset.id); s('photos').delete(el.dataset.id); })) { closeSheet(); toast('Look deleted'); } },
  newWish: () => wishForm({}),
  overlap: el => showOverlap(el.dataset.id),
  openNear: async el => { const { id, wish: w } = el.dataset; await showItem(id); goBack = () => showOverlap(w); },
  editWish: el => wishForm(wish(el.dataset.id)),
  gotWish: el => { const w = wish(el.dataset.id), p = readyFor(w), cat = p ? p.cat || 'eyeshadow' : w.cat; return cat ? gotWish(w, cat) : pickCategory(w.id); },
  deleteWish: async el => {
    const w = wish(el.dataset.id);
    if (!confirm(`Remove ${w.name} from your wishlist?`)) return;
    if (await commit(s => { s('wishes').delete(w.id); s('photos').delete(w.id); })) { closeSheet(); toast(`${w.name} removed`); }
  },
  update: async () => {
    const reg = await navigator.serviceWorker?.getRegistration();
    if (!reg) { location.reload(); return; }
    try { await reg.update(); } catch { toast('Could not check. Make sure you are online.'); return; }
    if (updated) location.reload();
    else toast(reg.installing || reg.waiting ? 'Getting the update. This takes a few seconds.' : 'You have the latest version.');
  },
  snooze: () => { meta.set('backupSnooze', String(Date.now() + 7 * 864e5)); render(); },
  backup
};
let busy = false; // ignore double taps while a save is finishing
async function once(fn) { if (busy) return; busy = true; try { await fn(); } catch (e) { console.error(e); toast('Something went wrong. Please try again.'); } finally { busy = false; } }

document.addEventListener('click', e => {
  const el = e.target.closest('[data-act]');
  if (el) once(() => acts[el.dataset.act](el));
});
document.addEventListener('submit', e => {
  e.preventDefault();
  const f = e.target;
  once(() => f.dataset.form === 'ask' ? answer(f.elements.value) : f.dataset.form === 'many' ? saveMany() : f.dataset.form === 'item' ? saveItem(f, e.submitter?.value === 'more') : saveWish(f));
});
document.addEventListener('input', e => {
  const t = e.target;
  if (t.id === 'q') { ui.q = t.value; results(); }
  if (t.type === 'color') setColor(t, t.value);
  if (t.closest('#itemForm, #wishForm')) dirty = true;
});
document.addEventListener('change', async e => {
  const t = e.target, { id } = t.dataset;
  if (['f0', 'f1', 'family', 'show', 'sort'].includes(t.id)) { ui[t.id] = t.value; if (t.id !== 'sort') t.classList.toggle('on', !!t.value); results(); }
  if (t.id === 'mixMood') { mix.mood = t.value; shuffleLook(); render(); }
  if (t.id === 'mixN') { mix.n = Number(t.value); mix.shades = []; mix.locked = []; render(); }
  if (t.id === 'mixCrease') { mix.creases = Number(t.value); mix.shades = []; mix.locked = []; render(); }
  if (t.id === 'mixFrom') { mixFrom(t.value, mix.from2); render(); }
  if (t.id === 'mixFrom2') { mixFrom(mix.from, t.value); render(); }
  if (t.matches('[data-finish]')) $('[data-shift]', t.closest('.shade')).hidden = !shifty(t.value);
  if (t.name === 'pick') { countMany(); dirty = manyOpen().some(x => x.checked); }
  if (t.closest('#itemForm')) applyWhen($('#itemForm'));
  if (t.closest('#wishForm') && t.name === 'cat') {
    formCtx.cat = t.value;
    document.querySelectorAll('[data-finish]').forEach(f => { f.innerHTML = options(finishesFor(t.value), f.value, 'Finish'); });
  }
  if (t.id === 'photo' && t.files[0]) {
    try { formPhoto = await readPhoto(t.files[0]); dirty = true; $('#photoBox').innerHTML = photoInner(formPhoto.thumb); $('#tapper').innerHTML = ''; }
    catch { toast('That photo could not be opened. Try another one.'); }
  }
  if (t.id === 'lookPhoto' && t.files[0]) {
    let p;
    try { p = await readPhoto(t.files[0]); } catch { toast('That photo could not be opened. Try another one.'); return; }
    if (await commit(s => { s('looks').put({ ...look(id), thumb: p.thumb }); s('photos').put({ id, data: p.full }); })) { render(); await showLook(look(id)); toast('Photo saved'); }
  }
  if (t.id === 'restore' && t.files[0]) { await restore(t.files[0]); t.value = ''; }
  if (t.dataset.change === 'low') { await commit(s => s('items').put({ ...item(id), low: t.checked })); render(); }
});
// Return on the keyboard moves to the next shade instead of saving the whole form.
document.addEventListener('keydown', e => {
  if (e.key !== 'Enter' || !e.target.matches('.shade [data-name], .shade [data-shift]')) return;
  e.preventDefault();
  $('[data-name]', e.target.closest('.shade').nextElementSibling || addShade()).focus();
});

/* ---------- suggestion lists ----------
   Boxes you can type in or pick from. Drawn by the app because browsers show their built-in version unreliably. */
let picksFor = null;
function closePicks() {
  $('.picks')?.remove();
  picksFor?.setAttribute('aria-expanded', 'false'); picksFor = null;
}
// No arrow on a box that has nothing to suggest yet.
function dropEmptyLists() {
  sheet.querySelectorAll('input[data-list]').forEach(i => { if (!document.getElementById(i.dataset.list)?.options.length) i.removeAttribute('data-list'); });
}
function openPicks(input, all) {
  closePicks();
  const every = [...(document.getElementById(input.dataset.list)?.options || [])].map(o => o.value);
  const q = input.value.trim().toLowerCase();
  const list = all || !q ? every : every.filter(o => o.toLowerCase().includes(q) && o.toLowerCase() !== q);
  if (!list.length) return;
  const box = document.createElement('div');
  box.className = 'picks'; box.id = 'picks'; box.setAttribute('role', 'listbox');
  box.innerHTML = list.map((o, n) => `<button type="button" role="option" tabindex="-1" id="pick${n}" aria-selected="false">${esc(o)}</button>`).join('');
  input.closest('.f').append(box);
  input.setAttribute('role', 'combobox'); input.setAttribute('aria-controls', 'picks'); input.setAttribute('aria-expanded', 'true');
  picksFor = input;
  box.scrollIntoView({ block: 'nearest' });
}
function choosePick(btn) {
  const input = picksFor;
  input.value = btn.textContent;
  input.dispatchEvent(new Event('input', { bubbles: true })); input.dispatchEvent(new Event('change', { bubbles: true }));
  closePicks();
}
document.addEventListener('mousedown', e => { if (e.target.closest('.picks')) e.preventDefault(); }); // keep the box focused
document.addEventListener('click', e => {
  const btn = e.target.closest('.picks button');
  if (btn) { e.preventDefault(); choosePick(btn); return; }
  if (e.target.matches('input[data-list]')) { if (picksFor !== e.target) openPicks(e.target, true); }
  else if (picksFor && !e.target.closest('.picks')) closePicks();
});
document.addEventListener('input', e => { if (e.isTrusted && e.target.matches('input[data-list]')) openPicks(e.target); });
document.addEventListener('focusout', e => { if (e.target === picksFor) closePicks(); });
document.addEventListener('keydown', e => {
  if (!e.target.matches('input[data-list]')) return;
  if (!picksFor) { if (e.key === 'ArrowDown') { e.preventDefault(); openPicks(e.target, true); } return; }
  const btns = [...document.querySelectorAll('.picks button')], at = btns.findIndex(b => b.getAttribute('aria-selected') === 'true');
  if (e.key === 'ArrowDown' || e.key === 'ArrowUp') {
    e.preventDefault();
    const n = (at + (e.key === 'ArrowDown' ? 1 : at < 0 ? 0 : -1) + btns.length) % btns.length;
    btns.forEach((b, k) => b.setAttribute('aria-selected', k === n));
    btns[n].scrollIntoView({ block: 'nearest' }); picksFor.setAttribute('aria-activedescendant', btns[n].id);
  } else if (e.key === 'Enter' && at >= 0) { e.preventDefault(); choosePick(btns[at]); }
  else if (e.key === 'Escape') { e.preventDefault(); closePicks(); }
});

/* ---------- start ---------- */
(async () => {
  try { db = await openDB(); await reload(); bringBackMix(); if (meta.get('tab') === 'looks') ui.tab = 'looks'; render(); }
  catch (e) {
    console.error(e);
    view.innerHTML = '<div class="empty"><strong>My Vanity could not open its storage</strong>If you are in a private browsing window, open it in a regular one.</div>';
    return;
  }
  navigator.storage?.persist?.().catch(() => {});
  if (!('serviceWorker' in navigator)) return;
  // Phones keep an app open for days, so look for a new version each time it comes back on screen.
  // Restart into it right away if nothing is being typed or mixed, otherwise when the app is put away.
  const sw = navigator.serviceWorker, idle = () => !busy && !dlg.open && ui.tab !== 'looks' && !ui.q;
  let first = !sw.controller;
  sw.addEventListener('controllerchange', () => { if (first) { first = false; return; } updated = true; if (idle()) location.reload(); });
  document.addEventListener('visibilitychange', () => {
    if (document.hidden) { if (updated && !busy && !dlg.open) location.reload(); }
    else sw.getRegistration().then(reg => reg?.update()).catch(() => {});
  });
  sw.register('sw.js').catch(console.error);
})();
