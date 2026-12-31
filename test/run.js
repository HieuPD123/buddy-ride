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
  ok(L.chorusFor({ maps: [{ duration: 178, chorus: c }] }, 175.5).slack === 0 && L.chorusFor({ maps: [{ duration: 178, chorus: c }] }, 200).slack === 22 && L.chorusFor({ maps: [{ duration: 178, chorus: c }] }, 400) === null, 'chorus map: same version, longer video, different thing');
  // a longer video: the lyrics have to be moved to where the music really opens up
  const { Align } = require('../src/align.js'), lines = song.split('\n').map((l) => +l.slice(1, 3) * 60 + +l.slice(4, 6));
  for (const [slack, real] of [[40, 22], [30, 0], [12, 11], [60, 48], [-10, -8]]) {
    const al = new Align(), errs = [];
    for (let t = 0; t < 178 + slack; t++) {
      const u = t - real, inC = c.some(([a, b]) => u >= a && u < b), sing = lines.some((a) => u >= a && u < a + 4);
      al.hear(t, -28 + (inC ? 3 : 0) + (Math.random() - 0.5) * 5 - (u < 5 || u > 172 ? 6 : 0), (sing ? 0.6 : 0.35) + (Math.random() - 0.5) * 0.5);
      if (t % 5 === 0 && t > 80 + real) errs.push(Math.abs((al.solve({ chorus: c, lines }, slack), al.shift) - real));
    }
    ok(Math.max(...errs) <= 6 && errs[errs.length - 1] <= 2, `video ${slack} s longer, intro ${real} s -> found ${al.shift}, worst on the way ${Math.max(...errs)} s`);
  } }
{ // sung lines with breaths between them must not look like a climax; a chorus 5 dB louder must
  const an = new Analyzer(SR, N), side = new Float32Array(N / 2); let verse = 0, chorus = 0, intro = 0;
  for (let t = 0; t < 100; t += 1 / 60) { const quiet = t < 12, on = t % 5 < 3.6 ? 1 : 0.12, g = (quiet ? 0.3 : t > 70 && t < 95 ? 1.78 : 1) * on * 0.01, s = Float32Array.from({ length: N / 2 }, (_, i) => (i > 10 && i < 120 ? g * (0.8 + 0.4 * Math.random()) : 0));
    const f = an.process(t, s, side); if (t < 40) intro = Math.max(intro, f.lift); else if (t < 70) verse = Math.max(verse, f.lift); else if (t > 74 && t < 90) chorus = Math.max(chorus, f.lift); }
  ok(intro < 2.3 && verse < 2.3 && chorus > 2.6, `lift: start ${intro.toFixed(1)}, verses ${verse.toFixed(1)}, chorus ${chorus.toFixed(1)} dB`); }
