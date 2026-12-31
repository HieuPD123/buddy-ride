const { app, BrowserWindow, Tray, Menu, ipcMain, nativeImage, screen, session, shell } = require('electron');
const { spawn } = require('child_process');
const fs = require('fs');
const path = require('path');
const genre = require('./genre.js');
const lyrics = require('./lyrics.js');
const Garage = require('./garage.js');

const DEBUG = !!process.env.BUDDY_DEBUG;
const log = (...a) => DEBUG && console.log(...a);
const MOODS = [['pop', 'Pop'], ['rock', 'Rock / Metal'], ['edm', 'EDM / Remix'], ['hiphop', 'Hip-hop / Rap'], ['chill', 'Lo-fi / Chill'],
  ['sad', 'Nhạc buồn'], ['ballad', 'Ballad / Acoustic'], ['jazz', 'Jazz / Blues / R&B'], ['classical', 'Cổ điển'], ['tropical', 'Latin / Reggae'], ['viet', 'Bolero / Dân ca'], ['xmas', 'Giáng sinh']];
const SIZES = [[1, 'Nhỏ'], [1.6, 'Vừa'], [2.4, 'Lớn']];
const SEE = [[1, 'Rõ hoàn toàn'], [0.85, '85%'], [0.7, '70%'], [0.55, '55%'], [0.4, '40%'], [0.25, '25%']];
const ART = { w: 178, h: 96 }, HEAD = 8;        // the picture in art pixels; HEAD: a little more room for the song title
const LINGER = 20000;                       // stay on screen this long after the music stops

if (!app.requestSingleInstanceLock()) app.quit();
app.setAppUserModelId('buddy.ride');
app.disableHardwareAcceleration();          // a 240x120 canvas needs no GPU, and this saves a lot of memory

const file = () => path.join(app.getPath('userData'), 'settings.json');
let cfg = { show: true, autoHide: true, cruise: false, online: true, mood: 'auto', carSize: 1.6, carPos: null, sad: [], notSad: [], see: 1, garage: {} };       // garage: { style: vehicle }, only where it is not the style's own car
const save = () => { try { fs.writeFileSync(file(), JSON.stringify(cfg)); } catch (e) { log('save failed', e.message); } };

// a desktop toy should never throw error boxes at people: write problems down and carry on
const note = (m) => { log(m); try { fs.appendFileSync(path.join(app.getPath('userData'), 'errors.log'), `${new Date().toISOString()} ${m}\n`); } catch { /* nowhere to write */ } };
process.on('uncaughtException', (e) => note(e.stack || String(e)));

let win, tray, media, quitting = false, dragging = null;
let track = null, playing = false, mediaOk = false, detected = null, base = null, clock = null, shown = false, hideTimer = null, leaveTimer = null;

