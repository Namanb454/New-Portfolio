import * as THREE from 'three';
import { lens } from './lens.js';
import { player, PX, PZ } from './player.js';
import { room } from './room.js';
import { groove } from './groove.js';
import { sound, tune } from './sound.js';
import { RECORDS, FORMATS } from './data.js';
const $ = s => document.querySelector(s), $$ = s => [...document.querySelectorAll(s)], V = (x, y, z) => new THREE.Vector3(x, y, z);
const { min, max, sin, PI, abs } = Math, cl = (x, a = 0, b = 1) => min(b, max(a, x)), sm = (a, b, x) => { x = cl((x - a) / (b - a)); return x * x * (3 - 2 * x); }, mix = (a, b, k) => a + (b - a) * k, still = matchMedia('(prefers-reduced-motion:reduce)').matches, phone = () => innerWidth <= 900;
const el = (t, c, s) => { const e = document.createElement(t); if (c) e.className = c; if (s) e.textContent = s; return e; };

/* ---------- page parts that need no 3D ---------- */
const A = sound(), st = { cur: RECORDS[0], play: false, rpm: 100 / 3, next: null, mood: '', done: false }; let P = null, pick = () => {};
const caps = $$('.cap').map(e => ({ e, a: +e.dataset.in, b: +e.dataset.out })), walk = $('.walk'), nav = $('.nav');
const list = $('.list'), fill = () => { const q = $('#q').value.trim().toLowerCase().split(/\s+/).filter(Boolean); const r = RECORDS.filter(x => (!st.mood || x.mood === st.mood) && q.every(w => `${x.title} ${x.by} ${x.date} ${x.format} ${x.mood}`.toLowerCase().includes(w)));
  $('.count').textContent = r.length ? `${r.length} ${r.length === 1 ? 'recording' : 'recordings'}` : 'Nothing matches. Try a year, a format or a mood.'; list.replaceChildren(...r.map(x => { const l = el('li'), b = el('button'); b.type = 'button'; b.setAttribute('aria-pressed', x === st.cur); b.append(el('b', '', x.title), el('em', '', x.date), el('small', '', x.by), el('small', '', `${x.format}, ${x.mood.toLowerCase()}`)); b.onclick = () => pick(x); l.append(b); return l; })); };
$('#q').oninput = fill; ['Calm', 'Late night', 'Bright'].forEach(m => { const b = el('button', '', m); b.type = 'button'; b.setAttribute('aria-pressed', 'false'); b.onclick = () => { st.mood = st.mood === m ? '' : m; $$('.moods button').forEach(o => o.setAttribute('aria-pressed', o.textContent === st.mood)); fill(); }; $('.moods').append(b); }); fill();
FORMATS.forEach(([n, d], i) => { const l = el('li'), b = el('button'); b.type = 'button'; b.setAttribute('aria-expanded', !i); b.append(el('b', '', n), el('span', '', d)); const open = () => $$('.fl button').forEach(o => o.setAttribute('aria-expanded', o === b)); b.onclick = b.onfocus = open; b.onpointerenter = e => e.pointerType === 'mouse' && open(); l.append(b); $('.fl').append(l); const c = el('label'), k = el('input'); k.type = 'checkbox'; k.name = 'format'; k.value = n; c.append(k, el('span', '', n)); $('.chips').append(c); });

/* sound: made while the page is idle, played only when asked */
const tunes = {}, make = r => tunes[r.id] ??= tune(r.tune); let peaks = null; const useTune = async r => { const b = await make(r); if (st.cur !== r) return; A.load(b); const n = 480, d = b[0], w = Math.floor(d.length / n), p = new Float32Array(n); for (let i = 0; i < n; i++) { let m = 0; for (let k = 0; k < w; k += 7) m = max(m, abs(d[i * w + k])); p[i] = m; } peaks = p; drawWave(); };
const say = on => { $('.snd').setAttribute('aria-pressed', on); $('.snd .lbl').textContent = on ? 'Turn off sound' : 'Turn on sound'; $('.snd').setAttribute('aria-label', on ? 'Turn off sound' : 'Turn on sound'); $('.cplay').textContent = on && st.play ? 'Pause' : 'Play it'; $('.play').textContent = on && st.play ? 'Lift the needle' : 'Play the record'; };
const hear = async v => { st.play = v; if (v) { st.done = false; const w = A.toggle(true); await useTune(st.cur); await w; } else await A.toggle(false); say(v); }; say(false);
$('.snd').onclick = $('.cplay').onclick = $('.play').onclick = () => hear(!(A.on && st.play)).catch(() => { $('.snd .lbl').textContent = 'Sound isn’t available here'; });
$$('.speeds button').forEach(b => b.onclick = () => { st.rpm = +b.dataset.rpm; $$('.speeds button').forEach(o => o.setAttribute('aria-pressed', o === b)); });

