/* eslint-disable */
// The two spacecraft, built from parts with physically based materials.
import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { NOISE } from './earth.js';

const V = (x, y, z) => new THREE.Vector3(x, y, z);
let seed = 7; const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;

// Crumpled foil: folded planes in random directions, tileable, turned into a normal map
function crinkle(n = 512, amt = 2.6) {
  const waves = Array.from({ length: 26 }, (_, i) => { const f = 1 + i * .55, a = rnd() * 6.283; return [Math.round(Math.cos(a) * f), Math.round(Math.sin(a) * f), rnd(), 1 / (1 + f * .8)]; });
  const h = new Float32Array(n * n), tau = 6.28318;
  for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) {
    const u = x / n + .035 * Math.sin(tau * (2 * y / n + .2)) + .015 * Math.sin(tau * (5 * y / n)), v = y / n + .035 * Math.sin(tau * (3 * x / n)) + .012 * Math.sin(tau * (7 * x / n + .4)); let s = 0;
    for (const [kx, ky, p, a] of waves) { const q = kx * u + ky * v + p; s += Math.abs((q - Math.floor(q)) * 2 - 1) * a; } h[y * n + x] = s;
  }
  const c = document.createElement('canvas'); c.width = c.height = n; const g = c.getContext('2d'), im = g.createImageData(n, n);
  for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) {
    const dx = (h[y * n + (x + 1) % n] - h[y * n + (x + n - 1) % n]) * amt * n / 64, dy = (h[((y + 1) % n) * n + x] - h[((y + n - 1) % n) * n + x]) * amt * n / 64, l = 1 / Math.hypot(dx, dy, 1), i = (y * n + x) * 4;
    im.data[i] = (-dx * l * .5 + .5) * 255; im.data[i + 1] = (dy * l * .5 + .5) * 255; im.data[i + 2] = (l * .5 + .5) * 255; im.data[i + 3] = 255;
  }
  g.putImageData(im, 0, 0); const t = new THREE.CanvasTexture(c); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.anisotropy = 8; return t;
}
function draw(w, h, fn, srgb = true) { const c = document.createElement('canvas'); c.width = w; c.height = h; fn(c.getContext('2d'), w, h); const t = new THREE.CanvasTexture(c); if (srgb) t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 12; return t; }

