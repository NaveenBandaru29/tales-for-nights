// Writes the narration as subtitles.  node subtitles.mjs out.srt
import { readFileSync, writeFileSync } from 'node:fs';
import { voice } from './remotion/edit.mjs';
const { lines } = JSON.parse(readFileSync(new URL('./narration/script.json', import.meta.url)));
const words = JSON.parse(readFileSync(new URL('./narration/words.json', import.meta.url)));
const time = (s) => new Date(s * 1000).toISOString().slice(11, 23).replace('.', ',');
const cues = [];
for (const [id, at] of voice) {
  const { text } = lines.find((line) => line.id === id), { length } = words[id];
  // Long lines become two or more cues, cut at a sentence end and timed by their share of the letters.
  const parts = text.match(/[^.!?]+[.!?]+/g).reduce((all, s) => { const last = all[all.length - 1]; if (last && (last + s).length <= 78) all[all.length - 1] = last + s; else all.push(s.trim()); return all; }, []);
  let t = at; for (const part of parts) { const end = t + (length * part.length) / parts.join('').length; cues.push([t, end, part.trim()]); t = end; }
}
writeFileSync(process.argv[2], cues.map(([a, b, text], i) => `${i + 1}\n${time(a)} --> ${time(b)}\n${text}\n`).join('\n'));