/* before and after */
const wc = $('#wave'), mixI = $('#mix'); let mixV = .5; const drawWave = () => { const r = wc.getBoundingClientRect(), d = min(devicePixelRatio, 2), W = wc.width = r.width * d, H = wc.height = r.height * d, x = wc.getContext('2d'), n = Math.floor(r.width / 7), cut = mixV * W, m = H / 2; if (!W) return; let s = 5; const rnd = () => (s = (s * 16807) % 2147483647) / 2147483647;
  for (let i = 0; i < n; i++) { const X = (i + .5) * W / n, p = peaks ? peaks[Math.floor(i / n * peaks.length)] : .3 + .3 * abs(sin(i * .37) * sin(i * .11)), pop = rnd() < .09 ? .5 + rnd() * .5 : 0, k = X < cut ? min(1, p * .34 + .17 + rnd() * .15 + pop) : min(1, p * 1.12), h = max(3 * d, k * H * .47); x.fillStyle = X < cut ? '#4a0d08' : '#fff4dc'; x.beginPath(); x.roundRect(X - 2 * d, m - h, 4 * d, h * 2, 2 * d); x.fill(); }
  if (A.on && st.play) { x.fillStyle = '#ffd08a'; x.fillRect(A.pos * W - d, 0, 2 * d, H); } };
mixI.oninput = () => { mixV = mixI.value / 100; $('.handle').style.setProperty('--x', mixV * 100 + '%'); drawWave(); };
new ResizeObserver(drawWave).observe(wc);

/* form */
const amt = $('.amt input'), count = v => { const n = 10 ** (.7 + v / 100 * 3.6), k = 10 ** Math.floor(Math.log10(n)) / 2; return Math.round(n / k) * k; }; amt.oninput = () => { $('.amt output').textContent = count(+amt.value).toLocaleString('en') + (amt.value === '100' ? ' or more' : ''); }; amt.oninput();
$('form').onsubmit = e => { e.preventDefault(); const f = e.target, bad = [f.name, f.email].filter(i => { const ok = i.value.trim() && i.checkValidity(); i.setAttribute('aria-invalid', !ok); return !ok; }), m = $('.msg'); if (bad.length) { m.textContent = bad.includes(f.name) ? 'Please add your name' + (bad.length > 1 ? ' and a working email address.' : '.') : 'Please check your email address.'; bad[0].focus(); return; } m.textContent = `Thank you, ${f.name.value.trim().split(' ')[0]}. That was the last groove, so we’ve lifted the needle.`; st.done = true; if (A.on) setTimeout(() => hear(false), 1500); };

/* ---------- the room ---------- */
await Promise.all(['500', '600', '700'].map(w => document.fonts.load(`${w} 40px "Familjen Grotesk"`))).catch(() => {});
// shadows that start sharp and soften with distance; highlights held just above white so thin edges stay smooth
{ const C = THREE.ShaderChunk; C.opaque_fragment = 'outgoingLight=min(outgoingLight,vec3(4.));\n' + C.opaque_fragment; C.shadowmap_pars_fragment = C.shadowmap_pars_fragment.replace('#ifdef USE_SHADOWMAP', `#ifdef USE_SHADOWMAP
  float soft(sampler2D m,vec3 c){float ph=fract(52.9829189*fract(dot(gl_FragCoord.xy,vec2(.06711056,.00583715))))*6.2831,b=0.,n=0.;
   for(int i=0;i<8;i++){float r=sqrt((float(i)+.5)/8.)*.012,a=ph+float(i)*2.39996,d=unpackRGBAToDepth(texture2D(m,c.xy+vec2(cos(a),sin(a))*r));if(d<c.z){b+=d;n++;}}
   if(n<.5)return 1.;float w=clamp((c.z-b/n)*.055,.00035,.012),s=0.;for(int i=0;i<16;i++){float r=sqrt((float(i)+.5)/16.)*w,a=ph+float(i)*2.39996;s+=step(c.z,unpackRGBAToDepth(texture2D(m,c.xy+vec2(cos(a),sin(a))*r)));}return s/16.;}`)
  .replace('#if defined( SHADOWMAP_TYPE_PCF )', '#if defined( SHADOWMAP_TYPE_PCF )\nshadow=soft(shadowMap,shadowCoord.xyz);\n#elif 0'); }