function cells(base, cols, rows) {
  return draw(1024, 1024, (g, w, h) => {
    g.fillStyle = '#b9bcc2'; g.fillRect(0, 0, w, h); const cw = w / cols, ch = h / rows;
    for (let y = 0; y < rows; y++) for (let x = 0; x < cols; x++) {
      const k = rnd() * 9 - 4; g.fillStyle = `rgb(${base[0] + k | 0},${base[1] + k | 0},${base[2] + k * 1.8 | 0})`; const X = x * cw + 2.5, Y = y * ch + 2.5, W = cw - 5, H = ch - 5, b = 9;
      g.beginPath(); g.moveTo(X + b, Y); g.lineTo(X + W - b, Y); g.lineTo(X + W, Y + b); g.lineTo(X + W, Y + H - b); g.lineTo(X + W - b, Y + H); g.lineTo(X + b, Y + H); g.lineTo(X, Y + H - b); g.lineTo(X, Y + b); g.fill();
      g.fillStyle = 'rgba(190,196,210,.30)'; for (let i = 1; i < 12; i++) g.fillRect(X, Y + H * i / 12, W, 1); g.fillStyle = 'rgba(205,210,220,.75)'; g.fillRect(X + W * .33, Y, 2, H); g.fillRect(X + W * .67, Y, 2, H);
    }
  });
}
function panelBump() {
  return draw(1024, 1024, (g, w, h) => {
    g.fillStyle = '#fff'; g.fillRect(0, 0, w, h); g.strokeStyle = '#777'; g.lineWidth = 5;
    for (const [x, y, W, H] of [[30, 30, 560, 420], [620, 30, 374, 420], [30, 480, 374, 514], [434, 480, 560, 514]]) { g.strokeRect(x, y, W, H); g.fillStyle = '#888'; for (let i = 0; i <= 8; i++) for (const [a, b] of [[x + 16 + (W - 32) * i / 8, y + 16], [x + 16 + (W - 32) * i / 8, y + H - 16]]) { g.beginPath(); g.arc(a, b, 5, 0, 7); g.fill(); } }
  }, false);
}
let M;
function materials() {
  if (M) return M;
  const n = crinkle(), n2 = n.clone(); n2.repeat.set(2, 2); n2.needsUpdate = true; const S = o => new THREE.MeshStandardMaterial(o), P = o => new THREE.MeshPhysicalMaterial(o);
  return M = {
    gold: P({ color: 0xe0a549, metalness: 1, roughness: .30, normalMap: n, normalScale: new THREE.Vector2(.34, .34), side: THREE.DoubleSide }),
    silver: P({ color: 0xc9cbd0, metalness: 1, roughness: .3, normalMap: n2, normalScale: new THREE.Vector2(.3, .3) }),
    black: P({ color: 0x1b1c20, metalness: .55, roughness: .42, normalMap: n2, normalScale: new THREE.Vector2(.26, .26) }),
    white: S({ color: 0xdedfdd, metalness: 0, roughness: .55, bumpMap: panelBump(), bumpScale: 1.4 }),
    paint: S({ color: 0xe4e4e0, metalness: 0, roughness: .5, side: THREE.DoubleSide }),
    alu: S({ color: 0xb4b7bc, metalness: 1, roughness: .36 }),
    steel: S({ color: 0x7b7e85, metalness: 1, roughness: .28 }),
    dark: S({ color: 0x15161a, metalness: .3, roughness: .5 }),
    carbon: P({ color: 0x1a1613, metalness: .2, roughness: .38, clearcoat: .8, clearcoatRoughness: .25 }),
    copper: S({ color: 0xa9623c, metalness: 1, roughness: .33 }),
    glass: P({ color: 0x05070c, metalness: .1, roughness: .04, clearcoat: 1 }),
    mirror: S({ color: 0xdfe5ee, metalness: 1, roughness: .1 }),
    cellA: P({ map: cells([17, 22, 46], 6, 6), metalness: .35, roughness: .3, clearcoat: 1, clearcoatRoughness: .06 }),
    cellB: P({ map: cells([22, 36, 84], 6, 8), metalness: .35, roughness: .32, clearcoat: 1, clearcoatRoughness: .08 }),
    back: S({ color: 0x3a3631, metalness: .1, roughness: .7 })
  };
}
function kit(root) {
  const add = (g, m, p, r, to = root) => { const o = new THREE.Mesh(g, m); if (p) o.position.copy(p); if (r) o.rotation.set(r.x, r.y, r.z); o.castShadow = o.receiveShadow = true; to.add(o); return o; };
  const rod = (a, b, r, m, to = root) => { const d = b.clone().sub(a), o = add(new THREE.CylinderGeometry(r, r, d.length(), 10), m, a.clone().add(b).multiplyScalar(.5), null, to); o.quaternion.setFromUnitVectors(V(0, 1, 0), d.normalize()); return o; };
  const box = (x, y, z, m, p, r, to, b = .02) => add(new RoundedBoxGeometry(x, y, z, 3, Math.min(b, x / 2.1, y / 2.1, z / 2.1)), m, p, r, to);
  const cyl = (r1, r2, h, m, p, r, to, s = 40, open) => add(new THREE.CylinderGeometry(r1, r2, h, s, 1, !!open), m, p, r, to);
  return { add, rod, box, cyl };
}
function wing(parent, sign, x, n, w, l, gap, root, mat, m, k) {
  const g = new THREE.Group(); g.position.set(x, 0, sign * root); parent.add(g);
  k.cyl(.075, .075, .2, m.steel, V(0, 0, sign * .08), V(Math.PI / 2, 0, 0), g);
  const y0 = .62; k.rod(V(0, 0, sign * .15), V(-w * .38, 0, sign * y0), .022, m.dark, g); k.rod(V(0, 0, sign * .15), V(w * .38, 0, sign * y0), .022, m.dark, g); k.rod(V(-w * .4, 0, sign * y0), V(w * .4, 0, sign * y0), .024, m.dark, g);
  for (let i = 0; i < n; i++) {
    const z = sign * (y0 + .05 + l / 2 + i * (l + gap));
    k.box(w, .035, l, m.back, V(0, -.004, z), null, g, .008);
    const f = k.add(new THREE.PlaneGeometry(w - .04, l - .04), mat, V(0, .0165, z), V(-Math.PI / 2, 0, 0), g); f.castShadow = false;
    k.rod(V(-w / 2, 0, z - l / 2), V(-w / 2, 0, z + l / 2), .014, m.alu, g); k.rod(V(w / 2, 0, z - l / 2), V(w / 2, 0, z + l / 2), .014, m.alu, g);
    if (i) for (const s of [-.32, .32]) k.box(.09, .05, gap + .05, m.steel, V(s * w, 0, z - sign * (l + gap) / 2), null, g, .01);
  }
  return g;
}

