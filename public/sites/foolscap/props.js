// Paper that bends, catches light and takes ink, plus the studio and the objects around it.
import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';

export const time = { value: 0 }; // shared by all paper
const V = (x, y, z) => new THREE.Vector3(x, y, z);

const BEND = /* glsl */`
#ifdef LOOSE
attribute vec4 bend;attribute vec2 cell;
#else
uniform vec4 bend;
#endif
uniform float uTime,flutter;
float bz(vec2 p,out vec2 d){float f=flutter*.045,a=p.y*3.1+uTime*3.4+bend.w,b=p.x*2.6-uTime*2.7+bend.w*2.;
 d=vec2(2.*bend.x*p.x+bend.z*p.y+f*2.6*cos(b),2.*bend.y*p.y+bend.z*p.x+f*3.1*cos(a));
 return bend.x*p.x*p.x+bend.y*p.y*p.y+bend.z*p.x*p.y+f*(sin(a)+sin(b));}`;

export function paper({ map, loose = false, bend = [.03, .02, .01, 0] }) {
  const u = { uTime: time, flutter: { value: loose ? 1 : .12 }, hl: { value: [0, 1, 2].map(() => new THREE.Vector4(-9, -9, .1, .1)) }, hk: { value: [0, 0, 0] }, ring: { value: new THREE.Vector4(-9, -9, .1, .1) }, rk: { value: 0 }, ink: { value: null }, inkBox: { value: new THREE.Vector4(.5, .5, .5, .1) }, inkK: { value: 0 }, scan: { value: -99 }, dim: { value: 1 } };
  if (!loose) u.bend = { value: new THREE.Vector4(...bend) };
  const hook = (s, depth) => {
    Object.assign(s.uniforms, u); if (loose) s.defines = { ...s.defines, LOOSE: '' };
    s.vertexShader = (loose ? '#define LOOSE\n' : '') + BEND + '\nvarying vec2 pUv;varying float wx;\n' + s.vertexShader
      .replace('#include <beginnormal_vertex>', 'vec2 bd;float bh=bz(position.xy,bd);vec3 objectNormal=normalize(vec3(-bd,1.));')
      .replace('#include <begin_vertex>', (depth ? 'vec2 bd;float bh=bz(position.xy,bd);' : '') + 'vec3 transformed=vec3(position.xy,bh);' + (loose && !depth ? 'wx=(modelMatrix*instanceMatrix*vec4(position,1.)).x;' : ''))
      .replace('#include <uv_vertex>', depth ? '#include <uv_vertex>' : '#include <uv_vertex>\npUv=uv;' + (loose ? 'vMapUv=(uv+cell)/vec2(4.,2.);' : ''));
    if (depth) return;
    s.fragmentShader = /* glsl */`uniform vec4 hl[3],ring,inkBox;uniform float hk[3],rk,inkK,scan,dim;uniform sampler2D ink;varying vec2 pUv;varying float wx;
     float hs(vec2 p){return fract(sin(dot(p,vec2(12.9898,78.233)))*43758.5453);}float vn(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(hs(i),hs(i+vec2(1,0)),f.x),mix(hs(i+vec2(0,1)),hs(i+1.),f.x),f.y);}\n` + s.fragmentShader
      .replace('#include <map_fragment>', /* glsl */`#include <map_fragment>
       vec3 front=diffuseColor.rgb;
       ${loose ? '' : `for(int i=0;i<3;i++){vec4 h=hl[i];vec2 q=pUv-h.xy;q.y+=(vn(vec2(q.x*14.,float(i)*7.))-.5)*h.w*.22;float e=.003;
         float m=smoothstep(-e,e,q.x)*smoothstep(-e,e,h.z*hk[i]-q.x)*smoothstep(-e,e,q.y)*smoothstep(-e,e,h.w-q.y);
         front*=mix(vec3(1.),vec3(1.,.90,.10)*(1.02-.10*vn(vec2(pUv.x*9.,pUv.y*420.))),m*.96);}
        {vec2 q=(pUv-ring.xy)*vec2(1.,1.414);vec2 r=ring.zw*vec2(1.,1.414);float a=atan(q.y/r.y,q.x/r.x);float t=fract(a/6.28318+.62);float w=1.+.05*sin(a*2.+.6)+.035*t;float d=abs(length(q/r)-w)*min(r.x,r.y);
         float m=smoothstep(.0048,.0026,d)*step(t,rk)*step(.001,rk);front=mix(front,vec3(.72,.05,.04)*(.85+.3*vn(pUv*240.)),m*.93);}
        {vec2 q=pUv-inkBox.xy;q.y*=1.414;q=mat2(.985,.174,-.174,.985)*q;q=q/vec2(inkBox.z,inkBox.z*.3516)+.5;if(q.x>0.&&q.x<1.&&q.y>0.&&q.y<1.){vec4 k=texture2D(ink,q);front=mix(front,k.rgb/max(k.a,.01)*front,k.a*inkK*.9);}}`}
       if(!gl_FrontFacing)front=mix(vec3(.90,.895,.88),front,.10);
       diffuseColor.rgb=front*dim;`)
      .replace('#include <opaque_fragment>', /* glsl */`
       #if NUM_DIR_LIGHTS > 0
       outgoingLight+=diffuseColor.rgb*directionalLights[0].color*max(dot(-normal,directionalLights[0].direction),0.)*.26;
       #endif
       ${loose ? 'float sb=exp(-pow((wx-scan)*2.6,2.));outgoingLight+=vec3(1.,.86,.25)*sb*.55;' : ''}
       #include <opaque_fragment>`);
  };
  const m = new THREE.MeshStandardMaterial({ map, roughness: .82, metalness: 0, side: THREE.DoubleSide, shadowSide: THREE.DoubleSide }); m.onBeforeCompile = s => hook(s, false); m.customProgramCacheKey = () => 'paper' + loose;
  const d = new THREE.MeshDepthMaterial({ depthPacking: THREE.RGBADepthPacking, side: THREE.DoubleSide }); d.onBeforeCompile = s => hook(s, true); d.customProgramCacheKey = () => 'paperD' + loose;
  return { m, d, u };
}
export function tex(canvas, aniso = 12) { const t = new THREE.CanvasTexture(canvas); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = aniso; return t; }

