/* global garage, Garage, Showcase, SCENES, Car */
const $ = (id) => document.getElementById(id), stage = $('c'), show = new Showcase(stage);
let data = null, mood = 'pop', scene = 'dance';
const own = (m) => data.picks[m] || m;       // every style starts with a car of its own
const el = (tag, text, cls) => { const e = document.createElement(tag); if (text) e.textContent = text; if (cls) e.className = cls; return e; };

function fit() {                             // whole device pixels per art pixel, as on the desktop
  const room = $('stage').clientWidth - 24, dpr = devicePixelRatio, n = Math.max(1, Math.floor(Math.min(room / Car.W, innerHeight * 0.42 / Car.H) * dpr));
  stage.style.width = Car.W * n / dpr + 'px'; stage.style.height = Car.H * n / dpr + 'px';
}
const play = () => show.play(mood, data.cars[own(mood)] || data.cars[mood], scene);

function portrait(canvas, car) {             // the vehicle alone, standing still
  const s = new Showcase(canvas); s.band.car = car; s.band.buddy = () => {}; s.band.on = 0.6; s.band.eq = s.band.eq.map((_, i) => 0.3 + 0.1 * (i % 4)); s.band.frame(0.001);
}
function draw() {
  $('styles').replaceChildren(...data.styles.map(([id, label]) => {
    const b = el('button', label); b.append(el('small', (data.cars[own(id)] || data.cars[id]).name)); b.setAttribute('aria-pressed', id === mood);
    b.onclick = () => { mood = id; draw(); play(); $('list').scrollTop = 0; }; return b;
  }));
  $('scenes').replaceChildren(...SCENES.map(([id, label]) => { const b = el('button', label); b.setAttribute('aria-pressed', id === scene); b.onclick = () => { scene = id; draw(); play(); }; return b; }));
  const label = data.styles.find((s) => s[0] === mood)[1]; $('title').textContent = `Chọn xe cho ${label}`;
  // the style's own car first, then those made for it, then the rest
  const rank = (id) => (id === mood ? 0 : (data.cars[id].for || []).includes(mood) ? 1 : 2), ids = Object.keys(data.cars).sort((a, b) => rank(a) - rank(b));
  $('cars').replaceChildren(...ids.map((id) => {
    const car = data.cars[id], b = el('button'), c = el('canvas'); portrait(c, car);
    b.append(c, el('b', car.name), el('small', id === mood ? 'Xe gốc' : car.by ? `của ${car.by}` : '')); b.setAttribute('aria-pressed', id === own(mood)); b.title = car.name;
    b.onclick = async () => { const at = $('list').scrollTop; data.picks = await garage.pick(mood, id); draw(); $('list').scrollTop = at; play(); }; return b;
  }));
  $('bad').textContent = data.bad.map((b) => `${b.file} chưa dùng được:\n${b.why.map((w) => '  • ' + w).join('\n')}`).join('\n\n');
}
async function load(first) { data = await garage.open(); if (first && data.now) mood = data.now; draw(); play(); }
let last = 0;
function loop(t) {
  requestAnimationFrame(loop); if (t - last < 30) return;
  const dt = Math.min(0.1, (t - last) / 1000); last = t; if (data) show.frame(dt);
}
$('folder').onclick = () => garage.folder();
garage.onNews(() => load());
addEventListener('resize', fit); fit(); load(true).then(() => requestAnimationFrame(loop));
