import * as THREE from 'three';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import * as D from './docs.js';
import { time as paperTime, paper, tex, sheet, studio, pile, stamp, mug, door, plane } from './props.js';

const $ = s => document.querySelector(s), $$ = s => [...document.querySelectorAll(s)];
const calm = matchMedia('(prefers-reduced-motion: reduce)').matches, narrow = () => innerWidth < 900;
const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v)), lerp = (a, b, k) => a + (b - a) * k, seg = (t, a, b) => clamp((t - a) / (b - a));
const ease = k => { k = clamp(k); return k * k * k * (k * (k * 6 - 15) + 10); }, soft = (dt, k) => 1 - Math.exp(-dt * k);
const V = (x, y, z) => new THREE.Vector3(x, y, z), E = (x, y, z) => new THREE.Quaternion().setFromEuler(new THREE.Euler(x, y, z));

/* ───────── Page logic: works with or without the 3D ───────── */
const flight = $('.flight'), stage = $('.stage'), END = 5; let T = 0;
const caps = $$('.cap').map(el => ({ el, a: +el.dataset.in, b: +el.dataset.out }));
const ptr = { x: 0, y: 0, mx: 0, my: 0, vx: 0, vy: 0 };
addEventListener('pointermove', e => { const x = e.clientX / innerWidth * 2 - 1, y = 1 - e.clientY / innerHeight * 2; ptr.vx += (x - ptr.x) * 9; ptr.vy += (y - ptr.y) * 6; ptr.x = x; ptr.y = y; }, { passive: true });
function step(dt) {
  const g = END * clamp(-flight.getBoundingClientRect().top / (flight.offsetHeight - stage.offsetHeight)); T = calm ? [0, 1.5, 2.6, 3.6, 5].reduce((a, b) => Math.abs(b - g) < Math.abs(a - g) ? b : a) : Math.abs(g - T) < .0004 ? g : lerp(T, g, soft(dt, 6));
  ptr.mx = lerp(ptr.mx, calm ? 0 : ptr.x, soft(dt, 3)); ptr.my = lerp(ptr.my, calm ? 0 : ptr.y, soft(dt, 3)); ptr.vx *= Math.exp(-dt * 5); ptr.vy *= Math.exp(-dt * 5);
  const on = T < .8 ? -1 : T < 1.85 ? 0 : T < 2.9 ? 1 : T < 4 ? 2 : 3; if (on !== stepOn) { stepOn = on; steps.forEach((b, i) => i === on ? b.setAttribute('aria-current', 'step') : b.removeAttribute('aria-current')); }
  for (const { el, a, b } of caps) { const o = Math.min(seg(T, a - .14, a), 1 - seg(T, b, b + .14)); el.style.opacity = o; el.style.visibility = o > .01 ? 'visible' : 'hidden'; if (!calm) el.style.translate = `0 ${(T < a ? 1 : -1) * (1 - o) * 26}px`; }
}
const steps = $$('#steps button'); let stepOn = -2;
$('#steps').onclick = e => { const b = e.target.closest('button'); if (b) scrollTo({ top: flight.offsetTop + b.dataset.t / END * (flight.offsetHeight - stage.offsetHeight), behavior: calm ? 'auto' : 'smooth' }); };
const nav = $('#nav'); let py = 0;
function onScroll() { const y = scrollY, below = y > flight.offsetHeight - innerHeight + 30; nav.classList.toggle('away', below && y > py + 1); py = y; nav.classList.toggle('white', ['.flight', '.start'].some(s => { const r = $(s).getBoundingClientRect(); return r.top < 40 && r.bottom > 40; })); }
addEventListener('scroll', onScroll, { passive: true }); onScroll();

const QA = [
  { q: 'When does our lease end?', a: '30 September 2028. To renew, you need to give notice six months before that.', s: 'Lease agreement, page 3, clause 4.2', k: ['lease', 'rent', 'landlord', 'office', 'premises', 'renew'] },
  { q: 'What did we spend on freight in March?', a: '$2,316.40, across three deliveries.', s: 'Tri-County Freight, March 2026 statement', k: ['freight', 'delivery', 'deliveries', 'shipping', 'march', 'pallet', 'spend', 'transport'] },
  { q: 'Is anyone raising prices?', a: 'Corden Packaging is, by 6% from 1 February. Orders placed before then keep the old price.', s: 'Letter from Corden Packaging, 4 December 2026', k: ['price', 'prices', 'raising', 'increase', 'packaging', 'corden', 'rise'] },
  { q: 'What do we pay if we make a claim?', a: 'The first $2,500 of each claim.', s: 'Meridian Mutual policy, page 1', k: ['claim', 'insurance', 'policy', 'deductible', 'excess', 'cover', 'covered'] }];
