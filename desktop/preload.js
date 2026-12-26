'use strict';
// The page tells the desktop app about its weather and paper. One way only: nothing here reaches into the page.
const { ipcRenderer } = require('electron');
addEventListener('pebblewick:world', (e) => { if (typeof e.detail === 'string' && e.detail.length < 2000) ipcRenderer.send('world', e.detail); });
