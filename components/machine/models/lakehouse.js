/* eslint-disable */
// Tarn's house as an architect's display model: concrete, blackened timber, glass and a slab of dark resin for the lake. In metres, scaled by the caller.
import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';

export function lakeHouse(lit, small) {
  const G = new THREE.Group(); let sd = 29; const rnd = () => (sd = (sd * 16807) % 2147483647) / 2147483647, F = .9, U = 3.85, T = 6.85;
  const mat = (color, roughness, o = {}, extra = '') => lit(new THREE.MeshPhysicalMaterial({ color, roughness, ...o }), extra), glow = (color, warm, k) => mat(color, .7, { emissive: new THREE.Color(1, .56, .24).multiplyScalar(warm), emissiveIntensity: k });
  const M = {
    conc: mat(0xb9b7b0, .85, {}, 'diffuseColor.rgb*=.84+.24*f2(wp.xz*34.+wp.y*40.);'), black: mat(0x1b1918, .8), steel: mat(0x101112, .4), oak: mat(0x7d6650, .7), dark: mat(0x3a2519, .55), linen: mat(0xb5aea0, .9), rust: mat(0x8e3d20, .85),
    wall: glow(0xb9ab94, 1, .85), floor: glow(0x8a8074, 1, .3), ceil: glow(0x8a6038, 1, .8), room: glow(0xc9b79c, 1, .8), lamp: new THREE.MeshBasicMaterial({ color: new THREE.Color(5, 3.1, 1.5) }),
    water: mat(0x070d0f, .07, { clearcoat: 1, clearcoatRoughness: .04 }), land: mat(0x3b3a2c, 1, {}, 'diffuseColor.rgb*=.55+.9*f2(wp.xz*48.);'), rock: mat(0x85847e, .95, {}, 'diffuseColor.rgb*=.6+.7*f2(wp.xz*60.+wp.y*50.);'), needle: mat(0x435047, .9), leaf: mat(0x4c6130, .85),
    glass: new THREE.MeshPhysicalMaterial({ color: 0xbfd0d0, roughness: .03, transparent: true, opacity: .13, depthWrite: false }),
  };
  const B = {}, box = (m, a, b, c, d, e, f) => { const g = new THREE.BoxGeometry(b - a, d - c, f - e); g.translate((a + b) / 2, (c + d) / 2, (e + f) / 2); (B[m] ||= []).push(g); };
  const many = (m, g, list, shade) => { const o = new THREE.InstancedMesh(g, M[m], list.length); list.forEach((l, i) => o.setMatrixAt(i, l)); o.castShadow = o.receiveShadow = true; o.frustumCulled = false; o.userData.nohit = 1; G.add(o); return o; }, P = (x, y, z, sx = 1, sy = 1, sz = 1, q = new THREE.Quaternion()) => new THREE.Matrix4().compose(new THREE.Vector3(x, y, z), q, new THREE.Vector3(sx, sy, sz));

  // the lake, and the shore behind and beside the house
  box('water', -14, 13, -.7, 0, -7, 12.4);
  { const g = new THREE.BoxGeometry(27, 1.4, 5.6, 110, 1, 26); g.translate(-.5, 0, -4.2); const p = g.attributes.position; for (let i = 0; i < p.count; i++) if (p.getY(i) > 0) { const x = p.getX(i), z = p.getZ(i), side = Math.max(0, Math.abs(x) - 10.5) * .35, k = Math.min(1, Math.max(0, (-1.6 - z + side) / 1.7)); p.setY(i, -.12 + .92 * k * k * (3 - 2 * k) + .07 * Math.sin(x * 2.1 + z) * Math.sin(z * 2.7 - x * .7)); } g.computeVertexNormals(); (B.land ||= []).push(g); }
  { const L = []; for (let i = 0; i < 46; i++) { const e = rnd() < .5 ? -1 : 1, x = e < 0 ? -11.8 - rnd() * 2 : 11.8 + rnd() * 1, z = -3.4 + rnd() * 3.2, s = .14 + Math.pow(rnd(), 2.4) * .75; L.push(P(x, .02, z, s * 1.3, s * .8, s, new THREE.Quaternion().setFromEuler(new THREE.Euler(rnd(), rnd() * 6, rnd())))); } const g = new THREE.IcosahedronGeometry(1, 4), p = g.attributes.position; for (let i = 0; i < p.count; i++) { const x = p.getX(i), y = p.getY(i), z = p.getZ(i), k = 1 + .13 * Math.sin(x * 3.1 + y * 2) * Math.sin(z * 3.7 - x) + .06 * Math.sin(y * 7 + z * 5); p.setXYZ(i, x * k, y * k, z * k); } g.computeVertexNormals(); many('rock', g, L); }

  // floor, terrace and jetty on their posts; every board is its own piece
  box('conc', -11, 11, F - .34, F, -4.3, 4.3); box('floor', -10.9, 10.9, F, F + .02, -4.1, 4.15);
  { const L = []; for (let z = 4.42; z < 7.7; z += .235) L.push(P(0, F - .07, z, 22.4, .12, .2)); for (let z = 7.9; z < 12.1; z += .235) L.push(P(9.2, F - .11, z, 2, .1, .2)); many('oak', new THREE.BoxGeometry(1, 1, 1), L); }
  box('steel', -11.2, 11.2, F - .36, F - .14, 7.45, 7.66); for (const x of [8.3, 10]) box('steel', x, x + .12, F - .3, F - .17, 7.7, 12.1);
  for (let x = -10.6; x < 11; x += 3.5) for (const z of [2, 7.3]) box('steel', x, x + .16, -.1, F - .3, z, z + .16); for (const z of [9.6, 11.8]) for (const x of [8.4, 9.9]) box('steel', x, x + .13, -.1, F - .2, z, z + .13);

  // the long wall, the roof with its courtyard opening, the glass
  box('conc', -13.6, 11.2, .4, 3.5, -4.6, -4.25); box('wall', -10.9, 11, F, 3.5, -4.25, -4.19); box('wall', -11, -10.85, F, 3.5, -4.2, .6);
  for (const [a, b, c, d] of [[-12, -8.2, -5.2, 5.6], [-5.6, 12, -5.2, 5.6], [-8.2, -5.6, -5.2, -.6], [-8.2, -5.6, 3.6, 5.6]]) { box('conc', a, b, 3.54, U, c, d); box('ceil', a + (a < -11 ? .5 : 0), b - (b > 11 ? .5 : 0), 3.5, 3.54, Math.max(c, -4.6), Math.min(d, 5.2)); }
  const pane = (a, b, c, d, e, f) => { const g = new THREE.BoxGeometry(b - a, d - c, f - e), o = new THREE.Mesh(g, M.glass); o.position.set((a + b) / 2, (c + d) / 2, (e + f) / 2); o.userData.nohit = 1; o.renderOrder = 3; G.add(o); };
  pane(-11, 11, F, 3.5, 4.17, 4.2); pane(10.97, 11, F, 3.5, -4.2, 4.2); pane(-8.2, -8.17, F, 3.5, -.6, 3.6); pane(-5.6, -5.57, F, 3.5, -.6, 3.6);
  for (let i = 0; i <= 9; i++) { const x = -11 + i * 22 / 9; box('steel', x - .045, x + .045, F, 3.5, 4.12, 4.25); } for (const z of [-1.4, 1.4]) box('steel', 10.92, 11.05, F, 3.5, z - .045, z + .045); for (const y of [F, 3.42]) box('steel', -11, 11, y, y + .08, 4.12, 4.25);
  for (const x of [-10.8, -3.6, 3.6, 10.8]) box('steel', x - .07, x + .07, F, 3.5, 5.2, 5.34);

  // what you see through it
  box('dark', 1, 5.4, F, 3.3, -4.15, -3.5); box('dark', 1.6, 4.9, F, F + .92, -1.9, -1); box('steel', 1.5, 5, F + .92, F + .98, -2, -.9); box('conc', 5.9, 6.7, F, 3.5, -4.2, -1.6);
  box('oak', .4, 3.6, F + .72, F + .8, 1.2, 2.3); for (const x of [.8, 3]) box('oak', x, x + .16, F, F + .72, 1.4, 2.1); for (const z of [.75, 2.55]) for (let x = .7; x < 3.4; x += .76) { box('dark', x, x + .42, F + .42, F + .47, z, z + .4); box('dark', x, x + .42, F + .7, F + .84, z < 1 ? z : z + .36, z < 1 ? z + .05 : z + .41); for (const [a, b] of [[0, 0], [.38, 0], [0, .36], [.38, .36]]) box('dark', x + a, x + a + .04, F, F + .42, z + b, z + b + .04); }
  for (const x of [1.1, 2, 2.9]) { box('steel', x - .012, x + .012, F + 1.85, 3.5, 1.74, 1.76); const c = new THREE.ConeGeometry(.24, .2, 24, 1, true); c.translate(x, F + 1.8, 1.75); (B.steel ||= []).push(c); const s = new THREE.SphereGeometry(.09, 12, 8); s.translate(x, F + 1.72, 1.75); (B.lamp ||= []).push(s); }
  box('linen', 7.3, 10.3, F + .1, F + .45, -3.3, -2.3); box('linen', 7.3, 10.3, F + .45, F + .85, -3.4, -3.1); box('linen', 9.4, 10.3, F + .1, F + .45, -2.3, -.8); box('rust', 7.6, 8.1, F + .45, F + .85, -3.1, -2.9); { const c = new THREE.CylinderGeometry(.55, .55, .36, 32); c.translate(8.2, F + .2, -1); B.steel.push(c); }
  for (let i = 0; i <= 5; i++) { const x = 7.1 + i * .7; box('oak', x, x + .05, F, 3.2, -4.18, -3.86); } for (let j = 0; j < 5; j++) { const y = F + .1 + j * .5; box('oak', 7.1, 10.65, y, y + .05, -4.18, -3.86); for (let x = 7.2; x < 10.5; x += .07 + rnd() * .05) if (rnd() < .72) box(['linen', 'rust', 'dark', 'linen', 'steel'][rnd() * 5 | 0], x, x + .05, y + .05, y + .28 + rnd() * .12, -4.12, -3.92); }
  for (let i = 0; i < 13; i++) box('oak', -3.4 + i * .26, -3.08 + i * .26, F + .2 + i * .21, F + .26 + i * .21, -4.1, -3.1); box('oak', -10.6, -8.8, F + .72, F + .78, -4.1, -3.4); for (const x of [-9.6, -2.4, 3.2, 8.6]) { const s = new THREE.SphereGeometry(.07, 10, 8); s.translate(x, 3.49, 0); B.lamp.push(s); }

  // the bedroom across the roof: open to the lake, clad in blackened battens
  box('black', -3.3, 3.3, U, U + .3, -4.95, 8.6); box('black', -3.3, 3.3, T - .28, T, -4.95, 8.6); box('black', -3.3, -3.08, U, T, -4.95, 8.6); box('black', 3.08, 3.3, U, T, -4.95, 1.6); box('black', 3.08, 3.3, U, T, 3.2, 8.6); box('black', 3.08, 3.3, U, U + 1, 1.6, 3.2); box('black', 3.08, 3.3, T - .7, T, 1.6, 3.2); box('black', -3.3, 3.3, U, T, -4.95, -4.75);
  box('room', -3.08, -3.05, U + .3, T - .28, -4.7, 7.4); box('room', 3.05, 3.08, U + .3, T - .28, -4.7, 1.6); box('room', 3.05, 3.08, U + .3, T - .28, 3.2, 7.4); box('ceil', -3.05, 3.05, T - .31, T - .28, -4.7, 7.4); box('ceil', -3.05, 3.05, U + .3, U + .33, -4.7, 8.5); box('ceil', -3.05, 1, U + .3, T - .28, -.4, -.3);
  { const L = []; for (let z = -4.9; z < 8.6; z += .19) for (const s of [-1, 1]) if (s < 0 || z < 1.5 || z > 3.2) L.push(P(s * 3.33, (U + T) / 2, z, .06, T - U, .12)); many('black', new THREE.BoxGeometry(1, 1, 1), L); }
  pane(-3.05, 3.05, U + .33, T - .31, 7.4, 7.43); for (const x of [-3, -1, 1, 3]) box('steel', x - .04, x + .04, U + .33, T - .31, 7.36, 7.46);
  box('dark', .4, 2.6, U + .33, U + .55, 2.7, 5); box('linen', .45, 2.55, U + .55, U + .8, 2.75, 4.95); box('rust', .42, 2.58, U + .8, U + .84, 4.1, 4.97); { const c = new THREE.CylinderGeometry(.55, .4, .55, 32); c.scale(1.4, 1, .8); c.translate(-1.7, U + .62, 6); (B.linen ||= []).push(c); }

  // trees made the way model makers do: wire trunks and thousands of clipped fibres
  { const N = [], up = new THREE.Vector3(0, 1, 0), d = new THREE.Vector3(), q = new THREE.Quaternion(), per = small ? 420 : 900, spots = [[-12.9, -5.7, 6.4], [-11.2, -6.3, 8], [-9.3, -5.9, 5.6], [-6.9, -6.4, 7.4], [-4.9, -6, 9], [4.7, -6.2, 8.6], [6.6, -6.5, 6.2], [8.7, -6, 7.9], [10.6, -6.4, 9.2], [12.3, -5.7, 6.6], [12.2, -4.2, 4.6], [-13.1, -4.1, 4.2]];
    for (const [x, z, h] of spots) { box('dark', x - .06, x + .06, .5, h * .92, z - .06, z + .06); for (let i = 0; i < per; i++) { const k = Math.pow(rnd(), .8), tier = .72 + .28 * Math.abs(Math.sin(k * 26)), r = h * .16 * (1.02 - k) * tier + .03, a = rnd() * 6.2832, y = .9 + k * (h - .9); d.set(Math.cos(a), -.34 + rnd() * .3, Math.sin(a)).normalize(); q.setFromUnitVectors(up, d); N.push(P(x + d.x * r / 2, y + d.y * r / 2, z + d.z * r / 2, .05, r, .05, q)); } } many('needle', new THREE.BoxGeometry(1, 1, 1), N);
    const L = []; box('dark', -6.96, -6.84, F - .2, 3.7, 1.4, 1.52); for (let i = 0; i < (small ? 420 : 900); i++) { const a = rnd() * 6.2832, c = rnd() * 2 - 1, r = Math.pow(rnd(), .4) * 1.35, s = Math.sqrt(1 - c * c); q.setFromEuler(new THREE.Euler(rnd() * 6, rnd() * 6, rnd() * 6)); L.push(P(-6.9 + Math.cos(a) * s * r, 4.2 + c * r * .8, 1.45 + Math.sin(a) * s * r, .13, .13, .02, q)); } many('leaf', new THREE.BoxGeometry(1, 1, 1), L); }

  for (const [m, l] of Object.entries(B)) { const o = new THREE.Mesh(mergeGeometries(l.map(g => g.index ? g.toNonIndexed() : g)), M[m]); o.castShadow = m !== 'lamp' && m !== 'water'; o.receiveShadow = m !== 'lamp'; G.add(o); }
  return G;
}