// ---------- window ------------------------------------------------------------------------
function metrics() {                        // whole device pixels per art pixel keeps the art crisp at 125% / 150% scaling
  const p = cfg.carPos, d = p ? screen.getDisplayNearestPoint(p) : screen.getPrimaryDisplay();
  const n = Math.max(1, Math.round(cfg.carSize * d.scaleFactor)), w = ART.w * n / d.scaleFactor, h = ART.h * n / d.scaleFactor;
  return { d, w: Math.ceil(w), h: Math.ceil(h) + HEAD, cssW: w, cssH: h };
}
const alive = () => !!win && !win.isDestroyed() && !quitting;       // timers and events can outlive the window
function place() {
  if (!alive()) return;
  const m = metrics(), a = m.d.workArea;
  let x = a.x + a.width - m.w, y = a.y + a.height - m.h;        // flush with the edge, so the car drives in from off screen
  if (cfg.carPos) { x = Math.min(Math.max(cfg.carPos.x, a.x), a.x + a.width - m.w); y = Math.min(Math.max(cfg.carPos.y, a.y), a.y + a.height - m.h); }
  win.setBounds({ x: Math.round(x), y: Math.round(y), width: m.w, height: m.h });
  cruiseX = x; dir = x + m.w / 2 > a.x + a.width / 2 ? -1 : 1;   // face the open side of the screen
  send('layout', { w: m.cssW, h: m.cssH, dir }); send('see', cfg.see);
}
let cruiseX = 0, dir = -1, speed = 0, cruiseTimer = null;
function cruise() {                          // optional: actually drive along the screen, turning round at the edges
  if (!alive() || !cfg.cruise || !shown || dragging || !speed) return;
  const m = metrics(), a = m.d.workArea, max = a.x + a.width - m.w;
  cruiseX += dir * speed / 30;
  if (cruiseX <= a.x || cruiseX >= max) { cruiseX = Math.min(Math.max(cruiseX, a.x), max); dir = cruiseX <= a.x ? 1 : -1; send('dir', dir); }
  win.setBounds({ x: Math.round(cruiseX), y: win.getBounds().y, width: m.w, height: m.h });
}
const send = (ch, v) => { if (alive() && !win.webContents.isCrashed()) win.webContents.send(ch, v); };

// Is the pointer on the car? Asked for, not waited for: the mouse messages Electron can forward to a click-through window
// are not dependable, and without them the car could no longer be grabbed. The page knows which pixels are car.
let handTimer = null, over = false, grab = false;
function hand() {
  if (!alive() || !shown || dragging) return;
  const p = screen.getCursorScreenPoint(), b = win.getBounds(), x = p.x - b.x, y = p.y - b.y, is = x >= 0 && y >= 0 && x < b.width && y < b.height;
  if (is || over) send('hand', is ? { x, y } : null);
  over = is;
}
function createWindow() {
  win = new BrowserWindow({
    width: 240, height: 160, show: false, frame: false, transparent: true, resizable: false, movable: false, hasShadow: false,
    skipTaskbar: true, focusable: false, alwaysOnTop: true, fullscreenable: false, maximizable: false, title: 'Buddy Ride',
    webPreferences: { preload: path.join(__dirname, 'preload.js'), sandbox: true, contextIsolation: true, backgroundThrottling: false },
  });
  win.setAlwaysOnTop(true, 'screen-saver');
  win.setIgnoreMouseEvents(true); grab = false;
  win.webContents.setWindowOpenHandler(() => ({ action: 'deny' }));
  win.webContents.on('will-navigate', (e) => e.preventDefault());
  win.on('close', (e) => { if (!quitting) { e.preventDefault(); setShow(false); } });
  win.webContents.on('did-finish-load', () => { shown = false; place(); pushGarage(); pushState(); refresh(); });
  // if the page or the window dies, bring the car back instead of leaving an invisible app
  win.webContents.on('render-process-gone', (_e, d) => { if (quitting) return; note('page gone: ' + d.reason); setTimeout(() => alive() && win.loadFile(path.join(__dirname, 'overlay.html')), 1000); });
  win.on('closed', () => { win = null; shown = false; clearInterval(dragging); dragging = null; if (!quitting) setTimeout(() => { if (!win && !quitting) createWindow(); }, 1000); });
  if (DEBUG) win.webContents.on('console-message', (e) => console.log('[page]', e.message));
  win.loadFile(path.join(__dirname, 'overlay.html'));
}

// ---------- state -------------------------------------------------------------------------
let heardWords = null, known = true;        // known: false while a song could not be placed at all
const pushState = () => send('state', { playing, clock, chorus: clock && lyrics.chorusFor(heardWords, clock.end), mood: cfg.mood === 'auto' ? (base && base.mood) : cfg.mood, broad: !!(base && base.broad), teary: !!(heardWords && heardWords.sad - heardWords.happy >= 2.4), sad: (base && base.sad) || 0, auto: cfg.mood === 'auto', track });

