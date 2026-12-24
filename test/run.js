// node test/run.js  - analyzer against synthesised music, genre rules against real-world titles
const { Analyzer } = require('../src/analyzer.js');
const G = require('../src/genre.js');
const SR = 48000, N = 2048;
let seed = +process.env.SEED || 1;            // repeatable noise; try others with SEED=n
Math.random = () => ((seed = (seed * 48271) % 2147483647) - 1) / 2147483646;
let bad = 0; const ok = (c, m) => { console.log((c ? 'ok   ' : 'FAIL ') + m); if (!c) bad++; };
function fftMag(x) {
  const re = new Float64Array(N), im = new Float64Array(N);
  for (let i = 0, j = 0; i < N; i++) { re[j] = x[i] * (0.42 - 0.5 * Math.cos(2 * Math.PI * i / N) + 0.08 * Math.cos(4 * Math.PI * i / N)); let b = N >> 1; for (; j & b; b >>= 1) j ^= b; j |= b; }
  for (let s = 2; s <= N; s <<= 1) for (let i = 0; i < N; i += s) for (let k = 0; k < s / 2; k++) {
    const a = -2 * Math.PI * k / s, c = Math.cos(a), d = Math.sin(a), u = i + k, v = u + s / 2;
    const r = re[v] * c - im[v] * d, q = re[v] * d + im[v] * c; re[v] = re[u] - r; im[v] = im[u] - q; re[u] += r; im[u] += q;
  }
  return Float32Array.from({ length: N / 2 }, (_, i) => Math.hypot(re[i], im[i]) / N);
}
function song(bpm, sec, swing) {
  const x = new Float32Array(SR * sec), b = 60 / bpm;
  const add = (t, len, f) => { const o = Math.round(t * SR); for (let i = 0; i < len * SR && o + i < x.length; i++) x[o + i] += f(i / SR); };
  for (let k = 0; k * b < sec; k++) {
    if (!swing || k % 4 === 0 || k % 4 === 2) add(k * b, 0.18, (t) => 0.7 * Math.exp(-t * 22) * Math.sin(2 * Math.PI * (50 * t + 5 * (1 - Math.exp(-t * 40)))));
    if (k % 2) add(k * b, 0.15, (t) => 0.35 * Math.exp(-t * 28) * (Math.random() * 2 - 1));
    for (const o of [0, 0.5]) add((k + o) * b, 0.04, (t) => 0.12 * Math.exp(-t * 90) * (Math.random() * 2 - 1));
    add(k * b, b, (t) => 0.06 * Math.sin(2 * Math.PI * [220, 262, 330, 294][(k >> 2) % 4] * t));
  }
  return x;
}
for (const [bpm, sw] of [[72, 1], [90, 1], [100, 0], [120, 0], [128, 0], [140, 1], [150, 0]]) {
  const x = song(bpm, 16, sw), an = new Analyzer(SR, N), side = new Float32Array(N / 2);
  let t = N / SR, f, errs = [], kicks = 0, lo = 1e9, hi = 0;
  while (t < 16) {
    f = an.process(t, fftMag(x.subarray(Math.round(t * SR) - N, Math.round(t * SR))), side);
    if (t > 9) {
      if (f.kick) kicks++;
      const nod = (t - f.phase * 60 / f.bpm) * bpm / 60;          // when the band last nodded, in real beats
      errs.push(Math.abs(nod - Math.round(nod)) * 60 / bpm * 1000); lo = Math.min(lo, f.bpm); hi = Math.max(hi, f.bpm);
    }
    t += 0.012 + Math.random() * 0.01;
  }
  errs.sort((a, b) => a - b); const med = errs[errs.length >> 1], r = f.bpm / bpm;
  // half time is a valid way to feel a fast song as long as every nod lands on a beat; double time is not
  const tempo = Math.abs(r - 1) < 0.02 || (bpm >= 145 && Math.abs(r - 0.5) < 0.01);
  ok(tempo && med < 70 && hi / lo < 1.05, `bpm ${bpm} -> ${f.bpm.toFixed(1)}, nods ${med.toFixed(0)} ms off the beat, range ${lo.toFixed(0)}-${hi.toFixed(0)}, conf ${f.conf.toFixed(2)}, kicks ${kicks}`);
}
{ const an = new Analyzer(SR, N), z = new Float32Array(N / 2); let f; for (let i = 0; i < 300; i++) f = an.process(i / 60, z, z); ok(!f.loud && !f.kick && f.silent > 4 && f.vocal === 0, 'silence stays silent'); }
for (const [t, a, g] of [['Sầu Tím Thiệp Hồng', 'Quang Lê', 'viet'], ['LK Bolero Hay Nhất', '', 'viet'], ['lofi hip hop radio - beats to relax/study to', 'Lofi Girl', 'chill'],
  ['Jingle Bell Rock', 'Bobby Helms', 'xmas'], ['Nonstop Vinahouse 2026', 'DJ', 'edm'], ['Enter Sandman', 'Metallica', null], ['Rap Việt Tập 1', '', 'hiphop'], ['Nocturne Op.9 No.2', 'Chopin', 'classical'], ['Attention', 'Charlie Puth', null], ['Wrapped Around', 'X', null], ['Bạch Nguyệt Quang', 'Y', null], ['Lạc Trôi (Triple D Remix)', 'Sơn Tùng M-TP', 'edm']])
  ok(G.fromText(t, a) === g, `"${t}" -> ${G.fromText(t, a)}`);
