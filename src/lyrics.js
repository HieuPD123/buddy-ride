// Is this a sad song? Reads the lyrics from LRCLIB (free, no key) and counts what they talk about.
// The text is scored in memory and dropped; only the score is kept.
const { cleanTitle, cleanArtist, fold } = require('./genre.js');

const W = '(?<![\\p{L}])(?:', E = ')(?![\\p{L}])';
const re = (list) => new RegExp(W + list.join('|') + E, 'giu');
const SAD = [
  [2, re(['buồn', 'khóc', 'nước mắt', 'giọt lệ', 'lệ rơi', 'hoen mi', 'cô đơn', 'đơn côi', 'lẻ loi', 'chia tay', 'chia ly', 'biệt ly', 'chia xa', 'cách xa', 'rời xa', 'xa nhau', 'xa rời', 'lìa xa', 'mất em', 'mất anh', 'mất nhau', 'tan vỡ', 'vỡ tan', 'vỡ đôi', 'đớn đau', 'đau đớn', 'đau lòng', 'niềm đau', 'nỗi đau', 'đau', 'xót xa', 'tổn thương', 'hối hận', 'tuyệt vọng', 'người cũ', 'tình cũ', 'cô quạnh', 'trống vắng', 'nghẹn ngào', 'ly biệt', 'tạm biệt', 'bơ vơ', 'lỡ làng', 'dở dang', 'phai phôi', 'phai nhòa', 'phai nhạt', 'thương đau', 'sầu',
    'cry', 'crying', 'cried', 'tears?', 'lonely', 'alone', 'goodbye', 'heartbreak', 'broken', 'broke', 'broken-hearted', 'hurts?', 'hurting', 'pain', 'sorrow', 'sad', 'sadness', 'grief', 'miss you', 'missing you', 'lost you', 'losing you', 'without you', 'let you go', 'bleed', 'die'])],
  [1, re(['nhớ', 'quên', 'một mình', 'giá như', 'đã từng', 'từng yêu', 'không còn', 'chẳng còn', 'đâu còn', 'kết thúc', 'kỷ niệm', 'kí ức', 'ký ức', 'ngày xưa', 'hôm qua', 'tiếc', 'nuối tiếc', 'lạc', 'héo', 'tàn', 'phai', 'mưa', 'vô tâm', 'lạnh', 'xa', 'mất', 'buông', 'ra đi', 'lặng', 'nhạt nhòa', 'mong manh', 'hao gầy', 'hoang mang',
    'gone', 'lost', 'leave', 'leaving', 'left me', 'sorry', 'regret', 'memories', 'used to', 'empty', 'cold', 'rain', 'fall apart', 'never', 'lie', 'lied', 'end', 'over'])],
];
const HAPPY = [
  [2, re(['vui', 'hạnh phúc', 'cười', 'nhảy', 'quẩy', 'tiệc', 'tuyệt vời', 'rực rỡ', 'tình tính tang', 'dance', 'dancing', 'party', 'happy', 'fun', 'funk', 'celebrate', 'smile', 'groove', 'jump', 'tonight', 'sexy', 'shake', 'body', 'money', 'hot', 'boom', 'hey', 'yeah'])],
];
function score(text) {                       // roughly: sad words minus happy words per ten lines
  const uniq = [...new Set(text.normalize('NFC').split(/\r?\n/).map((l) => l.trim()).filter(Boolean))];   // a repeated hook counts once
  const t = uniq.join('\n'), sum = (g) => g.reduce((n, [w, r]) => n + w * (t.match(r) || []).length, 0);
  return uniq.length < 5 ? null : { sad: sum(SAD) / uniq.length * 10, happy: sum(HAPPY) / uniq.length * 10, lines: uniq.length };
}

// Where the choruses are, from time-stamped lyrics: lines that are sung more than once, joined into stretches.
const stamped = (synced) => (synced || '').split(/\r?\n/).map((l) => l.match(/^\[(\d+):([\d.]+)\]\s*(.*)$/)).filter((m) => m && m[3]).map((m) => [m[1] * 60 + +m[2], words(m[3]).join(' ')]);
const starts = (synced) => stamped(synced).map(([at]) => at);
function choruses(synced) {
  const lines = stamped(synced);
  const n = {}, out = [];
  for (const [, t] of lines) n[t] = (n[t] || 0) + 1;
  lines.forEach(([at, t], i) => {
    if (n[t] < 2) return;
    const end = Math.min(at + 9, lines[i + 1] ? lines[i + 1][0] : at + 6), last = out[out.length - 1];
    if (last && at - last[1] < 9) last[1] = end; else out.push([at, end]);
  });
  const good = out.filter(([a, b]) => b - a >= 9), sung = good.reduce((s, [a, b]) => s + b - a, 0);
  // if nearly everything repeats, this says nothing about where the song peaks
  return good.length && lines.length && sung < 0.75 * (lines[lines.length - 1][0] - lines[0][0]) ? good : null;
}