function refresh() {                        // decide whether the band should be on screen, and whether to listen
  const active = playing || !mediaOk;
  clearTimeout(hideTimer);
  const peek = peekUntil - Date.now();
  if (cfg.show && (active || !cfg.autoHide)) { peekUntil = 0; reveal(true); }
  else if (cfg.show && peek > 0) { reveal(true); hideTimer = setTimeout(refresh, peek + 50); }       // asked for by hand
  else if (!cfg.show) reveal(false);
  else if (shown && peekUntil) { peekUntil = 0; reveal(false); }
  else if (shown) hideTimer = setTimeout(() => reveal(false), LINGER);
  if (alive() && !win.webContents.isCrashed() && !win.webContents.isLoading()) {
    const want = cfg.show && active;        // user-gesture flag is required by getDisplayMedia
    win.webContents.executeJavaScript(`window.listen(${want})`, true).catch((e) => log('listen', e.message));
  }
  updateTray();
}
// Off duty the window is moved out of sight, never hidden: after hide() and showInactive() Electron leaves the layer that takes
// the mouse switched off, Windows then swallows every press, and the car cannot be grabbed any more.
function away() {
  if (!alive()) return;
  clearInterval(dragging); dragging = null; grab = false; win.setIgnoreMouseEvents(true);
  const b = win.getBounds(); win.setBounds({ ...b, x: Math.min(...screen.getAllDisplays().map((d) => d.bounds.x)) - b.width - 200 });
}
function reveal(on) {
  if (on === shown || !alive()) return;
  shown = on; clearTimeout(leaveTimer);
  if (on) { place(); if (!win.isVisible()) win.showInactive(); win.setAlwaysOnTop(true, 'screen-saver'); send('visible', true); }
  else { send('visible', false); leaveTimer = setTimeout(away, 1500); }
}
// Asking for the car always brings it out, music or not; without music it parks for a while and leaves again.
let peekUntil = 0, lastClick = 0;
function setShow(v) { cfg.show = v; peekUntil = v ? Date.now() + LINGER : 0; save(); refresh(); }
function trayClick() {                      // go by what is on screen, not by a hidden setting; a double click counts once
  if (Date.now() - lastClick < 500) return;
  lastClick = Date.now(); setShow(!shown);
}

