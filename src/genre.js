// Track title / artist / store genre / sound -> one of the band's moods.
const fold = (s) => (s || '').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/đ/g, 'd');

const WORDS = [
  ['xmas', /christmas|xmas|giang sinh|noel|jingle bell|santa claus|feliz navidad|silent night/],
  ['viet', /bolero|nhac vang|tru tinh|dan ca|cai luong|vong co|cheo|quan ho|nhac que huong|nhac do|nhac song ha tay|tan co/],
  ['chill', /lo-?fi|chill ?hop|chill|sleep|study|relax|ambient|cafe|coffee|ngu ngon|thu gian/],
  ['classical', /classical|symphony|sonata|concerto|nocturne|orchestra|mozart|beethoven|chopin|johann sebastian|vivaldi|tchaikovsky|debussy|co dien|giao huong/],
  ['jazz', /jazz|blues|swing|bossa nova|saxophone|soul|r&b|rnb|neo soul/],
  ['edm', /\bedm\b|remix|(?:deep|tech|progressive|electro|future|tropical|bass|afro) house|house (?:music|mix|remix|set)|techno|trance|dubstep|vinahouse|nonstop|hardstyle|drum ?(and|&|n) ?bass|electro|phonk|future bass|dance mix/],
  ['rock', /rock|metal|punk|grunge|hardcore|guitar solo/],
  ['tropical', /reggaeton|reggae|latin|latino|salsa|tropical|bachata|samba|cumbia|summer hits/],
  ['hiphop', /\brap\b|hip ?-?hop|\btrap\b|\bdrill\b|freestyle|cypher|rap viet|boom bap/],
  ['ballad', /ballad|acoustic|piano version|sad song|nhac buon|tam trang|unplugged|guitar cover/],
  ['pop', /k-?pop|v-?pop|j-?pop|\bpop\b/],
];
// The store files most Vietnamese bolero under plain "Pop", so the singers decide.
const VIET_ARTISTS = /le quyen|quang le|nhu quynh|che linh|tuan vu|dan nguyen|phi nhung|manh quynh|huong lan|truong vu|duy khanh|giao linh|thanh tuyen|quang dung hoai|ngoc son|cam ly|bang tam|nhu hexi|ha van|mai quoc huy|le roi|le thuy|dan truong ca co|phuong my chi/;

const STORE = [
  ['xmas', /christmas|holiday/], ['classical', /classical|opera|instrumental|orchestral/],
  ['jazz', /jazz|blues|r&b|soul|funk/], ['hiphop', /hip-hop|rap/],
  ['edm', /dance|electronic|house|techno|trance|dubstep/], ['rock', /rock|metal|punk|alternative/],
  ['tropical', /latin|reggae|salsa|caribbean|afro|brazil|hawaii/],
  ['chill', /easy listening|new age|ambient|downtempo|fitness|lounge/],
  ['ballad', /singer|folk|country|acoustic|vocal|enka/], ['viet', /vietnamese folk/],
  ['pop', /pop|soundtrack|world|anime|children/],
];
for (const w of WORDS) w[1] = new RegExp(`(?<![a-z0-9])(?:${w[1].source})(?![a-z0-9])`);
// Words that outrank the store genre: they describe this version of the song, not just its title.
const STRONG = /(?<![a-z0-9])(?:lo-?fi|chill ?hop|remix|vinahouse|nonstop|hardstyle|phonk|acoustic|ballad|unplugged|piano version|symphony|orchestra)(?![a-z0-9])/;
const match = (table, s) => { for (const [g, re] of table) if (re.test(s)) return g; return null; };

function cleanTitle(t, parts = 1) {
  // "Artist - Song (LYRIC) AMV whatever": what follows the first bracket is the uploader talking
  const lead = (t || '').split(/[\[(【]/)[0];
  return (/ [-–—] \S/.test(lead) || lead.trim().split(/\s+/).length > 3 ? lead : t || '')
    .replace(/\s[–—]\s/g, ' - ')
    .replace(/[\[(【][^\])】]*[\])】]/g, ' ')
    .replace(/\b(official|music video|lyrics?( video)?|audio|visualizer|m\/?v|4k|hd|karaoke|vietsub|engsub|amv|live|prod\.?.*)\b/gi, ' ')
    .split(/[|｜•]|\s\/\/\s/).map((x) => x.trim()).filter(Boolean).slice(0, parts).join(' - ')
    .replace(/\b(ft|feat)\.?(?=\s|$)/gi, ' ')
    .replace(/\s+/g, ' ').replace(/^[\s-]+|[\s-]+$/g, '').trim();
}
function cleanArtist(a) {
  return (a || '').replace(/ - topic$/i, '').replace(/vevo$/i, '').replace(/\bofficial\b/gi, '').trim();
}
function fromText(title, artist, extra) {
  const s = fold([title, artist, extra].filter(Boolean).join(' \n '));
  const g = match(WORDS, s);
  if (g === 'xmas') return g;
  return VIET_ARTISTS.test(s) && g !== 'edm' && g !== 'hiphop' ? 'viet' : g;
}