export function makeTug() {
  const m = materials(), root = new THREE.Group(), k = kit(root), { rod, box, cyl, add } = k, X = Math.PI / 2;
  const part = n => { const g = new THREE.Group(); g.name = n; root.add(g); return g; };
  // bus
  box(1.36, 1.34, 1.34, m.gold, V(.42, 0, 0), null, root, .05);
  for (const s of [-1, 1]) { box(1.1, .82, .03, m.white, V(.42, .12, s * .685)); box(.98, .22, .025, m.mirror, V(.42, -.45, s * .69)); }
  box(1.12, .03, 1.1, m.white, V(.42, .685, 0));
  for (const [y, z] of [[-1, -1], [-1, 1], [1, -1], [1, 1]]) { rod(V(-.28, y * .66, z * .66), V(1.12, y * .66, z * .66), .028, m.alu); // edge rails
    for (const x of [-.22, 1.06]) { box(.13, .1, .1, m.dark, V(x, y * .74, z * .74)); for (const [a, r] of [[V(0, y * .09, 0), V(y > 0 ? Math.PI : 0, 0, 0)], [V(0, 0, z * .09), V(z > 0 ? -X : X, 0, 0)]]) cyl(.014, .04, .09, m.steel, V(x, y * .74, z * .74).add(a), r, root, 20, false); } }
  // lettering
  const label = draw(1024, 256, (g, w, h) => { g.clearRect(0, 0, w, h); g.fillStyle = '#16171a'; g.font = '600 168px "Host Grotesk",Helvetica,Arial,sans-serif'; g.textBaseline = 'middle'; g.fillText('SPACE', 40, h / 2 + 8); });
  for (const s of [-1, 1]) { const o = add(new THREE.PlaneGeometry(.78, .195), new THREE.MeshStandardMaterial({ map: label, transparent: true, roughness: .6, polygonOffset: true, polygonOffsetFactor: -2 }), V(.36, .3, s * .7025), V(0, s < 0 ? Math.PI : 0, 0)); o.castShadow = false; }
  // tank bay: open truss with two pressure vessels
  const tanks = part('tanks');
  for (const z of [-.36, .36]) {
    const t = add(new THREE.SphereGeometry(.345, 48, 32), m.carbon, V(-.72, 0, z), null, tanks); t.scale.set(1.12, 1, 1);
    for (const r of [-.14, .14]) { const o = add(new THREE.TorusGeometry(.327, .011, 8, 64), m.alu, V(-.72 + r, 0, z), V(0, X, 0), tanks); }
    cyl(.05, .05, .1, m.steel, V(-.72, .36, z), null, tanks, 20); rod(V(-.72, .4, z), V(-.3, .5, z * .8), .014, m.copper, tanks);
  }
  for (const y of [-.58, .58]) for (const z of [-.6, .6]) { rod(V(-.26, y, z), V(-1.22, y * .86, z * .86), .024, m.alu); rod(V(-.26, y, z), V(-1.22, -y * .86, z * .86), .012, m.alu); }
  for (const y of [-.58, .58]) { rod(V(-.26, y, .6), V(-1.22, y * .86, -.52), .012, m.alu); }
  // engines
  const eng = part('engine'); box(.07, 1.08, 1.12, m.dark, V(-1.25, 0, 0), null, root, .02); box(.05, .9, .94, m.gold, V(-1.3, 0, 0));
  const glow = new THREE.MeshBasicMaterial({ color: new THREE.Color(.35, .75, 1.6), transparent: true, opacity: 0, blending: THREE.AdditiveBlending, depthWrite: false });
  const plume = new THREE.ShaderMaterial({ transparent: true, depthWrite: false, side: THREE.DoubleSide, blending: THREE.AdditiveBlending, uniforms: { k: { value: 0 } }, vertexShader: 'varying vec2 v;varying float f;void main(){v=uv;vec4 p=modelViewMatrix*vec4(position,1.);f=abs(dot(normalize(normalMatrix*normal),normalize(-p.xyz)));gl_Position=projectionMatrix*p;}', fragmentShader: 'uniform float k;varying vec2 v;varying float f;void main(){float a=pow(v.y,2.6)*pow(f,1.6)*k;gl_FragColor=vec4(mix(vec3(.12,.32,1.),vec3(.62,.86,1.),pow(v.y,6.))*a*.75,1.);}' });
  for (const [y, z] of [[.24, -.24], [.24, .24], [-.24, -.24], [-.24, .24]]) {
    cyl(.175, .165, .15, m.steel, V(-1.39, y, z), V(0, 0, X), eng, 48); cyl(.13, .13, .012, m.dark, V(-1.468, y, z), V(0, 0, X), eng, 40); add(new THREE.TorusGeometry(.1, .022, 12, 48), m.copper, V(-1.47, y, z), V(0, X, 0), eng);
    const gl = add(new THREE.TorusGeometry(.1, .02, 10, 48), glow, V(-1.482, y, z), V(0, X, 0), eng); gl.castShadow = false;
    const pl = add(new THREE.CylinderGeometry(.09, .34, 2.3, 32, 1, true), plume, V(-2.63, y, z), V(0, 0, -X), eng); pl.castShadow = pl.receiveShadow = false;
  }
  // docking end
  const claw = part('claw'); add(new THREE.TorusGeometry(.5, .045, 16, 72), m.alu, V(1.14, 0, 0), V(0, X, 0), claw); cyl(.46, .46, .06, m.dark, V(1.12, 0, 0), V(0, 0, X), claw, 56); cyl(.1, .15, .3, m.steel, V(1.27, 0, 0), V(0, 0, -X), claw); cyl(.055, .055, .2, m.copper, V(1.48, 0, 0), V(0, 0, X), claw, 24);
  const arms = [];
  for (let i = 0; i < 3; i++) {
    const a = i / 3 * Math.PI * 2 + X, h = new THREE.Group(); h.rotation.x = a; h.position.x = 1.17; claw.add(h); const p = new THREE.Group(); p.position.y = .5; h.add(p); arms.push(p);
    cyl(.06, .06, .15, m.steel, V(0, 0, 0), V(X, 0, 0), p, 28); for (const z of [-.035, .035]) rod(V(0, 0, z), V(.42, .12, z), .02, m.white, p);
    cyl(.045, .045, .12, m.steel, V(.42, .12, 0), V(X, 0, 0), p, 24); rod(V(.42, .12, 0), V(.7, .02, 0), .028, m.alu, p); box(.07, .13, .11, m.dark, V(.72, -.02, 0), null, p); box(.05, .035, .1, m.copper, V(.74, -.09, 0), null, p);
  }
  // sensors
  const eyes = part('eyes'); box(.24, .2, .42, m.white, V(1.0, .82, 0), null, eyes, .03); for (const z of [-.11, .11]) { cyl(.068, .068, .12, m.dark, V(1.15, .83, z), V(0, 0, X), eyes, 32); cyl(.052, .052, .01, m.glass, V(1.208, .83, z), V(0, 0, X), eyes, 32); }
  const lamp = add(new THREE.SphereGeometry(.018, 12, 8), new THREE.MeshBasicMaterial({ color: new THREE.Color(3, .25, .15) }), V(1.13, .75, 0), null, eyes);
  const beam = add(new THREE.ConeGeometry(.62, 2.6, 48, 1, true), new THREE.ShaderMaterial({ transparent: true, depthWrite: false, side: THREE.DoubleSide, uniforms: { k: { value: 0 } }, vertexShader: 'varying vec2 v;void main(){v=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}', fragmentShader: 'uniform float k;varying vec2 v;void main(){float s=smoothstep(.96,1.,sin(v.x*200.));gl_FragColor=vec4(.8,.1,.05,(.08+.5*s)*v.y*k);}' }), V(2.5, .83, 0), V(0, 0, X), eyes); beam.castShadow = false;
  for (const z of [-.3, .3]) cyl(.1, .07, .22, m.dark, V(-.05, .82, z), V(z * .7, 0, .35), root, 32, true);
  // antenna
  const an = new THREE.Group(); an.position.set(.35, -.74, .25); root.add(an); rod(V(0, 0, 0), V(0, -.28, .08), .025, m.steel, an); const dish = add(new THREE.LatheGeometry(Array.from({ length: 16 }, (_, i) => new THREE.Vector2(i / 15 * .3, (i / 15) ** 2 * .1)), 48), m.paint, V(0, -.3, .1), V(2.5, 0, 0), an); rod(V(0, -.3, .1), V(0, -.44, .2), .01, m.dark, an);
  rod(V(.8, .7, -.5), V(.95, 1.35, -.62), .008, m.steel); rod(V(.0, -.7, -.5), V(-.1, -1.3, -.6), .008, m.steel);
  // wings
  const w = part('wings'), wings = [-1, 1].map(s => wing(w, s, .3, 3, 1.16, 1.22, .05, .7, m.cellA, m, k));
  return { root, arms, wings, glow, plume, beam: beam.material, lamp };
}