const trackKey = (t) => `${t.title}\n${t.artist}`;
// ---------- songs the owner has put in the right place ---------------------------------------------------------------
const bookFile = () => path.join(app.getPath('userData'), 'songs.json');
let book = {}, bookTimer = null;             // { song: { mine: style } }
function openBook() {
  try { const old = JSON.parse(fs.readFileSync(bookFile(), 'utf8')); for (const k in old) if (old[k] && MOODS.some((m) => m[0] === old[k].mine)) book[k] = { mine: old[k].mine }; } catch { /* first run */ }
}
function saveBook() { clearTimeout(bookTimer); bookTimer = setTimeout(() => { try { fs.writeFileSync(bookFile(), JSON.stringify(book)); } catch (e) { note('songs: ' + e.message); } }, 800); }
const page = (t) => (t && book[trackKey(t)]) || {};
function setMine(m) {                        // the owner knows best; m null: let the app decide again
  const k = trackKey(track); if (m) book[k] = { mine: m }; else delete book[k]; saveBook();
  cfg.sad = cfg.sad.filter((x) => x !== k); cfg.notSad = cfg.notSad.filter((x) => x !== k); save(); identify(track);
}
let job = 0;
async function identify(t) {
  const id = ++job, sadTitle = genre.isSad(t.title), never = cfg.notSad.includes(trackKey(t));
  let words = null, found = null; heardWords = null;
  const set = (mood, why, store) => {
    if (id !== job) return;
    found = { mood, why, store };
    // party remixes, classical, Christmas and bolero keep their own car whatever the words say
    const broad = genre.isBroad(mood, store), sad = never || !(broad || !mood) ? 0 : genre.isKnownSad(t.title) ? 9 : lyrics.sadLimit(words, sadTitle);
    const p = page(t); let final = mood, open = broad || !mood;
    if (p.mine) { final = p.mine; open = false; why = 'the owner'; }
    base = { mood: final, broad: open, sad: p.mine ? 0 : sad }; if (!open || !detected) detected = final;
    log('mood', final, why, 'sad limit', sad); pushState(); updateTray();
  };
  if (cfg.sad.includes(trackKey(t))) return set('sad', 'marked by user');
  const gotWords = (w) => { if (id !== job || !w) return; words = heardWords = w; log('lyrics', `sad ${w.sad.toFixed(1)} happy ${w.happy.toFixed(1)}, chorus ${JSON.stringify(clock && lyrics.chorusFor(w, clock.end))}`); pushState(); if (found) set(found.mood, found.why, found.store); };
  const reading = cfg.online ? lyrics.lookup(t.title, t.artist).then((w) => { gotWords(w); return w; }).catch((e) => log('lyrics failed', e.message)) : null;
  const text = genre.fromText(t.title, t.artist, [t.album, t.genres].join(' '));
  if (text && genre.isStrong(text, t.title, t.artist)) return set(text, 'title');
  if (cfg.online) {
    try { const r = await genre.lookup(t.title, t.artist); if (r && r.mood) return set(r.mood, 'store: ' + r.store, r.store); } catch (e) { log('lookup failed', e.message); }
  }
  if (cfg.online && !(await reading)) {     // neither name nor words: look among the artist's songs
    try {
      const r = id === job ? await genre.byArtist(t.title, t.artist, clock && clock.end) : null;
      if (r && id === job) { log('this is', r.title, '/', r.artist); known = true; lyrics.lookup(r.title, r.artist).then(gotWords).catch((e) => log('lyrics failed', e.message)); if (r.mood) return set(r.mood, 'artist: ' + r.title, r.store); }
      else if (id === job) known = false;
    } catch (e) { log('artist lookup failed', e.message); }
  }
  set(text, text ? 'title' : 'sound');      // null: the renderer decides from the sound
}
function onMedia(list) {
  mediaOk = true;
  const s = list.find((x) => x.playing && x.current) || list.find((x) => x.playing) || null;
  const was = playing; playing = !!s;
  const now = s && s.end > 20 ? { start: s.start, end: s.end, rate: s.rate || 1 } : null, moved = JSON.stringify(now) !== JSON.stringify(clock);
  clock = now;
  const key = (t) => t && `${t.title}\n${t.artist}`;
  if (s && s.title && key(s) !== key(track)) { track = { title: s.title, artist: s.artist, album: s.album, genres: s.genres }; detected = base = null; log('track', track.title, '/', track.artist, '/', s.app); pushState(); identify(track); }
  if (moved && now && !known && track) { known = true; identify(track); }        // its length arrived late: try once more
  if (was !== playing) log('playing', playing);
  if (was !== playing || moved) pushState();
  refresh();
}
function watchMedia() {
  const script = path.join(__dirname, 'media.ps1').replace('app.asar' + path.sep, 'app.asar.unpacked' + path.sep);
  const exe = path.join(process.env.SystemRoot || 'C:\\Windows', 'System32\\WindowsPowerShell\\v1.0\\powershell.exe');
  media = spawn(exe, ['-NoProfile', '-NonInteractive', '-ExecutionPolicy', 'Bypass', '-File', script, '-ParentId', String(process.pid)], { windowsHide: true, stdio: ['ignore', 'pipe', 'pipe'] });
  let buf = '';
  media.stdout.on('data', (d) => {
    buf += d; let i;
    while ((i = buf.indexOf('\n')) >= 0) {
      const l = buf.slice(0, i).trim(); buf = buf.slice(i + 1);
      try { onMedia([].concat(JSON.parse(Buffer.from(l, 'base64').toString('utf8')))); } catch (e) { log('bad media line', e.message); }
    }
  });
  media.stderr.on('data', (d) => log('media:', String(d)));
  media.on('error', (e) => log('media helper', e.message));
  media.on('exit', () => { mediaOk = false; playing = false; if (!quitting) { refresh(); setTimeout(watchMedia, 15000); } });
}

