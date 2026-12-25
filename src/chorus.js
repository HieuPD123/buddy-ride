// Hears the chorus in the music itself. Twice a second it sums up what is playing: loudness, bass, treble, drums, voice
// and harmony. A chorus is a stretch that is clearly fuller than the song so far and arrives with a jump; one that sounds
// like an earlier chorus is believed sooner. Lyrics with matching time stamps may nudge the decision, never make it alone
// when the music is quiet.
(function (root) {
  const STEP = 0.5, clamp = (v, a, b) => Math.min(b, Math.max(a, v));
  const dB = (v) => 20 * Math.log10(v + 1e-6);
  const mean = (a, from, to) => { let s = 0, n = 0; for (let i = Math.max(0, from); i < Math.min(a.length, to); i++) { s += a[i]; n++; } return n ? s / n : 0; };

  class Chorus {
    constructor() { this.reset(); }
    reset() { this.t = null; this.acc = null; this.full = []; this.chroma = []; this.mark = []; this.raw = []; this.gain = 0; this.turned = 0; this.on = false; this.count = 0; this.peak = 0; this.low = 0; this.since = 0; this.info = {}; }
    // f: { total, bass, high: linear band levels, drums: flux, vocal: 0..1 }, spec: magnitudes, hz: bin width, hint: see decide()
    hear(t, f, spec, hz, hint) {
      if (this.t === null || t < this.t || t - this.t > 3) { this.t = t; this.acc = null; }
      const a = this.acc || (this.acc = { n: 0, total: 0, bass: 0, high: 0, drums: 0, vocal: 0, c: new Float32Array(12) });
      a.n++; for (const k of ['total', 'bass', 'high']) a[k] += f[k] * f[k]; a.drums += f.drums; a.vocal += f.vocal;
      if (spec) for (let i = Math.ceil(220 / hz); i < 2200 / hz; i++) a.c[((Math.round(12 * Math.log2(i * hz / 440)) % 12) + 12) % 12] += spec[i];
      if (t - this.t < STEP) return this.on;
      this.t = t; this.acc = null;
      const rms = (k) => dB(Math.sqrt(a[k] / a.n)), L = rms('total'), B = Math.max(rms('bass'), L - 25), H = Math.max(rms('high'), L - 32);        // a band that is all but silent says nothing
      this.raw.push([L, B, H]);
      this.full.push(0.13 * (L - this.gain) + 0.05 * (B - this.gain) + 0.07 * (H - this.gain) + 4 * Math.min(0.4, a.drums / a.n) + 0.5 * a.vocal / a.n);
      this.knob();
      let n = 1e-9; for (const v of a.c) n += v * v; n = Math.sqrt(n); this.chroma.push(a.c.map((v) => v / n));
      this.decide(hint);
      this.mark.push(this.on ? this.count : 0);
      if (this.full.length > 1600) { this.full.shift(); this.chroma.shift(); this.mark.shift(); this.raw.shift(); }
      return this.on;
    }
    // Turning the volume up moves loudness, bass and treble by the same amount at once; music hardly ever does.
    knob() {
      const r = this.raw, n = r.length; if (n < 8 || (this.turned && n - this.turned < 4)) return;
      const d = [0, 1, 2].map((k) => { let s = 0; for (let i = 1; i <= 3; i++) s += r[n - i][k] - r[n - 4 - i][k]; return s / 3; });       // the half-turned moment in between is skipped
      const wide = (from) => { const v = [1, 2, 3].map((i) => r[n - from - i][0]); return Math.max(...v) - Math.min(...v); };
      if (wide(0) > 1.6 || wide(4) > 1.6) return;           // still moving, or just music
      if (Math.abs(d[0]) < 2 || Math.abs(d[1] - d[0]) > 1.1 || Math.abs(d[2] - d[0]) > 1.1) return;
      this.gain += d[0]; this.turned = n;
      if (this.on && this.since < 5 && d[0] > 0) { this.on = false; this.count--; }       // that "chorus" was only the volume
      for (let i = 1; i <= 3; i++) this.full[n - i] -= 0.25 * d[0];
      this.full[n - 4] = (this.full[n - 5] + this.full[n - 3]) / 2;
    }
    // Which earlier passage does the last 8 s sound like? Returns how much more it resembles a past chorus than the rest.
    echo() {
      const n = this.chroma.length, K = 16; let best = [0, 0];
      for (let u = K; u < n - 30; u++) { let s = 0; for (let i = 0; i < K; i += 2) { const p = this.chroma[n - 1 - i], q = this.chroma[u - i]; for (let k = 0; k < 12; k++) s += p[k] * q[k]; } s /= K / 2; const c = this.mark[u] ? 1 : 0; if (s > best[c]) best[c] = s; }
      return best[1] ? best[1] - best[0] : 0;
    }
    // hint: undefined, or { in: bool, sure: bool } from time-stamped lyrics (sure: they are for exactly this recording)
    decide(hint) {
      const F = this.full, n = F.length, now = mean(F, n - 5, n), before = mean(F, n - 32, n - 6);
      if (n < 24) return;                                   // 12 s of listening first
      const old = F.slice(Math.min(20, n >> 2), n - 4).sort((a, b) => a - b), base = old[Math.floor(old.length * 0.4)];      // a typical verse
      const nudge = hint ? (hint.in ? 0.35 : -0.15) : 0, echo = this.on ? 0 : clamp(this.echo() * 6, -0.15, 0.35);
      const above = now - base, jump = now - before; this.info = { above, jump, echo, base };
      if (!this.on) {
        // the first rise is usually the singer coming in after the intro, not a chorus
        const live = n >= 64 && above + nudge + echo > 0.62 && jump + nudge * 0.6 + echo > 0.42;
        if (live || (hint && hint.sure && hint.in && above > -0.25)) { this.on = true; this.count++; this.peak = now; this.rise = clamp(Math.max(jump, above * 0.7), 0.5, 1.6); this.low = 0; this.since = 0; }
        return;
      }
      this.since += STEP; this.peak = Math.max(this.peak, mean(F, n - 8, n));
      const held = hint && hint.sure ? hint.in : now > this.peak - 0.5 * this.rise || (!!hint && hint.in && above > 0.2);
      this.low = held ? 0 : this.low + STEP;
      if ((this.low >= 2.5 && this.since > 7) || (this.since > 60 && !(hint && hint.sure))) this.on = false;
    }
  }
  root.Chorus = Chorus;
  if (typeof module !== 'undefined') module.exports = { Chorus };
})(typeof window !== 'undefined' ? window : globalThis);
