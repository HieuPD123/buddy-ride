// From the listener's 512 numbers to a style, and learning from the owner. head: a small classifier taught on sample songs.
// Every correction is kept with its numbers; songs that sound alike lean the same way from then on.
const LIKE = 0.35, PULL = 14;
class Taste {
  constructor(head, book) { this.head = head; this.book = book || {}; }          // book: { song: { e: base64, mine?: style, pick?, sure? } }
  static pack(e) { return Buffer.from(Int8Array.from(e, (x) => Math.max(-127, Math.min(127, Math.round(x * 700)))).buffer).toString('base64'); }
  static unpack(s) { const b = Buffer.from(s, 'base64'), v = Array.from(new Int8Array(b.buffer, b.byteOffset, b.length), (x) => x / 700); let n = 0; for (const x of v) n += x * x; n = Math.sqrt(n) || 1; return v.map((x) => x / n); }
  static mean(list) { const m = list[0].map((_, i) => list.reduce((s, e) => s + e[i], 0) / list.length); let n = 0; for (const x of m) n += x * x; n = Math.sqrt(n) || 1; return m.map((x) => x / n); }
  odds(e) {
    const { W, b, mu, moods } = this.head, z = W.map((w, k) => { let s = b[k]; for (let d = 0; d < e.length; d++) s += w[d] * (e[d] - mu[d]) * 4; return s; });
    // similarity is measured around the average song, otherwise all music looks alike
    const flat = (v) => { let n = 0; const o = v.map((x, d) => x - mu[d]); for (const x of o) n += x * x; n = Math.sqrt(n) || 1; return o.map((x) => x / n); }, me = flat(e);
    const pull = {}; for (const s of Object.values(this.book)) if (s.mine && s.e) { const o = flat(Taste.unpack(s.e)); let c = 0; for (let d = 0; d < o.length; d++) c += o[d] * me[d]; if (c > LIKE) pull[s.mine] = Math.max(pull[s.mine] || 0, (c - LIKE) * PULL) + (pull[s.mine] ? 0.3 : 0); }
    moods.forEach((m, k) => { z[k] += pull[m] || 0; });
    const top = Math.max(...z), q = z.map((v) => Math.exp(v - top)), sum = q.reduce((a, v) => a + v, 0); return Object.fromEntries(moods.map((m, k) => [m, q[k] / sum]));
  }
  judge(e) { const o = Object.entries(this.odds(e)).sort((a, b) => b[1] - a[1]); return { pick: o[0][0], sure: o[0][1], next: o[1][0], odds: Object.fromEntries(o.slice(0, 4).map(([m, v]) => [m, +v.toFixed(3)])) }; }
}
module.exports = { Taste };
