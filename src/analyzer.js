// Turns raw spectra into musical features: onsets, tempo + beat phase, vocals, intensity.
(function (root) {
  const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
  const GRID = 100;            // onset envelope sample rate (Hz)
  const HIST = 8 * GRID;       // 8 s of history for tempo tracking

  class Peak {                 // adaptive normaliser: value / slowly decaying maximum
    constructor(floor, decay) { this.max = floor; this.floor = floor; this.decay = decay; }
    norm(v, dt) {
      this.max = Math.max(this.floor, v, this.max * Math.exp(-dt / this.decay));
      return clamp(v / this.max);
    }
  }
  class Onset {                // flux peak-picker with an adaptive threshold
    constructor(gap, k) { this.mean = 0; this.last = -1; this.gap = gap; this.k = k; this.pk = 0; }
    hit(flux, t, dt) {
      const thr = this.mean * this.k + this.pk * 0.25 + 0.01;
      const on = flux > thr && t - this.last > this.gap;
      this.mean += (flux - this.mean) * clamp(dt / 0.8);
      this.pk = Math.max(flux, this.pk * Math.exp(-dt / 3));
      if (on) this.last = t;
      return on;
    }
  }

  class Analyzer {
    constructor(sampleRate, fftSize) {
      this.hz = sampleRate / fftSize;
      this.reset();
    }
    reset() {
      this.prev = null; this.t = null;
      this.pBass = new Peak(0.002, 12); this.pMid = new Peak(0.002, 12);
      this.pHigh = new Peak(0.0005, 12); this.pVoc = new Peak(0.002, 12);
      this.oKick = new Onset(0.2, 1.8); this.oSnare = new Onset(0.2, 1.9); this.oHat = new Onset(0.09, 1.7);
      this.env = new Float32Array(HIST); this.envPos = 0; this.gridT = null;
      this.bpm = 0; this.conf = 0; this.beatT = 0; this.cand = 0; this.candN = 0; this.nextTempo = 0;
      this.short = -60; this.long = -30; this.lo = -45; this.phrase = -60; this.level = -60; this.base = -60; this.heardFor = 0; this.past = []; this.nextPast = 0; this.gain = 1; this.heard = false;
      this.stats = { cent: 0.3, bass: 0.4, perc: 0, voc: 0.3, conf: 0.3, fs: 0.11, fh: 0.05, n: 0 };
      this.silent = 0;
    }
    band(s, lo, hi) {
      const a = Math.max(1, Math.round(lo / this.hz)), b = Math.min(s.length - 1, Math.round(hi / this.hz));
      let e = 0;
      for (let i = a; i <= b; i++) e += s[i] * s[i];
      return Math.sqrt(e);
    }
    flux(s, lo, hi) {          // log-compressed spectral flux, average per bin; gain-corrected so volume does not matter
      const G = 1000 * this.gain;
      const a = Math.max(1, Math.round(lo / this.hz)), b = Math.min(s.length - 1, Math.round(hi / this.hz));
      let f = 0;
      for (let i = a; i <= b; i++) f += Math.max(0, Math.log1p(G * s[i]) - Math.log1p(G * this.prev[i]));
      return f / (b - a + 1);
    }
    // t: seconds, mid / side: linear magnitude spectra of (L+R)/2 and (L-R)/2
    process(t, mid, side) {
      if (this.t !== null && (t - this.t > 1 || t < this.t)) this.reset();
      const dt = this.t === null ? 1 / 60 : Math.max(1e-3, t - this.t);
      this.t = t;
      if (!this.prev) this.prev = Float32Array.from(mid);
      const eBass = this.band(mid, 35, 160), eMid = this.band(mid, 300, 3400), eHigh = this.band(mid, 5000, 14000);
      const total = Math.sqrt(eBass * eBass + eMid * eMid + eHigh * eHigh + this.band(mid, 160, 300) ** 2);
      const db = 20 * Math.log10(total + 1e-7);
      this.silent = db < -82 ? this.silent + dt : 0;

      this.gain = 10 ** (clamp(-14 - this.long, -20, 50) / 20);
      const fk = this.flux(mid, 35, 130), fs = this.flux(mid, 1200, 4500), fh = this.flux(mid, 6500, 13000);
      const loud = db > -75;
      const kick = loud && this.oKick.hit(fk, t, dt);
      const snare = loud && this.oSnare.hit(fs, t, dt) && fs > 0.06;
      const hat = loud && this.oHat.hit(fh, t, dt);
      this.prev.set(mid);

      // resample the onset envelope to a fixed grid so jittery timers do not bend the tempo
      const e = fk * 1.4 + fs + fh * 0.35;
      if (this.gridT === null) this.gridT = t;
      while (this.gridT <= t) { this.env[this.envPos++ % HIST] = e; this.gridT += 1 / GRID; }
      if (t > this.nextTempo && this.envPos > 3 * GRID) { this.nextTempo = t + 0.5; this.tempo(); }

      // vocals sit in the centre of the stereo image
      const vocRaw = Math.max(0, this.band(mid, 350, 3000) - 0.9 * this.band(side, 350, 3000));
      const vocal = loud ? this.pVoc.norm(vocRaw, dt) : 0;

      // intensity: how loud is this moment compared with the rest of the song
      if (loud && !this.heard) { this.heard = true; this.long = this.short = db; this.lo = db - 9; this.phrase = this.level = this.base = db; }
      if (loud) {
        this.short += (db - this.short) * clamp(dt / 1.2);
        this.long = db > this.long ? this.long + (db - this.long) * clamp(dt / (this.stats.n < 3 ? 0.25 : 2)) : this.long - 0.25 * dt;
        this.lo = db < this.lo ? this.lo + (db - this.lo) * clamp(dt / 3) : this.lo + 0.4 * dt;
        // How far this part of the song rises above what came before (a chorus after a verse). `phrase` rides over
        // the breaths between sung lines, otherwise every new line would look like a climax.
        this.heardFor += dt;
        this.phrase = Math.max(this.phrase - 2 * dt, this.phrase + (db - this.phrase) * clamp(dt / 0.35));
        this.level += (this.phrase - this.level) * clamp(dt / 3);
        if (t >= this.nextPast) {
          this.nextPast = t + 1;            // once a second; the upper middle of the past is "a normal verse"
          this.past.push(this.level); if (this.past.length > 400) this.past.shift();
          this.base = [...this.past].sort((a, b) => a - b)[Math.floor(this.past.length * 0.6)];
        }
      } else this.short += (-60 - this.short) * clamp(dt / 1.2);
      const range = Math.max(9, this.long - this.lo);
      const intensity = clamp(1 - (this.long - this.short) / range);

      // slow statistics used to guess a mood when there is no genre
      if (loud) {
        let num = 0, den = 0;
        for (let i = 1; i < mid.length; i++) { num += i * this.hz * mid[i]; den += mid[i]; }
        const cent = clamp(num / (den + 1e-9) / 5000), s = this.stats, k = clamp(dt / Math.min(9, 1.5 + s.n));
        s.cent += (cent - s.cent) * k;
        s.bass += (eBass / (total + 1e-9) - s.bass) * k;
        s.perc += (clamp(e * 2) - s.perc) * k;
        s.voc += (vocRaw / (total + 1e-9) - s.voc) * k;
        s.conf += (this.conf - s.conf) * k;
        s.fs += (fs - s.fs) * k; s.fh += (fh - s.fh) * k;
        s.n += dt; s.energy = this.energy();
      }
      const period = this.bpm ? 60 / this.bpm : 0;
      const beats = period ? (t - this.beatT) / period : 0;
      return {
        t, db, loud, kick, snare, hat, vocal, intensity, lift: this.heardFor > 35 ? this.level - this.base : 0,
        bass: loud ? this.pBass.norm(eBass, dt) : 0,
        mid: loud ? this.pMid.norm(eMid, dt) : 0,
        high: loud ? this.pHigh.norm(eHigh, dt) : 0,
        bpm: this.bpm, conf: this.conf, phase: beats - Math.floor(beats), silent: this.silent,
        stats: this.stats, energy: this.energy(), bands: { total, bass: eBass, high: eHigh, drums: fs + fh, vocal },
      };
    }
    // How energetic the music really is (0 = tender, 1 = party), unlike `intensity`, which is relative to the song.
    // Snare and hi-hat attack plus brightness separated ~30 real sad and upbeat songs best.
    energy() {
      const s = this.stats;
      // sung sibilants look like hi-hats, so without a clear pulse the score is held back
      const pulse = 0.6 + 0.4 * clamp((s.conf - 0.15) / 0.2);
      return pulse * clamp(0.4 * clamp((s.fs - 0.1) / 0.13) + 0.3 * clamp((s.fh - 0.045) / 0.09) + 0.3 * clamp((s.cent - 0.35) / 0.35));
    }
    tempo() {
      const n = Math.min(HIST, this.envPos), x = new Float32Array(n);
      let m = 0;
      for (let i = 0; i < n; i++) { x[i] = this.env[(this.envPos - n + i) % HIST]; m += x[i]; }
      m /= n;
      for (let i = 0; i < n; i++) x[i] -= m;
      const ac = (lag) => { let s = 0; for (let i = lag; i < n; i++) s += x[i] * x[i - lag]; return s / (n - lag); };
      const zero = ac(0);
      if (zero < 1e-6) { this.conf *= 0.7; return; }
      const cache = new Map();
      const A = (l) => { if (l >= n - 50) return 0; if (!cache.has(l)) cache.set(l, ac(l)); return cache.get(l); };
      // peak near an exact (possibly fractional) lag
      const P = (l) => Math.max(A(Math.floor(l)), A(Math.ceil(l)));
      let best = -1, bl = 0;
      // once a full window has been heard the current tempo gets a head start, so it does not flip to double / half time mid-song
      const held = this.envPos >= HIST ? 6000 / this.bpm : 0, stick = (l) => (Math.abs(l - held) <= 2 ? 1.15 : 1);
      const score = (l) => stick(l) * (A(l) + 0.6 * P(2 * l) + 0.4 * P(4 * l)) * Math.exp(-0.5 * (Math.log2(6000 / l / 108) / 0.75) ** 2);
      for (let l = 33; l <= 100; l++) { const s = score(l); if (s > best) { best = s; bl = l; } }
      if (best <= 0) { this.conf *= 0.7; return; }
      // refine on the 4-beat lag for a 4x finer tempo resolution
      let fine = bl, fb = -1e9;
      for (let l4 = bl * 4 - 3; l4 <= bl * 4 + 3; l4++) { const v = A(l4); if (v > fb) { fb = v; fine = l4 / 4; } }
      if (fb <= 0) fine = bl;
      const bpm = 6000 / fine;
      this.conf += (clamp(A(bl) / zero * 1.6) - this.conf) * 0.4;
      if (!this.bpm) this.bpm = bpm;
      else if (Math.abs(bpm / this.bpm - 1) < 0.04) { this.bpm += (bpm - this.bpm) * 0.35; this.candN = 0; }
      else if (Math.abs(bpm / this.cand - 1) < 0.04) { if (++this.candN >= 3) { this.bpm = bpm; this.candN = 0; } }
      else { this.cand = bpm; this.candN = 1; }

      // beat phase: slide a pulse comb over the envelope, recent beats weigh more
      const p = 6000 / this.bpm; let bs = -1e9, off = 0;
      for (let o = 0; o < p; o++) {
        let s = 0, w = 1;
        for (let i = n - 1 - o; i >= 1; i -= p) {
          const j = Math.round(i);
          s += w * (x[j] + 0.5 * (x[j - 1] + (x[j + 1] || 0))); w *= 0.88;
        }
        if (s > bs) { bs = s; off = o; }
      }
      const target = this.gridT - 1 / GRID - off / GRID, per = p / GRID;
      let err = (target - this.beatT) / per; err -= Math.round(err);
      const k = Math.abs(err) > 0.2 ? 0.7 : 0.35;
      const near = this.beatT + Math.round((target - this.beatT) / per) * per;
      this.beatT = near + err * per * k;
    }
  }
  root.Analyzer = Analyzer;
  if (typeof module !== 'undefined') module.exports = { Analyzer };
})(typeof window !== 'undefined' ? window : globalThis);
