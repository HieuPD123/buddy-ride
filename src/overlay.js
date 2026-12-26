/* global Analyzer, Align, Chorus, Band, Show, moodFromSound, refineMood, buddy */
const $ = (id) => document.getElementById(id), canvas = $('c'), band = new Band(canvas);
const QUIET = { loud: false, silent: 99, vocal: 0, intensity: 0, bass: 0, mid: 0, high: 0, bpm: 0, conf: 0, phase: 0 };
let state = { playing: false, mood: null, auto: true }, visible = false, tagTimer, lastTitle = '';

// ---------- listening ---------------------------------------------------------------------
const FFT = 2048;
let cap = null, want = false, starting = false, timer = null, lastRestart = 0;
async function start() {
  if (cap || starting) return;
  starting = true;
  try {
    const stream = await navigator.mediaDevices.getDisplayMedia({ video: true, audio: { echoCancellation: false, noiseSuppression: false, autoGainControl: false, channelCount: 2 } });
    stream.getVideoTracks().forEach((t) => t.stop());        // only the sound is needed
    const at = stream.getAudioTracks()[0];
    if (!at) throw new Error('no loopback audio');
    const ctx = new AudioContext({ latencyHint: 'interactive' }), src = ctx.createMediaStreamSource(new MediaStream([at]));
    const split = ctx.createChannelSplitter(2); src.connect(split);
    // (L+R)/2 and (L-R)/2: vocals live in the first, wide instruments in the second
    const tap = (gr) => { const an = ctx.createAnalyser(); an.fftSize = FFT; an.smoothingTimeConstant = 0; an.minDecibels = -120; [0.5, gr].forEach((g, ch) => { const n = ctx.createGain(); n.gain.value = g; split.connect(n, ch); n.connect(an); }); return an; };
    const N = FFT / 2, mk = () => new Float32Array(N);
    cap = { stream, ctx, src, a: tap(0.5), b: tap(-0.5), an: new Analyzer(ctx.sampleRate, FFT), ma: mk(), mb: mk(), since: performance.now() };
    at.onended = () => { stop(); if (want) setTimeout(() => want && start().catch(() => {}), 1000); };
    if (at.getSettings().channelCount === 1) cap.mono = true;
    timer = setInterval(tick, 16);
  } catch (e) { console.log('capture failed: ' + e.message); }
  starting = false;
  if (!want) stop();
}
function stop() {
  clearInterval(timer); timer = null;
  if (part) part.done();
  if (cap) { cap.stream.getTracks().forEach((t) => { t.onended = null; t.stop(); }); cap.ctx.close(); cap = null; }
  band.push(QUIET);
}
// Ten seconds of sound for the listener: once the song has got going, then twice more further in. Only for songs it does
// not know yet; the samples go to the local listener process and are dropped.
let part = null, partsDone = 0, nextPart = 0;
function sample(now) {
  if (!state.listen || !cap || !f.loud || part || partsDone >= 3 || now < nextPart) return;
  const { ctx, src } = cap, node = ctx.createScriptProcessor(8192, 2, 1), want = Math.ceil(ctx.sampleRate * 10), buf = new Float32Array(want), key = state.listen; let n = 0;
  const done = () => { node.onaudioprocess = null; try { src.disconnect(node); } catch { /* capture already gone */ } node.disconnect(); part = null; };
  part = { key, done };
  node.onaudioprocess = (e) => {
    const l = e.inputBuffer.getChannelData(0), r = e.inputBuffer.numberOfChannels > 1 ? e.inputBuffer.getChannelData(1) : l;
    for (let i = 0; i < l.length && n < want; i++) buf[n++] = (l[i] + r[i]) / 2;
    if (state.listen !== key || !state.playing) return done();
    if (n < want) return;
    done(); partsDone++; nextPart = performance.now() + 20000;
    const k = ctx.sampleRate / 48000, pcm = k === 1 ? buf : Float32Array.from({ length: 480000 }, (_, i) => { const p = i * k, j = Math.floor(p), u = p - j; return buf[j] * (1 - u) + (buf[j + 1] || 0) * u; });
    buddy.send('sound', { key, pcm });
  };
  src.connect(node); node.connect(ctx.destination);           // it outputs silence
}
const lin = (a) => { for (let i = 0; i < a.length; i++) a[i] = a[i] > -120 ? 10 ** (a[i] / 20) : 0; return a; };
let f = QUIET, lastDbg = 0;
function tick() {
  if (!cap) return;
  cap.a.getFloatFrequencyData(cap.ma); cap.b.getFloatFrequencyData(cap.mb);
  const now = performance.now(); f = cap.an.process(now / 1000, lin(cap.ma), lin(cap.mb));
  if (f.loud) ear.hear(now / 1000, f.bands, cap.ma, cap.an.hz, hint());
  if (now - notedAt > 1000 && f.loud && lastTitle) { notedAt = now; const r = ear.raw[ear.raw.length - 1]; if (r) diary.push([band.section ? Math.round(band.section.pos) : -1, ...r.map((v) => Math.round(v)), +(ear.info.above || 0).toFixed(2), +(ear.info.jump || 0).toFixed(2), +f.vocal.toFixed(1), ear.on ? 1 : 0]); if (state.chorus) diaryMap = { slack: state.chorus.slack, chorus: state.chorus.chorus }; if (diary.length % 30 === 0) saveDiary(); }
  // unknown genre: dance with restraint rather than party to what may be a sad song
  band.push(state.playing || !state.known ? (state.mood ? f : { ...f, energy: f.energy * 0.65 }) : QUIET);
  sample(now);
  if (now - lastDbg > 2000) {
    lastDbg = now; pickMood();
    const s = f.stats; console.log(`db ${f.db.toFixed(0)} bpm ${f.bpm.toFixed(1)} conf ${f.conf.toFixed(2)} voc ${f.vocal.toFixed(2)} int ${f.intensity.toFixed(2)} energy ${f.energy.toFixed(2)} | cent ${s.cent.toFixed(2)} bass ${s.bass.toFixed(2)} perc ${s.perc.toFixed(2)} | mood ${band.mood}`);
  }
}
// called by the main process with a user gesture; false releases the audio device entirely
window.listen = (on) => { want = on; if (on) return start(); stop(); };
navigator.mediaDevices.addEventListener('devicechange', () => {   // headphones plugged in: follow the new output
  if (!cap || performance.now() - lastRestart < 3000) return;
  lastRestart = performance.now(); stop(); setTimeout(() => want && start(), 800);
});