const words = (s) => fold(s).split(/[^\p{L}\p{N}]+/u).filter(Boolean);
const cache = new Map();
async function lookup(title, artist, fetchFn = fetch) {
  const key = `${title}\n${artist}`;
  if (cache.has(key)) return cache.get(key);
  const t = cleanTitle(title, 2).replace(/ - /g, ' '), a = cleanArtist(artist), have = new Set([...words(t), ...words(a)]);
  // "SONG - A x B x C | OFFICIAL MV": search the whole thing, then the parts with only the lead artist
  const parts = cleanTitle(title, 2).split(' - ').map((p) => p.split(/\s(?:x|&|,|vs\.?)\s|,/i)[0].trim()).filter(Boolean);
  const me = words(a).join(''), brief = words(t).join('').length < 7;        // "2 4" alone finds everybody's songs
  const queries = [...new Set([brief ? `${t} ${a}` : t, parts.slice(0, 2).join(' '), `${parts[0] || ''} ${a}`, `${parts[1] || ''} ${a}`, parts.length > 1 ? parts[0] : '', words(parts[0] || '').length >= 4 ? parts[0] : '', words(parts[1] || '').length >= 4 ? parts[1] : ''].map((q) => q.replace(/\s+/g, ' ').trim()).filter((q) => q.length > 2))].slice(0, 6);           // the last ones are for "SHOW NAME - SONG"
  let out = null, refused = 0;
  for (const q of queries) {
    const r = await fetchFn(`https://lrclib.net/api/search?q=${encodeURIComponent(q)}`, { signal: AbortSignal.timeout(15000), headers: { 'User-Agent': 'desktop-music-widget/1.0' } });
    if (!r.ok) { refused = r.status; continue; }
    // "W/n" has no usable words, so compare the squeezed name too; a lone letter in common proves nothing
    const by1 = (x) => words(x.artistName).some((w) => w.length > 1 && have.has(w)) || (me.length > 1 && words(x.artistName).join('').startsWith(me));
    const hits = (await r.json()).filter((x) => {      // the title must be this song's, and so must the artist
      const n = words(cleanTitle(x.trackName)), same = n.filter((w) => have.has(w)).length / n.length;
      // lyric channels often leave the artist out: a long title that matches in full is enough
      return x.plainLyrics && n.length && ((same >= 0.7 && by1(x)) || (same === 1 && n.length >= 4));
    }).sort((x, y) => by1(y) - by1(x));                      // the right artist first
    if (hits.length) out = score(hits[0].plainLyrics);
    if (out) {                                       // versions differ in length; the player's duration picks one later
      out.maps = hits.map((x) => ({ duration: x.duration, chorus: choruses(x.syncedLyrics), lines: starts(x.syncedLyrics) })).filter((x) => x.chorus);
      break;
    }
  }
  if (!out && refused) throw new Error('lyrics service answered ' + refused);     // busy: not the same as "no lyrics"
  if (cache.size > 300) cache.clear();
  cache.set(key, out);
  return out;
}
// How energetic the sound may be for the song to still count as sad (0: not a sad song).
// Clearly sad words win over almost any beat; vague ones need a gentle sound as well.
function sadLimit(s, sadTitle) {
  if (!s) return sadTitle ? 0.62 : 0;
  const v = s.sad - s.happy + (sadTitle ? 1 : 0);
  return v >= 2.4 ? 0.8 : v >= 1.3 ? 0.5 : 0;
}
// The chorus map for a version of this length. Same length: ready to use. Otherwise `slack` seconds are unaccounted for
// (a video with an intro, a live take) and the renderer lines it up by ear.
function chorusFor(s, duration) {
  const fit = ((s && s.maps) || []).map((m) => [Math.abs(m.duration - duration), m]).filter(([d]) => d <= 90).sort((a, b) => a[0] - b[0])[0];
  if (!fit) return null;
  const { chorus, lines, duration: d } = fit[1];
  return { chorus, lines, slack: fit[0] <= 4 ? 0 : duration - d };
}
module.exports = { lookup, score, sadLimit, choruses, chorusFor };
