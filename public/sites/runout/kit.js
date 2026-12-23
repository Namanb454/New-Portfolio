// Shared tools: textures computed on the GPU, canvas art, and simple solids. One unit is 10 cm.
import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
export const { PI, sin, cos, abs, min, max, sqrt, hypot, atan2, acos } = Math, TAU = PI * 2, FONT = '"Familjen Grotesk",sans-serif';
let sd = 7; export const rnd = () => (sd = (sd * 16807) % 2147483647) / 2147483647;
export const canvas = (w, h, f) => { const c = document.createElement('canvas'); c.width = w; c.height = h; f(c.getContext('2d'), w, h); return c; };
export const tex = c => { const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 16; return t; };
export const phys = o => new THREE.MeshPhysicalMaterial(o);
export const NOISE = /* glsl */`
float h1(vec2 p){vec3 q=fract(p.xyx*.1031);q+=dot(q,q.yzx+33.33);return fract((q.x+q.y)*q.z);}
float n2(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h1(i),h1(i+vec2(1,0)),f.x),mix(h1(i+vec2(0,1)),h1(i+vec2(1,1)),f.x),f.y);}
float fbm(vec2 p){float a=.5,s=0.;for(int i=0;i<6;i++){s+=a*n2(p);p=mat2(1.6,1.2,-1.2,1.6)*p;a*=.5;}return s;}`;
// f(p) writes colour to c and surface (0 rough .. 1 smooth, height in a second texture)
export const bake = (R, w, h, sx, sy, body) => { const out = [0, 1].map(k => { const t = new THREE.WebGLRenderTarget(w, h, { type: THREE.HalfFloatType, depthBuffer: false, generateMipmaps: true, minFilter: THREE.LinearMipmapLinearFilter, wrapS: THREE.MirroredRepeatWrapping, wrapT: THREE.MirroredRepeatWrapping, anisotropy: 16 });
  const q = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), new THREE.ShaderMaterial({ depthTest: false, vertexShader: 'varying vec2 v;void main(){v=uv;gl_Position=vec4(position.xy,0.,1.);}', fragmentShader: `varying vec2 v;${NOISE}void main(){vec2 p=v*vec2(${sx.toFixed(3)},${sy.toFixed(3)});vec3 c=vec3(0.);float ro=.5,he=.5;${body}gl_FragColor=${k ? 'vec4(he,ro,0.,1.)' : 'vec4(max(c,0.),1.)'};}` })), s = new THREE.Scene(); s.add(q); const tm = R.toneMapping; R.toneMapping = THREE.NoToneMapping; R.setRenderTarget(t); R.render(s, new THREE.Camera()); R.setRenderTarget(null); R.toneMapping = tm; q.material.dispose(); t.texture.repeat.set(1 / sx, 1 / sy); return t.texture; }); return { map: out[0], roughnessMap: out[1], bumpMap: out[1] }; };