const SAD = /(?<![a-z0-9])(?:buon|khoc|co don|chia tay|nuoc mat|that tinh|dau long|mat em|mat anh|xa em|xa anh|nguoi yeu cu|sad|lonely|alone|cry|crying|tears|broken|heartbreak|goodbye|miss you)(?![a-z0-9])/;
const isSad = (title) => SAD.test(fold(title));
// Sad songs that hide it: bright sound, plain words. Titles without accents, lower case; add more here.
const KNOWN_SAD = [/i really want to stay at your house/];
const isKnownSad = (title) => KNOWN_SAD.some((r) => r.test(fold(title).replace(/[^a-z0-9]+/g, ' ')));
// Broad shelves that hold both party songs and tearjerkers: the sound gets the final say.
const isBroad = (mood, store) => mood === 'pop' || mood === 'ballad' || mood === 'hiphop' || /alternative|r&b|soul|soundtrack/i.test(store || '');
const isStrong = (g, title, artist) => g === 'xmas' || g === 'viet' || STRONG.test(fold(`${title} ${artist}`));

const cache = new Map();
const words = (s) => fold(s).split(/[^\p{L}\p{N}]+/u).filter((w) => w.length > 1);
const glue = (s) => fold(s).replace(/[^\p{L}\p{N}]+/gu, '');
// artists such as "W/n" or "B Ray" have no usable words, so compare the squeezed name as well
const sameArtist = (found, want, text) => words(found).some((w) => want.has(w)) || (glue(found).length > 1 && glue(text).startsWith(glue(found)));
async function search(term, artist, country, fetchFn) {
  const url = `https://itunes.apple.com/search?term=${encodeURIComponent(term)}&entity=song&limit=5&country=${country}`;
  const r = await fetchFn(url, { signal: AbortSignal.timeout(8000) });
  if (!r.ok) return null;
  const want = new Set([...words(term), ...words(artist)]);
  const hit = ((await r.json()).results || []).find((x) => {   // reject unrelated results
    const name = words(cleanTitle(x.trackName).replace(/\b(ft|feat)\b.*/i, '')), n = name.filter((w) => want.has(w)).length;
    return name.length && n / name.length >= 0.6 && sameArtist(x.artistName, want, term);
  });
  return hit ? { store: hit.primaryGenreName, mood: match(STORE, hit.primaryGenreName.toLowerCase()) } : null;
}
async function lookup(title, artist, fetchFn = fetch) {
  const a = cleanArtist(artist), terms = [];
  // YouTube titles usually already hold "Artist - Song"; the channel name would only confuse the search.
  for (const t of [cleanTitle(title, 2), cleanTitle(title, 1)]) {
    if (t) terms.push(/ - /.test(t) ? t.replace(/ - /g, ' ') : `${t} ${a}`.trim());
  }
  if (!terms.length) return null;
  const key = `${title}\n${artist}`;
  if (cache.has(key)) return cache.get(key);
  const viet = /[ăâđêôơưạảấầẩẫậắằẳẵặẹẻẽếềểễệỉịọỏốồổỗộớờởỡợụủứừửữựỳỵỷỹ]/i.test(title + artist);
  let out = null;
  for (const term of new Set(terms)) {
    for (const country of viet ? ['VN'] : ['US', 'VN']) if (!out) out = await search(term, a, country, fetchFn);
  }
  if (cache.size > 300) cache.clear();
  cache.set(key, out);
  return out;
}

// The title is a riddle ("a b c d x y z (song 24)") but the channel is the artist: go through the artist's own songs and
// take the one whose name hides in the title, or whose length is exactly this. Returns { title, artist, store, mood }.
const shelves = new Map();
async function byArtist(title, artist, duration, fetchFn = fetch) {
  const a = cleanArtist(artist), me = glue(a); if (me.length < 2) return null;
  if (!shelves.has(me)) {
    const songs = [];
    for (const country of ['VN', 'US']) {
      const r = await fetchFn(`https://itunes.apple.com/search?term=${encodeURIComponent(a)}&entity=song&attribute=artistTerm&limit=150&country=${country}`, { signal: AbortSignal.timeout(9000) });
      if (r.ok) songs.push(...((await r.json()).results || []).filter((x) => glue(x.artistName).startsWith(me)));
      if (songs.length) break;
    }
    if (shelves.size > 60) shelves.clear();
    shelves.set(me, songs);
  }
  const raw = fold(title), tokens = raw.split(/[^\p{L}\p{N}]+/u).filter(Boolean), inside = [...raw.matchAll(/[\[(]([^\])]*)[\])]/g)].map((m) => m[1].split(/[^\p{L}\p{N}]+/u)).flat();
  const runs = new Set(tokens); for (let i = 0; i < tokens.length; i++) for (let j = i + 2; j <= Math.min(tokens.length, i + 6); j++) runs.add(tokens.slice(i, j).join(''));
  let best = null;
  for (const x of shelves.get(me)) {
    const name = glue(cleanTitle(x.trackName).replace(/\b(ft|feat)\b.*/i, '')), off = duration ? Math.abs(x.trackTimeMillis / 1000 - duration) : 99;
    if (name.length < 2 || name === me) continue;
    const named = runs.has(name), score = (named ? 2 : 0) + (named && inside.includes(name) ? 1.5 : 0) + (off <= 1.2 ? 2 : off <= 4 ? 1.2 : 0) + (named && name.length > 5 ? 1 : 0);
    if (score > (best ? best.score : 0)) best = { score, title: x.trackName, artist: x.artistName, store: x.primaryGenreName };
    else if (best && score === best.score && glue(best.title) !== glue(x.trackName)) best.tie = true;
  }
  if (!best || best.score < 2 || (best.tie && best.score < 3)) return null;
  return { ...best, mood: match(STORE, best.store.toLowerCase()) };
}

const api = { byArtist, isSad, isKnownSad, isBroad, fromText, isStrong, lookup, cleanTitle, cleanArtist, fold };
if (typeof module !== 'undefined') module.exports = api;
