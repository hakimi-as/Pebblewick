const assert = require('assert');
const T = require('./town.js');
const { newTown, dayPasses } = require('../preview/sim.js');

// cross-street routes use the stairs and hide behind the bakery, both ways
const down = T.route({ x: 200, y: 458 }, { x: 200, y: 838 });
assert.deepStrictEqual(down.map(p => p.how || ''), ['', 'stair', 'stair', 'hidden', '']);
const up = T.route({ x: 200, y: 838 }, { x: 200, y: 458 });
assert.deepStrictEqual(up.map(p => p.how || ''), ['', 'hidden', 'stair', 'stair', '']);
assert.strictEqual(T.route({ x: 1500, y: 838 }, { x: 1700, y: 820 }).length, 3); // pier corner

// only a theft from Odo removes only the prize goose
assert(!T.goosePresent({ crime: { v: 'odo' } }, 'prize'));
assert(T.goosePresent({ crime: { v: 'odo' } }, 'g2'));
assert(T.goosePresent({ crime: { v: 'fenn' } }, 'prize'));

// walking a whole day: feet end on a street, bedtime puts people indoors
const S = newTown(7); dayPasses(S);
const A = T.newActors();
for (const phase of ['work', 'lunch', 'evening', 'bed'])
  for (let i = 0; i < 4000; i++) for (const id in A) T.step(S, A[id], id, phase, .1, Math.random);
for (const id in A) if (id != 'wick') {
  assert(A[id].inside, id + ' should be in bed');
  assert.strictEqual(A[id].x, T.HOMES[id][0]);
}

// indoor people are left out of the picture unless they are the lead story
A.pim.inside = true; A.pim.route = [];
assert(!T.snapshot(S, A, { e: [{ who: [] }] }, null, false).people.some(p => p[0] == 'pim'));
assert.strictEqual(T.snapshot(S, A, { e: [{ who: ['pim'] }] }, null, false).people.filter(p => p[0] == 'pim').length, 1);

// storm damage appears on the storm's day and is repaired two days later
let damage = null, storms = 0;
for (let i = 0; i < 300; i++) {
  const p = dayPasses(S), before = damage;
  damage = T.damageAfter(damage, S, p);
  if (S.wx == 'storm') { storms++; assert.strictEqual(damage.d, S.day); assert(T.HOMES[damage.who]); }
  else if (before && S.day - before.d >= 2) assert.strictEqual(damage, null);
}
assert(storms > 0);
console.log('town ok');

// one edition a day, at 7 in the morning
const ed = (d, h, m = 0) => T.editionDay(new Date(2026, 11, d, h, m));
assert.strictEqual(ed(23, 7), ed(23, 6, 59) + 1);
assert.strictEqual(ed(23, 23), ed(24, 6));
assert.strictEqual(ed(26, 8), ed(23, 8) + 3);
