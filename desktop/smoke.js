'use strict';
// npm test: the real wallpaper on the real desktop, with a throwaway save. Takes about 15 seconds.
const fs = require('fs'), path = require('path');
const wait = (ms) => new Promise((r) => setTimeout(r, ms));
const until = async (f, ms = 8000) => { for (const t = Date.now(); Date.now() - t < ms; await wait(100)) { const v = await f(); if (v) return v; } return false; };
module.exports = async (x) => {
  let bad = 0; const check = (name, ok, info = '') => { if (!ok) bad++; console.log(ok ? 'PASS' : 'FAIL', name, info); };
  const shot = async (w, n) => { if (process.env.PEBBLE_CAPTURE) fs.writeFileSync(path.join(process.env.PEBBLE_CAPTURE, n + '.png'), (await w.webContents.capturePage()).toPNG()); };
  try {
    const js = (w, s) => w.webContents.executeJavaScript(s);
    await until(() => x.wall?.isVisible() && x.win32.attached(x.wall.getNativeWindowHandle(), x.parent));
    check('the town sits in the layer behind the icons', x.win32.attached(x.wall.getNativeWindowHandle(), x.parent));
    const r = x.win32.where(x.wall.getNativeWindowHandle()), a = x.area();
    check('it fills the screen exactly', r.left === a.x && r.top === a.y && r.right === a.x + a.width && r.bottom === a.y + a.height, JSON.stringify([r, a]));
    const inner = await js(x.wall, '[innerWidth * devicePixelRatio, innerHeight * devicePixelRatio].map(Math.round)');
    check('no border is left around the picture', Math.abs(inner[0] - a.width) <= 1 && Math.abs(inner[1] - a.height) <= 1, inner.join(' x '));
    await until(() => js(x.wall, "Boolean(localStorage.getItem('pebblewick.v1'))"));
    check('the town is backed up', await until(() => fs.existsSync(path.join(x.app.getPath('userData'), 'backups', 'original.json'))), 'first save kept');
    check('the desktop app hears the weather and the paper', await until(() => x.news?.weather && x.news.title && Number(x.news.edition) > 0), JSON.stringify(x.news));
    check('only the scene shows', await js(x.wall, "['header', '#desk', '#dev', '#hits', '#error'].every((q) => !document.querySelector(q).offsetParent) && document.querySelector('#scene').getBoundingClientRect().width >= innerWidth"));
    const grab = "(() => { const c = document.querySelector('#scene').getContext('2d'); return [...c.getImageData(0, 900, 1920, 180).data].reduce((h, v) => (h * 31 + v) | 0, 7); })()";
    await js(x.wall, 'window.asleep = false'); const one = await js(x.wall, grab); await wait(700);
    const rate = await js(x.wall, 'new Promise((ok) => { let n = 0; const f = () => { n++; requestAnimationFrame(f); }; f(); setTimeout(() => ok(n), 1000); })');
    check('Windows really shows its frames (about 1 a second means it is not on screen)', rate > 20, rate + ' a second');
    const cost = await js(x.wall, 'pebblewick.cost()'); check('a frame is cheap', cost < 25, cost.toFixed(1) + ' ms, 12 times a second');   // stays above the next line: a second pixel read moves the canvas off the graphics card
    check('the water moves', one !== await js(x.wall, grab)); await shot(x.wall, 'wall');
    for (const [h, n] of [[10, 'wall-day'], [23, 'wall-night']]) { await js(x.wall, `document.querySelector('#hour').value = '${h === 10 ? 10 : 23}'; void 0`); await wait(2600); await shot(x.wall, n); }
    await js(x.wall, 'pebblewick.weather("rain")'); await wait(300); await shot(x.wall, 'wall-rain');
    const day = await js(x.wall, 'pebblewick.day()'); const t0 = Date.now(); await js(x.wall, 'window.asleep = false; pebblewick.ago(2)'); await until(async () => await js(x.wall, 'pebblewick.day()') >= day + 2, 4000); const took = Date.now() - t0;
    check('two missed mornings bring two papers, once', await js(x.wall, 'pebblewick.day()') === day + 2 && (await wait(600), await js(x.wall, 'pebblewick.day()')) === day + 2, took + ' ms');
    x.openTown('post'); await until(() => x.town && !x.town.webContents.isLoading()); await wait(900);
    check('the Post opens in its own window with the same day', await js(x.town, "!document.querySelector('#paper').hidden && !document.querySelector('#dev').offsetParent") && await js(x.town, 'pebblewick.day()') === day + 2); await shot(x.town, 'post');
    const t1 = Date.now(); await js(x.wall, 'window.asleep = false; pebblewick.ago(1)'); check('a new edition reaches the open window', await until(async () => await js(x.town, 'pebblewick.day()') === day + 3, 4000), Date.now() - t1 + ' ms, asleep ' + await js(x.wall, 'window.asleep'));
    x.town.close(); await wait(300); check('closing it leaves the wallpaper', !!x.wall && !x.town);
    const p = x.parent; x.closeWall(); check('turning it off leaves the desktop layer in place', !x.wall && x.win32.IsWindow(p));
  } catch (e) { bad++; console.log('FAIL', e.stack); }
  console.log(bad ? bad + ' FAILED' : 'ALL PASSED'); x.app.exit(bad ? 1 : 0);
};
