import * as THREE from 'three';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { R, bakeEarth, makeEarth, makeStars, makeSun } from './earth.js';
import { makeTug, makeSat, makePlasma } from './craft.js';

const $ = s => document.querySelector(s), $$ = s => [...document.querySelectorAll(s)];
const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v)), lerp = (a, b, k) => a + (b - a) * k;
const ease = k => { k = clamp(k); return k * k * k * (k * (k * 6 - 15) + 10); }, seg = (t, a, b) => clamp((t - a) / (b - a));
const V = (x, y, z) => new THREE.Vector3(x, y, z), TAU = Math.PI * 2;
const narrow = () => innerWidth < 900;

/* ───────── Page: everything here works before (and without) the 3D ───────── */
const flight = $('.flight'), stage = $('.stage'), go = $('#go'), goText = go.textContent;
let pilot = 0; const END = 5;
const flightEnd = () => flight.offsetTop + flight.offsetHeight - stage.offsetHeight;
const abort = () => { if (pilot) { cancelAnimationFrame(pilot); pilot = 0; go.textContent = goText; } };
go.onclick = () => {
  if (pilot) return abort(); if (calm) return scrollTo(0, flightEnd());
  const from = scrollY, to = flightEnd(), t0 = performance.now(), dur = 38000 * (1 - from / to);
  (function fly(now) { const k = clamp((now - t0) / dur); scrollTo({ top: lerp(from, to, k), behavior: 'instant' }); if (k < 1) pilot = requestAnimationFrame(fly); else abort(); })(t0);
};
for (const ev of ['wheel', 'touchstart', 'keydown', 'pointerdown']) addEventListener(ev, e => { if (e.target !== go) abort(); }, { passive: true });

const caps = $$('.cap').map(el => ({ el, a: +el.dataset.in, b: +el.dataset.out }));
function captions(t) {
  for (const { el, a, b } of caps) { const o = Math.min(seg(t, a - .16, a), 1 - seg(t, b, b + .16)); el.style.opacity = o; el.style.visibility = o > .01 ? 'visible' : 'hidden'; if (!calm) el.style.translate = `0 ${(t < a ? 1 : -1) * (1 - o) * 24}px`; }
  const f = Math.round(lerp(4, 100, ease(seg(t, 2.72, 3.2)))); $('#fuel').textContent = f; $('#fuelbar').style.transform = `scaleX(${f / 100})`;
}

const parts = [
  ['claw', 'Docking arms', 'Three arms close on the launch ring. Nothing has to be fitted to your satellite in advance.', [2.3, .9, 3.2], [1.1, 0, 0]],
  ['eyes', 'Cameras and laser', 'They measure the gap and the spin many times a second, even in full shadow.', [2.7, 1.3, 1.9], [1.0, .55, 0]],
  ['tanks', 'Fuel tanks', 'One feeds the tug. The other is all for you.', [-2.0, 1.0, 2.9], [-.6, 0, 0]],
  ['wings', 'Solar wings', 'They fold flat for launch, then turn to follow the sun.', [4.4, 5.6, 7.2], [.2, 0, 0]],
  ['engine', 'Electric engines', 'Together they push about as hard as a few coins rest on your palm, for months without stopping.', [-4.6, .9, 2.8], [-1.6, 0, 0]]];
let picked = null;
$('#parts').innerHTML = parts.map(p => `<button type="button" data-k="${p[0]}" aria-pressed="false"><b>${p[1]}</b><span><i>${p[2]}</i></span></button>`).join('');
$('#parts').onclick = e => { const b = e.target.closest('button'); if (!b) return; picked = picked === b.dataset.k ? null : b.dataset.k; spinX = spinY = 0; $$('#parts button').forEach(x => x.setAttribute('aria-pressed', x.dataset.k === picked)); };
let spinX = 0, spinY = 0, held = null; const sv = $('#v-studio');
sv.onpointerdown = e => { held = [e.clientX, e.clientY]; sv.setPointerCapture(e.pointerId); };
sv.onpointermove = e => { if (!held) return; spinX += (e.clientX - held[0]) * .007; spinY = clamp(spinY + (e.clientY - held[1]) * .005, -.9, .9); held = [e.clientX, e.clientY]; };
sv.onpointerup = sv.onpointercancel = () => held = null;

