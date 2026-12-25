// What makes each style its own: how it takes off in the chorus and the little scene after the song. One entry per style,
// every hook optional. S: { t, beat, kick, heat 0..1 (chorus), build 0..1 (just before it), on, energy, dist, after (seconds
// into the last scene, -1 before it), band }. Coordinates are the car's; the picture spans x -11..167, y -12..84.
//   behind(g, S) front(g, S)  draw behind / in front of the car     body(S)  extra { dx, rise, tilt } for the suspension
//   pose(b, p, S)  change a pose     face(b, S)  an expression or nothing     inst(b, S)  another instrument     live(b, S)
//   head(c, b, S, geo)  draw on the head, under the hat     stand(b, S)  on their feet?     step(band, dt, S)  particles
(function (root) {
  const { INK, px, line, disc, rows } = root.Sprites, R = Math.round, PI = Math.PI;
  const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v)), mod = (a, n) => ((a % n) + n) % n;
  const chance = (dt, perSecond) => Math.random() < dt * perSecond;
  const throwIt = (band, kind, x, y, vx, vy, life) => { band.emit(kind, x, y); const p = band.fx[band.fx.length - 1]; if (p) { p.vx = vx; p.vy = vy; p.life = life || p.life; } };
  const alpha = (g, a, fn) => { const old = g.globalAlpha; g.globalAlpha = old * clamp(a); fn(); g.globalAlpha = old; };
  // darken only what has been drawn, never the desktop around it
  const dim = (g, a) => { g.save(); g.globalCompositeOperation = 'source-atop'; g.globalAlpha = clamp(a); g.fillStyle = '#0b0716'; g.fillRect(-20, -20, 220, 130); g.restore(); };
  const starry = (g, S, n, a) => alpha(g, a, () => { for (let i = 0; i < n; i++) { const tw = Math.sin(S.t * 2 + i * 1.9); if (tw > -0.5) px(g, tw > 0.6 ? '#ffffff' : '#cfd8ff', mod(i * 47, 170) - 8, mod(i * 19, 26) - 11, 1 + (tw > 0.8), 1 + (tw > 0.8)); } });
  const moon = (g, x, y, a) => alpha(g, a, () => { disc(g, INK, x, y, 8); disc(g, '#fff4cf', x, y, 7); disc(g, '#ffe3a6', x - 2, y - 2, 1); disc(g, '#ffe3a6', x + 3, y + 1, 1); });
  const cone = (g, x, top, bottom, half, a, k = '#fff3b0') => alpha(g, a, () => { g.fillStyle = k; g.beginPath(); g.moveTo(x - 2, top); g.lineTo(x - half, bottom); g.lineTo(x + half, bottom); g.lineTo(x + 2, top); g.fill(); });
  const near = (b) => ['pig', 'cat', 'penguin'].includes(b.key), driver = (b) => b.key === 'penguin';
  const happy = (b, S) => ({ eyes: b.blink < 0 ? 'sleep' : 'happy', mouth: 3 });

  const ACTS = {
    // ---------------------------------------------------------------------------------------------------------------- pop
    pop: {
      behind(g, S) {                                          // balloons go up in the chorus
        if (S.heat > 0.05) alpha(g, S.heat, () => { for (let i = 0; i < 6; i++) { const x = 6 + i * 30 + R(Math.sin(S.t + i) * 3), y = 60 - mod(S.t * 16 + i * 37, 84), k = ['#ff5d8f', '#ffe14d', '#7bdff2', '#b18cff', '#ff9f43', '#5cd6a0'][i]; line(g, '#ffffff', x, y + 5, x + R(Math.sin(S.t * 3 + i)), y + 12); disc(g, INK, x, y, 5, 6); disc(g, k, x, y, 4, 5); px(g, '#ffffff', x - 2, y - 3, 1, 2); } });
      },
      stand: (b, S) => S.heat > 0.45 && !driver(b),
      inst: (b, S) => (b.key === 'bear' || b.key === 'bunny' || b.key === 'frog') && S.heat > 0.6 && Math.floor(S.beat / 4) % 2 ? 'hearts' : null,
      pose(b, p, S) {
        if (S.after >= 0) { p.x = p.y = p.hy = 0; p.tilt = S.after > 0.9 ? [3, -3, 2, -2, 3, -2][b.i] : 0; return; }
        if (S.heat > 0.4 && !driver(b)) { const q = Math.sin(PI * S.beat); p.x = 3 * q * S.heat; p.tilt = 4 * q * S.heat; }       // everybody the same way
      },
      face(b, S) { if (S.after > 1.5) return b.key === 'bunny' ? { eyes: 'sleep', mouth: 1 } : b.key === 'frog' ? { eyes: 'wide', mouth: 4 } : happy(b, S); if (S.after >= 0) return { eyes: 'happy', mouth: 0 }; if (S.heat > 0.7 && !driver(b) && Math.floor(S.beat / 2 + b.i) % 3) return { eyes: 'happy', mouth: b.key === 'cat' ? 1 + R(3 * S.band.vocal) : 2 }; },
      live: (b, S) => S.after >= 0.9,
      step(band, dt, S) { if (S.heat > 0.6 && chance(dt, 7)) band.emit(Math.random() < 0.7 ? 'confetti' : 'heart', Math.random() * 150, 4 + Math.random() * 20); },
      front(g, S) {                                           // say cheese: flash, and a snapshot with somebody blinking
        const a = S.after; if (a < 0) return;
        if (a > 1.4 && a < 1.75) alpha(g, 1 - (a - 1.4) / 0.35, () => { g.save(); g.globalCompositeOperation = 'source-atop'; px(g, '#ffffff', -20, -20, 220, 130); g.restore(); for (let i = 0; i < 10; i++) { const q = i * PI / 5; line(g, '#ffffff', 78 + Math.cos(q) * 40, 30 + Math.sin(q) * 24, 78 + Math.cos(q) * 78, 30 + Math.sin(q) * 40, 2); } });
        if (a > 1.55) { const z = 11 - R(Math.min(1, (a - 1.55) * 6) * 3); px(g, INK, -z, -12, 157 + 2 * z, 1); for (const [x, y, w, h] of [[-10, -11, 177, 4], [-10, -11, 4, 94], [163, -11, 4, 94], [-10, 77, 177, 6]]) px(g, '#fffaf0', x, y, w, h); rows(g, ['.k.k.', 'kkkkk', 'kkkkk', '.kkk.', '..k..'], { k: '#ff5d8f' }, 76, 78); }
      },
    },
    // ---------------------------------------------------------------------------------------------------------------- edm
    edm: {
      behind(g, S) {
        const n = S.heat > 0.1 ? 6 : 0;
        for (let i = 0; i < n; i++) { const left = i < 3, x = left ? 6 : 140, a = (left ? -0.9 : -2.24) + 0.55 * Math.sin(S.beat * PI / 2 + i * 1.3); alpha(g, S.heat * (0.45 + 0.55 * S.kick), () => line(g, ['#39ff14', '#00e5ff', '#ff3cac'][i % 3], x, 36, x + Math.cos(a) * 120, 36 + Math.sin(a) * 120, 1 + (S.kick > 0.6))); }
        if (S.build > 0.1) { const f = Math.floor(S.t * (4 + 14 * S.build)) % 2; if (f) for (let i = 0; i < 5; i++) alpha(g, S.build, () => px(g, '#ffffff', 10 + i * 34, 30 - (i % 2) * 6, 3, 3)); }
      },
      body: (S) => ({ dx: S.build > 0.1 ? R(Math.sin(S.t * 60) * 1.6 * S.build) : 0, rise: -4 * S.heat * Math.abs(Math.sin(PI * S.beat)), tilt: 0 }),
      stand: (b, S) => S.heat > 0.45 && !driver(b),
      pose(b, p, S) { if (S.after > 0.5) { if (b.key === 'pig') { const q = S.t * 5; p.y = -7 * Math.abs(Math.sin(q)); p.x = 3 * Math.sin(q); p.tilt = 4 * Math.sin(q); } else { p.x = p.y = 0; p.hy = 2; p.tilt = S.after > 2.5 && !driver(b) ? (b.key === 'cat' || b.key === 'bear' ? -4 : -2) : 0; } } else if (S.build > 0.3) p.hy += 2 * S.build; },
      face(b, S) { if (S.after > 0.5) return b.key === 'pig' ? { eyes: 'happy', mouth: 3 } : { eyes: S.after > 2.5 ? 'half' : 'sleep', mouth: 0 }; if (S.build > 0.5) return { eyes: 'wide', mouth: 1 }; },
      live: (b, S) => S.after > 0.5 && b.key === 'pig',
      inst: (b, S) => (S.after > 0.5 && !near(b) || S.after > 0.5 && b.key === 'cat' ? 'crossed' : null),
      step(band, dt, S) { if (S.took) { for (let i = 0; i < 26; i++) throwIt(band, i % 3 ? 'confetti' : 'square', i % 2 ? 8 : 138, 34, (i % 2 ? 1 : -1) * (15 + Math.random() * 70), -30 - Math.random() * 45, 2.4); } },
      front(g, S) {                                           // somebody pulled the plug, Ủn has not noticed
        if (S.after < 0.4) return;
        dim(g, 0.78 * clamp((S.after - 0.4) * 8));
        const pig = S.band.buddies.find((b) => b.key === 'pig'); g.save(); g.beginPath(); g.rect(8, -12, 40, 61); g.clip(); S.band.buddy(g, pig); g.restore();
        cone(g, 30, -12, 50, 22, 0.26, ['#ffe14d', '#ff9ecb', '#7bdff2'][Math.floor(S.t * 2) % 3]);
      },
    },
    // ------------------------------------------------------------------------------------------------------------- hiphop
    hiphop: {
      body: (S) => { const q = S.beat % 4, side = Math.floor(S.beat / 2) % 2 ? 1 : -1, pop = Math.abs(Math.sin(PI * S.beat)); return { dx: 0, rise: -5 * S.heat * pop, tilt: S.heat * side * (q > 2 ? 9 : 6) * pop }; },
      stand: (b, S) => S.heat > 0.45 && (b.key === 'cat' || b.key === 'bear' || b.key === 'frog' || b.key === 'bunny'),
      step(band, dt, S) { if (S.heat > 0.6 && chance(dt, 6)) throwIt(band, 'cash', 30 + Math.random() * 80, 14, (Math.random() - 0.3) * 60, -34 - Math.random() * 20, 2.6); if (S.on > 0.5 && chance(dt, 1.5)) band.emit('gold', [34, 61, 88][Math.floor(Math.random() * 3)], 48); if (S.after >= 0.95 && S.was < 0.95) for (let i = 0; i < 6; i++) throwIt(band, 'smoke', 68, 76, (i - 2.5) * 14, -6, 0.8); },
      inst: (b, S) => (b.key === 'cat' && S.after > 0.3 ? 'crossed' : null),
      pose(b, p, S) { if (S.after >= 0) { p.x = p.y = 0; p.hy = S.after > 1.2 ? 1.5 * Math.abs(Math.sin(S.t * 2.2)) : 0; p.tilt = b.key === 'cat' && S.after > 0.3 ? -2 : 0; } },
      face(b, S) { if (S.after >= 0) return b.key === 'cat' || S.after > 1.9 ? { eyes: 'half', mouth: 0 } : { eyes: 'wide', mouth: S.after > 0.95 ? 3 : 0 }; },
      hats: (b, S) => (S.after > 1.6 ? [['shades', '#17121f', '#8f9bd6', -Math.max(0, R((2.2 - S.after) * 30))]] : null),       // deal with it
      live: (b, S) => S.after > 0.3 && b.key === 'cat',
      front(g, S) {                                           // the microphone leaves the hand, and the building
        const a = S.after - 0.3; if (a < 0) return;
        const fall = Math.min(1, a / 0.65), hop = a > 0.65 && a < 1.1 ? 6 * Math.sin((a - 0.65) / 0.45 * PI) : 0, x = 68 + 4 * Math.min(1, a / 1.1), y = 40 + 36 * fall * fall - hop;
        line(g, INK, x - 3, y, x + 5, y + (a < 0.65 ? 5 : 1), 4); line(g, '#3b3450', x, y, x + 5, y + (a < 0.65 ? 4 : 0), 2); disc(g, '#cdd3ea', x - 2, y, 2); px(g, '#8f97b8', x - 3, y, 3);
        if (a > 0.65 && a < 2.4) for (let i = 0; i < 3; i++) alpha(g, 1 - (a - 0.65) / 1.75, () => { const r = 6 + i * 5 + mod(S.t * 12, 5); for (const s of [-1, 1]) line(g, '#ffe14d', x + s * r, y - 4 - i, x + s * r, y + 1 + i, 1); });
      },
    },
    // ------------------------------------------------------------------------------------------------------------ tropical
    tropical: {
      behind(g, S) {                                          // sunset and sea along the road
        const h = Math.max(S.heat, S.after >= 0 ? 1 : 0.35 * S.on), y = 46 - R(14 * h);
        alpha(g, 0.35 + 0.65 * h, () => { if (h > 0.05) { disc(g, '#ff8c61', 78, y, 34); disc(g, '#ffc36b', 78, y, 30); disc(g, '#ffe8a3', 78, y, 23); for (let i = 0; i < 4; i++) px(g, '#ff8c61', 44, y + 6 + i * 6, 69, 1 + (i >> 1)); } });
        for (let i = 0; i < 172; i++) { const q = 2 * Math.sin(i * 0.22 + S.t * 3) + Math.sin(i * 0.09 - S.t * 2); px(g, '#1fa7b8', i - 7, 63 + R(q), 1, 6); if (q > 1.5) px(g, '#ffffff', i - 7, 62 + R(q)); else if (i % 7 === 0) px(g, '#5ad0d0', i - 7, 66 + R(q), 3); }
      },
      stand: (b, S) => S.heat > 0.45 && !driver(b),
      pose(b, p, S) { if (S.heat > 0.4 && !driver(b)) { const q = Math.sin(PI * S.beat + b.i * PI); p.x = 5 * q * S.heat; p.tilt = -6 * q * S.heat; } if (S.after >= 0) { p.x = p.y = p.tilt = 0; p.hy = S.after > 0.9 ? R(Math.sin(S.t * 14 + b.i)) * 0.6 : 0; } },
      step(band, dt, S) { if (S.heat > 0.5 && chance(dt, 8)) band.emit(Math.random() < 0.6 ? 'flower' : 'leaf', Math.random() * 150, -4 + Math.random() * 12); if (S.after > 1 && chance(dt, 4)) { const k = [34, 61, 88, 49, 76, 103][Math.floor(Math.random() * 6)]; band.emit('steam', k, k === 34 || k === 61 || k === 88 ? 28 : 12); } },
      face(b, S) { if (S.after > 0.8) return { eyes: 'none', mouth: S.after < 2.2 ? 3 : 0 }; },
      nohats: (b, S, n) => S.after > 0.8 && n === 'shades',
      head(c, b, S, geo) {                                    // sunburn, except where the sunglasses were
        if (S.after < 0.8) return; const a = clamp((S.after - 0.8) * 1.5), { ey, ex, key, fur } = geo;
        c.save(); c.globalCompositeOperation = 'source-atop'; c.globalAlpha = 0.55 * a; px(c, '#ff2f3a', -16, geo.top - 2, 32, 34); c.restore();
        if (key === 'frog') { for (const s of [-1, 1]) { const x = s < 0 ? -ex - 3 : ex - 2; px(c, '#eaffdf', x, ey - 2, 5, 5); px(c, INK, x + 1, ey - 1, 2, 3); } return; }
        px(c, '#fff6ea', -9, ey - 1, 18, 1); for (const s of [-1, 1]) { const x = s < 0 ? -9 : 2; px(c, '#fff6ea', x, ey - 1, 7, 5); const e = s < 0 ? -ex - 1 : ex - 1; if (b.blink < 0) px(c, INK, e, ey + 1, 2); else px(c, INK, e, ey, 2, 3); }
      },
    },
    // --------------------------------------------------------------------------------------------------------------- xmas
    xmas: {
      behind(g, S) { if (S.heat > 0.05) for (let i = 0; i < 34; i++) { const y = mod(S.t * (22 + (i % 5) * 5) + i * 31, 82) - 12, x = mod(i * 53 + Math.sin(S.t + i) * 5, 176) - 9; alpha(g, S.heat, () => px(g, '#ffffff', x, y, 1 + (i % 3 === 0), 1 + (i % 3 === 0))); } },
      stand: (b, S) => S.heat > 0.45 && !driver(b),
      step(band, dt, S) { if (S.heat > 0.5 && chance(dt, 3)) throwIt(band, 'gift', 30 + Math.random() * 80, 12, (Math.random() - 0.4) * 50, -40 - Math.random() * 14, 2.4); if (S.after >= 2 && S.was < 2) for (let i = 0; i < 26; i++) throwIt(band, i % 2 ? 'confetti' : 'star', 66, 48, (Math.random() - 0.5) * 120, -30 - Math.random() * 40, 2.2); },
      pose(b, p, S) { if (S.after >= 0 && S.after < 2) { p.x = p.y = 0; p.hy = 2; p.tilt = clamp((61 - geoX[b.key]) / 14, -3, 3); } },
      face(b, S) { if (S.after >= 2) return happy(b, S); if (S.after >= 0) return { eyes: 'wide', mouth: S.after > 1 ? 1 : 0 }; },
      live: (b, S) => S.after > 2,
      front(g, S) {                                           // a present that wobbles, then quacks
        const a = S.after; if (a < 0.1) return;
        const shake = a > 0.9 && a < 2 ? R(Math.sin(S.t * 45) * 1.5) : 0, y = 84 - R(28 * clamp(a * 3)), x = 52 + shake, up = a > 2 ? clamp((a - 2) * 4) : 0;
        if (up) { g.save(); g.beginPath(); g.rect(20, -12, 90, y + 18); g.clip(); root.Rescue.bird(g, { mood: 'xmas', time: S.t, t: 5, beat: S.t * 2, party: true }, x + 14, y + 6 - R(10 * up) - R(2 * Math.abs(Math.sin(S.t * 6))), true); g.restore(); }
        px(g, INK, x - 1, y + 5, 30, 24); px(g, '#2d9d62', x, y + 6, 28, 22); px(g, '#23804f', x, y + 22, 28, 6); px(g, '#ffd23f', x + 12, y + 6, 4, 22); px(g, '#ffd23f', x, y + 15, 28, 3);
        const lx = x + R(24 * up), ly = y - R(14 * up * (2 - up)) + R(up * 18 * Math.max(0, a - 2.2) * (a < 2.9 ? 1 : 0)); if (a < 2.7) { px(g, INK, lx - 2, ly - 1, 32, 8); px(g, '#36b374', lx - 1, ly, 30, 6); px(g, '#ffd23f', lx + 12, ly, 4, 6); px(g, '#ffd23f', lx + 7, ly - 4, 6, 4); px(g, '#ffd23f', lx + 15, ly - 4, 6, 4); }
      },
    },
    // -------------------------------------------------------------------------------------------------------------- chill
    chill: {                                                  // never takes off; just gets cosier
      behind(g, S) { const a = Math.max(S.on, S.after >= 0 ? 1 : 0); starry(g, S, 16, 0.9 * a); moon(g, 146, 0, 0.9 * a); const q = mod(S.t, 9); if (q < 0.7) alpha(g, a, () => line(g, '#ffffff', 20 + q * 80, -11 + q * 18, 12 + q * 80, -13 + q * 18)); },
      pose(b, p, S) { const q = 0.5 + 0.5 * Math.sin(S.t * 1.3); if (b.key === 'pig') { p.tilt = 5; p.x = 2; p.hy = 1 + q; } if (S.after >= 0.4) { p.x = p.y = 0; p.hy = 2 + q; p.tilt = [4, -3, 4, 5, -4, 0][b.i]; } },
      face: (b, S) => (S.after >= 0.4 || b.key === 'pig' ? { eyes: 'sleep', mouth: 0 } : null),
      step(band, dt, S) { if ((S.on > 0.5 || S.after >= 0) && chance(dt, 1.6)) band.emit('steam', 61 + Math.random() * 3, 44); if ((S.after > 0.8 || S.on > 0.6) && chance(dt, S.after > 0.8 ? 1.4 : 0.35)) band.emit('zz', S.after > 0.8 ? [34, 61, 49, 76, 103][Math.floor(Math.random() * 5)] + 8 : 44, S.after > 0.8 ? 12 : 26); },
      front(g, S) {                                           // the duck tiptoes along the door and tucks them in
        const u = clamp((S.after - 1.2) / 2.2); if (S.after < 0.6) return;
        const w = R(84 * u), pal = ['#d98a94', '#f7d9a8', '#8fb8a8', '#c9a7ff'];
        if (w > 0) { px(g, INK, 22, 45, w + 2, 13); for (let x = 0; x < w; x++) for (let k = 0; k < 2; k++) px(g, pal[(Math.floor(x / 9) + k) % 4], 23 + x, 46 + k * 5, 1, 6); for (let x = 0; x < w; x += 9) px(g, '#fff6e6', 23 + x, 46, 1, 11); px(g, '#fff6e6', 23, 45, w, 1); }
        const dx = S.after < 1.2 ? 4 + 16 * (S.after - 0.6) / 0.6 : 22 + 84 * u; root.Rescue.bird(g, { mood: 'chill', time: S.t, t: 1, beat: 0 }, dx + 4 + (u >= 1 ? 4 : 0), 57 - (u < 1 ? Math.floor(S.t * 6) % 2 : 0), true);
      },
    },
    // ------------------------------------------------------------------------------------------------------------- ballad
    ballad: {
      behind(g, S) { const a = Math.max(S.heat * 0.9, S.after >= 0 ? 1 : 0); if (a > 0.02) { starry(g, S, 26, a); for (let i = 0; i < 7; i++) alpha(g, a * (0.5 + 0.5 * Math.sin(S.t * 3 + i * 2)), () => px(g, '#ffe98a', 8 + mod(i * 61 + Math.sin(S.t * 0.7 + i) * 12, 150), 8 + mod(i * 23, 26) + Math.sin(S.t + i * 2) * 4, 2, 2)); } if (S.after > 2.6 && S.after < 3.5) { const q = S.after - 2.6; line(g, '#ffffff', 10 + q * 150, -10 + q * 26, -6 + q * 150, -14 + q * 26, 2); } },
      pose(b, p, S) {
        if (S.after >= 0) { const u = clamp(S.after / 1.4); p.x = p.y = 0; p.hy = 1; if (b.key === 'pig') { p.x = 3 * u; p.tilt = 5 * u; } else if (b.key === 'cat') { p.x = -3 * u; p.tilt = -5 * u; } else p.tilt = { bear: 4, bunny: -4, frog: 0, penguin: 0 }[b.key] * u; return; }
        if (S.heat > 0.3 && !driver(b)) { const q = Math.sin(PI * S.beat / 2); p.x = 4 * q * S.heat + p.x * (1 - S.heat); p.tilt = 6 * q * S.heat + p.tilt * (1 - S.heat); }        // arm in arm, all one way
      },
      face(b, S) { if (S.after >= 0) return { eyes: S.after > 2.5 && S.after < 3.8 && !near(b) ? 'wide' : 'soft', mouth: S.after > 2.7 && S.after < 3.8 && !near(b) ? 1 : 0 }; },
      step(band, dt, S) { if (S.heat > 0.5 && chance(dt, 9)) band.emit('petal', Math.random() * 165, -8 + Math.random() * 10); if (S.after > 1.4 && chance(dt, 1.6)) throwIt(band, 'heart', 48, 26, (Math.random() - 0.5) * 8, -12, 2.2); },
    },
    // --------------------------------------------------------------------------------------------------------------- jazz
    jazz: {
      behind(g, S) {                                          // street lamps drift past; afterwards one is left
        const lamp = (x, lit) => { px(g, INK, x - 1, -8, 4, 76); px(g, '#5a5470', x, -8, 2, 76); px(g, INK, x - 7, -11, 16, 5); px(g, '#5a5470', x - 6, -10, 14, 3); px(g, lit ? '#fff0b8' : '#3a3450', x - 4, -7, 10, 3); if (lit) cone(g, x + 1, -5, 66, 30, 0.16 + 0.08 * S.kick, '#ffe2a0'); };
        if (S.after >= 0) { const a = S.after; lamp(20, a < 1.2 || (a < 2.1 && Math.sin(a * 40) > 0)); return; }
        if (S.on > 0.2) for (let i = 0; i < 3; i++) lamp(mod(i * 80 - S.dist * 0.55, 240) - 40, true);
      },
      stand: (b, S) => b.key === 'pig' && S.heat > 0.45,
      inst: (b, S) => (S.heat > 0.55 && ['bear', 'bunny', 'frog'].includes(b.key) ? 'snap' : null),
      pose(b, p, S) { if (b.key === 'pig' && S.heat > 0.4) { p.tilt = -5 * Math.sin(PI * S.beat / 2); p.hy = -1; } if (S.after >= 0) { p.x = p.y = 0; p.tilt = b.key === 'pig' ? 3 * Math.sin(S.t * 1.6) : 0; p.hy = b.key === 'pig' ? 0 : 1; } },
      face: (b, S) => (S.after >= 0 ? { eyes: b.key === 'pig' ? 'soft' : S.after > 2.1 ? 'half' : 'open', mouth: 0 } : null),
      step(band, dt, S) { if ((S.heat > 0.6 && chance(dt, 2)) || (S.after > 2.3 && chance(dt, 1.5))) throwIt(band, 'note', 44, 40, 6 + Math.random() * 14, -20, 2.6); },
      front(g, S) { if (S.after > 1.2 && (S.after > 2.1 || Math.sin(S.after * 40) <= 0)) { dim(g, 0.6); if (S.after > 2.3) { const pig = S.band.buddies.find((b) => b.key === 'pig'); g.save(); g.globalAlpha = 0.75; g.beginPath(); g.rect(12, 0, 36, 49); g.clip(); S.band.buddy(g, pig); g.restore(); } } },
    },
    // ---------------------------------------------------------------------------------------------------------- classical
    classical: {
      stand: (b, S) => (b.key === 'bunny' && S.heat > 0.4) || (S.after > 0.3 && S.after < 5.5 && !driver(b)),
      pose(b, p, S) {
        const a = S.after;
        if (a >= 0) { const bow = Math.max(Math.sin(clamp((a - 0.9) / 1.6) * PI), Math.sin(clamp((a - 3.2) / 1.6) * PI)); p.x = p.tilt = 0; p.hy = R(8 * bow); p.body = R(3 * bow); return; }
        const q = Math.sin(PI * S.beat / 2); if (b.key === 'bunny') { p.tilt = 5 * q * S.heat; p.hx = 0; } else { p.tilt = p.tilt * (1 - S.heat) + 7 * q * S.heat; p.x = p.x * (1 - S.heat) + 3 * q * S.heat; }           // leaning into every phrase
      },
      face(b, S) { if (S.after >= 0) return { eyes: S.after > 0.9 && S.after < 5 ? 'soft' : 'happy', mouth: 0 }; if (S.heat > 0.6 && b.key === 'bunny') return { eyes: 'angry', mouth: 2 }; },
      step(band, dt, S) { if (S.heat > 0.5 && chance(dt, 8)) band.emit('gold', Math.random() * 160, Math.random() * 30); if (S.after > 1 && S.after < 6 && chance(dt, 6)) { const x = Math.random() * 150; throwIt(band, 'rose', x, 79, (76 - x) * 0.5 + (Math.random() - 0.5) * 30, -78 - Math.random() * 18, 2.4); } },
    },
    // --------------------------------------------------------------------------------------------------------------- viet
    viet: {
      behind(g, S) { const a = Math.max(S.heat, S.after >= 0 ? 1 : 0); if (a > 0.02) { moon(g, 146, 0, a); for (const [x, y] of [[13, 23], [62, 12], [116, 12]]) alpha(g, a * (0.18 + 0.14 * S.kick), () => { disc(g, '#ffb02e', x, y, 13); disc(g, '#ffe79a', x, y, 8); }); } },
      pose(b, p, S) { if (S.heat > 0.3) { const q = Math.sin(PI * S.beat / 4); p.tilt = p.tilt * (1 - S.heat) + 7 * Math.sign(q) * Math.min(1, Math.abs(q) * 1.6) * S.heat; } if (S.after >= 0) { p.x = p.y = 0; p.tilt = 2 * Math.sin(S.t * 0.9); p.hy = 1; } },        // hats tip together, wait, tip back
      face(b, S) { if (S.after >= 0) return { eyes: S.after < 1.4 ? 'wide' : 'soft', mouth: 0 }; if (S.band.teary && S.on > 0.4) return { eyes: Math.floor(S.beat / 6 + b.i) % 3 ? 'open' : 'soft', mouth: b.key === 'cat' && S.band.vocal > 0.25 ? 1 + R(2 * S.band.vocal) : 0, cry: 0.22 + 0.2 * S.heat, t: S.t + b.i * 0.7 }; },
      step(band, dt, S) { if (S.heat > 0.5 && chance(dt, 3)) band.emit('lantern', Math.random() * 160, 20 + Math.random() * 14); if (S.after > 2 && chance(dt, 0.9)) throwIt(band, 'lantern', Math.random() * 160, 40, 0, -9, 3.4); },
      front(g, S) {                                           // the road turns into the river, lotus lamps float by
        const a = clamp(S.after / 1.2); if (S.after < 0) return;
        alpha(g, 0.85 * a, () => { for (let y = 70; y < 84; y++) px(g, y % 5 ? '#27407c' : '#3a5aa0', -9 + (y < 80 ? R((80 - y) * 0.46) : 0), y, y < 80 ? 170 : 168); for (let i = 0; i < 26; i++) px(g, i % 2 ? '#ffb35c' : '#6f8fd8', mod(i * 37 + S.t * 9, 164) - 6, 71 + (i * 5) % 12, 5); });
        for (let i = 0; i < 6; i++) { const x = mod(i * 34 + S.t * 9 - 12, 200) - 22, y = 76 + (i % 2) * 4 + R(Math.sin(S.t * 2 + i)); if (x < -8 || x > 160) continue; alpha(g, a, () => { alpha(g, 0.3, () => disc(g, '#ffd97a', x, y - 4, 8, 6)); px(g, INK, x - 6, y - 3, 13, 6); px(g, '#ff8fb8', x - 5, y - 2, 11, 3); px(g, '#ffc2d9', x - 3, y - 4, 7, 3); px(g, '#ff8fb8', x - 6, y - 4, 2, 3); px(g, '#ff8fb8', x + 5, y - 4, 2, 3); px(g, '#fff3b0', x, y - 7, 1, 3); px(g, '#ff9f1c', x, y - 8 + (S.t * 7 & 1)); }); }
      },
    },
  };
  const geoX = { bear: 49, bunny: 76, frog: 103, pig: 34, cat: 61, penguin: 88 };
  root.Acts = ACTS;
})(window);
