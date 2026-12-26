// Stage effects: fire, long hair, the rainbow, and the timing of the scene after the song.
(function (root) {
  const { INK, px, line, disc } = root.Sprites, R = Math.round;

  // --- after the last note: the car rolls to a halt, then one little scene per style, then home. Seconds since the end.
  const GAG = 1.6, LEN = GAG + 8, CUT = GAG + 5.4;            // CUT: enough of it when the next song is already playing

  function flame(c, x, base, h, t) {
    for (let i = 0; i < h; i += 2) {
      const u = i / h, w = Math.max(1.5, 7 * (1 - u) ** 0.7 * (0.8 + 0.2 * Math.sin(i * 0.9 + t * 25)));
const x0 = x + Math.sin(i * 0.3 + t * 17 + x) * (0.5 + 1.8 * u);
      px(c, '#e5383b', x0 - w, base - i, R(w * 2), 2);         // red outside, orange inside, yellow at the heart
      if (u < 0.75) px(c, '#ff9f1c', x0 - w * 0.68, base - i, Math.max(1, R(w * 1.36)), 2);
      if (u < 0.45) px(c, '#fff0a0', x0 - w * 0.34, base - i, Math.max(1, R(w * 0.68)), 2);
    }
  }

  // Long hair. x, y: middle of the hairline. o: { a, b: colours, wild: 0 calm .. 1 flying, ang: where it points, bare: no fringe }
  function mane(c, x, y, o) {
    if (!o.bare) { px(c, o.a, x - 9, y - 2, 18, 3); px(c, o.a, x - 7, y - 4, 14, 2); px(c, o.b, x - 5, y - 3, 6); }
    if (o.wild < 0.35) {                                     // hanging down on both sides of the face
      for (const s of [-1, 1]) for (let i = 0; i < 4; i++) { const l = 19 - [0, 2, 1, 4][i], hx = s < 0 ? x - 13 + i : x + 12 - i; px(c, i === 1 ? o.b : o.a, hx, y + (i < 1 ? 1 : -1), 1, l); }
      return;
    }
    const len = 13 + 8 * o.wild, vx = Math.cos(o.ang), vy = Math.sin(o.ang), lag = o.ang - 0.9 * o.dir;
    for (let i = 0; i < 8; i++) {                            // eight locks that trail behind the swing
      const k = i - 3.5, x0 = x + k * 2.3, y0 = y - 1, sp = k * 0.09, L = len - Math.abs(k) * 1.2;
      const mx = x0 + Math.cos(lag) * L * 0.55, my = y0 + Math.sin(lag) * L * 0.55, ex = x0 + (vx * Math.cos(sp) - vy * Math.sin(sp)) * L, ey = y0 + (vy * Math.cos(sp) + vx * Math.sin(sp)) * L;
      for (let j = 0; j <= 12; j++) { const u = j / 12, a = (1 - u) ** 2, b = 2 * u * (1 - u), d = u * u, w = u < 0.7 ? 3 : 2; px(c, i % 3 === 1 ? o.b : o.a, a * x0 + b * mx + d * ex - 1, a * y0 + b * my + d * ey - 1, w, w); }
    }
  }
  function charred(c, y, t) {                                // hair after one flame too many
    for (let i = -8; i < 9; i += 3) { const h = 4 + ((i * 7) & 3); px(c, '#3a3440', i, y - h + 1, 2, h + 1); px(c, '#17121f', i + 1, y - h, 1, 3); }
    px(c, '#3a3440', -9, y, 18, 2); if ((t * 3 | 0) % 2) px(c, '#ff9f1c', 4, y - 5);
  }

  const BANDS = ['#ff5d6c', '#ff9f43', '#ffe14d', '#5cd66a', '#4aa8ff', '#a77bff'];
  function rainbow(c, p) {                                   // p 0..1: drawn from left to right behind the car
    if (p <= 0) return;
    for (let b = 0; b < 6; b++) { const rx = 86 - b * 2.5, ry = 58 - b * 2.5; for (let i = 0; i <= 240 * p; i++) { const a = Math.PI * (1 + i / 240); px(c, BANDS[b], 78 + Math.cos(a) * rx, 56 + Math.sin(a) * ry, 3, 3); } }
  }
  root.Show = { GAG, LEN, CUT, flame, mane, charred, rainbow };
})(window);
