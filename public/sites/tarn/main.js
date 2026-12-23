import * as THREE from 'three';
import { lens } from './lens.js';
import { U, sunAt, sunColor, skyMaker, dome } from './nature.js';
import { land, forest, rocks, sedge, lake, shore } from './lake.js';
import { house, FLOOR, UP } from './house.js';

const $ = s => document.querySelector(s), $$ = s => [...document.querySelectorAll(s)], calm = matchMedia('(prefers-reduced-motion: reduce)').matches, narrow = () => innerWidth <= 900;
const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v)), lerp = (a, b, k) => a + (b - a) * k, seg = (t, a, b) => clamp((t - a) / (b - a)), ease = k => { k = clamp(k); return k * k * k * (k * (k * 6 - 15) + 10); }, soft = (dt, k) => 1 - Math.exp(-dt * k), V = (x, y, z) => new THREE.Vector3(x, y, z);
const clock = h => { const m = Math.round(h * 60) % 1440, H = Math.floor(m / 60); return `${(H + 11) % 12 + 1}:${String(m % 60).padStart(2, '0')} ${H < 12 ? 'am' : 'pm'}`; };
const MONTH = 8.15, END = 5.6; // late September

/* ───────── The walk ───────── */
const walk = $('.walk'), stage = $('#stage'), ptr = { x: 0, y: 0, mx: 0, my: 0 }; let T = 0;
addEventListener('pointermove', e => { if (e.pointerType === 'mouse') { ptr.x = e.clientX / innerWidth * 2 - 1; ptr.y = 1 - e.clientY / innerHeight * 2; } }, { passive: true });
// scroll position → time of day. Past 24 is the next morning
const HOURS = [[0, 18.28], [.25, 18.36], [.95, 32.2], [1.45, 32.7], [2, 32.9], [2.5, 33.5], [3.05, 36.2], [3.4, 36.7], [4.15, 40.5], [4.5, 41.1], [5.25, 42.55], [END, 42.75]];
const hourAt = t => { let i = 0; while (i < HOURS.length - 2 && t > HOURS[i + 1][0]) i++; return lerp(HOURS[i][1], HOURS[i + 1][1], seg(t, HOURS[i][0], HOURS[i + 1][0])); };
// each leg: from, to, camera points, points looked at
const eye = FLOOR + 1.42, up = UP + 1.5;
const LEGS = [
  [0, .24, [[18.5, 1.5, 39], [17.6, 1.5, 37.4]], [[-1.6, 8.2, 0], [-1.6, 7.9, 0]]],
  [.24, .98, [[17.6, 1.5, 37.4], [17, 10, 32], [9, 30, 20], [-1.5, 41, 8]], [[-1.6, 7.9, 0], [0, 3.6, 0], [-.5, .9, .6], [-1.5, .9, 1.6]]],
  [.98, 1.42, [[-1.5, 41, 8], [-1.5, 39.5, 7.8]], [[-1.5, .9, 1.6], [-1.5, .9, 1.6]]],
  [1.42, 2.04, [[-1.5, 39.5, 7.8], [1.5, 16, 7], [4.8, 3.3, 4.2], [6, eye, 2.9]], [[-1.5, .9, 1.6], [6, .9, .2], [8.4, 1.2, -1.6], [9, 1.75, -3.4]]],
  [2.04, 2.5, [[6, eye, 2.9], [6.1, eye, 1.9]], [[9, 1.75, -3.4], [11.4, 1.7, -1.5]]],
  [2.5, 3.02, [[6.1, eye, 1.9], [5, eye, 1.7], [-1.9, eye, 3.35]], [[11.4, 1.7, -1.5], [13, 1.9, 6], [2.2, 1.62, -.9]]],
  [3.02, 3.36, [[-1.9, eye, 3.35], [-2.5, eye, 3]], [[2.2, 1.62, -.9], [2, 1.62, -1]]],
  [3.36, 4.2, [[-2.5, eye, 3], [-4.4, eye, .4], [-5, eye + .02, -2.6], [-4.1, 2.75, -3.7], [-2.2, 4.1, -3.72], [-.9, 5.3, -3.5], [-.75, up, -1.6], [-.8, up, 1.3]], [[2, 1.62, -1], [-3.6, 2, -4], [-3, 2.7, -3.8], [-1, 4, -3.72], [.6, 5.3, -3.6], [.2, 5.3, 0], [-.5, 5.0, 4], [.5, 4.9, 9]]],
  [4.2, 4.5, [[-.8, up, 1.3], [-.7, up, 2]], [[.5, 4.9, 9], [.4, 4.9, 9]]],
  [4.5, 5.3, [[-.7, up, 2], [-.9, up, 7], [1, 6.2, 15], [7, 5, 25], [9.2, 1.95, 23.4]], [[.4, 4.9, 9], [2, 5, 16], [12, 4.4, 24], [9, 4.6, 8], [1.6, 5.5, 0]]],
  [5.3, END, [[9.2, 1.95, 23.4], [9.2, 1.95, 21.8]], [[1.6, 5.5, 0], [1.4, 5.5, 0]]]
].map(([a, b, p, q]) => ({ a, b, line: p.length < 3, P: p.length < 3 ? new THREE.LineCurve3(...p.map(v => V(...v))) : new THREE.CatmullRomCurve3(p.map(v => V(...v)), false, 'centripetal'), Q: q.length < 3 ? new THREE.LineCurve3(...q.map(v => V(...v))) : new THREE.CatmullRomCurve3(q.map(v => V(...v)), false, 'centripetal') }));
const caps = $$('.cap').map(el => ({ el, a: +el.dataset.in, b: +el.dataset.out }));
const ROOMS = { living: { n: 'Living room', s: '51 m²', at: [7.9, 0], r: [4.9, -4.2, 6.1, 8.4], T: 2.1, p: [10, eye, .75], look: [3.6, 1.72, -2.5] }, kitchen: { n: 'Kitchen and table', s: '89 m²', at: [-.2, .1], r: [-5.9, -4.2, 10.6, 8.4], T: 3.1, p: [-3.9, eye, 3.5], look: [2.4, 1.5, -1.8] }, study: { n: 'Study', s: '28 m²', at: [-9.85, -1.6], r: [-11, -4.2, 4.9, 2.9], p: [-10.5, eye, 3.7], look: [-9.4, 1.6, -2.4] }, bedroom: { n: 'Bedroom', s: 'Upstairs, 44 m²', at: [0, 6.6], r: [-3.3, 4.7, 6.6, 3.9], T: 4.3, p: [-2.6, up, 1.1], look: [1.3, 4.6, 5.4] }, terrace: { n: 'Terrace', s: '75 m²', at: [7.6, 6.2], r: [3.5, 4.7, 8.7, 3], p: [10.9, 2.3, 7.1], look: [1.5, 2.1, 1] }, jetty: { n: 'Jetty', s: '12 m long', at: [9.2, 10.6], r: [8.2, 7.8, 2, 5.4], T: 5.5, p: [9.2, 1.95, 18.6], look: [0, 3.5, 0] } };

