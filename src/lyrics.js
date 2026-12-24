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

const words = (s) => fold(s).split(/[^\p{L}\p{N}]+/u).filter(Boolean);
const cache = new Map();
async function lookup(title, artist, fetchFn = fetch) {
  const key = `${title}\n${artist}`;
  if (cache.has(key)) return cache.get(key);
  const t = cleanTitle(title, 2).replace(/ - /g, ' '), a = cleanArtist(artist), have = new Set([...words(t), ...words(a)]);
  // "SONG - A x B x C | OFFICIAL MV": search the whole thing, then the parts with only the lead artist
  const parts = cleanTitle(title, 2).split(' - ').map((p) => p.split(/\s(?:x|&|,|vs\.?)\s|,/i)[0].trim()).filter(Boolean);
  const queries = [...new Set([t, parts.slice(0, 2).join(' '), `${parts[0] || ''} ${a}`, `${parts[1] || ''} ${a}`, parts.length > 1 ? parts[0] : ''].map((q) => q.replace(/\s+/g, ' ').trim()).filter((q) => q.length > 2))].slice(0, 4);
  let out = null, refused = 0;
  for (const q of queries) {
    const r = await fetchFn(`https://lrclib.net/api/search?q=${encodeURIComponent(q)}`, { signal: AbortSignal.timeout(15000), headers: { 'User-Agent': 'desktop-music-widget/1.0' } });
    if (!r.ok) { refused = r.status; continue; }
    const hit = (await r.json()).find((x) => {      // the title must be this song's, and so must the artist
      const n = words(cleanTitle(x.trackName)), by = words(x.artistName);
      return x.plainLyrics && n.length && n.filter((w) => have.has(w)).length / n.length >= 0.7 && by.some((w) => have.has(w));
    });
    if (hit) { out = score(hit.plainLyrics); if (out) break; }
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
module.exports = { lookup, score, sadLimit };
