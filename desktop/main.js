'use strict';
// Pebblewick on the desktop: the town behind the icons, a tray icon, and the town window with the newspaper.
// The wallpaper page owns the save; the town window only reads it.
const { app, BrowserWindow, Tray, Menu, screen, powerMonitor, ipcMain } = require('electron');
const path = require('path');
const win32 = require('./win32');
const backup = require('./backup');
const breakwater = require('./breakwater');

const SMOKE = process.argv.includes('--smoke'), root = app.isPackaged ? path.join(process.resourcesPath, 'town') : path.join(__dirname, '..'), page = path.join(root, 'app/index.html'), icon = path.join(root, 'app/pebblewick.ico');
if (SMOKE) app.setPath('userData', path.join(app.getPath('temp'), 'pebblewick-smoke-' + process.pid));
app.commandLine.appendSwitch('disable-features', 'CalculateNativeWinOcclusion');   // it takes a window behind the icons for a hidden one
let wall = null, parent = null, town = null, tray = null, watch = null, asleep = false, locked = false, wanted = true, warned = false;

const web = { contextIsolation: true, sandbox: true, nodeIntegration: false, backgroundThrottling: false };
const area = () => { const d = screen.getPrimaryDisplay(); return screen.dipToScreenRect(null, d.bounds); };      // shortcut: main screen only, add one window per display if asked
function guard(w) {
  w.webContents.setWindowOpenHandler(() => ({ action: 'deny' }));
  w.webContents.on('will-navigate', (e) => e.preventDefault());
}

function openWall() {
  if (wall || !wanted) return;
  parent = win32.layer();
  if (!parent) return failed();
  const w = wall = new BrowserWindow({ ...screen.getPrimaryDisplay().bounds, frame: false, thickFrame: false, hasShadow: false, show: false, focusable: false, skipTaskbar: true, resizable: false, backgroundColor: '#10364c', title: 'Pebblewick wallpaper', webPreferences: { ...web, preload: path.join(__dirname, 'preload.js') } });
  guard(w); asleep = false;
  w.on('closed', () => { if (wall === w) wall = null; });                          // Explorer restarting takes it along; the watch brings it back
  w.webContents.on('render-process-gone', () => w.destroy());
  w.once('ready-to-show', () => {
    if (w.isDestroyed()) return;
    if (!win32.attach(w.getNativeWindowHandle(), parent, area())) { w.destroy(); return failed(); }
    w.showInactive();                                                              // Electron must do the showing itself, or it never starts drawing
    win32.attach(w.getNativeWindowHandle(), parent, area());
  });
  w.loadFile(page, { query: { view: 'wall' } });
}
function failed() {
  if (warned) return;                                                              // Explorer may only be restarting, so keep trying but say it once
  warned = true; tray?.displayBalloon({ title: 'Pebblewick', content: 'The town cannot reach the desktop yet. It will keep trying.' });
}
function closeWall() { const w = wall; wall = null; w?.destroy(); if (parent) win32.repaint(parent); tell(); }

function openTown(screenName) {
  if (town) { town.show(); town.focus(); }
  else {
    const wa = screen.getPrimaryDisplay().workAreaSize;
    const w = town = new BrowserWindow({ width: Math.min(1168, wa.width), height: Math.min(780, wa.height), minWidth: 480, minHeight: 400, icon, title: 'Pebblewick', backgroundColor: '#583034', autoHideMenuBar: true, webPreferences: web });
    guard(w); w.on('closed', () => { town = null; }); w.loadFile(page, { query: { view: 'town' } });
  }
  const go = () => town?.webContents.executeJavaScript(`location.hash = '${screenName}'`);
  if (town.webContents.isLoading()) town.webContents.once('did-finish-load', go); else go();
}

function show(on) { wanted = on; if (on) openWall(); else closeWall(); }