// ---------- garage ------------------------------------------------------------------------
// Vehicles that come with the app, and those the owner has dropped into a folder of their own. Data only, checked before use.
let garageWin = null, watcher = null, newsTimer = null, garage = { cars: {}, bad: [] };
const garageDir = () => path.join(app.getPath('userData'), 'garage');
function openGarage() {
  const cars = {}, bad = [];
  for (const dir of [path.join(__dirname, '../garage'), garageDir()]) {
    let names = []; try { names = fs.readdirSync(dir).filter((n) => n.endsWith('.json')).sort().slice(0, 200); } catch { /* nobody has added any */ }
    for (const file of names) {
      const id = file.slice(0, -5);
      try {
        const p = path.join(dir, file); if (fs.statSync(p).size > 200000) throw new Error('file quá lớn (tối đa 200 KB)');
        const v = JSON.parse(fs.readFileSync(p, 'utf8').replace(/^\uFEFF/, '')), why = Garage.check(v, id); if (Object.hasOwn(cars, id)) why.unshift('trùng tên file với xe đã có, hãy đổi tên file');
        if (why.length) bad.push({ file, why }); else cars[id] = v;
      } catch (e) { bad.push({ file, why: [e instanceof SyntaxError ? 'không phải JSON hợp lệ: ' + e.message : e.message] }); }
    }
  }
  garage = { cars, bad }; if (bad.length) log('garage', JSON.stringify(bad));
}
const picks = () => Object.fromEntries(Object.entries(cfg.garage || {}).filter(([m, id]) => MOODS.some((x) => x[0] === m) && Object.hasOwn(garage.cars, id)));
const pushGarage = () => send('garage', { cars: garage.cars, picks: picks() });
function news() {                            // files come in bursts while they are being written
  clearTimeout(newsTimer); newsTimer = setTimeout(() => { openGarage(); pushGarage(); if (garageWin && !garageWin.isDestroyed()) garageWin.webContents.send('garage-news'); }, 400);
}
function watchGarage() { if (watcher || !garageWin) return; try { watcher = fs.watch(garageDir(), news); watcher.on('error', () => { watcher = null; }); } catch { /* no folder yet */ } }
function showGarage() {
  if (garageWin) { if (garageWin.isMinimized()) garageWin.restore(); return garageWin.focus(); }
  openGarage(); pushGarage();
  garageWin = new BrowserWindow({ width: 960, height: 760, minWidth: 700, minHeight: 540, title: 'Garage · Buddy Ride', backgroundColor: '#2b1d33', autoHideMenuBar: true, icon: path.join(__dirname, '../assets/icon.png'),
    webPreferences: { preload: path.join(__dirname, 'garage-preload.js'), sandbox: true, contextIsolation: true } });
  garageWin.removeMenu(); garageWin.webContents.setWindowOpenHandler(() => ({ action: 'deny' })); garageWin.webContents.on('will-navigate', (e) => e.preventDefault());
  garageWin.webContents.on('render-process-gone', (_e, d) => { if (quitting) return; note('garage gone: ' + d.reason); if (garageWin) garageWin.destroy(); });
  garageWin.on('closed', () => { garageWin = null; if (watcher) watcher.close(); watcher = null; });       // nothing of it stays in memory
  if (DEBUG) garageWin.webContents.on('console-message', (e) => console.log('[garage]', e.message));
  garageWin.loadFile(path.join(__dirname, 'garage-window.html')); watchGarage();
}

