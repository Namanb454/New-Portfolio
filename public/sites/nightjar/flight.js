// The whole flight as one function of how far you have scrolled.
import * as THREE from 'three';
import { sky as makeSky } from './sky.js';
import { jet, mirror } from './jet.js';
import { cabin } from './cabin.js';
import { ground, country } from './ground.js';
import { lens } from './lens.js';
const { PI, sin, cos, abs, min, max, pow, tan, exp } = Math, V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z), D = PI / 180, cl = (x, a = 0, b = 1) => min(b, max(a, x)), sm = (a, b, x) => { x = cl((x - a) / (b - a)); return x * x * (3 - 2 * x); }, mix = (a, b, k) => a + (b - a) * k;
const dir = (e, a, o = V()) => o.set(sin(a * D) * cos(e * D), sin(e * D), -cos(a * D) * cos(e * D));
// keyed values, eased between keys
const track = k => p => { if (p <= k[0][0]) return k[0][1]; for (let i = 1; i < k.length; i++) if (p <= k[i][0]) { const [a, x] = k[i - 1], [b, y] = k[i], t = (p - a) / (b - a), e = t * t * (3 - 2 * t); return Array.isArray(x) ? x.map((q, j) => q + (y[j] - q) * e) : x + (y - x) * e; } return k.at(-1)[1]; };
// a camera move with no jerks: Catmull-Rom through the keys
const path = k => { const n = k[0].length - 1; return p => { let i = 0; while (i < k.length - 2 && p > k[i + 1][0]) i++; const a = k[max(0, i - 1)], b = k[i], c = k[i + 1], d = k[min(k.length - 1, i + 2)], h = c[0] - b[0], t = cl((p - b[0]) / h), r = []; for (let j = 1; j <= n; j++) { const m0 = i === 0 || b[0] === a[0] ? 0 : (c[j] - a[j]) / (c[0] - a[0]) * h, m1 = d === c ? 0 : (d[j] - b[j]) / (d[0] - b[0]) * h, t2 = t * t, t3 = t2 * t; r.push((2 * t3 - 3 * t2 + 1) * b[j] + (t3 - 2 * t2 + t) * m0 + (-2 * t3 + 3 * t2) * c[j] + (t3 - t2) * m1); } return r; }; };
/* p, eye xyz, target xyz, lens in degrees */
export const CAM = path([
  [0, .60, .21, -2.90, -1.1, .135, -2.93, 34],
  [.055, .36, .22, -2.82, -1.1, .14, -2.74, 34],
  [.12, -.40, .38, -2.68, -1.12, .24, -2.06, 40],
  [.20, -.58, .40, -2.52, -1.16, .22, -1.94, 42],
  [.30, -.62, .40, -2.42, -1.14, .28, -2.04, 42],
  [.345, -.98, .32, -2.16, -3.2, .26, -1.80, 44],
  [.372, -4.4, 1.3, -3.4, -3.6, .30, 1.6, 44],
  [.402, -5.2, 5.6, -7.0, -.6, .6, 1.4, 44],
  [.432, 4.2, 5.2, -12.5, -.8, .9, 1.0, 42],
  [.465, 16.2, 1.9, -13.6, -1.6, 2.2, -.6, 38],
  [.515, 18.2, .8, -10.6, -1.4, 2.7, -.7, 36],
  [.56, 6.4, 1.1, -1.6, 1.6, .72, 4.4, 36],
  [.60, 5.2, 2.2, 5.6, 4.6, -.4, -2.6, 38],
  [.638, 3.6, .72, -1.7, .4, .30, -2.12, 34],
  [.665, .94, .33, -2.12, -.6, .16, -2.44, 44],
  [.70, .56, .36, -2.14, -.9, .02, -2.80, 36],
  [.765, .53, .35, -2.18, -.92, .04, -2.74, 36],
  [.80, .54, .37, -2.06, 1.3, .30, -2.30, 42],
  [.825, 1.9, .46, -2.9, 5.6, .5, -7.0, 44],
  [.857, 12.5, 2.2, 10.5, .2, .5, -9, 40],
  [.90, 12.5, 3.2, 16.5, -.6, -.4, -10, 40],
  [.95, 6.5, 5.2, 21.5, -2.8, -3.2, -11, 40],
  [1, .8, 6.6, 25, -4.6, -4.2, -12, 40]]);