// one close-up page; mark(name) turns a document's own coordinates into highlighter boxes
export function sheet(doc, bend) {
  const p = paper({ map: tex(doc.canvas), bend }), o = new THREE.Mesh(new THREE.PlaneGeometry(1, 1.414, 28, 40), p.m); o.customDepthMaterial = p.d; o.castShadow = o.receiveShadow = true; o.frustumCulled = false;
  const uv = ([x, y, w, h]) => [x / 1000, 1 - (y + h) / 1414, w / 1000, h / 1414];
  return { o, u: p.u, doc, mark(i, n) { p.u.hl.value[i].set(...uv(doc.marks[n])); }, ring(n) { const [x, y, w, h] = uv(doc.marks[n]); p.u.ring.value.set(x + w / 2, y + h / 2, w * .72, h * 1.15); } };
}

// seamless studio backdrop: floor that curves up into a wall
export function studio(color, { floor = -3.4, back = -15, key = [-5, 9, 8], span = 11, small } = {}) {
  const s = new THREE.Scene(), pts = [], r = 11; for (let z = 34; z > back + r; z -= 3) pts.push([z, floor]); for (let i = 0; i <= 24; i++) { const a = i / 24 * Math.PI / 2; pts.push([back + r - Math.sin(a) * r, floor + r - Math.cos(a) * r]); } pts.push([back, 40]);
  const g = new THREE.PlaneGeometry(120, 1, 1, pts.length - 1), p = g.attributes.position; for (let i = 0; i < p.count; i++) { const q = pts[i >> 1]; p.setXYZ(i, i % 2 ? 60 : -60, q[1], q[0]); } g.index.array.reverse(); g.computeVertexNormals();
  const mat = new THREE.MeshStandardMaterial({ color, roughness: .95, side: THREE.DoubleSide }), cyc = new THREE.Mesh(g, mat); cyc.receiveShadow = true;
  const sun = new THREE.DirectionalLight(0xfff6ea, 2.7); sun.position.set(...key); sun.castShadow = true; sun.shadow.mapSize.setScalar(small ? 2048 : 3072); Object.assign(sun.shadow.camera, { left: -span, right: span, top: span, bottom: -span, near: .5, far: 46 }); sun.shadow.bias = -.0006; sun.shadow.normalBias = .025; sun.shadow.radius = small ? 3 : 5;
  const fill = new THREE.DirectionalLight(0xdfe8ff, .5); fill.position.set(7, 3, 6); s.add(cyc, sun, sun.target, fill); return { s, sun, cyc };
}

// a pile made of many thin blocks, each slightly out of line
export function pile(n, w = 1, jitter = 1) {
  const mat = new THREE.MeshStandardMaterial({ color: 0xf3f2ee, roughness: .9 }), o = new THREE.InstancedMesh(new THREE.BoxGeometry(1, 1, 1), mat, n), m = new THREE.Matrix4(), q = new THREE.Quaternion(), e = new THREE.Euler(), k = new THREE.Color(); let sd = 5; const r = () => (sd = (sd * 16807) % 2147483647) / 2147483647, J = Array.from({ length: n }, () => [r() - .5, r() - .5, r() - .5, r()]);
  J.forEach((j, i) => o.setColorAt(i, k.setHSL(.12, .10 * j[3], .86 + .11 * r()))); o.castShadow = o.receiveShadow = true; o.frustumCulled = false;
  return { o, set(h, lean = 0) { const th = h / n; J.forEach((j, i) => { const y = (i + .5) * th, f = i / n; e.set(0, j[2] * .07 * jitter + Math.sin(f * 7) * .02, 0); m.compose(V(j[0] * .03 * jitter * w + Math.sin(f * 4.2) * lean, y, j[1] * .03 * jitter * w + Math.cos(f * 3.1) * lean * .6), q.setFromEuler(e), V(w, th * 1.002, w * 1.414)); o.setMatrixAt(i, m); }); o.instanceMatrix.needsUpdate = true; } };
}

