'use strict';
// Town backups as plain files: original.json for good, then the first save of each of the newest 14 days.
const fs = require('fs'), path = require('path');
module.exports = (dir, raw, day, keep = 14) => {
  let g; try { g = JSON.parse(raw); } catch { return false; }
  if (!g?.S?.papers?.length || !g.actors) return false;                              // the page's own test for a usable town
  fs.mkdirSync(dir, { recursive: true });
  for (const f of ['original.json', day + '.json'].map((n) => path.join(dir, n))) if (!fs.existsSync(f)) { fs.writeFileSync(f + '.tmp', raw); fs.renameSync(f + '.tmp', f); }
  for (const f of fs.readdirSync(dir).filter((n) => /^\d{4}-\d\d-\d\d\.json$/.test(n)).sort().slice(0, -keep)) fs.unlinkSync(path.join(dir, f));
  return true;
};
