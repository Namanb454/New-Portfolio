import { lens } from './lens.js';
import * as THREE from 'three';
import { U, sunAt, sunColor, skyMaker, dome, land, grass, tree, woods, ground } from './nature.js';
import { house, PITCH } from './house.js';

const $ = s => document.querySelector(s), $$ = s => [...document.querySelectorAll(s)], calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v)), lerp = (a, b, k) => a + (b - a) * k, seg = (t, a, b) => clamp((t - a) / (b - a)), ease = k => { k = clamp(k); return k * k * k * (k * (k * 6 - 15) + 10); }, soft = (dt, k) => 1 - Math.exp(-dt * k), V = (x, y, z) => new THREE.Vector3(x, y, z), narrow = () => innerWidth < 900;
const MONTHS = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
const clock = h => { const m = Math.round(h * 60), H = Math.floor(m / 60) % 24; return `${(H + 11) % 12 + 1}:${String(m % 60).padStart(2, '0')} ${H < 12 ? 'am' : 'pm'}`; };

/* ───────── Page ───────── */
const flight = $('.flight'), stage = $('#stage'), END = 4.6; let T = 0; const ptr = { x: 0, y: 0, mx: 0, my: 0 };
addEventListener('pointermove', e => { if (e.pointerType === 'mouse') { ptr.x = e.clientX / innerWidth * 2 - 1; ptr.y = 1 - e.clientY / innerHeight * 2; } }, { passive: true });
const key = (K, t) => { let i = 0; while (i < K.length - 2 && t > K[i + 1][0]) i++; return [i, seg(t, K[i][0], K[i + 1][0])]; };
const HOURS = [[0, 6.5], [.35, 6.8], [1, 9], [1.4, 9.8], [2, 12], [2.45, 13], [2.95, 16.1], [3.35, 16.8], [3.85, 17.93], [4.05, 18.25], [4.45, 20], [END, 20.4]]; const hourAt = t => { const [i, k] = key(HOURS, t); return lerp(HOURS[i][1], HOURS[i + 1][1], k); };
const caps = $$('.cap').map(el => ({ el, a: +el.dataset.in, b: +el.dataset.out })), jump = $$('#day button'), path = $('#done'); let on = -1;
$('#day').onclick = e => { const b = e.target.closest('button'); if (b) scrollTo({ top: flight.offsetTop + b.dataset.t / END * (flight.offsetHeight - stage.offsetHeight), behavior: calm ? 'auto' : 'smooth' }); };
function step(dt) {
  const g = END * clamp(-flight.getBoundingClientRect().top / (flight.offsetHeight - stage.offsetHeight)); T = calm ? [0, 1.2, 2.2, 3.1, 4.6].reduce((a, b) => Math.abs(b - g) < Math.abs(a - g) ? b : a) : Math.abs(g - T) < .0004 ? g : lerp(T, g, soft(dt, 5.5));
  ptr.mx = lerp(ptr.mx, calm ? 0 : ptr.x, soft(dt, 2.5)); ptr.my = lerp(ptr.my, calm ? 0 : ptr.y, soft(dt, 2.5));
  for (const { el, a, b } of caps) { const o = Math.min(seg(T, a - .14, a), 1 - seg(T, b, b + .14)); el.style.opacity = o; el.style.visibility = o > .01 ? 'visible' : 'hidden'; if (!calm) el.style.translate = `0 ${(T < a ? 1 : -1) * (1 - o) * 24}px`; }
  const h = hourAt(T), k = seg(h, 6, 20.4), x = 10 + 380 * k; $('#clock').textContent = clock(h); path.style.strokeDasharray = `${k} 1`; $('#dot').setAttribute('cx', x); $('#dot').setAttribute('cy', (1 - k) ** 2 * 58 + 2 * k * (1 - k) * -46 + k * k * 58); $('#pct').textContent = Math.round(lerp(58, 96, seg(T, 2.75, 3.4))) + '%';
  const n = T < .6 ? 0 : T < 1.7 ? 1 : T < 2.7 ? 2 : T < 3.6 ? 3 : 4; if (n !== on) { on = n; jump.forEach((b, i) => i === n ? b.setAttribute('aria-current', 'step') : b.removeAttribute('aria-current')); }
}
const nav = $('#nav'); let py = 0; function onScroll() { const y = scrollY; nav.classList.toggle('away', y > flight.offsetHeight - innerHeight + 30 && y > py + 1); py = y; const b = $('#steps').getBoundingClientRect(); nav.classList.toggle('dark', b.top < 40 && b.bottom > 40); } addEventListener('scroll', onScroll, { passive: true });

