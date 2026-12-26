// Reads the narration back with a local speech model: checks the words and gives their times.
const path = require('path'), fs = require('fs');
const root = path.join(__dirname, '../.cache/tts');
const { pipeline } = require(require.resolve('@huggingface/transformers', { paths: [root] }));
(async () => {
  const asr = await pipeline('automatic-speech-recognition', 'Xenova/whisper-base.en', { dtype: 'fp32', device: 'cpu' });
  const { lines } = JSON.parse(fs.readFileSync(path.join(__dirname, 'script.json'), 'utf8'));
  const only = process.argv[2]?.split(','), file = path.join(__dirname, 'words.json');
  const out = fs.existsSync(file) ? JSON.parse(fs.readFileSync(file, 'utf8')) : {};
  for (const { id, text } of lines) {
    if (only && !only.includes(id)) continue;
    const raw = fs.readFileSync(path.join(__dirname, 'voice', id + '.wav'));
    const at = raw.indexOf('data') + 8, isFloat = raw.readUInt16LE(20) === 3, size = isFloat ? 4 : 2, rate = raw.readUInt32LE(24);
    const all = Float32Array.from({ length: Math.floor((raw.length - at) / size) }, (_, i) => (isFloat ? raw.readFloatLE(at + i * 4) : raw.readInt16LE(at + i * 2) / 32768));
    const n = Math.floor((all.length * 16000) / rate);
    const pcm = Float32Array.from({ length: n }, (_, i) => { const p = (i * rate) / 16000, k = Math.floor(p); return all[k] + ((all[k + 1] ?? 0) - all[k]) * (p - k); });
    const result = await asr(pcm, { return_timestamps: 'word' });
    out[id] = { length: all.length / rate, words: result.chunks.map((c) => [c.text.trim(), c.timestamp[0], c.timestamp[1]]) };
    const clean = (s) => s.toLowerCase().replace(/[^a-z ]/g, '').replace(/\s+/g, ' ').trim();
    console.log(id, clean(result.text) === clean(text) ? 'same' : `HEARD: ${result.text}`);
  }
  fs.writeFileSync(file, JSON.stringify(out));
})();