export function makeSat() {
  const m = materials(), root = new THREE.Group(), k = kit(root), { rod, box, cyl, add } = k, X = Math.PI / 2;
  box(1.9, 2.0, 1.7, m.black, null, null, root, .04); for (const s of [-1, 1]) { box(1.62, 1.66, .03, m.mirror, V(0, 0, s * .86)); for (let i = -2; i <= 2; i++) box(.012, 1.66, .034, m.dark, V(i * .32, 0, s * .861)); }
  box(1.7, .05, 1.5, m.gold, V(0, 1.01, 0)); box(1.7, .05, 1.5, m.gold, V(0, -1.01, 0)); box(.05, 1.8, 1.5, m.silver, V(-.96, 0, 0)); box(.05, 1.8, 1.5, m.gold, V(.96, 0, 0));
  // launch ring, the part the tug grips
  add(new THREE.TorusGeometry(.5, .05, 16, 80), m.alu, V(-1.12, 0, 0), V(0, X, 0)); cyl(.5, .56, .14, m.alu, V(-1.04, 0, 0), V(0, 0, X), root, 64, true); cyl(.13, .22, .26, m.steel, V(-1.08, 0, 0), V(0, 0, -X), root, 40, true); cyl(.03, .03, .12, m.copper, V(-1.04, .3, .16), V(0, 0, X), root, 16);
  const bowl = new THREE.LatheGeometry(Array.from({ length: 24 }, (_, i) => new THREE.Vector2(i / 23 * .88, (i / 23) ** 2 * .27)), 72);
  for (const s of [-1, 1]) { const g = new THREE.Group(); g.position.set(.55, s * 1.05, 0); g.rotation.z = s > 0 ? -.62 : Math.PI + .62; root.add(g); rod(V(0, 0, 0), V(0, .5, 0), .035, m.dark, g); add(bowl, m.paint, V(0, .52, 0), null, g); for (let i = 0; i < 3; i++) { const a = i * 2.094; rod(V(Math.cos(a) * .7, .69, Math.sin(a) * .7), V(0, 1.2, 0), .012, m.dark, g); } cyl(.05, .08, .16, m.gold, V(0, 1.18, 0), null, g, 24); }
  box(.5, .4, .5, m.white, V(1.15, 0, .3)); cyl(.12, .07, .3, m.alu, V(1.5, 0, .3), V(0, 0, -X), root, 32, true); cyl(.09, .05, .25, m.alu, V(1.1, .5, -.35), V(0, 0, -X), root, 32, true); rod(V(.9, .9, -.7), V(1.5, 1.7, -.95), .01, m.steel);
  const wings = [-1, 1].map(s => wing(root, s, 0, 4, 1.62, 1.75, .06, .85, m.cellB, m, k));
  return { root, wings };
}