// ---------- tray --------------------------------------------------------------------------
function menu() {
  const auto = MOODS.find((m) => m[0] === detected);
  const tick = (label, key, fn) => ({ label, type: 'checkbox', checked: !!cfg[key], click: (i) => { cfg[key] = i.checked; save(); fn(); } });
  const items = [
    { label: track && playing ? `♪ ${track.title}`.slice(0, 48).replace(/&/g, '&&') : 'Chưa có nhạc', enabled: false },
    { type: 'separator' },
    { label: 'Hiện xe nhạc', type: 'checkbox', checked: shown, click: () => setShow(!shown) },
    { label: 'Garage: xem và chọn xe', click: showGarage },
    { label: 'Phong cách', submenu: [
      { label: 'Tự động' + (cfg.mood === 'auto' && auto && playing ? ` (${auto[1].replace(/&/g, '&&')})` : ''), type: 'radio', checked: cfg.mood === 'auto', click: () => setMood('auto') }, { type: 'separator' },
      ...MOODS.map(([id, label]) => ({ label: label.replace(/&/g, '&&'), type: 'radio', checked: cfg.mood === id, click: () => setMood(id) }))] },
    { label: 'Kích cỡ', submenu: SIZES.map(([v, label]) => ({ label, type: 'radio', checked: cfg.carSize === v, click: () => { cfg.carSize = v; save(); place(); } })) },
    { label: 'Bài này là... (nhớ luôn)', enabled: !!track, submenu: [
      { label: 'Để app tự chọn', type: 'radio', checked: !page(track).mine, click: () => setMine(null) }, { type: 'separator' },
      ...MOODS.map(([id, label]) => ({ label: label.replace(/&/g, '&&'), type: 'radio', checked: page(track).mine === id, click: () => setMine(id) }))] },
    { label: 'Độ trong suốt (Ctrl + lăn chuột trên xe)', submenu: SEE.map(([v, label]) => ({ label, type: 'radio', checked: v === SEE.reduce((a, [x]) => (Math.abs(x - cfg.see) < Math.abs(a - cfg.see) ? x : a), 1), click: () => { setSee(v); send('see', v); } })) },
    tick('Chạy qua lại trên màn hình', 'cruise', place),
    { label: 'Đưa về góc phải', click: () => { cfg.carPos = null; save(); place(); } },
    { type: 'separator' },
    tick('Tự ẩn khi tắt nhạc', 'autoHide', refresh),
    tick('Tra thể loại và lời bài hát trên mạng', 'online', () => track && identify(track)),
  ];
  if (app.isPackaged) items.push({ label: 'Mở cùng Windows', type: 'checkbox', checked: app.getLoginItemSettings().openAtLogin, click: (i) => app.setLoginItemSettings({ openAtLogin: i.checked }) });
  items.push({ type: 'separator' }, { label: 'Thoát', click: () => { quitting = true; app.quit(); } });
  return Menu.buildFromTemplate(items);
}
let seeTimer = null;
function setSee(v) { cfg.see = Math.min(1, Math.max(0.2, Number(v) || 1)); clearTimeout(seeTimer); seeTimer = setTimeout(() => { save(); updateTray(); }, 300); }
function setMood(m) { cfg.mood = m; save(); pushState(); updateTray(); }
function updateTray() {
  if (!tray) return;
  tray.setToolTip(playing && track ? `Buddy Ride: ${track.title}`.slice(0, 120) : 'Buddy Ride');
  tray.setContextMenu(menu());
}