// what 20 panels (8.6 kW) really make, from the sun's angle to a 35 degree south roof
const N0 = V(0, Math.cos(PITCH), Math.sin(PITCH)); const power = (h, m, c) => { const d = sunAt(h, m); if (d.y <= 0) return 0; const am = 1 / (d.y + .15 * Math.pow(Math.asin(d.y) * 57.3 + 3.885, -1.253)), I = 1.1 * Math.pow(.72, Math.pow(am, .678)), dif = .11 * Math.min(1, d.y * 3); return 8.6 * .86 * (I * Math.max(0, d.dot(N0)) * (1 - c) + dif * (1 + c * .9)); };
const play = { h: 15, m: 5, c: .25, ch: 15, cm: 5, cc: .25 }; const hourIn = $('#hour'), monthIn = $('#month');
function setPlay() {
  const cl = play.c > .5 ? .78 : 0, p = power(play.h, play.m, cl); let day = 0; for (let h = 3; h < 22; h += .25) day += power(h, play.m, cl) * .25; $('#kw').textContent = p.toFixed(1) + ' kW'; $('#hourT').textContent = clock(play.h); $('#monthT').textContent = MONTHS[Math.round(play.m)];
  $('#what').textContent = (p < .05 ? 'Nothing now. The battery takes over.' : p < .9 ? 'Enough for the fridge and lights.' : p < 2.6 ? 'Enough to boil a kettle.' : p < 5 ? 'Enough to run the oven and the washing.' : 'Enough for the whole house, with extra to store.') + ` ${Math.round(day)} kWh over the day.`; hourIn.value = play.h; monthIn.value = play.m; hourIn.setAttribute('aria-valuetext', clock(play.h)); monthIn.setAttribute('aria-valuetext', MONTHS[Math.round(play.m)]);
}
hourIn.oninput = () => { play.h = +hourIn.value; setPlay(); }; monthIn.oninput = () => { play.m = +monthIn.value; setPlay(); }; $$('.sky button').forEach(b => b.onclick = () => { play.c = +b.dataset.c; $$('.sky button').forEach(x => x.setAttribute('aria-pressed', x === b)); setPlay(); });
{ let g = null; const s = $('#sun'); s.addEventListener('pointerdown', e => { if (e.target.closest('.ctl')) return; g = { x: e.clientX, h: play.h }; s.setPointerCapture(e.pointerId); }); s.addEventListener('pointermove', e => { if (g) { play.h = clamp(g.h + (g.x - e.clientX) / innerWidth * -14, 4.5, 21); setPlay(); } }); for (const n of ['pointerup', 'pointercancel']) s.addEventListener(n, () => g = null); } setPlay();

let panels = 0; const bill = $('#bill'); function size() { const b = +bill.value, use = b / .17 * 12; panels = Math.min(20, Math.max(4, Math.round(use / 610))); const made = panels * 610, save = Math.min(made, use) * .17 * .92, cost = 3800 + panels * 780; $('#billT').textContent = '$' + b; $('#np').textContent = panels; $('#kwh').textContent = Math.round(made / 10) * 10 >= 1000 ? made.toLocaleString('en') + ' kWh' : made + ' kWh'; $('#save').textContent = '$' + (Math.round(save / 10) * 10).toLocaleString('en'); $('#pay').textContent = Math.round(cost / save) + ' years'; bill.setAttribute('aria-valuetext', `$${b} a month`); } bill.oninput = size; size();
$('#form').onsubmit = e => { e.preventDefault(); const a = $('#addr'), m = $('#mail'), bad = !a.value.trim() ? a : !m.value.trim() || !m.checkValidity() ? m : null; [a, m].forEach(i => i.setAttribute('aria-invalid', i === bad)); $('#msg').textContent = bad === a ? 'Add the address of the roof.' : bad ? 'Add an email we can reply to.' : 'That works. This is a concept site, so nothing was sent.'; bad?.focus(); };

