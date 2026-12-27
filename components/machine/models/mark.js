/* eslint-disable */
// Panchatatva's mark as an architect's display model: the logo is a floor plan, so every shape is a place. In metres; +x east, +z south, scaled by the caller.
import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';

export function markPlan(lit, small) {
  const G = new THREE.Group(), H = Math.PI / 2, K = .4, X = u => (u - 30.9) * K, Z = v => (v - 50) * K; let sd = 17; const rnd = () => (sd = (sd * 16807) % 2147483647) / 2147483647;
  const mat = (color, roughness, o = {}, extra = '') => lit(new THREE.MeshPhysicalMaterial({ color, roughness, ...o }), extra), warm = (color, k) => mat(color, .85, { emissive: new THREE.Color(1, .36, .1), emissiveIntensity: k }, 'diffuseColor.rgb*=.82+.3*f2(wp.xz*3.+wp.y*2.);');
  const M = {
    stone: mat(0xb4b0a4, .85, {}, 'vec2 q=wp.xz/vec2(1.5,.75);q.x+=.5*mod(floor(q.y),2.);vec2 e=abs(fract(q)-.5);diffuseColor.rgb*=(.8+.3*h2(floor(q)))*(1.-.45*step(.47,max(e.x,e.y)));'),
    ochre: mat(0xd99a16, .85, {}, 'diffuseColor.rgb*=.8+.32*f2(wp.xz*3.+wp.y*2.);'), red: warm(0xb8431c, .05), floor: warm(0x7c2a14, .16), roof: mat(0x2c2d2e, .7, {}, 'diffuseColor.rgb*=.7+.6*f2(wp.xz*5.);'), brick: mat(0xa94a26, .9), post: mat(0x3a2a20, .7),
    water: mat(0x0b3f8c, .06, { clearcoat: 1, clearcoatRoughness: .04 }), tile: mat(0x1b4f9c, .5), lawn: mat(0x3f5a22, 1, {}, 'diffuseColor.rgb*=.6+.8*f2(wp.xz*5.);'), bark: mat(0x5a4838, .95), leaf: mat(0x5f8f2a, .8, { side: THREE.DoubleSide }), base: mat(0x1b1713, .55),
    flame: new THREE.MeshBasicMaterial({ color: new THREE.Color(6, 3, 1) }),
  };
  const B = {}, add = (m, g) => { if (g.index) g = g.toNonIndexed(); g.deleteAttribute('uv'); (B[m] ||= []).push(g); return g; };
  const box = (m, a, b, c, d, e, f) => { const g = new THREE.BoxGeometry(b - a, d - c, f - e); g.translate((a + b) / 2, (c + d) / 2, (e + f) / 2); add(m, g); };
  const slab = (m, shape, y, h) => { const g = new THREE.ExtrudeGeometry(shape, { depth: h, bevelEnabled: false, curveSegments: 40 }); g.rotateX(H); g.translate(0, y + h, 0); add(m, g); };
  const arcs = [[0, 38.2, 61.8, H, 0], [23.6, 38.2, 38.2, 0, -H], [23.6, 23.6, 23.6, -H, -2 * H], [14.6, 23.6, 14.6, -2 * H, -3 * H], [14.6, 29.2, 9, -3 * H, -4 * H]].map(([u, v, r, a, b]) => ({ x: X(u), z: Z(v), r: r * K, a, b }));
  const band = (a, i, o) => { const s = new THREE.Shape(); s.absarc(a.x, a.z, a.r + o, a.a, a.b, true); s.absarc(a.x, a.z, a.r + i, a.b, a.a, false); return s; };
  const P = (x, y, z, ry = 0, rz = 0, sx = 1, sy = 1, sz = 1) => new THREE.Matrix4().compose(new THREE.Vector3(x, y, z), new THREE.Quaternion().setFromEuler(new THREE.Euler(0, ry, rz, 'YXZ')), new THREE.Vector3(sx, sy, sz));
  const many = (m, g, list) => { const o = new THREE.InstancedMesh(g, M[m], list.length); list.forEach((l, i) => o.setMatrixAt(i, l)); o.castShadow = o.receiveShadow = true; o.frustumCulled = false; o.userData.nohit = 1; G.add(o); return o; };

  // the golden rectangle, with a hole for the tank, on a dark board
  const x0 = X(0), x1 = X(61.8), z0 = Z(0), z1 = Z(100), sx = X(23.6), sz = Z(23.6), wz = Z(38.2);
  { const s = new THREE.Shape([[x0 - 1.7, z0 - 1.7], [x1 + 1.7, z0 - 1.7], [x1 + 1.7, z1 + 1.7], [x0 - 1.7, z1 + 1.7]].map(p => new THREE.Vector2(...p))); s.holes.push(new THREE.Path([[x0, sz], [x0, wz], [sx, wz], [sx, sz]].map(p => new THREE.Vector2(...p)))); slab('stone', s, -.9, .9); }
  box('base', x0 - 3.2, x1 + 3.2, -2.1, -.9, z0 - 3.2, z1 + 3.2);

  // wind: the curved walk, its roof, posts and pierced screen
  for (const a of arcs.slice(0, 2)) slab('roof', band(a, -1.15, 1.2), 3.3, .3);
  { const bars = [], posts = []; for (const a of arcs.slice(0, 2)) { const n = Math.round(a.r * H / (small ? 1.1 : .75)), w = a.r * H / n; for (let i = 0; i < n; i++) { const g = a.a - (i + .5) / n * H, x = a.x + Math.cos(g) * (a.r + 1), z = a.z + Math.sin(g) * (a.r + 1), d = Math.hypot(w, .8) * 1.02, t = Math.atan2(.8, w); for (let k = 0; k < 3; k++) for (const s of [-1, 1]) bars.push(P(x, .86 + k * .8, z, -g - H, s * t, d, .13, .22)); if (i % 5 === 0) posts.push(P(a.x + Math.cos(g) * (a.r - 1), 1.65, a.z + Math.sin(g) * (a.r - 1), -g, 0, .24, 3.3, .24)); } slab('brick', band(a, .86, 1.14), 0, .46); slab('stone', band(a, .84, 1.16), 2.86, .44); } many('brick', new THREE.BoxGeometry(1, 1, 1), bars); many('post', new THREE.BoxGeometry(1, 1, 1), posts); }

  // space: a tall room with no roof, open to the tank
  { const t = .5, h = 6.7; box('ochre', x0, sx, 0, h, z0, z0 + t); box('ochre', x0, x0 + t, 0, h, z0, sz); box('ochre', sx - t, sx, 0, h, z0, sz); box('ochre', x0, x0 + 2.6, 0, h, sz - t, sz); box('ochre', sx - 2.6, sx, 0, h, sz - t, sz); box('ochre', x0, sx, 3, h, sz - t, sz); box('ochre', x0 + t, sx - t, 0, .05, z0 + t, sz); slab('post', band(arcs[2], -.45, .45), .05, .05); }
  // water: steps down into the tank, and the curve carrying on as a causeway
  box('tile', x0, sx, -.9, -.75, sz, wz); for (let i = 0; i < 2; i++) box('tile', x0, sx, -.8, -.18 - i * .2, wz - .5 - i * .5, wz - i * .5); box('water', x0, sx, -.76, -.42, sz, wz); slab('roof', band(arcs[3], -.4, .4), -.44, .4); slab('roof', band(arcs[4], -.36, .36), -.44, .4);

  // fire: three terracotta walls around a lamp
  { const T = [[42.7, 4], [59.8, 35.2], [25.6, 35.2]].map(([u, v]) => [X(u), Z(v)]), cx = X(42.7), cz = Z(25.2), lamps = []; { const s = new THREE.Shape(T.map(p => new THREE.Vector2(...p))); slab('floor', s, 0, .06); }
    T.forEach((a, i) => { const b = T[(i + 1) % 3], dx = b[0] - a[0], dz = b[1] - a[1], l = Math.hypot(dx, dz), ry = -Math.atan2(dz, dx), h = i === 1 ? 1.1 : 4.5, g = new THREE.BoxGeometry(l + .3, h, .5); g.applyMatrix4(P((a[0] + b[0]) / 2, h / 2, (a[1] + b[1]) / 2, ry)); add('red', g); if (i !== 1) { const nx = cx - (a[0] + b[0]) / 2, nz = cz - (a[1] + b[1]) / 2, nl = Math.hypot(nx, nz); for (let r = 0; r < 3; r++) for (let k = 1; k < 10; k++) lamps.push(P(a[0] + dx * k / 10 + nx / nl * .32, 1 + r * 1.15, a[1] + dz * k / 10 + nz / nl * .32, 0, 0, .1, .2, .1)); } });
    many('flame', new THREE.OctahedronGeometry(1, 1), lamps).castShadow = false; const bowl = new THREE.CylinderGeometry(1.1, .7, .6, 32); bowl.translate(cx, .36, cz); add('post', bowl); for (const [x, z, s] of [[0, 0, 1.3], [.4, .2, .9], [-.35, .15, 1]]) { const f = new THREE.ConeGeometry(.24, s, 10); f.translate(cx + x, .66 + s / 2, cz + z); add('flame', f); } }

  // earth: a round lawn in a stone seat, with the peepal in the middle
  { const ex = X(25.6), ez = Z(63.8), r = 22.3 * K, cyl = (m, a, b, y, h) => { const g = new THREE.CylinderGeometry(a, b, h, 72); g.translate(ex, y + h / 2, ez); add(m, g); }; cyl('stone', r, r, 0, .5); cyl('lawn', r - .5, r - .5, .4, .14); cyl('stone', 2.25, 2.35, .4, .62); cyl('bark', .5, .85, 1, 4.2);
    const leaf = new THREE.CircleGeometry(.5, 5); leaf.scale(.7, 1, 1); const L = [], q = new THREE.Quaternion(), e = new THREE.Euler(), n = small ? 1500 : 4200, blobs = Array.from({ length: 16 }, (_, i) => { const a = i * 2.4, d = i < 3 ? 1.2 : 3 + rnd() * 2.8; return [Math.cos(a) * d, 6.3 + rnd() * 2.6 - d * .22, Math.sin(a) * d, 2 + rnd() * .9]; });
    for (let i = 0; i < n; i++) { const b = blobs[i % 16], a = rnd() * 6.283, c = rnd() * 2 - 1, s = Math.sqrt(1 - c * c), d = b[3] * (.72 + .3 * rnd()); L.push(new THREE.Matrix4().compose(new THREE.Vector3(ex + b[0] + Math.cos(a) * s * d, b[1] + c * d * .75, ez + b[2] + Math.sin(a) * s * d), q.setFromEuler(e.set(rnd() * 6, rnd() * 6, rnd() * 6)), new THREE.Vector3().setScalar(.8 + rnd() * .6))); }
    const o = many('leaf', leaf, L), c = new THREE.Color(); for (let i = 0; i < n; i++) o.setColorAt(i, c.setHSL(.24 + rnd() * .04, .5, .42 + rnd() * .4)); for (let i = 0; i < 7; i++) { const a = i * .9, g = new THREE.CylinderGeometry(.12, .3, 3.6, 8); g.translate(0, 1.8, 0); g.applyMatrix4(new THREE.Matrix4().makeRotationFromEuler(new THREE.Euler(Math.sin(a) * .8, 0, Math.cos(a) * .8))); g.translate(ex, 4.4, ez); add('bark', g); } }

  for (const k in B) { const m = new THREE.Mesh(mergeGeometries(B[k]), M[k]); m.castShadow = k !== 'flame' && k !== 'water'; m.receiveShadow = true; m.userData.nohit = 1; G.add(m); }
  return G;
}