// sawn timber: growth rings cut lengthwise, open pores, old varnish
export const wood = (dark, light, o) => /* glsl */`
  float pl=${o.plank ? `floor(p.y/${o.plank.toFixed(2)})` : '0.'};vec2 w=vec2(p.x+pl*7.3,p.y${o.plank ? `-(pl+.5)*${o.plank.toFixed(2)}` : `-${o.mid.toFixed(2)}`});
  float bend=(fbm(vec2(w.x*.22+pl*3.,w.y*.35+4.))-.5)*1.5;vec2 lg=vec2(w.y+bend+(h1(vec2(pl,3.))-.5)*.9,.55+.35*h1(vec2(pl,8.))+w.x*.03+.3*n2(vec2(w.x*.3,pl)))*1.;
  float rr=length(lg)*${o.rings.toFixed(1)}+.7*fbm(vec2(w.x*.8,w.y*5.)),g=fract(rr),ring=smoothstep(0.,.75,g)*(1.-smoothstep(.86,1.,g)),fib=fbm(vec2(w.x*2.2,w.y*90.)),fine=n2(vec2(w.x*9.,w.y*260.));
  float pore=smoothstep(.66,.86,n2(vec2(w.x*5.,w.y*150.+floor(rr)*17.)))*(1.-ring*.75);float cloud=fbm(w*vec2(.35,1.1)+9.);
  c=mix(vec3(${light}),vec3(${dark}),clamp(ring*${(o.ring || .62).toFixed(2)}+fib*.5-.10+(cloud-.5)*.7,0.,1.));c*=.80+.32*fine;c*=1.-pore*.55;c*=.86+.3*h1(vec2(pl,5.));
  he=.5+fib*.10-pore*.38;ro=${o.rough.toFixed(2)}+pore*.25+(fib-.5)*.14+(fbm(p*.9+3.)-.5)*.22;
  ${o.plank ? `float gap=abs(fract(p.y/${o.plank.toFixed(2)}+.5)-.5)*${o.plank.toFixed(2)};float gg=1.-smoothstep(.004,.022,gap);c*=1.-gg*.9;he-=gg*.5;ro+=gg*.3;` : ''}
  float sc=0.;for(int i=0;i<${o.scr};i++){float k=float(i);vec2 a=vec2(h1(vec2(k,1.))*${o.w.toFixed(1)},h1(vec2(k,2.))*${o.h.toFixed(1)});float t=h1(vec2(k,3.))*6.28;vec2 d=vec2(cos(t),sin(t)),e=p-a;float l=.1+h1(vec2(k,4.))*.9,u=dot(e,d);float q=abs(e.x*d.y-e.y*d.x+.05*u*u);sc=max(sc,(1.-smoothstep(.001,.006,q))*step(abs(u),l)*(.3+.7*n2(vec2(u*9.,k))));}
  c=mix(c,c*1.5+.02,sc*.5);ro+=sc*.22;he-=sc*.12;`;
// texture coordinates in real size, chosen by the way each face points
export const planar = (g, ox = 0, oy = 0) => { const P = g.attributes.position, N = g.attributes.normal, U = g.attributes.uv; for (let i = 0; i < P.count; i++) { const x = P.getX(i), y = P.getY(i), z = P.getZ(i), a = abs(N.getX(i)), b = abs(N.getY(i)), c = abs(N.getZ(i)); if (b > a && b > c) U.setXY(i, x + ox, z + oy); else if (c > a) U.setXY(i, x + ox, y + oy + 1.3); else U.setXY(i, z + ox + 3, y + oy + 2.1); } return g; };
export const solids = G => { const put = (g, m, x = 0, y = 0, z = 0, p = G) => { const o = new THREE.Mesh(g, m); o.position.set(x, y, z); o.castShadow = o.receiveShadow = true; p.add(o); return o; };
  return { put, box: (w, h, d, r, m, x, y, z, p, u) => put(planar(new RoundedBoxGeometry(w, h, d, 5, r), ...(u || [])), m, x, y, z, p),
    // a turned part, standing up: list of [radius, height]
    turned: (pts, m, x, y, z, p, n = 96) => { if (pts[pts.length - 1][1] < pts[0][1]) pts = pts.slice().reverse(); return put(new THREE.LatheGeometry(pts.map(q => new THREE.Vector2(...q)), n), m, x, y, z, p); },
    rod: (a, b, r, m, p, n = 24) => { const A = new THREE.Vector3(...a), B = new THREE.Vector3(...b), o = put(new THREE.CylinderGeometry(r, r, A.distanceTo(B), n), m, 0, 0, 0, p); o.position.copy(A).lerp(B, .5); o.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), B.sub(A).normalize()); return o; },
    plate: (s, h, b, m, x, y, z, p, seg = 64) => { const g = new THREE.ExtrudeGeometry(s, { depth: h - b * 2, curveSegments: seg, bevelEnabled: true, bevelThickness: b, bevelSize: b, bevelOffset: -b, bevelSegments: 4 }); g.rotateX(-PI / 2); g.translate(0, b, 0); return put(planar(g), m, x, y, z, p); } }; };
export const rrect = (w, h, r) => { const s = new THREE.Shape(), a = w / 2, b = h / 2; s.moveTo(-a + r, -b); s.lineTo(a - r, -b); s.absarc(a - r, -b + r, r, -PI / 2, 0); s.lineTo(a, b - r); s.absarc(a - r, b - r, r, 0, PI / 2); s.lineTo(-a + r, b); s.absarc(-a + r, b - r, r, PI / 2, PI); s.lineTo(-a, -b + r); s.absarc(-a + r, -b + r, r, PI, PI * 1.5); return s; };