ok(G.isKnownSad('ROSA WALTON x HALLIE COGGINS - I REALLY WANT TO STAY AT YOUR HOUSE (LYRIC) AMV') && !G.isKnownSad('Stay'), 'known sad songs');
ok(G.fromText('I Really Want to Stay at Your House', '') === null && G.fromText('Deep House Mix 2026', '') === 'edm', '"house" alone is not house music');
ok(G.cleanTitle('A x B - Some Song (LYRIC) AMV FOO BAR', 2) === 'A x B - Some Song' && G.cleanTitle('[Vietsub + Lyrics] Some Song') === 'Some Song', 'cleanTitle drops uploader notes');
{ // choruses heard from the sound alone: songs built from sections [seconds, loudness dB, bass, treble, drums, voice, chords]
  const { Chorus } = require('../src/chorus.js'), HZ = 23.4;
  const V = [16, -26, -32, -46, 0.05, 0.5, 0], C = [24, -22.5, -27, -39, 0.12, 0.65, 1], I = [10, -30, -38, -52, 0.02, 0.1, 0], P = [8, -25, -33, -43, 0.07, 0.6, 2];
  const dim = (s, o) => s.map((v, i) => v + (o[i] || 0));
  const songs = {
    'pop song            ': [I, V, V, P, C, V, P, C, [16, -28, -36, -48, 0.03, 0.5, 3], C, C],
    'gentle ballad       ': [I, dim(V, [0, -1, -3, -2, -0.03]), dim(V, [0, -0.5, -2, -1, -0.02]), dim(C, [0, -1, -3, -3, -0.04]), dim(V, [0, -0.5, -2, -1, -0.02]), dim(C, [0, -0.5, -2, -2, -0.03]), [12, -29, -40, -50, 0.02, 0.4, 3], C],
    'starts with chorus  ': [C, V, V, C, V, C],
    'the same throughout ': [V, V, V, V, V, V, V, V],
  };
  const chord = [[0, 4, 7], [5, 9, 0], [7, 11, 2], [9, 0, 4]], prog = [[0, 3, 1, 2], [1, 2, 0, 3], [3, 1, 3, 2], [2, 2, 1, 1]];
  for (const [name, parts] of Object.entries(songs)) {
    const ch = new Chorus(); let t = 0, hit = 0, miss = 0, wrong = 0, start = 0, knob = 0; const late = [];
    for (const [len, L, B, H, D, Vc, k] of parts) {
      const isC = k === 1; let got = null;
      for (let u = 0; u < len; u += 0.05, t += 0.05) {
        if (t > 40 && t < 41) knob = 5;                      // somebody turns the volume up
        const j = () => (Math.random() - 0.5) * 3, lin = (d) => 10 ** ((d + knob + j()) / 20), spec = new Float32Array(120).fill(0.01);
        for (const n of chord[prog[k][Math.floor(u / 2) % 4]]) for (const oct of [0, 1, 2]) { const i = Math.round(440 * 2 ** ((n - 9) / 12 + oct - 0.0) / HZ); if (i < 120) spec[i] += 0.5 + Math.random() * 0.4; }
        const on = ch.hear(t, { total: lin(L), bass: lin(B), high: lin(H), drums: Math.max(0, D + (Math.random() - 0.5) * 0.1), vocal: Math.min(1, Math.max(0, Vc + (Math.random() - 0.5) * 0.6)) }, spec, HZ);
        if (t > 20 && isC && on && got === null) got = u;
        if (t > 20) { if (isC && on) hit++; else if (isC) miss++; else if (on && u > 4 && k !== 2) {                      // the build-up before a chorus may already count
             wrong++; if (process.env.WHY && Math.round(t * 20) % 40 === 0) console.log('   why', name, t.toFixed(0), 'k' + k, JSON.stringify(ch.info)); } }
      }
      if (isC && start > 18) late.push(got === null ? 'missed' : got.toFixed(1)); start += len;
    }
    const good = hit / Math.max(1, hit + miss), bad = wrong * 0.05;
    ok((hit + miss === 0 || good > 0.72) && bad < 5, `live chorus, ${name} heard ${(good * 100).toFixed(0)}%, ${bad.toFixed(1)} s false, starts after ${late.join(' / ')} s`);
  } }
{ // the garage: every vehicle that ships is sound, and nonsense is refused in words
  const Garage = require('../src/garage.js'), fs = require('fs'), dir = __dirname + '/../garage/', read = (f) => JSON.parse(fs.readFileSync(dir + f, 'utf8')), files = fs.readdirSync(dir).filter((f) => f.endsWith('.json'));
  const wrong = files.filter((f) => Garage.check(read(f), f.slice(0, -5)).length); ok(!wrong.length && Garage.STYLES.every((m) => files.includes(m + '.json')), `garage: ${files.length} vehicles, wrong: ${wrong.join() || 'none'}`);
  const good = read('pop.json'), own = { ...good, shape: { front: [['rect', 'body', 0, 50, 140, 20, { bob: 1 }], ['art', 5, 5, ['a.', '.a'], { a: 'ink' }], ['disc', '#ffffff', 5, 5, 3, { scroll: 50 }], ['line', 'trim', 0, 0, 9, 9, 2]], wheels: [], road: false } };
  const no = { 'not an object': [], 'no paint': { name: 'x' }, 'colour name': { ...good, paint: { ...good.paint, body: 'red' } }, 'unknown part': { ...good, side: 'constructor' }, 'unknown key': { ...good, script: 'x' }, 'broken shape': { ...good, side: [['rect', 'body', 0, 0, 1e9, 4]] }, 'letter without colour': { ...good, side: [['art', 0, 0, ['ab'], { a: 'ink' }]] }, 'unknown move': { ...good, side: [['disc', 'body', 1, 1, 1, { fly: 1 }]] }, 'no front': { ...good, shape: { back: [] } }, 'too much': { ...good, side: Array(500).fill(['rect', 'body', 0, 0, 1, 1]) } };
  const passed = Object.keys(no).filter((k) => !Garage.check(no[k], 'x').length); ok(!Garage.check(own, 'own').length && !passed.length && Garage.check(good, '../x').length === 1, `garage: own shape accepted, let through by mistake: ${passed.join() || 'none'}`); }
ok(G.isBroad('rock', 'Alternative') && !G.isBroad('rock', 'Metal') && !G.isBroad('jazz', 'Jazz'), 'broad genres');
ok(G.cleanTitle('SƠN TÙNG M-TP | LẠC TRÔI | OFFICIAL MUSIC VIDEO') === 'SƠN TÙNG M-TP', 'cleanTitle keeps first part');
const shelf = { results: [['2 4', 199], ['3 1 0 7 (feat. X)', 235], ['id T41104 (feat. 267)', 200], ['Crush 2', 120], ['SSD', 420]].map(([trackName, s]) => ({ trackName, artistName: 'W/n', trackTimeMillis: s * 1000, primaryGenreName: 'Pop' })) }, fake = async () => ({ ok: true, json: async () => shelf });
(async () => {
  const T = 'W/n  -  a b c d x y z n m a s a d (song 24) | 3107', name = async (...a) => ((await G.byArtist(...a, fake)) || {}).title;
  ok(await name(T, 'W/n', 199) === '2 4' && await name(T, 'W/n', 0) === '2 4' && await name('zzz', 'W/n', 120) === 'Crush 2' && await name('zzz qqq', 'W/n', 333) === undefined, 'a riddle of a title is found among the artist\'s songs');
  if (process.argv[2] === '--net') for (const [t, a] of [['Metallica - Enter Sandman (Official Music Video)', 'Metallica'], ['Bài Này Chill Phết ft. MIN (M/V)', 'Đen Vâu Official'], ['SƠN TÙNG M-TP | LẠC TRÔI | OFFICIAL MUSIC VIDEO', 'Sơn Tùng M-TP Official'], ['Levels', 'Avicii'], ['zxqv blorp', 'nobody']]) console.log(t, '->', await G.lookup(t, a));
  process.exit(bad ? 1 : 0);
})();
