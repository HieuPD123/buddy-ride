// Sound as the listening model wants it: 10 s at 48 kHz -> 1001 frames of 64 mel bands in dB (the CLAP front end).
(function (root) {
  const SR = 48000, N = 1024, HOP = 480, BANDS = 64, LEN = 480000, FRAMES = 1 + LEN / HOP, BINS = N / 2 + 1;
  const toMel = (f) => (f < 1000 ? f * 3 / 200 : 15 + Math.log(f / 1000) * 27 / Math.log(6.4)), toHz = (m) => (m < 15 ? m * 200 / 3 : 1000 * Math.exp((m - 15) * Math.log(6.4) / 27));
  const win = Float64Array.from({ length: N }, (_, i) => 0.5 - 0.5 * Math.cos(2 * Math.PI * i / N));
  const filters = (() => {                                   // triangular, equal area
    const lo = toMel(50), hi = toMel(14000), p = Array.from({ length: BANDS + 2 }, (_, i) => toHz(lo + (hi - lo) * i / (BANDS + 1))), out = [];
    for (let b = 0; b < BANDS; b++) { const w = []; let from = -1; for (let k = 0; k < BINS; k++) { const f = k * SR / 2 / (BINS - 1), v = Math.max(0, Math.min((f - p[b]) / (p[b + 1] - p[b]), (p[b + 2] - f) / (p[b + 2] - p[b + 1]))) * 2 / (p[b + 2] - p[b]); if (v > 0) { if (from < 0) from = k; w.push(v); } } out.push([Math.max(0, from), Float64Array.from(w)]); }
    return out;
  })();
  const cos = Float64Array.from({ length: N / 2 }, (_, i) => Math.cos(2 * Math.PI * i / N)), sin = Float64Array.from({ length: N / 2 }, (_, i) => -Math.sin(2 * Math.PI * i / N));
  const rev = Uint16Array.from({ length: N }, (_, i) => { let r = 0; for (let b = 0; b < 10; b++) r |= ((i >> b) & 1) << (9 - b); return r; });
  function fft(re, im) {
    for (let s = 2; s <= N; s <<= 1) { const h = s >> 1, st = N / s; for (let i = 0; i < N; i += s) for (let k = 0; k < h; k++) { const c = cos[k * st], d = sin[k * st], a = i + k, b = a + h, x = re[b] * c - im[b] * d, y = re[b] * d + im[b] * c; re[b] = re[a] - x; im[b] = im[a] - y; re[a] += x; im[a] += y; } }
  }
  function melspec(audio) {                                  // Float32Array, mono, 48 kHz; repeated or cut to 10 s
    // always the same loudness, whatever the volume slider says
    let e2 = 0; for (let i = 0; i < audio.length; i++) e2 += audio[i] * audio[i]; const gain = 0.15 / Math.max(1e-5, Math.sqrt(e2 / audio.length)), dB = 20 * Math.log10(gain);
    const n = audio.length, at = (i) => { if (i < 0) i = -i; if (i >= LEN) i = 2 * LEN - 2 - i; return n >= LEN ? audio[i] : i < Math.floor(LEN / n) * n ? audio[i % n] : 0; };
    const out = new Float32Array(FRAMES * BANDS), re = new Float64Array(N), im = new Float64Array(N), pw = new Float64Array(BINS);
    for (let f = 0; f < FRAMES; f++) {
      const s = f * HOP - N / 2; for (let i = 0; i < N; i++) { const r = rev[i]; re[r] = at(s + i) * win[i]; im[r] = 0; }
      fft(re, im); for (let k = 0; k < BINS; k++) pw[k] = re[k] * re[k] + im[k] * im[k];
      for (let b = 0; b < BANDS; b++) { const [k0, w] = filters[b]; let e = 0; for (let i = 0; i < w.length; i++) e += w[i] * pw[k0 + i]; out[f * BANDS + b] = Math.max(-100, 10 * Math.log10(Math.max(1e-20, e)) + dB); }
    }
    return out;
  }
  root.Mel = { melspec, SR, LEN, FRAMES, BANDS };
  if (typeof module !== 'undefined') module.exports = root.Mel;
})(typeof window !== 'undefined' ? window : globalThis);