const PHONE = path([
  [0, .66, .10, -3.10, -1.1, .02, -3.14, 40], [.055, .50, .16, -2.95, -1.1, .08, -2.90, 40], [.12, -.10, .36, -2.44, -1.12, .22, -2.08, 46], [.20, -.36, .38, -2.36, -1.16, .22, -1.98, 50], [.30, -.52, .38, -2.26, -1.14, .28, -2.06, 50], [.345, -.98, .32, -2.16, -3.2, .26, -1.80, 52],
  [.372, -4.8, 1.4, -3.6, -3.4, .3, 1.6, 52], [.402, -6, 8, -9, -.4, .4, 0, 50], [.432, 5, 7.5, -17, -.4, .8, 0, 50], [.465, 20, 3.4, -31, -1.0, -1.2, -1, 48], [.515, 20, 1.8, -31, -1, -1.6, -1, 46], [.56, 7.4, 1.5, -2.2, 1.6, .7, 4.0, 46], [.60, 6.8, 3.0, 8.5, 1.9, -1.6, -2.4, 50], [.638, 3.8, .72, -1.7, .4, .30, -2.12, 40], [.665, .94, .33, -2.12, -.6, .16, -2.44, 54],
  [.70, .80, .44, -2.02, -.9, -.06, -2.30, 52], [.765, .78, .42, -2.06, -.92, -.04, -2.28, 52], [.80, .50, .37, -2.08, 1.3, .30, -2.24, 50], [.825, 2.3, .56, -1.6, 3.4, .1, -8.0, 52], [.857, 10, 3.2, 17, .8, 0, -9, 48], [.90, 9, 4.6, 27, .4, -1.4, -10, 48], [.95, 5.5, 7, 31, 1.0, -6.6, -11, 48], [1, 2, 8.4, 35, .6, -9.0, -12, 48]]);
