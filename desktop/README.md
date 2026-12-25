# Pebblewick on the desktop

The town as a live wallpaper behind the desktop icons, with a tray icon and the newspaper in its own window.

- Install: `npm run dist` builds `dist/Pebblewick-Setup-<version>.exe`. For development, `npm start` here. Quit from the tray icon.
- Tray icon: left-click opens today's Post; right-click has the town window, show or hide the wallpaper, start with Windows, and quit.
- A new paper comes out at 7 each morning. Missed mornings are caught up, at most 14.
- Drawing stops while a maximised or full-screen window hides the wallpaper, and while the screen is locked.
- Test: `npm test` (puts the real wallpaper up for a few seconds, with a throwaway save).
- Files: `win32.js` (the layer behind the icons), `main.js` (windows, tray), `smoke.js` (live checks). The town itself is `../app`.
- Not built: the strip, settings, sound, more than one screen.