let R; try { R = new THREE.WebGLRenderer({ canvas: $('#gl'), powerPreference: 'high-performance' }); } catch { document.body.classList.add('flat'); }
if (R) build();
function build() {
  R.toneMapping = THREE.AgXToneMapping; R.toneMappingExposure = 1.15; R.shadowMap.enabled = true; R.shadowMap.type = THREE.PCFShadowMap; R.shadowMap.autoUpdate = false;
  const S = new THREE.Scene(), C = new THREE.PerspectiveCamera(27, 1, .05, 80), shoot = lens(R); const res = [min(devicePixelRatio, phone() ? 1.5 : 1.6), min(devicePixelRatio, phone() ? 1.2 : 1)]; let deep = 0;
  const fit = () => { R.setPixelRatio(res[deep]); R.setSize(innerWidth, innerHeight, false); C.aspect = innerWidth / innerHeight; }; addEventListener('resize', fit); fit(); S.background = new THREE.Color(.012, .008, .006);
  const sun = new THREE.DirectionalLight(0xffc080, 12.5); sun.position.set(-17, 9.6, -5.2); sun.target.position.set(.4, 0, 0); sun.castShadow = true; sun.shadow.mapSize.setScalar(phone() ? 2048 : 4096); Object.assign(sun.shadow.camera, { left: -11, right: 11, top: 8, bottom: -8, near: 1, far: 36 }); sun.shadow.bias = -.0005; sun.shadow.normalBias = .02; S.add(sun, sun.target);
  P = player(R); const Q = room(R); S.add(P.G, Q.G); P.print(st.cur); P.set(0, 1.42, 0, 1);
  // the room lights itself: what the window and the sunlit desk throw back becomes the reflections and the fill
  { const pm = new THREE.PMREMGenerator(R); P.G.visible = false; S.position.set(0, -1.1, 0); for (let i = 0; i < 2; i++) { S.updateMatrixWorld(); R.shadowMap.needsUpdate = true; S.environment = pm.fromScene(S, .004, .1, 60).texture; } S.position.set(0, 0, 0); P.G.visible = true; S.updateMatrixWorld(); }
  const G = groove(S.environment), hot0 = Q.hot.color.clone();

  /* camera path: [progress, position, look, focus, blur, shift x, shift y] */
  const RAD = 1.2, tp = P.tip(RAD).clone(), T = (x, y, z) => [tp.x + x, tp.y + y, tp.z + z];
  const front = [[.9, 4.1, 10.4], [.1, -.1, -.1], [.2, .3, 1.2], 4.5, 0, -.15], over = [[-.62, 7.4, 2.5], [-.62, .3, -.08], [-.62, .33, .4], 4, -.235, 0], shelf = [[.2, 2.3, 9.5], [.2, 3.5, -6], [0, 3, -4.6], 5, 0, 0], arch = [[-2.2, 3.0, 9.2], [0, .3, 0], [-.2, .3, 1.2], 5, .27, -.03], end = [[3.3, 1.9, 5.6], [.35, .35, .1], [.4, .4, .9], 9, .2, -.05];
  const KEYS = [[0, ...front], [.07, ...front], [.135, T(2.5, 1.05, 2.45), T(-.05, -.02, -.3), T(0, 0, 0), 6, .12, -.12], [.235, T(1.9, .75, 2.2), T(-.05, .0, -.2), T(0, 0, 0), 7, .12, -.12], [.32, T(.16, .11, .34), T(0, .01, 0), T(0, 0, 0), 14, 0, 0], [.64, T(.16, .11, .34), T(0, .01, 0), T(0, 0, 0), 14, 0, 0], [.71, ...over], [.865, ...over], [.94, ...shelf], [1.0, ...shelf], [1.75, ...arch], [2, ...arch], [2.001, ...end], [4, ...end]].map(k => k.map(v => Array.isArray(v) ? V(...v) : v));
  const cam = { p: V(), l: V(), f: V(), b: 0, x: 0, y: 0 }, look = t => { let i = 0; while (i < KEYS.length - 2 && t > KEYS[i + 1][0]) i++; const a = KEYS[i], b = KEYS[i + 1], k = sm(a[0], b[0], t); cam.p.lerpVectors(a[1], b[1], k); cam.l.lerpVectors(a[2], b[2], k); cam.f.lerpVectors(a[3], b[3], k); cam.b = mix(a[4], b[4], k); cam.x = mix(a[5], b[5], k); cam.y = mix(a[6], b[6], k); return a; };

  /* taking a record out of its sleeve and laying it on the player */
  const home = P.disk.position.clone(), q0 = new THREE.Quaternion(), qS = new THREE.Quaternion(), pS = V(), up = V(), tmp = V(), qf = new THREE.Quaternion().setFromAxisAngle(V(1, 0, 0), PI / 2); Q.G.updateMatrixWorld(true); Q.sleeve.getWorldPosition(pS); Q.sleeve.getWorldQuaternion(qS); up.set(0, 1, 0).applyQuaternion(qS); qS.multiply(qf);
  let fly = still ? 1 : 0, flying = still ? 0 : 1; const lay = k => { const a = sm(0, .34, k), b = sm(.26, .80, k), c = sm(.78, 1, k); tmp.copy(pS).addScaledVector(up, a * 3.3); P.disk.position.copy(tmp).lerp(V(home.x, 1.5, home.z), b); P.disk.position.y += sin(b * PI) * .7; P.disk.position.y = mix(P.disk.position.y, 0, c); P.disk.quaternion.slerpQuaternions(qS, q0, sm(.25, .74, k)); };
  pick = r => { if (r === st.cur && !st.next) { if (!A.on) hear(true); return; } st.next = r; flying = -1; $$('.list button').forEach(b => b.setAttribute('aria-pressed', b.querySelector('b').textContent === r.title)); make(r); if (phone()) $('.archive').scrollIntoView(); if (!A.on) hear(true).catch(() => {}); };

  /* hands on: spin the record, turn the knobs */
  const ray = new THREE.Raycaster(), nd = new THREE.Vector2(), plane = new THREE.Plane(V(0, 1, 0), -.33), hit = V(); let grab = null, omega = 0, zone = '';
  const aim = e => { nd.set(e.clientX / innerWidth * 2 - 1, 1 - e.clientY / innerHeight * 2); ray.setFromCamera(nd, C); }, on3d = e => !e.target.closest?.('button,a,input,label,.panel,form,.compare,.formats') && zone, ang = () => ray.ray.intersectPlane(plane, hit) ? [Math.atan2(hit.z - home.z, hit.x - home.x), Math.hypot(hit.x - home.x, hit.z - home.z)] : [0, 9];
  const knobAt = () => ray.intersectObjects([P.power, P.speed], true)[0]?.object, ptr = { x: 0, y: 0, mx: 0, my: 0 };
  addEventListener('pointermove', e => { ptr.x = e.clientX / innerWidth * 2 - 1; ptr.y = e.clientY / innerHeight * 2 - 1; if (grab) { aim(e); const [a, r] = ang(); if (r > 9) return; let d = a - grab.a; d -= Math.round(d / (2 * PI)) * 2 * PI; const now = performance.now(), dt = max(4, now - grab.t) / 1000; if (r > .12) { grab.d += d; grab.v = mix(grab.v, cl(d / dt, -40, 40), .5); } grab.a = a; grab.t = now; return; } if (e.pointerType !== 'mouse') return; let k = 0, o = 0; if (on3d(e) && !flying) { aim(e); k = zone !== 'groove' && !!knobAt(); o = !k && zone !== 'groove' && ang()[1] < 1.5; } document.body.classList.toggle('knob', !!k); document.body.classList.toggle('over', !!o); });
  addEventListener('pointerdown', e => { if (!on3d(e) || zone === 'groove' || flying || e.button) return; aim(e); const o = knobAt(); if (o) { let g = o; while (g.parent !== P.G) g = g.parent; if (g === P.power) hear(!(A.on && st.play)); else { const b = $$('.speeds button'), i = b.findIndex(x => x.getAttribute('aria-pressed') === 'true'); b[(i + 1) % 3].click(); } return; } const [a, r] = ang(); if (r < 1.5) { grab = { a, t: performance.now(), v: 0, d: 0 }; document.body.classList.add('held'); if (e.pointerType === 'mouse') e.preventDefault(); } });
  const drop = () => { if (grab) { omega = grab.v; grab = null; document.body.classList.remove('held'); } }; addEventListener('pointerup', drop); addEventListener('pointercancel', drop);

  /* the loop */
  let last = 0, seen = 0, turn = 0, t = 0, first = 1, rad = 1.44, out = 0, lift = 1, eve = 0, fixV = 0, sk = '', lastY = 0; const ft = [], arc = $('.archive'), con = $('.contact'), cmp = $('.compare'), fmt = $('.formats'), bars = $$('.bars i');
  const where = () => { const h = innerHeight, w = walk.getBoundingClientRect(), a = arc.getBoundingClientRect(), c = con.getBoundingClientRect(), p = cl(-w.top / (w.height - h)); if (c.top < h * 1.02) return 3; if (a.top < h) return 1 + cl((h - a.top) / h * 1.15, 0, .999); return p; };
  const frame = ms => { requestAnimationFrame(frame); const now = ms / 1000, dt = min(.05, now - last); ft.push(ms - last * 1000); if (ft.length > 90) ft.shift(); last = now; const h = innerHeight, want = where(), y = scrollY;
    const jump = first || abs(want - t) > .6 && (want > 2.5 || t > 2.5); t = jump || still ? want : t + (want - t) * (1 - Math.exp(-dt * 7)); first = 0;
    if (abs(y - lastY) > 6) { nav.classList.toggle('away', y > lastY && y > h * .5 && !nav.contains(document.activeElement)); lastY = y; } const fr = fmt.getBoundingClientRect(); nav.classList.toggle('light', fr.top < 40 && fr.bottom > 40);
    for (const { e, a, b } of caps) { const o = min(a < 0 ? 1 : sm(a, a + .022, t), 1 - sm(b - .02, b, t)); e.style.opacity = o; e.style.visibility = o > .01 ? 'visible' : 'hidden'; if (e.classList.contains('hero')) e.style.translate = `0 ${-(1 - o) * 40}px`; }
    const covered = cmp.getBoundingClientRect().top <= 0 && fr.bottom >= h; const inG = t > .33 && t < .632; zone = covered ? '' : inG ? 'groove' : 'room';

    // the record: motor, hand, needle
    if (flying) { fly = cl(fly + flying * dt / (flying < 0 ? 1.1 : 1.9)); lay(fly); if (flying < 0 && fly <= 0) { st.cur = st.next; st.next = null; P.print(st.cur); useTune(st.cur); rad = 1.44; flying = 1; $('.now').textContent = `Now playing: ${st.cur.title}, ${st.cur.date}`; if (!A.on) say(false); } else if (flying > 0 && fly >= 1) flying = 0; R.shadowMap.needsUpdate = true; }
    const story = t > .085 && t < 1, down = !flying && !st.done && (st.play || story), motor = down || st.play || (t > .085 && !st.done && !still); if (story && still && !st.play) omega = 0;
    if (grab) { turn += grab.d; grab.d = 0; omega = grab.v; if (performance.now() - grab.t > 60) grab.v *= .7; } else { const tar = motor && !(still && !st.play) ? st.rpm * PI / 30 : 0; omega += (tar - omega) * (1 - Math.exp(-dt * (tar ? 2.6 : 1.3))); turn += omega * dt; }
    if (!flying) { P.disk.rotation.set(0, -turn, 0); }
    const o0 = out, l0 = lift; if (down) { lift += (1 - lift) * 0; if (out < .999) { lift = min(1, lift + dt * 3); if (lift > .9) out = min(1, out + dt * .9); } else lift = max(0, lift - dt * 2.2); } else { lift = min(1, lift + dt * 3); if (lift > .95) out = max(0, out - dt * .9); } if (still) { out = down ? 1 : 0; lift = down ? 0 : 1; }
    const storyR = RAD; if (story) rad += (storyR - rad) * (1 - Math.exp(-dt * 3)); else if (!lift) rad = max(.68, rad - omega / 3.49 * dt * .004); P.set(turn, rad + .004 * sin(turn), sm(0, 1, out), sm(0, 1, lift)); if (abs(o0 - out) + abs(l0 - lift) > .001) R.shadowMap.needsUpdate = true;
    // how clean the sound is: before the repair, after it, or where the slider stands
    const cr = cmp.getBoundingClientRect(), inC = cr.top < h * .6 && cr.bottom > h * .4, zf = mix(4.8, -36, sm(.485, .60, t)); let fx = t < 1 ? sm(.49, .57, t) : 1; if (st.play && t < .085) fx = 0; if (inC) fx = 1 - mixV; fixV += (fx - fixV) * (1 - Math.exp(-dt * 8)); A.fix(fixV); A.drive(omega / 3.491, lift < .1 && out > .99 ? 1 : 0);
    bars.forEach((b, i) => b.style.setProperty('--l', A.on ? cl(.16 + A.level * (.6 + .5 * sin(now * (9 + i * 2.3) + i * 2)), .16, 1) : .16)); if (inC && A.on && (seen & 1)) drawWave();
    if (covered) return;

    // evening falls by the last section
    const ev = t > 2.5 ? 1 : 0; if (jump) eve = ev; if (sk !== ev) { sk = ev; sun.intensity = ev ? 2.6 : 12.5; sun.color.set(ev ? 0xff8a4a : 0xffc080); S.environmentIntensity = ev ? .5 : 1.3; Q.glow.intensity = ev ? 34 : 9; } const pulse = 1 + A.level * .9; Q.hot.color.copy(hot0).multiplyScalar(pulse * (ev ? 1.35 : 1));

    look(t); ptr.mx += (ptr.x - ptr.mx) * .05; ptr.my += (ptr.y - ptr.my) * .05; const tall = max(1, 1.22 / C.aspect), near = cam.p.distanceTo(cam.l), m = min(1, near / 9) * (still || phone() ? 0 : 1); let dim = 1, dst;
    if (+inG !== deep) { deep = +inG; seen = 40; fit(); }
    if (inG) { dim = sm(.33, .352, t) * (1 - sm(.612, .632, t)); G.step(omega * .62 * (still ? 0 : 1), dt, zf, sm(.452, .487, t)); const k = sm(.33, .62, t); C.fov = phone() ? 46 : 34; C.position.set(mix(.55, -.5, k) + ptr.mx * .15, mix(.62, .95, k) - ptr.my * .08, mix(1.5, 2.3, k)); C.lookAt(mix(0, .15, k), mix(.0, -.25, k), -3.2); C.clearViewOffset(); C.updateProjectionMatrix(); C.updateMatrixWorld(); dst = C.position.distanceTo(tmp.set(0, -.3, -1.5)); shoot(G.S, C, dst, 5, dim); }
    else { dim = t < .4 ? 1 - sm(.312, .33, t) : t < .7 ? sm(.632, .65, t) : 1; C.fov = 27; const px = phone() ? 0 : cam.x, py = phone() ? (t > .1 && t < .3 || t > .66 && t < .9 || t > 1 ? .17 : cam.y) : cam.y; C.position.copy(cam.l).addScaledVector(tmp.subVectors(cam.p, cam.l), near < 1 ? 1 : mix(1, tall, t > 2.5 ? .75 : 1 - .72 * sm(.88, .94, t) * (1 - sm(1.05, 1.6, t)))); C.position.x += ptr.mx * .7 * m; C.position.y -= ptr.my * .4 * m; C.lookAt(cam.l); C.setViewOffset(innerWidth, h, -px * innerWidth, py * h, innerWidth, h); C.updateMatrixWorld(); shoot(S, C, max(.1, -tmp.copy(cam.f).applyMatrix4(C.matrixWorldInverse).z), cam.b * 6 * (near < 1 ? 1 : 1), dim); }
    // a slower computer gets a slightly softer picture instead of a slower one
    if (!document.hidden && ++seen > 100 && res[deep] > 1) { const s = ft.slice().sort((a, b) => a - b)[ft.length >> 1]; if (s > 20 && s < 120) { res[deep] = max(1, res[deep] * .84); fit(); } seen = 40; }
    if (!document.body.classList.contains('ready')) { document.body.classList.add('ready'); R.compileAsync(G.S, C).catch(() => {}); (window.requestIdleCallback || setTimeout)(() => useTune(st.cur)); } };
  if (!still) lay(0); R.shadowMap.needsUpdate = true; requestAnimationFrame(frame);
}