const places = [['Space station', 420, 'The International Space Station lives about here, along with most crewed flights.'], ['Broadband', 550, 'Crowded with internet satellites, because being close keeps the delay short.'], ['Earth imaging', 700, 'Mapping satellites like it here. They pass over each place at the same local time.'], ['GPS', 20200, 'Navigation satellites sit here and lap the planet twice a day.'], ['Geostationary', 35786, 'It laps at the speed Earth turns, so it hangs over one spot on the equator.']];
const aIn = $('#alt'), LO = Math.log(300), HI = Math.log(40000); let km = 550, view = 550;
$('#chips').innerHTML = places.map((p, i) => `<button type="button" data-i="${i}">${p[0]}</button>`).join('');
const period = k => TAU * Math.sqrt((6371 + k) ** 3 / 398600.4418) / 60;
function setKm(k, slide) {
  km = k; if (slide) aIn.value = (Math.log(k) - LO) / (HI - LO) * 1000;
  const label = slide || k < 1000 ? Math.round(k) : Math.round(k / 10) * 10, m = Math.round(period(k));
  $('#oalt').textContent = label.toLocaleString('en') + ' km'; aIn.setAttribute('aria-valuetext', label + ' kilometres');
  $('#oper').textContent = m < 120 ? m + ' minutes' : `${Math.floor(m / 60)} h ${m % 60} min`; $('#ospd').textContent = (Math.round(Math.sqrt(398600.4418 / (6371 + k)) * 36) * 100).toLocaleString('en') + ' km/h';
  $('#olife').textContent = k < 450 ? 'About a year or two' : k < 620 ? 'About 5 to 25 years' : k < 900 ? 'Decades to centuries' : 'Effectively forever';
  const hit = places.findIndex(p => Math.abs(Math.log(p[1] / k)) < .035); $$('#chips button').forEach((b, i) => b.setAttribute('aria-pressed', i === hit));
  $('#owho').textContent = hit >= 0 ? places[hit][2] : k < 2000 ? 'Low Earth orbit. A tug can reach it soon after launch.' : k < 34000 ? 'Medium Earth orbit. Quiet, roomy, and a longer climb for the tug.' : 'High orbit. A dead satellite here never comes down by itself.';
}
aIn.oninput = () => setKm(Math.exp(lerp(LO, HI, aIn.value / 1000)));
$('#chips').onclick = e => { const b = e.target.closest('button'); if (b) setKm(places[b.dataset.i][1], true); }; setKm(550, true);

$('#rows').innerHTML = [['14 Feb 2027', 'Low orbit', '550 km', 2], ['9 Apr 2027', 'Sun-synchronous', '700 km', 1], ['22 May 2027', 'Geostationary', '35,786 km', 0], ['3 Jul 2027', 'Low orbit', '700 km', 4], ['18 Sep 2027', 'Geostationary', '35,786 km', 3]]
  .map(r => `<tr class="${r[3] ? '' : 'full'}"><td>${r[0]}</td><td>${r[1]}</td><td class="x">${r[2]}</td><td>${r[3] || 'Full'}</td><td>${r[3] ? `<a href="#contact" aria-label="Book ${r[0]}">Book</a>` : ''}</td></tr>`).join('');
$('#form').onsubmit = e => {
  e.preventDefault(); const bad = [...e.target.querySelectorAll('input')].filter(i => { const no = !i.value.trim() || !i.checkValidity(); i.setAttribute('aria-invalid', no); return no; });
  $('#msg').textContent = bad.length ? (bad[0].id === 'sat' ? 'Add your satellite’s name or number.' : 'Add an email we can reply to.') : 'That works. This is a concept site, so nothing was sent.'; if (bad.length) bad[0].focus();
};
// nav: hides on the way down below the mission, comes back on the way up, and darkens over light sections
const nav = $('#nav'); let py = 0;
addEventListener('scroll', () => { const y = scrollY, below = y > flightEnd() + 40; nav.classList.toggle('away', below && y > py); if (Math.abs(y - py) > 4) py = y; nav.classList.toggle('light', ['#tug', '#departures'].some(s => { const r = $(s).getBoundingClientRect(); return r.top < 40 && r.bottom > 40; })); }, { passive: true });

