// The listener: a separate process that exists only while a new song is being judged, so the app stays light. It turns
// 10 s of sound into 512 numbers (LAION CLAP, audio half) and the numbers into odds for each style. Nothing leaves this
// computer. In: { id, pcm: Float32Array 48 kHz mono }. Out: { id, e, p } or { id, error }.
const fs = require('fs'), path = require('path');
const dir = path.join(__dirname, '../assets/ai'), Mel = require('./mel.js');
const out = (m) => process.parentPort.postMessage(m);
let model = null;
async function load() {
  const ort = require('onnxruntime-web/wasm');
  ort.env.wasm.numThreads = 1;                               // slower but polite
  return { ort, run: await ort.InferenceSession.create(fs.readFileSync(path.join(dir, 'listener.onnx')), { executionProviders: ['wasm'] }) };
}
process.parentPort.on('message', async ({ data: { id, pcm } }) => {
  try {
    model = model || load(); const { ort, run } = await model;
    const o = await run.run({ [run.inputNames[0]]: new ort.Tensor('float32', Mel.melspec(pcm), [1, 1, Mel.FRAMES, Mel.BANDS]) }), v = o[run.outputNames[0]].data;
    let n = 0; for (const x of v) n += x * x; n = Math.sqrt(n);
    out({ id, e: Array.from(v, (x) => x / n) });
  } catch (e) { model = null; out({ id, error: e.message }); }
});