// ---------- app ---------------------------------------------------------------------------
app.on('second-instance', () => setShow(true));
app.on('window-all-closed', () => {});
app.on('before-quit', () => { quitting = true; for (const t of [cruiseTimer, handTimer, dragging]) clearInterval(t); for (const t of [hideTimer, leaveTimer, newsTimer]) clearTimeout(t); if (media) media.kill(); });
app.whenReady().then(() => {
  try { cfg = { ...cfg, ...JSON.parse(fs.readFileSync(file(), 'utf8')) }; } catch { /* first run */ }
  cfg.show = true; openBook(); openGarage();
  // System sound only. The mandatory video track is our own window, never the screen, and is stopped at once.
  session.defaultSession.setDisplayMediaRequestHandler((req, cb) => cb({ video: req.frame, audio: 'loopback' }));
  tray = new Tray(nativeImage.createFromPath(path.join(__dirname, '../assets/tray.png')));
  tray.on('click', trayClick);
  if (DEBUG) app.emit('buddy-tray', tray);       // lets the tests click the icon
  createWindow(); updateTray(); watchMedia();
  for (const e of ['display-metrics-changed', 'display-removed']) screen.on(e, () => (shown ? place() : away()));

  ipcMain.on('solid', (_e, v) => { if (alive() && !dragging && !!v !== grab) { grab = !!v; win.setIgnoreMouseEvents(!grab); } });
  handTimer = setInterval(hand, 50);
  // the last 40 songs, as numbers only the chorus detector understands; never leaves this computer
  ipcMain.on('heard', (_e, v) => { try { const p = path.join(app.getPath('userData'), 'listening.jsonl'), old = fs.existsSync(p) ? fs.readFileSync(p, 'utf8').split('\n').filter(Boolean) : []; fs.writeFileSync(p, [...old.filter((l, i) => i < old.length - 1 || JSON.parse(l).title !== v.title), JSON.stringify({ at: new Date().toISOString(), ...v })].slice(-40).join('\n') + '\n'); } catch (e) { note('listening log: ' + e.message); } });
  ipcMain.on('over', () => { if (cfg.autoHide && !playing && mediaOk) { peekUntil = 0; clearTimeout(hideTimer); reveal(false); } });       // the last scene is over
  ipcMain.on('speed', (_e, v) => { speed = Math.min(120, Math.max(0, Number(v) || 0)); });
  cruiseTimer = setInterval(cruise, 33);
  // opened the way the tray icon does it: the car's own window never has the focus, and such a menu would not close on a click elsewhere
  ipcMain.on('menu', () => tray && tray.popUpContextMenu(menu()));
  ipcMain.on('mood', (_e, m) => { if (cfg.mood === 'auto' && MOODS.some((x) => x[0] === m)) { detected = m; log('mood', m, 'from sound'); updateTray(); } });
  ipcMain.on('see', (_e, v) => setSee(v));
  const now = () => (cfg.mood !== 'auto' ? cfg.mood : detected);
  ipcMain.handle('garage', () => ({ ...garage, picks: picks(), styles: MOODS, now: now() }));
  ipcMain.handle('garage-pick', (_e, mood, id) => {
    if (MOODS.some((m) => m[0] === mood) && Object.hasOwn(garage.cars, id)) { cfg.garage = { ...cfg.garage, [mood]: id }; if (id === mood) delete cfg.garage[mood]; save(); pushGarage(); }
    return picks();
  });
  ipcMain.handle('garage-folder', () => { try { fs.mkdirSync(garageDir(), { recursive: true }); } catch (e) { note('garage: ' + e.message); } watchGarage(); return shell.openPath(garageDir()); });
  ipcMain.on('drag', (_e, on) => {
    clearInterval(dragging); dragging = null;
    if (!alive()) return;
    if (!on) { const b = win.getBounds(); if (moved) { moved = false; cfg.carPos = { x: b.x, y: b.y }; save(); place(); } return; }
    const c = screen.getCursorScreenPoint(), b = win.getBounds(); moved = false;
    dragging = setInterval(() => {
      if (!alive()) return;
      const p = screen.getCursorScreenPoint();
      if (!moved && Math.hypot(p.x - c.x, p.y - c.y) < 5) return;
      moved = true; win.setBounds({ ...b, x: b.x + p.x - c.x, y: b.y + p.y - c.y });
    }, 16);
  });
});
let moved = false;