// Re-entry plasma: a hot sheath and a long wake, flowing along -x
export function makePlasma() {
  const g = new THREE.Group(), u = { time: { value: 0 }, k: { value: 0 } };
  const shell = (len, r0, r1, pow, gain, hot) => {
    const pts = Array.from({ length: 60 }, (_, i) => { const q = i / 59; return new THREE.Vector2(.02 + r0 * Math.sqrt(Math.min(1, q * 9)) + (r1 - r0) * q, -q * len); });
    const me = new THREE.Mesh(new THREE.LatheGeometry(pts, 72), new THREE.ShaderMaterial({ transparent: true, depthWrite: false, side: THREE.DoubleSide, blending: THREE.AdditiveBlending, uniforms: { ...u, gain: { value: gain }, pw: { value: pow }, hot: { value: hot }, len: { value: len } },
      vertexShader: 'varying vec3 o;varying float f,q;void main(){o=position;q=uv.y;vec4 p=modelViewMatrix*vec4(position,1.);f=abs(dot(normalize(normalMatrix*normal),normalize(-p.xyz)));gl_Position=projectionMatrix*p;}',
      fragmentShader: `uniform float time,k,gain,pw,hot,len;varying vec3 o;varying float f,q;${NOISE}
       void main(){float d=-o.y;vec3 s=vec3(o.x*2.2,d*.42-time*5.5,o.z*2.2);float n=fbm(s,3)*1.07,st=fbm(vec3(o.x*5.,d*.16-time*7.,o.z*5.),3)*1.05;
        float a=pow(1.-d/len,pw)*smoothstep(.22,.78,n*.7+st*.5)*pow(f,1.5)*gain*k;
        vec3 c=mix(vec3(1.,.20,.05),vec3(1.,.55,.22),smoothstep(.3,.7,n));c=mix(c,vec3(1.,.90,.78),exp(-d*hot)*.9);gl_FragColor=vec4(c*a,1.);
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
       }` })); me.rotation.z = -Math.PI / 2; me.renderOrder = 4; g.add(me); return me;
  };
  shell(9, 1.9, 1.5, 1.6, .52, .5).position.x = 1.9; shell(34, 1.5, 2.6, 2.1, .62, .22).position.x = 1.6; shell(70, .8, 3.4, 2.4, .55, .1).position.x = 1.4;
  const n = 420, p = new Float32Array(n * 3), s = new Float32Array(n); for (let i = 0; i < n; i++) { p.set([Math.random(), (Math.random() - .5), (Math.random() - .5)], i * 3); s[i] = Math.random(); }
  const b = new THREE.BufferGeometry(); b.setAttribute('position', new THREE.BufferAttribute(p, 3)); b.setAttribute('s', new THREE.BufferAttribute(s, 1));
  const sp = new THREE.Points(b, new THREE.ShaderMaterial({ transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, uniforms: u, vertexShader: 'attribute float s;uniform float time;varying float a;void main(){float q=fract(position.x+time*(.25+s*.5));a=(1.-q)*(1.-q);vec3 p=vec3(1.-q*46.,position.yz*(2.4+q*7.));gl_Position=projectionMatrix*modelViewMatrix*vec4(p,1.);gl_PointSize=min((1.+s*s*60.)/gl_Position.w*2.4+1.,7.);if(gl_Position.w<5.)a=0.;}', fragmentShader: 'uniform float k;varying float a;void main(){float d=length(gl_PointCoord-.5)*2.;gl_FragColor=vec4(vec3(1.,.6,.25)*a*k*exp(-d*d*3.)*1.6,1.);}' })); sp.frustumCulled = false; g.add(sp);
  return { group: g, u };
}