/* floor plan used as a map: shows where you are, and takes you to a room */
const WALLS = 'M-15 -4.5H-6.05M-4.75 -4.5H11.2M-11.1 -4.5V1.2M5.3 -4.2V-1.4', GLASS = 'M-11.1 1.2V4.2H11V-4.2M-8.6 4.2V-1.2H-6V4.2M-11.3 4.5V7.7H12.2V4.5M8.2 7.7V13.2H10.2V7.7M-4.3 -3.2H-.6M-3.3 4.7V8.6H3.3V4.7';
const plan = (el, go) => { el.innerHTML = `<svg class="map" viewBox="-15.2 -5 27.6 18.4">${Object.entries(ROOMS).map(([k, r]) => `<rect class="r" data-k="${k}" x="${r.r[0]}" y="${r.r[1]}" width="${r.r[2]}" height="${r.r[3]}" role="button" tabindex="0" aria-pressed="false" aria-label="${r.n}"/>`).join('')}<path class="g" d="${GLASS}"/><path class="w" d="${WALLS}"/><g class="you"><path class="cone" d="M0 0L5 -2.7A5.7 5.7 0 0 1 5 2.7Z"/><circle class="me" r=".52"/></g></svg>`; const hit = e => { const k = e.target.dataset?.k; if (k) go(k); }; el.addEventListener('click', hit); el.addEventListener('keydown', e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); hit(e); } }); return el.querySelector('.you'); };
const box1 = document.createElement('div'); $('#where').append(box1); const scrollToT = t => scrollTo({ top: walk.offsetTop + t / END * (walk.offsetHeight - stage.offsetHeight), behavior: calm ? 'auto' : 'smooth' });
const you1 = plan(box1, k => ROOMS[k].T ? scrollToT(ROOMS[k].T) : ($('#try').scrollIntoView(), enter(k))); box1.querySelectorAll('rect').forEach(r => { r.removeAttribute('aria-pressed'); });
const labels = Object.values(ROOMS).filter(r => r.n !== 'Bedroom').map(r => { const s = document.createElement('span'); s.innerHTML = `${r.n}<small>${r.s}</small>`; $('#labels').append(s); return { s, r }; });