function wood(a, b) { const c = document.createElement('canvas'); c.width = 512; c.height = 512; const g = c.getContext('2d'); g.fillStyle = a; g.fillRect(0, 0, 512, 512); for (let i = 0; i < 230; i++) { g.strokeStyle = b; g.globalAlpha = .05 + Math.random() * .2; g.lineWidth = .5 + Math.random() * 3; const x = Math.random() * 512; g.beginPath(); g.moveTo(x, 0); g.bezierCurveTo(x + 14 * Math.random(), 170, x - 14 * Math.random(), 340, x + 6, 512); g.stroke(); } return tex(c); }
export function stamp() {
  const g = new THREE.Group(), w = new THREE.MeshPhysicalMaterial({ map: wood('#7a4526', '#2c1309'), roughness: .42, clearcoat: .7, clearcoatRoughness: .22 }), brass = new THREE.MeshStandardMaterial({ color: 0xc9a25a, metalness: 1, roughness: .26 }), rub = new THREE.MeshStandardMaterial({ color: 0x241a22, roughness: .75 });
  const add = (geo, m, y) => { const o = new THREE.Mesh(geo, m); o.position.y = y; o.castShadow = o.receiveShadow = true; g.add(o); return o; };
  add(new RoundedBoxGeometry(1.0, .05, .36, 2, .01), rub, .025); add(new RoundedBoxGeometry(1.06, .15, .42, 4, .03), w, .125); add(new THREE.CylinderGeometry(.115, .13, .07, 48), brass, .235);
  add(new THREE.LatheGeometry([[0, 0], [.10, 0], [.088, .07], [.075, .18], [.085, .30], [.125, .42], [.158, .53], [.158, .62], [.125, .71], [.065, .76], [0, .775]].map(p => new THREE.Vector2(...p)).flatMap((p, i, a) => i < a.length - 1 ? [p, p.clone().lerp(a[i + 1], .5)] : [p]), 64), w, .27); return g;
}
export function mug() {
  const m = new THREE.MeshPhysicalMaterial({ color: 0x2438b4, roughness: .22, clearcoat: 1, clearcoatRoughness: .06, side: THREE.DoubleSide }), g = new THREE.Group(), a = new THREE.Mesh(new THREE.LatheGeometry([[0, .003], [.034, .003], [.038, 0], [.041, .006], [.041, .09], [.040, .095], [.038, .09], [.037, .012], [0, .010]].map(p => new THREE.Vector2(...p)), 64), m), h = new THREE.Mesh(new THREE.TorusGeometry(.026, .0055, 14, 40, Math.PI * 1.15), m); h.position.set(.039, .049, 0); h.rotation.z = -Math.PI * .575;
  const c = new THREE.Mesh(new THREE.CircleGeometry(.037, 48), new THREE.MeshPhysicalMaterial({ color: 0x1c0d06, roughness: .12 })); c.rotation.x = -Math.PI / 2; c.position.y = .08; g.add(a, h, c); g.traverse(o => o.castShadow = o.receiveShadow = true); return g;
}
export function door() {
  const g = new THREE.Group(), p = new THREE.MeshStandardMaterial({ color: 0xf4f3f0, roughness: .5 }), b = new THREE.MeshStandardMaterial({ color: 0x2438b4, roughness: .42 }), k = new THREE.MeshStandardMaterial({ color: 0xc9a25a, metalness: 1, roughness: .25 });
  const box = (x, y, z, m, a, c, d, r = .008) => { const o = new THREE.Mesh(new RoundedBoxGeometry(x, y, z, 3, r), m); o.position.set(a, c, d); o.castShadow = o.receiveShadow = true; g.add(o); };
  box(.07, 2.12, .14, p, -.46, 1.06, 0); box(.07, 2.12, .14, p, .46, 1.06, 0); box(.99, .07, .14, p, 0, 2.125, 0); box(.84, 2.05, .045, b, 0, 1.03, 0); for (const [y, h] of [[1.5, .86], [.52, .72]]) for (const x of [-.2, .2]) { box(.3, h, .02, b, x, y, .02, .009); box(.23, h - .07, .02, b, x, y, .03, .009); }
  const o = new THREE.Mesh(new THREE.SphereGeometry(.03, 32, 24), k); o.position.set(.35, 1.0, .07); o.castShadow = true; g.add(o); return g;
}
export function plane() {
  const P = { n: [0, 0, 1.5], k: [0, -.34, -1.0], l: [-.10, 0, -1.0], r: [.10, 0, -1.0], L: [-.86, .10, -1.0], R: [.86, .10, -1.0] }, v = []; for (const f of ['n k l', 'n r k', 'n l L', 'n R r']) for (const q of f.split(' ')) v.push(...P[q]);
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(v, 3)); g.computeVertexNormals(); const o = new THREE.Mesh(g, new THREE.MeshStandardMaterial({ color: 0xf8f7f3, roughness: .8, side: THREE.DoubleSide, shadowSide: THREE.DoubleSide })); o.castShadow = o.receiveShadow = true; return o;
}
