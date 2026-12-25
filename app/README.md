# Pebblewick, first playable build (town window + newspaper)

Run: open `index.html` in Edge or Chrome (from PowerShell: `start C:\Users\user\Pebblewick\app\index.html`). Offline, no install.
Test: `node town.test.js`

- Story rules are `../preview/sim.js`, unchanged.
- A new day comes at 7 each morning; "Next day" (developer bar) skips ahead. "Time of day" previews the daily routine.
- The town saves in that browser's local storage.
- Live wallpaper: see `../desktop`.
- Not built: strip, letters, archives, investigation, settings, museum, sound.
