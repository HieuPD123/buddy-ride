// Pixel buddies: species, faces, hats, instruments. All coordinates are whole logical pixels,
// relative to the buddy's feet (0,0); up is negative y.
(function (root) {
  const INK = '#2b1d33';
  const R = Math.round;
  const px = (c, col, x, y, w = 1, h = 1) => { c.fillStyle = col; c.fillRect(R(x), R(y), w, h); };
  function line(c, col, x0, y0, x1, y1, t = 1) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) px(c, col, x0 + (x1 - x0) * i / n - (t >> 1), y0 + (y1 - y0) * i / n - (t >> 1), t, t);
  }
  function rows(c, data, pal, x, y, mirror) {
    data.forEach((r, j) => {
      const s = mirror ? r + [...r].reverse().join('') : r;
      for (let i = 0; i < s.length; i++) if (pal[s[i]]) px(c, pal[s[i]], x + i, y + j);
    });
  }
  function disc(c, col, cx, cy, r, ry = r) {
    for (let y = -ry; y <= ry; y++) { const w = Math.round(r * Math.sqrt(Math.max(0, 1 - (y / (ry + 0.4)) ** 2))); px(c, col, cx - w, cy + y, w * 2 + 1); }
  }
  const full = (n) => Array(n).fill('bbbbbbbbbbb');

  // ---- heads: left half, mirrored to 22 px wide -------------------------------------------
  const SPECIES = {
    cat: { name: 'Miu', top: 3, eye: 8, pal: { b: '#f7a24f', s: '#dc7d31', w: '#ffe6c2', p: '#ff9db0' }, fur: '#f7a24f',
      head: ['..bb.......', '..bbb......', '..bpbb.....', '..bppbbbbbs', '..bbbbbbbbs', '.bbbbbbbsbs', '.bbbbbbbbbb', ...full(4), 'sbbbbbbbwww', '.sbbbbbwwww', '..ssbbbwwww', '....sssssss'] },
    bear: { name: 'Gấu', top: 2, eye: 7, pal: { b: '#b37a52', s: '#8c5939', w: '#f0d3ab', p: '#e2a283' }, fur: '#b37a52',
      head: ['.bbb.......', 'bbppb......', 'bpppbbbbbbb', 'bbpbbbbbbbb', '.bbbbbbbbbb', '.bbbbbbbbbb', ...full(4), 'sbbbbbbwwww', '.sbbbbwwwww', '..ssbbwwwww', '....sssssss'] },
    bunny: { name: 'Bông', top: 8, eye: 13, pal: { b: '#fff6f2', s: '#e3cdd6', w: '#ffffff', p: '#ffb3c4' }, fur: '#fff6f2',
      head: ['...bbb.....', '..bbpb.....', '..bppb.....', '..bppb.....', '..bppbb....', '..bbppb....', '...bppb....', '...bbpb....', '...bbbbbbbb', '..bbbbbbbbb', '.bbbbbbbbbb', ...full(5), 'sbbbbbbbbbb', '.sbbbbbbbbb', '..ssbbbbbbb', '....sssssss'] },
    frog: { name: 'Ộp', top: 1, eye: 2, ex: 6, pal: { b: '#83d46c', s: '#55a84e', w: '#dcf7b4', p: '#a8e88f' }, fur: '#83d46c',
      head: ['...bbbb....', '..bbbbbb...', '..bbbbbb...', '..bbbbbbbbb', '..bbbbbbbbb', '.bbbbbbbbbb', ...full(4), 'sbbbbwwwwww', '.sbbwwwwwww', '..ssbwwwwww', '....sssssss'] },
    penguin: { name: 'Cụt', top: 0, eye: 6, pal: { b: '#5570b8', s: '#3c5191', w: '#f7fbff', p: '#7d95d6' }, fur: '#5570b8',
      head: ['.....bbbbbb', '...bbpppbbb', '..bbpbbbbbb', '.bbbbwwwbbb', '.bbbwwwwwbb', 'bbbwwwwwwwb', 'bbwwwwwwwww', 'bbwwwwwwwww', 'bbwwwwwwwww', 'sbwwwwwwwww', 'sbbwwwwwwww', '.sbbwwwwwww', '..sssbwwwww', '....sssssss'] },
    pig: { name: 'Ủn', top: 2, eye: 7, pal: { b: '#ffb3c1', s: '#e88ea3', w: '#ffc9d3', p: '#f48fa6' }, fur: '#ffb3c1',
      head: ['.ppp.......', '.pppp......', '.pppsbbbbbb', '..ppsbbbbbb', '..bsbbbbbbb', '.bbbbbbbbbb', ...full(5), 'sbbbbbbbbbb', '.sbbbbbbbbb', '..ssbbbbbbb', '....sssssss'] },
  };
  const BODY = ['..aaaaa', '.aaaaee', '.aaaeee', 'aaaaeee', 'aaaaeee', 'daaaaee', 'ddaaaaa', '.dddddd'];

  // floppy ears for sad songs: the upright ones go, a pair hangs down beside the cheeks
  SPECIES.bunny.sadHead = SPECIES.bunny.head.map((r, i) => (i < 8 ? '...........' : r));
  function sadEars(c, y0) {
    for (const s of [-1, 1]) for (let i = 0; i < 18; i++) {
      const w = i < 1 || i > 15 ? 3 : 5, x = s < 0 ? -9 - Math.min(6, i * 2) : 5 + Math.min(6, i * 2);
      px(c, '#fff6f2', x + (5 - w) / 2, y0 + 8 + i, w); if (i > 4 && i < 15) px(c, '#ffb3c4', x + 1, y0 + 8 + i, 2);
    }
  }

  // f.cry: under 0.15 dry, up to 0.5 welling up, then thin streams, above 0.8 floods; f.t: time in seconds
  function tears(c, sp, key, f, y0) {
    if (f.cry < 0.15) return;
    const ey = y0 + sp.eye, ex = sp.ex || 5, end = y0 + sp.head.length;
    for (const s of [-1, 1]) {
      const x = s < 0 ? -ex - 2 : ex;
      if (f.cry > 0.5) {                                     // running down the whole face, over the chin
        for (let y = ey + 3; y < end + 1; y++) {
          const wave = (y - Math.floor(f.t * 22)) & 3, out = y > ey + 6 ? s : 0;
          if (f.cry < 0.8) { px(c, wave ? '#5db8ff' : '#e3f4ff', x + out + (s < 0 ? 0 : 1), y); continue; }
          px(c, '#3d9df2', x + out - (s < 0 ? 1 : 0), y, 3); px(c, wave === 0 ? '#ffffff' : wave === 1 ? '#a9dcff' : '#6cc0ff', x + out, y, 2);
        }
      } else {                                               // a drop trembles on the lid, then rolls down
        const q = (f.t * 0.5 + (s > 0 ? 0.45 : 0)) % 1;
        px(c, '#8fd0ff', x, ey + 3, 3, 1); px(c, '#ffffff', x + (f.t * 5 & 1), ey + 3);
        if (q > 0.45) { const y = ey + 4 + Math.floor((q - 0.45) * 13); px(c, '#5db8ff', x + 1, y, 1, 2); px(c, '#d8f0ff', x + 1, y); }
      }
    }
  }
  function brows(c, sp, key, y0) {                            // inner ends up: worried
    const y = y0 + sp.eye - 2, ex = sp.ex || 5;
    if (key === 'frog') return;
    for (const s of [-1, 1]) { px(c, INK, s < 0 ? -ex + 1 : ex - 2, y - 1); px(c, INK, s < 0 ? -ex - 1 : ex - 1, y, 2); px(c, INK, s < 0 ? -ex - 2 : ex + 1, y + 1); }
  }
  // mouth wide open, wailing
  function wail(c, sp, key, f, y0) {
    const w = 4, q = Math.floor(f.t * 9) & 1, my = key === 'frog' ? y0 + 8 : key === 'pig' ? y0 + sp.eye + 5 : y0 + sp.eye + 4;
    if (key === 'penguin') { px(c, '#ffb039', -3, my - 3, 6, 2); px(c, INK, -3, my - 1, 6, 4 + q); px(c, '#ff6b81', -2, my + 1 + q, 4, 2); px(c, '#f08a24', -3, my + 3 + q, 6); return; }
    px(c, INK, -w + 1, my - 1, w * 2 - 2); px(c, INK, -w, my, w * 2, 4 + q); px(c, INK, -w + 1, my + 4 + q, w * 2 - 2);
    px(c, '#8f2140', -w + 1, my, w * 2 - 2, 2); px(c, '#ff6b81', -w + 1, my + 2, w * 2 - 2, 2 + q); px(c, '#ffffff', -2, my, 4);
  }

  // seeing stars: a thin little curl for each eye, turning slowly, rosy cheeks and a wobbly mouth
  const turned = (g) => g[0].map((_, i) => g.map((r) => r[i]).reverse());
  const CURL = [['.###.', '....#', '.##.#', '#...#', '.###.'].map((r) => [...r])];
  while (CURL.length < 4) CURL.push(turned(CURL[CURL.length - 1]));
  function dizzy(c, sp, key, f, y0) {
    const ey = y0 + sp.eye - 1, ex = sp.ex || 5, turn = Math.floor(f.t * 6) % 4;
    drawFace(c, sp, key, { eyes: 'none', mouth: 0 }, y0);
    for (const s of [-1, 1]) CURL[s < 0 ? turn : 3 - turn].forEach((r, y) => r.forEach((v, x) => { if (v === '#') px(c, INK, (s < 0 ? -ex - 3 : ex - 2) + x, ey + y); }));
    const by = key === 'frog' ? y0 + 7 : ey + 5;
    for (const x of [-10, 7]) { px(c, '#ff7d97', x, by, 3, 2); px(c, '#ffc2cf', x, by); }
    if (key === 'pig') { px(c, '#ff6b81', 0, ey + 7, 2, 2); return; }
    if (key === 'penguin') { px(c, '#ff6b81', 0, ey + 6, 2, 2); return; }
    const my = key === 'frog' ? y0 + 9 : ey + 6;
    px(c, sp.pal.w, -4, my - 1, 8, 3); for (let i = -3; i < 3; i++) px(c, INK, i, my + (i + 3 >> 1) % 2); px(c, '#ff6b81', 1, my + 2, 2);
  }

  function face(c, sp, key, f, y0) {
    if (f.dizzy) return dizzy(c, sp, key, f, y0);
    drawFace(c, sp, key, f.wail ? { ...f, mouth: 0 } : f, y0);
    if (f.cry === undefined) return;
    brows(c, sp, key, y0);
    if (f.wail) wail(c, sp, key, f, y0);
    else if (!f.mouth && key === 'frog') { px(c, sp.pal.w, -5, y0 + 9, 10, 2); px(c, INK, -3, y0 + 9, 6); px(c, INK, -4, y0 + 10); px(c, INK, 3, y0 + 10); }
    else if (!f.mouth && key !== 'penguin' && key !== 'pig') { const y = y0 + sp.eye + 5; px(c, sp.pal.w, -3, y - 1 + (key === 'bear' ? 1 : 0), 6, 3); px(c, INK, -2, y, 4); px(c, INK, -3, y + 1); px(c, INK, 2, y + 1); }
    tears(c, sp, key, f, y0);
  }
  function drawFace(c, sp, key, f, y0) {
    const ey = y0 + sp.eye, ex = sp.ex || 5, eyes = f.eyes;
    if (key === 'frog' && eyes !== 'none') for (const s of [-1, 1]) { const x = s < 0 ? -ex - 2 : ex - 2; px(c, '#ffffff', x, ey - 1, 4, 4); }
    for (const s of [-1, 1]) {
      const x = s < 0 ? -ex - 1 : ex - 1;                 // two pixels wide, symmetric around the centre
      if (eyes === 'none') continue;
      if (eyes === 'open' || eyes === 'angry' || eyes === 'wide') {
        px(c, INK, x, ey - (eyes === 'wide' ? 1 : 0), 2, eyes === 'wide' ? 4 : 3);
        px(c, '#ffffff', x, ey - (eyes === 'wide' ? 1 : 0));
        if (eyes === 'angry') { px(c, INK, x - (s < 0 ? 1 : 0) + (s < 0 ? 0 : 1), ey - 2, 2); px(c, INK, s < 0 ? x + 1 : x - 0, ey - 1); }
      } else {
        if (key === 'frog') px(c, sp.pal.b, x - 1, ey - 1, 4, 4);
        if (eyes === 'happy') { px(c, INK, x - 1, ey + 1); px(c, INK, x, ey, 2); px(c, INK, x + 2, ey + 1); }
        else if (eyes === 'soft') { px(c, INK, x - 1, ey + 1); px(c, INK, x, ey + 2, 2); px(c, INK, x + 2, ey + 1); }
        else if (eyes === 'half') { px(c, INK, x - 1, ey + 1, 4); px(c, INK, x, ey + 2, 2); }
        else px(c, INK, x - 1, ey + 2, 4);               // blink / sleep
      }
    }
    const by = key === 'frog' ? y0 + 7 : ey + 4;
    px(c, '#ff8fa3', -10, by, 3, 2); px(c, '#ff8fa3', 7, by, 3, 2);
    const m = f.mouth, my = key === 'frog' ? y0 + 9 : ey + 5;
    const mouth = (w, h) => { px(c, INK, -w, my, w * 2, h); if (h > 2) px(c, '#ff6b81', -w + 1, my + h - 2, w * 2 - 2, 1); };
    if (key === 'penguin') {
      px(c, '#ffb039', -2, ey + 2, 4, 2); px(c, '#ffb039', -1, ey + 4, 2);
      if (m) { px(c, INK, -2, ey + 4, 4, Math.min(3, m)); px(c, '#f08a24', -1, ey + 4 + Math.min(3, m), 2); }
      return;
    }
    if (key === 'pig') {
      px(c, '#f48fa6', -4, ey + 2, 8, 4); px(c, '#ffc9d3', -3, ey + 2, 6);
      px(c, '#a84860', -2, ey + 3, 1, 2); px(c, '#a84860', 1, ey + 3, 1, 2);
      if (m) px(c, INK, -2, ey + 6, 4, Math.min(2, m)); else px(c, '#c4607a', -1, ey + 6, 2);
      return;
    }
    if (key === 'frog') {
      if (m) mouth(m > 2 ? 4 : 3, Math.min(3, m)); else { px(c, INK, -5, my); px(c, INK, 4, my); px(c, INK, -4, my + 1, 8); }
      return;
    }
    px(c, key === 'bear' ? INK : '#ff7d93', -1, ey + 3, 2, key === 'bear' ? 2 : 1);
    if (m) mouth(m > 2 ? 3 : 2, Math.min(4, m));
    else { px(c, INK, -3, my - (key === 'bear' ? 0 : 1)); px(c, INK, -2, my + (key === 'bear' ? 1 : 0), 1); px(c, INK, -1, my - (key === 'bear' ? 0 : 1), 2); px(c, INK, 1, my + (key === 'bear' ? 1 : 0)); px(c, INK, 2, my - (key === 'bear' ? 0 : 1)); }
    if (key === 'cat') for (const s of [-1, 1]) { px(c, '#dc7d31', s < 0 ? -11 : 8, ey + 3, 3); px(c, '#dc7d31', s < 0 ? -10 : 8, ey + 6, 2); }
  }

  // ---- hats: t = y of the forehead, e = y of the eyes --------------------------------------
  const HAT = {
    beanie(c, t, e, a, b) { px(c, a, -7, t - 3, 14, 2); px(c, a, -5, t - 4, 10); px(c, a, -8, t - 1, 16, 2); px(c, b, -9, t + 1, 18, 2); for (let i = -8; i < 9; i += 3) px(c, a, i, t + 1, 1, 2); disc(c, b, 0, t - 6, 2); },
    phones(c, t, e, a, b) { px(c, a, -8, t - 2, 16, 2); px(c, a, -10, t - 1, 3, 3); px(c, a, 7, t - 1, 3, 3); px(c, a, -12, t + 2, 2, e - t); px(c, a, 10, t + 2, 2, e - t); px(c, b, -13, e - 2, 4, 7); px(c, b, 9, e - 2, 4, 7); px(c, a, -13, e, 1, 3); px(c, a, 12, e, 1, 3); },
    cap(c, t, e, a, b) { px(c, a, -6, t - 3, 12, 1); px(c, a, -8, t - 2, 16, 3); px(c, b, -9, t + 1, 24, 2); px(c, '#ffffff', -2, t - 1, 4, 2); },
    capback(c, t, e, a, b) { px(c, a, -6, t - 3, 12, 1); px(c, a, -8, t - 2, 16, 4); px(c, b, -13, t + 1, 7, 2); px(c, b, -2, t, 4, 2); },
    fedora(c, t, e, a, b) { px(c, a, -6, t - 5, 5, 1); px(c, a, 1, t - 5, 5, 1); px(c, a, -7, t - 4, 14, 3); px(c, b, -7, t - 1, 14, 2); px(c, a, -12, t + 1, 24, 2); },
    straw(c, t, e, a, b) { px(c, '#ffe08a', -6, t - 4, 12, 3); px(c, a || '#ff6b6b', -7, t - 1, 14, 2); px(c, '#f5c95c', -13, t + 1, 26, 2); for (let i = -12; i < 13; i += 4) px(c, '#dba63e', i, t + 2, 2); },
    nonla(c, t) { for (let i = 0; i < 9; i++) { const w = 2 + i * 2; px(c, i % 3 === 2 ? '#e0bd73' : '#fae6b0', -w + (i ? 0 : 1), t - 7 + i, w * 2 - (i ? 0 : 2)); } px(c, '#d1a85a', -18, t + 2, 36); },
    khan(c, t, e, a, b) { px(c, a, -8, t - 2, 16, 2); px(c, a, -9, t, 18, 2); px(c, b, -8, t - 1, 5); px(c, b, 3, t - 1, 5); px(c, b, -9, t + 1, 18); },
    santa(c, t) { px(c, '#e5383b', -7, t - 2, 14, 3); px(c, '#e5383b', -4, t - 4, 11, 2); px(c, '#e5383b', 0, t - 6, 9, 2); px(c, '#ba181b', 6, t - 4, 4, 3); disc(c, '#ffffff', 10, t - 1, 2); px(c, '#ffffff', -9, t, 18, 3); },
    antlers(c, t) { for (const s of [-1, 1]) { line(c, '#9c6b3f', s * 4, t, s * 7, t - 7, 2); line(c, '#9c6b3f', s * 6, t - 4, s * 10, t - 6, 2); } px(c, '#e5383b', -9, t, 18, 2); px(c, '#ffd166', -1, t, 2, 2); },
    mohawk(c, t, e, a, b) { for (let i = 0; i < 5; i++) { const h = [5, 7, 8, 7, 5][i]; px(c, i % 2 ? b : a, -5 + i * 2, t - h + 1, 2, h + 1); } },
    spikes(c, t, e, a) { for (let i = -8; i < 8; i += 4) { px(c, a, i, t - 2, 4, 4); px(c, a, i + 1, t - 4, 2, 2); } },
    bandana(c, t, e, a, b) { px(c, a, -9, t + 1, 18, 3); for (let i = -8; i < 9; i += 4) px(c, b, i, t + 2); px(c, a, 9, t + 2, 4, 2); px(c, a, 11, t + 4, 3, 2); },
    shades(c, t, e, a, b) { px(c, a || '#17121f', -9, e - 1, 18); px(c, a || '#17121f', -8, e, 7, 3); px(c, a || '#17121f', 1, e, 7, 3); px(c, b || '#8f9bd6', -7, e, 2); px(c, b || '#8f9bd6', 2, e, 2); },
    visor(c, t, e, a, b) { px(c, a, -9, e - 1, 18, 4); px(c, b, -8, e, 16, 1); px(c, '#ffffff', -7, e, 3); },
    round(c, t, e, a) { for (const s of [-1, 1]) { const x = s < 0 ? -8 : 2; px(c, a, x, e - 2, 6); px(c, a, x, e + 4, 6); px(c, a, x - 1, e - 1, 1, 5); px(c, a, x + 6, e - 1, 1, 5); } px(c, a, -1, e, 2); },
    wig(c, t) { for (const [x, y] of [[-8, 0], [-4, -2], [0, -3], [4, -2], [8, 0], [-10, 4], [10, 4], [-11, 8], [11, 8]]) disc(c, '#f2efe6', x, t + y, 2); for (const [x, y] of [[-8, 0], [0, -3], [8, 0], [-11, 8], [11, 8]]) px(c, '#cfc8b8', x, t + y, 2); },
    tophat(c, t, e, a, b) { px(c, a, -6, t - 9, 12, 8); px(c, b, -6, t - 2, 12, 2); px(c, a, -10, t, 20, 2); px(c, '#6d6580', -5, t - 8, 1, 5); },
    bow(c, t, e, a, b) { px(c, a, 3, t - 2, 4, 5); px(c, a, 9, t - 2, 4, 5); px(c, b, 7, t - 1, 2, 3); px(c, b, 3, t, 1); px(c, b, 12, t, 1); },
    star(c, t, e, a) { px(c, a, -8, t - 1, 7, 2); px(c, a, -5, t - 3, 1, 2); px(c, a, -6, t - 2, 3); px(c, a, -7, t + 1, 5); px(c, a, -7, t + 2, 2); px(c, a, -4, t + 2, 2); },
    flower(c, t, e, a, b) { for (const [x, y] of [[-2, 0], [2, 0], [0, -2], [0, 2]]) px(c, a, 6 + x, t + y, 2, 2); px(c, b, 6, t, 2, 2); },
    beret(c, t, e, a, b) { px(c, a, -9, t - 2, 17, 3); px(c, a, -7, t - 3, 13); px(c, b, -7, t + 1, 14); px(c, a, -1, t - 5, 2, 2); },
  };
  const NECK = {
    scarf(c, a, b) { px(c, a, -7, -10, 14, 3); for (let i = -6; i < 7; i += 4) px(c, b, i, -10, 2, 3); px(c, a, 2, -7, 4, 5); px(c, b, 2, -4, 4); },
    tie(c, a) { px(c, a, -4, -9, 3, 3); px(c, a, 1, -9, 3, 3); px(c, '#ffffff', -1, -8, 2); },
    chain(c, a) { for (const [x, y] of [[-4, -8], [-3, -6], [-2, -5], [1, -5], [2, -6], [3, -8]]) px(c, a, x, y, 1, 2); px(c, a, -1, -4, 3, 3); },
    lei(c) { ['#ff6b9d', '#ffd166', '#ffffff', '#ff8c42', '#ff6b9d', '#ffd166', '#ffffff'].forEach((k, i) => px(c, k, -7 + i * 2, -9 + [0, 1, 2, 2, 2, 1, 0][i], 2, 2)); },
  };

  // ---- instruments: draw(c, a) and hands(a) -> [leftX, leftY, rightX, rightY] ---------------
  // a: { strum, hitL, hitR, kick: 0..1 pulses, fret: 0..3, beat, t, on, col, col2, glow }
  const neck = (c, col, x0, y0, x1, y1, head) => { line(c, col, x0, y0, x1, y1, 2); px(c, head, x1 - 1, y1 - 2, 4, 3); };
  const strumHands = (a) => [-6, -5 + R(a.strum * 3), 6 + a.fret, -8 - (a.fret >> 1)];
  const INST = {
    electric: { hands: strumHands, draw(c, a) {
      neck(c, '#7a4a2b', -1, -5, 14, -11, a.col);
      rows(c, ['.aa....a..', 'aaaa..aaa.', 'aaaaaaaa..', 'aaekkeaa..', 'aaeeeeaaa.', 'aaekkeaaa.', 'aaaaaaaa..', '.aaaaaa...'], { a: a.col, e: '#fff4e0', k: INK }, -11, -9); } },
    vee: { hands: strumHands, draw(c, a) {
      neck(c, '#5a3420', -1, -5, 14, -11, a.col);
      line(c, a.col, 0, -6, -11, -9, 4); line(c, a.col, 0, -5, -9, 1, 4); px(c, '#ffffff', -3, -6, 2, 2); } },
    acoustic: { hands: strumHands, draw(c, a) {
      neck(c, '#6b4226', 0, -5, 14, -11, '#6b4226');
      rows(c, ['..aaa.......', '.aaaaa.aaa..', 'aaaaaaaaaaa.', 'aakaakkaaaaa', 'aakaakkaaaaa', 'aaaaaaaaaaa.', '.aaaaa.aaa..', '..aaa.......'], { a: a.col || '#e0a05a', k: '#5a3420' }, -12, -9); } },
    uke: { hands: (a) => [-4, -5 + R(a.strum * 3), 5 + (a.fret >> 1), -8], draw(c, a) {
      neck(c, '#6b4226', 0, -5, 10, -9, '#6b4226');
      rows(c, ['.aaa....', 'aaaaaaa.', 'aakkaaaa', 'aakkaaaa', 'aaaaaaa.', '.aaa....'], { a: '#ffb347', k: '#5a3420' }, -8, -8); } },
    violin: { hands: (a) => [-3 + a.bow, -8 + R(a.bow * 0.3), 14, -9], draw(c, a) {
      line(c, '#4a2c1a', 9, -10, 17, -11, 1); px(c, '#4a2c1a', 17, -12, 2, 2);
      rows(c, ['.aa.aa.', 'aaaaaaa', 'aakkaaa', 'aaaaaaa', '.aa.aa.'], { a: '#c8692f', k: INK }, 3, -12);
      line(c, '#f3e3c3', -3 + a.bow, -8 + a.bow * 0.3, 13 + a.bow, -14 + a.bow * 0.3); } },
    sax: { hands: () => [3, -8, 5, -2], draw(c) { rows(c, ['kk.........', '.aa........', '..a....aaa.', '..aa..aaaaa', '..al..aala.', '...a..aa...', '...al.aa...', '...aaaaa...', '....aaa....'], { a: '#ffc93c', l: '#fff0a8', k: INK }, 2, -12); } },
    flute: { hands: (a) => [4, -10, 9 + (a.fret & 1), -10], draw(c) { px(c, '#d9b45b', -3, -12, 22, 2); for (let i = 3; i < 17; i += 3) px(c, '#7a5a24', i, -12); px(c, '#e5383b', 18, -11, 2, 4); } },
    maracas: { hands: (a) => [-12, -10 - R(a.hitL * 5), 12, -10 - R(a.hitR * 5)], draw(c, a) {
      for (const [s, h, k] of [[-1, a.hitL, '#ff5d5d'], [1, a.hitR, '#2ec4b6']]) { const y = -10 - R(h * 5); line(c, '#e8c48a', s * 12, y, s * 13, y - 4); disc(c, k, s * 13, y - 7, 3); px(c, '#ffe27a', s * 13 - 3, y - 7, 7); } } },
    bells: { hands: (a) => [-12, -9 - R(a.hitL * 5), 12, -9 - R(a.hitR * 5)], draw(c, a) {
      for (const [s, h] of [[-1, a.hitL], [1, a.hitR]]) { const y = -10 - R(h * 5); px(c, '#a86b2d', s * 12 - 1, y - 2, 2, 3); px(c, '#ffd23f', s * 12 - 2, y - 6, 5, 3); px(c, '#ffd23f', s * 12 - 3, y - 3, 7, 1); px(c, '#fff3b0', s * 12 - 1, y - 6, 1, 2); px(c, '#e5383b', s * 12 - 1, y - 8, 3, 2); } } },
    tamb: { hands: (a) => [-9, -9, 12, -13 - R(a.hitR * 5)], draw(c, a) { const y = -17 - R(a.hitR * 5); disc(c, '#ffb84d', 13, y, 5); disc(c, '#fff3dc', 13, y, 3); for (const [x, d] of [[8, 0], [18, 0], [13, -5], [13, 5]]) px(c, '#e8ecff', x - 1, y + d, 2, 2); } },
    mug: { hands: () => [-3, -6, 4, -6], draw(c, a) { px(c, '#ffffff', -3, -9, 7, 6); px(c, '#ffffff', 4, -8, 3, 1); px(c, '#ffffff', 6, -8, 1, 4); px(c, '#ffffff', 4, -5, 3, 1); px(c, '#8a5a3c', -2, -9, 5); px(c, a.col, -1, -7, 3, 2); } },
    mic: { hands: (a) => [a.drop ? -13 : -11, a.drop ? -22 - R(a.kick * 2) : -6 - R(a.on * 3 * (0.5 + 0.5 * Math.sin(a.beat * 1.57))), 7, -7], draw(c) { line(c, '#3b3450', 7, -7, 5, -10, 2); disc(c, '#cdd3ea', 5, -11, 1); px(c, '#8f97b8', 4, -10, 3); } },
    baton: { hands: (a) => { const p = a.beat * 1.5708; return [-11 + R(2 * Math.sin(p)), -11 - R(3 * Math.cos(p)), 12 + R(3 * Math.sin(p)), -13 - R(5 * Math.abs(Math.cos(p)))]; },
      draw(c, a) { const h = INST.baton.hands(a); line(c, '#fff6df', h[2], h[3], h[2] + 5, h[3] - 8); } },
    // empty hands: resting on the door when the song is tender, waving in the air when it is lively
    wave: { hands: (a) => { const up = Math.max(0, Math.min(1, (a.energy - 0.3) * 2.2)) * a.on, s = Math.sin(a.beat * 3.1416 + a.i) * 3 * up; return [-11 + s, -8 - up * 11 - a.hitL * 3 * up, 11 + s, -8 - up * 11 - a.hitR * 3 * up].map(R); }, draw() {} },
    wheel: { hands: (a) => { const s = R(Math.sin(a.beat * 0.785) * 1.4 * a.on); return [8, -9 + s, a.drop ? 13 : 14, a.drop ? -21 : -8 - s]; },
      draw(c) { line(c, INK, 15, -5, 11, -13, 2); line(c, '#8a84a3', 14, -6, 11, -12); } },
    lighter: { hands: (a) => [-10, -8, 11 + R(2 * a.sway), -20], draw(c, a) { const x = 11 + R(2 * a.sway); px(c, '#8f97b8', x - 1, -25, 3, 4); px(c, '#ff9f1c', x - 1, -29 + (a.t * 6 & 1), 3, 4); px(c, '#fff3a0', x, -27, 1, 2); } },
    lantern: { hands: (a) => [-10, -8, 11 + R(2 * a.sway), -19], draw(c, a) { const x = 13 + R(3 * a.sway); line(c, '#7a5a24', 11 + R(2 * a.sway), -20, x, -26); disc(c, '#ffb02e', x, -27, 4, 3); px(c, '#fff0b0', x - 1, -28, 3, 3); px(c, '#e5383b', x - 2, -31, 5); px(c, '#e5383b', x - 2, -23, 5); } },
    tissue: { hands: (a) => [-10, -8, 7 + R(Math.sin(a.t * 5)), -14], draw(c, a) { const x = 5 + R(Math.sin(a.t * 5)); px(c, '#ffffff', x, -20, 6, 5); px(c, '#d5e3f2', x, -16, 6); px(c, '#ffffff', x + 1, -21, 3); } },
    umbrella: { hands: () => [-10, -8, 9, -13], draw(c) { line(c, '#8a8fa8', 9, -10, 9, -30); for (let i = 0; i < 6; i++) { const w = [3, 7, 10, 12, 13, 14][i]; px(c, i > 3 ? '#39405e' : '#4d577d', 8 - w, -35 + i, w * 2); } px(c, '#6b769f', 2, -33, 4); for (const x of [-6, 1, 8, 15]) px(c, '#39405e', x, -29, 3); px(c, '#8a8fa8', 8, -37, 1, 2); } },
    hearts: { hands: () => [-6, -27, 6, -27], draw(c, a) { const y = -38 - R(Math.abs(Math.sin(a.beat * Math.PI)) * 2); for (const [k, d] of [[INK, 1], ['#ff5d8f', 0]]) { px(c, k, -4 - d, y - d, 4 + d * 2, 4 + d * 2); px(c, k, 1 - d, y - d, 4 + d * 2, 4 + d * 2); px(c, k, -3 - d, y + 2 - d, 7 + d * 2, 3 + d * 2); px(c, k, -1 - d, y + 4 - d, 3 + d * 2, 3 + d * 2); } px(c, '#ffd0de', -3, y + 1, 1, 2); } },
    snap: { hands: (a) => { const r = Math.floor(a.beat) % 2; return [-12, r ? -9 : -16, 12, r ? -16 : -9]; }, draw(c, a) { const r = Math.floor(a.beat) % 2 ? 1 : -1; if (a.beat % 1 < 0.3) for (const [i, j] of [[0, -6], [4, -4], [-4, -4]]) px(c, '#ffe9ad', r * 12 + i, -16 + j, 2, 2); } },
    crossed: { hands: () => [4, -5, -4, -4], draw() {} },
    glow: { hands: (a) => { const s = R(4 * Math.sin(a.beat * 3.1416)); return [-12 + s, -20, 12 + s, -20]; },
      draw(c, a) { const h = INST.glow.hands(a), s = R(3 * Math.sin(a.beat * 3.1416)); line(c, a.glow, h[0], h[1], h[0] - 2 + s, h[1] - 9, 2); line(c, a.col, h[2], h[3], h[2] + 2 + s, h[3] - 9, 2); } },
  };

  function limb(c, x0, y0, x1, y1, sleeve, fur) {
    const mx = (x0 + x1) / 2 + Math.sign(x0) * 2, my = (y0 + y1) / 2 + 2, n = 10;
    const at = (u) => [(1 - u) * (1 - u) * x0 + 2 * u * (1 - u) * mx + u * u * x1, (1 - u) * (1 - u) * y0 + 2 * u * (1 - u) * my + u * u * y1];
    for (let i = 0; i <= n; i++) { const [x, y] = at(i / n); px(c, sleeve, x - 1, y - 1, 3, 3); }
    px(c, fur, x1 - 2, y1 - 1, 4, 3); px(c, fur, x1 - 1, y1 - 2, 2, 5);
  }
  root.Sprites = { INK, px, line, rows, disc, SPECIES, BODY, HAT, NECK, INST, face, sadEars, limb };
})(window);