function step(dt) {
  const g = END * clamp(-walk.getBoundingClientRect().top / (walk.offsetHeight - stage.offsetHeight)); T = calm ? [0, 1.2, 2.2, 3.2, 4.35, END].reduce((a, b) => Math.abs(b - g) < Math.abs(a - g) ? b : a) : Math.abs(g - T) < .0004 ? g : lerp(T, g, soft(dt, 5));
  ptr.mx = lerp(ptr.mx, calm ? 0 : ptr.x, soft(dt, 2.5)); ptr.my = lerp(ptr.my, calm ? 0 : ptr.y, soft(dt, 2.5));
  for (const { el, a, b } of caps) { const o = Math.min(seg(T, a - .1, a), 1 - seg(T, b, b + .1)); el.style.opacity = o; el.style.visibility = o > .01 ? 'visible' : 'hidden'; if (!calm) el.style.translate = `0 ${(T < a ? 1 : -1) * (1 - o) * 22}px`; }
  $('#clock').textContent = clock(hourAt(T)); const box1 = $('#where'); box1.style.opacity = seg(T, 1.7, 1.95); box1.style.visibility = box1.style.opacity > .02 ? 'visible' : 'hidden';
  const w = $('#work'), k = clamp(-w.getBoundingClientRect().top / (w.offsetHeight - innerHeight)); drawing(k);
}
const nav = $('#nav'); let py = 0; addEventListener('scroll', () => { const y = scrollY; nav.classList.toggle('away', y > walk.offsetHeight - innerHeight + 30 && y > py + 1); py = y; const b = $('#work').getBoundingClientRect(); nav.classList.toggle('dark', b.top < 40 && b.bottom > 40); }, { passive: true });

