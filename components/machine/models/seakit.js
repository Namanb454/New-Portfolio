// Shared tools: noise, and simple solids. One unit is one metre.
import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
export const { PI, sin, cos, abs, min, max, sqrt, hypot, floor, exp } = Math, TAU = PI * 2;
export const cl = (x, a = 0, b = 1) => min(b, max(a, x)), sm = (a, b, x) => { x = cl((x - a) / (b - a)); return x * x * (3 - 2 * x); }, mix = (a, b, k) => a + (b - a) * k, V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z);
let sd = 41; export const rnd = () => (sd = (sd * 16807) % 2147483647) / 2147483647;

/* a tiling block of noise, shared by every shader and by the seabed's shape */
const N = 64, G = new Float32Array(N ** 3); { const lat = [8, 16, 32].map(n => ({ n, d: Float32Array.from({ length: n ** 3 }, rnd) })), f = x => x * x * x * (x * (x * 6 - 15) + 10); let i = 0;
  for (let z = 0; z < N; z++) for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) { let s = 0, a = .57; for (const { n, d } of lat) { const k = n / N, X = x * k, Y = y * k, Z = z * k, a0 = X | 0, b0 = Y | 0, c0 = Z | 0, a1 = (a0 + 1) % n, b1 = (b0 + 1) % n, c1 = (c0 + 1) % n, u = f(X - a0), v = f(Y - b0), w = f(Z - c0), q = (i, j, k) => d[(k * n + j) * n + i]; s += a * mix(mix(mix(q(a0, b0, c0), q(a1, b0, c0), u), mix(q(a0, b1, c0), q(a1, b1, c0), u), v), mix(mix(q(a0, b0, c1), q(a1, b0, c1), u), mix(q(a0, b1, c1), q(a1, b1, c1), u), v), w); a *= .5; } G[i++] = s; } }
export const n3 = (x, y, z) => { x = (x % N + N) % N; y = (y % N + N) % N; z = (z % N + N) % N; const a = x | 0, b = y | 0, c = z | 0, u = x - a, v = y - b, w = z - c, a1 = (a + 1) & 63, b1 = (b + 1) & 63, c1 = (c + 1) & 63, q = (i, j, k) => G[(k * N + j) * N + i]; return mix(mix(mix(q(a, b, c), q(a1, b, c), u), mix(q(a, b1, c), q(a1, b1, c), u), v), mix(mix(q(a, b, c1), q(a1, b, c1), u), mix(q(a, b1, c1), q(a1, b1, c1), u), v), w); };
const t3 = new THREE.Data3DTexture(Uint16Array.from(G, v => THREE.DataUtils.toHalfFloat(v)), N, N, N); Object.assign(t3, { format: THREE.RedFormat, type: THREE.HalfFloatType, minFilter: THREE.LinearFilter, magFilter: THREE.LinearFilter, wrapS: THREE.RepeatWrapping, wrapT: THREE.RepeatWrapping, wrapR: THREE.RepeatWrapping, needsUpdate: true });