let asked = 0, askedAt = -9;
$('#chips').innerHTML = QA.map((x, i) => `<button type="button" data-i="${i}">${x.q}</button>`).join('');
function answer(i) { if (i !== asked) askedAt = performance.now() / 1000; asked = i; $$('#chips button').forEach((b, j) => b.setAttribute('aria-pressed', j === i)); $('#ans').textContent = i < 0 ? 'That isn’t in these four documents.' : QA[i].a; $('#src').textContent = i < 0 ? 'Try asking about the lease, freight, prices or insurance.' : 'From: ' + QA[i].s; }
$('#chips').onclick = e => { const b = e.target.closest('button'); if (b) { $('#q').value = QA[b.dataset.i].q; answer(+b.dataset.i); } };
$('#askform').onsubmit = e => { e.preventDefault(); const w = ($('#q').value.trim() || $('#q').placeholder).toLowerCase().match(/[a-z]+/g) || []; const sc = QA.map(x => x.k.filter(k => w.includes(k)).length), m = Math.max(...sc); answer(m ? sc.indexOf(m) : -1); }; answer(0);

let press = null, inkKind = 'ok';
const hit = kind => { if (press) return; press = { t: performance.now() / 1000, kind, done: false }; $('#stamped').textContent = kind === 'ok' ? 'Approved. In the real thing, the payment would be scheduled now.' : 'Sent back. Foolscap would ask the supplier to fix it.'; };
$('#ok').onclick = () => hit('ok'); $('#no').onclick = () => hit('no');

const nIn = $('#n'); let pages = 0; const NICE = v => { const m = 10 ** (Math.floor(Math.log10(v)) - 1); return Math.round(v / m) * m; };
function pile_() {
  pages = NICE(Math.exp(lerp(Math.log(500), Math.log(60000), nIn.value / 1000))); const h = pages * .0001, cost = Math.min(pages, 2000) * .06 + clamp(pages - 2000, 0, 18000) * .045 + Math.max(0, pages - 20000) * .03, per = cost / pages;
  $('#pages').textContent = pages.toLocaleString('en') + ' pages a month'; nIn.setAttribute('aria-valuetext', pages + ' pages a month');
  $('#tall').textContent = `That’s ${h < 1 ? Math.round(h * 100) + ' cm' : h.toFixed(1) + ' m'} of paper, ` + (h < .13 ? 'about as tall as a coffee mug.' : h < .4 ? 'a few coffee mugs high.' : h < .9 ? 'up to your desk.' : h < 1.7 ? 'somewhere around your chest.' : h < 2.5 ? 'about as tall as a door.' : h < 4 ? 'well past the ceiling.' : 'up to an upstairs window.');
  $('#per').textContent = '$' + per.toFixed(3).replace(/0$/, ''); $('#price').textContent = '$' + Math.round(cost).toLocaleString('en');
} nIn.oninput = pile_; pile_();
let launch = 0; $('#form').onsubmit = e => { e.preventDefault(); const i = $('#mail'), ok = i.value.trim() && i.checkValidity(); i.setAttribute('aria-invalid', !ok); $('#msg').textContent = ok ? 'That works. This is a concept site, so nothing was sent.' : 'Add an email we can reply to.'; if (ok) launch = performance.now() / 1000; else i.focus(); };

