/* global Analyzer, Band, moodFromSound, refineMood, buddy */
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
    cap = { stream, ctx, a: tap(0.5), b: tap(-0.5), an: new Analyzer(ctx.sampleRate, FFT), ma: mk(), mb: mk(), since: performance.now() };
    at.onended = () => { stop(); if (want) setTimeout(() => want && start().catch(() => {}), 1000); };
    if (at.getSettings().channelCount === 1) cap.mono = true;
    timer = setInterval(tick, 16);
  } catch (e) { console.log('capture failed: ' + e.message); }
  starting = false;
  if (!want) stop();
}
function stop() {
  clearInterval(timer); timer = null;
  if (cap) { cap.stream.getTracks().forEach((t) => { t.onended = null; t.stop(); }); cap.ctx.close(); cap = null; }
  band.push(QUIET);
}
const lin = (a) => { for (let i = 0; i < a.length; i++) a[i] = a[i] > -120 ? 10 ** (a[i] / 20) : 0; return a; };
let f = QUIET, lastDbg = 0;
function tick() {
  if (!cap) return;
  cap.a.getFloatFrequencyData(cap.ma); cap.b.getFloatFrequencyData(cap.mb);
  const now = performance.now(); f = cap.an.process(now / 1000, lin(cap.ma), lin(cap.mb));
  // unknown genre: dance with restraint rather than party to what may be a sad song
  band.push(state.playing || !state.known ? (state.mood ? f : { ...f, energy: f.energy * 0.65 }) : QUIET);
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
  if (votes.n >= (CALM.includes(m) ? 2 : 3) && m !== band.mood) { band.setMood(m); buddy.send('mood', m); }
}
buddy.on('state', (s) => {
  state = { ...s, known: true };
  // broad genres are settled by pickMood once a few seconds have been heard; until then sad lyrics start the rain right away
  if (s.mood && (!s.auto || !s.broad)) band.setMood(s.mood);
  else if (s.mood || s.sad) band.setMood(refineMood(s.mood || 'ballad', f.stats && f.stats.n > 5 ? f.energy : 0.5, s.sad, band.mood));
  const title = s.track ? [s.track.title, s.track.artist].filter(Boolean).join(' · ') : '';
  if (title && title !== lastTitle) { lastTitle = title; votes = { m: null, n: 0 }; if (cap) cap.an.reset(); if (!band.crash) band.plaster = false; showTag('♪ ' + title); }
});
function showTag(t) { $('tag').textContent = t; $('tag').classList.add('on'); clearTimeout(tagTimer); tagTimer = setTimeout(() => $('tag').classList.remove('on'), 6000); }

// ---------- drawing -----------------------------------------------------------------------
// where we are in the song, when Windows and the time-stamped lyrics can tell
function locate() {
  const c = state.playing && state.clock, pos = c ? (Date.now() - c.start) / 1000 : 0;
  band.section = c && pos >= 0 && pos < c.end + 5 ? { pos, end: c.end, chorus: state.chorus } : null;
}
let last = 0, told = 0, mishap = '', dir = -1, side = -1;       // dir: 1 drives right, -1 left
function face(d) { dir = d; canvas.style.transform = d < 0 ? 'scaleX(-1)' : ''; }
function loop(t) {
  if (!visible) return;
  requestAnimationFrame(loop);
  if (t - last < 30) return;                 // ~30 fps is plenty for pixel art and easy on the CPU
  const dt = (t - last) / 1000; last = t; locate();
  try { band.frame(dt); } catch (e) { console.log('frame failed: ' + e.stack); }        // one bad frame must not freeze the car
  const r = band.rescue, sad = band.mood === 'sad';
  const trouble = r && r.t < 3 ? (r.kind === 'petrol' ? '🚨 Xăng tới đây!' : '🚨 Bí bo bí bo!') : r && r.t < 5.5 ? (sad ? '🐤 Nín đi, có tớ đây...' : r.kind === 'petrol' ? '⛽ Đầy bình rồi, đi thôi!' : '🔨 Sửa xong, quẩy tiếp!') : band.empty ? '⛽ Hết xăng rồi!' : band.crash > 0.8 ? '😵‍💫 Ui da! Đang phê mà!' : '';
  if (trouble !== mishap) { mishap = trouble; if (trouble) showTag(trouble); else $('tag').classList.remove('on'); }
  if (t - told > 250) { told = t; buddy.send('speed', band.speed); }
}
let leave;
buddy.on('visible', (v) => {
  clearTimeout(leave); $('wrap').classList.toggle('in', v);
  if (v && !state.playing) showTag('🎧 Bật nhạc lên là đi nha!');
  if (v && !visible) { visible = true; last = performance.now(); requestAnimationFrame(loop); }
  if (v && band.tow) band.returned();
  band.tow = !v && (band.empty > 0 || band.crash > 0);           // stranded: something off screen pulls the car away
  face(v ? side : -side);                    // arrive from the screen edge, turn round to leave
  if (!v) leave = setTimeout(() => { visible = false; }, 1500);
});
buddy.on('layout', ({ w, h, dir: d }) => { const st = $('wrap').style; st.width = w + 'px'; st.height = h + 'px'; st.setProperty('--off', d < 0 ? '105%' : '-105%'); side = d; if (visible) face(d); });
buddy.on('dir', face);

// ---------- mouse: clicks pass through everywhere except on the band itself -----------------
let solid = false, down = null;
const at = (e) => { const r = canvas.getBoundingClientRect(); const x = Math.floor((e.clientX - r.left) / r.width * canvas.width); return [dir < 0 ? canvas.width - 1 - x : x, Math.floor((e.clientY - r.top) / r.height * canvas.height)]; };
const setSolid = (v) => { if (v !== solid) { solid = v; document.body.style.cursor = v ? 'grab' : ''; buddy.send('solid', v); } };
addEventListener('mousemove', (e) => { if (!down) setSolid(band.solid(...at(e))); });
document.addEventListener('mouseleave', () => { if (!down) setSolid(false); });
addEventListener('mousedown', (e) => { if (e.button === 0 && solid) { down = [e.screenX, e.screenY]; buddy.send('drag', true); } });
addEventListener('mouseup', (e) => {
  if (!down) return;
  const still = Math.hypot(e.screenX - down[0], e.screenY - down[1]) < 5; down = null; buddy.send('drag', false);
  if (still) { const n = band.poke(...at(e)); if (n) showTag(n + ' ♥'); }
});
addEventListener('contextmenu', (e) => { e.preventDefault(); buddy.send('menu'); });
