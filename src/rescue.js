// The little rescue truck: a yellow chick in a hard hat mends the car (or brings petrol), parties along, then leaves.
(function (root) {
  const { INK, px, line, disc } = root.Sprites, R = Math.round;
  const FIX = 3, LEN = 10;                                   // seconds: when the car runs again, when the truck is gone
  const ease = (u) => 1 - (1 - Math.min(1, Math.max(0, u))) ** 3;
  // left end of the truck at time t; it works at the nose after a bump and at the tail when bringing petrol
  function place(s) {
    const work = s.kind === 'petrol' ? 2 : 90, side = 46 + 5 * Math.sin(s.beat * 0.785);
    if (s.t < 1.9) return -62 + (work + 62) * ease(s.t / 1.9);
    if (s.t < 3.5) return work;
    if (s.t < 9) { const u = Math.min(1, (s.t - 3.5) / 1.4); return work + (side - work) * u * u * (3 - 2 * u); }
    return side + 170 * ((s.t - 9)) ** 2;
  }
  const Y = 81;
  function truck(c, s, x) {
    const y = Y + (s.t > FIX ? -R(1.5 * s.energy * Math.abs(Math.sin(Math.PI * s.beat))) : 0), flash = Math.floor(s.t < FIX ? s.t * 7 : s.beat * 2) % 2;
    line(c, '#8a8fa8', x + 9, y - 13, x + 2, y - 24, 2); const sw = R(Math.sin(s.time * 5) * 2);          // crane and hook
    px(c, '#5a5470', x + 2 + (sw >> 1), y - 23, 1, 6); px(c, '#cfd6ea', x + 1 + sw, y - 17, 3, 2);
    px(c, '#ffb02e', x, y - 14, 45, 9); px(c, '#e08c1a', x, y - 8, 45, 3); px(c, '#ffffff', x, y - 11, 45, 2);
    px(c, '#ffb02e', x + 21, y - 21, 17, 8); px(c, '#bfe9ff', x + 32, y - 19, 5, 5); px(c, '#ffffff', x + 33, y - 19, 1, 3);
    px(c, '#fff6c8', x + 43, y - 13, 2, 3); px(c, '#cfd6ea', x + 41, y - 6, 6, 2); px(c, '#c1121f', x, y - 13, 1, 3);
    for (const [a, b] of [[0, 0], [3, 0]]) px(c, '#ff5d8f', x + 11 + a, y - 14 + b, 2, 2); px(c, '#ff5d8f', x + 11, y - 13, 5, 2); px(c, '#ff5d8f', x + 12, y - 11, 3); px(c, '#ff5d8f', x + 13, y - 10);
    px(c, flash ? '#ff3b4e' : '#8a1c28', x + 40, y - 17, 3, 3); px(c, flash ? '#1f4fb0' : '#4aa8ff', x + 17, y - 17, 3, 3);
    for (const w of [9, 35]) { disc(c, INK, x + w, y - 3, 4); disc(c, '#cfd6ea', x + w, y - 3, 2); const a = s.dist / 4; px(c, INK, x + w + R(Math.cos(a)), y - 3 + R(Math.sin(a))); }
  }
  function chick(c, s, x) {
    const party = s.t > 3.5 && s.t < 9, sad = s.mood === 'sad', beat = s.beat % 1;
    const hop = party ? R((sad ? 1 : 1 + 3 * s.energy) * Math.abs(Math.sin(Math.PI * beat))) : 0, sway = party ? R((sad ? 1 : 2) * Math.sin(Math.PI * s.beat)) : 0;
    const bx = x + 27 + sway, by = Y - 20 - hop;             // bx, by: middle of the chick's bottom edge
    const wing = (x0, x1, y1) => { line(c, '#f2b41f', bx + x0, by - 4, bx + x1, by + y1, 2); px(c, '#ffd23f', bx + x1 - 1, by + y1 - 1, 3, 3); };
    px(c, '#ffd23f', bx - 5, by - 9, 10, 9); px(c, '#ffd23f', bx - 6, by - 7, 12, 6); px(c, '#ffe98a', bx - 3, by - 3, 6, 3);
    const blink = s.time % 2.6 < 0.12;
    if (['edm', 'hiphop', 'rock'].includes(s.mood) && s.t > FIX) { px(c, '#17121f', bx - 4, by - 8, 9, 3); px(c, '#8f9bd6', bx - 3, by - 8); px(c, '#8f9bd6', bx + 2, by - 8); }
    else for (const e of [-3, 3]) { if (blink || (party && !sad)) { px(c, INK, bx + e - 1, by - 6); px(c, INK, bx + e, by - 7); px(c, INK, bx + e + 1, by - 6); } else { px(c, INK, bx + e, by - 8, 1, 3); } }
    px(c, '#ff8c42', bx - 1, by - 6, 3, 2); if (party && beat < 0.5) px(c, '#d9572b', bx, by - 4);
    px(c, '#ff9db0', bx - 6, by - 5, 2); px(c, '#ff9db0', bx + 4, by - 5, 2);
    if (sad && s.t > FIX) for (const e of [-3, 3]) { const q = (s.time * 9 | 0) % 5; px(c, '#5db8ff', bx + e, by - 5 + q, 1, 2); }
    px(c, '#ffffff', bx - 5, by - 12, 10, 3); px(c, '#ffffff', bx - 3, by - 13, 6); px(c, '#ff5d5d', bx - 1, by - 13, 2, 4); px(c, '#e8ecf5', bx - 6, by - 10, 13);         // hard hat
    if (s.t < 1.9) { wing(-5, -7, -2); wing(5, 8, -4); }
    else if (s.t < 3.5 && s.kind === 'petrol') {              // pouring from a can into the tail
      wing(5, 7, -3); wing(-5, -11, -5);
      px(c, '#e5383b', bx - 19, by - 10, 9, 8); px(c, '#ffffff', bx - 17, by - 7, 5, 1); px(c, '#a81f28', bx - 17, by - 12, 5, 2); line(c, '#a81f28', bx - 20, by - 9, bx - 23, by - 6);
      for (let i = 0; i < 3; i++) px(c, '#ffd97a', bx - 24, by - 5 + ((s.time * 22 + i * 3) % 8 | 0), 1, 2);
    } else if (s.t < 3.5) {                                   // toy mallet: wind up, wind up, bonk
      const u = s.t < 2.8 ? -0.9 - 0.35 * Math.sin((s.t - 1.9) * 7) : s.t < FIX ? -0.9 + (s.t - 2.8) * 7 : 0.45 - Math.min(0.9, (s.t - FIX) * 2);
      const hx = bx + 6, hy = by - 6, tx = hx + Math.cos(u) * 15, ty = hy + Math.sin(u) * 15;
      wing(-5, -8, -7); wing(5, 7, -6); line(c, '#e8c48a', hx, hy, tx, ty, 2);
      const nx = -Math.sin(u), ny = Math.cos(u); line(c, '#ff5d8f', tx - nx * 3, ty - ny * 3, tx + nx * 3, ty + ny * 3, 5); px(c, '#ffc2d9', tx - 1, ty - 2, 2, 2);
    } else if (s.t < 9) {
      if (sad) { wing(-5, -8, -3); wing(5, 9, -7); px(c, '#ffffff', bx + 7, by - 11, 5, 4); px(c, '#d5e3f2', bx + 7, by - 8, 5); }
      else { const f = Math.floor(s.beat) % 2; wing(-5, -9, f ? -11 : -5); wing(5, 9, f ? -5 : -11); }
    } else { wing(-5, -7, -3); wing(5, 9, -9 - (s.time * 9 & 1) * 3); }                                        // bye bye
  }
  root.Rescue = { FIX, LEN, place, truck, chick };
})(window);