const NOISE3 = 'precision highp sampler3D;uniform sampler3D t3;float n3(vec3 p){return texture(t3,p/64.).x;}varying vec3 vWp;';
// each lit material goes through here; extra shader code may change colour, roughness, metalness and height
export const wet = (o, body = '', head = '', tail = '', key = body + head + tail) => { const m = new THREE.MeshPhysicalMaterial(o); m.onBeforeCompile = s => { s.uniforms.t3 = { value: t3 };
    s.vertexShader = 'varying vec3 vWp,vOp;varying vec3 vOn;\n' + s.vertexShader.replace('#include <project_vertex>', `#include <project_vertex>
      vec4 wq=vec4(transformed,1.);
      #ifdef USE_INSTANCING
      wq=instanceMatrix*wq;
      #endif
      vOp=wq.xyz;vOn=objectNormal;vWp=(modelMatrix*wq).xyz;`);
    s.fragmentShader = NOISE3 + 'varying vec3 vOp,vOn;' + head + '\n' + s.fragmentShader.replace('#include <normal_fragment_maps>', `#include <normal_fragment_maps>
      {vec3 sx=dFdx(-vViewPosition),sy=dFdy(-vViewPosition),r1=cross(sy,normal),r2=cross(normal,sx);float de=dot(sx,r1)*faceDirection;vec3 gr=sign(de)*(dFdx(he)*r1+dFdy(he)*r2);normal=normalize(abs(de)*normal-gr);}`)
      .replace('#include <metalnessmap_fragment>', `#include <metalnessmap_fragment>
      vec3 c=diffuseColor.rgb;float ro=roughnessFactor,me=metalnessFactor;${body}diffuseColor.rgb=c;roughnessFactor=clamp(ro,.04,1.);metalnessFactor=me;`).replace('#include <map_fragment>', '#include <map_fragment>\nfloat he=0.;').replace('#include <dithering_fragment>', '#include <dithering_fragment>\n' + tail); }; m.customProgramCacheKey = () => key; return m; };

/* solids */
export const put = (p, g, m, x = 0, y = 0, z = 0, sh = true) => { const o = new THREE.Mesh(g, m); o.position.set(x, y, z); o.castShadow = o.receiveShadow = sh; p.add(o); return o; };
export const box = (p, w, h, d, r, m, x, y, z) => put(p, new RoundedBoxGeometry(w, h, d, 3, r), m, x, y, z);
export const turned = (p, pts, m, x, y, z, n = 48) => put(p, new THREE.LatheGeometry(pts.map(q => new THREE.Vector2(...q)), n), m, x, y, z);
export const tube = (p, pts, r, m, n = 48, closed = false) => put(p, new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts.map(q => V(...q)), closed, 'catmullrom', .35), n, r, 10, closed), m);
export const rod = (p, a, b, r, m, n = 16) => { const A = V(...a), B = V(...b), o = put(p, new THREE.CylinderGeometry(r, r, A.distanceTo(B), n), m); o.position.copy(A).lerp(B, .5); o.quaternion.setFromUnitVectors(V(0, 1, 0), B.sub(A).normalize()); return o; };
// a hull drawn through cross-sections: [z, half width, half height, centre x, centre y, squareness]
export const loft = (S, n = 72, m = 90) => { const P = [], I = [], at = u => { const q = u * (S.length - 1), i = min(S.length - 2, floor(q)), f = q - i, g = j => S[cl(j, 0, S.length - 1)]; return S[0].map((_, k) => { const a = g(i - 1)[k], b = g(i)[k], c = g(i + 1)[k], d = g(i + 2)[k]; return .5 * (2 * b + (c - a) * f + (2 * a - 5 * b + 4 * c - d) * f * f + (3 * b - a - 3 * c + d) * f * f * f); }); };
  for (let j = 0; j <= m; j++) { const [z, w, h, x, y, e] = at(j / m); for (let i = 0; i <= n; i++) { const a = i / n * TAU, c = cos(a), s = sin(a), k = 2 / e; P.push(x + Math.sign(c) * abs(c) ** k * max(0, w), y + Math.sign(s) * abs(s) ** k * max(0, h), z); } }
  for (let j = 0; j < m; j++) for (let i = 0; i < n; i++) { const a = j * (n + 1) + i, b = a + n + 1; I.push(a, a + 1, b, a + 1, b + 1, b); } const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setIndex(I); g.computeVertexNormals(); const nn = g.attributes.normal; for (let j = 0; j <= m; j++) { const a = j * (n + 1), b = a + n, v = V(nn.getX(a) + nn.getX(b), nn.getY(a) + nn.getY(b), nn.getZ(a) + nn.getZ(b)).normalize(); nn.setXYZ(a, v.x, v.y, v.z); nn.setXYZ(b, v.x, v.y, v.z); } g.setAttribute('uv', new THREE.Float32BufferAttribute(new Float32Array(P.length / 3 * 2), 2)); return g; };