/* ───────── The elevation, drawn line by line from the same measurements as the model ───────── */
const seq = (a, b, n, f) => Array.from({ length: n + 1 }, (_, i) => f(a + (b - a) * i / n)).join('');
const LINES = [
  [0, 'fat', 'M-24 0H24'], [0, 'thin', seq(0, 1, 26, k => { const x = -22 + 44 * ((k * 17.3) % 1), y = .4 + 3.4 * ((k * 7.7) % 1); return `M${x} ${y}h${1.4 + 2.6 * ((k * 5.1) % 1)}`; })], [0, 'thin', 'M-24 -1.1C-20 -1.5 -17 -.9 -13 -1M12.6 -1C16 -1.2 19 -1.8 24 -1.6'],
  [1, 'fat', 'M-11.9 -3.8H12.4V-3.5H-11.9Z'], [1, 'fat', 'M-3.3 -3.5V-6.76H3.3V-3.5'], [1, 'fat', 'M-11.3 -.82H12.2V-.3H-11.3Z'], [1, '', 'M-19 0V-3.5H-11.9'], [1, '', 'M-11.3 -.84V-3.5M11.3 -.84V-3.5'],
  [2, '', seq(-6, 11, 7, x => `M${x} -.9V-3.46`) + 'M-8.6 -.9V-3.46M-11 -.9V-3.46'], [2, '', 'M-3.06 -3.89V-6.4H3.06V-3.89ZM-1.02 -3.89V-6.4M1.02 -3.89V-6.4'], [2, 'thin', seq(-18.4, -11.6, 0, () => '') + seq(-.3, -3.3, 14, y => `M-19 ${y}H-11.4`)], [2, 'thin', seq(-10.4, 11.3, 7, x => `M${x} -.3V1.6M${x + .16} -.3V1.6`)], [2, 'thin', 'M-.4 -.9V-1.62H2.6V-.9M.7 -.9V-1.8H4.2V-.9M5 -.9V-3.4M7.2 -.9V-1.6H10.3V-.9M-4.3 -1.1L-.9 -3.4'], [2, 'thin', 'M-8 -.9V-2.2M-8 -2.2C-9.4 -2.6 -9 -4.3 -7.4 -4.6C-5.8 -4.3 -5.6 -2.7 -7 -2.2'],
  [2, 'thin', 'M-11.9 -7.9H12.4M-11.9 -7.6V-8.2M12.4 -7.6V-8.2M14.2 0V-6.76M13.9 0H14.5M13.9 -6.76H14.5']
];
const svg = $('#draw'); svg.innerHTML = LINES.map(([, c, d]) => `<path class="${c}" d="${d}" pathLength="1"/>`).join('') + '<text x=".2" y="-8.2" text-anchor="middle">24.3 m</text><text x="14.8" y="-3.2">6.8 m</text>'; const paths = [...svg.querySelectorAll('path')], texts = [...svg.querySelectorAll('text')], lis = $$('#stages li'), elev = $('#elev'); let wipe = 0;
paths.forEach((p, i) => { if (LINES[i][2].split('M').length > 3) p.style.strokeDasharray = '1.001'; });
function drawing(k) { const s = calm ? 4 : k * 4.25; paths.forEach((p, i) => { const g = LINES[i][0], n = LINES.filter(l => l[0] === g).length, j = i - LINES.findIndex(l => l[0] === g); p.style.strokeDashoffset = 1 - ease(seg(s, g + .02 + j / n * .45, g + .5 + j / n * .45)); }); texts.forEach(t => t.classList.toggle('on', s > 2.8)); wipe = calm ? .5 : ease(seg(s, 3.05, 3.95)); elev.style.setProperty('--w', wipe * 100 + '%'); const n = Math.min(3, Math.floor(s)); lis.forEach((l, i) => l.classList.toggle('on', calm && !narrow() || i === n)); }

/* ───────── Try the house ───────── */
const play = { room: 'living', next: null, blink: 1, h: 8.9, ch: 8.9, yaw: 0, pitch: 0, dy: 0, dp: 0, wall: 0, floor: 0 }, hourIn = $('#hour'), you2 = plan($('#pick'), k => enter(k));
function enter(k) { play.next = k; $$('#pick rect').forEach(r => r.setAttribute('aria-pressed', r.dataset.k === k)); $('#room').textContent = ROOMS[k].n; } enter('living'); play.next = null;
const setHour = () => { play.h = +hourIn.value; $('#hourT').textContent = clock(play.h); hourIn.setAttribute('aria-valuetext', clock(play.h)); }; hourIn.oninput = setHour; setHour();
{ const s = $('#try'); let g = null; s.addEventListener('pointerdown', e => { if (e.target.closest('.panel')) return; g = { x: e.clientX, y: e.clientY, a: play.yaw, b: play.pitch }; s.setPointerCapture(e.pointerId); }); s.addEventListener('pointermove', e => { if (!g) return; play.yaw = g.a + (e.clientX - g.x) / innerWidth * (narrow() ? 1.6 : 2.4); play.pitch = clamp(g.b + (e.clientY - g.y) / innerHeight * 1.1, -.45, .5); if (Math.abs(e.clientX - g.x) > 30) $('#hint').classList.add('off'); }); for (const n of ['pointerup', 'pointercancel']) s.addEventListener(n, () => g = null); }
$('#form').onsubmit = e => { e.preventDefault(); const a = $('#land'), m = $('#mail'), bad = !a.value.trim() ? a : !m.value.trim() || !m.checkValidity() ? m : null; [a, m].forEach(i => i.setAttribute('aria-invalid', i === bad)); $('#msg').textContent = bad === a ? 'Tell us roughly where the land is.' : bad ? 'Add an email we can reply to.' : 'That works. This is a concept site, so nothing was sent.'; bad?.focus(); };

