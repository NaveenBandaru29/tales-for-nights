// Reads the finished mix with a local speech model, to prove that the voice stays clear over the music.  node check-mix.cjs mix.wav [offset]
const path = require('path'), fs = require('fs');
const { pipeline } = require(require.resolve('@huggingface/transformers', { paths: [path.join(__dirname, '../.cache/tts')] }));
(async () => {
  const asr = await pipeline('automatic-speech-recognition', 'Xenova/whisper-base.en', { dtype: 'fp32', device: 'cpu' });
  const raw = fs.readFileSync(process.argv[2]), at = raw.indexOf('data') + 8;
  const pcm = Float32Array.from({ length: Math.floor((raw.length - at) / 4) }, (_, i) => raw.readFloatLE(at + i * 4));
  const r = await asr(pcm, { return_timestamps: true, chunk_length_s: 30, stride_length_s: 4 });
  for (const c of r.chunks) console.log((c.timestamp[0] + Number(process.argv[3] ?? 0)).toFixed(1), c.text.trim());
})();