// ---------- mood --------------------------------------------------------------------------
let votes = { m: null, n: 0 };
const CALM = ['sad', 'ballad', 'chill', 'classical'];
band.setMood('chill');                        // start gently until something is known
function pickMood() {                        // only when neither the title nor the store knew the genre
  if (!state.auto || !f.loud || f.stats.n < 5) return;
  const heard = state.mood || moodFromSound(f.stats, f.bpm, band.mood === 'sad' ? 'ballad' : band.mood);
  const m = heard && (state.broad || (!state.mood && state.sad)) ? refineMood(heard, f.energy, state.sad, band.mood, f.stats) : heard;
  if (!m) return;
  votes = votes.m === m ? { m, n: votes.n + 1 } : { m, n: 1 };
  if (votes.n >= (CALM.includes(m) ? 2 : 3) && m !== (band.next || band.mood)) { band.setMood(m); buddy.send('mood', m); }
}
buddy.on('state', (s) => {
  state = { ...s, known: true };
  const title = s.track ? [s.track.title, s.track.artist].filter(Boolean).join(' · ') : '', fresh = title && title !== lastTitle;
  if (fresh) { if (lastTitle && ranOut()) band.finale(); closing = { since: performance.now(), done: false, end: 0, steady: 0, near: -1e9, seen: false }; }       // before the new car is chosen
  // broad genres are settled by pickMood once a few seconds have been heard; until then sad lyrics start the rain right away
  if (s.mood && (!s.auto || !s.broad)) band.setMood(s.mood);
  else if (s.mood || s.sad) band.setMood(refineMood(s.mood || 'ballad', f.stats && f.stats.n > 5 ? f.energy : 0.5, s.sad, band.mood));
  if (fresh) { closeDiary(); lastTitle = title; if (part) part.done(); partsDone = 0; nextPart = performance.now() + 7000; votes = { m: null, n: 0 }; ear.reset(); align = new Align(); guessed = null; solvedAt = 0; if (cap) cap.an.reset(); if (!band.crash) band.plaster = false; if (band.end) coming = '♪ ' + title; else showTag('♪ ' + title); }
});
function showTag(t) { $('tag').textContent = t; $('tag').classList.add('on'); clearTimeout(tagTimer); tagTimer = setTimeout(() => $('tag').classList.remove('on'), 6000); }