for (const [t, w] of [['Buồn Của Anh', true], ['Someone Like You', false], ['Ambassador', false], ['Người Yêu Cũ', true]]) ok(G.isSad(t) === w, `sad "${t}" -> ${G.isSad(t)}`);
{ const L = require('../src/lyrics.js');
  const sad = L.score('Em khóc một mình\nNước mắt rơi trong đêm\nChia tay rồi anh ơi\nCô đơn nơi này\nGiờ ta xa nhau'), fun = L.score('Dance all night\nParty people jump\nNhảy lên nào\nVui quá đi\nShake your body');
  ok(L.sadLimit(sad) === 0.8 && L.sadLimit(fun) === 0 && L.sadLimit(null) === 0 && L.sadLimit(null, true) > 0.5, `lyrics: sad ${sad.sad} / ${sad.happy}, fun ${fun.sad} / ${fun.happy}`); }
{ const L = require('../src/lyrics.js'), T = (s) => `[${String(s / 60 | 0).padStart(2, '0')}:${String(s % 60).padStart(2, '0')}.00]`;
  const song = [[14, 'verse one'], [20, 'verse two'], [27, 'verse three'], [34, 'verse four'], [42, 'verse five'], [56, 'hook a'], [63, 'hook b'], [70, 'hook c'], [80, 'verse six'], [90, 'verse seven'], [111, 'hook a'], [118, 'hook b'], [125, 'hook c'], [140, 'bridge'], [150, 'bridge two'], [156, 'hook a'], [163, 'hook b']].map(([t, w]) => T(t) + ' ' + w).join('\n');
  const c = L.choruses(song); ok(c.length === 3 && c[0][0] === 56 && c[1][0] === 111 && c[2][0] === 156, 'choruses at ' + JSON.stringify(c));
  ok(L.chorusFor({ maps: [{ duration: 178, chorus: c }] }, 175.5) === c && L.chorusFor({ maps: [{ duration: 178, chorus: c }] }, 240) === null, 'chorus map only for the same version'); }
{ // sung lines with breaths between them must not look like a climax; a chorus 5 dB louder must
  const an = new Analyzer(SR, N), side = new Float32Array(N / 2); let verse = 0, chorus = 0, intro = 0;
  for (let t = 0; t < 100; t += 1 / 60) { const quiet = t < 12, on = t % 5 < 3.6 ? 1 : 0.12, g = (quiet ? 0.3 : t > 70 && t < 95 ? 1.78 : 1) * on * 0.01, s = Float32Array.from({ length: N / 2 }, (_, i) => (i > 10 && i < 120 ? g * (0.8 + 0.4 * Math.random()) : 0));
    const f = an.process(t, s, side); if (t < 40) intro = Math.max(intro, f.lift); else if (t < 70) verse = Math.max(verse, f.lift); else if (t > 74 && t < 90) chorus = Math.max(chorus, f.lift); }
  ok(intro < 2.3 && verse < 2.3 && chorus > 2.6, `lift: start ${intro.toFixed(1)}, verses ${verse.toFixed(1)}, chorus ${chorus.toFixed(1)} dB`); }
ok(G.isKnownSad('ROSA WALTON x HALLIE COGGINS - I REALLY WANT TO STAY AT YOUR HOUSE (LYRIC) AMV') && !G.isKnownSad('Stay'), 'known sad songs');
ok(G.fromText('I Really Want to Stay at Your House', '') === null && G.fromText('Deep House Mix 2026', '') === 'edm', '"house" alone is not house music');
ok(G.cleanTitle('A x B - Some Song (LYRIC) AMV FOO BAR', 2) === 'A x B - Some Song' && G.cleanTitle('[Vietsub + Lyrics] Some Song') === 'Some Song', 'cleanTitle drops uploader notes');
ok(G.isBroad('rock', 'Alternative') && !G.isBroad('rock', 'Metal') && !G.isBroad('jazz', 'Jazz'), 'broad genres');
ok(G.cleanTitle('SƠN TÙNG M-TP | LẠC TRÔI | OFFICIAL MUSIC VIDEO') === 'SƠN TÙNG M-TP', 'cleanTitle keeps first part');
(async () => {
  if (process.argv[2] === '--net') for (const [t, a] of [['Metallica - Enter Sandman (Official Music Video)', 'Metallica'], ['Bài Này Chill Phết ft. MIN (M/V)', 'Đen Vâu Official'], ['SƠN TÙNG M-TP | LẠC TRÔI | OFFICIAL MUSIC VIDEO', 'Sơn Tùng M-TP Official'], ['Levels', 'Avicii'], ['zxqv blorp', 'nobody']]) console.log(t, '->', await G.lookup(t, a));
  process.exit(bad ? 1 : 0);
})();
