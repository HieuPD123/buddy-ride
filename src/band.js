// The band: moods, choreography, particles and the frame loop.
(function (root) {
  const { INK, px, line, rows, disc, SPECIES, BODY, HAT, NECK, INST, face, sadEars, limb } = root.Sprites;
  const Car = root.Car, { W, H, SILL, EXT, HIT } = Car, Rescue = root.Rescue;
  const R = Math.round, PI = Math.PI, clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));

  // seats: x, feet y. The far row sits higher so every face stays visible; the penguin drives.
  const SPOTS = { bear: [49, 43], bunny: [76, 43], frog: [103, 43], pig: [34, 56], cat: [61, 56], penguin: [88, 56] };
  const KEYS = Object.keys(SPOTS), SLEEP = 11;               // seconds of silence before everyone nods off

  // shirt: [main, front]; hats/necks: [name, colour, colour]
  const same = (v) => Object.fromEntries(KEYS.map((k) => [k, v]));
  const MOODS = {
    pop: { label: 'Pop', dance: 'bounce', eyes: 'open', col: '#ff5d8f', col2: '#7bdff2', glow: '#ffe14d', fx: ['star', 'heart', 'confetti', 'note'],
      inst: { penguin: 'wheel', cat: 'mic', pig: 'electric', bear: 'tamb', bunny: 'wave', frog: 'wave' },
      hat: { cat: [['bow', '#ff5d8f', '#ffffff']], bunny: [['star', '#ffd23f']], frog: [['capback', '#7b6cff', '#ffe14d']], penguin: [['phones', '#ff5d8f', '#ffffff']], pig: [['flower', '#ffffff', '#ffd23f']], bear: [['capback', '#2ec4b6', '#fff']] },
      shirt: { cat: ['#ff5d8f', '#ffc2d9'], bear: ['#2ec4b6', '#c5fff5'], bunny: ['#7b6cff', '#d8d2ff'], frog: ['#ffb02e', '#fff0c0'], penguin: ['#ffe14d', '#fffbe0'], pig: ['#5cc8ff', '#dff4ff'] } },
    rock: { label: 'Rock / Metal', dance: 'bang', eyes: 'angry', col: '#e5383b', col2: '#ffffff', glow: '#ffb347', fx: ['bolt', 'spark', 'spark'],
      inst: { penguin: 'wheel', cat: 'mic', pig: 'vee', bear: 'wave', bunny: 'wave', frog: 'wave' },
      hat: { cat: [['mohawk', '#ff2e63', '#ffb347']], bear: [['bandana', '#e5383b', '#ffffff']], bunny: [['spikes', '#2b2735']], frog: [['bandana', '#2b2735', '#e5383b']], penguin: [['mohawk', '#39d98a', '#b6ff3c']], pig: [['shades', '#17121f', '#ff5d5d']] },
      shirt: same(['#2f2838', '#5a5068']) },
    edm: { label: 'EDM / Remix', dance: 'jump', eyes: 'wide', col: '#ff3cac', col2: '#00e5ff', glow: '#39ff14', fx: ['square', 'square', 'star'],
      inst: { penguin: 'wheel', cat: 'glow', pig: 'wave', bear: 'wave', bunny: 'glow', frog: 'glow' },
      hat: { cat: [['visor', '#ff3cac', '#ffd0ee']], bear: [['phones', '#00e5ff', '#ffffff']], bunny: [['visor', '#00b8d4', '#b5f7ff']], frog: [['capback', '#7a2bd6', '#39ff14']], penguin: [['visor', '#39c814', '#d8ffd0']], pig: [['phones', '#39ff14', '#ff3cac']] },
      shirt: { cat: ['#2a1a5e', '#ff3cac'], bear: ['#2a1a5e', '#00e5ff'], bunny: ['#2a1a5e', '#39ff14'], frog: ['#2a1a5e', '#ffe14d'], penguin: ['#2a1a5e', '#ff3cac'], pig: ['#2a1a5e', '#00e5ff'] } },
    hiphop: { label: 'Hip-hop / Rap', dance: 'nod', eyes: 'half', col: '#ffb02e', col2: '#7b6cff', glow: '#ffe14d', fx: ['note', 'star', 'spark'],
      inst: { penguin: 'wheel', cat: 'mic', pig: 'wave', bear: 'wave', bunny: 'wave', frog: 'wave' },
      hat: { cat: [['cap', '#e5383b', '#ba181b']], bear: [['beanie', '#2b2735', '#ffb02e']], bunny: [['bandana', '#4361ee', '#ffffff']], frog: [['shades', '#17121f', '#8f9bd6'], ['cap', '#ffffff', '#c9c9dd']], penguin: [['capback', '#2ec4b6', '#17857a']], pig: [['phones', '#2b2735', '#ffb02e']] },
      neck: same(['chain', '#ffd23f']),
      shirt: { cat: ['#ffffff', '#e9e6f5'], bear: ['#7b6cff', '#9d92ff'], bunny: ['#e5383b', '#ff6a6d'], frog: ['#2b2735', '#4a4358'], penguin: ['#ffb02e', '#ffd07a'], pig: ['#3a86ff', '#74aaff'] } },
    chill: { label: 'Lo-fi / Chill', dance: 'nod', soft: 0.7, eyes: 'soft', col: '#c9a7ff', col2: '#ffd6a5', glow: '#ffe0a0', fx: ['note', 'steam'],
      inst: { penguin: 'wheel', cat: 'mug', pig: 'acoustic', bear: 'wave', bunny: 'wave', frog: 'wave' },
      hat: { cat: [['phones', '#6d5fa8', '#ffc2d9']], bear: [['beanie', '#6a8caf', '#a9c4dd']], bunny: [['phones', '#b88ae0', '#fff0f6']], frog: [['beanie', '#d98a94', '#f5c0c0']], penguin: [['beanie', '#e0a458', '#f7d9a8']], pig: [['round', '#5a4a6a']] },
      shirt: { cat: ['#b8a2e8', '#dccffa'], bear: ['#8fb8a8', '#c4e0d4'], bunny: ['#f2b5c4', '#fbdde4'], frog: ['#e8d3a8', '#f7ecd2'], penguin: ['#d98a94', '#f0bcc2'], pig: ['#8aa6d8', '#c3d3f2'] } },
    sad: { label: 'Nhạc buồn', dance: 'sob', eyes: 'open', col: '#7f8aa8', col2: '#aebbdc', glow: '#cfe6ff', fx: ['broken'],
      inst: { penguin: 'wheel', cat: 'mic', pig: 'violin', bear: 'tissue', bunny: 'wave', frog: 'umbrella' },
      hat: { cat: [], bear: [['beret', '#2b2735', '#17121f']], bunny: [], frog: [], penguin: [['beanie', '#2f3650', '#4d577d']], pig: [] },
      neck: { cat: ['scarf', '#5a6796', '#8f9bc4'], bear: ['scarf', '#2f3650', '#5a6180'] },
      shirt: { cat: ['#2b2735', '#4a4358'], bear: ['#39405e', '#565f85'], bunny: ['#2f3650', '#4d577d'], frog: ['#2b2735', '#4a4358'], penguin: ['#4d577d', '#6b769f'], pig: ['#2b2735', '#4a4358'] } },
    ballad: { label: 'Ballad / Acoustic', dance: 'sway', eyes: 'soft', col: '#e88bb0', col2: '#b8c4ff', glow: '#fff4cf', fx: ['petal', 'petal', 'heart'],
      inst: { penguin: 'wheel', cat: 'mic', pig: 'acoustic', bear: 'lighter', bunny: 'lighter', frog: 'lighter' },
      hat: { cat: [['flower', '#ffffff', '#ffd23f']], bear: [['beret', '#8a5a7a', '#6b4260']], bunny: [['flower', '#ff9ecb', '#ffffff']], frog: [], penguin: [['beret', '#e88bb0', '#c4688e']], pig: [['flower', '#b8c4ff', '#ffffff']] },
      neck: { cat: ['scarf', '#ff9ecb', '#ffffff'], frog: ['scarf', '#b8c4ff', '#ffffff'], bear: ['scarf', '#fff0c0', '#e0b0a0'] },
      shirt: { cat: ['#ffffff', '#ffe3ee'], bear: ['#8a7ab8', '#b8aadd'], bunny: ['#b8c4ff', '#e0e6ff'], frog: ['#5a6ab0', '#8a98d8'], penguin: ['#ffffff', '#ffe3ee'], pig: ['#ffffff', '#e6eaff'] } },
    jazz: { label: 'Jazz / Blues / R&B', dance: 'swing', eyes: 'half', col: '#7b2346', col2: '#f2c14e', glow: '#ffd97a', fx: ['note', 'note', 'gold'],
      inst: { penguin: 'wheel', cat: 'mic', pig: 'sax', bear: 'tamb', bunny: 'wave', frog: 'wave' },
      hat: { cat: [['fedora', '#3a2f55', '#ff5fa2']], bear: [['shades', '#17121f', '#8f9bd6'], ['beret', '#2b2735', '#17121f']], bunny: [['shades', '#17121f', '#c48fd6']], frog: [['fedora', '#5a3a2a', '#f2c14e']], penguin: [['shades', '#17121f', '#8f9bd6']], pig: [['fedora', '#e8dcc8', '#2b1d33']] },
      neck: same(['tie', '#ff5fa2']),
      shirt: { cat: ['#a3245a', '#ff7fb0'], bear: ['#2b2735', '#f5efe0'], bunny: ['#2b2735', '#f5efe0'], frog: ['#4a2f55', '#f5efe0'], penguin: ['#f2c14e', '#f5efe0'], pig: ['#3a4a86', '#f5efe0'] } },
    classical: { label: 'Cổ điển', dance: 'sway', eyes: 'soft', col: '#b3152b', col2: '#ffd23f', glow: '#fff0b0', fx: ['gold', 'note'],
      inst: { penguin: 'wheel', cat: 'violin', pig: 'flute', bear: 'wave', bunny: 'baton', frog: 'wave' },
      hat: { cat: [], bear: [['wig']], bunny: [], frog: [['wig']], penguin: [['tophat', '#2b2735', '#b3152b']], pig: [['round', '#d9a441']] },
      neck: same(['tie', '#b3152b']), shirt: same(['#2b2735', '#ffffff']) },
    tropical: { label: 'Latin / Reggae', dance: 'hip', eyes: 'happy', col: '#ff8c42', col2: '#2ec4b6', glow: '#ffe27a', fx: ['flower', 'leaf', 'note'],
      inst: { penguin: 'wheel', cat: 'mic', pig: 'uke', bear: 'maracas', bunny: 'wave', frog: 'maracas' },
      hat: { cat: [['flower', '#ff5d8f', '#ffe14d']], bear: [['straw', '#ff6b6b']], bunny: [['flower', '#ff8c42', '#fff3a0']], frog: [['straw', '#2ec4b6']], penguin: [['shades', '#e5383b', '#ffc2c4']], pig: [['straw', '#7b6cff']] },
      neck: { cat: ['lei'], bunny: ['lei'], penguin: ['lei'], pig: ['lei'] },
      shirt: { cat: ['#2ec4b6', '#fff3a0'], bear: ['#ff6b6b', '#ffe27a'], bunny: ['#ffd166', '#ff8c42'], frog: ['#ff5d8f', '#ffc2d9'], penguin: ['#ff8c42', '#ffe27a'], pig: ['#5cc8ff', '#ffffff'] } },
    viet: { label: 'Bolero / Dân ca', dance: 'sway', eyes: 'soft', col: '#d62839', col2: '#ffd23f', glow: '#ffe79a', fx: ['petal', 'lantern', 'note'],
      inst: { penguin: 'wheel', cat: 'mic', pig: 'flute', bear: 'lantern', bunny: 'wave', frog: 'lantern' },
      hat: { cat: [['khan', '#6b3fa0', '#ffd23f']], bear: [['nonla']], bunny: [['flower', '#ff9ecb', '#ffe14d']], frog: [['nonla']], penguin: [['khan', '#23408e', '#ffd23f']], pig: [['khan', '#b3152b', '#ffd23f']] },
      neck: { cat: ['scarf', '#ffffff', '#2b2735'], frog: ['scarf', '#ffffff', '#2b2735'], pig: ['scarf', '#ffffff', '#2b2735'] },
      shirt: { cat: ['#6b3fa0', '#8f63c4'], bear: ['#d62839', '#ffd23f'], bunny: ['#ff9ecb', '#ffd9ea'], frog: ['#5a3a2a', '#7d5640'], penguin: ['#2f5fc4', '#ffd23f'], pig: ['#5a3a2a', '#7d5640'] } },
    xmas: { label: 'Giáng sinh', dance: 'bounce', eyes: 'happy', col: '#e5383b', col2: '#2d9d62', glow: '#ffe14d', fx: ['snow', 'snow', 'star'],
      inst: { penguin: 'wheel', cat: 'mic', pig: 'bells', bear: 'bells', bunny: 'wave', frog: 'wave' },
      hat: { cat: [['santa']], bear: [['antlers']], bunny: [['bandana', '#e5383b', '#ffffff']], frog: [['santa']], penguin: [['santa']], pig: [['antlers']] },
      neck: { cat: ['scarf', '#2d9d62', '#ffffff'], bunny: ['scarf', '#2d9d62', '#ffffff'], bear: ['scarf', '#e5383b', '#ffffff'], frog: ['scarf', '#ffffff', '#e5383b'] },
      shirt: { cat: ['#e5383b', '#ffffff'], bear: ['#2d9d62', '#ffffff'], bunny: ['#e5383b', '#ff8a8c'], frog: ['#e5383b', '#ffffff'], penguin: ['#e5383b', '#ffffff'], pig: ['#2d9d62', '#8fdcb0'] } },
  };

  const mk = (w, h) => { const c = document.createElement('canvas'); c.width = w; c.height = h; return c.getContext('2d'); };
  const BW = 104, BH = 84, OX = 52, OY = 66;                 // work buffer, origin at the feet
  const tmp = mk(BW, BH), sil = mk(BW, BH), headBuf = mk(BW, BH);
  function part(out, fn) {                                   // draw a layer with an automatic 1px outline
    tmp.setTransform(1, 0, 0, 1, 0, 0); tmp.globalAlpha = 1; tmp.clearRect(0, 0, BW, BH); tmp.translate(OX, OY); fn(tmp); tmp.setTransform(1, 0, 0, 1, 0, 0);
    sil.globalCompositeOperation = 'copy'; sil.drawImage(tmp.canvas, 0, 0);
    sil.globalCompositeOperation = 'source-in'; sil.fillStyle = INK; sil.fillRect(0, 0, BW, BH);
    for (const [x, y] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) out.drawImage(sil.canvas, x, y);
    out.drawImage(tmp.canvas, 0, 0);
  }

  class Band {
    constructor(canvas) {
      canvas.width = W; canvas.height = H;
      this.g = canvas.getContext('2d', { willReadFrequently: true });
      this.speed = 0; this.dist = 0; this.mood = 'pop'; 
      this.t = 0; this.beat = 0; this.bpm = 110; this.on = 0; this.asleep = 0;
      this.f = { loud: false, silent: 99, vocal: 0, intensity: 0.5, bass: 0, mid: 0, high: 0, bpm: 0, conf: 0, phase: 0 };
      this.kick = this.snare = this.hat = 0; this.vocal = 0; this.inten = 0.5; this.energy = 0.3; this.cry = 0; this.wail = 0; this.riseT = 0; this.section = null; this.drove = false; this.empty = 0; this.tow = false; this.crash = 0; this.hot = 9; this.rescue = null; this.plaster = false; this.cheer = 0; this.eq = Array(8).fill(0);
      this.quietVoc = 0; this.solo = null; this.drop = 0; this.lowT = 0; this.move = 0; this.fx = [];
      this.buddies = KEYS.map((k, i) => ({ key: k, i, mood: 'pop', swap: -1, blink: 2 + i * 0.7, hitL: 0, hitR: 0, strum: 0, fret: 0, hop: 0, puff: 0 }));
    }
    setMood(m) {
      if (!MOODS[m] || m === this.mood) return;
      this.mood = m; for (let i = 0; i < 6; i++) this.emit('star', 20 + i * 20, 52);
      this.buddies.forEach((b, i) => { b.swap = i * 0.13; });
    }
    poke(x, y) {                                             // click a buddy: it hops and throws hearts
      x -= EXT;
      const b = ['penguin', 'cat', 'pig', 'frog', 'bunny', 'bear'].map((k) => this.buddies.find((q) => q.key === k)).find((q) => { const [sx, sy] = SPOTS[q.key]; return y < SILL && Math.abs(sx - x) < 12 && y > sy - 26 && y <= sy; });
      if (!b) return null;
      b.hop = 1; for (let i = 0; i < 4; i++) this.emit('heart', SPOTS[b.key][0] - 8 + i * 5, SPOTS[b.key][1] - 28);
      return SPECIES[b.key].name;
    }
    solid(x, y) { return x >= 0 && y >= 0 && x < W && y < H && this.g.getImageData(x, y, 1, 1).data[3] > 40; }
    push(f) {                                                // audio features, ~60 times per second
      this.f = f;
      if (f.kick) { this.kick = 1; this.hit('kick'); }
      if (f.snare) { this.snare = 1; this.hit('snare'); }
      if (f.hat) { this.hat = 1; this.hit('hat'); }
    }
    hit(kind) {
      for (const b of this.buddies) {
        if (kind !== 'hat' || b.i % 2) { if ((b.side = -(b.side || 1)) > 0) b.hitL = 1; else b.hitR = 1; }
        if (kind !== 'kick') b.strum = 1;
        if (kind !== 'hat') b.fret = (b.fret + 1 + ((this.t * 97) | 0) % 3) % 4;
      }
    }
    emit(k, x, y) { if (this.fx.length < 110) this.fx.push({ k, x, y, vx: (Math.random() - 0.5) * 16, vy: -10 - Math.random() * 14, a: 0, life: 1.6 + Math.random() * 1.4, r: Math.random() * 6.28, c: Math.random() }); }
    burst(n) { const M = MOODS[this.mood]; for (let i = 0; i < n; i++) { const k = M.fx[i % M.fx.length]; this.emit(k, 20 + Math.random() * 100, 26 + Math.random() * 16); const p = this.fx[this.fx.length - 1]; p.vy -= 26 * Math.random(); p.vx *= 3; } }

    step(dt) {
      const f = this.f; this.t += dt;
      const live = f.loud || f.silent < 1.2, M = MOODS[this.mood];
      this.on += ((live ? 1 : 0) - this.on) * clamp(dt * 4);
      this.asleep = live ? 0 : this.asleep + dt;
      if (f.bpm) this.bpm += (f.bpm - this.bpm) * clamp(dt * 5);
      this.beat += dt * this.bpm / 60;
      if (live && f.conf > 0.2) { let e = f.phase - (this.beat - Math.floor(this.beat)); e -= R(e); this.beat += e * clamp(dt * 6); }
      const dec = (v, k) => v * Math.exp(-dt * k);
      this.kick = dec(this.kick, 9); this.snare = dec(this.snare, 10); this.hat = dec(this.hat, 14);
      this.vocal += ((live ? f.vocal : 0) - this.vocal) * clamp(dt * (f.vocal > this.vocal ? 30 : 14));
      this.inten += ((live ? f.intensity : 0.2) - this.inten) * clamp(dt * 2.5);
      this.energy += ((live ? (f.energy ?? 0.7) : 0.3) - this.energy) * clamp(dt * 1.2);
      const src = [f.bass, f.bass * 0.8, (f.bass + f.mid) / 2, f.mid, f.mid * 0.85, (f.mid + f.high) / 2, f.high, f.high * 0.8];
      this.eq = this.eq.map((v, i) => Math.max(dec(v, 6), (src[i] || 0) * (0.75 + 0.25 * Math.sin(this.t * 11 + i * 2)) * this.on));

      // big moments: a quiet passage that suddenly opens up
      this.lowT = this.inten < 0.55 ? Math.min(6, this.lowT + dt) : Math.max(0, this.lowT - dt * 0.7);
      if (this.on > 0.8 && this.lowT > 1.5 && f.intensity > 0.85 && this.energy > 0.5) { this.lowT = 0; this.drop = 4; this.burst(36); }
      this.sob(dt, live);
      if (this.wail && Math.random() < dt * 26) { const [sx, sy] = SPOTS[KEYS[Math.floor(Math.random() * 6)]], d = Math.random() < 0.5 ? -1 : 1; this.emit('tear', sx + d * 9, sy - 15); const q = this.fx[this.fx.length - 1]; q.vx = d * (18 + Math.random() * 16); q.vy = -26 - Math.random() * 14; q.life = 1.1; }
      this.drop = Math.max(0, this.drop - dt * this.bpm / 60);
      // instrumental breaks hand the spotlight to someone else
      this.quietVoc = this.vocal < 0.22 && this.on > 0.8 ? this.quietVoc + dt : 0;
      if (this.quietVoc > 2.5 && !this.solo) this.solo = ['bunny', 'pig', 'penguin', 'bear', 'frog'][Math.floor(this.t * 7) % 5];
      if (this.quietVoc === 0) this.solo = null;
      this.move = Math.floor(this.beat / 16) % 3;

      for (const b of this.buddies) {
        b.hitL = dec(b.hitL, 11); b.hitR = dec(b.hitR, 11); b.strum = dec(b.strum, 10);
        b.hop = Math.max(0, b.hop - dt * 2.2); b.puff = Math.max(0, b.puff - dt * 2.6);
        b.blink -= dt; if (b.blink < -0.13) b.blink = 1.5 + Math.random() * 4;
        if (b.swap >= 0 && (b.swap -= dt) < 0) { b.mood = this.mood; b.puff = 1; b.hop = 0.8; b.swap = -1; }
      }
      const rate = (this.crash || this.empty ? 0 : 1) * (0.6 + 7 * this.inten * this.inten * (0.25 + 0.75 * this.energy)) * this.on * (this.mood === 'xmas' ? 2 : 1);
      if (Math.random() < rate * dt) {
        const k = M.fx[Math.floor(Math.random() * M.fx.length)], fall = 'snow petal leaf flower'.includes(k);
        this.emit(k, 10 + Math.random() * (W - 10), fall ? 2 + Math.random() * 8 : 22 + Math.random() * 14);
      }
      if (this.asleep > SLEEP && Math.random() < dt * 0.7) this.emit('zz', SPOTS[KEYS[Math.floor(Math.random() * 3)]][0] + 8, 14);
      // the car: rolls with the music, parks when it stops
      this.speed += ((this.on > 0.3 && !(this.rescue && this.rescue.t < Rescue.FIX) ? (16 + 50 * this.energy) * clamp(this.bpm / 110, 0.7, 1.4) : 0) - this.speed) * clamp(dt * 1.5);
      if (this.speed > 10) this.drove = true;
      // the music stopped: the engine coughs, the car rolls to a halt, and the tank turns out to be empty
      // ... unless it stopped in the middle of the best part: then nobody was watching the road
      const sec = this.section, inChorus = sec && sec.chorus && sec.chorus.some(([x, y]) => sec.pos >= x && sec.pos < y), over = sec && sec.pos > sec.end - 4;
      if (live) this.hot = !over && (inChorus || this.wail || this.drop > 0 || (f.lift || 0) > 1.6) ? 0 : this.hot + dt;
      if (this.crash) {
        const was = this.crash; this.crash += dt;
        this.speed = this.crash < HIT ? 60 : 0;
        if (was < HIT && this.crash >= HIT) { this.plaster = true; for (const b of this.buddies) b.hop = 0.8; for (let i = 0; i < 8; i++) { this.emit('star', 151, 50); const q = this.fx[this.fx.length - 1]; q.vx = (Math.random() - 0.7) * 90; q.vy = -30 - Math.random() * 30; } }
        if (this.crash > HIT + 0.5 && Math.random() < dt * 2) this.emit('steam', 128 + Math.random() * 14, 40);
        if (live && !this.rescue && this.crash > HIT + 0.3) this.rescue = { t: 0, kind: 'bump' };
      } else if (this.drove && this.asleep > 0.6 && this.asleep < 1.2 && this.hot < 2.5) this.crash = dt;
      this.cough = !this.crash && this.drove && this.asleep > 1.2 && this.asleep < 3;
      if (this.cough && Math.random() < dt * 9) this.emit('soot', 4 - EXT, 69);
      if (this.empty && Math.random() < dt * 1.6) this.emit('steam', 128 + Math.random() * 16, 44);
      if (this.empty && live && !this.rescue) this.rescue = { t: 0, kind: 'petrol' };
      this.help(dt);
      this.empty = !this.crash && this.drove && (this.asleep > 3 || (this.rescue && this.rescue.kind === 'petrol' && this.rescue.t < Rescue.FIX)) ? this.empty + dt : 0;
      this.dist += this.speed * dt;
      if (this.speed > 4 && Math.random() < dt * (1.5 + 3 * this.energy)) this.emit('smoke', 4 - EXT, 69);
      for (const p of this.fx) {
        p.a += dt;
        const fall = 'snow petal leaf flower'.includes(p.k);
        p.x -= this.speed * dt * 0.45;                       // everything loose is left behind in the wind
        if (fall) { p.y += (12 + p.c * 9) * dt; p.x += Math.sin(this.t * 2 + p.r) * 9 * dt; p.life = Math.max(p.life, 4); }
        else { p.x += (p.vx + Math.sin(this.t * 4 + p.r) * 6) * dt; p.y += p.vy * dt; if (p.k === 'confetti' || p.k === 'spark') p.vy += 26 * dt; if (p.k === 'tear') p.vy += 95 * dt; if (p.k === 'tissue') p.vy += 55 * dt; }
      }
      this.fx = this.fx.filter((p) => p.a < p.life && p.y < Car.ROAD && p.x > -6 - EXT);
    }

    // The music is back after a mishap: ten seconds with the rescue truck.
    help(dt) {
      this.cheer = Math.max(0, this.cheer - dt);
      const r = this.rescue; if (!r) return;
      if (this.asleep > 0.6) {                               // stopped again before the job was done: stay stranded
        if (r.kind === 'petrol' && r.t < Rescue.FIX) this.asleep = 3.1;
        this.rescue = null; return;
      }
      const was = r.t; r.t += dt; r.dist = (r.dist || 0) + dt * (r.t < 1.9 ? 70 : r.t < 3.5 ? 0 : this.speed + 20);
      if (was < Rescue.FIX && r.t >= Rescue.FIX) {           // bonk (or glug): it runs again
        const bump = r.kind === 'bump'; this.crash = 0; this.empty = 0; this.drove = false; this.hot = 9; this.cheer = 1.6;
        for (const b of this.buddies) b.hop = 0.7 + (b.i % 3) * 0.1;
        for (let i = 0; i < 9; i++) this.emit('smoke', bump ? 128 + i * 4 : 2 - EXT + i, bump ? 66 - (i % 3) * 9 : 69);
        for (let i = 0; i < 6; i++) { this.emit('star', 134, 44); const q = this.fx[this.fx.length - 1]; q.vx = (Math.random() - 0.5) * 80; q.vy = -20 - Math.random() * 25; }
      }
      if (this.mood === 'sad' && r.t > 4 && r.t < 9 && Math.random() < dt * 1.6) { this.emit('tissue', Rescue.place({ ...r, beat: this.beat }) + 36, 50); const q = this.fx[this.fx.length - 1]; q.vx = (Math.random() - 0.4) * 60; q.vy = -52; q.life = 1.5; }
      if (r.t > Rescue.LEN) this.rescue = null;
    }
    // towed off and brought back later: mended out of sight
    returned() { this.crash = 0; this.empty = 0; this.drove = false; this.rescue = null; this.tow = false; this.hot = 9; this.asleep = 0; }

    // Crying builds up with the song: dry-eyed start, welling up in the verses, streams in the first chorus,
    // and the whole car wailing at the peak. Sets this.cry (0..1) and this.wail (seconds).
    sob(dt, live) {
      let goal = 0, peak = false;
      if (live && this.mood === 'sad') {
        const s = this.section, rise = clamp(((this.f.lift || 0) - 1) / 2.5), far = s ? clamp(s.pos / s.end) : 0.4;
        this.riseT = rise > 0.55 ? this.riseT + dt : 0;                  // a lasting swell, not one loud note
        if (s && s.chorus) {
          const i = s.chorus.findIndex(([x, y]) => s.pos >= x - 0.5 && s.pos < y);
          goal = i < 0 ? 0.08 + 0.34 * far : 0.68;
          peak = i > 0 || (i === 0 && (s.chorus.length === 1 || this.riseT > 1.5));
        } else {
          goal = 0.08 + 0.34 * far + 0.35 * rise;
          peak = this.riseT > 1.5 && (!s || far > 0.2);
        }
      } else this.riseT = 0;
      this.wail = peak || (this.wail > 0 && this.wail < 3 && live) ? this.wail + dt : 0;
      if (this.wail) goal = 1;
      this.cry += (goal - this.cry) * clamp(dt * (goal > this.cry ? 1.3 : 0.7));
    }

    pose(b) {
      const M = MOODS[b.mood], on = this.on, E = this.energy, A = (0.2 + E) * (0.55 + 0.45 * this.inten) * (M.soft || 1) * on, slow = this.bpm > (M.dance === 'sway' || M.dance === 'sob' ? 96 : 148) ? 2 : 1;
      const canon = [0, b.i * 0.5, (b.i % 2) * 1][this.move], B = (this.beat + (M.dance === 'sway' ? canon : 0)) / slow, fr = B - Math.floor(B);
      const dip = Math.exp(-fr * 4.5), alt = Math.floor(B) % 2 ? 1 : -1, mir = this.move === 2 && b.i % 2 ? -1 : 1;
      const p = { x: 0, y: 0, body: 0, hx: 0, hy: 0, tilt: 0, sway: Math.sin(PI * B / 2) };
      switch (M.dance) {
        case 'bounce': p.y = -4 * A * Math.abs(Math.sin(PI * fr)); p.tilt = 3 * A * alt * mir * Math.sin(PI * fr); p.hy = 2 * dip * A; break;
        case 'bang': p.hy = 5 * dip * A; p.tilt = (4 * dip - 1) * A * (this.move ? alt : 1) * mir; p.body = 1.5 * dip * A; p.y = -2 * A * Math.sin(PI * fr); break;
        case 'jump': p.y = -(4 + 3 * this.inten) * A * Math.sin(PI * fr); p.hy = 2 * dip * A; p.tilt = 2 * alt * A * mir; break;
        case 'nod': p.hy = 3.2 * dip * A; p.x = 2 * A * mir * p.sway; p.tilt = 2.4 * A * mir * p.sway; p.body = dip * A; break;
        case 'sway': p.x = 2.4 * on * p.sway * (0.7 + 0.4 * E); p.tilt = 4 * on * p.sway * (0.7 + 0.4 * E); p.hy = 0.8 * Math.abs(p.sway); break;
        case 'sob': {                                        // slow sway; at the peak shoulders heave and heads shake
          p.x = 1.6 * on * p.sway; p.tilt = 3 * on * p.sway; p.hy = 1.5 * on;
          if (this.wail) { p.y = -2 * Math.abs(Math.sin(this.t * 7 + b.i)); p.hy = -1 - Math.abs(Math.sin(this.t * 7 + b.i)); p.hx = Math.sin(this.t * 17 + b.i * 2) * 0.8; p.tilt = 2.5 * Math.sin(this.t * 3 + b.i); }
          break;
        }
        case 'swing': { const sw = fr < 0.66 ? fr / 0.66 * 0.5 : 0.5 + (fr - 0.66) / 0.34 * 0.5; p.hy = 2.4 * Math.exp(-((sw * 2) % 1) * 4) * A; p.x = 2.5 * A * mir * Math.sin(PI * B / 2); p.tilt = 4 * A * alt * mir * Math.sin(PI * sw); break; }
        case 'hip': p.x = 4 * A * mir * Math.sin(PI * B); p.tilt = -4 * A * mir * Math.sin(PI * B); p.y = -2 * A * Math.abs(Math.sin(PI * B * 2)); break;
      }
      if (this.crash > HIT && this.asleep < SLEEP) {                   // heads going round
        const q = this.t * 3.4 + b.i; p.x = p.y = p.body = 0; p.hx = 1.6 * Math.cos(q); p.hy = 0.5 + Math.sin(q); p.tilt = 3 * Math.cos(q);
      } else if (this.crash) p.tilt = -3;                              // brakes!
      p.hy += this.kick * (M.dance === 'sob' ? 0 : M.dance === 'sway' ? 0.35 : 0.3 + 0.8 * E) * on;                                    // react to the sound itself, not just the beat grid
      if (this.drop > 0) p.y -= 4 * Math.sin(PI * fr) * on;
      if (this.solo === b.key) p.y -= (M.dance === 'sway' || M.dance === 'sob' ? 0 : 2.5 * E) * Math.abs(Math.sin(PI * B));
      if (b.key === 'penguin') { p.x *= 0.4; p.y *= 0.4; }                // eyes on the road
      p.y -= 6 * Math.sin(PI * b.hop);
      p.y += (1 - on) * 0; p.hy += (1 - on) * (this.asleep > SLEEP ? 2 + Math.sin(this.t * 1.6 + b.i) : 0.6 + 0.6 * Math.sin(this.t * 2 + b.i));
      for (const k in p) if (k !== 'sway') p[k] = R(p[k]);
      return p;
    }

    expression(b) {
      const M = MOODS[b.mood], sings = M.inst[b.key] === 'mic';
      if (this.asleep > SLEEP) return { eyes: 'sleep', mouth: 0 };
      if (this.crash) return this.crash < HIT ? { eyes: 'wide', mouth: 4 } : { dizzy: true, t: this.t + b.i * 0.3 };
      if (this.cheer && b.mood !== 'sad') return { eyes: 'happy', mouth: 3 };
      if (this.rescue && this.empty) return { eyes: 'open', mouth: this.rescue.t > 1.9 ? 2 : 0 };
      if (this.cough || (this.empty && this.empty < 4)) return { eyes: b.blink < 0 ? 'sleep' : 'wide', mouth: this.empty && this.empty < 1.5 ? 2 : 0 };
      if (b.mood === 'sad' && this.on > 0.3) {
        const wail = this.wail > b.i * 0.12, closed = wail || this.cry > 0.5 || (Math.floor(this.beat / 6 + b.i * 1.3) % 3 === 0);
        const sing = M.inst[b.key] === 'mic' && this.vocal > 0.25 ? 1 + R(2 * clamp((this.vocal - 0.25) / 0.6)) : 0;
        return { eyes: closed ? 'soft' : b.blink < 0 ? 'sleep' : 'open', mouth: sing, wail, cry: wail ? 1 : Math.min(0.75, this.cry), t: this.t + b.i * 0.7 };
      }
      if (b.key === 'penguin' && b.hop <= 0.05) return { eyes: b.blink < 0 ? 'sleep' : 'open', mouth: 0 };
      let eyes = this.on < 0.4 ? 'open' : M.eyes;
      if (b.hop > 0.05 || (this.solo === b.key && M.dance !== 'sway') || (this.drop > 0 && M.eyes !== 'angry')) eyes = 'happy';
      else if (this.inten > 0.88 && this.energy > 0.5 && (M.eyes === 'open' || M.eyes === 'wide') && Math.floor(this.beat / 4 + b.i) % 2) eyes = 'happy';
      else if (M.eyes === 'soft' && Math.floor(this.beat / 8 + b.i * 1.7) % 3 === 0) eyes = 'open';
      if (b.blink < 0 && (eyes === 'open' || eyes === 'wide' || eyes === 'angry')) eyes = 'sleep';
      let mouth = 0;
      if (sings) mouth = this.vocal > 0.25 ? 1 + R(3.4 * clamp((this.vocal - 0.25) / 0.6)) : 0;
      else if (M.inst[b.key] !== 'sax' && M.inst[b.key] !== 'flute' && (this.drop > 0 || (this.inten > 0.9 && this.energy > 0.5 && b.i % 2))) mouth = 1 + R(this.vocal * 2);   // backing vocals
      if (b.hop > 0.05) mouth = 3;
      return { eyes, mouth };
    }

    buddy(g, b) {
      const M = MOODS[b.mood], sp = SPECIES[b.key], [sx, sy] = SPOTS[b.key], p = this.pose(b), name = M.inst[b.key], I = INST[name];
      const [main, front] = M.shirt[b.key], hh = sp.head.length;
      const a = { strum: b.strum, hitL: b.hitL, hitR: b.hitR, kick: this.kick, fret: b.fret, beat: this.beat, t: this.t, on: this.crash > HIT ? 0 : this.on, i: b.i, energy: this.energy, sway: p.sway, drop: this.drop > 0,
        bow: R(4 * Math.sin(this.beat * PI) * this.on), col: name === 'acoustic' ? '#e0a05a' : M.col, glow: M.glow };
      const x0 = sx - OX + p.x, y0 = sy - OY + p.y;
      const L = mk2(); L.clearRect(0, 0, BW, BH);
      part(L, (c) => { c.translate(0, p.body); rows(c, BODY, { a: main, e: front, d: shade(main) }, -7, -10, true);
        if (sy < SILL) px(c, shade(main), -6, -2, 12, 9); });   // far row: enough lap to stay in the seat when they bounce
      if (M.neck && M.neck[b.key]) { const [n, k1, k2] = M.neck[b.key]; part(L, (c) => { c.translate(0, p.body); NECK[n](c, k1, k2); }); }
      // head: composed upright, then sheared row by row so the pixels stay crisp when it tilts
      headBuf.clearRect(0, 0, BW, BH);
      const top = -9 - hh, ft = top + sp.top, ey = top + sp.eye + 1, hats = M.hat[b.key] || [];
      if (b.mood === 'sad' && b.key === 'bunny') part(headBuf, (c) => sadEars(c, top));
      part(headBuf, (c) => { rows(c, (b.mood === 'sad' && sp.sadHead) || sp.head, sp.pal, -11, top, true); face(c, sp, b.key, this.expression(b), top);
        const ht = b.key === 'frog' ? top : ft;
        if (this.empty && this.empty < 5) { const q = R(this.empty * 5) % 6; px(c, '#5db8ff', 10, top + 4 + q, 2, 3); px(c, '#e3f4ff', 10, top + 4 + q); }     // a drop of sweat
        for (const [n, k1, k2] of hats) if (!(this.crash > HIT && (n === 'shades' || n === 'visor' || n === 'round'))) HAT[n](c, n === 'wig' || n === 'khan' || n === 'bandana' ? ft + (b.key === 'frog' ? 3 : 0) : ht, ey, k1, k2); });
      const pivot = OY - 9;
      for (let y = 0; y < pivot + 3; y++) L.drawImage(headBuf.canvas, 0, y, BW, 1, p.hx + R(p.tilt * (pivot - y) / 20), y + p.hy + p.body, BW, 1);
      part(L, (c) => { c.translate(0, p.body); I.draw(c, a); });
      const h = I.hands(a);
      part(L, (c) => { c.translate(0, p.body); limb(c, -7, -8, h[0], h[1], main, sp.fur); limb(c, 7, -8, h[2], h[3], main, sp.fur); });
      g.drawImage(L.canvas, x0, y0);
      if (this.crash > HIT + 0.25 && this.asleep < SLEEP) for (let i = 0; i < 3; i++) {
        const q = this.t * 4 + i * 2.094 + b.i, x = sx + p.hx + R(11 * Math.cos(q)), y = sy - 11 - hh + sp.top + R(3 * Math.sin(q));
        if (i === 2 && b.i % 2) { px(g, INK, x - 2, y - 1, 5, 4); px(g, '#7bdff2', x - 1, y, 3, 2); px(g, '#ffffff', x, y - (this.t * 8 & 1), 2); px(g, '#ff8c42', x + 2, y); }
        else { px(g, INK, x - 2, y - 1, 5, 3); px(g, INK, x - 1, y - 2, 3, 5); px(g, '#ffe14d', x - 1, y, 3); px(g, '#ffe14d', x, y - 1, 1, 3); }
      }
      if (b.puff > 0) { const r = 1 - b.puff; for (let i = 0; i < 8; i++) { const q = i * PI / 4; disc(g, i % 2 ? '#ffffff' : M.glow, sx + R(Math.cos(q) * (6 + 16 * r)), sy - 15 + R(Math.sin(q) * (6 + 14 * r)), Math.max(0, R(4 * b.puff))); } }
    }

    particle(p) {
      const g = this.g, M = MOODS[this.mood], x = R(p.x), y = R(p.y), c1 = [M.col, M.col2, M.glow, '#ffffff'][Math.floor(p.c * 4)];
      g.globalAlpha = clamp((p.life - p.a) * 2.5);
      switch (p.k) {
        case 'note': px(g, INK, x - 1, y - 6, 7, 3); px(g, INK, x - 3, y, 5, 4); px(g, INK, x + 2, y - 2, 4, 5); px(g, c1, x, y - 5, 5, 1); px(g, c1, x, y - 5, 1, 7); px(g, c1, x + 4, y - 5, 1, 6); px(g, c1, x - 2, y + 1, 3, 2); px(g, c1, x + 2, y, 3, 2); break;
        case 'heart': px(g, '#ff5d8f', x - 2, y - 2, 2, 3); px(g, '#ff5d8f', x + 1, y - 2, 2, 3); px(g, '#ff5d8f', x - 1, y - 1, 3, 3); px(g, '#ff5d8f', x, y + 2); px(g, '#ffd0de', x - 1, y - 1); break;
        case 'star': px(g, M.glow, x - 2, y, 5); px(g, M.glow, x, y - 2, 1, 5); px(g, '#ffffff', x, y); break;
        case 'gold': px(g, Math.sin(p.a * 9 + p.r) > 0 ? '#fff6c8' : '#ffd23f', x, y, 2, 2); break;
        case 'confetti': px(g, c1, x, y, Math.sin(p.a * 10 + p.r) > 0 ? 3 : 1, 2); break;
        case 'spark': px(g, p.a < p.life / 2 ? '#fff0a0' : '#ff7b2e', x, y, 2, 2); break;
        case 'bolt': rows(g, ['..aa', '.aa.', 'aaaa', '.aa.', 'aa..', 'a...'], { a: '#ffe14d' }, x, y); break;
        case 'square': g.strokeStyle = c1; g.strokeRect(x + 0.5, y + 0.5, 3 + (p.a * 3 | 0), 3 + (p.a * 3 | 0)); break;
        case 'petal': px(g, '#ff9ec2', x, y, 3, 2); px(g, '#ffd9e6', x + (Math.sin(p.a * 3 + p.r) > 0 ? 1 : 0), y - 1, 2); break;
        case 'leaf': px(g, '#36b37e', x, y, 4, 1); px(g, '#1f8a5b', x + 1, y + 1, 3); break;
        case 'flower': px(g, '#ff5d8f', x - 1, y, 3); px(g, '#ff5d8f', x, y - 1, 1, 3); px(g, '#ffe14d', x, y); break;
        case 'snow': px(g, '#ffffff', x, y, p.c > 0.6 ? 2 : 1, p.c > 0.6 ? 2 : 1); break;
        case 'lantern': px(g, '#ffb02e', x, y, 5, 5); px(g, '#fff0b0', x + 1, y + 2, 3, 3); px(g, '#d62839', x, y - 1, 5); break;
        case 'soot': g.globalAlpha *= 0.85; disc(g, '#4a4358', x, y, 1 + R(p.a * 1.8)); break;
        case 'smoke': g.globalAlpha *= 0.7; disc(g, '#e8e6f2', x, y, 1 + R(p.a * 1.4)); break;
        case 'tissue': px(g, INK, x - 1, y - 1, 6, 5); px(g, '#ffffff', x, y, 4, 3); px(g, '#d5e3f2', x, y + (p.a * 6 & 1), 4); break;
        case 'tear': px(g, '#5db8ff', x, y, 2, 2); px(g, '#e3f4ff', x, y); break;
        case 'broken': rows(g, ['kk..kk', 'kkk.kk', 'kk.kkk', '.kk.k.', '..k...'], { k: '#8a9ac8' }, x, y); break;
        case 'steam': px(g, '#ffffff', x + Math.sin(p.a * 4) * 2, y, 2, 2); break;
        case 'zz': { const s = 3 + (p.a * 1.2 | 0); px(g, '#ffffff', x, y, s); line(g, '#ffffff', x + s - 1, y, x, y + s - 1); px(g, '#ffffff', x, y + s - 1, s); break; }
      }
      g.globalAlpha = 1;
    }

    frame(dt) {
      this.step(Math.min(dt, 0.1));
      const g = this.g, m = this.mood, c = this.layer || (this.layer = mk(W, H)), t = this.paint || (this.paint = mk(W, H)), k = this.edge || (this.edge = mk(W, H));
      const s = { t: this.t, beat: this.beat, kick: this.kick, eq: this.eq, on: this.on, energy: this.energy, cry: this.cry };
      const outlined = (fn, to = c) => {                             // whole-car version of part()
        t.setTransform(1, 0, 0, 1, 0, 0); t.clearRect(0, 0, W, H); t.translate(EXT, 0); fn(t);
        k.globalCompositeOperation = 'copy'; k.drawImage(t.canvas, 0, 0); k.globalCompositeOperation = 'source-in'; k.fillStyle = INK; k.fillRect(0, 0, W, H);
        for (const [x, y] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) to.drawImage(k.canvas, x - EXT, y);
        to.drawImage(t.canvas, -EXT, 0);
      };
      g.imageSmoothingEnabled = c.imageSmoothingEnabled = false;
      for (const q of [g, c]) { q.setTransform(1, 0, 0, 1, 0, 0); q.globalAlpha = 1; q.clearRect(0, 0, W, H); q.translate(EXT, 0); }
      if (m === 'sad') Car.cloud(g, s);
      Car.road(g, this.dist);
      outlined((q) => { Car.back(q, m); if (this.crash > HIT) Car.bay(q, this.crash - HIT); }); outlined((q) => Car.boot(q, m, s));
      const far = this.buddies.filter((b) => SPOTS[b.key][1] < SILL), near = this.buddies.filter((b) => !far.includes(b));
      for (const b of far) this.buddy(c, b);
      outlined((q) => Car.bench(q, m));
      for (const b of near) this.buddy(c, b);
      outlined((q) => Car.front(q, m, s)); if (this.plaster) outlined((q) => Car.plaster(q)); outlined((q) => Car.glass(q)); if (this.crash > HIT) outlined((q) => Car.lid(q, m, this.crash - HIT));
      // suspension: the body rides up and down on the beat; low-riders rock nose to tail
      const E = this.energy * this.on, fr = this.beat % 1, low = m === 'hiphop' ? 3.2 : m === 'rock' || m === 'edm' ? 1.6 : 0.8;
      const rise = R(-1.6 * E * Math.abs(Math.sin(PI * fr)) + 1.2 * this.kick * E + (this.speed > 2 && (this.dist / 23 | 0) % 5 === 0 ? 1 : 0));
      const tilt = low * E * Math.sin(PI * this.beat) * Math.exp(-fr * 1.2);
      const q = this.crash - HIT, bump = this.crash ? (q < 0 ? R(2 * this.crash / HIT) : R(-1.5 + 3.5 * Math.exp(-7 * q) * Math.cos(q * 16))) : 0;
      const squash = q > 0 && q < 0.5 && this.crash ? Math.max(0, 0.14 * Math.exp(-5 * q) * Math.cos(q * 18)) : 0;       // rubber car
      if (this.crash) Car.pole(g, this.crash, !this.rescue);
      g.translate(bump, 0); Car.lights(g, m, s); g.translate(-bump, 0);
      const jerk = this.cough ? R(Math.sin(this.t * 34) * Math.max(0, Math.sin(this.t * 7)) * 1.6) : 0;
      for (let x = 0, w; x < W; x += w) {                    // sheared in vertical strips, so pixels stay whole
        const o = R(tilt * (x - W / 2) / 60); w = 1; while (x + w < W && R(tilt * (x + w - W / 2) / 60) === o) w++;
        if (!squash) g.drawImage(c.canvas, x, 0, w, H, x + jerk + bump - EXT, rise + o - 1, w, H);
      }
      if (squash) { const w = R(W * (1 - squash)), h = R(H * (1 + squash * 0.7)); g.drawImage(c.canvas, 0, 0, W, H, bump - EXT + W - w, 72 - R(72 * h / H), w, h); }
      g.translate(bump, 0); Car.wheels(g, m, this.dist / 6, squash ? (x) => R((x + EXT) * (1 - squash) + W * squash) - EXT : undefined); g.translate(-bump, 0);
      if (m === 'sad') Car.rain(g, s);
      if (this.rescue) {
        const r = { ...this.rescue, mood: this.mood, beat: this.beat, energy: this.energy, time: this.t }, x = R(Rescue.place(r));
        g.globalAlpha = 0.3; px(g, '#000000', x - 1, 82, 48, 2); g.globalAlpha = 1;
        outlined((q) => Rescue.chick(q, r, x), g); outlined((q) => Rescue.truck(q, r, x), g);
      }
      for (const p of this.fx) this.particle(p);
      if (this.tow) Car.rope(g); else if (this.empty) Car.noPetrol(g, 1, this.rescue ? clamp((this.rescue.t - 1.9) / 1.1) : 0);
    }
  }
  let layer; const mk2 = () => layer || (layer = mk(BW, BH));
  const shadeCache = {};
  function shade(h) { return shadeCache[h] || (shadeCache[h] = '#' + [1, 3, 5].map((i) => R(parseInt(h.slice(i, i + 2), 16) * 0.72).toString(16).padStart(2, '0')).join('')); }

  // No metadata and no store match: a rough guess from the sound itself (thresholds tuned on ~20 real songs).
  function moodFromSound(st, bpm, current) {
    const m = guess(st, bpm), calm = ['ballad', 'chill', 'classical'];
    return calm.includes(m) && calm.includes(current) ? current : m;       // do not flip between the quiet ones
  }
  function guess(st, bpm) {
    if (st.n < 6) return null;
    if (st.perc < 0.2) return st.cent < 0.2 ? 'classical' : 'ballad';
    if (st.cent < 0.3) return 'chill';
    if (st.energy < 0.42 && st.bass < 0.62) return 'ballad';
    if (st.conf > 0.5 && bpm >= 118 && bpm <= 135) return 'edm';
    if (st.conf > 0.45 && st.bass > 0.6) return 'hiphop';
    if (st.conf < 0.22 && st.cent < 0.56) return 'ballad';
    if (st.cent > 0.69 && st.perc > 0.72) return 'rock';
    return 'pop';
  }
  // Stores file sad songs under Pop, R&B or Alternative too; let the real energy decide, with hysteresis.
  // sadLimit comes from the lyrics and title: below that much energy the song gets the black car.
  function refineMood(mood, energy, sadLimit, current, st) {
    if (sadLimit && energy < sadLimit + (current === 'sad' ? 0.1 : 0)) return 'sad';
    if (mood === 'ballad') return mood;
    if (st && st.conf > 0.5 && st.bass > 0.6) energy += 0.15;            // a heavy steady groove is not a ballad
    const calm = mood === 'hiphop' ? 'chill' : 'ballad';
    let limit = mood === 'hiphop' ? 0.27 : 0.44;
    if (current === calm) limit += 0.1;
    return energy < limit ? calm : mood;
  }
  root.refineMood = refineMood; root.Band = Band; root.MOODS = MOODS; root.moodFromSound = moodFromSound;
})(window);