// ---------- drawing -----------------------------------------------------------------------
// The chorus is heard live (chorus.js). Time-stamped lyrics only help out when they fit what is playing.
const ear = new Chorus();
let diary = [], notedAt = 0;
let diaryMap = null, savedRows = 0;
function saveDiary() { if (diary.length < 30 || diary.length === savedRows) return; savedRows = diary.length; buddy.send('heard', { title: lastTitle, mood: band.mood, guess: moodFromSound(f.stats || {}, f.bpm), map: diaryMap, rows: diary }); }
function closeDiary() { saveDiary(); diary = []; diaryMap = null; savedRows = 0; }
function hint() {
  const s = band.section, m = state.chorus; if (!s || !m) return undefined;
  const map = m.slack ? guessed : m.chorus; return map ? { in: map.some(([a, b]) => s.pos >= a - 0.3 && s.pos < b), sure: !m.slack } : undefined;
}
let align = new Align(), guessed = null, heardAt = 0, solvedAt = 0;
// where we are in the song, when Windows and the time-stamped lyrics can tell
function locate() {
  const m = state.chorus, c = state.playing && state.clock, pos = c ? (Date.now() - c.start) / 1000 * (c.rate || 1) : 0;
  band.paused = !!state.known && !state.playing;            // silence alone may just be the end of the song
  band.section = c && pos >= 0 && pos < c.end + 5 ? { pos, end: c.end } : null;
  band.live = { on: ear.on && f.loud, no: ear.count - 1, build: ear.on || !(ear.info.above > 0.15) ? 0 : Math.min(1, Math.max(0, (ear.info.jump - 0.15) / 0.3)) }; band.teary = !!state.teary;
  if (!cap || !band.section || !f.loud || performance.now() - heardAt < 250) return;
  heardAt = performance.now(); align.hear(pos, cap.an.level, f.vocal);
  if (m && m.slack && heardAt - solvedAt > 5000) { solvedAt = heardAt; guessed = align.solve(m, m.slack); }
}
// The player tells how long the song is, so the last scene need not wait for silence: with songs back to back there is none.
let closing = { since: 0, done: false, end: 0, steady: 0, near: -1e9, seen: false }, coming = '';
const ranOut = () => { const now = performance.now(); return closing.seen ? now - closing.near < 4000 : now - closing.since > 90000; };        // skipped half way is not over
function closeScene() {
  const now = performance.now(), s = band.section, c = closing;
  if (s) {
    const left = (s.end - s.pos) / (state.clock.rate || 1); c.seen = true;
    if (s.end !== c.end) { c.end = s.end; c.steady = now; }                                     // a live stream keeps growing: it has no end
    if (left < Math.max(15, s.end * 0.08)) c.near = now;
    if (left > 30) c.done = false;                                                               // on repeat, or wound back
    // a song that goes out on its chorus keeps it; one that winds down is left a little earlier
    const lead = band.chorus.on || band.heat > 0.5 ? 2 : band.inten < 0.5 ? 8.5 : 5;
    if (!c.done && left < lead && s.end > 45 && now - c.since > 20000 && now - c.steady > 20000) c.done = band.finale();
    band.closing = c.done && left > 0 && left < 9;                                               // still its own last notes
  } else band.closing = false;
}
// words for what is happening
const RESCUED = {
  sad: ['🌧️ Tớ tới rồi, đừng khóc...', '🦆 Nín đi, có tớ đây...'], rock: ['🤘 Cứu hộ rock tới đây!', '🎸 Xong! Quẩy tiếp nào!'], pop: ['💖 Fan cứng tới cứu nè!', '✨ Xong rồi, ký tặng tớ đi!'],
  edm: ['🔊 3... 2... 1...', '⚡ DROP!'], hiphop: ['🧢 Yo, để đó anh lo!', '💸 Xong, đi tiếp anh em!'], chill: ['☕ Từ từ, tớ tới liền...', '🍃 Xong rồi, uống miếng cà phê'],
  ballad: ['🌷 Tớ mang hoa tới nè', '💐 Tặng mỗi bạn một bông'], jazz: ['🎩 Xin phép quý vị...', '🎷 Tách một cái là xong'], classical: ['🎼 Xin mời dàn đồ nghề!', '👏 Bravo! Tiếp tục nào'],
  tropical: ['🏄 Lướt tới liền!', '🥥 Xong! Lắc tiếp nào!'], viet: ['🛺 Xích lô tới đây!', '🍵 Xong rồi, mời trà đá'], xmas: ['🎅 Hô hô hô!', '🎁 Xong rồi, Giáng sinh vui vẻ!'],
}, PLAIN = ['🚨 Bí bo bí bo!', '🔨 Sửa xong, quẩy tiếp!'];
const FUEL = { sad: ['🌧️ Xăng tới đây...', '⛽ Đi tiếp nha, đừng khóc...'], rock: ['🤘 Xăng tới đây!', '⛽ Đầy bình! Quẩy tiếp!'] }, FUEL0 = ['🦆 Xăng tới đây!', '⛽ Đầy bình rồi, đi thôi!'];
// what the last scene says, and when: seconds into it
const SCENE = {
  rock: ['💨 Khụ... khụ...', 0.6], sad: ['🌈 Rồi sẽ ổn thôi', 2.6], pop: ['📸 Ơ... ai nhắm mắt thế?', 1.7], edm: ['🔌 Ủn ơi... hết nhạc rồi', 1.4], hiphop: ['🎤 ...', 1.0], chill: ['😴 Ngủ ngon nha', 2.2],
  ballad: ['✨ Bên nhau vậy là đủ', 1.6], jazz: ['🎷 Thêm một bản nữa thôi...', 2.4], classical: ['👏 Bravo! Bravo!', 1.0], tropical: ['🥵 Quên bôi kem chống nắng', 1.2], viet: ['🏮 Gửi điều ước theo dòng nước', 1.4], xmas: ['🎁 Quác! Giáng sinh vui vẻ!', 2.1],
};
let over = false;
function narrate() {
  const r = band.rescue, g = band.after, lines = r && r.kind === 'petrol' ? FUEL[band.mood] || FUEL0 : RESCUED[band.mood] || PLAIN;
  const say = r && r.t < 3 ? lines[0] : r && r.t < 5.5 ? lines[1] : band.crash > 0.8 ? '😵‍💫 Ui da! Đang phê mà!' : band.stranded ? '⛽ Hết xăng rồi!' : SCENE[band.mood] && g > SCENE[band.mood][1] ? SCENE[band.mood][0] : '';
  if (say !== mishap) { mishap = say; if (say) showTag(say); else $('tag').classList.remove('on'); }
  const done = !!band.end && band.end.t >= Show.LEN;           // the last scene is over: time to drive home
  if (done && !over) buddy.send('over');
  over = done;
  if (coming && !band.end) { showTag(coming); coming = ''; }
}
let last = 0, told = 0, mishap = '', dir = -1, side = -1;       // dir: 1 drives right, -1 left
function face(d) { dir = d; canvas.style.transform = d < 0 ? 'scaleX(-1)' : ''; }
function loop(t) {
  if (!visible) return;
  requestAnimationFrame(loop);
  if (t - last < 30) return;                 // ~30 fps is plenty for pixel art and easy on the CPU
  const dt = (t - last) / 1000; last = t; locate(); closeScene();
  try { band.frame(dt); } catch (e) { console.log('frame failed: ' + e.stack); }        // one bad frame must not freeze the car
  narrate();
  if (t - told > 250) { told = t; buddy.send('speed', band.speed); }
}
let leave;
buddy.on('visible', (v) => {
  clearTimeout(leave); $('wrap').classList.toggle('in', v);
  if (v && !state.playing) showTag('🎧 Bật nhạc lên là đi nha!');
  if (v && !visible) band.returned();         // whatever happened last time was put right out of sight
  else if (v) band.leaving = false;
  if (v && !visible) { visible = true; last = performance.now(); requestAnimationFrame(loop); }
  band.leaving = !v; band.tow = !v && band.crash > 0;           // stranded: something off screen pulls the car away
  face(v ? side : -side);                    // arrive from the screen edge, turn round to leave
  if (!v) leave = setTimeout(() => { visible = false; }, 1500);
});
buddy.on('layout', ({ w, h, dir: d }) => { const st = $('wrap').style; st.width = w + 'px'; st.height = h + 'px'; st.setProperty('--off', d < 0 ? '105%' : '-105%'); side = d; if (visible) face(d); });
buddy.on('dir', face);

