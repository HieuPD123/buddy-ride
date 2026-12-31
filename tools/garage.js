// npm run garage [id ...]   checks garage/<id>.json (all of them without an id) and draws garage/preview/<id>.png
const fs = require('fs'), path = require('path'), Garage = require('../src/garage.js'), dir = path.join(__dirname, '../garage');
const { app, BrowserWindow } = require('electron');
const asked = process.argv.slice(2).filter((a) => !a.startsWith('-') && path.resolve(a) !== path.resolve(__filename)).map((a) => path.basename(a, '.json'));
const files = fs.readdirSync(dir).filter((f) => f.endsWith('.json')).map((f) => f.slice(0, -5)), ids = asked.length ? asked : files, good = [];
let failed = 0;
for (const id of ids) {
  let bad = [], v = null;
  if (!files.includes(id)) bad = [`chưa có file garage/${id}.json`];
  else try { v = JSON.parse(fs.readFileSync(path.join(dir, id + '.json'), 'utf8')); bad = Garage.check(v, id); } catch (e) { bad = ['không phải JSON hợp lệ: ' + e.message]; }
  if (bad.length) { failed++; console.log(`LỖI ${id}\n` + bad.map((b) => '  - ' + b).join('\n')); } else good.push([id, v]);
}
async function draw() {
  const win = new BrowserWindow({ show: false, width: 400, height: 300, webPreferences: { offscreen: true, sandbox: true } });
  await win.loadFile(path.join(__dirname, 'garage.html')); fs.mkdirSync(path.join(dir, 'preview'), { recursive: true });
  for (const [id, v] of good) {
    const url = await win.webContents.executeJavaScript(`picture(${JSON.stringify(v)}, ${JSON.stringify((v.for || [])[0] || 'pop')})`);
    fs.writeFileSync(path.join(dir, 'preview', id + '.png'), Buffer.from(url.split(',')[1], 'base64')); console.log(`ok   ${id}  garage/preview/${id}.png`);
  }
}
app.disableHardwareAcceleration();
app.setPath('userData', path.join(app.getPath('temp'), 'buddy-ride-garage'));
app.whenReady().then(draw).catch((e) => { failed++; console.log('LỖI khi vẽ: ' + (e.stack || e)); }).then(() => app.exit(failed ? 1 : 0));
