// Makes the narration on this computer with the open Kokoro voice model. No account, no upload.
// node narration/speak.cjs [speed] [id,id]
const path = require('path'), fs = require('fs');
const { KokoroTTS } = require(require.resolve('kokoro-js', { paths: [path.join(__dirname, '../.cache/tts')] }));
(async () => {
  const { voice, lines } = JSON.parse(fs.readFileSync(path.join(__dirname, 'script.json'), 'utf8'));
  const speed = Number(process.argv[2] || 0.92), only = process.argv[3]?.split(',');
  const tts = await KokoroTTS.from_pretrained('onnx-community/Kokoro-82M-v1.0-ONNX', { dtype: 'fp32', device: 'cpu' });
  const out = path.join(__dirname, 'voice'); fs.mkdirSync(out, { recursive: true });
  let total = 0;
  for (const line of lines) {
    if (only && !only.includes(line.id)) continue;
    const audio = await tts.generate(line.say || line.text, { voice, speed: line.speed || speed });
    await audio.save(path.join(out, line.id + '.wav'));
    total += audio.audio.length / audio.sampling_rate;
    console.log(line.id, (audio.audio.length / audio.sampling_rate).toFixed(2));
  }
  console.log('total', total.toFixed(1));
})();
