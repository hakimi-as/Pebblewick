// Where people are and why. No drawing, no DOM; state is plain JSON.
const L = typeof LAYOUT != 'undefined' ? LAYOUT : require('./layout.js');
const HOMES = Object.fromEntries(L.residents.list.map(r => [r.id, r.home]));
const IDS_ = Object.keys(HOMES);
const INN = HOMES.tilda;

const phaseAt = h => h < 6 || h >= 22 ? 'bed' : h < 8 ? 'morning' : h >= 12 && h < 14 ? 'lunch' : h >= 18 ? 'evening' : 'work';
const isNight = h => h < 6 || h >= 19;
// The Post comes out at 7 each morning: this number goes up by one at that moment, in local time.
const editionDay = d => Math.floor((d.getTime() - d.getTimezoneOffset() * 60000) / 864e5 - 7 / 24);
const upper = y => y < 600;
// lower street steps up onto the pier between x 1570 and 1590
const groundY = (x, up) => up ? 458 : x <= 1570 ? 838 : x >= 1590 ? 820 : 838 - (x - 1570) * .9;

function route(from, to) {
  const P = (x, y, how) => ({ x, y, how });
  const down = upper(from.y) && !upper(to.y), up = !upper(from.y) && upper(to.y);
  const along = (a, b, isUp) => isUp ? [] : [[1570, 838], [1590, 820]]
    .filter(([x]) => x > Math.min(a, b) && x < Math.max(a, b))
    .sort((p, q) => a < b ? p[0] - q[0] : q[0] - p[0]).map(([x, y]) => P(x, y));
  if (down) return [P(964, 458), P(1063, 513, 'stair'), P(937, 609, 'stair'), P(897, 838, 'hidden'), ...along(897, to.x, false), P(to.x, to.y)];
  if (up) return [...along(from.x, 897, false), P(897, 838), P(937, 609, 'hidden'), P(1063, 513, 'stair'), P(964, 458, 'stair'), P(to.x, to.y)];
  return [...along(from.x, to.x, upper(to.y)), P(to.x, to.y)];
}

const newActors = () => Object.fromEntries(IDS_.map((id, i) =>
  [id, { x: HOMES[id][0], y: HOMES[id][1], dir: 1, route: [], wait: i * 1.7, inside: false, enter: false, phase: '' }]));

// Where to go next. S supplies friendships so companions follow the story.
function plan(S, id, phase, rand) {
  const friend = IDS_.filter(b => b != id).sort((a, b) => S.rel[id][b] - S.rel[id][a])[0];
  const at = ([x, y], dx, enter, wait) => {
    const nx = Math.max(64, Math.min(upper(y) ? 1730 : 1860, x + dx));
    return { x: nx, y: groundY(nx, upper(y)), enter, wait };
  };
  const jit = n => (rand() - .5) * n;
  if (phase == 'bed' && !(id == 'wick' && rand() < .7)) return at(HOMES[id], 0, true, 30);
  if (phase == 'lunch') return at(INN, jit(560), rand() < .3, 8 + rand() * 10);
  if (phase == 'evening') return at(HOMES[friend], 45 + jit(30), rand() < .2, 10 + rand() * 12);
  if (id == 'pim') return at(HOMES[IDS_[Math.floor(rand() * IDS_.length)]], jit(60), false, 2 + rand() * 4);
  const r = rand();
  return at(HOMES[id], r < .25 ? 0 : jit(r < .85 ? 140 : 500), r < .25, 4 + rand() * 9);
}

function step(S, a, id, phase, dt, rand) {
  const changed = a.phase != phase;
  if (!a.route.length) {
    a.wait -= dt;
    if (a.wait > 0 && !changed) return;
    const g = plan(S, id, phase, rand);
    a.phase = phase; a.enter = g.enter; a.wait = g.wait;
    if (a.inside && g.enter && Math.abs(g.x - a.x) < 1 && g.y == a.y) return;
    a.inside = false; a.route = route(a, g);
  }
  let left = 55 * dt;
  while (a.route.length && left > 0) {
    const p = a.route[0], d = Math.hypot(p.x - a.x, p.y - a.y);
    if (Math.abs(p.x - a.x) > 1) a.dir = p.x < a.x ? -1 : 1;
    if (d <= left) { a.x = p.x; a.y = p.y; left -= d; a.route.shift(); if (!a.route.length) a.inside = a.enter; }
    else { a.x += (p.x - a.x) / d * left; a.y += (p.y - a.y) / d * left; left = 0; }
  }
}

// Reduced motion: no walking, appear at the destination.
function jump(a) {
  const end = a.route[a.route.length - 1];
  if (end) { a.x = end.x; a.y = end.y; a.route = []; a.inside = a.enter; }
}

// sim.js keeps no damage record, so tie one to the storm's day.
function damageAfter(prev, S, paper) {
  const s = S.wx == 'storm' && paper.e.find(e => e.h.startsWith('Storm takes'));
  if (s) return { who: s.who[0], d: S.day };
  return prev && S.day - prev.d < 2 ? prev : null;
}

const goosePresent = (S, goose) => !(goose == 'prize' && S.crime && S.crime.v == 'odo');

// Frozen picture for an issue: everyone outdoors, plus the lead story's people at their doors.
function snapshot(S, actors, paper, damage, night) {
  const lead = paper.e[0].who;
  return {
    night, damage: damage && damage.who,
    geese: L.goose.instances.filter(g => goosePresent(S, g.id)).map(g => g.id),
    people: IDS_.flatMap((id, i) => {
      const a = actors[id];
      if (lead.includes(id)) return [[id, HOMES[id][0] + lead.indexOf(id) * 40, HOMES[id][1], 1]];
      return a.inside || a.route.length && a.route[0].how ? [] : [[id, a.x, a.y, a.dir]];
    })
  };
}

if (typeof module != 'undefined') module.exports = { editionDay, phaseAt, isNight, route, newActors, plan, step, jump, damageAfter, goosePresent, snapshot, HOMES };
