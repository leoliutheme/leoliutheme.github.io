{
const $ = i => document.getElementById(i), esc = s => String(s).replace(/[&<>"']/g, c => `&#${c.charCodeAt(0)};`), clone = o => JSON.parse(JSON.stringify(o));

const SIZES = [6, 8, 10];
const COLORS = [['Cream white', '#f7efe1'], ['Blossom pink', '#f3c5c6'], ['Butter yellow', '#f7e29a'], ['Mint', '#c9e6dd'], ['Sky blue', '#a9cfdc'], ['Misty blue', '#7fafc6'], ['Rose pink', '#e6b9cb'], ['Taro', '#d6c3e0'], ['Cocoa', '#a9764f'], ['Cherry red', '#c4202b'], ['Black', '#222020']];
const BASE = { shape: 'round', size: 8, tall: false, finish: 'smooth', color: '#f7efe1', color2: null, drip: { on: false, color: '#e6b9cb' }, top: 'none', bot: 'none', borderColor: '#f7efe1', scatter: 'none', scatterColor: '#e08a98', board: 'white', items: [] };
const FONTS = [['Rounded', 'Fredoka'], ['Brush', 'Pacifico'], ['Handwritten', '"Patrick Hand"'], ['Plain', '"Helvetica Neue"'], ['Script', 'Caveat']].map(([n, f]) => [n, f + ', Arial, sans-serif']);
const F = i => FONTS[i][1], txt = (text, f, color, surf, a, b, size) => ({ type: 'text', text, font: F(f), color, surf, a, b, size, rot: 0 }), dec = (name, a, b, size, color, surf = 'top', rot = 0) => ({ type: 'deco', name, surf, a, b, size, rot, ...(color && { color }) }), pat = (name, surf, a, b, size, color) => ({ type: 'pat', name, surf, a, b, size, rot: 0, ...(color && { color }) });
const MODELS = [
  ['strawberry', 'Strawberry drip', { size: 6, color: '#f3c5c6', drip: { on: 'drip', color: '#e6b9cb' }, bot: 'shell', scatter: 'hearts', board: 'black', items: [dec('strawberry', 0, 0, .26), txt('Happy Birthday', 4, '#f0a3b8', 'board', 0, 1.3, .24)] }],
  ['doodle', 'Doodle', { size: 8, items: [pat('pair', 'top', 0, 0, 1.55), txt('Happy birthday!', 1, '#222020', 'board', 0, 1.28, .26)] }],
  ['bow', 'Bow heart', { shape: 'heart', finish: 'coco', color: '#f6d5d8', scatter: 'dots', scatterColor: '#1d1a1a', board: 'black', items: [dec('bow', -.3, -.12, .38)] }],
  ['gems', 'Gem heart', { shape: 'heart', finish: 'coco', board: 'black', items: [dec('gem', -.5, -.1, .15, '#e3b3c4'), dec('gem', .02, .06, .17), dec('gem', .5, -.22, .14, '#d98a72'), dec('gem', -.24, .16, .07, '#e0b43c'), dec('star', .28, -.08, .1), dec('star', -.26, -.14, .08), dec('candle', .42, -.55, .15), txt('Happy Birthday', 4, '#ffffff', 'board', 0, 1.3, .22)] }],
  ['blue', 'Blue cloud', { size: 6, color: '#c9e6dd', drip: { on: 'cap', color: '#7fafc6' }, items: [dec('candle', 0, 0, .17), txt('HAPPY\nBIRTHDAY', 0, '#5597ab', 'side', 0, .36, .2)] }],
  ['cool', 'Cool shades', { size: 6, tall: true, items: [pat('cool', 'side', 0, .52, 1.25), dec('hat', 0, 0, .24), ...[...Array(6)].map((_, i) => dec('puff', .36 * Math.sin(i * 1.047), .36 * Math.cos(i * 1.047), .17)), ...[...Array(13)].map((_, i) => dec('puff', .76 * Math.sin(i * .4833), .76 * Math.cos(i * .4833), .175)), txt('Happy Birthday', 4, '#6fb3c2', 'board', 0, 1.28, .2)] }]
];
const FIRST = { ...clone(MODELS[0][2]), board: 'white' }; FIRST.items[1].color = '#d9808f';
let S = { ...clone(BASE), ...FIRST }, imgs = {}, data = {}, sel = null, tab = 'cake', past = [], next = [], nid = 1, ready = false, thumbs = {}, textDraft = { text: 'Happy birthday', font: F(0), color: '#222020', surf: 'top' }, ro = 0;
S.items.forEach(i => i.id = nid++);
const item = () => S.items.find(i => i.id === sel);


let now = JSON.stringify(S);
const pack = () => ({ S, data, nid });
function save() { try { localStorage.setItem('cake-studio-en', JSON.stringify(pack())); } catch { } }
function commit() { const n = JSON.stringify(S); if (n === now) return; past.push(now); if (past.length > 60) past.shift(); now = n; next = []; hist(); save(); }
function hist() { $('undo').disabled = !past.length; $('redo').disabled = !next.length; }
function jump(a, b) { if (!a.length) return; b.push(now); now = a.pop(); S = JSON.parse(now); pickItem(null); Cake3D.set(S, imgs); Cake3D.all(); hist(); draw(); save(); }
$('undo').onclick = () => jump(past, next); $('redo').onclick = () => jump(next, past);
async function restore(d) {
  if (!d?.S?.items) return; S = { ...clone(BASE), ...d.S }; data = d.data || {}; nid = d.nid || 999; now = JSON.stringify(S);
  await Promise.all(Object.entries(data).map(async ([k, u]) => { try { imgs[k] = await load(u); } catch { } }));
}
const load = u => new Promise((r, j) => { const i = new Image(); i.onload = () => r(i); i.onerror = j; i.src = u; });


$('gal').innerHTML = MODELS.map(([f, n], i) => `<li><button data-m="${i}"><img src="${f}.webp" alt="${n} cake" loading="lazy" width="1200" height="1200"><span>${n}<i>Start here</i></span></button></li>`).join('');
$('shapes').innerHTML = [['round', 'Round'], ['heart', 'Heart'], ['rect', 'Rectangle'], ['pudding', 'Pudding']].map(([k, n]) => `<li><button data-shape="${k}"><img src="s-${k}.webp" alt="${n} cake base" loading="lazy" width="800" height="800"><b>${n}</b></button></li>`).join('');
$('shapes').onclick = e => { const b = e.target.closest('[data-shape]'); if (b) { setCake({ shape: b.dataset.shape }); tab = 'cream'; location.hash = 'design'; } };
{ const g = $('gal'), go = d => g.scrollBy({ left: d * (g.firstElementChild.offsetWidth + 16), behavior: 'smooth' }); $('gl').onclick = () => go(-1); $('gr').onclick = () => go(1); g.onkeydown = e => { if (e.key === 'ArrowLeft') go(-1); else if (e.key === 'ArrowRight') go(1); else return; e.preventDefault(); }; }
$('gal').onclick = e => { const b = e.target.closest('[data-m]'); if (b) { useModel(+b.dataset.m); location.hash = 'design'; } };
const useModel = i => { tab = 'cake'; setCake(clone(MODELS[i][2])); };
function setCake(p) { S = { ...clone(BASE), ...p }; S.items.forEach(t => t.id = nid++); pickItem(null); if (ready) { fonts(S.items).then(rebuild); view('front'); draw(); } commit(); }
function rebuild() { Cake3D.set(S, imgs); Cake3D.clearText(); Cake3D.all(); }

const cv = document.createElement('canvas'); cv.id = 'cv'; cv.tabIndex = 0; cv.setAttribute('aria-label', '3D cake. Drag to turn, pinch or scroll to zoom, or use the arrow keys.');
let starting, inDesign = false, seen = true;
function route() {
  const d = location.hash === '#design', was = inDesign; inDesign = d; $('app').hidden = !d; $('home').hidden = d; document.body.style.overflow = d ? 'hidden' : '';
  if (d) start(); if (ready) mount(); if (d) return;
  if (location.hash === '#works') $('works').scrollIntoView(); else if (was || location.hash === '#home') scrollTo(0, 0);
}
const calm = matchMedia('(prefers-reduced-motion:reduce)').matches;
function mount() {
  Cake3D.attach(inDesign ? $('stage') : $('show')); cv.style.touchAction = inDesign ? 'none' : 'pan-y'; Cake3D.spin(inDesign || calm ? 0 : .32); Cake3D.pause(!inDesign && !seen); if (!inDesign) pickItem(null); view('front'); Cake3D.bare(!inDesign); if (!inDesign) { Cake3D.view.tpitch = .3; Cake3D.view.tzoom = .98; Cake3D.view.ty = .35; } else Cake3D.view.ty = 0;
}
addEventListener('hashchange', route);
new IntersectionObserver(e => { seen = e[0].isIntersecting; if (ready && !inDesign) Cake3D.pause(!seen); }).observe($('show'));
document.addEventListener('visibilitychange', () => { if (ready) Cake3D.pause(document.hidden || (!inDesign && !seen)); });
const script = u => new Promise((r, j) => { const s = document.createElement('script'); s.src = u; s.onload = r; s.onerror = j; document.head.append(s); });
function start() { return starting || (starting = begin()); }
async function begin() {
  try {
    const l = document.createElement('link'); l.rel = 'stylesheet'; l.href = 'fonts/fonts.css'; const css = new Promise(r => { l.onload = l.onerror = r; }); document.head.append(l);
    if (!window.THREE) await script('three.min.js?v=912bc7c1'); await script('cake3d.js?v=1375e0b2'); await Promise.race([css, new Promise(r => setTimeout(r, 3000))]); await fonts(S.items);
    const box = inDesign ? $('stage') : $('show'); box.prepend(cv); Cake3D.init(cv); thumbs = Cake3D.thumbs();
    Cake3D.set(S, imgs); Cake3D.all(); ready = true; mount(); draw(); $('wait').hidden = true; const p = $('show').querySelector('img'); p.style.opacity = 0;
  } catch (e) { console.error(e); $('waitt').textContent = 'The 3D view did not open. Refresh the page or try another browser.'; cv.remove(); }
}

async function fonts(list) { let late = false; const t = list.filter(i => i.type === 'text'), all = Promise.all(t.map(i => document.fonts.load(`400 40px ${i.font.split(',')[0]}`, i.text).catch(() => { }))); all.then(() => { if (late && ready) { Cake3D.clearText(); Cake3D.buildItems(); } }); await Promise.race([all, new Promise(r => setTimeout(() => { late = true; r(); }, 2500))]); }


const TABS = [['cake', 'Cake'], ['cream', 'Icing'], ['pic', 'Pictures'], ['text', 'Text'], ['deco', 'Toppers']];
$('tabs').innerHTML = TABS.map(([k, n]) => `<button role="tab" data-t="${k}">${n}</button>`).join('');
$('tabs').onclick = e => { const b = e.target.closest('[data-t]'); if (b) { tab = b.dataset.t; if (tab !== 'text' && item()?.type === 'text') pickItem(null); draw(); $('body').scrollTop = 0; } };
const chips = (k, v, list) => `<div class="row">${list.map(([a, n]) => `<button class="chip" data-k="${k}" data-v="${esc(a)}" aria-pressed="${String(v) === String(a)}">${n}</button>`).join('')}</div>`;
const sws = (k, v, extra = '', list = COLORS) => `<div class="row">${extra}${list.map(([n, c]) => `<button class="sw" style="background:${c}" data-k="${k}" data-v="${c}" aria-label="${n}" aria-pressed="${v === c}"></button>`).join('')}<label class="sw any" aria-label="Custom colour"><input type="color" id="c-${k}" data-k="${k}" value="${/^#/.test(v) ? v : '#f7efe1'}"></label></div>`;
const patThumb = {};
function draw() {
  document.querySelectorAll('#tabs button').forEach(b => b.setAttribute('aria-selected', b.dataset.t === tab)); const it = item(); let h = '';
  if (tab === 'cake') h = `<h3>Shape</h3>${chips('shape', S.shape, [['round', 'Round'], ['rect', 'Rectangle'], ['heart', 'Heart'], ['pudding', 'Pudding']])}<h3>Size</h3>${chips('size', S.size, SIZES.map(s => [s, s + ' in']))}<h3>Height</h3>${chips('tall', S.tall, [[false, 'Regular'], [true, 'Tall']])}<h3>Board</h3>${chips('board', S.board, [['white', 'White'], ['black', 'Black']])}`;
  if (tab === 'cream') h = `<h3>Colour</h3>${sws('color', S.color)}<h3>Finish</h3>${chips('finish', S.finish, [['smooth', 'Smooth'], ['rough', 'Palette knife'], ['coco', 'Coconut']])}<h3>Fade at the base</h3>${sws('color2', S.color2 || '', `<button class="chip" data-k="color2" data-v="" aria-pressed="${!S.color2}">None</button>`)}<h3>Drip</h3>${chips('drip', S.drip.on, [[false, 'None'], ['drip', 'Dripping'], ['cap', 'Cloud cap']])}${S.drip.on ? `<h3>Drip colour</h3>${sws('dripc', S.drip.color)}` : ''}<h3>Bottom border</h3>${chips('bot', S.bot, B)}<h3>Top border</h3>${chips('top', S.top, B)}${S.bot !== 'none' || S.top !== 'none' ? `<h3>Border colour</h3>${sws('borderColor', S.borderColor)}` : ''}<h3>Sprinkles</h3>${chips('scatter', S.scatter, [['none', 'None'], ['hearts', 'Hearts'], ['dots', 'Dots'], ['pearls', 'Pearls'], ['stars', 'Silver stars']])}${/hearts|dots/.test(S.scatter) ? `<h3>Sprinkle colour</h3>${sws('scatterColor', S.scatterColor)}` : ''}`;
  if (tab === 'pic') { for (const k in PAT) patThumb[k] = patThumb[k] || (ready ? Relief.lit(Cake3D.reliefOf({ type: 'pat', name: k }), '#f5f4f2').toDataURL('image/jpeg', .8) : ''); h = `<div class="two"><label class="big" for="file">Upload a photo<span>Turn it into icing</span></label><button class="big" id="pad">Draw it<span>With finger or mouse</span></button></div><input type="file" id="file" accept="image/*" hidden>${it?.type === 'pat' ? `<h3>Picture colour</h3>${sws('icolor', it.color || PAT[it.name].c)}` : ''}<h3>Ready-made pictures</h3><div class="tiles">${Object.keys(PAT).map(k => `<button data-pat="${k}"><img src="${patThumb[k]}" alt="">${PAT[k].name}</button>`).join('')}</div>`; }
  if (tab === 'text') { const t = it?.type === 'text' ? it : textDraft; h = `<h3>${it?.type === 'text' ? 'Editing this text' : 'Your message'}</h3><textarea id="tt" rows="2" maxlength="80" aria-label="Text on the cake">${esc(t.text)}</textarea><h3>Font</h3>${chips('font', t.font, FONTS.map(([n, f]) => [f, n]))}<h3>Colour</h3>${sws('tcolor', t.color, '', [['Black', '#222020'], ['White', '#ffffff'], ['Cherry red', '#c4202b'], ['Pink', '#f0a3b8'], ['Blue', '#5597ab'], ['Cocoa', '#8a5a3a'], ['Gold', '#c79a3e']])}${it?.type === 'text' ? '' : `<h3>Where it goes</h3>${chips('tsurf', t.surf, [['top', 'Top'], ['side', 'Side'], ['board', 'Board']])}<button class="btn red wide" id="tadd">Write it on the cake</button>`}`; }
  if (tab === 'deco') h = `${it?.type === 'deco' ? `<h3>${Cake3D.DECO[it.name].name} colour</h3>${sws('icolor', it.color || Cake3D.DECO[it.name].c)}` : ''}<h3>Tap to add, then drag it into place</h3><div class="tiles">${ready ? Object.entries(Cake3D.DECO).map(([k, d]) => `<button data-deco="${k}"><img src="${thumbs[k]}" alt="">${d.name}</button>`).join('') : ''}</div>`;
  $('body').innerHTML = h;
}
const B = [['none', 'None'], ['shell', 'Shells'], ['puff', 'Puffs'], ['pearl', 'Pearls']];
function apply(k, v, live) {
  if (!ready) return; const it = item(); let items = false;
  if (v === 'false') v = false; if (v === 'true') v = true;
  if (k === 'size') { S.size = +v; items = true; } else if (k === 'drip') { S.drip.on = v; items = true; } else if (k === 'dripc') S.drip.color = v; else if (k === 'color2') S.color2 = v || null;
  else if (k === 'icolor') { it.color = v; Cake3D.buildItems(); if (!live) { commit(); draw(); } return; }
  else if (/^(font|tcolor|tsurf)$/.test(k)) { const t = it?.type === 'text' ? it : textDraft, p = { font: 'font', tcolor: 'color', tsurf: 'surf' }[k]; t[p] = v; if (t === it) fonts([it]).then(() => { Cake3D.clearText(); Cake3D.buildItems(); if (!live) commit(); }); if (!live) draw(); return; }
  else { S[k] = v; items = /shape|tall|finish|borderColor/.test(k); }
  Cake3D.buildCake(); if (k === 'shape') S.items.forEach(Cake3D.fit); if (items) Cake3D.buildItems(); if (!live) { commit(); const y = $('body').scrollTop; draw(); $('body').scrollTop = y; }
}
let liveT;
$('body').addEventListener('click', e => {
  const b = e.target.closest('button'); if (!b || !ready) return; const d = b.dataset;
  if (d.k) apply(d.k, d.v); else if (d.pat) add(pat(d.pat, ...(sideFirst(d.pat) ? ['side', 0, .5] : ['top', 0, 0]), sideFirst(d.pat) ? .95 : .8)); else if (d.deco) add(dec(d.deco, ...spot(), Cake3D.DECO[d.deco].s * .42)); else if (b.id === 'pad') openDraw(); else if (b.id === 'tadd') addText();
});
$('body').addEventListener('input', e => {
  const t = e.target; if (t.type === 'color') { clearTimeout(liveT); liveT = setTimeout(() => apply(t.dataset.k, t.value, true), 60); }
  if (t.id === 'tt') { const it = item(); if (it?.type === 'text') { it.text = t.value || ' '; clearTimeout(liveT); liveT = setTimeout(() => fonts([it]).then(() => { Cake3D.clearText(); Cake3D.buildItems(); commit(); }), 250); } else textDraft.text = t.value; }
});
$('body').addEventListener('change', e => { const t = e.target; if (t.type === 'color') { clearTimeout(liveT); apply(t.dataset.k, t.value); } if (t.id === 'file' && t.files[0]) { openPhoto(t.files[0]); t.value = ''; } });
const sideFirst = k => /face|cool/.test(k);
const spot = () => { const n = S.items.filter(i => i.surf === 'top').length; return n ? [.5 * Math.sin(n * 2.4), .5 * Math.cos(n * 2.4)] : [0, 0]; };
function add(it) { it.id = nid++; if (it.type !== 'deco' && it.surf === 'top') { const free = (a, b) => !S.items.some(o => o.surf === 'top' && Math.hypot(o.a - a, o.b - b) < .38), q = [[0, 0], [0, .55], [-.55, .1], [.55, .1], [0, -.55]].find(p => free(...p)) || [0, .55]; [it.a, it.b] = q; if (q[0] || q[1]) it.size *= it.type === 'text' ? .8 : .6; } it.rot = it.rot || 0; S.items.push(it); Cake3D.buildItems(); if (it.surf === 'side') turnTo(it); else if (it.surf === 'top' && it.type !== 'deco' && Cake3D.view.tpitch < .7) Cake3D.view.tpitch = .85; pickItem(it.id); commit(); }
function turnTo(it) { const v = Cake3D.view, D = Cake3D.dims, P = new THREE.Vector3(), N = new THREE.Vector3(); Cake3D.map('side', it.a * D.L, 1, 0, P, N); const y = -Math.atan2(N.x, N.z); v.tyaw = y + Math.round((v.tyaw - y) / 6.28319) * 6.28319; v.tpitch = Math.min(v.tpitch, .35); }
async function addText() {
  const t = textDraft; if (!t.text.trim()) { $('tt').focus(); return; } await fonts([{ ...t, type: 'text' }]); Cake3D.clearText(); const n = Math.max(...t.text.split('\n').map(l => [...l].reduce((s, c) => s + (c.charCodeAt(0) > 255 ? 1 : .52), 0))), w = { top: 1.45, side: 1.35, board: 2 }[t.surf];
  add(txt(t.text, 0, t.color, t.surf, 0, { top: 0, side: S.drip.on ? .34 : .5, board: 1.27 }[t.surf], Math.min(t.surf === 'board' ? .24 : .36, w / n))); const it = item(); it.font = t.font; if (S.shape === 'heart' && t.surf === 'side') { it.a = .13; } Cake3D.buildItems(); if (it.surf === 'side') turnTo(it); now = JSON.stringify(S); save(); draw();
}


function pickItem(id) { sel = id; if (ready) Cake3D.select(id); const it = item(); $('tool').hidden = !it; Cake3D_ty(!!it); $('hint').hidden = !!it || ro > 2; if (it) { $('tsize').value = Math.log(it.size / lim(it)[0]) / Math.log(lim(it)[1] / lim(it)[0]) * 100; $('trot').value = -it.rot * 57.2958; $('edit').hidden = it.type === 'pat' || it.type === 'deco'; if (it.type === 'text') tab = 'text'; else if (it.type === 'deco') tab = 'deco'; else tab = 'pic'; } draw(); }
function Cake3D_ty(on) { if (ready) { Cake3D.view.ty = on && innerWidth < 900 ? -Cake3D.dims.R * .32 : 0; } }
const lim = it => it.type === 'deco' ? [.05, .6] : it.type === 'text' ? [.08, .7] : [.2, 2.2];
$('tsize').oninput = e => { const it = item(), [a, b] = lim(it); it.size = a * (b / a) ** (e.target.value / 100); Cake3D.moved(it); };
$('trot').oninput = e => { const it = item(); let v = +e.target.value; if (Math.abs(v) < 5) v = 0; it.rot = -v / 57.2958; Cake3D.moved(it); };
$('tsize').onchange = $('trot').onchange = commit;
$('del').onclick = () => { S.items = S.items.filter(i => i.id !== sel); Cake3D.buildItems(); pickItem(null); commit(); };
$('dup').onclick = () => { const c = clone(item()); c.a += c.surf === 'side' ? .08 : .18; delete c.id; add(c); };
$('ok').onclick = () => pickItem(null);
$('edit').onclick = () => { const it = item(); if (it.type === 'photo') openPhoto(null, it); else if (it.type === 'draw') openDraw(it); else { tab = 'text'; draw(); $('tt').focus(); } };


{
  const pts = new Map(); let mode, lx = 0, ly = 0, lt = 0, dx = 0, dy = 0, st = null, moved = 0, id0 = null, last = null;
  cv.addEventListener('pointerdown', e => {
    if (!ready) return; cv.setPointerCapture(e.pointerId); pts.set(e.pointerId, [e.clientX, e.clientY]); const v = Cake3D.view; v.vy = v.vp = 0; v.drag = true; lx = e.clientX; ly = e.clientY; lt = e.timeStamp;
    if (!inDesign) { mode = 'spin'; moved = 0; id0 = null; st = { x: e.clientX, y: e.clientY, yaw: v.tyaw, pitch: v.tpitch }; Cake3D.spin(0); return; }
    if (pts.size === 2) { const [a, b] = [...pts.values()]; if (mode === 'move') commit(); mode = 'pinch'; st = { d: Math.hypot(a[0] - b[0], a[1] - b[1]), z: v.tzoom }; return; }
    moved = 0; id0 = Cake3D.pick(e.clientX, e.clientY); mode = id0 ? 'move' : 'spin'; st = { x: e.clientX, y: e.clientY, yaw: v.tyaw, pitch: v.tpitch };
    if (id0) { const it = S.items.find(i => i.id === id0), p = Cake3D.locate(e.clientX, e.clientY); dx = p && p.surf === it.surf ? it.a - p.a : 0; dy = p && p.surf === it.surf ? it.b - p.b : 0; if (it.surf === 'side') dx -= Math.round(dx); st.surf = it.surf; }
  });
  cv.addEventListener('pointermove', e => {
    if (!pts.has(e.pointerId)) return; pts.set(e.pointerId, [e.clientX, e.clientY]); const v = Cake3D.view;
    if (mode === 'pinch' && pts.size > 1) { const [a, b] = [...pts.values()]; v.tzoom = Math.max(.6, Math.min(3, st.z * Math.hypot(a[0] - b[0], a[1] - b[1]) / st.d)); return; }
    moved = Math.max(moved, Math.hypot(e.clientX - st.x, e.clientY - st.y)); if (moved < 6) return;
    if (mode === 'spin') {
      v.tyaw = st.yaw + (e.clientX - st.x) * .0085; if (inDesign) v.tpitch = Math.max(.08, Math.min(1.5, st.pitch + (e.clientY - st.y) * .006));
      const d = e.timeStamp - lt; if (d > 0) { const c = (n, o) => Math.max(-.012, Math.min(.012, o * .6 + n * .4)); v.vy = c((e.clientX - lx) * .0085 / d, v.vy); v.vp = inDesign ? c((e.clientY - ly) * .006 / d, v.vp) : 0; lx = e.clientX; ly = e.clientY; lt = e.timeStamp; }
    }
    else if (mode === 'move') { const x = e.clientX, y = e.clientY; last = () => {
      const it = S.items.find(i => i.id === id0); if (!it) return; if (sel !== id0) pickItem(id0); const top = it.type === 'deco' && Cake3D.DECO[it.name].top, p = Cake3D.locate(x, y); if (!p || (top && p.surf === 'side')) return; const same = p.surf === st.surf; it.surf = p.surf; it.a = p.a + (same ? dx : 0); it.b = p.b + (same ? dy : 0); if (it.surf === 'side') it.b = Math.max(.05, Math.min(.95, it.b)); Cake3D.moved(it); }; Cake3D.each(() => { const f = last; last = null; if (f) f(); }); }
  });
  const up = e => { if (!pts.delete(e.pointerId)) return; const v = Cake3D.view; if (pts.size) { mode = null; return; } v.drag = false; if (mode !== 'spin' || calm || e.timeStamp - lt > 70) v.vy = v.vp = 0; if (!inDesign) { mode = null; setTimeout(() => { if (!inDesign && !v.drag && !calm) Cake3D.spin(.32); }, 1600); return; } if (last) { last(); last = null; } if (moved < 6 && mode && mode !== 'pinch') pickItem(id0); else if (mode === 'move') commit(); if (mode === 'spin' && moved > 6 && ++ro > 2) $('hint').hidden = true; mode = null; };
  cv.addEventListener('pointerup', up); cv.addEventListener('pointercancel', up);
  cv.addEventListener('wheel', e => { if (!inDesign) return; e.preventDefault(); const v = Cake3D.view; v.tzoom = Math.max(.6, Math.min(3, v.tzoom * Math.exp(-e.deltaY * .0015))); }, { passive: false });
  cv.addEventListener('keydown', e => { const v = Cake3D.view, k = { ArrowLeft: () => v.tyaw -= .2, ArrowRight: () => v.tyaw += .2, ArrowUp: () => v.tpitch = Math.min(1.5, v.tpitch + .12), ArrowDown: () => v.tpitch = Math.max(.08, v.tpitch - .12), '+': () => view('in'), '=': () => view('in'), '-': () => view('out'), Delete: () => sel && $('del').click(), Backspace: () => sel && $('del').click() }[e.key]; if (k) { e.preventDefault(); k(); } });
}
function view(k) { const v = Cake3D.view; v.vy = v.vp = 0; if (k === 'front') { v.tyaw = Math.round(v.tyaw / 6.28319) * 6.28319; v.tpitch = .42; v.tzoom = 1; } if (k === 'top') { v.tyaw = Math.round(v.tyaw / 6.28319) * 6.28319; v.tpitch = 1.45; v.tzoom = 1; } if (k === 'in') v.tzoom = Math.min(3, v.tzoom * 1.25); if (k === 'out') v.tzoom = Math.max(.6, v.tzoom / 1.25); }
$('views').onclick = e => { const b = e.target.closest('button'); if (b) view(b.dataset.v); };
document.querySelectorAll('dialog [data-close]').forEach(b => b.onclick = () => b.closest('dialog').close());


let P, PI, PE, pt;
async function openPhoto(file, it) {
  try {
    if (file) { const u = URL.createObjectURL(file), i = await load(u), k = Math.min(1, 640 / Math.max(i.naturalWidth, i.naturalHeight)), c = Relief.mk(Math.round(i.naturalWidth * k), Math.round(i.naturalHeight * k)); c.getContext('2d').drawImage(i, 0, 0, c.width, c.height); URL.revokeObjectURL(u); const id = 'p' + Date.now().toString(36), png = /png|webp|gif/.test(file.type); data[id] = c.toDataURL(png ? 'image/png' : 'image/jpeg', .86); imgs[id] = c; PI = id; PE = null; P = { mode: 'cream', shape: 'circle', zoom: 1, px: 0, py: 0, k: 10, detail: .7, outline: true, cut: false, tol: .4, frame: 'none' }; }
    else { PE = it.id; PI = it.img; P = clone(it.p); }
  } catch { tab = 'pic'; draw(); $('body').insertAdjacentHTML('afterbegin', '<p class="err">That photo would not open. Try a JPG or PNG.</p>'); return; }
  form(); $('pd').showModal(); prev();
}
function form() {
  const rg = (id, n, v, a, b, s) => `<label for="${id}">${n}</label><input type="range" id="${id}" min="${a}" max="${b}" step="${s}" value="${v}">`;
  $('pf').innerHTML = `<label>Make it</label>${chips('mode', P.mode, [['cream', 'Icing'], ['line', 'Line art'], ['print', 'Printed photo']])}<label>Outline shape</label>${chips('shape', P.shape, [['circle', 'Round'], ['heart', 'Heart'], ['square', 'Square'], ['free', 'Uncropped']])}${P.shape === 'free' ? '' : `<label>Frame</label>${chips('frame', P.frame, [['none', 'None'], ['silver', 'Silver beads'], ['pearl', 'Pearls'], ['cream', 'Icing beads']])}`}${rg('p-zoom', 'Photo size', P.zoom, .5, 3.5, .02)}${P.mode === 'print' ? '' : rg('p-detail', 'Detail', P.detail, 0, 1, .05)}${P.mode === 'cream' ? rg('p-k', 'Number of icing colours', P.k, 3, 16, 1) + `<label>Outline</label>${chips('outline', P.outline, [[true, 'Yes'], [false, 'None']])}` : ''}<label>Remove a plain background</label>${chips('cut', P.cut, [[false, 'Keep'], [true, 'Remove']])}${P.cut ? rg('p-tol', 'Removal strength', P.tol, 0, 1, .05) : ''}`;
}
function prev() { clearTimeout(pt); pt = setTimeout(() => { const R = Relief.photo(imgs[PI], P), c = $('pc').getContext('2d'); c.drawImage(Relief.lit(R), 0, 0, 420, 420); }, 20); }
$('pf').onclick = e => { const b = e.target.closest('[data-k]'); if (!b) return; const v = b.dataset.v; P[b.dataset.k] = v === 'true' ? true : v === 'false' ? false : v; if (b.dataset.k === 'mode') { if (v === 'print' && P.frame === 'none') P.frame = 'silver'; if (v === 'line') { P.shape = 'free'; P.frame = 'none'; } if (v === 'cream' && P.shape === 'free' && !P.cut) P.shape = 'circle'; } if (P.shape === 'free') P.frame = 'none'; form(); prev(); };
$('pf').oninput = e => { P[e.target.id.slice(2)] = +e.target.value; prev(); };
{ let g; const c = $('pc'); c.onpointerdown = e => { c.setPointerCapture(e.pointerId); g = [e.clientX, e.clientY, P.px, P.py]; }; c.onpointermove = e => { if (!g) return; const w = c.clientWidth; P.px = Math.max(-1.5, Math.min(1.5, g[2] + (e.clientX - g[0]) / w)); P.py = Math.max(-1.5, Math.min(1.5, g[3] + (e.clientY - g[1]) / w)); const x = c.getContext('2d'); x.fillStyle = '#f5f4f2'; x.fillRect(0, 0, 420, 420); x.drawImage(Relief.crop(imgs[PI], P, 420), 0, 0); }; c.onpointerup = c.onpointercancel = () => { if (g) prev(); g = null; }; }
$('pok').onclick = () => { $('pd').close(); const p = clone(P); if (PE) { const it = S.items.find(i => i.id === PE); it.p = p; Cake3D.buildItems(); pickItem(PE); commit(); } else add({ type: 'photo', img: PI, p, surf: 'top', a: 0, b: 0, size: 1.15, rot: 0 }); };


let ST = [], DE = null, dcol = '#222020', dw = .03;
const dcols = [['Black', '#222020'], ['White', '#fffaf0'], ['Red', '#c4202b'], ['Pink', '#f0a3b8'], ['Yellow', '#f5c94a'], ['Orange', '#ef8e54'], ['Green', '#8fbf7f'], ['Blue', '#7fafc6'], ['Purple', '#b39ad0'], ['Cocoa', '#a9764f']];
function openDraw(it) { DE = it?.id || null; ST = it ? clone(it.strokes) : []; dform(); $('dd').showModal(); paint(); }
function dform() { $('df').innerHTML = `<label>Icing colour</label>${sws('dcol', dcol, '', dcols)}<label for="dw">Thickness</label><input type="range" id="dw" min="0.012" max="0.13" step="0.002" value="${dw}"><div class="row"><button class="chip" id="dun">Undo</button><button class="chip" id="dcl">Clear</button></div><p class="err" id="de" role="alert"></p>`; }
function paint(raw) {
  const x = $('dc').getContext('2d'); x.fillStyle = '#f5f4f2'; x.fillRect(0, 0, 600, 600);
  if (ST.length && !raw) { x.drawImage(Relief.lit(Cake3D.reliefOf({ type: 'draw', strokes: ST }), '#f5f4f2'), 0, 0, 600, 600); return; }
  if (!ST.length) { x.fillStyle = '#6f6a66'; x.font = '26px Arial,sans-serif'; x.textAlign = 'center'; x.fillText('Draw here', 300, 308); }
}
{ let s; const c = $('dc'), at = e => { const r = c.getBoundingClientRect(); return [+((e.clientX - r.left) / r.width).toFixed(3), +((e.clientY - r.top) / r.height).toFixed(3)]; }, x = c.getContext('2d');
  c.onpointerdown = e => { c.setPointerCapture(e.pointerId); if (!ST.length) paint(), x.fillStyle = '#f5f4f2', x.fillRect(0, 0, 600, 600); s = { c: dcol, w: dw, p: [at(e)] }; ST.push(s); seg(); };
  const seg = () => { const p = s.p, a = p[p.length - 2] || p[0], b = p[p.length - 1]; x.strokeStyle = s.c; x.lineWidth = s.w * 600; x.lineCap = 'round'; x.beginPath(); x.moveTo(a[0] * 600, a[1] * 600); x.lineTo(b[0] * 600 + .1, b[1] * 600); x.stroke(); };
  c.onpointermove = e => { if (!s) return; for (const q of e.getCoalescedEvents?.() || [e]) { const p = at(q), l = s.p[s.p.length - 1]; if (Math.hypot(p[0] - l[0], p[1] - l[1]) > .004) { s.p.push(p); seg(); } } };
  c.onpointerup = c.onpointercancel = () => { if (s) { s = null; paint(); $('de').textContent = ''; } }; }
$('df').onclick = e => { const b = e.target.closest('button'); if (!b) return; if (b.dataset.k) { dcol = b.dataset.v; dform(); } if (b.id === 'dun') { ST.pop(); paint(); } if (b.id === 'dcl') { ST = []; paint(); } };
$('df').oninput = e => { if (e.target.id === 'dw') dw = +e.target.value; if (e.target.type === 'color') dcol = e.target.value; };
$('dok').onclick = () => { if (!ST.length) { $('de').textContent = 'Nothing drawn yet. Add a few strokes first.'; return; } $('dd').close(); if (DE) { const it = S.items.find(i => i.id === DE); it.strokes = clone(ST); Cake3D.buildItems(); pickItem(DE); commit(); } else add({ type: 'draw', strokes: clone(ST), surf: 'top', a: 0, b: 0, size: 1.3, rot: 0 }); };

const nm = { round: 'round', rect: 'rectangle', heart: 'heart', pudding: 'pudding shape', smooth: 'smooth', rough: 'palette knife', coco: 'coconut', shell: 'shells', puff: 'puffs', pearl: 'pearls', hearts: 'Hearts', dots: 'Dots', pearls: 'Pearls', stars: 'Silver stars', drip: 'Dripping', cap: 'Cloud cap', top: 'Top', side: 'Side', board: 'Board', cream: 'icing', line: 'line art', print: 'printed' };
const cn = c => (COLORS.find(q => q[1] === c)?.[0].toLowerCase()) || c;
function spec() {
  const c = {}; S.items.forEach(i => { const n = i.type === 'text' ? `text “${i.text.replace(/\n/g, ' / ')}”` : i.type === 'photo' ? `photo (${nm[i.p.mode]})` : i.type === 'draw' ? 'drawing' : i.type === 'pat' ? PAT[i.name].name.toLowerCase() + ' picture' : Cake3D.DECO[i.name].name.toLowerCase(), k = `${nm[i.surf]}: ${n}`; c[k] = (c[k] || 0) + 1; });
  return [['Base', `${S.size} inch ${nm[S.shape]}${S.tall ? ', tall' : ''}`], ['Icing', `${cn(S.color)}${S.color2 ? ' fading to ' + cn(S.color2) : ''}, ${nm[S.finish]}`], ...(S.drip.on ? [['Drip', `${nm[S.drip.on]}, ${cn(S.drip.color)}`]] : []), ...(S.bot !== 'none' || S.top !== 'none' ? [['Borders', [S.bot !== 'none' && 'bottom ' + nm[S.bot], S.top !== 'none' && 'top ' + nm[S.top]].filter(Boolean).join(', ') + ', ' + cn(S.borderColor)]] : []), ...(S.scatter !== 'none' ? [['Sprinkles', nm[S.scatter]]] : []), ['Board', S.board === 'white' ? 'white' : 'black'], ...(S.items.length ? [['Decoration', Object.entries(c).map(([k, n]) => k + (n > 1 ? ` ×${n}` : '')).join('; ')]] : [])];
}
let blob;
$('done').onclick = async () => {
  if (!ready) return; pickItem(null); const rows = spec(), W = 1080, m = Relief.mk(8, 8).getContext('2d'), ff = '-apple-system,"Helvetica Neue",Arial,sans-serif'; m.font = `32px ${ff}`;
  const lines = rows.map(([k, v]) => { const o = ['']; for (const w of v.split(' ')) { const t = o[o.length - 1]; if (t && m.measureText(t + ' ' + w).width > 760) o.push(w); else o[o.length - 1] = t ? t + ' ' + w : w; } return [k, o]; }), hs = lines.reduce((s, l) => s + l[1].length * 46 + 14, 0);
  const c = Relief.mk(W, 1510 + hs + 60), x = c.getContext('2d'); x.fillStyle = '#ffffff'; x.fillRect(0, 0, W, c.height); x.drawImage(Cake3D.shot({ yaw: 0, pitch: .42 }, 1080, 860), 0, 130); x.drawImage(Cake3D.shot({ yaw: 0, pitch: 1.45 }, 538, 500), 0, 994); x.drawImage(Cake3D.shot({ yaw: Math.PI, pitch: .42 }, 538, 500), 542, 994);
  x.fillStyle = '#171514'; x.font = `600 44px ${ff}`; x.fillText('Cake Studio', 48, 82); x.font = `26px ${ff}`; for (const [t, a, b] of [['Front', 24, 176], ['Top', 24, 1040], ['Back', 566, 1040]]) { x.fillStyle = '#6f6a66'; x.fillText(t, a, b); }
  x.fillStyle = '#fff'; x.fillRect(0, 1494, W, c.height); let y = 1560; for (const [k, o] of lines) { x.font = `32px ${ff}`; x.fillStyle = '#6f6a66'; x.fillText(k, 48, y); x.fillStyle = '#171514'; o.forEach(l => { x.fillText(l, 270, y); y += 46; }); y += 14; }
  $('oi').src = c.toDataURL('image/jpeg', .9); blob = await new Promise(r => c.toBlob(r, 'image/jpeg', .9)); $('od').showModal();
};
$('osave').onclick = () => { const a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = 'my-cake.jpg'; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 9000); };

const boot = async () => { let l; try { l = JSON.parse(localStorage.getItem('cake-studio-en')); } catch { } try { await restore(l); } catch { } draw(); route(); if (document.readyState === 'complete') setTimeout(start, 200); else addEventListener('load', () => setTimeout(start, 200)); };
window.CakeStudio = { MODELS, setCake };
boot();
}