// ---- the Breakwater dock, when it runs: it hears the weather and may ask for the paper or for the town to show or hide
let dock = null, news = null, told = '';
function tell(fresh) {
  if (!dock?.live || !news) return;
  const now = { phase: news.phase, weather: news.weather, palette: news.phase === 'night' ? 'night' : 'day', display: String(screen.getPrimaryDisplay().id), paused: asleep, shown: !!wall && wanted }, key = JSON.stringify(now);
  if (fresh || key !== told) { told = key; dock.send('world.changed', now); }
  if (fresh || news.edition !== tell.edition) { tell.edition = news.edition; dock.send('post.ready', { edition: news.edition, title: news.title }); }
}
function asked(m) {
  if (m.type !== 'scene.request') return;
  let result = 'unavailable';                                                      // scenes never touch the town's clock or weather
  if (m.open === 'post') { openTown('post'); result = 'accepted'; } else if (m.toggle === true) { show(!wanted); result = 'accepted'; }
  dock.send('scene.reply', { corr: String(m.corr).slice(0, 64), result }); tell();
}
function hear(e, text) {
  if (!wall || e.sender !== wall.webContents) return;
  try { const n = JSON.parse(text), s = (v) => String(v ?? '').slice(0, 80); news = { phase: s(n.phase), weather: s(n.weather), edition: s(n.edition), title: s(n.title) }; tell(); } catch { /* not ours */ }
}

function menu() {
  const start = app.getLoginItemSettings(login()).openAtLogin;
  return Menu.buildFromTemplate([
    { label: 'Read today’s Post', click: () => openTown('post') },
    { label: 'Open town', click: () => openTown('town') },
    { type: 'separator' },
    { label: 'Show on the desktop', type: 'checkbox', checked: wanted, click: () => show(!wanted) },
    { label: 'Start with Windows', type: 'checkbox', checked: start, click: () => app.setLoginItemSettings({ ...login(), openAtLogin: !start }) },
    { type: 'separator' },
    { label: 'Quit', click: () => app.quit() },
  ]);
}
const login = () => ({ path: process.execPath, args: app.isPackaged ? [] : [`"${__dirname}"`] });

/** Copies the town out of the page's storage: the first save for good, then the first of each day. */
let kept = '';
function keep() {
  const day = new Date().toLocaleDateString('sv');
  if (kept === day || !wall || wall.isDestroyed() || wall.webContents.isLoading()) return;
  kept = day;
  wall.webContents.executeJavaScript("localStorage.getItem('pebblewick.v1')")
    .then((raw) => { if (!backup(path.join(app.getPath('userData'), 'backups'), raw, day)) kept = ''; })
    .catch((e) => { kept = ''; console.error('backup failed', e); });
}

function check() {
  keep();
  if (!wanted) return;
  if (wall && !wall.isDestroyed() && wall.isVisible() && !win32.IsWindow(parent)) { const w = wall; wall = null; w.destroy(); }
  if (!wall) return openWall();
  const rest = locked || win32.covered(area());
  if (rest !== asleep && !wall.webContents.isLoading()) { asleep = rest; tell(); wall.webContents.executeJavaScript(`window.asleep = ${rest}`).catch(() => {}); }
}

if (!SMOKE && !app.requestSingleInstanceLock()) app.quit();
else {
  app.setAppUserModelId('pebblewick.town');
  app.on('second-instance', () => { wanted = true; openWall(); openTown('town'); });
  app.on('window-all-closed', () => {});                                           // the tray keeps the town running
  app.on('before-quit', () => { clearInterval(watch); dock?.close(); wanted = false; if (wall) closeWall(); });
  app.whenReady().then(() => {
    tray = new Tray(icon); tray.setToolTip('Pebblewick');
    tray.on('click', () => openTown('post')); tray.on('right-click', () => tray.popUpContextMenu(menu()));
    powerMonitor.on('lock-screen', () => { locked = true; }); powerMonitor.on('unlock-screen', () => { locked = false; });
    screen.on('display-metrics-changed', () => { if (wall) win32.attach(wall.getNativeWindowHandle(), parent, area()); });
    ipcMain.on('world', hear); openWall(); watch = setInterval(check, 1000);
    if (!SMOKE) dock = breakwater.connect({ source: 'pebblewick', hello: () => tell(true), message: asked });
    if (SMOKE) require('./smoke')({ app, win32, openTown, closeWall, area, get wall() { return wall; }, get town() { return town; }, get parent() { return parent; }, get news() { return news; } });
  });
}
