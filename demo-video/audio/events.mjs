// Lists what is heard: every click and key of the recordings at its film second, and the scene changes.  node audio/events.mjs
import { readFileSync, writeFileSync } from 'node:fs';
import { endOf, shots, timeOf } from '../remotion/edit.mjs';
const typing = { library: [[106, 165]], talk1: [[290, 535]], talk2: [[150, 300]], signup: [[70, 370]], write: [[88, 190], [262, 390], [660, 780], [850, 995]], guest: [[135, 238], [325, 452], [650, 870]], queue: [[632, 735]] };
const list = [['page', 36.35], ['whoosh', 28.2, 1], ['whoosh', 45.95, -1], ['whoosh', 48.65, 1], ['whoosh', 54.85, 1], ['paper', 59.8], ['whoosh', 62.95, 1], ['whoosh', 78.35, -1], ['whoosh', 108.6, 1], ['whoosh', 117.5, -1], ['whoosh', 131.55, 1], ['whoosh', 156.6, 1], ['whoosh', 160.6, -1]];
for (const shot of shots) {
  const log = JSON.parse(readFileSync(new URL(`../footage/${shot.take}.json`, import.meta.url)));
  const seg = endOf(shot.seg, log.cursor.length);
  if (!shot.bare) for (const f of log.clicks) { const t = timeOf(seg, f); if (t !== null) list.push(['click', +t.toFixed(3)]); }
  for (const [a, b] of typing[shot.take] ?? []) {
    const from = timeOf(seg, a), to = timeOf(seg, b);
    if (from === null || to === null) { console.log('typing is cut:', shot.take, a, b); continue; }
    for (let t = from, i = 0; t < to; i++, t += 0.075 + 0.03 * Math.abs(Math.sin(i * 7.3))) list.push(['key', +t.toFixed(3)]);
  }
}
const saved = { write: 1228, queue: 787, guest: 1146 };
for (const [take, f] of Object.entries(saved)) { const shot = shots.find((s) => s.take === take); list.push(['chime', +(timeOf(shot.seg, f) + 0.25).toFixed(3)]); }
writeFileSync(new URL('./events.js', import.meta.url), `const EV=${JSON.stringify(list.sort((a, b) => a[1] - b[1]))};`);
console.log(list.length, 'sounds,', list.filter((x) => x[0] === 'click').map((x) => x[1]).join(' '));