const T = {
  alt: track([[.15, .004], [.235, .62], [.265, 1.25], [.30, 1.9], [.335, 2.62], [.40, 3.05], [.60, 3.1], [.80, 3.05], [.86, 2.75], [.905, 1.45], [.94, .92], [1, .62]]),
  v: track([[0, .004], [.09, .006], [.15, .062], [.24, .10], [.4, .10], [.8, .10], [.95, .09], [1, .08]]),
  pit: track([[.145, 0], [.18, 9], [.28, 11], [.36, 4], [.45, 1.5], [.80, 1.5], [.87, -2], [1, 1]]),
  rol: track([[.20, 0], [.25, -7], [.31, 0], [.42, 0], [.56, -5], [.64, 0], [.83, 0], [.90, 10], [.97, 3], [1, 0]]),
  sun: track([[0, -18], [.60, -14], [.70, -9], [.79, -3.2], [.835, .6], [.87, 3.0], [1, 6.5]]),
  exp: track([[0, 5.2], [.12, 5.0], [.25, 5.0], [.33, 4.6], [.42, 3.7], [.60, 3.7], [.70, 3.9], [.785, 2.3], [.825, 1.05], [.87, .84], [1, .70]]),
  city: track([[0, 1], [.24, 1], [.33, .55], [.42, .12], [.6, .06], [.78, 0]]),
  rain: track([[0, 1], [.24, 1], [.31, .55], [.345, 0], [1, 0]]),
  wind: track([[.10, 0], [.155, .9], [.2, 1]]),
  thr: track([[0, 21], [.08, 14], [.14, 2.2], [.20, 0], [.66, 0], [.70, 3], [.77, 2], [.80, 0]]),
  blur: track([[0, 5], [.10, 4], [.16, 3], [.6, 3], [.70, 5], [.8, 3]]),
  foc: track([[0, 1.42], [.10, 1.0], [.16, .66], [.6, .7], [.70, 1.1], [.765, 1.1], [.80, .72]]),
  lvl: track([[0, .46], [.09, .34], [.14, .10], [.30, .06], [.6, .35], [.70, .75], [.77, .55], [.80, .25]]),
};
export const PLACES = {
  lisbon: { name: 'Lisbon', kind: 0, saz: 19, cover: .70, land: .26, aur: 0, moon: [13, -111], up: 80, haze: .000030, off: [2600, -1500] },
  marrakech: { name: 'Marrakech', kind: 1, saz: 15, cover: .62, land: .16, aur: 0, moon: [14, -110], up: 420, haze: .000026, off: [0, 0] },
  bodo: { name: 'Bodø', kind: 2, saz: 22, cover: .74, land: .33, aur: 1, moon: [12, -112], up: 700, haze: .000022, off: [5200, 9000] },
};
export function flight(canvas, opt) {
  const small = opt.small, R = new THREE.WebGLRenderer({ canvas, antialias: false, powerPreference: 'high-performance' }); R.toneMapping = THREE.AgXToneMapping; R.shadowMap.enabled = true; R.shadowMap.type = THREE.PCFSoftShadowMap; R.info.autoReset = true;
  const S = makeSky(R, small), J = jet(), C = cabin(R, S, small), Gd = ground(S, small), Ld = country(S, small, R), F = lens(R), mir = mirror(R, S), out = new THREE.Scene(), ins = new THREE.Scene(), craft = new THREE.Group(), craftIn = new THREE.Group(), cam = new THREE.PerspectiveCamera(36, 1, .03, 60000), kcam = new THREE.PerspectiveCamera(36, 1, .01, 100);
  craft.add(J.G); craftIn.add(C.G); out.add(S.back, craft, Gd.G, Ld.o); ins.add(craftIn); ins.background = new THREE.Color(0);
  const key = new THREE.DirectionalLight(0xffffff, 1); key.castShadow = true; key.shadow.mapSize.set(small ? 1024 : 2048, small ? 1024 : 2048); Object.assign(key.shadow.camera, { left: -13, right: 13, top: 13, bottom: -13, near: 1, far: 60 }); key.shadow.bias = -.0004; key.shadow.normalBias = .03; out.add(key, key.target);
  const st = { ck: 1, place: 'lisbon', p: 0, shade: 0, lamp: null, look: [0, 0], lk: [0, 0], w: 1, h: 1, q: 1, sharp: 1, trip: V(), dist: 0, seen: 1, calm: opt.calm, dim: 1, mir: '', aur: 0, boost: 0 };
  let W = 1, H = 1, last = 0, tNow = 0, envDone = false; const q = new THREE.Quaternion(), e = new THREE.Euler(), eye = V(), tar = V(), up = V(), tmp = V(), tmp2 = new THREE.Color(), iq = new THREE.Quaternion();
  const size = () => { W = canvas.clientWidth || innerWidth; H = canvas.clientHeight || innerHeight; const pr = min(devicePixelRatio, small ? 1.5 : 1.6) * st.sharp; R.setPixelRatio(pr); R.setSize(W, H, false); cam.aspect = kcam.aspect = W / H; }; size();
  // the cabin photographed once from the table, so gloss and glass reflect the room they are in
  const envCabin = () => { const cc = new THREE.CubeCamera(.05, 20, new THREE.WebGLCubeRenderTarget(256, { type: THREE.HalfFloatType })); cc.position.set(-.30, .30, -2.6); C.light(.8, 1); const g = C.U; const tm = R.toneMapping; R.toneMapping = THREE.NoToneMapping; const bl = new THREE.DataTexture(new Uint8Array([6, 8, 12, 255]), 1, 1); bl.needsUpdate = true; g.tO.value = g.tB.value = bl; g.rain.value = 0; ins.add(cc); cc.update(R, ins); ins.remove(cc); R.toneMapping = tm; const pm = new THREE.PMREMGenerator(R); ins.environment = pm.fromCubemap(cc.renderTarget.texture).texture; envDone = true; };
  const set = (p, t, dt) => {
    const P = PLACES[st.place], ph = small && H > W; st.p = p; tNow = t; const alt = T.alt(p), v = T.v(p), E = T.exp(p);
    st.lk[0] += (st.look[0] - st.lk[0]) * min(1, dt * 5); st.lk[1] += (st.look[1] - st.lk[1]) * min(1, dt * 5);
    // aircraft attitude, a touch of rough air inside the cloud
    const rough = st.calm ? 0 : exp(-pow((alt - 2.0) / .75, 2)) * .9 + .10 * sm(.1, .15, p) * (1 - sm(.15, .19, p)) * 6; const jx = (sin(t * 7.3) + sin(t * 11.9 + 1)) * .5, jy = (sin(t * 6.1 + 2) + sin(t * 13.7)) * .5;
    e.set((T.pit(p) + rough * jy * .22) * D, 0, (T.rol(p) + (st.calm ? 0 : sin(t * .23) * .5) + rough * jx * .4) * D, 'YXZ'); craft.quaternion.setFromEuler(e); craftIn.quaternion.copy(craft.quaternion); craft.updateMatrixWorld(true); craftIn.updateMatrixWorld(true); iq.copy(craft.quaternion).invert();
    // travel
    st.dist += v * dt * (1 + st.boost); st.trip.z -= v * dt * (1 + st.boost) * .9; S.U.trip.value.copy(st.trip); const metres = st.dist * 1000;
    // light
    dir(T.sun(p), P.saz, S.U.sun.value); dir(P.moon[0] + 8 * sm(.52, .64, p), P.moon[1] - (ph ? 32 : 0) + 14 * sm(.52, .66, p), S.U.moon.value); S.U.moonI.value = mix(.03, .42, sm(1.7, 2.7, alt)) * (1 - .75 * sm(-7, 1, T.sun(p))); S.U.mie.value = mix(1.3, 1, sm(.2, .4, p)) + (P.kind === 1 ? .5 : 0) * sm(.8, .9, p); const cg = T.city(p); S.U.city.value = cg * .55; S.U.glow.value.set(.0085, .0052, .0032).multiplyScalar(cg * (1 - sm(.6, 2, alt) * .85)); S.U.stars.value = 1 - sm(-10, -2, T.sun(p)); st.aur += (P.aur * sm(.33, .42, p) * (1 - sm(-11, -5, T.sun(p))) - st.aur) * min(1, dt * 2.5); S.U.aur.value = st.aur; S.U.time.value = t;
    const land = sm(.80, .87, p); S.U.cover.value = mix(mix(.86, P.cover, sm(.27, .37, p)), P.land, land); S.U.band.value.set(mix(1.2, 1.35, land), mix(3.3, 2.35, land));
    // camera: laid out in the aircraft, or outside it with the horizon kept level
    const k = (ph ? PHONE : CAM)(p), inn = p < .347 || p > .6655 && p < .8165; const free = sm(.36, .40, p) * (1 - sm(.62, .645, p)) + sm(.83, .85, p); eye.set(k[0], k[1], k[2]); tar.set(k[3], k[4], k[5]); if (free > 0) { q.identity().slerp(iq, free); tmp.copy(eye).applyQuaternion(q); eye.copy(tmp); tmp.copy(tar).applyQuaternion(q); tar.copy(tmp); }
    if (!st.calm) { const a = inn ? .0035 : .05; eye.x += sin(t * .41) * a; eye.y += sin(t * .53 + 1) * a + rough * jy * .003; }
    eye.applyQuaternion(craft.quaternion); tar.applyQuaternion(craft.quaternion); up.set(0, 1, 0); if (inn) up.applyQuaternion(craft.quaternion).lerp(tmp.set(0, 1, 0), .35).normalize(); else up.lerp(tmp.set(0, 1, 0).applyQuaternion(craft.quaternion), 1 - free).normalize(); cam.position.copy(eye); cam.up.copy(up); cam.lookAt(tar); const lx = st.lk[0], ly = st.lk[1]; if (inn || true) { const f = inn ? 1 : .55; cam.rotateOnWorldAxis(up, -lx * f); cam.rotateX(-ly * f); }
    cam.fov = k[6]; if (!ph && W / H < 1.45) cam.fov = 2 * Math.atan(tan(k[6] * D / 2) * min(1.5, 1.6 / (W / H))) / D; cam.near = inn ? .03 : .25; cam.updateProjectionMatrix(); if (st.shift) { cam.projectionMatrix.elements[8] += st.shift[0]; cam.projectionMatrix.elements[9] += st.shift[1]; cam.projectionMatrixInverse.copy(cam.projectionMatrix).invert(); } cam.updateMatrixWorld(true); kcam.quaternion.copy(cam.quaternion); kcam.position.copy(cam.position).multiplyScalar(.001); kcam.position.y += alt; kcam.projectionMatrix.copy(cam.projectionMatrix); kcam.projectionMatrixInverse.copy(cam.projectionMatrixInverse); kcam.matrixWorld.compose(kcam.position, kcam.quaternion, tmp.set(1, 1, 1)); kcam.matrixWorldInverse.copy(kcam.matrixWorld).invert(); up.set(0, 1, 0);
    // lamps: scaled so they read the same whatever the exposure
    const gn = 1 / E, day = sm(-5, 3, T.sun(p)); const fl = J.tick(t, gn * mix(1, .13, day), st.calm); J.U.lit.value = gn * mix(1.0, .25, day) * (st.lamp == null ? 1 : .15 + st.lamp * 1.1); J.U.wet.value = T.rain(p); const inCloud = sm(1.15, 1.35, alt) * (1 - sm(2.75, 3.2, alt)) * (p < .5 ? 1 : 0); S.U.flash.value += (fl * inCloud * gn * .22 - S.U.flash.value) * .6;
    // ground
    const nearG = p < .30, cit = p < .42 && p > .135; Gd.U.off.value = metres; Gd.U.gain.value = gn * (7 + 5 * (1 - sm(.05, .12, p))); Gd.U.px.value = H * R.getPixelRatio() / (2 * tan(cam.fov * D / 2)); Gd.U.time.value = t; Gd.U.haze.value = mix(.00035, .00010, sm(0, .6, alt)); Gd.U.glow.value.setRGB(.0042, .0027, .0017); Gd.rU.amt.value = (1 - sm(.13, .2, p)); Gd.rU.v.value = v * 60; Gd.G.position.y = -alt * 1000 + 4 - 1.9; Gd.G.visible = p < .42; if (Gd.G.visible) Gd.show(nearG, cit || p < .2);
    // country
    Ld.o.visible = p > .84; if (Ld.o.visible) { const u = Ld.U; Ld.make(st.place, P); u.haze.value = P.haze; st.landD ??= metres; u.off.value.set(P.off[0], P.off[1] - 9000 * (1 - exp(-(metres - st.landD) / 9000))); u.time.value = t; Ld.o.position.y = -alt * 1000 - P.up; u.gy.value = Ld.o.position.y; } else st.landD = null;
    for (const u of [Gd.U, Ld.U]) { u.tC.value = S.clouds(); R.getDrawingBufferSize(u.vp.value); u.above.value = sm(S.U.band.value.x - .03, S.U.band.value.x + .06, alt); } st.inside = inn; J.G.visible = !inn || true; craftIn.visible = inn;
    // cabin
    const lv = st.lamp == null || p < .62 ? T.lvl(p) : mix(T.lvl(p), st.lamp, sm(.62, .68, p) * (1 - sm(.785, .80, p))); st.level = lv; C.light(lv, gn * 3.0); ins.environmentIntensity = (.10 + .9 * lv) * gn * 2.6; const U = C.U; U.rain.value = T.rain(p); U.wind.value = T.wind(p); U.time.value = t; U.bk.value = sm(0, 1.5, T.thr(p)); U.kdl.value.copy(S.U.kd.value).applyQuaternion(iq);
    const vis = T.rain(p) > .3 ? 0 : 1; U.kcl.value.copy(S.U.kc.value).multiplyScalar(vis * (day > .1 ? 1.6 : 1.3)); st.fl = fl;
  };
  const blinds = C.blinds; let sh = [], shT = 0;
  const setShade = k => { shT = k; }; const shadeStep = dt => { const near = st.p > .60 && st.p < .815 ? shT : 0, h0 = .97 * (1 - sm(.03, .085, st.p)); blinds.forEach((b, i) => { const c = sh[i] ?? (i === 2 ? h0 : 0), n = i === 2 && st.p < .3 ? h0 : c + (near - c) * min(1, dt * (3.4 - (i % 7) * .32)); if (abs(n - c) > .0004 || sh[i] == null) { sh[i] = n; b.set(n); } }); };
  const draw = () => { if (!envDone) envCabin(); const w = W * R.getPixelRatio(), h = H * R.getPixelRatio(), k = (st.inside ? .5 : small ? .5 : .56) * st.ck; S.draw(kcam, max(2, w * k | 0), max(2, h * k | 0), st.shot ? 0.92 : .90); Gd.U.tC.value = Ld.U.tC.value = S.clouds();
    const kk = [T.sun(st.p).toFixed(1), st.place, S.U.cover.value.toFixed(1), S.U.alt.value.toFixed(0), S.U.glow.value.x.toFixed(3)].join(); if (kk !== st.mir) { st.mir = kk; const f = S.light.clone().multiplyScalar(st.p < .3 ? .1 : .75); tmp.set(.02, .012, .008).multiplyScalar(S.U.city.value * .3); f.r += tmp.x; f.g += tmp.y; f.b += tmp.z; if (st.p > .815) { const m = sm(.815, .87, st.p), L = S.light; f.lerp(tmp2.setRGB(L.r * .10 + .012, L.r * .115 + .016, L.r * .145 + .026), m); } out.environment = mir(f); }
    key.color.copy(S.light); key.intensity = st.p < .82 ? 5 : 6; out.environmentIntensity = st.p < .84 ? .8 : .62; F.mC.uniforms.con.value = mix(1.28, 1.40, sm(.80, .87, st.p)); F.mC.uniforms.sat.value = st.inside ? 1.12 : mix(1.28, 1.10, sm(.80, .87, st.p)); key.position.copy(S.dir).multiplyScalar(30); key.castShadow = !st.inside || st.p > .1; F.shot({ o: out, i: st.inside ? ins : null, c: cam, U: C.U, throwR: T.thr(st.p), focus: T.foc(st.p), blur: T.blur(st.p), dim: st.dim, bloom: st.inside ? .085 : mix(.075, .11, sm(.80, .86, st.p)) }); };
  R.toneMappingExposure = 1;
  const frame = (p, t, dt) => { set(p, t, dt); shadeStep(dt); R.toneMappingExposure = T.exp(p); draw(); };
  const rc = new THREE.Raycaster(), rv = new THREE.Vector2(); const pick = (x, y) => { rc.setFromCamera(rv.set(x, y), cam); return rc.intersectObjects(C.panes, false).length > 0; };
  return { R, S, J, C, Gd, Ld, st, cam, T, frame, size, setShade, F, pick, sharp(k) { st.sharp = k; size(); },
    async warm(tick) { const pr = R.getPixelRatio(); R.setPixelRatio(.4); R.setSize(W, H, false); for (const p of [0, .2, .3, .45, .72, .9]) { set(p, 1, .016); await Promise.race([Promise.all([R.compileAsync(out, cam), R.compileAsync(ins, cam)]), new Promise(r => setTimeout(r, 1500))]); R.toneMappingExposure = T.exp(p); draw(); tick?.(p); await new Promise(r => setTimeout(r, 0)); } st.dist = 0; st.landD = null; R.setPixelRatio(pr); R.setSize(W, H, false); } };
}
