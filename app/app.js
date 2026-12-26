// Drawing, saving and the two screens. The story moves on by itself at 7 each morning; "Next day" (developer bar) also advances it.
(() => {
const KEY = 'pebblewick.v1';
const view = new URLSearchParams(location.search).get('view') || ''; // 'wall' and 'town' come from ../desktop; the wallpaper owns the save
if (view) document.body.classList.add(view);
const $ = q => document.querySelector(q);
const reduced = matchMedia('(prefers-reduced-motion: reduce)');
const el = (tag, text, cls) => { const e = document.createElement(tag); if (text) e.textContent = text; if (cls) e.className = cls; return e; };

const img = {};
const srcs = ['world/day', 'world/night', 'world/bakery-day', 'world/bakery-night',
  ...IDS.map(i => 'actors/' + i), 'actors/goose',
  ...['boat', 'debris', 'ladder', 'cat-sit', 'cat-sleep'].map(n => 'props/' + n)];
const loaded = Promise.all(srcs.map(s => new Promise((ok, no) => {
  const i = img[s] = new Image(); i.onload = ok; i.onerror = () => no(Error('Missing picture: assets/' + s + '.png')); i.src = 'assets/' + s + '.png';
})));

const fail = t => { $('#error').textContent = t; $('#error').hidden = false; };
let G, canSave = view != 'town';
function load() {
  try {
    const raw = localStorage.getItem(KEY);
    if (raw) { const g = JSON.parse(raw); if (!g.S.papers.length || !g.actors) throw 1; return g; }
  } catch {
    canSave = false; // never write over a save we could not read
    fail('The saved town could not be read, so nothing will be saved this session. Your save is left as it was.');
  }
  return null;
}
function save() {
  if (!canSave) return;
  try { localStorage.setItem(KEY, JSON.stringify(G)); }
  catch { fail('The town could not be saved. Free some browser storage and keep this window open.'); }
}

const hourNow = () => $('#hour').value === '' ? new Date().getHours() : +$('#hour').value;

function publish() {
  const P = dayPasses(G.S);
  G.damage = damageAfter(G.damage, G.S, P);
  G.scenes[P.d] = snapshot(G.S, G.actors, P, G.damage, isNight(hourNow()));
  for (const d in G.scenes) if (!G.S.papers.some(p => p.d == d)) delete G.scenes[d];
  save();
}

// Mornings that passed since the last paper, away or not. Long absences are capped so the town does not race ahead.
function morning() {
  if (!canSave) return;
  const today = editionDay(new Date()), missed = today - (G.edition ?? today);
  if (G.edition == today) return;
  G.edition = today;
  if (missed <= 0) return save(); // first run, or the clock went back
  for (let i = 0; i < Math.min(missed, 14); i++) publish();
  desk(); if (!$('#paper').hidden) paper(G.S.papers.length - 1);
}

function sprite(c, name, frame, size, feet, draw, x, y, dir) {
  const k = draw[0] / size[0];
  c.save(); c.translate(Math.round(x), Math.round(y)); c.scale(dir, 1);
  c.drawImage(img[name], frame * size[0], 0, size[0], size[1], -feet[0] * k, -feet[1] * k, draw[0], draw[1]);
  c.restore();
}
const prop = (c, id) => { const p = LAYOUT.props.find(p => p.id == id); c.drawImage(img['props/' + id], ...p.xywh); };

// One scene, one coordinate system: the live town and every printed picture use this.
function compose(c, v) {
  const R = LAYOUT.residents, Ge = LAYOUT.goose, when = v.night ? 'night' : 'day';
  c.imageSmoothingEnabled = false;
  c.drawImage(img['world/' + when], 0, 0);
  if (v.t) behind(c, v, img['world/' + when]);
  const dim = v.night ? 'brightness(.72) saturate(.85)' : 'none';
  c.filter = dim;
  prop(c, 'boat');
  if (v.damage) prop(c, 'debris');
  const person = p => sprite(c, 'actors/' + p.id, p.frame, R.frame, R.feet, R.drawSize, p.x, p.y, p.dir);
  v.people.filter(p => p.stair).forEach(person);
  c.filter = 'none';
  c.drawImage(img['world/bakery-' + when], ...LAYOUT.stairs.topLeft);
  c.filter = dim;
  if (v.damage) {
    if (v.damage == 'tilda') prop(c, 'ladder');
    else { const [x, y] = HOMES[v.damage], h = y < 600 ? 170 : 230; c.drawImage(img['props/ladder'], x + 22, y - h, h / 2, h); }
  }
  prop(c, v.night ? 'cat-sleep' : 'cat-sit');
  [...v.people.filter(p => !p.stair).map(p => ({ y: p.y, draw: () => person(p) })),
   ...v.geese.map(g => ({ y: g.y, draw: () => sprite(c, 'actors/goose', g.frame, Ge.frame, Ge.feet, Ge.drawSize, g.x, g.y, g.dir) }))]
    .sort((a, b) => a.y - b.y).forEach(o => o.draw());
  c.filter = 'none';
  if (v.t) inFront(c, v);
}

// The living parts of the scenery: only in the live view (v.t), never in printed pictures. Drawn in 3 px blocks to match the art.
const wave = (n, k = 0) => (Math.sin(n * 127.1 + k * 311.7) * 43758.5453 % 1 + 1) % 1; // fixed pseudo-random
const block = (c, x, y, w, h, color, a) => { c.globalAlpha = a; c.fillStyle = color; c.fillRect(Math.round(x / 3) * 3, Math.round(y / 3) * 3, w, h); c.globalAlpha = 1; };
function behind(c, v, bg) {
  const now = new Date(), still = reduced.matches, turn = (a, r, w) => { c.lineWidth = w; c.beginPath(); c.moveTo(765, 170); c.lineTo(765 + r * Math.sin(a), 170 - r * Math.cos(a)); c.stroke(); };
  c.fillStyle = v.night ? '#ffe9a8' : '#fff3d6'; c.beginPath(); c.arc(765, 170, 16, 0, 7); c.fill(); // the town hall clock tells the real time
  c.strokeStyle = '#3a2430'; c.lineCap = 'round'; turn((now.getHours() % 12 + now.getMinutes() / 60) * Math.PI / 6, 10, 4); turn(now.getMinutes() * Math.PI / 30, 16, 3);
  if (still) return;
  for (let y = 930; y < 1080; y += 6) { // reflections sway more toward the viewer
    const off = Math.round((Math.sin(v.t * 1.1 + y * .11) + Math.sin(v.t * .6 - y * .05)) * (y - 915) / 55) * 3;
    if (off) c.drawImage(bg, 0, y, 1920, 6, off, y, 1920, 6);
  }
  if (v.night) [[921, 37], [682, 26], [1343, 26], [54, 61], [1527, 24], [607, 92], [279, 73]].forEach(([x, y], i) => {
    const a = Math.max(0, Math.sin(v.t * (.5 + .2 * wave(i)) + i * 2)) ** 3; block(c, x - 9, y, 21, 3, '#fff', a * .8); block(c, x, y - 9, 3, 21, '#fff', a * .8);
  });
  [[440, 474], [803, 506], [92, 528], [1104, 572]].slice(0, v.night ? 2 : 4).forEach(([x, y], i) => { // chimney smoke
    for (let j = 0; j < 7; j++) { const p = (v.t * .11 + j / 7 + i * .37) % 1, s = 6 + 3 * Math.floor(p * 5); block(c, x + 40 * p + 8 * Math.sin(p * 7 + i), y - 85 * p, s, s, v.night ? '#8f86b5' : '#fff', .5 * (1 - p)); }
  });
}
function inFront(c, v) {
  if (reduced.matches) return;
  const g = c.createRadialGradient(299, 748, 4, 299, 748, 80), glow = .3 + .12 * Math.sin(v.t * 9) + .1 * Math.sin(v.t * 13.7); // the forge
  g.addColorStop(0, '#ffb040'); g.addColorStop(1, '#ff802000'); c.globalAlpha = glow; c.fillStyle = g; c.fillRect(219, 668, 160, 160); c.globalAlpha = 1;
  for (let j = 0; j < 16; j++) { // blossom
    const n = v.t * (.05 + .03 * wave(j)) + wave(j, 1), p = n % 1, k = Math.floor(n); block(c, 960 + 170 * wave(j, 2 + k) + 210 * p, 270 + 60 * wave(j, 3 + k) + 170 * p + 10 * Math.sin(p * 14 + j), 6, 3 + 3 * (Math.floor(v.t * 3 + j) % 2), j % 3 ? '#ff8fc4' : '#ffc1de', Math.min(1, 6 * p, 5 - 5 * p) * .95);
  }
  if (v.wx == 'rain' || v.wx == 'storm') {
    c.globalAlpha = v.wx == 'storm' ? .34 : .2; c.fillStyle = '#16264a'; c.fillRect(0, 0, 1920, 1080); c.globalAlpha = 1;
    const n = v.wx == 'storm' ? 260 : 150, slant = v.wx == 'storm' ? .35 : .12;
    for (let j = 0; j < n; j++) { const y = (v.t * (700 + 300 * wave(j)) + 1140 * wave(j, 1)) % 1140 - 40; block(c, (2100 * wave(j, 2) - slant * y + 1920) % 1920, y, 3, 18 + 9 * (j % 3), '#cfe4ff', .35); }
    for (let j = 0; j < 40; j++) { const q = v.t * 2.2 + wave(j, 5), k = Math.floor(q), s = 6 + 12 * (q % 1); block(c, 1920 * wave(j, k), 940 + 130 * wave(j, k + 9), s, 3, '#dcecff', .5 * (1 - q % 1)); }
  }
}

const geeseAt = (ids, t) => LAYOUT.goose.instances.filter(g => ids.includes(g.id)).map((g, i) => {
  const moving = !reduced.matches && t > 0, s = Math.sin(t / 5 + i * 2);
  return { x: g.feet[0] + (moving ? s * 30 : 0), y: g.feet[1], dir: moving && Math.cos(t / 5 + i * 2) < 0 ? -1 : 1, frame: moving ? LAYOUT.goose.walk[Math.floor(t * LAYOUT.goose.fps) % 4] : LAYOUT.goose.idle };
});

function liveView(t) {
  const people = [];
  for (const id of IDS) {
    const a = G.actors[id], how = a.route[0]?.how;
    if (a.inside || how == 'hidden') continue;
    people.push({ id, x: a.x, y: a.y, dir: a.dir, stair: how == 'stair', frame: a.route.length ? Math.floor(t * LAYOUT.residents.fps) % 4 : LAYOUT.residents.idle });
  }
  const geese = geeseAt(LAYOUT.goose.instances.filter(g => goosePresent(G.S, g.id)).map(g => g.id), t);
  return { t, wx: G.S.wx, night: isNight(hourNow()), damage: G.damage?.who, people, geese };
}
const printed = s => ({ night: s.night, damage: s.damage, geese: geeseAt(s.geese, 0),
  people: s.people.map(([id, x, y, dir]) => ({ id, x, y, dir, frame: LAYOUT.residents.idle })) });

function picture(canvas, scene) {
  const full = el('canvas'); full.width = 1920; full.height = 1080;
  compose(full.getContext('2d'), printed(scene));
  const [x, y, w, h] = LAYOUT.view10.leadCrop;
  canvas.getContext('2d').drawImage(full, x, y, w, h, 0, 0, canvas.width, canvas.height);
}

// Real buttons over each actor: mouse, keyboard and screen readers without hit-test maths.
const hits = {};
for (const id of IDS) {
  const b = hits[id] = el('button'); b.setAttribute('aria-label', PEOPLE[id].f + ', ' + PEOPLE[id].job);
  b.title = PEOPLE[id].f;
  b.onclick = () => {
    $('#note').replaceChildren(el('h3', PEOPLE[id].f), el('div', PEOPLE[id].job), el('div', G.S.mem[id][0]?.t || 'Nothing in the paper yet.'));
    $('#note').hidden = false;
  };
  $('#hits').append(b);
}
function placeHits() {
  for (const id of IDS) {
    const a = G.actors[id], b = hits[id];
    b.hidden = a.inside || a.route[0]?.how == 'hidden';
    b.style.cssText = `left:${a.x / 19.2}%;top:${a.y / 10.8}%;width:3.4%;height:8%`;
  }
}

let shown;
function desk() {
  const P = G.S.papers.at(-1);
  $('#day').textContent = 'DAY ' + G.S.day;
  $('#lead .meta').textContent = 'ISSUE ' + P.d + ' · ' + P.wx.toUpperCase();
  $('#lead h2').textContent = P.e[0].h;
  picture($('#photo canvas'), G.scenes[P.d]);
  const id = IDS[Math.floor(Math.random() * IDS.length)];
  $('#thought img').src = 'assets/portraits/' + id + '.png';
  $('#thought b').textContent = PEOPLE[id].f;
  $('#thought span').textContent = PEOPLE[id].job;
  $('#thought p').textContent = G.S.mem[id][0]?.t || 'A quiet week so far.';
}

function paper(i) {
  shown = i;
  const P = G.S.papers[i], lead = P.e[0], a = $('article');
  const head = el('header', 'The Pebblewick Post'), rule = el('div', '', 'rule');
  rule.append(el('span', 'NO. ' + P.d), el('span', 'AGNES INKWELL, EDITOR'), el('span', P.wx.toUpperCase()));
  const fig = el('figure'), scene = G.scenes[P.d];
  if (scene) { const c = el('canvas'); c.id = 'pic'; c.width = 1060; c.height = 306; picture(c, scene); fig.append(c, el('figcaption', 'The town, as it stood when we went to press.')); }
  else if (lead.who[0]) { const m = el('img'); m.src = 'assets/portraits/' + lead.who[0] + '.png'; m.alt = PEOPLE[lead.who[0]].f; fig.append(m, el('figcaption', PEOPLE[lead.who[0]].f)); }
  const story = el('div', '', 'story'); story.append(el('p', lead.b), fig);
  const more = el('div', '', 'more');
  for (const s of P.e.slice(1, 4)) { const d = el('div'); d.append(el('h3', s.h), el('div', s.b)); more.append(d); }
  a.replaceChildren(head, rule, el('h2', lead.h), story, more, el('p', P.ads.join('   •   ')));
  $('#prev').hidden = i == 0;
  $('#next').hidden = i == G.S.papers.length - 1;
}

function screen(name) {
  $('#town').hidden = name != 'town'; $('#paper').hidden = name != 'post';
  $('#navTown').toggleAttribute('aria-current', name == 'town');
  $('#navPost').toggleAttribute('aria-current', name == 'post');
  if (name == 'post') paper(G.S.papers.length - 1);
}

function fullView(on) { $('#world').classList.toggle('full', on); $('#desk').hidden = on; $('#navTown').textContent = on ? 'Leave full view' : 'Town'; }

$('#navTown').onclick = () => { fullView(false); screen('town'); };
$('#navPost').onclick = $('#read').onclick = $('#photo').onclick = () => screen('post');
$('#full').onclick = () => fullView(true);
$('#prev').onclick = () => paper(shown - 1);
$('#next').onclick = () => paper(shown + 1);
$('#nextDay').onclick = () => { publish(); desk(); if (!$('#paper').hidden) paper(G.S.papers.length - 1); };
addEventListener('keydown', e => {
  if (e.key != 'Escape') return;
  if (!$('#note').hidden) $('#note').hidden = true;
  else { fullView(false); screen('town'); }
});
addEventListener('pagehide', save);
document.addEventListener('visibilitychange', () => { if (document.hidden) save(); });

// ../desktop: which screen to show, and news from the wallpaper's town
const fromHash = () => { if (['town', 'post'].includes(location.hash.slice(1))) { fullView(false); screen(location.hash.slice(1)); history.replaceState(null, '', location.pathname + location.search); } };
addEventListener('storage', e => {
  if (view != 'town' || e.key != KEY || !e.newValue) return;
  const n = JSON.parse(e.newValue), news = n.S.day != G.S.day;
  G = { ...n, actors: G.actors };
  if (news) { desk(); if (!$('#paper').hidden) paper(G.S.papers.length - 1); }
});

loaded.then(() => {
  const ctx = $('#scene').getContext('2d');
  G = load();
  if (!G) { G = { S: newTown(Date.now()), actors: newActors(), damage: null, scenes: {} }; publish(); }
  morning(); desk(); screen('town'); fromHash(); addEventListener('hashchange', fromHash);
  if (view) window.pebblewick = { day: () => G.S.day, ago: n => { G.edition -= n; }, weather: w => { G.S.wx = w; }, // used by ../desktop/smoke.js
    cost: () => { const t = performance.now(); for (let i = 0; i < 20; i++) compose(ctx, liveView(performance.now() / 1000)); ctx.getImageData(0, 0, 1, 1); return (performance.now() - t) / 20; } };
  let told = ''; // ../desktop passes this on to the Breakwater dock
  const tell = phase => { const now = JSON.stringify({ phase: isNight(hourNow()) ? 'night' : phase == 'morning' ? 'sunrise' : phase == 'evening' ? 'sunset' : 'day', weather: G.S.wx, edition: String(G.edition), title: G.S.papers.at(-1).e[0].h }); if (now != told) dispatchEvent(new CustomEvent('pebblewick:world', { detail: told = now })); };
  const other = el('canvas'); other.width = 1920; other.height = 1080;
  let night, duskAt = -1e9; // the two backgrounds differ slightly, so cross-fade instead of cutting
  let last = performance.now(), drawn = 0, saved = last;
  requestAnimationFrame(function frame(now) {
    requestAnimationFrame(frame);
    if (window.asleep && drawn || now - drawn < 80) return; // about 12 frames a second, none while a full-screen window hides the wallpaper
    morning();
    const dt = Math.min(.25, (now - last) / 1000); last = drawn = now;
    const phase = phaseAt(hourNow());
    if (view == 'wall') tell(phase);
    for (const id of IDS) { step(G.S, G.actors[id], id, phase, dt, Math.random); if (reduced.matches) jump(G.actors[id]); }
    if (!$('#town').hidden) {
      const v = liveView(now / 1000), left = 1 - (now - duskAt) / 2000;
      if (night !== undefined && v.night != night) duskAt = now;
      const old = v.night != night && night !== undefined ? 1 : left;
      night = v.night;
      compose(ctx, v);
      if (old > 0) {
        compose(other.getContext('2d'), { ...v, night: !v.night });
        ctx.globalAlpha = old; ctx.drawImage(other, 0, 0); ctx.globalAlpha = 1;
      }
      placeHits();
    }
    if (now - saved > 5000) { save(); saved = now; }
  });
}).catch(e => fail(e.message));
})();