/* ───────── 3D ───────── */
async function world() {
  const small = narrow(), R = new THREE.WebGLRenderer({ canvas: $('#gl'), antialias: false, powerPreference: 'high-performance' }); R.toneMapping = THREE.AgXToneMapping; R.shadowMap.enabled = true; R.shadowMap.type = THREE.PCFShadowMap; R.setScissorTest(true);
  let dpr = Math.min(devicePixelRatio || 1, small ? 1.35 : 1.2); const fit = () => { R.setPixelRatio(dpr); R.setSize(document.documentElement.clientWidth, innerHeight, false); }; fit();
  const S = new THREE.Scene(), shoot = lens(R), refl = { value: null }, W = lake(R, small), H = house(small, { refl }), L = H.L, mk = skyMaker(R), HK = [6.5, 7.6, 8.8, 10.4, 12.2, 14.2, 16.2, 17.4];
  S.add(dome(), land(small), forest(R, small), rocks(small), sedge(small ? 1300 : 3000), W.mesh, H.G); const baked = H.bake(HK.map(h => sunAt(h, MONTH).toArray())).catch(e => console.warn('Bounced light unavailable', e));
  const sun = new THREE.DirectionalLight(0xffffff, 1); sun.castShadow = true; sun.shadow.autoUpdate = false; sun.shadow.mapSize.setScalar(small ? 2048 : 4096); Object.assign(sun.shadow.camera, { left: -24, right: 24, top: 20, bottom: -20, near: 1, far: 150 }); sun.shadow.bias = -.0003; sun.shadow.normalBias = .035; sun.shadow.radius = 2; S.add(sun, sun.target); sun.target.position.set(0, 2, 2);
  const col = new THREE.Color(), MOON = V(-.45, .62, .62).normalize(), dusky = new THREE.Color(.22, .20, .24); let seen = '';

  // set everything to one moment. inside: how far the camera is indoors, so the exposure can open up like an eye
  function moment(sky, hour, { inside = 0, mist = .25, cut = 99, cloud = .34, dim = 1 } = {}) {
    const h = hour % 24, d = sunAt(h, MONTH), el = d.y; sky.update(d); sunColor(d, col); const night = 1 - seg(el, -.16, -.01), dusk = 1 - seg(el, -.02, .32), day = seg(el, -.03, .12);
    U.sunDir.value.copy(d); U.sunCol.value.copy(col); U.skyTex.value = sky.tex; refl.value = sky.refl; U.night.value = night; U.cloud.value = cloud; U.mist.value = mist; S.environment = sky.env; S.environmentIntensity = lerp(1.15, 1.5, dusk); U.amb.value.setRGB(.30, .40, .56).lerp(dusky, dusk).multiplyScalar(lerp(1, .05, night));
    if (el > -.012) { sun.color.copy(col); sun.position.copy(d).multiplyScalar(75); } else { sun.color.setRGB(.15, .20, .31).multiplyScalar(seg(el, -.012, -.12)); sun.position.copy(MOON).multiplyScalar(75); } sun.position.y += 2; sun.position.z += 2;
    let i = 0; while (i < HK.length - 2 && h > HK[i + 1]) i++; H.sun(i + seg(h, HK[i], HK[i + 1])); const lamps = 1 - ease(seg(el, -.05, .16)); U.ins.value = inside; H.lamps_(lerp(lamps, 1, .2 * inside)); L.cut.value = cut; L.open.value = 1 - seg(cut, 2.6, 6.5);
    R.toneMappingExposure = dim * lerp(lerp(3.1, 4.0, dusk), 4.9, night) * (1 + inside * day * 2.5 * (1 - .8 * L.open.value)) * (1 + .22 * L.open.value * day);
    const k = [d.x, d.y, d.z].map(v => v.toFixed(3)) + (el > -.012) + cut.toFixed(1); if (k !== seen) { seen = k; sun.shadow.needsUpdate = true; } return { night, dusk };
  }
  const cam = fov => new THREE.PerspectiveCamera(fov, 1, .08, 2600), aim = (c, r, ox = 0, oy = 0) => { c.aspect = r.width / r.height; c.setViewOffset(r.width, r.height, -ox * r.width, -oy * r.height, r.width, r.height); c.updateProjectionMatrix(); c.updateMatrixWorld(); };
  const indoors = p => Math.max(Math.min(seg(p.y, .9, 1.4), 1 - seg(p.y, 3.2, 4.2), seg(p.x, -11.6, -10.6), 1 - seg(p.x, 10.8, 11.8), 1 - seg(p.z, 3.6, 5.6), seg(p.z, -5, -4)), Math.min(seg(p.y, 3.4, 4.4), 1 - seg(p.y, 6.2, 7), seg(p.x, -3.6, -2.8), 1 - seg(p.x, 2.8, 3.6), 1 - seg(p.z, 7, 9.5)));
  const seeMap = (g, c, q) => g.setAttribute('transform', `translate(${clamp(c.position.x, -14, 12).toFixed(2)} ${clamp(c.position.z, -5, 13).toFixed(2)}) rotate(${(Math.atan2(q.z - c.position.z, q.x - c.position.x) * 57.296).toFixed(1)})`);

  /* the walk */
  const C = cam(36), sky1 = mk(), p = V(), q = V(), pr = V();
  function walkView(rc) {
    const g = LEGS.find(l => T <= l.b) ?? LEGS.at(-1), u = seg(T, g.a, g.b), k = g.line ? u : ease(u) * .85 + u * .15; g.P.getPoint(k, p); g.Q.getPoint(k, q); const mob = rc.width < rc.height, asp = rc.width / rc.height, inside = indoors(p), planK = seg(T, .5, .95) * (1 - seg(T, 1.42, 1.8)), far = (1 - inside) * (mob ? 1 : 0);
    C.position.copy(p); if (!mob && asp < 1.65) C.position.sub(q).multiplyScalar(1 + .9 * planK * (1.65 - asp)).add(q); if (mob) { C.position.x += 1.7 * planK; q.x += 1.7 * planK; const hero = 1 - seg(T, .24, .6), end = seg(T, 5, 5.3); C.position.sub(q).multiplyScalar(1 + .45 * hero + 1.2 * planK + .55 * end).add(q); if (hero || end) C.position.y = Math.max(1.4, Math.min(C.position.y, p.y + 40 * planK + 2)); }
    C.position.x += ptr.mx * lerp(.5, .07, inside); C.position.y += ptr.my * lerp(.22, .05, inside); if (p.y < 3) C.position.y = Math.max(C.position.y, 1.1); C.up.set(0, 1, 0); C.lookAt(q);
    C.fov = lerp(36, mob ? 74 : lerp(62, 54, seg(asp, 1.4, 2)), inside); const cut = lerp(8.2, 2.42, ease(seg(T, .52, .93))) , back = seg(T, 1.92, 2.12), c = T < .5 || back >= 1 ? 99 : T < 1.9 ? cut : lerp(2.42, 8.2, ease(back));
    const s = moment(sky1, hourAt(T), { inside, cut: c, dim: 1 + 1.1 * seg(T, .35, .6) * (1 - seg(hourAt(T), 28.5, 30.5)) * (T < 1 ? 1 : 0), mist: lerp(.55, .22, seg(T, 0, .3)) + .5 * seg(T, 4.9, 5.3) }); aim(C, rc, mob ? 0 : .13 * planK, mob ? -.03 * planK : 0); seeMap(you1, C, q);
    const lo = seg(T, .9, .98) * (1 - seg(T, 1.42, 1.5)); $('#labels').style.visibility = lo ? 'visible' : 'hidden'; if (lo) for (const { s: el, r } of labels) { pr.set(r.at[0], 1, r.at[1]).project(C); el.style.opacity = lo; el.style.transform = `translate(${(pr.x + 1) / 2 * rc.width}px,${(1 - pr.y) / 2 * rc.height}px) translate(-50%,-50%)`; } return [C, s];
  }

  /* your turn */
  const C2 = cam(58), sky2 = mk(), dir = V();
  function tryView(rc, dt) {
    if (play.next) { play.blink -= dt * 4.5; if (play.blink <= 0 || calm) { play.room = play.next; play.next = null; play.yaw = play.dy = play.pitch = play.dp = 0; play.blink = 0; } } else play.blink = Math.min(1, play.blink + dt * 2.6);
    const r = ROOMS[play.room], k = calm ? 1 : soft(dt, 7); play.dy = lerp(play.dy, play.yaw, k); play.dp = lerp(play.dp, play.pitch, k); play.ch = lerp(play.ch, play.h, calm ? 1 : soft(dt, 5)); C2.position.set(...r.p); q.set(...r.look); dir.copy(q).sub(C2.position); const D = dir.length(), a = Math.atan2(dir.z, dir.x) - play.dy, b = Math.asin(dir.y / D) + play.dp; q.set(Math.cos(a) * Math.cos(b), Math.sin(b), Math.sin(a) * Math.cos(b)).multiplyScalar(D).add(C2.position); C2.lookAt(q);
    const inside = Math.max(indoors(C2.position), play.room === 'terrace' ? .4 : 0), mob = rc.width < rc.height; C2.fov = mob ? 72 : lerp(46, 56, inside); aim(C2, rc, 0, mob ? -.16 : -.08); seeMap(you2, C2, q); return [C2, moment(sky2, play.ch, { inside, dim: ease(play.blink), mist: .22 })];
  }

  /* the finished elevation, lined up with the drawing */
  const C3 = cam(10), sky3 = mk(); function elevView(rc) { const sc = Math.max(rc.width / 42, rc.height / 14), D = 118; C3.position.set(0, 2.4, 6 + D); C3.lookAt(0, 2.4, 0); C3.fov = 2 * Math.atan(rc.height / sc / 2 / D) * 57.2958; aim(C3, rc); return [C3, moment(sky3, 16.6, { mist: .02 })]; }
  /* night */
  const C4 = cam(40), sky4 = mk(); function nightView(rc) { const mob = rc.width < rc.height; C4.position.set(-7 + ptr.mx * .5, 1.5 + ptr.my * .2, mob ? 52 : 36); C4.lookAt(mob ? 0 : -7, mob ? 7 : 7.4, 0); aim(C4, rc, 0, mob ? -.1 : 0); return [C4, moment(sky4, 18.95, { mist: .5, cloud: .1 })]; }

  /* walls and floors sweep across the house when you change them */
  const thumb = t => { const c = document.createElement('canvas'); c.width = c.height = 220; c.getContext('2d').drawImage(t.map.image, 0, 0, t.map.image.width * .55, t.map.image.width * .55, 0, 0, 220, 220); return c.toDataURL('image/jpeg', .85); };
  const swatch = (box, name, list, pick) => { box.insertAdjacentHTML('beforeend', list.map(([n, t], i) => `<label class="sw" for="${name}${i}"><input type="radio" name="${name}" id="${name}${i}" value="${i}" ${i ? '' : 'checked'}><i style="background-image:url(${thumb(t)})"></i>${n}</label>`).join('')); box.onchange = e => pick(+e.target.value); };
  const sweeps = { w: 1, f: 1 }; swatch($('#walls'), 'wall', [['Concrete', H.A.c], ['Burnt timber', H.A.k], ['Limestone', H.A.s]], i => { L.wA.value = play.wall; L.wB.value = play.wall = i; sweeps.w = 0; }); swatch($('#floors'), 'floor', [['Concrete', H.A.pol], ['Oak', H.A.oak]], i => { L.fA.value = play.floor; L.fB.value = play.floor = i; sweeps.f = 0; });

  /* touching the water */
  let live = null, lastDrop = 0; const ray = new THREE.Raycaster(), P0 = new THREE.Plane(V(0, 1, 0), 0), hit = V(), tap = (e, k) => { if (!live || calm) return; const { c, r } = live; ray.setFromCamera({ x: (e.clientX - r.left) / r.width * 2 - 1, y: 1 - (e.clientY - r.top) / r.height * 2 }, c); if (ray.ray.intersectPlane(P0, hit) && shore(hit.x, hit.z) < -.5 && hit.distanceTo(c.position) < 60 && !(hit.x > -11.5 && hit.x < 12.3 && hit.z < 7.8)) W.drop(hit.x, hit.z, k); };
  addEventListener('pointermove', e => { const n = performance.now(); if (e.pointerType !== 'mouse' || n - lastDrop < 170 || Math.hypot(e.movementX, e.movementY) < 3) return; lastDrop = n; tap(e, .55); }, { passive: true }); addEventListener('pointerdown', e => tap(e, 1.5), { passive: true });

  const views = [[stage, walkView], [$('#try'), tryView], [elev, elevView, () => wipe > .002], [$('#start'), nightView]]; addEventListener('resize', fit);
  const shot = ([c, s], x, y, w, h) => { W.reflect(S, c, w, h, []); shoot(S, c, x, y, w, h, s.night, s.dusk); };
  await baked;
  // draw each view once, tiny, so nothing has to compile while someone is scrolling
  { const cull = []; S.traverse(o => { if (o.isMesh && o.frustumCulled) { o.frustumCulled = false; cull.push(o); } }); const rc = { width: 1280, height: 800, left: 0, top: 0 }; for (const t of [1.2, 2.2, 4.3, 0]) { T = t; shot(walkView(rc), 0, 0, 32, 20); } shot(nightView(rc), 0, 0, 32, 20); cull.forEach(o => o.frustumCulled = true); }
  let slow = 0, nextDrop = 2;
  const api = (t, dt) => { U.uTime.value = calm ? 3 : t; slow = dt > .026 ? slow + 1 : Math.max(0, slow - .5); if (slow > 45 && dpr > .9) { dpr = Math.max(.9, dpr - .2); slow = 0; fit(); }
    if (!calm && t > nextDrop) { nextDrop = t + 2.5 + Math.random() * 4; W.drop(2 + Math.random() * 12, 11 + Math.random() * 14, .5); }
    sweeps.w = Math.min(1, sweeps.w + dt / 1.7); sweeps.f = Math.min(1, sweeps.f + dt / 1.7); L.sweep.value = lerp(-22, 16, ease(sweeps.w)); L.sweepF.value = lerp(-14, 16, ease(sweeps.f));
    for (const [el, fn, on] of views) { const r = el.getBoundingClientRect(); if (r.bottom <= 0 || r.top >= innerHeight || on && !on()) continue; const v = fn(r, dt); if (r.top < innerHeight * .5) live = { c: v[0], r }; shot(v, r.left, innerHeight - r.bottom, r.width, r.height); } };
  return api;
}
let render = null, prev = performance.now(); const t0 = prev;
world().then(f => { render = f; T = 0; render(performance.now() / 1000, .016); document.body.classList.add('ready'); document.body.dataset.load = Math.round(performance.now() - t0); }).catch(e => console.error('3D view unavailable:', e));
requestAnimationFrame(function loop(now) { const dt = Math.min(.05, Math.max(.001, (now - prev) / 1000)); prev = now; step(dt); render?.(now / 1000, dt); requestAnimationFrame(loop); });
