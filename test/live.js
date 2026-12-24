// npx electron test/live.js <outdir>  - runs the real app against quiet music played on this machine (~45 s)
const { app, BrowserWindow } = require('electron'), fs = require('fs'), path = require('path');
const out = path.resolve(process.argv[2]); process.env.BUDDY_DEBUG = '1';
app.setPath('userData', path.join(out, 'ud-live')); app.commandLine.appendSwitch('autoplay-policy', 'no-user-gesture-required');
const SR = 44100, sec = 60, bpm = 128, pcm = Buffer.alloc(SR * sec * 2), b = 60 / bpm;
for (let i = 0; i < SR * sec; i++) { const t = i / SR, k = t % b, h = t % (b / 2), v = 0.6 * Math.exp(-k * 20) * Math.sin(6.283 * (52 * k + 4 * (1 - Math.exp(-k * 40)))) + 0.15 * Math.exp(-h * 70) * (Math.random() * 2 - 1) + 0.08 * Math.sin(6.283 * [220, 262, 330, 294][Math.floor(t / b / 4) % 4] * t); pcm.writeInt16LE(Math.round(v * 30000), i * 2); }
const hd = Buffer.alloc(44); hd.write('RIFF'); hd.writeUInt32LE(36 + pcm.length, 4); hd.write('WAVEfmt ', 8); hd.writeUInt32LE(16, 16); hd.writeUInt16LE(1, 20); hd.writeUInt16LE(1, 22); hd.writeUInt32LE(SR, 24); hd.writeUInt32LE(SR * 2, 28); hd.writeUInt16LE(2, 32); hd.writeUInt16LE(16, 34); hd.write('data', 36); hd.writeUInt32LE(pcm.length, 40);
fs.writeFileSync(path.join(out, 'song.wav'), Buffer.concat([hd, pcm]));
fs.writeFileSync(path.join(out, 'player.html'), '<audio id=a src=song.wav></audio><script>function go(t,r){navigator.mediaSession.metadata=new MediaMetadata({title:t,artist:r});a.volume=0.02;return a.play()}</script>');
const cp = require('child_process'), { EventEmitter } = require('events'), realSpawn = cp.spawn; let emit;
cp.spawn = (exe, a, o) => { if (!/powershell/i.test(exe)) return realSpawn(exe, a, o); const p = new EventEmitter(); p.stdout = new EventEmitter(); p.stderr = new EventEmitter(); p.kill = () => {}; emit = (l) => p.stdout.emit('data', Buffer.from(JSON.stringify(l)).toString('base64') + '\n'); return p; };
const media = (title, artist, playing = true) => emit([{ app: 'test', title, artist, album: '', genres: '', playing, current: true }]);
require('../src/main.js');
const wait = (ms) => new Promise((r) => setTimeout(r, ms));
app.whenReady().then(async () => {
  await wait(1500);
  const band = BrowserWindow.getAllWindows()[0], shot = async (n) => fs.writeFileSync(path.join(out, n), (await band.webContents.capturePage()).toPNG());
  const p = new BrowserWindow({ show: false, webPreferences: { backgroundThrottling: false } }); await p.loadFile(path.join(out, 'player.html'));
  const go = async (t, r) => { await p.webContents.executeJavaScript(`go(${JSON.stringify(t)},${JSON.stringify(r)})`, true); media(t, r); };
  await go('Levels', 'Avicii'); await wait(5000); app.getAppMetrics(); console.log('T5 visible', band.isVisible(), JSON.stringify(band.getBounds())); await shot('live1.png');
  await wait(8000); await shot('live2.png');
  await go('Sầu Tím Thiệp Hồng', 'Quang Lê'); await wait(5000); await shot('live3.png');
  const c = app.getAppMetrics().map((m) => `${m.type}:${m.cpu.percentCPUUsage.toFixed(1)}%/${(m.memory.privateBytes / 1024) | 0}MB`); console.log('usage', c.join(' '));
  await p.webContents.executeJavaScript('a.pause()'); media('Sầu Tím Thiệp Hồng', 'Quang Lê', false); await wait(3000); console.log('paused, visible', band.isVisible());
  await wait(20500); console.log('after linger, visible', band.isVisible()); app.exit(0);
});
