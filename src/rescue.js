// The rescue duck: mends the car after a bump (or brings petrol), parties along, then leaves. Its vehicle, outfit and
// tool follow the style of the song.
(function (root) {
  const { INK, px, line, disc, rows } = root.Sprites, R = Math.round, PI = Math.PI;
  const FIX = 3, LEN = 10, Y = 81;                           // seconds: the car runs again; the duck is gone. Y: the near lane
  const ease = (u) => 1 - (1 - Math.min(1, Math.max(0, u))) ** 3;
  // left end of the vehicle (45 px long) at time t; it works at the nose after a bump, at the tail when bringing petrol
  function place(s) {
    const work = s.kind === 'petrol' ? 2 : 90, side = 46 + 5 * Math.sin(s.beat * 0.785);
    if (s.t < 1.9) return -62 + (work + 62) * ease(s.t / 1.9);
    if (s.t < 3.5) return work;
    if (s.t < 9) { const u = Math.min(1, (s.t - 3.5) / 1.4); return work + (side - work) * u * u * (3 - 2 * u); }
    return side + 170 * ((s.t - 9)) ** 2;
  }

  function wheel(c, x, y, r, rim, dist) {
    disc(c, INK, x, y, r); disc(c, rim, x, y, Math.max(1, r - 2)); const a = dist / r; px(c, INK, x + R(Math.cos(a) * (r - 3)), y + R(Math.sin(a) * (r - 3)));
  }
  const heart = (c, k, x, y) => { px(c, k, x, y, 2, 2); px(c, k, x + 3, y, 2, 2); px(c, k, x, y + 1, 5, 2); px(c, k, x + 1, y + 3, 3); px(c, k, x + 2, y + 4); };
  // the small pick-up most styles share; p: paint, trim, lower half, rims
  function pickup(c, s, x, y, p, lamps = true) {
    px(c, p.a, x, y - 14, 45, 9); px(c, p.b, x, y - 8, 45, 3); px(c, p.t, x, y - 11, 45, 2); px(c, p.a, x + 21, y - 21, 17, 8);
    px(c, '#bfe9ff', x + 32, y - 19, 5, 5); px(c, '#ffffff', x + 33, y - 19, 1, 3); px(c, '#fff6c8', x + 43, y - 13, 2, 3); px(c, '#cfd6ea', x + 41, y - 6, 6, 2); px(c, '#c1121f', x, y - 13, 1, 3);
    if (lamps) { const on = Math.floor(s.t < FIX ? s.t * 7 : s.beat * 2) % 2; px(c, on ? '#ff3b4e' : '#8a1c28', x + 40, y - 17, 3, 3); px(c, on ? '#1f4fb0' : '#4aa8ff', x + 17, y - 17, 3, 3); }
    wheel(c, x + 9, y - 3, 4, p.r || '#cfd6ea', s.dist); wheel(c, x + 35, y - 3, 4, p.r || '#cfd6ea', s.dist);
  }
  const crane = (c, s, x, y) => { line(c, '#8a8fa8', x + 9, y - 13, x + 2, y - 24, 2); const w = R(Math.sin(s.time * 5) * 2); px(c, '#5a5470', x + 2 + (w >> 1), y - 23, 1, 6); px(c, '#cfd6ea', x + 1 + w, y - 17, 3, 2); };

  // ---- vehicles. The duck always sits at x + 27, 20 px above the road -------------------------------------------------
  const RIDE = {
    sad(c, s, x, y) {                                        // a small black van with a wreath of forget-me-nots and a box of tissues
      pickup(c, s, x, y, { a: '#3a3843', b: '#24222b', t: '#7f8aa8', r: '#aeb7cc' }, false);
      px(c, '#dfe8f7', x + 3, y - 20, 12, 7); px(c, '#8fb8ea', x + 3, y - 16, 12, 2); px(c, '#ffffff', x + 6, y - 24, 6, 4); px(c, '#ffffff', x + 7, y - 26, 3, 2);
      px(c, '#6f86b8', x + 40, y - 17, 3, 3); heart(c, '#8f9bc4', x + 15, y - 13);
    },
    rock(c, s, x, y) {
      if (s.t < 1.9 || s.t > FIX) for (let i = 0; i < 9; i++) { const w = Math.max(1, 3 - (i >> 2)); px(c, i < 3 ? '#fff0a0' : i < 6 ? '#ff9f1c' : '#e5383b', x - 1 - i, y - 8 + R(Math.sin(i + s.time * 30)), 1, w); }
      crane(c, s, x, y); pickup(c, s, x, y, { a: '#3a3244', b: '#221c2b', t: '#ff9f1c' });
      for (let i = 0; i < 4; i++) { px(c, '#e5383b', x + 30 - i * 3, y - 13 + i * 2, 13 + i, 1); px(c, '#ffe14d', x + 38 - i, y - 12 + i * 2, 6, 1); }
      rows(c, ['.www.', 'wkwkw', 'wwwww', '.w.w.'], { w: '#ffffff', k: INK }, x + 7, y - 13);
    },
    pop(c, s, x, y) {                                        // pink, with a confetti cannon
      line(c, '#7bdff2', x + 8, y - 14, x + 3, y - 23, 5); line(c, '#ffffff', x + 7, y - 17, x + 5, y - 20, 5); px(c, '#ffe14d', x, y - 26, 7, 2);
      pickup(c, s, x, y, { a: '#ff8fc0', b: '#e85f9e', t: '#ffffff', r: '#ffe14d' }); heart(c, '#ff3f86', x + 9, y - 13); heart(c, '#ffe14d', x + 16, y - 12);
    },
    edm(c, s, x, y) {                                        // a rolling light show
      px(c, '#120a30', x + 1, y - 25, 17, 12); for (let i = 0; i < 5; i++) { const h = 1 + R(9 * (s.eq ? s.eq[i] : 0.5)); px(c, ['#00e5ff', '#39ff14', '#ff3cac'][i % 3], x + 2 + i * 3, y - 14 - h, 2, h); }
      pickup(c, s, x, y, { a: '#2a1a5e', b: '#170d3a', t: ['#00e5ff', '#ff3cac', '#39ff14'][Math.floor(s.beat) % 3], r: '#ff3cac' }); px(c, ['#ff3cac', '#39ff14', '#00e5ff'][Math.floor(s.beat) % 3], x + 4, y - 1, 37, 1);
    },
    hiphop(c, s, x, y) {                                     // a low-rider on hydraulics
      px(c, '#2b2735', x + 2, y - 22, 15, 9); for (const k of [6, 13]) { disc(c, '#5a5470', x + k, y - 18, 3); disc(c, '#17121f', x + k, y - 18, 1); }
      pickup(c, s, x, y, { a: '#1f8a6d', b: '#14614c', t: '#ffd23f', r: '#ffd23f' }, false); px(c, '#ffd23f', x + 43, y - 17, 2, 3); px(c, '#ffd23f', x + 41, y - 18, 3);
      for (const k of [4, 14]) px(c, '#ffd23f', x + k, y - 7, 6, 1);
    },
    chill(c, s, x, y) {                                      // no hurry: a bicycle with a basket
      wheel(c, x + 9, y - 5, 7, '#fff0dc', s.dist); wheel(c, x + 37, y - 5, 7, '#fff0dc', s.dist); for (const w of [9, 37]) { disc(c, '#8fb8a8', x + w, y - 5, 1); }
      line(c, '#8fb8a8', x + 9, y - 6, x + 22, y - 6, 2); line(c, '#8fb8a8', x + 22, y - 6, x + 34, y - 15, 2); line(c, '#8fb8a8', x + 9, y - 6, x + 25, y - 16, 2); line(c, '#8fb8a8', x + 22, y - 6, x + 26, y - 18, 2); line(c, '#8fb8a8', x + 37, y - 6, x + 33, y - 20, 2);
      px(c, '#6b4a3a', x + 22, y - 20, 11, 3); line(c, '#5a5470', x + 33, y - 20, x + 37, y - 23, 2);
      px(c, '#d9a066', x + 38, y - 20, 9, 8); for (let i = 0; i < 4; i++) px(c, '#b57d45', x + 39 + i * 2, y - 19, 1, 6); px(c, '#ffffff', x + 40, y - 24, 5, 4); px(c, '#8a5a3c', x + 41, y - 24, 3); if (s.time * 3 & 1) px(c, '#e8e6f2', x + 42, y - 27, 1, 2);
    },
    ballad(c, s, x, y) {                                     // a flower van
      for (const [k, h, col] of [[3, 17, '#ff9ecb'], [8, 20, '#ffffff'], [13, 17, '#ffd23f'], [17, 21, '#ff8fb8'], [5, 22, '#c9b8ff']]) { px(c, '#4f9d69', x + k, y - h + 2, 1, 6); disc(c, col, x + k, y - h, 2); px(c, '#ffb02e', x + k, y - h); }
      pickup(c, s, x, y, { a: '#c9d2ff', b: '#a3b0f0', t: '#ffffff', r: '#ffd9e6' }, false); heart(c, '#ff8fb8', x + 11, y - 13); px(c, '#ff9ecb', x + 40, y - 16, 3, 2);
    },
    jazz(c, s, x, y) {                                       // an old-timer with a long bonnet and running boards
      px(c, '#641533', x + 1, y - 12, 43, 6); px(c, '#8a2447', x + 2, y - 15, 15, 4); px(c, '#8a2447', x + 17, y - 21, 15, 10); px(c, '#8a2447', x + 32, y - 15, 11, 5); px(c, '#f2c14e', x + 1, y - 10, 43, 1);
      px(c, '#ffe9ad', x + 20, y - 19, 4, 5); px(c, '#ffe9ad', x + 26, y - 19, 4, 5); px(c, '#f2c14e', x + 43, y - 15, 2, 9); disc(c, '#fff0b8', x + 42, y - 16, 1);
      for (const w of [9, 36]) { px(c, '#641533', x + w - 6, y - 9, 13, 2); wheel(c, x + w, y - 4, 5, '#f2efe6', s.dist); }
    },
    classical(c, s, x, y) {                                  // a gilded carriage
      line(c, '#ffd23f', x + 4, y - 8, x + 1, y - 20, 1); px(c, '#ffd23f', x, y - 22, 3, 3);
      px(c, '#7d1626', x + 7, y - 17, 34, 9); px(c, '#5a0d19', x + 9, y - 9, 30, 3); px(c, '#ffd23f', x + 6, y - 18, 36, 1); px(c, '#ffd23f', x + 9, y - 9, 30, 1); px(c, '#ffd23f', x + 18, y - 14, 5, 3); px(c, '#ffd23f', x + 40, y - 21, 2, 4);
      px(c, '#a02c40', x + 18, y - 21, 18, 4); wheel(c, x + 11, y - 6, 6, '#ffd23f', s.dist); wheel(c, x + 36, y - 4, 4, '#ffd23f', s.dist);
    },
    tropical(c, s, x, y) {                                   // a surfboard on a wave of its own
      const b = R(Math.sin(s.time * 4));
      for (let i = 0; i < 48; i++) { const h = 4 + R(2 * Math.sin(i * 0.5 + s.time * 8)); px(c, i % 5 ? '#2fb7c9' : '#7fe3ea', x - 2 + i, y - h, 1, h); } for (let i = 0; i < 6; i++) px(c, '#ffffff', x - 4 + ((i * 9 + s.time * 30) % 50), y - 6 - (i % 2), 3, 2);
      for (let i = 0; i < 46; i++) { const u = i / 45, h = Math.max(1, R(3 * Math.sin(PI * (0.1 + 0.85 * u)))); px(c, i % 15 < 4 ? '#ff5d8f' : '#ffe27a', x + i, y - 10 + b - (u > 0.8 ? R((u - 0.8) * 22) : 0), 1, h); }
      px(c, '#ff8c42', x + 20, y - 18 + b, 5, 9); px(c, '#ff8c42', x + 28, y - 18 + b, 5, 9);                // long legs in flippers
      px(c, '#ff8c42', x + 19, y - 11 + b, 7, 2); px(c, '#ff8c42', x + 28, y - 11 + b, 7, 2);
    },
    viet(c, s, x, y) {                                       // a cyclo: the seat in front, the rider behind it
      wheel(c, x + 8, y - 5, 6, '#cfd6ea', s.dist); wheel(c, x + 37, y - 5, 6, '#cfd6ea', s.dist);
      line(c, '#3f9d72', x + 8, y - 6, x + 26, y - 9, 2); line(c, '#3f9d72', x + 26, y - 9, x + 24, y - 18, 2); px(c, '#6b3a24', x + 21, y - 20, 11, 3);
      px(c, '#c1121f', x + 33, y - 15, 12, 7); px(c, '#ffd23f', x + 33, y - 15, 12, 1); px(c, '#9b0d18', x + 33, y - 22, 3, 8); line(c, '#7a5a24', x + 34, y - 22, x + 46, y - 25, 1); px(c, '#ffd23f', x + 35, y - 25, 11, 1);
      px(c, '#e8d9b0', x + 37, y - 19, 4, 4); px(c, '#c98a3a', x + 37, y - 18, 4, 3); px(c, '#ffffff', x + 38, y - 18);       // iced tea to go
      disc(c, '#ffb02e', x + 3, y - 17, 2); px(c, '#e5383b', x + 1, y - 20, 5);
    },
    xmas(c, s, x, y) {                                       // a sleigh, one very small reindeer
      px(c, '#ffd23f', x, y - 3, 34, 1); px(c, '#ffd23f', x + 33, y - 5, 2, 2); for (const k of [6, 24]) px(c, '#ffd23f', x + k, y - 6, 1, 3);
      px(c, '#d62f36', x + 1, y - 17, 33, 11); px(c, '#a81f28', x + 3, y - 8, 29, 2); px(c, '#ffffff', x, y - 18, 34, 2); px(c, '#d62f36', x - 1, y - 23, 4, 7);
      for (const [k, h, a, b] of [[5, 24, '#2d9d62', '#ffd23f'], [12, 22, '#4aa8ff', '#ffffff']]) { px(c, a, x + k, y - h, 7, 7); px(c, b, x + k + 3, y - h, 1, 7); px(c, b, x + k, y - h + 3, 7, 1); }
      const h = R(Math.abs(Math.sin(s.time * 9)) * 2); px(c, '#b37a52', x + 37, y - 11 - h, 8, 5); px(c, '#8c5939', x + 38, y - 6 - h, 1, 5); px(c, '#8c5939', x + 43, y - 6 - h, 1, 5); px(c, '#b37a52', x + 42, y - 16 - h, 5, 5); px(c, '#ff3b4e', x + 47, y - 13 - h, 2, 2); px(c, INK, x + 44, y - 15 - h); line(c, '#9c6b3f', x + 43, y - 17 - h, x + 41, y - 20 - h); line(c, '#9c6b3f', x + 45, y - 17 - h, x + 46, y - 20 - h);
    },
  };
  function truck(c, s, x) {
    const party = s.t > FIX, y = Y + (party ? -R((s.mood === 'hiphop' ? 5 : 1.5) * s.energy * Math.abs(Math.sin(PI * s.beat))) : 0);
    if (RIDE[s.mood]) RIDE[s.mood](c, s, x, y); else { crane(c, s, x, y); pickup(c, s, x, y, { a: '#ffb02e', b: '#e08c1a', t: '#ffffff' }); }
  }

  // ---- outfits. x, y: middle of the duck's bottom edge; the head is 12 wide and 9 high ---------------------------------
  const cap = (c, x, y, a, b) => { px(c, a, x - 5, y - 12, 10, 3); px(c, a, x - 3, y - 13, 6); px(c, b, x + 3, y - 10, 6, 1); };
  const shades = (c, x, y, k = '#17121f') => { px(c, k, x - 5, y - 8, 11, 1); px(c, k, x - 4, y - 8, 4, 3); px(c, k, x + 1, y - 8, 4, 3); px(c, '#8f9bd6', x - 3, y - 8); px(c, '#8f9bd6', x + 2, y - 8); };
  const bowtie = (c, x, y, k) => { px(c, k, x - 3, y - 3, 2, 3); px(c, k, x + 2, y - 3, 2, 3); px(c, k, x - 1, y - 2, 3); };
  const WEAR = {
    sad(c, x, y) { px(c, '#2f3650', x - 7, y - 11, 14, 4); px(c, '#2f3650', x - 5, y - 13, 10, 2); px(c, '#2f3650', x - 7, y - 8, 2, 7); px(c, '#2f3650', x + 5, y - 8, 2, 7); px(c, '#4d577d', x - 5, y - 11, 10, 1); px(c, '#2f3650', x - 5, y - 2, 10, 2); },        // hooded raincoat
    rock(c, x, y) { px(c, '#17121f', x - 5, y - 11, 10, 2); for (let i = 0; i < 4; i++) px(c, i % 2 ? '#ffb347' : '#ff2e63', x - 4 + i * 2, y - 16 + Math.abs(i - 1.5), 2, 6); px(c, '#17121f', x - 5, y - 2, 10, 2); px(c, '#cfd6ea', x - 3, y - 2); px(c, '#cfd6ea', x + 2, y - 2); },
    pop(c, x, y) { px(c, '#ff3f86', x - 6, y - 13, 4, 4); px(c, '#ff3f86', x + 1, y - 13, 4, 4); px(c, '#ffd0de', x - 2, y - 12, 3, 2); px(c, '#ff8fc0', x - 5, y - 2, 10, 2); },
    edm(c, x, y) { px(c, '#39ff14', x - 5, y - 11, 10, 2); px(c, '#39ff14', x - 8, y - 10, 3, 6); px(c, '#39ff14', x + 5, y - 10, 3, 6); px(c, '#ff3cac', x - 8, y - 8, 1, 2); px(c, '#ff3cac', x + 7, y - 8, 1, 2); },
    hiphop(c, x, y) { px(c, '#e5383b', x - 5, y - 12, 10, 3); px(c, '#e5383b', x - 3, y - 13, 6); px(c, '#ba181b', x - 10, y - 10, 6, 1); for (const [i, j] of [[-3, -3], [-2, -2], [2, -2], [3, -3]]) px(c, '#ffd23f', x + i, y + j); px(c, '#ffd23f', x - 1, y - 2, 3, 3); },
    chill(c, x, y) { px(c, '#d98a94', x - 6, y - 11, 12, 3); px(c, '#d98a94', x - 4, y - 13, 8, 2); px(c, '#f5c0c0', x - 6, y - 9, 12, 1); disc(c, '#f5c0c0', x, y - 14, 1); px(c, '#8fb8a8', x - 5, y - 2, 10, 2); px(c, '#8fb8a8', x + 3, y - 1, 3, 4); },
    ballad(c, x, y) { px(c, '#4f9d69', x - 6, y - 10, 12, 1); ['#ff9ecb', '#ffffff', '#ffd23f', '#c9b8ff', '#ff8fb8'].forEach((k, i) => px(c, k, x - 6 + i * 2 + (i > 2 ? 1 : 0), y - 12 + (i === 0 || i === 4 ? 1 : 0), 2, 2)); },
    jazz(c, x, y) { px(c, '#2b2735', x - 5, y - 14, 10, 4); px(c, '#f2c14e', x - 5, y - 11, 10, 1); px(c, '#2b2735', x - 8, y - 10, 16, 1); px(c, '#2b2735', x - 5, y - 2, 10, 2); bowtie(c, x, y, '#ff5fa2'); },
    classical(c, x, y) { px(c, '#17121f', x - 4, y - 17, 8, 6); px(c, '#b3152b', x - 4, y - 12, 8, 1); px(c, '#17121f', x - 7, y - 11, 14, 1); px(c, '#17121f', x - 6, y - 3, 3, 3); px(c, '#17121f', x + 3, y - 3, 3, 3); px(c, '#ffffff', x - 2, y - 3, 5, 3); bowtie(c, x, y, '#ffffff'); px(c, INK, x, y - 2); },
    tropical(c, x, y) { px(c, '#ffe08a', x - 4, y - 14, 8, 3); px(c, '#ff5d8f', x - 4, y - 12, 8, 1); px(c, '#f5c95c', x - 9, y - 11, 18, 1); ['#ff6b9d', '#ffd166', '#ffffff', '#ff8c42', '#ff6b9d'].forEach((k, i) => px(c, k, x - 5 + i * 2, y - 2 + (i % 2), 2, 2)); },
    viet(c, x, y) { for (let i = 0; i < 6; i++) { const w = 1 + i * 2; px(c, i % 3 === 2 ? '#e0bd73' : '#fae6b0', x - w, y - 16 + i, w * 2); } px(c, '#d1a85a', x - 11, y - 10, 22, 1); px(c, '#6b3a24', x - 5, y - 2, 10, 2); },
    xmas(c, x, y) { px(c, '#e5383b', x - 5, y - 13, 10, 3); px(c, '#e5383b', x - 2, y - 15, 8, 2); disc(c, '#ffffff', x + 7, y - 12, 1); px(c, '#ffffff', x - 6, y - 11, 12, 2); px(c, '#ffffff', x - 4, y - 4, 8, 3); px(c, '#ffffff', x - 3, y - 1, 6, 1); },
  };

  // ---- tools. h: hand, t: tip, u: angle ----------------------------------------------------------------------------------
  const side = (u, n) => [-Math.sin(u) * n, Math.cos(u) * n];
  const TOOL = {
    sad(c, h, t, u) { line(c, '#8f9bc4', ...h, ...t, 2); const [a, b] = side(u, 4); line(c, '#ffc48c', t[0] - a, t[1] - b, t[0] + a, t[1] + b, 4); px(c, '#ffffff', t[0] - 1, t[1] - 1, 3, 3); },                         // a giant plaster on a stick
    rock(c, h, t, u) { line(c, '#7a4a2b', ...h, ...t, 2); const [a, b] = side(u, 5), e = [t[0] + Math.cos(u) * 4, t[1] + Math.sin(u) * 4]; line(c, '#e5383b', t[0] - a, t[1] - b, ...e, 4); line(c, '#e5383b', t[0] + a, t[1] + b, ...e, 4); px(c, '#ffffff', t[0], t[1] - 1, 2, 2); },      // flying V
    pop(c, h, t) { line(c, '#ffffff', ...h, ...t, 2); px(c, '#ffe14d', t[0] - 4, t[1] - 1, 9, 3); px(c, '#ffe14d', t[0] - 1, t[1] - 4, 3, 9); px(c, '#ffe14d', t[0] - 2, t[1] - 2, 5, 5); px(c, '#ffffff', t[0], t[1], 1, 1); },                                        // magic wand
    edm(c, h, t, u) { line(c, '#00e5ff', ...h, ...t, 2); const [a, b] = side(u, 4); line(c, '#39ff14', t[0] - a, t[1] - b, t[0] + a, t[1] + b, 5); line(c, '#e8ffe0', t[0] - a * 0.6, t[1] - b * 0.6, t[0] + a * 0.6, t[1] + b * 0.6, 2); },
    hiphop(c, h, t) { line(c, '#5a5470', ...h, ...t, 2); px(c, '#cfd6ea', t[0] - 2, t[1] - 5, 5, 9); px(c, '#ff3cac', t[0] - 2, t[1] - 2, 5, 4); px(c, '#5a5470', t[0] - 1, t[1] - 7, 3, 2); },                                                                      // spray can
    chill(c, h, t) { line(c, '#e8c48a', ...h, ...t, 2); px(c, '#ffffff', t[0] - 3, t[1] - 3, 7, 6); px(c, '#ffffff', t[0] + 4, t[1] - 2, 2, 3); px(c, '#8a5a3c', t[0] - 2, t[1] - 3, 5); px(c, '#c9a7ff', t[0] - 1, t[1], 3, 2); },                                       // coffee first
    ballad(c, h, t) { line(c, '#4f9d69', ...h, ...t, 2); for (const [i, j] of [[-3, 0], [3, 0], [0, -3], [0, 3]]) disc(c, '#ff9ecb', t[0] + i, t[1] + j, 2); disc(c, '#ffd23f', t[0], t[1], 1); },
    jazz(c, h, t) { line(c, '#5a3420', ...h, ...t, 2); px(c, '#ffd23f', t[0] - 2, t[1] - 2, 5, 5); px(c, '#fff3b0', t[0] - 1, t[1] - 1, 2, 2); },                                                                                                                             // a cane
    classical(c, h, t) { line(c, '#fff6df', ...h, t[0] + 3, t[1], 1); for (let i = 0; i < 3; i++) { const q = i * 2.1 + t[0]; px(c, ['#cfd6ea', '#ffd23f', '#cfd6ea'][i], t[0] + R(Math.cos(q) * 7), t[1] + R(Math.sin(q) * 6), 4, 2); } },                                // the tools obey the baton
    tropical(c, h, t) { line(c, '#e8c48a', ...h, ...t, 2); disc(c, '#7a4a2f', t[0], t[1], 4); px(c, '#a86b3d', t[0] - 2, t[1] - 3, 3, 2); px(c, INK, t[0] + 1, t[1] - 1); px(c, INK, t[0] + 1, t[1] + 1); px(c, INK, t[0] - 1, t[1]); },
    viet(c, h, t, u) { line(c, '#d9b45b', ...h, ...t, 2); const [a, b] = side(u, 4); line(c, '#8a5a36', t[0] - a, t[1] - b, t[0] + a, t[1] + b, 5); px(c, '#ffd23f', t[0] - 1, t[1] - 1, 2, 2); },
    xmas(c, h, t) { const n = 10; for (let i = 0; i <= n; i++) px(c, i % 4 < 2 ? '#ffffff' : '#e5383b', h[0] + (t[0] - h[0]) * i / n - 1, h[1] + (t[1] - h[1]) * i / n - 1, 3, 3); px(c, '#e5383b', t[0] - 5, t[1] - 3, 6, 2); px(c, '#ffffff', t[0] - 5, t[1] - 1, 2, 3); },
  };

  // ---- what it does while both cars drive side by side -------------------------------------------------------------------
  const PARTY = {
    sad(c, s, x, y, wing) { wing(-5, -8, -3); wing(5, 9, -7); px(c, '#ffffff', x + 7, y - 11, 5, 4); px(c, '#d5e3f2', x + 7, y - 8, 5); },
    rock(c, s, x, y, wing) { line(c, '#7a4a2b', x - 2, y - 3, x + 12, y - 8, 2); line(c, '#e5383b', x - 1, y - 4, x - 9, y - 6, 3); line(c, '#e5383b', x - 1, y - 3, x - 7, y + 1, 3); wing(-5, -4, -3 + R(2 * Math.abs(Math.sin(s.beat * 6.28)))); wing(5, 9, -7); },
    pop(c, s, x, y, wing) { const f = Math.floor(s.beat) % 2; wing(-5, -9, f ? -11 : -5); wing(5, 9, -9); px(c, '#ffffff', x + 7, y - 17, 8, 7); heart(c, '#ff3f86', x + 8, y - 16); },                              // a fan with a sign
    edm(c, s, x, y, wing) { wing(-5, -9, -12); wing(5, 9, -12); const q = Math.sin(s.beat * PI) * 4; line(c, '#39ff14', x - 9, y - 13, x - 11 + q, y - 20, 2); line(c, '#ff3cac', x + 9, y - 13, x + 11 + q, y - 20, 2); },
    hiphop(c, s, x, y, wing) { const f = Math.floor(s.beat) % 2; wing(-5, -9, f ? -8 : -1); wing(5, 9, f ? -1 : -8); },
    chill(c, s, x, y, wing) { wing(-5, -7, -1); wing(5, 7, -4); px(c, '#ffffff', x + 6, y - 8, 5, 4); px(c, '#8a5a3c', x + 7, y - 8, 3); if (s.time * 2 & 1) px(c, '#e8e6f2', x + 8, y - 11, 1, 2); },
    ballad(c, s, x, y, wing) { wing(-5, -8, -2); wing(5, 8, -8); line(c, '#4f9d69', x + 9, y - 8, x + 10, y - 14); disc(c, '#ff9ecb', x + 10, y - 15, 2); px(c, '#ffd23f', x + 10, y - 15); },
    jazz(c, s, x, y, wing) { wing(-5, 5, -1); wing(5, 7, 0); line(c, '#ffc93c', x + 3, y - 5, x + 8, y + 1, 2); disc(c, '#ffc93c', x + 11, y - 1, 2); line(c, '#ffc93c', x + 8, y + 2, x + 11, y + 1, 2); },
    classical(c, s, x, y, wing) { const p = s.beat * PI / 2, hx = 9 + R(2 * Math.sin(p)), hy = -8 - R(4 * Math.abs(Math.cos(p))); wing(-5, -8, -4 - R(3 * Math.cos(p))); wing(5, hx, hy); line(c, '#fff6df', x + hx, y + hy, x + hx + 5, y + hy - 6); },
    tropical(c, s, x, y, wing) { const q = Math.abs(Math.sin(s.beat * PI)) * 4; for (const [k, col, h] of [[-9, '#ff5d5d', q], [9, '#2ec4b6', 4 - q]]) { wing(Math.sign(k) * 5, k, -5 - R(h)); disc(c, col, x + k, y - 9 - R(h), 2); px(c, '#ffe27a', x + k - 2, y - 9 - R(h), 5); } },
    viet(c, s, x, y, wing) { const q = R(Math.sin(s.beat * PI / 2)); wing(-5, -7, -2); wing(5, 9, -7); line(c, '#7a5a24', x + 9, y - 8, x + 12 + q, y - 13); disc(c, '#e5383b', x + 13 + q, y - 10, 2); px(c, '#fff0b0', x + 12 + q, y - 11, 2, 2); },
    xmas(c, s, x, y, wing) { const f = Math.floor(s.beat * 2) % 2; wing(-5, -8, -3); wing(5, 9, f ? -10 : -7); px(c, '#ffd23f', x + 8, y - (f ? 14 : 11), 5, 3); px(c, '#ffd23f', x + 7, y - (f ? 11 : 8), 7, 1); },
  };
  const COOL = ['edm', 'hiphop', 'rock', 'tropical'];

  // the duck itself; alone: with its own outline and wings, for walk-on parts
  const own = document.createElement('canvas'), sil = document.createElement('canvas'); own.width = own.height = sil.width = sil.height = 48;
  function bird(c, s, bx, by, alone) {
    if (alone) {
      const o = own.getContext('2d'), q = sil.getContext('2d'); o.setTransform(1, 0, 0, 1, 0, 0); o.clearRect(0, 0, 48, 48);
      bird(o, s, 24, 40); for (const d of [-1, 1]) { line(o, '#f2b41f', 24 + d * 5, 36, 24 + d * 9, s.party ? 29 : 38, 2); px(o, '#ffd23f', 24 + d * 9 - 1, s.party ? 28 : 37, 3, 3); } px(o, '#ff8c42', 20, 40, 3, 2); px(o, '#ff8c42', 26, 40, 3, 2);
      q.globalCompositeOperation = 'copy'; q.drawImage(own, 0, 0); q.globalCompositeOperation = 'source-in'; q.fillStyle = INK; q.fillRect(0, 0, 48, 48);
      for (const [x, y] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) c.drawImage(sil, R(bx) - 24 + x, R(by) - 40 + y); c.drawImage(own, R(bx) - 24, R(by) - 40); return;
    }
    const party = s.party, sad = s.mood === 'sad', beat = (s.beat || 0) % 1;
    px(c, '#ffd23f', bx - 5, by - 9, 10, 9); px(c, '#ffd23f', bx - 6, by - 7, 12, 6); px(c, '#ffe98a', bx - 3, by - 3, 6, 3);
    (WEAR[s.mood] || ((q, i, j) => cap(q, i, j, '#ffffff', '#e8ecf5')))(c, bx, by);
    if (COOL.includes(s.mood) && s.t > FIX) shades(c, bx, by, s.mood === 'edm' ? '#2a1a5e' : '#17121f');
    else for (const e of [-3, 3]) { if (s.time % 2.6 < 0.12 || (party && !sad)) { px(c, INK, bx + e - 1, by - 6); px(c, INK, bx + e, by - 7); px(c, INK, bx + e + 1, by - 6); } else px(c, INK, bx + e, by - 8, 1, 3); }
    px(c, '#ff8c42', bx - 2, by - 6, 5, 1); px(c, '#ff8c42', bx - 3, by - 5, 7, 1); if (party && beat < 0.5) px(c, '#d9572b', bx - 2, by - 4, 5);       // a duck's bill
    px(c, '#ff9db0', bx - 6, by - 5, 2); px(c, '#ff9db0', bx + 5, by - 5, 2);
  }
  function chick(c, s, x) {
    const party = s.t > 3.5 && s.t < 9, sad = s.mood === 'sad', calm = sad || ['chill', 'ballad', 'classical', 'viet'].includes(s.mood), beat = s.beat % 1;
    const hop = party ? R((calm ? 1 : 1 + 3 * s.energy) * Math.abs(Math.sin(PI * beat))) : 0, sway = party ? R((calm ? 1 : 2) * Math.sin(PI * s.beat)) : 0;
    const bx = x + 27 + sway, by = Y - 20 - hop;             // the middle of its bottom edge
    const wing = (x0, x1, y1) => { line(c, '#f2b41f', bx + x0, by - 4, bx + x1, by + y1, 2); px(c, '#ffd23f', bx + x1 - 1, by + y1 - 1, 3, 3); };
    bird(c, { ...s, party }, bx, by);
    if (sad) for (const e of [-3, 3]) { const q = (s.time * (s.t > FIX ? 9 : 4) | 0) % 5; px(c, '#5db8ff', bx + e, by - 5 + q, 1, 2); }
    if (s.t < 1.9) { wing(-5, -7, -2); wing(5, 8, -4); }
    else if (s.t < 3.5 && s.kind === 'petrol') {              // pouring from a can into the tail
      wing(5, 7, -3); wing(-5, -11, -5);
      px(c, '#e5383b', bx - 19, by - 10, 9, 8); px(c, '#ffffff', bx - 17, by - 7, 5, 1); px(c, '#a81f28', bx - 17, by - 12, 5, 2); line(c, '#a81f28', bx - 20, by - 9, bx - 23, by - 6);
      for (let i = 0; i < 3; i++) px(c, '#ffd97a', bx - 24, by - 5 + ((s.time * 22 + i * 3) % 8 | 0), 1, 2);
    } else if (s.t < 3.5) {                                   // wind up, wind up, bonk
      const u = s.t < 2.8 ? -0.9 - 0.35 * Math.sin((s.t - 1.9) * 7) : s.t < FIX ? -0.9 + (s.t - 2.8) * 7 : 0.45 - Math.min(0.9, (s.t - FIX) * 2), h = [bx + 6, by - 6];
      wing(-5, -8, -7); wing(5, 7, -6); (TOOL[s.mood] || TOOL.pop)(c, h, [h[0] + Math.cos(u) * 15, h[1] + Math.sin(u) * 15], u);
    } else if (party) (PARTY[s.mood] || PARTY.hiphop)(c, s, bx, by, wing);
    else { wing(-5, -7, -3); wing(5, 9, -9 - (s.time * 9 & 1) * 3); }                                        // bye bye
  }
  root.Rescue = { FIX, LEN, place, truck, chick, bird };
})(window);