/* ───────── 3D ───────── */
async function world() {
  const small = narrow(), R = new THREE.WebGLRenderer({ canvas: $('#gl'), antialias: true, powerPreference: 'high-performance' });
  R.toneMapping = THREE.NeutralToneMapping; R.shadowMap.enabled = true; R.shadowMap.type = THREE.PCFShadowMap; R.setScissorTest(true);
  let dpr = Math.min(devicePixelRatio || 1, 1.75); const size = () => { R.setPixelRatio(dpr); R.setSize(document.documentElement.clientWidth, innerHeight, false); };
  await document.fonts?.load('700 100px "Schibsted Grotesk"').catch(() => {});
  const env = new THREE.PMREMGenerator(R).fromScene(new RoomEnvironment(), .04).texture;
  const set = (col, o) => { const x = studio(col, { small, ...o }); x.s.environment = env; x.s.environmentIntensity = .5; return x; };
  const cam = fov => new THREE.PerspectiveCamera(fov, 1, .1, 200);
  const aim = (c, r, ox = 0, oy = 0) => { c.aspect = r.width / r.height; c.setViewOffset(r.width, r.height, -ox * r.width, -oy * r.height, r.width, r.height); c.updateProjectionMatrix(); };

  /* 1. the storm */
  const S = set(0x263a9e, { back: small ? -15 : -26 }), C = cam(30), N = small ? 260 : 420, COLS = small ? 13 : 21, ROWS = N / COLS;
  const lp = paper({ map: tex(D.atlas(small ? 512 : 1024), 8), loose: true }), geo = new THREE.PlaneGeometry(1, 1.414, 10, 14), loose = new THREE.InstancedMesh(geo, lp.m, N); loose.customDepthMaterial = lp.d; loose.castShadow = loose.receiveShadow = true; loose.frustumCulled = false;
  let sd = 3; const r = () => (sd = (sd * 16807) % 2147483647) / 2147483647, bend = new Float32Array(N * 4), cell = new Float32Array(N * 2);
  const P = Array.from({ length: N }, (_, i) => { bend.set([(r() - .5) * .5, (r() - .5) * .42, (r() - .5) * .35, r() * 6.28], i * 4); const d = Math.floor(r() * 8); cell.set([d % 4, d < 4 ? 1 : 0], i * 2); const col = Math.floor(i / ROWS), row = i % ROWS; return { th: r() * 6.28, r: .6 + 3.3 * Math.sqrt(r()), y: r() * 12, s: .6 + r() * .8, e: [r() * 6.28, r() * 6.28, r() * 6.28], w: [(r() - .5) * 1.5, (r() - .5) * 1.5, (r() - .5) * .9], col, row, j: r(), k: i % 3, n: Math.floor(i / 3), jx: (r() - .5) * .06, jz: (r() - .5) * .06, jr: (r() - .5) * .12, o: V(0, 0, 0), v: V(0, 0, 0), side: r() < .5 ? -1 : 1, sx: .15 + r() * 7.2, z: -5.5 + r() * 9 }; });
  geo.setAttribute('bend', new THREE.InstancedBufferAttribute(bend, 4)); geo.setAttribute('cell', new THREE.InstancedBufferAttribute(cell, 2)); const bend0 = bend.slice();
  const inv = sheet(D.invoice(small ? 1.3 : 2), [.05, .035, .02, 0]), po = sheet(D.order(small ? 1.2 : 1.8), [-.04, .05, -.02, 2]); inv.mark(0, 'from'); inv.mark(1, 'due'); inv.mark(2, 'total'); inv.ring('cell'); po.ring('cell'); S.s.add(loose, inv.o, po.o);
  const pos = V(), p2 = V(), q = new THREE.Quaternion(), q2 = new THREE.Quaternion(), eu = new THREE.Euler(), sc = V(), M = new THREE.Matrix4(), FLAT = E(-Math.PI / 2, 0, 0), look = V(), TILT = E(-1.30, 0, 0), pr = V(), calls = $$('#calls span'), files = $$('#files span');
  const tag = (el, v, rc, o, mid) => { el.style.opacity = o; if (o <= 0) return; pr.copy(v).project(C); el.style.transform = `translate(${(pr.x + 1) / 2 * rc.width}px,${(1 - pr.y) / 2 * rc.height}px) translate(${mid ? '-50%,0' : '6px,-50%'})`; };
  function story(rc, time, dt) {
    const mob = rc.width < 900, cx = 0, w = calm ? 2 : time, file = seg(T, 3.85, 4.75), scan = lerp(-1.5, COLS + 1.5, seg(T, 1.0, 1.55)), away = ease(seg(T, 1.6, 2.05)), a = mob ? .1 : .42, wx = mob ? -2.6 : -.5, ca = Math.cos(a), sa = Math.sin(a);
    lp.u.scan.value = T > .98 && T < 1.57 ? (mob ? wx + scan * .56 * ca : (scan - (COLS - 1) / 2) * .7) : -99; lp.u.dim.value = 1 - (mob ? 0 : .2 * seg(T, .5, .9) * (1 - seg(T, 3.9, 4.4))) - .42 * away * (1 - ease(seg(T, 3.8, 4.1))); lp.u.flutter.value = calm ? .3 : Math.max(.12, 1 - seg(T, .5, 1)) + Math.sin(Math.PI * file) * .7;
    const wind = calm ? 0 : clamp(Math.hypot(ptr.vx, ptr.vy), 0, 5), hx = ptr.x * 3.75 * rc.width / rc.height, hy = ptr.y * 3.75;
    for (let i = 0; i < N; i++) {
      const p = P[i], th = p.th + w * .26 * p.s, R0 = p.r * (mob ? .62 : 1), top = mob ? 8 : 6.5, bot = mob ? -1.6 : -5; let y = bot + ((p.y / 12 * (top - bot) - w * .34 * p.s) % (top - bot) + (top - bot)) % (top - bot);
      pos.set(cx + Math.cos(th) * R0, y, Math.sin(th) * R0 * 1.3 - 1.6); if (!mob) { // the fall parts around the headline, worked out in screen space so depth doesn't break it
        const Y = 4.9 - (p.y / 12 * 9.8 + w * .34 * p.s) % 9.8, n = clamp((3.5 - Math.abs(Y)) / 1.7), part = n * n * (3 - 2 * n), X = p.sx + Math.sin(w * .5 * p.s + p.th) * .15, d = (14 - p.z) / 14; y = Y; pos.set(p.side * lerp(X, 4.55 + X * .36, part) * d, Y * d, p.z); }
      eu.set(p.e[0] + w * p.w[0], p.e[1] + w * p.w[1], p.e[2] + w * p.w[2]); q.setFromEuler(eu); let s = .66 * (mob ? Math.min(1, (y - bot) * 2, (top - y) * 2) : clamp((4.9 - Math.abs(y)) * 3));
      const k = ease(seg(T, .36 + p.j * .28, .72 + p.j * .28));
      if (wind > .02 && k < 1) { const dx = pos.x + p.o.x - hx, dy = pos.y + p.o.y - hy, d = Math.hypot(dx, dy); if (d < 2.4) { const f = (1 - d / 2.4) * wind * dt * 9; p.v.x += ptr.vx * f * .5 + dx / (d + .1) * f * .5; p.v.y += ptr.vy * f * .5 + dy / (d + .1) * f * .5; p.v.z += f * .6; } }
      p.v.multiplyScalar(Math.exp(-dt * 1.6)).addScaledVector(p.o, -dt * 1.5); p.o.addScaledVector(p.v, dt); pos.add(p.o); eu.set(p.o.y * .7, p.o.x * .7, 0); q.multiply(q2.setFromEuler(eu));
      if (k > 0) { // the wall: pages line up face down, then turn over as they are read
        const U = p.col * .56, f = ease(clamp((scan - p.col) * .45)), z = -away * 3.4; p2.set(wx + U * ca + p.jx * .3, (p.row - (ROWS - 1) / 2) * .79 + (mob ? .9 : 0), 1.6 - U * sa + z + Math.sin(Math.PI * f) * .5); eu.set(p.jx * .4, a + Math.PI * (1 - f), p.jr * .14); q2.setFromEuler(eu); s = lerp(s, mob ? .5 : .62, k);
        if (!mob) { p2.set((p.col - (COLS - 1) / 2) * .7 + p.jx * .3, p.row * .96 - away * 24, .03 + Math.sin(Math.PI * f) * .5).applyQuaternion(TILT); p2.y -= 3.1; p2.z += 4; eu.set(p.jx * .3, Math.PI * (1 - f), p.jr * .14); q2.setFromEuler(eu).premultiply(TILT); }
        pos.lerp(p2, k); q.slerp(q2, k);
      }
      const g = ease(seg(file, p.n / (N / 3) * .62, p.n / (N / 3) * .62 + .38));
      if (g > 0) { p2.set((mob ? (p.k - 1) * 1.25 : (p.k - 1) * 3.3) + p.jx, -3.385 + p.n * .0125, (mob ? -.4 : .2) + p.jz); pos.lerp(p2, g); pos.y += Math.sin(Math.PI * g) * (1.3 + p.j * 1.6); pos.z += Math.sin(Math.PI * g) * 1.2; eu.set(-Math.PI / 2, 0, p.jr); q.slerp(q2.setFromEuler(eu), g); s = lerp(s, mob ? .98 : 1.6, g); }
      const fl = 1 - .93 * Math.max(g * g, k * .75 * (1 - g)); for (let j = 0; j < 3; j++) bend[i * 4 + j] = bend0[i * 4 + j] * fl;
      loose.setMatrixAt(i, M.compose(pos, q, sc.setScalar(Math.max(.001, s))));
    }
    loose.instanceMatrix.needsUpdate = true; geo.attributes.bend.needsUpdate = true;
    // close-ups
    const up = ease(seg(T, 1.6, 2.05)), two = ease(seg(T, 2.76, 3.1)), gone = ease(seg(T, 3.76, 4.12)), sway = calm ? 0 : Math.sin(time * .6) * .03; inv.o.visible = up > 0 && gone < 1; po.o.visible = two > 0 && gone < 1;
    const one = mob ? [0, .62, 6, 1.62] : [.34, .02, 6, 2.02], L = mob ? [-.465, .75, 6, .84] : [-2.32, -.12, 6, 1.9], Rr = mob ? [.465, .70, 6.1, .84] : [2.32, -.16, 6, 1.9], A = (o, f, t, k, ry, rz) => { o.position.set(lerp(f[0], t[0], k), lerp(f[1], t[1], k), lerp(f[2], t[2], k)); o.scale.setScalar(lerp(f[3], t[3], k)); o.rotation.set(-.03 + sway - ptr.my * .05, ry + ptr.mx * .10, rz); };
    A(inv.o, [.4, -3.4, 2, .6], one, up, .42 * (1 - up) - .10, -.02 + .015 * two); if (two > 0) { inv.o.position.lerp(p2.set(L[0], L[1], L[2]), two); inv.o.scale.setScalar(lerp(one[3], L[3], two)); } A(po.o, [6, -3, 3, 1.2], Rr, two, -.10 + (1 - two) * -1.1, .025 + (1 - two) * -.5);
    if (gone > 0) for (const o of [inv.o, po.o]) { o.position.lerp(p2.set(0, -3.2, .2), gone); o.position.y += Math.sin(gone * Math.PI) * 1.2; o.quaternion.slerp(FLAT, gone); o.scale.multiplyScalar(lerp(1, .55, gone)); }
    [[2.1, 2.24], [2.24, 2.36], [2.36, 2.5]].forEach(([a, b], i) => inv.u.hk.value[i] = seg(T, a, b)); inv.u.rk.value = seg(T, 3.2, 3.38); po.u.rk.value = seg(T, 3.34, 3.52);
    const d = ease(seg(T, 3.85, 4.6)), D0 = mob ? 1 : Math.max(1, 1.5 / (rc.width / rc.height)); C.position.set(ptr.mx * .35, lerp(.6, mob ? 5.2 : 3.6, d) + ptr.my * .25, 14 * lerp(1, D0, 1)); look.set(ptr.mx * .1, lerp(0, mob ? -3.0 : -1.4, d), 0); C.lookAt(look); aim(C, rc, 0, mob ? -.10 * d : 0); C.updateMatrixWorld();
    if (!mob) { inv.o.updateMatrixWorld(); const off = 1 - seg(T, 2.68, 2.8); [['from', 2.12], ['due', 2.24], ['total', 2.36]].forEach(([n, t], i) => { const m = inv.doc.marks[n]; tag(calls[i], inv.o.localToWorld(p2.set(.5, .707 - (m[1] + m[3] / 2) / 1000, 0)), rc, Math.min(seg(T, t, t + .1), off)); }); }
    files.forEach((el, i) => tag(el, p2.set((i - 1) * (mob ? 1.25 : 3.3), -3.4, mob ? .75 : 1.75), rc, seg(T, 4.72, 4.88), true)); return [S.s, C];
  }

  /* 2. ask the pile */
  const S2 = set(0xd9dde2, { floor: 0, back: -14, key: [-4, 8, 6], span: 6 }), C2 = cam(30), heap = pile(90, 1.5), docs = [D.lease(), D.freight(), D.prices(), D.policy()].map((d, i) => { const x = sheet(d, [.05 - i * .02, .04, .015, i]); x.mark(0, 'hit'); x.k = i ? 0 : 1; x.o.scale.setScalar(1.5); S2.s.add(x.o); return x; }), hx = 2.0; heap.set(.6); S2.s.add(heap.o); heap.o.position.x = hx; const top = sheet(D.invoice(1), [.02, .02, .01, 0]); top.o.rotation.set(-Math.PI / 2, 0, .06); top.o.position.set(hx, .607, 0); top.o.scale.setScalar(1.5); S2.s.add(top.o);
  function askView(rc, time, dt) {
    const mob = innerWidth < 900; docs.forEach((d, i) => { d.k = calm ? +(i === asked) : clamp(d.k + (i === asked ? 1 : -1) * dt / (i === asked ? 1.15 : .7)); const k = ease(d.k), out = ease(seg(k, 0, .45)), up = ease(seg(k, .3, 1)); d.o.visible = k > .001; const y = .14 + i * .11;
      d.o.position.set(hx + ptr.mx * .05 * up, lerp(y, 2.17, up), lerp(0, 2.3, out) - up * 1.1); d.o.rotation.set(lerp(-Math.PI / 2, -.10 + (calm ? 0 : Math.sin(time * .7) * .02), up) - ptr.my * .04 * up, ptr.mx * .10 * up - .10 * up, -.02 * up); d.o.scale.setScalar(lerp(1.5, 2.0, up)); d.u.hk.value[0] = seg(k, .86, 1) * (i === asked ? 1 : k); });
    C2.position.set(4.15 + ptr.mx * .2, 2.5, mob ? 16 : 9.6 * Math.max(1, 1.5 / (rc.width / rc.height))); C2.lookAt(mob ? hx : 4.15, mob ? 1.9 : 1.72, 0); if (mob) { C2.position.x = hx; C2.lookAt(hx, 2.05, 0); } aim(C2, rc, 0, mob ? -.27 : 0); return [S2.s, C2];
  }

  /* 3. the stamp */
  const S3 = set(0xffd91c, { floor: 0, back: -14, key: [-4, 7, 3], span: 5 }), C3 = cam(30), req = sheet(D.request(), [.012, .012, .006, 0]), st = stamp(), INK = { ok: tex(D.stampInk('APPROVED', '#1d3bb0')), no: tex(D.stampInk('SENT BACK', '#bb2317')) }; S3.sun.shadow.camera.updateProjectionMatrix();
  req.o.rotation.set(-Math.PI / 2, 0, .09); req.o.position.set(1.45, .02, .2); req.o.scale.setScalar(2.15); req.u.flutter.value = 0; req.u.ink.value = INK.ok; req.u.inkBox.value.set(.5, .20, .46, 0); st.scale.setScalar(1.12); S3.s.add(req.o, st); const under = pile(5, 2.15, 1); under.set(.012); under.o.position.set(1.45, 0, .2); under.o.rotation.y = .09;
  const DEF = V(0, -.424, 0), spot = DEF.clone(), ray = new THREE.Raycaster(), nd = new THREE.Vector2(), area = $('#approve'), want = V(3.05, 0, -.35), from = V(); let over = null, mouse = null, lift = 0; req.o.updateMatrixWorld();
  const place = e => { const b = area.getBoundingClientRect(); nd.set((e.clientX - b.left) / b.width * 2 - 1, 1 - (e.clientY - b.top) / b.height * 2); ray.setFromCamera(nd, C3); const h = ray.intersectObject(req.o)[0]; if (!h) return null; const p = req.o.worldToLocal(h.point.clone()); p.set(clamp(p.x, -.25, .25), clamp(p.y, -.58, .58), 0); return p; };
  area.addEventListener('pointermove', e => { mouse = e.pointerType === 'mouse' && !e.target.closest('.col') ? { clientX: e.clientX, clientY: e.clientY } : null; }); area.addEventListener('pointerleave', () => mouse = null);
  area.addEventListener('click', e => { if (e.target.closest('.col') || press) return; const p = place(e); if (p) { hit('ok'); press.at = p; } });
  function stampView(rc, time, dt) {
    const mob = innerWidth < 900, now = performance.now() / 1000, rest = mob ? V(1.95, 0, -1.8) : V(3.05, 0, -.35); over = mouse && !calm ? place(mouse) : null; let dn = 0;
    if (press) { const t = calm ? 9 : now - press.t; if (!press.go) { press.go = true; spot.copy(press.at || DEF); from.copy(st.position); }
      if (!press.done && t > .5) { press.done = true; inkKind = press.kind; req.u.ink.value = INK[inkKind]; req.u.inkBox.value.x = spot.x + .5; req.u.inkBox.value.y = spot.y / 1.414 + .5; req.u.inkK.value = 1; } if (!press.done) req.u.inkK.value *= Math.exp(-dt * 14);
      const g = req.o.localToWorld(p2.copy(spot)), k = ease(seg(t, 0, .32)); dn = ease(seg(t, .34, .5)) * (1 - ease(seg(t, .72, 1))); st.position.set(lerp(from.x, g.x, k), lerp(lerp(from.y, .95, k), .035, dn), lerp(from.z, g.z, k)); lift = 1; if (t > 1.05) press = null;
    } else { const h = !!over; if (h) { req.o.localToWorld(want.copy(over)); want.y = .55; } else { want.copy(rest); want.y = clamp(Math.hypot(st.position.x - rest.x, st.position.z - rest.z)) * .8; } st.position.lerp(want, soft(dt, h ? 12 : 5)); lift = lerp(lift, +h, soft(dt, 6)); }
    st.rotation.set(0, lerp(-.55, .265, lift), lift * -.07 * (1 - dn));
    const jolt = press && press.done ? Math.exp(-(now - press.t - .5) * 16) * .035 * !calm : 0; C3.position.set((mob ? 1.5 : .1) + ptr.mx * .3, 5.2 + ptr.my * .2 - jolt, mob ? 8.6 : 7.0 * Math.max(1, 1.5 / (rc.width / rc.height))); C3.lookAt(mob ? 1.5 : .1, .1 - jolt, .1); aim(C3, rc, 0, mob ? -.17 : 0); return [S3.s, C3];
  }

  /* 4. the pile, true to scale (metres) */
  const S4 = set(0xf2a7b8, { floor: 0, back: -14, key: [-4, 8, 6], span: 4 }), C4 = cam(28), tower = pile(170, .21, 1), cup = mug(), dr = door(), cap = sheet(D.invoice(1), [0, 0, 0, 0]); cap.u.flutter.value = 0; cap.o.rotation.x = -Math.PI / 2; cap.o.scale.setScalar(.21); S4.s.add(tower.o, cup, dr, cap.o); cup.rotation.y = -.5; let hh = .5; const key4 = V(-4, 8, 6).normalize();
  function pileView(rc, time, dt) {
    const mob = innerWidth < 900; hh = calm ? pages * .0001 : Math.exp(lerp(Math.log(hh), Math.log(pages * .0001), soft(dt, 5))); tower.set(hh, .012 * clamp(hh)); cap.o.position.set(Math.sin(4.2) * .012 * clamp(hh), hh + .0008, Math.cos(3.1) * .0072 * clamp(hh));
    const f = Math.max(.42, hh * 1.18), dist = f / (2 * Math.tan(.244)) * (mob ? 2.25 : 1.85); cup.position.set(-.19, 0, .10); dr.position.set(.86, 0, -.6); dr.rotation.y = -.25; { const k = ease(seg(hh, 1.25, 1.6)); dr.visible = k > 0; dr.scale.setScalar(Math.max(.001, k)); }
    const sh = S4.sun.shadow.camera, sp = Math.max(.45, hh * 1.05); if (Math.abs(sh.right - sp) > sp * .02) { sh.left = -sp; sh.right = sp; sh.top = sp; sh.bottom = -sp; sh.updateProjectionMatrix(); S4.sun.shadow.normalBias = .004 * sp; } S4.sun.target.position.set(.2, hh * .45, 0); S4.sun.position.copy(S4.sun.target.position).addScaledVector(key4, 14);
    C4.near = .02; const lx = mob ? -.05 : -.06 + ease(seg(hh, 1.2, 1.7)) * .45; C4.position.set(lx + ptr.mx * dist * .05 + dist * .10, hh * .5 + dist * .10, dist); C4.lookAt(lx, hh * .5, 0); aim(C4, rc, 0, mob ? -.24 : -.06); return [S4.s, C4];
  }

  /* 5. paper plane */
  const S5 = set(0x263a9e, { floor: -3.4, span: 8 }), C5 = cam(30), pl = plane(), hold = new THREE.Group(); hold.add(pl); S5.s.add(hold); pl.scale.setScalar(.95); const at = V(2.6, .4, 0), last = V(2.6, .4, 0), dirn = V(1, 0, 0), fwd = V(0, 0, 1);
  function planeView(rc, time, dt) {
    const mob = innerWidth < 900, now = performance.now() / 1000, l = launch ? now - launch : 9, cx = 0, w = calm ? 1 : time * .55; const g = p2.set(cx + Math.cos(w) * (mob ? 1.3 : 5.1) + ptr.mx * .4, mob ? 1.8 + Math.sin(w * 2) * .55 : .05 + Math.sin(w) * 2.35, mob ? Math.sin(w) * 2.2 - .5 : -.3);
    if (launch && l < 1.3) { at.x += dt * (4 + l * 26); at.y += dt * (2 + l * 9); at.z -= dt * 6; dirn.lerp(V(.85, .42, -.3), soft(dt, 6)).normalize(); } else { if (launch) { launch = 0; at.set(-14, 1, -2); } at.lerp(g, soft(dt, 1.8)); const v = at.clone().sub(last).divideScalar(dt); if (v.length() > .05) dirn.lerp(v.normalize(), soft(dt, 3)).normalize(); }
    const turn = Math.sin(w + 1.2) * .35; last.copy(at); hold.position.copy(at); hold.quaternion.setFromUnitVectors(fwd, dirn); const e = new THREE.Matrix4().lookAt(dirn, V(0, 0, 0), V(0, 1, 0)); hold.quaternion.setFromRotationMatrix(e); pl.rotation.z = turn;
    C5.position.set(ptr.mx * .3, 1.1, 14 * (mob ? 1.5 : 1)); C5.lookAt(0, -.2, 0); aim(C5, rc, 0, mob ? -.06 : 0); return [S5.s, C5];
  }

  const views = [[stage, story], [$('#ask'), askView], [$('#approve'), stampView], [$('#pricing'), pileView], [$('#start'), planeView]]; size(); addEventListener('resize', size); let slow = 0;
  // compile everything before the first frame so later sections don't hitch
  for (const [s, c] of [[S.s, C], [S2.s, C2], [S3.s, C3], [S4.s, C4], [S5.s, C5]]) R.compile(s, c);
  return (t, dt) => {
    paperTime.value = calm ? 1 : t; slow = dt > .026 ? slow + 1 : Math.max(0, slow - .5); if (slow > 45 && dpr > 1) { dpr = Math.max(1, dpr - .35); slow = 0; size(); }
    for (const [el, fn] of views) { const r = el.getBoundingClientRect(); if (r.bottom <= 0 || r.top >= innerHeight) continue; const [s, c] = fn(r, t, dt); R.setViewport(r.left, innerHeight - r.bottom, r.width, r.height); R.setScissor(r.left, innerHeight - r.bottom, r.width, r.height); R.render(s, c); }
  };
}
let render = null, prev = performance.now();
world().then(f => { render = f; render(performance.now() / 1000, .016); document.body.classList.add('ready'); }).catch(e => { console.error('3D view unavailable:', e); document.body.classList.add('flat'); });
requestAnimationFrame(function loop(now) { const dt = Math.min(.05, Math.max(.001, (now - prev) / 1000)); prev = now; step(dt); render?.(now / 1000, dt); requestAnimationFrame(loop); });
