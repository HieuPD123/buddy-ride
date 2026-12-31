// The garage. A vehicle is a small data file, garage/<id>.json: never code, so one from anybody is safe to load.
// check() says in plain words what is wrong with a file; draw() turns its list of shapes into pixels. Format: garage/README.md
(function (root) {
  const BOOTS = ['gifts', 'amp', 'lightbox', 'boombox', 'plant', 'flowers', 'suitcase', 'cello', 'surfboard', 'lantern', 'tree', 'rose'];
  const SIDES = ['hearts', 'flames', 'equalizer', 'stars', 'cloud', 'love', 'note', 'gilding', 'blossoms', 'lotus', 'garland', 'brokenheart'];
  const PAINT = ['body', 'lower', 'trim', 'rim', 'seat'], LAYERS = ['under', 'back', 'front', 'glass'], MOST = 400;
  const STYLES = ['pop', 'rock', 'edm', 'hiphop', 'chill', 'sad', 'ballad', 'jazz', 'classical', 'tropical', 'viet', 'xmas'];
  const KEYS = ['name', 'by', 'for', 'paint', 'boot', 'side', 'glow', 'shape'], SHAPE = [...LAYERS, 'wheels', 'bench', 'road'];
  const MOVES = { sway: 12, bob: 12, kick: 8, scroll: 200, alpha: 1, blink: 1, when: 0 };
  const hex = (v) => typeof v === 'string' && /^#[0-9a-f]{6}$/i.test(v), num = (v, a = -60, b = 240) => typeof v === 'number' && v >= a && v <= b;
  const plain = (v) => !!v && typeof v === 'object' && !Array.isArray(v);

  function check(v, id = 'xe') {
    const bad = [], say = (m) => { if (bad.length < 12) bad.push(m); };
    if (!/^[a-z0-9-]{1,40}$/.test(id)) say(`tên file "${id}": chỉ dùng chữ thường không dấu, số và gạch ngang`);
    if (!plain(v)) return [...bad, 'file phải là một đối tượng { ... }'];
    for (const k in v) if (!KEYS.includes(k)) say(`không có mục "${k}" (có: ${KEYS.join(', ')})`);
    if (typeof v.name !== 'string' || !v.name.trim() || v.name.length > 40) say('"name": cần một tên dài 1-40 ký tự');
    if (v.by !== undefined && (typeof v.by !== 'string' || v.by.length > 40)) say('"by": tên người làm, tối đa 40 ký tự');
    if (v.for !== undefined && !(Array.isArray(v.for) && v.for.every((m) => STYLES.includes(m)))) say(`"for": danh sách thể loại, chọn trong ${STYLES.join(', ')}`);
    if (!plain(v.paint)) say(`"paint": cần đủ ${PAINT.join(', ')}`);
    else { for (const k of PAINT) if (!hex(v.paint[k])) say(`"paint.${k}": cần màu dạng "#rrggbb"`); for (const k in v.paint) if (!PAINT.includes(k)) say(`"paint" không có "${k}"`); }
    if (v.glow !== undefined && !(Array.isArray(v.glow) && v.glow.length > 0 && v.glow.length < 9 && v.glow.every(hex))) say('"glow": 1-8 màu "#rrggbb"');
    let count = 0;
    const colour = (c) => hex(c) || c === 'ink' || PAINT.includes(c);
    const list = (a, where) => {
      if (!Array.isArray(a)) return say(`"${where}": cần một danh sách hình`);
      a.forEach((q, i) => {
        const at = `${where}[${i}]`; if (++count > MOST) { if (count === MOST + 1) say(`nhiều hơn ${MOST} hình`); return; }
        if (!Array.isArray(q)) return say(`${at}: mỗi hình là một danh sách [...]`);
        const move = plain(q[q.length - 1]) && !(q[0] === 'art' && q.length === 5) ? q[q.length - 1] : null, n = q.slice(1, move ? -1 : undefined);
        if (move) for (const k in move) {
          if (!(k in MOVES)) say(`${at}: không có chuyển động "${k}" (có: ${Object.keys(MOVES).join(', ')})`);
          else if (k === 'when' ? !['chorus', 'calm'].includes(move[k]) : !num(move[k], -MOVES[k], MOVES[k])) say(`${at}: "${k}" ${k === 'when' ? 'là "chorus" hoặc "calm"' : `trong khoảng ±${MOVES[k]}`}`);
        }
        if (q[0] === 'rect') { if (!(colour(n[0]) && n.length === 5 && n.slice(1).every((x) => num(x)))) say(`${at}: ["rect", màu, x, y, rộng, cao]`); }
        else if (q[0] === 'line') { if (!(colour(n[0]) && (n.length === 5 || n.length === 6 && num(n[5], 1, 20)) && n.slice(1, 5).every((x) => num(x)))) say(`${at}: ["line", màu, x1, y1, x2, y2, dày]`); }
        else if (q[0] === 'disc') { if (!(colour(n[0]) && num(n[1]) && num(n[2]) && num(n[3], 0, 90) && (n.length === 4 || n.length === 5 && num(n[4], 0, 90)))) say(`${at}: ["disc", màu, x, y, bán kính ngang, bán kính dọc]`); }
        else if (q[0] === 'art') {
          if (!(n.length === 4 && num(n[0]) && num(n[1]) && Array.isArray(n[2]) && n[2].length <= 100 && n[2].every((r) => typeof r === 'string' && r.length <= 180) && plain(n[3]) && Object.entries(n[3]).every(([k, c]) => k.length === 1 && colour(c)))) say(`${at}: ["art", x, y, ["..aa..", ...], { "a": màu }]`);
          else { const lost = new Set(n[2].join('').replace(/[. ]/g, '')); for (const k in n[3]) lost.delete(k); if (lost.size) say(`${at}: chưa có màu cho "${[...lost].join('')}"`); }
        } else say(`${at}: hình phải là rect, line, disc hoặc art`);
      });
    };
    const named = (k, names) => { if (typeof v[k] === 'string') { if (!names.includes(v[k])) say(`"${k}": không có "${v[k]}" (có: ${names.join(', ')})`); } else if (v[k] !== undefined) list(v[k], k); };
    named('boot', BOOTS); named('side', SIDES);
    if (v.shape !== undefined) {
      if (!plain(v.shape)) say('"shape": cần một đối tượng { ... }');
      else {
        for (const k in v.shape) if (!SHAPE.includes(k)) say(`"shape" không có "${k}" (có: ${SHAPE.join(', ')})`);
        for (const k of LAYERS) if (v.shape[k] !== undefined) list(v.shape[k], 'shape.' + k);
        if (!(Array.isArray(v.shape.front) && v.shape.front.length)) say('"shape.front": thân phía trước là bắt buộc');
        if (v.shape.wheels !== undefined && !(Array.isArray(v.shape.wheels) && v.shape.wheels.length < 9 && v.shape.wheels.every((x) => num(x, -10, 167)))) say('"shape.wheels": tối đa 8 vị trí x');
        for (const k of ['bench', 'road']) if (v.shape[k] !== undefined && typeof v.shape[k] !== 'boolean') say(`"shape.${k}": true hoặc false`);
      }
    }
    return bad;
  }

  // s: { beat, kick, dist, heat } from the band
  function draw(c, v, list, s) {
    const { px, line, disc, rows, INK } = root.Sprites, R = Math.round, col = (k) => (k === 'ink' ? INK : v.paint[k] || k);
    for (const q of list) {
      const last = q[q.length - 1], m = plain(last) && !(q[0] === 'art' && q.length === 5) ? last : {}, heat = s.heat || 0;
      if (m.when === 'chorus' && heat < 0.4 || m.when === 'calm' && heat >= 0.4 || m.blink && Math.floor(s.beat) % 2 !== (m.blink > 0 ? 0 : 1)) continue;
      let dx = m.sway ? R(m.sway * Math.sin(s.beat * Math.PI / 2)) : 0; const dy = m.bob ? R(m.bob * Math.sin(s.beat * Math.PI)) : 0, g = m.kick ? R(m.kick * s.kick) : 0;
      if (m.scroll) { const x = q[0] === 'art' ? q[1] : q[2], w = 210; dx += ((x + 26 - s.dist * m.scroll / 50) % w + w) % w - 26 - x; }       // comes in again at the other end
      const old = c.globalAlpha; if (m.alpha !== undefined) c.globalAlpha = old * Math.abs(m.alpha);
      if (q[0] === 'rect') px(c, col(q[1]), q[2] + dx, q[3] + dy - g, q[4], q[5] + g);
      else if (q[0] === 'line') line(c, col(q[1]), q[2] + dx, q[3] + dy, q[4] + dx, q[5] + dy, typeof q[6] === 'number' ? q[6] : 1);
      else if (q[0] === 'disc') disc(c, col(q[1]), q[2] + dx, q[3] + dy, q[4] + g, (typeof q[5] === 'number' ? q[5] : q[4]) + g);
      else { const pal = {}; for (const k in q[4]) pal[k] = col(q[4][k]); rows(c, q[3], pal, q[1] + dx, q[2] + dy); }
      c.globalAlpha = old;
    }
  }

  const PLAIN = { name: 'Xe mui trần', paint: { body: '#ff6fa3', lower: '#e04c86', trim: '#ffffff', rim: '#ffe14d', seat: '#fff0f6' } };
  const Garage = {
    STYLES, BOOTS, SIDES, check, draw, cars: {}, picks: {},       // cars: { id: vehicle }, picks: { style: id }
    of(mood) { return Garage.cars[Garage.picks[mood]] || Garage.cars[mood] || PLAIN; },      // every style has a car of its own, with the same id
  };
  root.Garage = Garage;
  if (typeof module !== 'undefined') module.exports = Garage;
})(typeof window !== 'undefined' ? window : globalThis);
