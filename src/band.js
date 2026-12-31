// The band: moods, choreography, particles and the frame loop.
(function (root) {
  const { INK, px, line, rows, disc, SPECIES, BODY, HAT, NECK, INST, face, sadEars, limb } = root.Sprites;
  const Car = root.Car, { W, H, SILL, EXT, TOP, HIT } = Car, Rescue = root.Rescue, Show = root.Show, Acts = root.Acts, Garage = root.Garage;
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
      mane: { cat: ['#ff2e63', '#ff8fa8'], bear: ['#2b2735', '#5a4a6e'], bunny: ['#ffd23f', '#fff0a8'], frog: ['#9b4dff', '#c89bff'], pig: ['#ff8c42', '#ffc08a'] },
      hat: { cat: [], bear: [['bandana', '#e5383b', '#ffffff']], bunny: [], frog: [['bandana', '#2b2735', '#e5383b']], penguin: [['mohawk', '#39d98a', '#b6ff3c']], pig: [['shades', '#17121f', '#ff5d5d']] },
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

  const HUSH = { loud: false, silent: 99, vocal: 0, intensity: 0, bass: 0, mid: 0, high: 0, bpm: 0, conf: 0, phase: 0 };

  class Band {
    constructor(canvas) {
      canvas.width = W; canvas.height = H;
      this.g = canvas.getContext('2d', { willReadFrequently: true });
      this.speed = 0; this.dist = 0; this.mood = 'pop'; this.car = null;          // car: this one, whatever the garage says
      this.t = 0; this.beat = 0; this.bpm = 110; this.on = 0; this.asleep = 0;
      this.f = { loud: false, silent: 99, vocal: 0, intensity: 0.5, bass: 0, mid: 0, high: 0, bpm: 0, conf: 0, phase: 0 };
      this.kick = this.snare = this.hat = 0; this.vocal = 0; this.inten = 0.5; this.energy = 0.3; this.cry = 0; this.wail = 0; this.riseT = 0; this.section = null; this.drove = false; this.end = null; this.dry = 0; this.heat = 0; this.fire = 0; this.build = 0; this.teary = false; this.S = { t: 0, beat: 0, kick: 0, heat: 0, build: 0, on: 0, energy: 0, dist: 0, after: -1, was: -1, took: false, band: this }; this.swell = 0; this.roused = false; this.leaving = false; this.tow = false; this.crash = 0; this.hot = 9; this.left = 0; this.lost = 0; this.rescue = null; this.plaster = false; this.cheer = 0; this.eq = Array(8).fill(0);
      this.quietVoc = 0; this.solo = null; this.drop = 0; this.lowT = 0; this.move = 0; this.fx = [];
      this.buddies = KEYS.map((k, i) => ({ key: k, i, mood: 'pop', swap: -1, blink: 2 + i * 0.7, hitL: 0, hitR: 0, strum: 0, fret: 0, hop: 0, puff: 0, stand: 0 }));
    }
    setMood(m) {
      if (!MOODS[m]) return;
      if (this.end && this.end.t < Show.LEN && this.drove) { this.next = m; return; }      // the old car finishes its last scene first
      this.next = null; if (m === this.mood) return;
      this.mood = m; for (let i = 0; i < 6; i++) this.emit('star', 20 + i * 20, 52);
      this.buddies.forEach((b, i) => { b.swap = i * 0.13; });
    }
    poke(x, y) {                                             // click a buddy: it hops and throws hearts
      x -= EXT; y -= TOP;
      const b = ['penguin', 'cat', 'pig', 'frog', 'bunny', 'bear'].map((k) => this.buddies.find((q) => q.key === k)).find((q) => { const [sx, sy] = SPOTS[q.key]; return y < SILL && Math.abs(sx - x) < 12 && y > sy - 26 && y <= sy; });
      if (!b) return null;
      b.hop = 1; for (let i = 0; i < 4; i++) this.emit('heart', SPOTS[b.key][0] - 8 + i * 5, SPOTS[b.key][1] - 28);
      return SPECIES[b.key].name;
    }
    solid(x, y) { return x >= 0 && y >= 0 && x < W && y < H && this.g.getImageData(x, y, 1, 1).data[3] > 40; }
    push(f) {                                                // audio features, ~60 times per second
      this.sound = f.loud || f.silent < 1.2;
      if (this.end) f = HUSH;                                // the last scene does not dance to the next song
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
      const f = this.f, live = f.loud || f.silent < 1.2, M = MOODS[this.mood];
      this.asleep = live ? 0 : this.asleep + dt;
      if (this.end) { this.end.t += dt; if (this.next && this.end.t >= Show.LEN) this.setMood(this.next); }
      this.t += dt;
      const hold = !live && this.drove && !this.crash && !this.end && (this.asleep < (this.left > 0 && this.paused !== false ? 0.6 : 1.6));      // nobody has noticed yet
      this.on += ((live || hold ? 1 : 0) - this.on) * clamp(dt * 4);
      if (f.bpm) this.bpm += (f.bpm - this.bpm) * clamp(dt * 5);
      this.beat += dt * this.bpm / 60;
      if (live && f.conf > 0.2) { let e = f.phase - (this.beat - Math.floor(this.beat)); e -= R(e); this.beat += e * clamp(dt * 6); }
      const dec = (v, k) => v * Math.exp(-dt * k);
      this.kick = dec(this.kick, 9); this.snare = dec(this.snare, 10); this.hat = dec(this.hat, 14);
      this.vocal += ((live ? f.vocal : 0) - this.vocal) * clamp(dt * (f.vocal > this.vocal ? 30 : 14));
      if (!hold) this.inten += ((live ? f.intensity : 0.2) - this.inten) * clamp(dt * 2.5);
      if (!hold) this.energy += ((live ? (f.energy ?? 0.7) : 0.3) - this.energy) * clamp(dt * 1.2);
      const src = [f.bass, f.bass * 0.8, (f.bass + f.mid) / 2, f.mid, f.mid * 0.85, (f.mid + f.high) / 2, f.high, f.high * 0.8];
      this.eq = this.eq.map((v, i) => Math.max(dec(v, 6), (src[i] || 0) * (0.75 + 0.25 * Math.sin(this.t * 11 + i * 2)) * this.on));

      // big moments: a quiet passage that suddenly opens up
      this.lowT = this.inten < 0.55 ? Math.min(6, this.lowT + dt) : Math.max(0, this.lowT - dt * 0.7);
      if (this.on > 0.8 && this.lowT > 1.5 && f.intensity > 0.85 && this.energy > 0.5) { this.lowT = 0; this.drop = 4; this.burst(36); }
      this.sob(dt, live);
      this.rouse(dt, live);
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
      const rate = (this.crash || this.end || this.dry ? 0 : 1) * (0.6 + 7 * this.inten * this.inten * (0.25 + 0.75 * this.energy)) * this.on * (this.mood === 'xmas' ? 2 : 1);
      if (Math.random() < rate * dt) {
        const k = M.fx[Math.floor(Math.random() * M.fx.length)], fall = 'snow petal leaf flower'.includes(k);
        this.emit(k, 10 + Math.random() * (W - 10), fall ? 2 + Math.random() * 8 : 22 + Math.random() * 14);
      }
      if (this.dozing && Math.random() < dt * 0.7) this.emit('zz', SPOTS[KEYS[Math.floor(Math.random() * 3)]][0] + 8, 14);
      // the car: rolls with the music, parks when it stops
      this.speed += ((this.leaving && !this.tow ? 60 : this.on > 0.3 && !this.end && !this.dry && !(this.rescue && this.rescue.t < Rescue.FIX) ? (16 + 50 * this.energy) * clamp(this.bpm / 110, 0.7, 1.4) : 0) - this.speed) * clamp(dt * 1.5);
      if (this.speed > 10) this.drove = true;
      // The music stopped. Pressed pause in the best part: nobody watched the road. Pressed pause elsewhere: the tank turns out
      // to be empty. The song simply ended: the scene after the credits.
      const sec = this.section, inChorus = this.chorus.on;
      // seconds until the song is winding down. The position vanishes the instant somebody presses pause, so only a lasting
      // lack of it counts as unknown (and unknown counts as ending)
      if (sec) { this.left = sec.end - sec.pos - Math.max(15, sec.end * 0.08); this.lost = 0; } else if (live && (this.lost += dt) > 1.5) this.left = 0;
      if (live && (sec || this.lost > 1.5)) this.hot = (inChorus || this.wail || this.drop > 0 || (f.lift || 0) > 1.6) ? 0 : this.hot + dt;
      if (this.crash) {
        const was = this.crash; this.crash += dt; this.drop = 0;
        this.speed = this.crash < HIT ? 60 : 0;
        if (was < HIT && this.crash >= HIT) { this.plaster = true; for (const b of this.buddies) b.hop = 0.8; for (let i = 0; i < 8; i++) { this.emit('star', 151, 50); const q = this.fx[this.fx.length - 1]; q.vx = (Math.random() - 0.7) * 90; q.vy = -30 - Math.random() * 30; } }
        if (this.crash > HIT + 0.5 && Math.random() < dt * 2) this.emit('steam', 128 + Math.random() * 14, 40);
        if (live && !this.rescue && this.crash > HIT + 0.3) this.rescue = { t: 0, kind: 'bump' };
      } else if (this.dry) this.dry += dt;
      else if (this.drove && !this.end && this.asleep > 0.6) {
        if (this.left > 0 && this.paused !== false) { if (this.hot < 4) this.crash = dt; else this.dry += dt; }
        else if (this.asleep > (this.left > 0 ? 7 : 1)) this.end = { t: 0, soft: this.left > 0 };         // a long silence in mid-song is probably the end too
      } else if (this.end) { if (this.sound && (this.end.soft || this.end.t >= Show.LEN || (this.end.t >= Show.CUT && !this.closing))) this.ride(); else this.scene(dt); }
      if (this.dry) {                                        // cough, roll to a halt, wait for the chick with the can
        if (this.dry < 2.4) { if (Math.random() < dt * 9) this.emit('soot', 4 - EXT, 69); } else if (Math.random() < dt * 1.6) this.emit('steam', 128 + Math.random() * 16, 44);
        if (live && !this.rescue) { if (this.dry > 1.2) this.rescue = { t: 0, kind: 'petrol' }; else this.dry = 0; }
      }
      this.help(dt);
      this.dist += this.speed * dt;
      if (this.speed > 4 && Math.random() < dt * (1.5 + 3 * this.energy)) this.emit('smoke', 4 - EXT, 69);
      for (const p of this.fx) {
        p.a += dt;
        const fall = 'snow petal leaf flower'.includes(p.k);
        p.x -= this.speed * dt * 0.45;                       // everything loose is left behind in the wind
        if (fall) { p.y += (12 + p.c * 9) * dt; p.x += Math.sin(this.t * 2 + p.r) * 9 * dt; p.life = Math.max(p.life, 4); }
        else { p.x += (p.vx + Math.sin(this.t * 4 + p.r) * 6) * dt; p.y += p.vy * dt; if (p.k === 'confetti' || p.k === 'spark') p.vy += 26 * dt; if (p.k === 'tear') p.vy += 95 * dt; if (p.k === 'tissue') p.vy += 55 * dt; if (p.k === 'cash') p.vy += 38 * dt; if (p.k === 'gift' || p.k === 'rose') p.vy += 75 * dt; }
      }
      this.fx = this.fx.filter((p) => p.a < p.life && p.y < Car.ROAD && p.x > -6 - EXT);
    }

    // The music is back after a mishap: ten seconds with the rescue truck.
    help(dt) {
      this.cheer = Math.max(0, this.cheer - dt);
      const r = this.rescue; if (!r) return;
      if (this.asleep > 0.6) {                               // stopped again before the job was done: stay stranded
        this.rescue = null; return;
      }
      const was = r.t; r.t += dt; r.dist = (r.dist || 0) + dt * (r.t < 1.9 ? 70 : r.t < 3.5 ? 0 : this.speed + 20);
      if (was < Rescue.FIX && r.t >= Rescue.FIX) {           // bonk (or glug): it runs again
        const bump = r.kind === 'bump'; this.crash = 0; this.dry = 0; this.drove = false; this.hot = 9; this.cheer = 1.6;
        for (const b of this.buddies) b.hop = 0.7 + (b.i % 3) * 0.1;
        for (let i = 0; i < 9; i++) this.emit('smoke', bump ? 128 + i * 4 : 2 - EXT + i, bump ? 66 - (i % 3) * 9 : 69);
        for (let i = 0; i < 6; i++) { this.emit('star', 134, 44); const q = this.fx[this.fx.length - 1]; q.vx = (Math.random() - 0.5) * 80; q.vy = -20 - Math.random() * 25; }
      }
      const gift = { sad: 'tissue', ballad: 'flower', pop: 'confetti', xmas: 'star', tropical: 'flower', chill: 'steam', viet: 'petal', jazz: 'note', classical: 'gold', edm: 'square', hiphop: 'gold', rock: 'spark' }[this.mood];
      if (gift && r.t > 4 && r.t < 9 && Math.random() < dt * (this.mood === 'sad' ? 1.6 : 4)) { this.emit(gift, Rescue.place({ ...r, beat: this.beat }) + 36, 50); const q = this.fx[this.fx.length - 1]; q.vx = (Math.random() - 0.4) * 60; q.vy = -52; q.life = 1.5; }
      if (r.t > Rescue.LEN) this.rescue = null;
    }
    // The song is over although something is still to be heard: its own last seconds, or already the next song.
    finale() { if (this.end || !this.drove || this.crash || this.dry || this.rescue) return !!this.end; this.end = { t: 0 }; return true; }
    ride() { this.end = null; this.drove = false; this.asleep = 0; this.hot = 9; if (this.next) this.setMood(this.next); }           // off again, in the next song's car
    // towed off and brought back later: mended out of sight
    returned() { if (this.next) { this.end = null; this.setMood(this.next); } this.crash = 0; this.end = null; this.dry = 0; this.leaving = false; this.drove = false; this.rescue = null; this.tow = false; this.hot = 9; this.asleep = 0; }

    // heard live by the overlay; the test pages put a map in section.chorus instead
    get chorus() {
      const s = this.section; if (this.live) return this.live;
      const no = s && s.chorus ? s.chorus.findIndex(([x, y]) => s.pos >= x - 0.4 && s.pos < y) : -1; return { on: no >= 0, no, build: s && s.chorus && no < 0 ? Math.max(0, ...s.chorus.map(([x]) => (s.pos < x && s.pos > x - 7 ? 1 - (x - s.pos) / 7 : 0))) : 0 };
    }
    get stranded() { return this.dry > 2.4; }                 // the sign is up
    get dozing() { return this.asleep > SLEEP && !this.crash && (!this.end || this.end.t > Show.LEN) || (this.crash > 0 && this.asleep > SLEEP); }
    get gag() { return this.end && this.end.t < Show.LEN ? this.end.t - Show.GAG : -1; }        // seconds into the scene after the credits

    get after() { return this.end ? this.end.t - Show.GAG : -1; }                                    // the same, but it does not run out
    get healed() { return this.mood === 'sad' && this.after > 2.6; }

    // After the song: each style has its own last scene.
    scene(dt) {
      const e = this.end, g = this.gag, was = g - dt, at = (s) => was < s && g >= s;
      if (g < 0 || e.t > Show.LEN) return;
      if (this.mood === 'rock') {
        if (at(0.05)) { this.heat = 1; this.kick = 1; }
        if (at(0.6)) for (const b of this.buddies) { b.hop = 0.6; for (let i = 0; i < 3; i++) this.emit('soot', SPOTS[b.key][0] - 6 + i * 6, SPOTS[b.key][1] - 26); }
        if (g > 0.8 && Math.random() < dt * 7) { const [x, y] = SPOTS[KEYS[Math.floor(Math.random() * 6)]]; this.emit('soot', x + Math.random() * 8 - 4, y - 28); }
      } else if (this.mood === 'sad') {                      // the rain stops, a rainbow, the rose flowers, ears and spirits go up
        if (at(1.4) || at(2.4)) for (let i = 0; i < 6; i++) { this.emit('petal', 4 + i * 5, 4 + (i % 3) * 5); }
        if (at(2.6)) for (const b of this.buddies) b.hop = 0.6 + (b.i % 3) * 0.15;
        if (g > 2.6 && Math.random() < dt * 4) this.emit(Math.random() < 0.5 ? 'heart' : 'star', 24 + Math.random() * 90, 22 + Math.random() * 8);
        if (at(4.6)) for (const b of this.buddies) if (b.i % 2) b.hop = 0.8;
      }
      else if (!Acts[this.mood]) { for (const b of this.buddies) if (at(0.2 + b.i * 0.16) || at(1.7 + b.i * 0.16)) b.hop = 1; if (at(0.2)) this.burst(24); }
    }
    // How far the song has opened up, 0..1. The cars that stand up, breathe fire and so on follow this.
    rouse(dt, live) {
      const lift = this.f.lift || 0;
      this.fire = Math.max(this.kick * this.heat, this.fire * Math.exp(-dt * 3.2));
      this.swell = lift > 1.6 ? this.swell + dt : 0;
      const peak = this.chorus.on || (!this.live && this.swell > 1.2);
      const goal = this.gag >= 0 && this.gag < 0.55 && this.mood === 'rock' ? 1 : (live || this.on > 0.9) && !this.crash && !this.end && !this.dry && peak ? 1 : 0;
      this.heat += (goal - this.heat) * clamp(dt * (goal ? 2.6 : 2));
      for (const b of this.buddies) { const act = Acts[b.mood], up = (b.mood === 'rock' ? b.key !== 'penguin' && this.heat > 0.45 && !this.end : act && act.stand && !this.crash && act.stand(b, this.S)) ? 1 : 0; b.stand += (up - b.stand) * clamp(dt * 7); }
      if (goal && !this.roused && this.mood !== 'sad') this.burst(this.mood === 'rock' ? 10 : 20);        // here comes the chorus
      const took = !!goal && !this.roused; this.roused = !!goal;
      this.build += ((live && !this.crash && !this.dry ? this.chorus.build || 0 : 0) - this.build) * clamp(dt * 3);
      this.S = { t: this.t, beat: this.beat, kick: this.kick, heat: this.heat, build: this.build, on: this.on, energy: this.energy, dist: this.dist, after: this.after, was: this.S.after, took, band: this };
      const act = Acts[this.mood]; if (act && act.step && !this.crash && !this.dry && (!this.end || this.end.t < Show.LEN)) act.step(this, dt, this.S);
      if (this.mood === 'rock' && this.on > 0.5) {
        if (this.heat < 0.4 && Math.random() < dt * 1.3) this.emit('smoke', 9 + Math.random() * 6, 28);            // the amp is warming up
        if (this.heat > 0.6 && Math.random() < dt * 9) { this.emit('spark', SPOTS.pig[0] + 12, SPOTS.pig[1] - 20); const q = this.fx[this.fx.length - 1]; q.vx = 10 + Math.random() * 30; q.vy = -25 - Math.random() * 20; }
      }
    }

    // Crying builds up with the song: dry-eyed start, welling up in the verses, streams in the first chorus,
    // and the whole car wailing at the peak. Sets this.cry (0..1) and this.wail (seconds).
    sob(dt, live) {
      let goal = 0, peak = false;
      if (live && this.mood === 'sad') {
        const s = this.section, rise = clamp(((this.f.lift || 0) - 1) / 2.5), far = s ? clamp(s.pos / s.end) : 0.4;
        this.riseT = rise > 0.55 ? this.riseT + dt : 0;                  // a lasting swell, not one loud note
        const c = this.chorus;
        goal = c.on ? 0.68 : 0.08 + 0.34 * far + 0.35 * rise;
        // the first chorus brings tears, the later ones (or a first one that really soars) the wailing
        peak = c.on ? c.no > 0 || far > 0.6 || this.riseT > 1.5 : !this.live && this.riseT > 1.5 && far > 0.2;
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
        case 'bang': {                                       // verses: a heavy nod. Chorus: on their feet, hair flying, never stopping
          const h = this.heat, q = 2 * PI * B; p.hy = 4 * dip * A; p.tilt = (3 * dip - 1) * A * (this.move ? alt : 1) * mir; p.body = dip * A;
          if (b.stand > 0.1) { const w = b.i % 2 === 0; p.hy = w ? 2 + 2.6 * Math.sin(q) : 5 * Math.cos(q) * h; p.hx = w ? 3 * Math.cos(q) * h : 0; p.tilt = w ? 3 * Math.cos(q) * h : 1.5 * alt * h; p.y = -R(8 * b.stand) - 1.5 * Math.abs(Math.sin(PI * fr)); }
          break;
        }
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
      if (this.crash > HIT && !this.dozing) {                   // heads going round
        const q = this.t * 3.4 + b.i; p.x = p.y = p.body = 0; p.hx = 1.6 * Math.cos(q); p.hy = 0.5 + Math.sin(q); p.tilt = 3 * Math.cos(q);
      } else if (this.crash) p.tilt = -3;                              // brakes!
      p.hy += this.kick * (M.dance === 'sob' ? 0 : M.dance === 'sway' ? 0.35 : 0.3 + 0.8 * E) * on;                                    // react to the sound itself, not just the beat grid
      if (this.drop > 0) p.y -= 4 * Math.sin(PI * fr) * on;
      if (this.solo === b.key) p.y -= (M.dance === 'sway' || M.dance === 'sob' ? 0 : 2.5 * E) * Math.abs(Math.sin(PI * B));
      const act = !this.crash && Acts[b.mood]; if (act && act.pose) act.pose(b, p, this.S);
      if (M.dance !== 'bang') p.y -= 8 * b.stand;
      if (b.key === 'penguin') { p.x *= 0.4; p.y *= 0.4; }                // eyes on the road
      p.y -= 6 * Math.sin(PI * b.hop);
      if (this.gag > 0.7 && this.mood === 'rock') p.hy += Math.sin(this.t * 9 + b.i * 2) > 0.6 ? 2 : 0;                 // coughing
      p.hy += (1 - on) * (this.dozing ? 2 + Math.sin(this.t * 1.6 + b.i) : 0.6 + 0.6 * Math.sin(this.t * 2 + b.i));
      for (const k in p) if (k !== 'sway') p[k] = R(p[k]);
      return p;
    }

    expression(b) {
      const M = MOODS[b.mood], sings = M.inst[b.key] === 'mic';
      if (this.dozing) return { eyes: 'sleep', mouth: 0 };
      if (this.crash) return this.crash < HIT ? { eyes: 'wide', mouth: 4 } : { dizzy: true, t: this.t + b.i * 0.3 };
      const act = Acts[b.mood], look = act && act.face && !this.dry && !(this.rescue && this.rescue.t < Rescue.FIX) && act.face(b, this.S); if (look) return look;
      if (b.mood === 'sad' && this.end && this.after < 1) return { eyes: 'open', mouth: 0, cry: 0.25, t: this.t + b.i };        // still sniffling
      if (this.gag >= 0) {
        if (b.mood === 'rock') return this.gag < 0.6 ? { eyes: 'wide', mouth: 4 } : { eyes: b.blink < 0 ? 'sleep' : 'wide', mouth: Math.sin(this.t * 9 + b.i * 2) > 0.6 ? 2 : 0 };
        if (b.mood === 'sad') return this.healed ? { eyes: b.hop > 0.05 || (this.t + b.i) % 3 < 2 ? 'happy' : 'open', mouth: b.hop > 0.05 ? 3 : 2 } : { eyes: 'wide', mouth: 1 };        // oh!, then hooray
        return { eyes: 'happy', mouth: 3 };
      }
      if (this.rescue && this.stranded) return { eyes: 'open', mouth: this.rescue.t > 1.9 ? 2 : 0 };
      if (this.dry && this.dry < 6.5) return { eyes: b.blink < 0 ? 'sleep' : 'wide', mouth: this.stranded && this.dry < 4 ? 2 : 0 };
      if (this.cheer && b.mood !== 'sad') return { eyes: 'happy', mouth: 3 };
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
      const act = Acts[b.mood];
      const M = MOODS[b.mood], sp = SPECIES[b.key], [sx, sy] = SPOTS[b.key], p = this.pose(b), name = this.healed && (b.key === 'frog' || b.key === 'bear') ? 'wave' : (act && act.inst && !this.crash && act.inst(b, this.S)) || M.inst[b.key], I = INST[name];       // umbrella and tissues away
      const [main, front] = M.shirt[b.key], hh = sp.head.length;
      const a = { strum: b.strum, hitL: b.hitL, hitR: b.hitR, kick: this.kick, fret: b.fret, beat: this.beat, t: this.t, on: this.crash > HIT ? 0 : this.after >= 0 ? (act ? (act.live && act.live(b, this.S) ? 1 : 0) : this.mood === 'sad' && this.healed ? 1 : 0) : this.on, i: b.i, energy: this.end ? 0.9 : Math.max(this.energy, b.stand * 0.9), sway: p.sway, drop: this.drop > 0,
        bow: R(4 * Math.sin(this.beat * PI) * this.on), col: name === 'acoustic' ? '#e0a05a' : M.col, glow: M.glow };
      const x0 = sx - OX + p.x, y0 = sy - OY + p.y;
      const L = mk2(); L.clearRect(0, 0, BW, BH);
      part(L, (c) => { c.translate(0, p.body); rows(c, BODY, { a: main, e: front, d: shade(main) }, -7, -10, true);
        px(c, shade(main), -6, -2, 12, 9 + R(8 * b.stand)); px(c, '#17121f', 0, 3, 1, 4 + R(8 * b.stand)); });   // lap and legs: nobody floats when they bounce or stand
      if (M.neck && M.neck[b.key]) { const [n, k1, k2] = M.neck[b.key]; part(L, (c) => { c.translate(0, p.body); NECK[n](c, k1, k2); }); }
      // head: composed upright, then sheared row by row so the pixels stay crisp when it tilts
      headBuf.clearRect(0, 0, BW, BH);
      const top = -9 - hh, ft = top + sp.top, ey = top + sp.eye + 1, hats = M.hat[b.key] || [];
      const down = b.mood === 'sad' && !this.healed;
      if (down && b.key === 'bunny') part(headBuf, (c) => sadEars(c, top));
      part(headBuf, (c) => { rows(c, (down && sp.sadHead) || sp.head, sp.pal, -11, top, true); face(c, sp, b.key, this.expression(b), top);
        const ht = b.key === 'frog' ? top : ft;
        if (this.stranded && this.dry < 7.5) { const q = R(this.dry * 5) % 6; px(c, '#5db8ff', 10, top + 4 + q, 2, 3); px(c, '#e3f4ff', 10, top + 4 + q); }     // a drop of sweat
        if (act && act.head) act.head(c, b, this.S, { top, ey: top + sp.eye, ex: sp.ex || 5, key: b.key, fur: sp.fur });
        const burnt = b.mood === 'rock' && this.after > 0.6;
        if (burnt) { Show.charred(c, ft + (b.key === 'frog' ? 3 : 0), this.t); px(c, '#4a4358', -9, ey + 2, 4, 2); px(c, '#4a4358', 5, ey - 2, 3, 2); px(c, '#4a4358', 3, ey + 6, 3); }
        for (const [n, k1, k2, dy = 0] of [...hats, ...((act && act.hats && act.hats(b, this.S)) || [])]) if (!burnt && !(act && act.nohats && act.nohats(b, this.S, n)) && !(this.crash > HIT && (n === 'shades' || n === 'visor' || n === 'round'))) HAT[n](c, n === 'wig' || n === 'khan' || n === 'bandana' ? ft + (b.key === 'frog' ? 3 : 0) : ht, ey + dy, k1, k2); });
      const pivot = OY - 9;
      for (let y = 0; y < pivot + 3; y++) L.drawImage(headBuf.canvas, 0, y, BW, 1, p.hx + R(p.tilt * (pivot - y) / 20), y + p.hy + p.body, BW, 1);
      if (M.mane && M.mane[b.key] && !(this.after > 0.6)) {      // hair hangs outside the head, so it can fly
        const [m1, m2] = M.mane[b.key], w = b.i % 2 === 0, B = this.beat / (this.bpm > 148 ? 2 : 1), wild = b.stand * clamp(this.heat * 1.2), frog = b.key === 'frog';
        const ang = w ? 2 * PI * B - 0.7 : PI / 2 + (Math.floor(B) % 2 ? 1 : -1) * (0.55 + 1.2 * (0.5 - 0.5 * Math.cos(2 * PI * B - 0.7)));       // windmill or nod
        part(L, (c) => Show.mane(c, p.hx + R(p.tilt * (pivot - OY - ft) / 20), ft + p.hy + p.body + (frog ? 4 : 0), { a: m1, b: m2, wild, ang, dir: w ? 1 : (Math.sin(2 * PI * B) > 0 ? 1 : -1), bare: frog }));
      }
      part(L, (c) => { c.translate(0, p.body); I.draw(c, a); });
      const h = I.hands(a);
      part(L, (c) => { c.translate(0, p.body); limb(c, -7, -8, h[0], h[1], main, sp.fur); limb(c, 7, -8, h[2], h[3], main, sp.fur);
        if (b.mood === 'rock' && name === 'wave' && b.stand > 0.5) for (const x of [h[0], h[2]]) { px(c, sp.fur, x - 2, (x < 0 ? h[1] : h[3]) - 5, 1, 4); px(c, sp.fur, x + 1, (x < 0 ? h[1] : h[3]) - 5, 1, 4); } });      // horns
      g.drawImage(L.canvas, x0, y0);
      if (this.crash > HIT + 0.25 && !this.dozing) for (let i = 0; i < 3; i++) {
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
        case 'cash': { const w = Math.abs(Math.cos(p.a * 6 + p.r)) * 7 + 2; px(g, INK, x - 1, y - 1, R(w) + 2, 6); px(g, '#5cb870', x, y, R(w), 4); px(g, '#d8f5c8', x + R(w / 2) - 1, y + 1, 2, 2); break; }
        case 'gift': { const k = ['#e5383b', '#2d9d62', '#4aa8ff', '#ff8fc0'][Math.floor(p.c * 4)]; px(g, INK, x - 1, y - 2, 9, 10); px(g, k, x, y, 7, 7); px(g, '#ffd23f', x + 3, y - 1, 1, 8); px(g, '#ffd23f', x, y + 3, 7, 1); break; }
        case 'rose': { const q = p.a * 7 + p.r; line(g, '#3f9d5a', x, y, x - Math.cos(q) * 6, y - Math.sin(q) * 6); disc(g, INK, x, y, 3); disc(g, '#e5383b', x, y, 2); px(g, '#ff8f97', x - 1, y - 1); break; }
        case 'tear': px(g, '#5db8ff', x, y, 2, 2); px(g, '#e3f4ff', x, y); break;
        case 'broken': rows(g, ['kk..kk', 'kkk.kk', 'kk.kkk', '.kk.k.', '..k...'], { k: '#8a9ac8' }, x, y); break;
        case 'steam': px(g, '#ffffff', x + Math.sin(p.a * 4) * 2, y, 2, 2); break;
        case 'zz': { const s = 3 + (p.a * 1.2 | 0); px(g, '#ffffff', x, y, s); line(g, '#ffffff', x + s - 1, y, x, y + s - 1); px(g, '#ffffff', x, y + s - 1, s); break; }
      }
      g.globalAlpha = 1;
    }

    frame(dt) {
      this.step(Math.min(dt, 0.1));
      const g = this.g, m = this.mood, v = this.car || Garage.of(m), own = !!v.shape, c = this.layer || (this.layer = mk(W, H)), t = this.paint || (this.paint = mk(W, H)), k = this.edge || (this.edge = mk(W, H));
      const s = { t: this.t, beat: this.beat, kick: this.kick, eq: this.eq, on: this.on, energy: this.energy, cry: this.cry, bloom: this.mood === 'sad' ? clamp(this.after / 2.4) : 0, dist: this.dist, heat: this.heat };
      const outlined = (fn, to = c) => {                             // whole-car version of part()
        t.setTransform(1, 0, 0, 1, 0, 0); t.clearRect(0, 0, W, H); t.translate(EXT, TOP); fn(t);
        k.globalCompositeOperation = 'copy'; k.drawImage(t.canvas, 0, 0); k.globalCompositeOperation = 'source-in'; k.fillStyle = INK; k.fillRect(0, 0, W, H);
        for (const [x, y] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) to.drawImage(k.canvas, x - EXT, y - TOP);
        to.drawImage(t.canvas, -EXT, -TOP);
      };
      g.imageSmoothingEnabled = c.imageSmoothingEnabled = false;
      for (const q of [g, c]) { q.setTransform(1, 0, 0, 1, 0, 0); q.globalAlpha = 1; q.clearRect(0, 0, W, H); q.translate(EXT, TOP); }
      if (s.bloom) Show.rainbow(g, clamp((this.after - 0.9) / 2));
      if (m === 'sad') Car.cloud(g, s);
      const act = Acts[m], S = this.S; if (act && act.behind) act.behind(g, S);
      if (!own || v.shape.road !== false) Car.road(g, this.dist);
      if (own && v.shape.under) Garage.draw(g, v, v.shape.under, s);
      outlined((q) => { Car.back(q, v, s); if (this.crash > HIT && !own) Car.bay(q, this.crash - HIT); }); outlined((q) => Car.boot(q, v, s));
      const far = this.buddies.filter((b) => SPOTS[b.key][1] < SILL), near = this.buddies.filter((b) => !far.includes(b));
      for (const b of far) this.buddy(c, b);
      outlined((q) => Car.bench(q, v));
      for (const b of near) this.buddy(c, b);
      outlined((q) => Car.front(q, v, s)); if (this.plaster) outlined((q) => Car.plaster(q)); outlined((q) => Car.glass(q, v, s)); if (this.crash > HIT && !own) outlined((q) => Car.lid(q, v, this.crash - HIT));
      // suspension: the body rides up and down on the beat; low-riders rock nose to tail
      const E = this.energy * this.on, fr = this.beat % 1, low = m === 'hiphop' ? 3.2 : m === 'rock' || m === 'edm' ? 1.6 : 0.8;
      const ride = act && act.body && !this.crash ? act.body(S) : { dx: 0, rise: 0, tilt: 0 };
      const rise = R(ride.rise - 1.6 * E * Math.abs(Math.sin(PI * fr)) + 1.2 * this.kick * E + (this.speed > 2 && (this.dist / 23 | 0) % 5 === 0 ? 1 : 0));
      const tilt = ride.tilt + low * E * Math.sin(PI * this.beat) * Math.exp(-fr * 1.2);
      const q = this.crash - HIT, bump = this.crash ? (q < 0 ? R(2 * this.crash / HIT) : R(-1.5 + 3.5 * Math.exp(-7 * q) * Math.cos(q * 16))) : 0;
      const squash = q > 0 && q < 0.5 && this.crash ? Math.max(0, 0.14 * Math.exp(-5 * q) * Math.cos(q * 18)) : 0;       // rubber car
      if (this.crash) Car.pole(g, this.crash, !this.rescue);
      g.translate(bump, 0); Car.lights(g, v, s); g.translate(-bump, 0);
      const jerk = this.dry && this.dry < 2.4 ? R(Math.sin(this.t * 34) * Math.max(0, Math.sin(this.t * 7)) * 1.6) : 0;      // coughing engine
      if (m === 'rock' && this.heat > 0.15) {                // flame throwers behind the car, taking turns with the drums
        const odd = Math.floor(this.beat) % 2, h = (on) => this.heat * (7 + 3 * Math.sin(this.t * 13)) + (on ? 46 : 14) * this.fire;
        for (const x of [-4, 158]) Show.flame(g, x, 68, h(!odd) + 8, this.t); for (const x of [20, 62, 90]) Show.flame(g, x, 40, h(odd) * 0.9, this.t); Show.flame(g, 134, 44, h(!odd) * 0.7, this.t);
      }
      for (let x = 0, w; x < W; x += w) {                    // sheared in vertical strips, so pixels stay whole
        const o = R(tilt * (x - W / 2) / 60); w = 1; while (x + w < W && R(tilt * (x + w - W / 2) / 60) === o) w++;
        if (!squash) g.drawImage(c.canvas, x, 0, w, H, x + jerk + R(ride.dx) + bump - EXT, rise + o - 1 - TOP, w, H);
      }
      if (squash) { const w = R(W * (1 - squash)), h = R(H * (1 + squash * 0.7)); g.drawImage(c.canvas, 0, 0, W, H, bump - EXT + W - w, 72 - R((72 + TOP) * h / H), w, h); }
      g.translate(bump, 0); Car.wheels(g, v, this.dist / 6, squash ? (x) => R((x + EXT) * (1 - squash) + W * squash) - EXT : undefined); g.translate(-bump, 0);
      if (m === 'sad') Car.rain(g, s);
      if (this.rescue) {
        const r = { ...this.rescue, mood: this.mood, beat: this.beat, energy: this.energy, time: this.t, eq: this.eq }, x = R(Rescue.place(r));
        g.globalAlpha = 0.3; px(g, '#000000', x - 1, 82, 48, 2); g.globalAlpha = 1;
        outlined((q) => Rescue.chick(q, r, x), g); outlined((q) => Rescue.truck(q, r, x), g);
      }
      if (act && act.front && !this.crash) act.front(g, S);
      for (const p of this.fx) this.particle(p);
      if (this.tow) Car.rope(g);
      else if (this.stranded) Car.noPetrol(g, this.dry - 2.4, this.rescue ? clamp((this.rescue.t - 1.9) / 1.1) : 0);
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
