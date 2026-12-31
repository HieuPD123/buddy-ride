// Plays any moment of the show without music: a pretended song drives the real band. Used by the garage and its test pictures.
(function (root) {
  const QUIET = { loud: false, silent: 9, vocal: 0, intensity: 0, bass: 0, mid: 0, high: 0, bpm: 0, conf: 0, phase: 0 };
  // id, label, what happens unseen before the curtain, then the scene itself: [seconds, verse | chorus | stop | end]
  const SCENES = [
    ['dance', 'Nhảy theo nhạc', [[5, 'verse']], [[16, 'verse']]],
    ['chorus', 'Điệp khúc', [[5, 'verse']], [[1.5, 'verse'], [11, 'chorus']]],
    ['petrol', 'Hết xăng', [[5, 'verse']], [[1, 'verse'], [8, 'stop']]],
    ['bump', 'Tông cột', [[6, 'chorus']], [[1, 'chorus'], [7, 'stop']]],
    ['rescue', 'Vịt cứu hộ', [[6, 'chorus'], [3, 'stop']], [[11, 'verse']]],
    ['ending', 'Hậu credit', [[5, 'verse']], [[1, 'verse'], [9.6, 'end']]],
  ];
  const STEP = 1 / 30;
  class Showcase {
    constructor(canvas) { this.band = new root.Band(canvas); }
    play(mood, car, id = 'dance') {
      const scene = SCENES.find((s) => s[0] === id) || SCENES[0], b = this.band = new root.Band(this.band.g.canvas);
      b.car = car; b.setMood(mood); for (const q of b.buddies) { q.mood = mood; q.swap = -1; q.puff = q.hop = 0; } b.fx = [];
      this.args = [mood, car, id]; this.t = 0; this.beat = -1; this.plan = scene[2]; this.at = 0;
      const pre = this.plan.reduce((s, [n]) => s + n, 0); while (this.at < pre) { this.feed(STEP); b.step(STEP); }
      this.plan = scene[3]; this.at = 0; this.len = this.plan.reduce((s, [n]) => s + n, 0);
    }
    feed(dt) {
      let u = this.at, kind = 'verse'; for (const [n, k] of this.plan) { kind = k; if (u < n) break; u -= n; }
      this.at += dt; this.t += dt;
      const b = this.band, on = kind === 'verse' || kind === 'chorus', beat = this.t * 2, h = Math.floor(beat * 2), hit = h !== this.beat, high = kind === 'chorus'; this.beat = h;
      b.paused = kind === 'stop'; b.section = on ? { pos: high ? 100 + (this.t % 20) : 40, end: 200 } : null;
      b.live = { on: high, no: high ? 1 : 0, build: kind === 'verse' && this.plan.some(([, k]) => k === 'chorus') ? 1 : 0 };
      if (kind === 'end') b.finale();
      b.push(on ? { loud: true, silent: 0, kick: hit && h % 4 === 0, snare: hit && h % 4 === 2, hat: hit, vocal: 0.5 + 0.4 * Math.sin(this.t * 9), intensity: high ? 0.95 : 0.7, energy: 0.75, lift: high ? 3 : 0, bass: 0.8, mid: 0.6, high: 0.5, bpm: 120, conf: 1, phase: beat % 1 } : QUIET);
    }
    frame(dt) { if (this.at >= this.len) this.play(...this.args); this.feed(dt); this.band.frame(dt); }
  }
  root.Showcase = Showcase; root.SCENES = SCENES;
})(window);
