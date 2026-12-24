// The open-top car: paint and decorations per mood. Side view, driving to the right.
(function (root) {
  const { INK, px, line, disc, rows } = root.Sprites;
  const W = 146, H = 84, ROAD = 80, SILL = 50, R = Math.round;
  const WHEELS = [35, 113], AXLE = 72;
  // paint: a body, b lower half, t trim, rim: wheel colour
  const PAINT = {
    pop: { a: '#ff6fa3', b: '#e04c86', t: '#ffffff', rim: '#ffe14d' },
    rock: { a: '#3a3244', b: '#251f2e', t: '#e5383b', rim: '#c9c9dd' },
    edm: { a: '#3b1f8f', b: '#27126a', t: '#00e5ff', rim: '#ff3cac' },
    hiphop: { a: '#7b4fe0', b: '#5a34b8', t: '#ffd23f', rim: '#ffd23f' },
    chill: { a: '#fff0dc', b: '#a9c4dd', t: '#d98a94', rim: '#ffffff' },
    ballad: { a: '#b8c4ff', b: '#8f9de6', t: '#ffffff', rim: '#ffd9e6' },
    jazz: { a: '#8a2447', b: '#641533', t: '#f2c14e', rim: '#f2c14e' },
    classical: { a: '#2f2a3d', b: '#1f1b2b', t: '#ffd23f', rim: '#f2efe6' },
    tropical: { a: '#2ec4b6', b: '#fff3dc', t: '#ff8c42', rim: '#ffe27a' },
    viet: { a: '#3f9d72', b: '#2c7a56', t: '#ffd23f', rim: '#ffe9ad' },
    xmas: { a: '#d62f36', b: '#a81f28', t: '#ffffff', rim: '#ffffff' },
  };
  PAINT.sad = { a: '#3a3843', b: '#24222b', t: '#7f8aa8', rim: '#aeb7cc' };
  const heart = (c, k, x, y) => { px(c, k, x, y, 2, 2); px(c, k, x + 3, y, 2, 2); px(c, k, x, y + 1, 5, 2); px(c, k, x + 1, y + 3, 3); px(c, k, x + 2, y + 4); };
  const flower = (c, k, m, x, y) => { px(c, k, x + 1, y, 2, 6); px(c, k, x - 1, y + 2, 6, 2); px(c, m, x + 1, y + 2, 2, 2); };
  const star = (c, k, x, y) => { px(c, k, x + 2, y, 1, 5); px(c, k, x, y + 2, 5); px(c, k, x + 1, y + 1, 3, 3); };
  function speaker(c, x, y, s) { disc(c, '#17121f', x, y, 6); disc(c, '#5a5470', x, y, 4 + R(s.kick)); disc(c, '#17121f', x, y, 2); px(c, '#8a84a3', x - 1, y - 1); }

  // things standing on the boot, behind the passengers; s: { t, beat, kick, eq, on, energy }
  const BOOT = {
    rock: (c, s) => { px(c, '#17121f', 10, 34, 15, 17); px(c, '#4a4252', 11, 35, 13, 2); px(c, '#ffd166', 12, 35); speaker(c, 17, 44, s); },
    edm: (c, s) => { px(c, '#17121f', 9, 32, 16, 19); for (let i = 0; i < 5; i++) { const h = 1 + R(14 * s.eq[i]); px(c, ['#00e5ff', '#39ff14', '#ff3cac'][i % 3], 10 + i * 3, 50 - h, 2, h); } },
    hiphop: (c, s) => { px(c, '#2b2735', 8, 36, 18, 14); px(c, '#ffd23f', 8, 36, 18, 2); disc(c, '#5a5470', 13, 44, 3 + R(s.kick)); disc(c, '#5a5470', 21, 44, 3 + R(s.kick)); px(c, '#17121f', 12, 43, 2, 2); px(c, '#17121f', 20, 43, 2, 2); line(c, '#8a8fa8', 11, 35, 15, 32); line(c, '#8a8fa8', 15, 32, 22, 32); },
    chill: (c) => { px(c, '#c97b4a', 13, 43, 9, 7); px(c, '#a8623a', 13, 43, 9, 2); for (const [x, y] of [[13, 38], [17, 34], [21, 38], [17, 39]]) disc(c, '#6cc386', x, y, 2); },
    ballad: (c) => { for (const [x, y, k] of [[12, 45, '#ff9ecb'], [17, 42, '#ffffff'], [22, 45, '#ffb3c4'], [15, 47, '#ffd9e6'], [20, 48, '#ff8fb8']]) { disc(c, k, x, y, 2); px(c, '#ffd23f', x, y); } },
    jazz: (c) => { px(c, '#5a3420', 9, 40, 16, 10); px(c, '#f2c14e', 9, 44, 16); px(c, '#f2c14e', 15, 43, 4, 3); px(c, '#5a3420', 14, 38, 6, 2); },
    classical: (c) => { px(c, '#7a3f1f', 12, 33, 9, 17); px(c, '#5a2d14', 14, 28, 5, 6); px(c, '#ffd23f', 16, 38, 2, 2); px(c, '#ffd23f', 12, 43, 9); },
    tropical: (c) => { for (let i = 0; i < 26; i++) { const w = R(3.4 * Math.sin((i + 2) / 29 * Math.PI)); px(c, i % 9 < 3 ? '#ff5d8f' : '#ffe27a', 16 - w + R(i * 0.12), 24 + i, w * 2 + 1); } },
    viet: (c, s) => { line(c, '#7a5a24', 14, 50, 14, 26, 1); line(c, '#7a5a24', 14, 26, 21, 26, 1); const w = R(Math.sin(s.beat * 1.57)); disc(c, '#e5383b', 21 + w, 33, 5, 4); px(c, '#fff0b0', 20 + w, 31, 2, 5); px(c, '#ffd23f', 19 + w, 28, 5); px(c, '#ffd23f', 19 + w, 38, 5); px(c, '#e5383b', 21 + w, 39, 1, 3); },
    xmas: (c, s) => { px(c, '#6b4226', 16, 46, 3, 5); for (let l = 0; l < 3; l++) for (let i = 0; i < 7; i++) { const w = R(i * 0.7 + l); px(c, l % 2 ? '#1f7a4d' : '#26935c', 17 - w, 24 + l * 6 + i, w * 2 + 1); } star(c, '#ffe14d', 15, 20); for (let i = 0; i < 6; i++) px(c, (Math.floor(s.beat) + i) % 2 ? ['#ff5d5d', '#7bdff2', '#ffe14d'][i % 3] : '#ffffff', [16, 19, 14, 20, 13, 18][i], 28 + i * 3); },
    pop: (c, s) => { px(c, '#7bdff2', 10, 42, 9, 8); px(c, '#ffffff', 14, 42, 2, 8); px(c, '#ffe14d', 18, 45, 7, 5); px(c, '#ff5d8f', 21, 45, 1, 5); const b = R(Math.sin(s.beat * 1.57)); line(c, '#ffffff', 14, 42, 13 + b, 33); disc(c, '#ff5d8f', 13 + b, 28, 4, 5); px(c, '#ffd0de', 11 + b, 25, 1, 2); },
  };
  const broken = (c, k, x, y, gap) => {
    rows(c, ['.kkk', 'kkkk', 'kkk.', '.kkk', '..k.', '...k'], { k }, x - gap, y); rows(c, ['.kkk.', 'kkkkk', '.kkkk', 'kkkk.', '.kk..'], { k }, x + 5 + gap, y);
  };
  BOOT.sad = (c, s) => {                                      // a wilted rose in a bucket
    px(c, '#6b7391', 12, 42, 10, 8); px(c, '#8f98b8', 11, 41, 12, 2);
    line(c, '#4a6b52', 16, 41, 15, 32); line(c, '#4a6b52', 15, 32, 10, 29); px(c, '#4a6b52', 17, 36, 3, 2);
    disc(c, '#8a2c45', 9, 31, 2); px(c, '#b04a64', 8, 30, 2); if ((s.t % 3) < 1.2) px(c, '#8a2c45', 8, 34 + Math.floor((s.t % 3) * 6), 2);
  };
  // paintwork on the side of the car
  const SIDE = {
    pop: (c) => { heart(c, '#ffffff', 56, 58); star(c, '#ffe14d', 80, 58); heart(c, '#ffd0de', 90, 61); },
    rock: (c) => { for (let i = 0; i < 9; i++) { const l = 26 - Math.abs(i - 4) * 2 - (i % 3) * 6; px(c, '#e5383b', 132 - l, 55 + i, l); px(c, '#ff9f1c', 132 - R(l * 0.7), 55 + i, R(l * 0.7)); px(c, '#ffe14d', 132 - R(l * 0.35), 55 + i, R(l * 0.35)); } rows(c, ['.www.', 'wkwkw', 'wwwww', '.www.', '.w.w.'], { w: '#fff', k: INK }, 70, 58); },
    edm: (c, s) => { for (let i = 0; i < 16; i++) { const h = 1 + R(8 * s.eq[i >> 1]); px(c, i % 2 ? '#ff3cac' : '#39ff14', 50 + i * 3, 66 - h, 2, h); } },
    hiphop: (c, s) => { for (const [x, w] of [[60, 5], [68, 3], [76, 5], [84, 3]]) { px(c, '#ffd23f', x, 60, w, 1); px(c, '#ffd23f', x, 64, w, 1); } star(c, '#ffd23f', 92, 59); star(c, '#ffd23f', 50, 59); },
    chill: (c) => { px(c, '#d98a94', 9, 61, 126, 1); disc(c, '#ffffff', 72, 57, 3, 2); disc(c, '#ffffff', 77, 57, 4, 2); },
    ballad: (c) => { heart(c, '#ff8fb8', 66, 57); heart(c, '#ffffff', 74, 60); heart(c, '#ffd0de', 58, 60); },
    jazz: (c) => { px(c, '#f2c14e', 48, 61, 52); px(c, '#ffe9ad', 73, 56, 1, 7); px(c, '#ffe9ad', 70, 62, 4, 3); px(c, '#ffe9ad', 73, 56, 4, 1); },
    classical: (c) => { px(c, '#ffd23f', 12, 60, 122); px(c, '#ffd23f', 12, 63, 122); disc(c, '#ffd23f', 74, 61, 4); disc(c, '#1f1b2b', 74, 61, 2); },
    tropical: (c) => { flower(c, '#ff5d8f', '#ffe14d', 56, 54); flower(c, '#ffffff', '#ff8c42', 74, 53); flower(c, '#ff8c42', '#ffe14d', 90, 54); },
    viet: (c) => { for (const x of [58, 74, 90]) { px(c, '#ff9ecb', x, 60, 2, 4); px(c, '#ff9ecb', x + 5, 60, 2, 4); px(c, '#ffc2d9', x + 2, 58, 3, 6); px(c, '#ffffff', x + 3, 59, 1, 3); } },
    xmas: (c, s) => { for (let x = 28; x < 112; x += 6) { const y = 53 + (x % 12 ? 2 : 0); px(c, '#1f7a4d', x, y - 1, 6); px(c, (x / 6 + Math.floor(s.beat)) % 2 ? ['#ffe14d', '#7bdff2', '#5cd6a0'][(x / 6) % 3 | 0] : '#ffffff', x + 2, y, 2, 2); } disc(c, '#1f7a4d', 73, 63, 4); disc(c, '#a81f28', 73, 63, 2); px(c, '#ffe14d', 72, 66, 3, 2); },
  };

  SIDE.sad = (c, s) => { broken(c, '#c9d2ea', 70, 57, s.cry > 0.5 ? 1 : 0); for (let i = 0; i < 7; i++) { const x = 20 + i * 17, y = 53 + ((i * 5 + s.t * 5) % 14); px(c, '#6f86b8', x, y, 1, 2); } };
  // sad songs carry their own weather: a small rain cloud above the car. s.cry 0..1 sets how hard it pours
  function rain(c, s) {
    const n = Math.round((3 + 57 * s.cry ** 1.5) * s.on);
    for (let i = 0; i < n; i++) { const v = 85 + (i % 4) * 14, y = 9 + (i * 37 + s.t * v) % 70, x = 12 + (i * 53) % 124 - (y - 9) * 0.12; px(c, i % 3 ? '#8fb8ea' : '#cfe6ff', x, y, 1, 3); if (y > 74) { px(c, '#cfe6ff', x - 1, 78); px(c, '#cfe6ff', x + 2, 77); } }
  }
  function cloud(c, s) {
    const flash = s.cry > 0.75 && s.kick > 0.75, sway = Math.round(Math.sin(s.t * 0.8) * 2);
    const lo = flash ? '#c9d6f5' : '#5a6180', hi = flash ? '#ffffff' : '#7a82a3';
    for (const [x, y, r] of [[34, 7, 5], [48, 5, 6], [64, 5, 7], [82, 5, 7], [98, 5, 6], [112, 7, 5]]) disc(c, lo, x + sway, y, r + 3, Math.min(r, 5));
    for (const [x, y, r] of [[47, 3, 4], [63, 2, 5], [81, 3, 5], [97, 3, 4]]) disc(c, hi, x + sway, y, r + 2, 2);
  }

  function back(c, mood) {                                    // interior seen behind the passengers
    const p = PAINT[mood];
    px(c, INK, 26, 44, 88, 10); px(c, p.b, 27, 45, 86, 9);
    line(c, '#dfe9ff', 118, 51, 112, 33, 2);                  // windscreen frame, far side
  }
  function boot(c, mood, s) { BOOT[mood](c, s); }
  function front(c, mood, s) {
    const p = PAINT[mood];
    for (let y = SILL; y < 72; y++) {                         // silhouette: boot, doors, sloping bonnet
      const l = y < 53 ? 10 - (y - SILL) : y > 69 ? 8 : 7, r = y < 54 ? 118 + (y - SILL) * 3 : y < 57 ? 131 + (y - 54) * 2 : y > 69 ? 136 : 137;
      px(c, y < 61 ? p.a : p.b, l, y, r - l);
    }
    SIDE[mood](c, s);
    px(c, p.t, 24, SILL, 94, 2);                              // sill
    for (const x of [48, 74.5, 101]) px(c, 'rgba(0,0,0,.22)', x, 53, 1, 16);
    for (const x of [52, 79]) px(c, p.t, x, 55, 4, 1);
    px(c, '#cfd6ea', 2, 67, 12, 3); px(c, '#cfd6ea', 130, 67, 12, 3);        // bumpers
    px(c, s.on > 0.3 && s.beat % 1 < 0.3 ? '#ff8a8c' : '#c1121f', 7, 57, 3, 5);
    px(c, '#fff6c8', 133, 58, 4, 6); px(c, '#ffe27a', 133, 58, 1, 6);
    for (const x of WHEELS) { disc(c, INK, x, AXLE, 10); }
  }
  function glass(c) { line(c, '#ffffff', 122, 51, 115, 33, 2); px(c, '#ffffff', 112, 32, 5, 2); }
  function lights(c, mood, s) {                               // glow layers, drawn without an outline
    c.globalAlpha = (0.16 + 0.3 * s.kick) * s.on; c.fillStyle = '#fff3a0';
    c.beginPath(); c.moveTo(138, 58); c.lineTo(W, 54); c.lineTo(W, 74); c.lineTo(138, 64); c.fill();
    if (mood === 'edm') { c.globalAlpha = (0.35 + 0.6 * s.kick) * s.on; px(c, ['#00e5ff', '#ff3cac', '#39ff14'][Math.floor(s.beat) % 3], 14, 77, 118, 3); }
    c.globalAlpha = 1;
  }
  function wheels(c, mood, turn) {
    const p = PAINT[mood];
    for (const x of WHEELS) {
      disc(c, INK, x, AXLE, 8); disc(c, '#4a4358', x, AXLE, 6); disc(c, p.rim, x, AXLE, 4);
      for (let i = 0; i < 3; i++) { const a = turn + i * 2.094; px(c, INK, x + R(Math.cos(a) * 3), AXLE + R(Math.sin(a) * 3)); px(c, INK, x + R(Math.cos(a) * 2), AXLE + R(Math.sin(a) * 2)); }
      px(c, INK, x, AXLE);
    }
  }
  function road(c, dist) {
    px(c, INK, 3, ROAD, W - 6, 4); px(c, '#5a5470', 4, ROAD, W - 8, 1);
    for (let i = -1; i < 11; i++) { const x = ((i * 16 - dist) % 176 + 176) % 176 - 16, a = Math.max(6, x), b = Math.min(W - 6, x + 8); if (b > a) px(c, '#ffe9ad', a, ROAD + 2, b - a); }
  }
  root.Car = { W, H, ROAD, SILL, rain, cloud, back, boot, front, glass, lights, wheels, road };
})(window);
