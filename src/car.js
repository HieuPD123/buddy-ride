// The open-top car: paint and decorations per mood. Side view, driving to the right.
(function (root) {
  const { INK, px, line, disc, rows } = root.Sprites;
  const EXT = 11, FWD = 11, W = 156 + EXT + FWD, TOP = 12, H = 84 + TOP, ROAD = 80, SILL = 50, R = Math.round;
  const WHEELS = [28, 113 + FWD - 1], AXLE = 72;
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
  const SEAT = { pop: '#fff0f6', rock: '#8a1c28', edm: '#6a45d8', hiphop: '#efe4ff', chill: '#c98f6b', ballad: '#ffffff', jazz: '#d9a066', classical: '#a02c40', tropical: '#ffd9a0', viet: '#d19a5c', xmas: '#fff3e0', sad: '#666e90' };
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
    if (s.bloom > 0.4) {                                      // the rain has stopped: it stands up and flowers
      px(c, '#6b7391', 12, 42, 10, 8); px(c, '#8f98b8', 11, 41, 12, 2); line(c, '#3f9d5a', 16, 41, 16, 27); px(c, '#3f9d5a', 17, 35, 4, 2); px(c, '#3f9d5a', 12, 32, 4, 2);
      disc(c, '#e5383b', 16, 24, s.bloom > 0.7 ? 5 : 3); disc(c, '#ff7d87', 16, 23, 2); px(c, '#ffd23f', 16, 23); return;
    }
    px(c, '#6b7391', 12, 42, 10, 8); px(c, '#8f98b8', 11, 41, 12, 2);
    line(c, '#4a6b52', 16, 41, 15, 32); line(c, '#4a6b52', 15, 32, 10, 29); px(c, '#4a6b52', 17, 36, 3, 2);
    disc(c, '#8a2c45', 9, 31, 2); px(c, '#b04a64', 8, 30, 2); if ((s.t % 3) < 1.2) px(c, '#8a2c45', 8, 34 + Math.floor((s.t % 3) * 6), 2);
  };
  // paintwork on the side of the car
  const SIDE = {
    pop: (c) => { heart(c, '#ffffff', 56, 58); star(c, '#ffe14d', 80, 58); heart(c, '#ffd0de', 90, 61); },
    rock: (c) => { for (let i = 0; i < 9; i++) { const l = 26 - Math.abs(i - 4) * 2 - (i % 3) * 6; px(c, '#e5383b', 132 + FWD - l, 55 + i, l); px(c, '#ff9f1c', 132 + FWD - R(l * 0.7), 55 + i, R(l * 0.7)); px(c, '#ffe14d', 132 + FWD - R(l * 0.35), 55 + i, R(l * 0.35)); } rows(c, ['.www.', 'wkwkw', 'wwwww', '.www.', '.w.w.'], { w: '#fff', k: INK }, 70, 58); },
    edm: (c, s) => { for (let i = 0; i < 16; i++) { const h = 1 + R(8 * s.eq[i >> 1]); px(c, i % 2 ? '#ff3cac' : '#39ff14', 50 + i * 3, 66 - h, 2, h); } },
    hiphop: (c, s) => { for (const [x, w] of [[60, 5], [68, 3], [76, 5], [84, 3]]) { px(c, '#ffd23f', x, 60, w, 1); px(c, '#ffd23f', x, 64, w, 1); } star(c, '#ffd23f', 92, 59); star(c, '#ffd23f', 50, 59); },
    chill: (c) => { px(c, '#d98a94', 9 - EXT, 61, 126 + EXT + FWD, 1); disc(c, '#ffffff', 72, 57, 3, 2); disc(c, '#ffffff', 77, 57, 4, 2); },
    ballad: (c) => { heart(c, '#ff8fb8', 66, 57); heart(c, '#ffffff', 74, 60); heart(c, '#ffd0de', 58, 60); },
    jazz: (c) => { px(c, '#f2c14e', 48, 61, 52); px(c, '#ffe9ad', 73, 56, 1, 7); px(c, '#ffe9ad', 70, 62, 4, 3); px(c, '#ffe9ad', 73, 56, 4, 1); },
    classical: (c) => { px(c, '#ffd23f', 10 - EXT, 60, 124 + EXT + FWD); px(c, '#ffd23f', 10 - EXT, 63, 124 + EXT + FWD); disc(c, '#ffd23f', 74, 61, 4); disc(c, '#1f1b2b', 74, 61, 2); },
    tropical: (c) => { flower(c, '#ff5d8f', '#ffe14d', 56, 54); flower(c, '#ffffff', '#ff8c42', 74, 53); flower(c, '#ff8c42', '#ffe14d', 90, 54); },
    viet: (c) => { for (const x of [58, 74, 90]) { px(c, '#ff9ecb', x, 60, 2, 4); px(c, '#ff9ecb', x + 5, 60, 2, 4); px(c, '#ffc2d9', x + 2, 58, 3, 6); px(c, '#ffffff', x + 3, 59, 1, 3); } },
    xmas: (c, s) => { for (let x = 28; x < 112; x += 6) { const y = 53 + (x % 12 ? 2 : 0); px(c, '#1f7a4d', x, y - 1, 6); px(c, (x / 6 + Math.floor(s.beat)) % 2 ? ['#ffe14d', '#7bdff2', '#5cd6a0'][(x / 6) % 3 | 0] : '#ffffff', x + 2, y, 2, 2); } disc(c, '#1f7a4d', 73, 63, 4); disc(c, '#a81f28', 73, 63, 2); px(c, '#ffe14d', 72, 66, 3, 2); },
  };

  SIDE.sad = (c, s) => { if (s.bloom >= 1) { rows(c, ['.kk.kk.', 'kwkkkkk', 'kkkkkkk', '.kkkkk.', '..kkk..', '...k...'], { k: '#ff6f91', w: '#ffd0de' }, 70, 56); return; }       // mended
    broken(c, '#c9d2ea', 70, 57, s.cry > 0.5 ? 1 : 0); for (let i = 0; i < 7; i++) { const x = 20 + i * 17, y = 53 + ((i * 5 + s.t * 5) % 14); px(c, '#6f86b8', x, y, 1, 2); } };
  // sad songs carry their own weather: a small rain cloud above the car. s.cry 0..1 sets how hard it pours
  function rain(c, s) {
    const n = Math.round((3 + 57 * s.cry ** 1.5) * s.on);
    for (let i = 0; i < n; i++) { const v = 85 + (i % 4) * 14, y = 9 + (i * 37 + s.t * v) % 70, x = 12 + (i * 53) % 124 - (y - 9) * 0.12; px(c, i % 3 ? '#8fb8ea' : '#cfe6ff', x, y, 1, 3); if (y > 74) { px(c, '#cfe6ff', x - 1, 78); px(c, '#cfe6ff', x + 2, 77); } }
  }
  function cloud(c, s) {
    if (s.bloom >= 1) return;
    c.globalAlpha = 1 - (s.bloom || 0); c.save(); c.translate((s.bloom || 0) * 60, 0);
    const flash = s.cry > 0.75 && s.kick > 0.75, sway = Math.round(Math.sin(s.t * 0.8) * 2);
    const lo = flash ? '#c9d6f5' : '#5a6180', hi = flash ? '#ffffff' : '#7a82a3';
    for (const [x, y, r] of [[34, 7, 5], [48, 5, 6], [64, 5, 7], [82, 5, 7], [98, 5, 6], [112, 7, 5]]) disc(c, lo, x + sway, y, r + 3, Math.min(r, 5));
    for (const [x, y, r] of [[47, 3, 4], [63, 2, 5], [81, 3, 5], [97, 3, 4]]) disc(c, hi, x + sway, y, r + 2, 2);
    c.restore(); c.globalAlpha = 1;
  }

  // Oblique view from slightly above and ahead: a point on the far side sits DX right of and DY above the near one.
  const DX = 6, DY = 13, far = (k) => Math.round(DX * k / DY);
  const mix = (h, t, q) => '#' + [1, 3, 5].map((i) => R(parseInt(h.slice(i, i + 2), 16) * (1 - q) + t * q).toString(16).padStart(2, '0')).join('');
  const NOSE = 136 + FWD;                                     // x of the near front corner; everything at the front hangs on it
  const nose = (y) => (y < 54 ? 123 + (y - SILL) * 5 : y < 57 ? 142 + (y - 54) * 2 : y > 69 ? NOSE : NOSE + 1);        // where the front ends on row y
  const bonnetY = (x) => { let y = SILL; while (y < 57 && nose(y) <= x) y++; return y; };
  const bootY = (x) => (x > 9 - EXT ? SILL : 60 - EXT - x);
  function back(c, mood) {                                    // everything behind the passengers: far wall, dashboard, lids
    const p = PAINT[mood], top = mix(p.a, 255, 0.22), edge = mix(p.a, 255, 0.45);
    px(c, p.b, 24 + DX, 38, 96, 14); px(c, p.t, 23 + DX, 37, 96, 2); px(c, 'rgba(0,0,0,.3)', 24 + DX, 39, 95, 13);
    for (let k = DY; k >= 0; k--) {                           // from the far edge to the near one
      const o = far(k), shine = k === DY ? edge : k === 6 ? mix(p.a, 255, 0.34) : top;
      for (let x = 7 - EXT; x < 25; x++) px(c, x === 13 - EXT && k > 1 && k < DY ? mix(p.a, 0, 0.12) : shine, x + o, bootY(x) - k, 1, 2);
      // the front face: upper half in the body colour, grille between the lamps, lower half darker
      const fx = NOSE + o;
      px(c, mix(p.a, 0, 0.2), fx, 57 - k, 2, 5); px(c, mix(p.b, 0, 0.28), fx, 61 - k, 2, 9);
      if (k > 2 && k < 10) { px(c, INK, fx, 59 - k, 2, 6); px(c, '#cfd6ea', fx, 60 - k, 2, 1); px(c, '#8a8fa8', fx, 62 - k, 2, 1); }
      if (k > 10) { px(c, '#fff6c8', fx, 58 - k, 2, 6); px(c, '#ffe27a', fx, 63 - k, 2, 1); }
      px(c, '#aab3cc', 139 + FWD + o, 67 - k, 3, 3);                // bumper wraps round to the far side
      for (let x = 118; x < 137 + FWD; x++) px(c, shine, x + o, bonnetY(x) - k, 1, 2);
    }
    // the far edge is one straight line from the tail, behind everybody, to the nose
    px(c, p.t, 8 - EXT + DX, SILL - DY, 110 + EXT, 2);
    for (let k = DY; k >= 0; k--) { px(c, SEAT[mood], 24 + far(k), SILL - 1 - k, 7, 3); px(c, 'rgba(0,0,0,.22)', 29 + far(k), SILL - 1 - k, 2, 3); }      // back of the rear seat
    px(c, '#4a4358', 112 + DX, 39, 5, 12); px(c, '#4a4358', 112, 45, 8, 7); px(c, '#6b6480', 112 + DX, 39, 5, 2);
    line(c, '#dfe9ff', 123 + DX, 38, 117 + DX, 21, 2);        // windscreen, far pillar
  }
  // The car is seen slightly from above, so its far side sits higher. The bench of the far row covers their laps.
  function bench(c, mood) {
    const k = SEAT[mood];
    px(c, k, 31, 41, 82, 11); px(c, 'rgba(255,255,255,.35)', 33, 41, 78, 1); px(c, 'rgba(0,0,0,.18)', 33, 45, 78, 7);
    for (const x of [60, 87]) px(c, 'rgba(0,0,0,.25)', x, 41, 1, 11);
  }
  function boot(c, mood, s) { c.save(); c.translate(-8, -5); BOOT[mood](c, s); c.restore(); }      // standing in the middle of the lid
  function front(c, mood, s) {
    const p = PAINT[mood];
    for (let y = SILL; y < 72; y++) {                         // silhouette: boot, doors, sloping bonnet
      const l = (y < 53 ? 10 - (y - SILL) : y > 69 ? 8 : 7) - EXT, r = nose(y);
      px(c, y < 61 ? p.a : p.b, l, y, r - l);
    }
    SIDE[mood](c, s);
    px(c, p.t, 24, SILL, 94, 2);                              // sill
    for (const x of [48, 74.5, 101]) px(c, 'rgba(0,0,0,.22)', x, 53, 1, 16);
    for (const x of [52, 79]) px(c, p.t, x, 55, 4, 1);
    px(c, '#cfd6ea', 2 - EXT, 67, 12, 3); px(c, '#cfd6ea', 130 + FWD, 67, 12, 3);        // bumpers
    px(c, s.on > 0.3 && s.beat % 1 < 0.3 ? '#ff8a8c' : '#c1121f', 7 - EXT, 57, 3, 5);
    px(c, '#fff6c8', 133 + FWD, 58, 4, 6); px(c, '#ffe27a', 133 + FWD, 58, 1, 6);
    for (const x of WHEELS) { disc(c, INK, x, AXLE, 10); }
  }
  function glass(c) { line(c, '#ffffff', 123, 51, 117, 34, 2); line(c, '#ffffff', 117, 34, 117 + DX, 21, 2); line(c, '#cfd6ea', 124, 51, 123 + DX, 38, 1); }
  function lights(c, mood, s) {                               // glow layers, drawn without an outline
    c.globalAlpha = (0.16 + 0.3 * s.kick) * s.on; c.fillStyle = '#fff3a0';
    c.beginPath(); c.moveTo(138 + FWD, 58); c.lineTo(143 + FWD, 45); c.lineTo(156 + FWD, 43); c.lineTo(156 + FWD, 74); c.lineTo(138 + FWD, 64); c.fill();
    c.globalAlpha = 0.28; for (let k = 0; k < 10; k++) px(c, '#000000', 14 - EXT + far(k), ROAD - 1 - k, 122 + EXT + FWD);      // shadow under the car
    if (mood === 'edm') { c.globalAlpha = (0.35 + 0.6 * s.kick) * s.on; px(c, ['#00e5ff', '#ff3cac', '#39ff14'][Math.floor(s.beat) % 3], 14, 77, 118, 3); }
    c.globalAlpha = 1;
  }
  function wheels(c, mood, turn, place = (x) => x) {
    const p = PAINT[mood];
    for (const x of WHEELS.map(place)) {
      disc(c, INK, x, AXLE, 8); disc(c, '#4a4358', x, AXLE, 6); disc(c, p.rim, x, AXLE, 4);
      for (let i = 0; i < 3; i++) { const a = turn + i * 2.094; px(c, INK, x + R(Math.cos(a) * 3), AXLE + R(Math.sin(a) * 3)); px(c, INK, x + R(Math.cos(a) * 2), AXLE + R(Math.sin(a) * 2)); }
      px(c, INK, x, AXLE);
    }
  }
  function road(c, dist) {                                    // a slab of asphalt seen from the same angle as the car
    for (let k = DY; k >= 0; k--) { px(c, INK, 1 - EXT + far(k), ROAD - k, W - 8); px(c, k === DY ? '#8a84a3' : k > 9 ? '#625c7a' : '#575170', 2 - EXT + far(k), ROAD - k, W - 10); }
    px(c, INK, 1 - EXT + DX, ROAD - DY - 1, W - 8); px(c, INK, 1 - EXT, ROAD, W - 8, 4); px(c, '#3d3752', 2 - EXT, ROAD + 1, W - 10, 2);
    for (let i = 0; i < 13; i++) {
      const x = ((i * 16 - dist) % 208 + 208) % 208 - 16 - EXT;
      for (let k = 1; k < 3; k++) { const l = Math.max(3 - EXT, x), r = Math.min(W - 9 - EXT, x + 9); if (r > l) px(c, '#ffe9ad', l + far(k), ROAD - k, r - l); }
    }
  }
  // out of petrol: a sign over the bonnet, with a needle twitching on empty
  function noPetrol(c, t, fill = 0) {                         // fill 0..1: the can is being emptied into the tank
    c.save(); c.translate(FWD, 0);
    const up = Math.min(1, t * 4), y = 2 + R((1 - up) * 6), blink = t % 1 < 0.6;
    px(c, INK, 131, y, 23, 20); px(c, INK, 130, y + 1, 25, 18); px(c, '#fff8e8', 132, y + 1, 21, 18); px(c, '#fff8e8', 131, y + 2, 23, 16);
    px(c, INK, 133, y + 20, 5); px(c, INK, 133, y + 21, 3); px(c, '#fff8e8', 134, y + 18, 3, 2);
    const k = fill ? '#2d9d62' : blink ? '#e5383b' : '#f0a3a5';
    px(c, k, 136, y + 4, 8, 12); px(c, '#fff8e8', 138, y + 6, 4, 3); px(c, k, 135, y + 15, 10, 2);           // pump
    px(c, k, 145, y + 8, 2); px(c, k, 147, y + 5, 1, 8); px(c, k, 145, y + 12, 2); px(c, k, 146, y + 4);
    if (fill) { const h = R(10 * fill); px(c, '#d9efe0', 149, y + 5, 3, 11); px(c, '#ffb02e', 149, y + 16 - h, 3, h); }
    else { line(c, INK, 134, y + 16, 150, y + 3, 1); line(c, INK, 135, y + 16, 151, y + 3, 1); }
    c.restore();
  }
  function rope(c) { for (let x = 145 + FWD; x < 157 + FWD; x++) px(c, x % 4 < 2 ? '#d9b45b' : '#a8823a', x, 64 - R((x - 145 - FWD) * 0.3), 1, 2); }      // towed away
  // t: seconds since the skid began; it arrives at HIT. A rubbery cartoon pole.
  const HIT = 0.7, POLE = 144 + FWD;
  function pole(c, t, bird = true) {
    const come = Math.max(0, HIT - t), q = t - HIT, sway = q < 0 ? 0 : 3 + 10 * Math.exp(-1.5 * q) * Math.cos(q * 13), base = ROAD - 5;
    const at = (y) => R(POLE + come * 60 + sway * ((base - y) / 70) ** 2);
    for (let y = base; y > 3; y--) { px(c, INK, at(y) - 1, y, 6); px(c, '#b9b4c6', at(y), y, 4); px(c, '#dcd8e6', at(y), y); if (y > 56 && y < 66) px(c, y % 4 < 2 ? '#ffd23f' : '#2b2735', at(y), y, 4); }
    const x = at(6); px(c, INK, x - 13, 5, 22, 5); px(c, '#9c6b3f', x - 12, 6, 20, 3);
    for (const d of [-11, 0, 5]) { px(c, INK, x + d - 1, 1, 4, 4); px(c, '#7bdff2', x + d, 2, 2, 3); }
    px(c, INK, at(base) - 3, base, 10, 2);
    if (q >= 0 && bird) {                                     // a bird was sitting there: it flaps about, then settles again
      const hop = q < 1.2 && (q * 8 & 1) ? 1 : 0, bx = x - 7, by = 1 - Math.min(1, hop);
      px(c, '#ffd23f', bx, by + 1, 5, 4); px(c, '#ff8c42', bx - 1, by + 2); px(c, INK, bx + 1, by + 2); if (hop) px(c, '#fff3b0', bx + 2, by - 1, 3, 2);
    }
    if (q >= 0 && q < 0.4) {                                  // comic-book burst
      const r = 5 + q * 22; for (let i = 0; i < 12; i++) { const a = i * Math.PI / 6, l = i % 2 ? r : r * 1.7; line(c, i % 2 ? '#ffffff' : '#ffd23f', 143 + FWD, 55, 143 + FWD + Math.cos(a) * l, 55 + Math.sin(a) * l * 0.8, 2); }
      disc(c, '#ffffff', 143 + FWD, 55, R(r * 0.5));
    }
  }
  // the bonnet has sprung open: engine bay underneath, with a spring that went "boing". q: seconds since the bump
  function bay(c, q) {
    for (let k = 1; k < DY; k++) for (let x = 124; x < 143; x++) px(c, x < 126 ? '#17121f' : '#2b2437', x + far(k), bonnetY(x) - k, 1, 2);
    px(c, '#8a8fa8', 131, 44, 10, 6); px(c, '#b9bfd6', 131, 44, 10, 2); for (const x of [132, 135, 138]) px(c, '#5a5470', x, 47, 2, 2);
    px(c, '#e5383b', 143, 46, 4, 5); px(c, '#ffd23f', 143, 45);
    const h = 9 + R(11 * Math.exp(-1.6 * q) * Math.cos(q * 15) + 2 * Math.sin(q * 4));
    for (let i = 0; i < h; i++) px(c, i % 2 ? '#cfd6ea' : '#8a8fa8', 135 + (i % 4 < 2 ? 0 : 2), 43 - i, 3);
    disc(c, '#ffd23f', 137 + R(Math.sin(q * 6)), 41 - h, 2); px(c, '#fff6c8', 136 + R(Math.sin(q * 6)), 40 - h);
  }
  function lid(c, mood, q) {
    const p = PAINT[mood], a = 1.05 + 0.75 * Math.exp(-3 * q) * Math.cos(q * 14) - Math.exp(-16 * q) * 1.6, L = 24, sx = Math.cos(a) * L, sy = -Math.sin(a) * L;
    for (let k = DY; k >= 0; k--) {
      const x = 122 + far(k), y = SILL - 1 - k;
      line(c, k === DY || k === 0 ? mix(p.a, 255, 0.4) : mix(p.a, 255, 0.12), x, y, x + sx, y + sy, 2);
      if (k > 2 && k < DY - 2) line(c, mix(p.a, 0, 0.25), x + sx * 0.2, y + sy * 0.2, x + sx * 0.8, y + sy * 0.8, 2);
    }
  }
  function plaster(c) {                                       // a sticking plaster on the wing: strip with a white dotted pad in the middle
    rows(c, ['.oooolwwwwwloooo.', 'ooooolwhwhwlooooo', 'ohoholwwwwwlohoho', 'ooooolwhwhwlooooo', '.ddddlwwwwwldddd.'], { o: '#ffc48c', d: '#eba869', h: '#d98f55', l: '#d98f55', w: '#ffffff' }, 122, 55);
  }
  root.Car = { EXT, TOP, HIT, pole, plaster, bay, lid, W, H, ROAD, SILL, rain, cloud, bench, noPetrol, rope, back, boot, front, glass, lights, wheels, road };
})(window);
