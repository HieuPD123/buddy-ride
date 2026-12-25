// A video is often longer than the recording the lyrics were timed for: an intro, applause, an outro. This finds how
// far the lyrics have to be moved, by checking where the music really gets louder and where somebody sings.
(function (root) {
  class Align {
    constructor() { this.sec = []; this.shift = null; }
    // once a second or more: position in the video, loudness (dB) and vocal presence (0..1)
    hear(pos, level, vocal) {
      const i = Math.floor(pos); if (i < 0 || i > 1500) return;
      const s = this.sec[i] || (this.sec[i] = { l: 0, v: 0, n: 0 });
      s.l += (level - s.l) / ++s.n; s.v += (vocal - s.v) / s.n; if (s.n > 60) s.n = 60;
    }
    // map: { chorus: [[from, to]], lines: [start...] } in the recording; slack: video length minus recording length
    solve(map, slack) {
      const lo = Math.min(0, slack) - 4, hi = Math.max(0, slack) + 4, middle = slack / 2, heard = [];
      this.sec.forEach((s, i) => { if (s) heard.push([i, s.l, s.v]); });
      let best = -1e9, at = middle;
      if (heard.length >= 40) for (let d = lo; d <= hi; d += 0.5) {
        const inside = [0, 0], outside = [0, 0], sung = [0, 0], silent = [0, 0];
        for (const [i, l, v] of heard) {
          const t = i + 0.5 - d, c = map.chorus.some(([a, b]) => t >= a && t < b), w = map.lines.some((a) => t >= a - 0.3 && t < a + 4);
          const g = c ? inside : outside; g[0] += l; g[1]++; const h = w ? sung : silent; h[0] += v; h[1]++;
        }
        const loud = inside[1] > 9 && outside[1] > 9 ? inside[0] / inside[1] - outside[0] / outside[1] : 0;
        const voice = sung[1] > 9 && silent[1] > 5 ? sung[0] / sung[1] - silent[0] / silent[1] : 0;
        const score = loud / 3 + voice * 2 - 0.012 * Math.abs(d - middle);
        if (score > best) { best = score; at = d; }
      }
      this.shift = at;
      return map.chorus.map(([a, b]) => [a + at, b + at]);
    }
  }
  root.Align = Align;
  if (typeof module !== 'undefined') module.exports = { Align };
})(typeof window !== 'undefined' ? window : globalThis);