/* ───────── 3D ───────── */
async function world() {
  const small = narrow(), R = new THREE.WebGLRenderer({ canvas: $('#gl'), antialias: false, powerPreference: 'high-performance' }); R.toneMapping = THREE.AgXToneMapping; R.shadowMap.enabled = true; R.shadowMap.type = THREE.PCFShadowMap; R.setScissorTest(true);
  let dpr = Math.min(devicePixelRatio || 1, small ? 1.5 : 1.35); const fit = () => { R.setPixelRatio(dpr); R.setSize(document.documentElement.clientWidth, innerHeight, false); };
  const S = new THREE.Scene(), shoot = lens(R), H = house(small), mk = skyMaker(R); S.add(H.G, dome(), land(), ...(small ? [grass(20000, 4, 25, 6, true), grass(9000, 24, 56, 4, false)] : [grass(46000, 4, 25, 8, true), grass(26000, 24, 60, 5, false)]));
  const put = (t, x, z, r = 0) => { t.position.set(x, ground(x, z), z); t.rotation.y = r; S.add(t); return t; }; const lf = small ? .4 : 1; put(tree(10.5, 34000 * lf), -8.6, -7.6); put(tree(8.6, 26000 * lf, 1.1), 9.8, -5.6, 1); put(tree(4.6, 11000 * lf, 1, .75), 9.2, 3.6, 2);
  for (const [x, z, h, r] of [[-7.6, -2.6, 2.3, 0], [7.3, 1.2, 2.0, 1], [7.5, -.4, 2.6, 2], [-7.9, -4.2, 2.9, 3]]) put(tree(h, 5200 * lf, 1.5, .42), x, z, r).position.y -= h * .3;
  put(tree(1.25, 1500 * lf, 1.5, .34), 1.9, 4.1).position.y = .7;
  S.add(woods(R, [() => tree(10, 17000), () => tree(10, 14000, .75), () => tree(10, 17000, 1.3), () => tree(10, 11000, 1)], small ? 560 : 1700));
  const sun = new THREE.DirectionalLight(0xffffff, 1); sun.castShadow = true; sun.shadow.autoUpdate = false; sun.shadow.mapSize.setScalar(small ? 2048 : 4096); Object.assign(sun.shadow.camera, { left: -17, right: 17, top: 15, bottom: -15, near: 1, far: 90 }); sun.shadow.bias = -.0004; sun.shadow.normalBias = .03; sun.shadow.radius = 2.5; S.add(sun, sun.target); sun.target.position.set(0, 2, 0);
  const col = new THREE.Color(), amb = new THREE.Color(), MOON = V(.5, .62, .6).normalize();
  // set the whole scene to a moment in time
  function moment(sky, dir, cloud) {
    sky.update(dir); const el = dir.y, night = 1 - seg(el, -.13, .0), lamps = 1 - ease(seg(el, -.05, .10)); sunColor(dir, col); const over = 1 - .86 * seg(cloud, .4, 1); U.sunDir.value.copy(dir); U.sunCol.value.copy(col).multiplyScalar(over); U.skyTex.value = sky.tex; U.night.value = night; U.cloud.value = cloud; S.environment = sky.env;
    const dusk = 1 - seg(el, -.02, .35); S.environmentIntensity = lerp(1.05, 1.5, dusk) * (cloud > .5 ? 1.1 : 1); U.amb.value.copy(amb.setRGB(.30, .40, .56)).lerp(new THREE.Color(.22, .20, .24), dusk).multiplyScalar(lerp(1, .05, night));
    if (el > -.012) { sun.color.copy(U.sunCol.value); sun.position.copy(dir).multiplyScalar(45); } else { sun.color.setRGB(.07, .10, .17).multiplyScalar(seg(el, -.012, -.12)); sun.position.copy(MOON).multiplyScalar(45); } sun.position.y += 2;
    H.setNight(lamps); R.toneMappingExposure = lerp(lerp(2.7, 3.7, dusk), 5, night) * (1 + .45 * seg(el, .12, .0) * (1 - night));
  }
  const cam = fov => new THREE.PerspectiveCamera(fov, 1, .1, 1200), aim = (c, r, ox = 0, oy = 0) => { c.aspect = r.width / r.height; c.setViewOffset(r.width, r.height, -ox * r.width, -oy * r.height, r.width, r.height); c.updateProjectionMatrix(); };
  const slots = Array.from({ length: H.n }, () => 0), tags = $$('#tags span'), pr = V(), q = V();

  /* the day */
  const C = cam(36), sky1 = mk(), K = small ? [[0, -20, 1.6, 12, .2, 4.6, -1, 0], [.35, -20, 1.6, 12, .2, 4.6, -1, 0], [1, -3, 13, 21, 0, 2.2, 0, 0], [1.45, 1, 13, 20, 0, 2.2, 0, 0], [2, -5.6, 7.6, 7.2, .6, 6.9, 2.5, -.1], [2.45, -5.2, 7.8, 7.5, .6, 6.9, 2.5, -.1], [2.95, -12.6, 1.9, 4.6, -6, .4, 1.6, 0], [3.35, -12.2, 1.9, 4.2, -6, .4, 1.6, 0], [3.85, 3, 2.6, 27, -.5, 1.5, 0, 0], [4.35, 16, 2.0, 22, -.5, 1, 0, 0], [END, 15, 2.0, 22, -.5, 1, 0, 0]]
    : [[0, -17.5, 1.35, 10.2, 1.2, 4.75, -1, 0], [.35, -16.8, 1.45, 10.6, 1.2, 4.7, -1, 0], [1, -5.5, 9.2, 13.2, -.6, 3.3, 1, 0], [1.45, -2, 9.8, 13.4, -.4, 3.3, 1, 0], [2, -4.0, 7.3, 5.2, .62, 7.15, 2.6, .12], [2.45, -3.6, 7.5, 5.6, .62, 7.15, 2.6, .12], [2.95, -11, 1.75, 5.6, -6, 1.85, 2.2, -.2], [3.35, -10.6, 1.7, 5.0, -6, 1.85, 2.2, -.2], [3.85, 4, 1.9, 19.5, -1, 4.4, -1, 0], [4.35, 14.2, 1.55, 14.2, -1.2, 4.7, -1, 0], [END, 13.6, 1.5, 13.8, -1.2, 4.7, -1, 0]];
  function dayView(rc, time) {
    const [i, u] = key(K, T), k = ease(u), a = K[i], b = K[i + 1], m = j => lerp(a[j], b[j], k); moment(sky1, sunAt(hourAt(T), 2.25), .3); const wide = small ? 1 : Math.max(1, 1.6 / (rc.width / rc.height));
    C.position.set(m(1), m(2), m(3)); q.set(m(4), m(5), m(6)); C.position.sub(q).multiplyScalar(wide).add(q); if (C.position.y < 1.2) C.position.y = 1.2; const bump = i === 7 ? Math.sin(Math.PI * k) * 6 : 0; C.position.x -= bump; C.position.z += bump * .6; C.position.x += ptr.mx * .35; C.position.y += ptr.my * .18; C.lookAt(q); aim(C, rc, m(7), small ? -.12 : 0);
    const lift = ease(seg(T, 1.55, 1.92)) * (1 - ease(seg(T, 2.5, 2.78))), open = ease(seg(T, 1.78, 2.1)) * (1 - ease(seg(T, 2.44, 2.62))); for (let j = 0; j < H.n; j++) H.setPanel(j, ease(seg(T, .42 + (j % 10) * .035 + (j >= 10 ? .22 : 0), .74 + (j % 10) * .035 + (j >= 10 ? .22 : 0))), j === H.HERO && lift > 0); H.rails.visible = T > .36; H.setBurst(lift, open); H.setBattery(lerp(.58, .96, seg(T, 2.75, 3.4)) * lerp(1, .8, seg(T, 3.6, 4.6)), time);
    C.updateMatrixWorld(); H.G.updateMatrixWorld(true); H.parts.forEach((p, j) => { const o = seg(T, 1.98 + j * .04, 2.08 + j * .04) * (1 - seg(T, 2.42, 2.5)); tags[j].style.opacity = o; if (o) { pr.set(.55, 0, small ? .2 : -.55); p.localToWorld(pr).project(C); tags[j].style.transform = `translate(${Math.min((pr.x + 1) / 2 * rc.width + 10, rc.width - tags[j].offsetWidth - 16)}px,${(1 - pr.y) / 2 * rc.height}px) translateY(-50%)`; } }); return C;
  }
  const allPanels = n => { for (let j = 0; j < H.n; j++) H.setPanel(j, n(j)); H.rails.visible = true; H.setBurst(0, 0); };

  /* drag the sun */
  const C2 = cam(36), sky2 = mk(); function sunView(rc, time, dt) { const p = play, k = calm ? 1 : soft(dt, 6); p.ch = lerp(p.ch, p.h, k); p.cm = lerp(p.cm, p.m, k); p.cc = lerp(p.cc, p.c, calm ? 1 : soft(dt, 2)); moment(sky2, sunAt(p.ch, p.cm), p.cc); allPanels(() => 1); H.setBattery(.7, time); const mob = narrow(), w = mob ? 1 : Math.max(1, 1.6 / (rc.width / rc.height)); C2.position.set((mob ? -9 : -9.5) * w + ptr.mx * .4, (mob ? 7 : 5.2) * w, (mob ? 27 : 17.5) * w); C2.lookAt(0, mob ? 2.2 : 3.2, 0); aim(C2, rc); return C2; }
  /* roof planner */
  const C3 = cam(34), sky3 = mk(), order = [4, 5, 3, 6, 2, 7, 1, 8, 0, 9].flatMap(c => [c, c + 10]); function roofView(rc, time, dt) { moment(sky3, sunAt(9.1, 4), .3); order.forEach((j, r) => slots[j] = calm ? +(r < panels) : clamp(slots[j] + (r < panels ? 1 : -1) * dt * 1.7)); allPanels(j => ease(slots[j])); H.setBattery(.7, time); const f = Math.max(1, 1.02 / (rc.width / rc.height)); C3.position.set(-6.4 * f + ptr.mx * .4, 3 + 10.6 * f, 1 + 16.4 * f); C3.lookAt(-.3, 3.4, 1.0); aim(C3, rc); return C3; }
  /* night */
  const C4 = cam(36), sky4 = mk(); function nightView(rc, time) { moment(sky4, sunAt(18.75, 2.25), .3); allPanels(() => 1); H.setBattery(.8, time); const mob = narrow(), w = mob ? 1.7 : Math.max(1, 1.6 / (rc.width / rc.height)); C4.position.set(-6 * w + ptr.mx * .4, 1.7, 21 * w); C4.lookAt(0, 6.2 * (mob ? 1.35 : 1), 0); aim(C4, rc); return C4; }

  const views = [[stage, dayView], [$('#sun'), sunView], [$('#roofview'), roofView], [$('#start'), nightView]]; fit(); addEventListener('resize', fit); let slow = 0, seen = '';
  // the shadow map is only redrawn when the sun or a panel has moved
  const draw = (c, x = 0, y = 0, w = 32, h = 20) => { const k = sun.position.toArray().map(v => v.toFixed(1)) + '|' + H.sig.toFixed(3); if (k !== seen) { seen = k; sun.shadow.needsUpdate = true; } shoot(S, c, x, y, w, h, U.night.value, 1 - seg(U.sunDir.value.y, .04, .3)); };
  // draw every scene once, tiny, so nothing has to compile while someone is scrolling
  { const cull = []; S.traverse(o => { if (o.isMesh && o.frustumCulled) { o.frustumCulled = false; cull.push(o); } }); const rc = { width: 1280, height: 800 }; for (const t of [0, .9, 2.2, 3.1, 4.6]) { T = t; draw(dayView(rc, 0)); } draw(sunView(rc, 0, .1)); draw(roofView(rc, 0, .1)); draw(nightView(rc, 0)); T = 0; cull.forEach(o => o.frustumCulled = true); }
  return (t, dt) => { U.uTime.value = calm ? 1 : t; slow = dt > .026 ? slow + 1 : Math.max(0, slow - .5); if (slow > 40 && dpr > 1.1) { dpr = Math.max(1.1, dpr - .3); slow = 0; fit(); }
    for (const [el, fn] of views) { const r = el.getBoundingClientRect(); if (r.bottom <= 0 || r.top >= innerHeight) continue; const c = fn(r, t, dt); draw(c, r.left, innerHeight - r.bottom, r.width, r.height); } };
}
let render = null, prev = performance.now(); const t0 = prev;
world().then(f => { render = f; render(performance.now() / 1000, .016); document.body.classList.add('ready'); document.body.dataset.load = Math.round(performance.now() - t0); }).catch(e => console.error('3D view unavailable:', e));
requestAnimationFrame(function loop(now) { const dt = Math.min(.05, Math.max(.001, (now - prev) / 1000)); prev = now; step(dt); render?.(now / 1000, dt); requestAnimationFrame(loop); });