// ---------- mouse: clicks pass through everywhere except on the band itself -----------------
let solid = false, down = null;
const at = (e) => { const r = canvas.getBoundingClientRect(); const x = Math.floor((e.clientX - r.left) / r.width * canvas.width); return [dir < 0 ? canvas.width - 1 - x : x, Math.floor((e.clientY - r.top) / r.height * canvas.height)]; };
const setSolid = (v) => { if (v !== solid) { solid = v; document.body.style.cursor = v ? 'grab' : ''; } buddy.send('solid', v); };
// a little room around the outline: a moving car is hard to grab by the pixel
const near = (x, y) => [[0, 0], [-3, 0], [3, 0], [0, -3], [0, 3]].some(([a, b]) => band.solid(x + a, y + b));
buddy.on('hand', (h) => { if (!down) setSolid(!!h && near(...at({ clientX: h.x, clientY: h.y }))); });       // several times a second while the pointer is over the window
let see = 1;
const setSee = (v) => { see = v; document.documentElement.style.setProperty('--see', v); };
buddy.on('see', setSee);
addEventListener('wheel', (e) => {                            // Ctrl + wheel on the car: see through it
  if (!e.ctrlKey) return;
  e.preventDefault(); const v = Math.round(Math.min(1, Math.max(0.2, see - e.deltaY / 100 * 0.05)) * 1000) / 1000;       // quick notches may arrive as one big one
  if (v !== see) { setSee(v); buddy.send('see', v); }
  showTag(`Độ rõ ${Math.round(v * 100)}%`);
}, { passive: false });
const press = (e) => { down = [e.screenX, e.screenY]; buddy.send('drag', true); };
let free = false;                                            // the pointer was last seen on the car with no button held
addEventListener('mousedown', (e) => { if (e.button === 0 && solid) press(e); });
function letGo(e) {
  if (!down && e.button === 0 && solid && free) down = [e.screenX, e.screenY];
  if (!down) return;
  const still = Math.hypot(e.screenX - down[0], e.screenY - down[1]) < 5; down = null; buddy.send('drag', false);
  if (still) { const n = band.poke(...at(e)); if (n) showTag(n + ' ♥'); }
}
addEventListener('mouseup', letGo);
addEventListener('mousemove', (e) => {
  if (down) { if (!(e.buttons & 1)) letGo(e); }              // released where we could not see it
  else if (e.buttons === 1 && solid && free) press(e);       // Windows may keep the press itself from a window that never has the focus
  free = !e.buttons;
});
addEventListener('contextmenu', (e) => { e.preventDefault(); buddy.send('menu'); });