let T = 0; const goalT = () => END * clamp(-flight.getBoundingClientRect().top / (flight.offsetHeight - stage.offsetHeight));
const ptr = { x: 0, y: 0, mx: 0, my: 0 }; addEventListener('pointermove', e => { if (e.pointerType === 'mouse' && !calm) { ptr.x = e.clientX / innerWidth * 2 - 1; ptr.y = e.clientY / innerHeight * 2 - 1; } }, { passive: true });
function step(dt) {
  const g = goalT(); T = calm ? Math.round(g) : Math.abs(g - T) < .0004 ? g : lerp(T, g, 1 - Math.exp(-dt * 6));
  ptr.mx = lerp(ptr.mx, ptr.x, 1 - Math.exp(-dt * 2.5)); ptr.my = lerp(ptr.my, ptr.y, 1 - Math.exp(-dt * 2.5)); captions(T);
}

/* ───────── 3D ───────── */
async function world() {
  const renderer = new THREE.WebGLRenderer({ canvas: $('#gl'), antialias: true, powerPreference: 'high-performance' });
  renderer.toneMapping = THREE.ACESFilmicToneMapping; renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFShadowMap; renderer.setScissorTest(true); renderer.autoClear = true;
  let dpr = Math.min(devicePixelRatio || 1, 2); const size = () => { renderer.setPixelRatio(dpr); renderer.setSize(document.documentElement.clientWidth, innerHeight, false); };
  await document.fonts?.load('600 168px "Host Grotesk"').catch(() => {});
  renderer.setScissorTest(false); const maps = await bakeEarth(renderer, narrow()); renderer.setScissorTest(true);

  // what metal reflects in orbit: black sky, a small hard sun, a bright blue planet below
  const pm = new THREE.PMREMGenerator(renderer), es = new THREE.Scene();
  es.add(new THREE.Mesh(new THREE.SphereGeometry(10, 64, 32), new THREE.ShaderMaterial({ side: THREE.BackSide, vertexShader: 'varying vec3 d;void main(){d=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}', fragmentShader: `varying vec3 d;void main(){vec3 n=normalize(d);vec3 s=normalize(vec3(-.25,.55,.8));
    float e=smoothstep(-.30,-.38,n.y);vec3 c=vec3(.03,.032,.036)+e*mix(vec3(.10,.24,.52),vec3(.55,.62,.70),.5+.5*sin(n.x*9.+n.z*7.)*sin(n.z*13.-n.x*3.))*.9;c+=vec3(.3,.6,1.)*exp(-abs(n.y+.33)*40.)*.9;
    float q=max(dot(n,s),0.);c+=vec3(1.,.95,.88)*(smoothstep(.985,.995,q)*46.+pow(q,24.)*.9);c+=vec3(.8,.88,1.)*smoothstep(.90,.97,dot(n,normalize(vec3(.9,.25,-.5))))*1.1;gl_FragColor=vec4(c,1.);}` })));
  const envSpace = pm.fromScene(es, .01).texture, envStudio = pm.fromScene(new RoomEnvironment(), .03).texture;

  const cam = (fov = 30) => new THREE.PerspectiveCamera(fov, 1, .1, 6000);
  const aim = (c, r, ox, oy) => { c.aspect = r.width / r.height; c.setViewOffset(r.width, r.height, -ox * r.width, -oy * r.height, r.width, r.height); c.updateProjectionMatrix(); };
  const line = (pts, op, col = 0xffffff) => new THREE.Line(new THREE.BufferGeometry().setFromPoints(pts), new THREE.LineBasicMaterial({ color: col, transparent: true, opacity: op, depthWrite: false, toneMapped: false }));
  const arc = (r, n = 360) => Array.from({ length: n + 1 }, (_, i) => V(Math.sin(i / n * TAU) * r, Math.cos(i / n * TAU) * r, 0));
  const dot = s => { const c = document.createElement('canvas'); c.width = c.height = 64; const g = c.getContext('2d'), q = g.createRadialGradient(32, 32, 0, 32, 32, 32); q.addColorStop(0, '#fff'); q.addColorStop(.22, '#fff'); q.addColorStop(.3, 'rgba(255,255,255,.28)'); q.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = q; g.fillRect(0, 0, 64, 64); const o = new THREE.Sprite(new THREE.SpriteMaterial({ map: new THREE.CanvasTexture(c), transparent: true, depthWrite: false, sizeAttenuation: false, toneMapped: false })); o.scale.setScalar(s); o.renderOrder = 5; return o; };

  /* flight scene. Units are metres near the craft; Earth is a scaled-down globe far below. */
  const S = new THREE.Scene(), C = cam(); S.environment = envSpace;
  const earth = makeEarth(maps, narrow() ? 256 : 384), stars = makeStars(), sun = new THREE.DirectionalLight(0xfff4e6, 4.2), glow = new THREE.HemisphereLight(0x05070c, 0x6f9fe0, .9);
  sun.castShadow = true; sun.shadow.mapSize.set(2048, 2048); Object.assign(sun.shadow.camera, { left: -9, right: 9, top: 9, bottom: -9, near: 1, far: 60 }); sun.shadow.bias = -.0004; sun.shadow.normalBias = .02;
  const tug = makeTug(), sat = makeSat(), fire = makePlasma(), heat = new THREE.PointLight(0xff7a38, 0, 30, 1.6); heat.position.set(1.9, -.2, 1.6);
  const craft = new THREE.Group(); craft.add(tug.root, sat.root); fire.group.visible = false;
  const low = arc(326), high = arc(455), rings = new THREE.Group(), a0 = .55, sm = (326 + 455) / 2, ec = (455 - 326) / (455 + 326);
  const at = f => { const r = sm * (1 - ec * ec) / (1 + ec * Math.cos(f)), a = a0 - f; return V(Math.sin(a) * r, Math.cos(a) * r, 0); };
  const hop = line(Array.from({ length: 241 }, (_, i) => at(i / 240 * Math.PI)), .95), r1 = line(low, .32), r2 = line(high, .32), mk = dot(.022); rings.add(r1, r2, hop, mk); rings.position.y = -326;
  S.add(earth.group, stars, sun, sun.target, glow, craft, fire.group, heat, rings);
  // camera keys: position, target, sun direction, planet spin (which part of Earth is below)
  const K = [
    { p: V(3.3, 4.7, 13.0), g: V(.1, -.35, 0), s: V(-.35, .52, .78), e: [.95, .35, .5] },
    { p: V(-7.6, 5.6, 8.4), g: V(3.4, -.3, -.6), s: V(-.42, .50, .76), e: [1.15, .3, .5] },
    { p: V(3.9, 1.35, 4.3), g: V(1.7, -.02, 0), s: V(-.30, .55, .78), e: [1.3, .28, .5] },
    { p: V(-1.8, 7.4, 15.6), g: V(1.7, -.3, 0), s: V(-.25, .58, .77), e: [1.45, .25, .5] },
    { p: V(330, 430, 1330), g: V(0, -326, 0), s: V(-.62, .42, .66), e: [1.75, -1.2, .35] },
    { p: V(8.5, 2.7, 12.5), g: V(-2.6, -.5, 0), s: V(-.88, -.17, -.44), e: [2.6, .1, .3] }];
  const kd = K.map(k => { const d = k.p.clone().sub(k.g), l = d.length(); return { d: d.divideScalar(l), l }; });
  const OX = [.235, .09, .14, .15, .2, .17], dirV = V(), tgt = V(), sd = V(), side = V(), UP = V(0, 1, 0);
  function flightView(r, time) {
    const i = Math.min(4, Math.floor(T)), k = ease(clamp((T - i - .12) / .76)), A = K[i], B = K[i + 1], l0 = kd[i].l, l1 = kd[i + 1].l, mob = r.width < 900;
    const fit = mob ? lerp(1.55, 2.15, seg(T, 3.2, 3.9) - seg(T, 4.2, 4.8)) : Math.max(1, 1.55 / (r.width / r.height)), len = Math.exp(lerp(Math.log(l0), Math.log(l1), k));
    const q = Math.abs(l1 - l0) > 200 ? (len - l0) / (l1 - l0) : k; // while pulling far out, the target follows the distance
    tgt.lerpVectors(A.g, B.g, q); dirV.lerpVectors(kd[i].d, kd[i + 1].d, k).normalize();
    side.crossVectors(UP, dirV).normalize(); const sway = calm ? 0 : Math.sin(time * .13) * .012;
    dirV.addScaledVector(side, -ptr.mx * .05 + sway).addScaledVector(UP, ptr.my * .035).normalize();
    C.position.copy(tgt).addScaledVector(dirV, len * fit); C.up.set(lerp(-.10, .06, seg(T, 0, 2)) * (1 - seg(T, 3, 3.6)) + .16 * seg(T, 4.4, 4.9), 1, 0).normalize(); C.lookAt(tgt); aim(C, r, mob ? 0 : lerp(OX[i], OX[i + 1], k), mob ? -.16 : -.01);
    sd.lerpVectors(A.s, B.s, k).normalize(); sun.position.copy(sd).multiplyScalar(24).add(tgt.x > -50 && len < 60 ? V(1.6, 0, 0) : V(0, 0, 0)); sun.target.position.set(1.6, 0, 0);
    const drop = ease(seg(T, 4.2, 4.6)), retire = T > 4.45, far = len > 70;
    earth.group.position.y = -lerp(326, 309, drop); earth.spin.rotation.set(0, 0, 0); earth.spin.rotation.x = lerp(A.e[1], B.e[1], k) + .95; earth.spin.rotation.y = -lerp(A.e[0], B.e[0], k) - time * .0016 * !calm + 2.2;
    earth.u.sun.value.copy(sd); earth.u.lights.value = lerp(1, .22, seg(T, 4.3, 4.6)); earth.u.drift.value = calm ? 0 : time * .00004; earth.sync(); stars.position.copy(C.position); stars.material.uniforms.dpr.value = dpr;
    stars.visible = true; const day = 1 - seg(sd.y, .25, -.02) * (retire ? 1 : 0); sun.intensity = retire ? 4.2 * smooth(sd.y) : 4.2; S.environmentIntensity = lerp(.05, .95, day); glow.intensity = lerp(.03, .75, day);
    // the approach
    const gap = T < 1 ? lerp(46, 9.5, ease(seg(T, .1, 1))) : lerp(9.5, 0, 1 - Math.pow(1 - seg(T, 1.05, 1.95), 2.2)), docked = ease(seg(T, 1.86, 2.06));
    const bob = calm ? 0 : time; craft.rotation.set(Math.sin(bob * .21) * .012, 0, Math.sin(bob * .17) * .010);
    tug.root.visible = !far && !retire; sat.root.visible = !far; for (const w of tug.wings) w.rotation.z = -.42 + Math.sin(bob * .1) * .03; for (const a of tug.arms) a.rotation.z = lerp(.62, 0, docked);
    const thr = T < 1.2 ? .85 * (1 - seg(T, .95, 1.2)) : 0; tug.plume.uniforms.k.value = thr * (calm ? 1 : .94 + .06 * Math.sin(time * 40)); tug.glow.opacity = thr; tug.lamp.visible = calm || time % 1.6 < .14;
    if (!retire) { sat.root.position.set(3.01 + gap, gap * .012, -gap * .02); sat.root.rotation.set(gap * .035, gap * .012, gap * .02); for (const w of sat.wings) { w.rotation.z = -.3; w.rotation.y = 0; } }
    else { const w = calm ? 0 : time; sat.root.position.set(0, 0, 0); sat.root.rotation.set(.5 + Math.sin(w * .7) * .16, .5 + Math.sin(w * .5) * .12, -.32 + Math.sin(w * .9) * .10); sat.wings.forEach((g, n) => { g.rotation.y = (n ? -1 : 1) * .5; g.rotation.z = Math.sin(w * 6 + n) * .03; }); }
    const burn = retire ? seg(T, 4.5, 4.85) : 0; fire.group.visible = burn > 0 && !far; fire.u.k.value = burn; fire.u.time.value = calm ? 1 : time; heat.intensity = burn * (55 + (calm ? 0 : Math.sin(time * 31) * 6 + Math.sin(time * 17) * 6));
    // orbits
    const o = seg(len, 120, 700) * (retire ? 0 : 1), h = ease(seg(T, 3.66, 4.3)); rings.visible = o > 0; r1.material.opacity = .34 * o; r2.material.opacity = .34 * o; hop.material.opacity = .95 * o; mk.material.opacity = o; hop.geometry.setDrawRange(0, Math.max(2, Math.round(h * 241))); mk.position.copy(at(h * Math.PI));
    return [S, C, 0x000000];
  }
  const smooth = y => clamp((y + .08) / .2);

  /* studio */
  const S2 = new THREE.Scene(), C2 = cam(28), t2 = makeTug(); S2.environment = envStudio; S2.environmentIntensity = .62;
  const key = new THREE.DirectionalLight(0xffffff, 2.6), rim = new THREE.DirectionalLight(0xdfe9ff, 1.1); key.position.set(5, 9, 7); rim.position.set(-7, 3, -6); key.castShadow = true; key.shadow.mapSize.set(2048, 2048); Object.assign(key.shadow.camera, { left: -7, right: 7, top: 7, bottom: -7, near: 1, far: 40 }); key.shadow.bias = -.0004; key.shadow.normalBias = .02; key.shadow.radius = 11;
  const floor = new THREE.Mesh(new THREE.PlaneGeometry(60, 60), new THREE.ShadowMaterial({ opacity: .13 })); floor.rotation.x = -Math.PI / 2; floor.position.y = -2.1; floor.receiveShadow = true; const tt = new THREE.Group(); tt.add(t2.root); S2.add(tt, key, rim, floor);
  const home = [4.2, 4.6, 11.6], cp = V(...home), cg = V(0, 0, 0), live = { claw: 0, eyes: 0, wings: 0, engine: 0 }; let sx = 0, sy = 0, zoom = 1.08;
  function studioView(r, time, dt) {
    const p = parts.find(x => x[0] === picked), mob = innerWidth < 900, e = 1 - Math.exp(-dt * 3.2); cp.lerp(p ? V(...p[3]).add(V(...p[4]).multiplyScalar(.35)) : V(...home), e); cg.lerp(p ? V(...p[4]) : V(0, 0, 0), e);
    sx = lerp(sx, spinX, 1 - Math.exp(-dt * 10)); sy = lerp(sy, spinY, 1 - Math.exp(-dt * 10));
    const enter = calm ? 0 : (1 - ease(seg(innerHeight - r.top, 0, innerHeight * 1.05))) * -1.1; tt.rotation.y = sx + enter + (calm || p ? 0 : Math.sin(time * .22) * .16); tt.rotation.x = sy * .6;
    for (const k in live) live[k] = lerp(live[k], +(picked === k), 1 - Math.exp(-dt * 4)); const w = calm ? 1 : time;
    for (const a of t2.arms) a.rotation.z = .16 + live.claw * (.28 + .34 * Math.sin(w * 1.5)); for (const g of t2.wings) g.rotation.z = -.34 + live.wings * Math.sin(w * .7) * .9; t2.plume.uniforms.k.value = live.engine; t2.glow.opacity = live.engine; t2.beam.uniforms.k.value = live.eyes * .8; t2.lamp.visible = w % 1.6 < .14;
    zoom = lerp(zoom, p ? (p[0] === 'wings' ? 1.35 : 1.75) : 1.08, e); C2.position.copy(cp).sub(cg).multiplyScalar(zoom * (mob ? 1.3 : 1)).add(cg); C2.lookAt(cg); aim(C2, r, mob ? 0 : .19, mob ? 0 : -.01); return [S2, C2, 0xe4e6e8];
  }

  /* orbit calculator */
  const S3 = new THREE.Scene(), C3 = cam(26), e3 = makeEarth(maps, 160), st3 = makeStars(1800), ring = line(arc(1), .7), m3 = dot(.03), eq = new THREE.Group(); eq.rotation.x = Math.PI / 2; eq.add(ring); S3.add(e3.group, st3, eq, m3); let ang = .6, day = 2;
  e3.u.sun.value.set(-.55, .38, .74).normalize();
  function orbitView(r, time, dt) {
    const mob = innerWidth < 900; view = calm ? km : Math.exp(lerp(Math.log(view), Math.log(km), 1 - Math.exp(-dt * 5))); if (!calm) { ang += dt * 10 / period(view) * TAU; day += dt * 10 / 1436.07 * TAU; }
    const O = 1, re = O * 6371 / (6371 + view); e3.group.scale.setScalar(re / R); e3.spin.rotation.y = day; e3.sync(); m3.position.set(Math.cos(ang) * O, 0, -Math.sin(ang) * O);
    C3.near = .05; C3.position.set(0, 2.5, 4.3).multiplyScalar(mob ? 1.12 : 1.06 * Math.max(1, 1.5 / (r.width / r.height))); C3.position.x += ptr.mx * .25; C3.lookAt(0, 0, 0); aim(C3, r, mob ? 0 : -.215, mob ? .02 : 0); st3.material.uniforms.dpr.value = dpr; return [S3, C3, 0x000000];
  }

  /* night side with the sun coming up */
  const S4 = new THREE.Scene(), C4 = cam(34), e4 = makeEarth(maps, narrow() ? 256 : 384), st4 = makeStars(), sn = makeSun(1500); S4.add(e4.group, st4, sn); e4.u.lights.value = 1.5;
  function nightView(r, time) {
    const mob = innerWidth < 900, k = calm ? 1 : ease(seg(innerHeight - r.top, 0, innerHeight * 1.2)); C4.position.set(0, R + 34, 0); C4.up.set(.16, 1, 0).normalize(); C4.lookAt(0 + ptr.mx * 14, R - 26 + ptr.my * 6, -160); aim(C4, r, mob ? -.05 : .2, mob ? .22 : .10);
    e4.spin.rotation.set(.62, 0, 0); e4.spin.rotation.y = -1.62 - (calm ? 0 : time * .0025); const el = -.468 + .03 * k; e4.u.sun.value.set(.10, Math.sin(el), -Math.cos(el)).normalize(); e4.sync(); st4.position.copy(C4.position); st4.material.uniforms.dpr.value = dpr;
    sn.position.copy(C4.position).addScaledVector(e4.u.sun.value, 2400); sn.quaternion.copy(C4.quaternion); return [S4, C4, 0x000000];
  }

  const views = [[stage, flightView], [sv, studioView], [$('#v-orbit'), orbitView], [$('#v-night'), nightView]];
  size(); addEventListener('resize', size);
  renderer.debug.checkShaderErrors = true;
  let slow = 0;
  return (time, dt) => {
    // drop resolution a notch if this device can't keep up
    slow = dt > .026 ? slow + 1 : Math.max(0, slow - .5); if (slow > 45 && dpr > 1) { dpr = Math.max(1, dpr - .35); slow = 0; size(); }
    for (const [el, fn] of views) {
      const r = el.getBoundingClientRect(); if (r.bottom <= 0 || r.top >= innerHeight) continue;
      const [s, c, bg] = fn(r, time, dt); renderer.setClearColor(bg, 1); renderer.setViewport(r.left, innerHeight - r.bottom, r.width, r.height); renderer.setScissor(r.left, innerHeight - r.bottom, r.width, r.height); renderer.render(s, c);
    }
  };
}

let render = null, last = performance.now();
const t0 = performance.now(); world().then(f => { document.body.dataset.load = Math.round(performance.now() - t0); render = f; render(performance.now() / 1000, .016); document.body.classList.add('ready'); }).catch(e => console.error('3D view unavailable:', e));
requestAnimationFrame(function loop(now) { const dt = Math.min(.06, Math.max(.001, (now - last) / 1000)); last = now; step(dt); render?.(calm ? 1 : now / 1000, dt); requestAnimationFrame(loop); });
