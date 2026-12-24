/* eslint-disable */
// Shared tools: metal finishes worked out per pixel, gear shapes and small solids. Parts are drawn in millimetres.
import * as THREE from 'three';
import { toCreasedNormals } from 'three/addons/utils/BufferGeometryUtils.js';
export const { PI, sin, cos, abs, min, max, sqrt, hypot, atan2 } = Math, TAU = PI * 2, FONT = '"Bodoni Moda",Didot,serif';
export const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z);
export const canvas = (w, h, f) => { const c = document.createElement('canvas'); c.width = w; c.height = h; f(c.getContext('2d'), w, h); return c; };
export const tex = c => { const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 16; return t; };
export const NOISE = /* glsl */`
float h1(vec2 p){vec3 q=fract(p.xyx*.1031);q+=dot(q,q.yzx+33.33);return fract((q.x+q.y)*q.z);}
float n2(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h1(i),h1(i+vec2(1,0)),f.x),mix(h1(i+vec2(0,1)),h1(i+vec2(1,1)),f.x),f.y);}
float fbm(vec2 p){float a=.5,s=0.;for(int i=0;i<5;i++){s+=a*n2(p);p=mat2(1.6,1.2,-1.2,1.6)*p;a*=.5;}return s;}`;
// The studio the metal reflects: a tall window, a soft lamp overhead, dark walls between them.
export const SKY = /* glsl */`
float bx(vec2 p,vec2 c,vec2 s,float e){vec2 d=abs(p-c)-s;return smoothstep(e,-e,max(d.x,d.y));}
vec3 sky(vec3 d){float az=atan(d.x,d.z),el=asin(clamp(d.y,-1.,1.));
 vec3 c=mix(vec3(.13,.132,.14),vec3(.022,.024,.028),smoothstep(-.1,.7,el));c=mix(c,vec3(.26,.24,.22),smoothstep(.02,-.5,el));
 vec2 q=vec2(az,el);float w=bx(q,vec2(-1.55,.62),vec2(.52,.46),.03);w*=1.-.92*(bx(q,vec2(-1.55,.62),vec2(.018,.5),.008)+bx(q,vec2(-1.55,.70),vec2(.6,.014),.008));c+=vec3(1.,.97,.91)*w*8.5;
 c+=vec3(.88,.94,1.)*bx(q,vec2(1.75,.55),vec2(.26,.42),.12)*2.6;c+=vec3(1.)*bx(q,vec2(.15,.42),vec2(.50,.07),.05)*2.2;
 vec2 t=d.xz/max(d.y,.05);c+=vec3(1.,.985,.96)*bx(t,vec2(-.12,-.30),vec2(.34,.17),.05)*step(.05,d.y)*5.2;return c;}`;
export const studio = R => { const rt = new THREE.WebGLRenderTarget(2048, 1024, { type: THREE.HalfFloatType, depthBuffer: false }), q = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), new THREE.ShaderMaterial({ depthTest: false, vertexShader: 'varying vec2 v;void main(){v=uv;gl_Position=vec4(position.xy,0.,1.);}', fragmentShader: `varying vec2 v;${SKY}void main(){float a=(v.x-.5)*6.28318,e=(v.y-.5)*3.14159;gl_FragColor=vec4(sky(vec3(cos(a)*cos(e),sin(e),sin(a)*cos(e))),1.);}` })), s = new THREE.Scene(); s.add(q); const tm = R.toneMapping; R.toneMapping = THREE.NoToneMapping; R.setRenderTarget(rt); R.render(s, new THREE.Camera()); R.setRenderTarget(null); R.toneMapping = tm; rt.texture.mapping = THREE.EquirectangularReflectionMapping; const p = new THREE.PMREMGenerator(R), e = p.fromEquirectangular(rt.texture).texture; rt.dispose(); return e; };

// Finishes. b: direction of the brush marks on the flat face, tl: how the face is tilted, ro: roughness, k: colour.
const FIN = {
  polish: 'an=0.;ro+=.02*n2(p*3.);',
  frost: 'an=0.;tl=(vec2(n2(p*46.),n2(p*46.+9.))-.5)*.30;ro+=.05*n2(p*20.);',
  line: 'b=vec2(1.,0.);float s=n2(vec2(p.x*.5,p.y*34.))+.6*n2(vec2(p.x*1.4,p.y*90.));ro+=(s-.8)*.12;k*=.93+.09*s;',
  circ: 'float r=length(p);b=vec2(-p.y,p.x)/max(r,.001);float s=n2(vec2(r*42.,atan(p.y,p.x)*1.2))+.5*n2(vec2(r*110.,3.));ro+=(s-.75)*.16;k*=.92+.10*s;',
  snail: 'float r=length(p),a=atan(p.y,p.x);float g=fract(r*.0+a*.9549+r*1.15);b=normalize(vec2(-p.y,p.x)+p*.9);tl=normalize(p)*(g-.5)*.16;float s=n2(vec2(r*30.,a*3.));ro+=(s-.5)*.1;',
  sun: 'float r=length(p),a=atan(p.y,p.x);b=p/max(r,.001);float s=n2(vec2(a*150.,r*.25))+.6*n2(vec2(a*420.,r*.4));ro+=(s-.8)*.12;k*=.94+.075*s;',
  azur: 'float r=length(p);b=vec2(-p.y,p.x)/max(r,.001);float g=sin(r*48.);tl=p/max(r,.001)*g*.20;an=.5;',
  geneva: 'vec2 q=mat2(.921,-.389,.389,.921)*p;float g=fract(q.x/1.7),s=n2(vec2(q.x*60.,q.y*.7));b=vec2(.921,-.389);b=vec2(-.389,-.921);tl=vec2(.921,.389)*((g-.5)*.26+(s-.5)*.04);ro+=(s-.5)*.12;k*=.93+.09*smoothstep(0.,.06,g);',
  perl: 'float best=-1.;vec2 c0=vec2(0.);const float S=.80;vec2 g0=floor(p/S);for(int y=-1;y<=1;y++)for(int x=-1;x<=1;x++){vec2 g=g0+vec2(x,y);vec2 c=(g+.5+vec2(mod(g.y,2.)*.5-.25,0.))*S+(vec2(h1(g),h1(g+7.))-.5)*.05;if(length(p-c)<S*.74){float o=g.x+g.y*50.;if(o>best||best<0.&&c0==vec2(0.)){best=o+1000.;best=o;c0=c;}}}vec2 e=p-c0;float r=length(e);b=vec2(-e.y,e.x)/max(r,.02);float s=n2(vec2(r*40.,3.));ro+=(s-.5)*.14;k*=.93+.08*smoothstep(S*.74,S*.62,r);tl=e/max(r,.02)*.05*(s-.3);an=.72;',
};
const flat = { value: 0 };
// size-independent wear: cast grain, dents, dirt in the hollows, bright worn edges, fine scratches
export const GRIT = /* glsl */`
float h3(vec3 p){p=fract(p*.1031);p+=dot(p,p.zyx+31.32);return fract((p.x+p.y)*p.z);}
float n3(vec3 p){vec3 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(mix(h3(i),h3(i+vec3(1,0,0)),f.x),mix(h3(i+vec3(0,1,0)),h3(i+vec3(1,1,0)),f.x),f.y),mix(mix(h3(i+vec3(0,0,1)),h3(i+vec3(1,0,1)),f.x),mix(h3(i+vec3(0,1,1)),h3(i+vec3(1,1,1)),f.x),f.y),f.z);}
vec3 bumped(vec3 n,float h){vec3 sx=dFdx(vViewPosition),sy=dFdy(vViewPosition),r1=cross(sy,n),r2=cross(n,sx);float d=dot(sx,r1);vec3 g=sign(d)*(dFdx(h)*r1+dFdy(h)*r2);return normalize(abs(d)*n+g);}
void gritty(float k,inout vec3 n,inout float ro,inout vec3 c){vec3 u=normalize(vN0);float fw=length(fwidth(vL)),f1=1.-smoothstep(.04,.16,fw),f2=1.-smoothstep(.010,.035,fw);
 float big=.6*n3(vL*.6)+.4*n3(vL*1.9+5.),med=.5,fine=.5,sc=0.;if(f1>0.){med=n3(vL*7.);vec3 q=vL;sc=smoothstep(.90,.99,n3(vec3(q.x*1.3+q.y*21.,q.y*1.1-q.x*17.,q.z*19.)))*f1;}if(f2>0.)fine=n3(vL*31.);
 float cv=length(fwidth(u))/max(fw,1e-4),ed=smoothstep(1.6,6.,cv)*smoothstep(.30,.62,.5*med+.5*big);
 n=bumped(n,k*(.030*big+.0055*med*f1+.0016*fine*f2));
 float dirt=smoothstep(.60,.30,big+.25*(med-.5));
 ro=clamp(ro+k*(.20*dirt+.10*(med-.5)+.07*(fine-.5)*f2-.16*ed-.05*sc),.07,1.);c*=mix(1.,.46,dirt*k*.8);c=mix(c,c*1.5+.03,ed*k*.75);c*=1.+.25*sc*k;}`;
export const metal = ({ color = 0xc9ccd0, rough = .26, an = .72, fin = 'polish', edge = .12, seed = 0, wear = .5, occ = 1, grit = 0, ...o }) => { const m = new THREE.MeshPhysicalMaterial({ color, metalness: 1, side: THREE.DoubleSide, shadowSide: THREE.DoubleSide, roughness: rough, anisotropy: fin === 'polish' || !an ? 0 : an, ...o });
  const mk = { value: new THREE.Vector4(edge, seed, wear, occ) }, gr = { value: grit }; m.onBeforeCompile = s => { s.uniforms.mk = mk; s.uniforms.gr = gr; s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vL,vAx,vAy,vN0;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvL=position;vN0=normal;mat3 mvm=mat3(modelViewMatrix);\n#ifdef USE_INSTANCING\nmvm=mvm*mat3(instanceMatrix);\n#endif\nvAx=normalize(mvm[0]);vAy=normalize(mvm[1]);');
    s.fragmentShader = s.fragmentShader.replace('#include <common>', `#include <common>\nvarying vec3 vL,vAx,vAy,vN0;uniform vec4 mk;uniform float gr;${NOISE}${grit ? GRIT : ''}`)
      .replace('#include <normal_fragment_maps>', `#include <normal_fragment_maps>
      vec2 p=vL.xy,b=vec2(1.,0.),tl=vec2(0.);float fz=smoothstep(.90,.985,abs(normalize(vN0).z)),an=1.,k=1.,ro=0.;{${FIN[fin]}}
      { vec2 sp=vL.xy+vL.z*vec2(.7,.4);float sc=n2(sp*vec2(3.,60.)+mk.y),sm=fbm(sp*.55+mk.y+3.);roughnessFactor=mix(mk.x,clamp(roughnessFactor+ro,.05,1.),fz)+(sm-.45)*.10*mk.z+smoothstep(.93,1.,sc)*.05*mk.z;diffuseColor.rgb*=mix(1.,k,fz);}
      normal=normalize(normal+(vAx*tl.x+vAy*tl.y)*fz);${grit ? `gritty(gr,normal,roughnessFactor,diffuseColor.rgb);` : ''}`)
      .replace('#include <lights_physical_fragment>', `#include <lights_physical_fragment>
#ifdef USE_ANISOTROPY
      { vec3 bd=normalize(vAx*b.x+vAy*b.y);bd-=normal*dot(bd,normal);bd=length(bd)>.05?normalize(bd):normalize(cross(normal,vAy)+vec3(1e-4));material.anisotropy*=an*fz;material.alphaT=mix(pow2(material.roughness),1.,pow2(material.anisotropy));material.anisotropyB=bd;material.anisotropyT=normalize(cross(bd,normal)); }
#endif`).replace('#include <aomap_fragment>', `#include <aomap_fragment>\nreflectedLight.indirectSpecular*=mix(mk.w,1.,fz);`); };
  m.customProgramCacheKey = () => fin + (grit ? 'g' : ''); return m; };

export const crease = (g, a = .55) => toCreasedNormals(g, a);
export const ext = (s, h, bev = 0, seg = 24, n = 2) => { const g = new THREE.ExtrudeGeometry(s, { depth: h - bev * 2, curveSegments: seg, bevelEnabled: bev > 0, bevelThickness: bev, bevelSize: bev, bevelOffset: -bev, bevelSegments: n }); g.translate(0, 0, bev); return crease(g); };
export const mesh = (g, m, p, x = 0, y = 0, z = 0) => { const o = new THREE.Mesh(g, m); o.position.set(x, y, z); o.castShadow = o.receiveShadow = true; p?.add(o); return o; };
export const group = (p, x = 0, y = 0, z = 0) => { const g = new THREE.Group(); g.position.set(x, y, z); p?.add(g); return g; };
// turned on a lathe, axis along z: list of [radius, z]
export const turn = (pts, n = 96) => { const g = new THREE.LatheGeometry(pts.map(q => new THREE.Vector2(...q)), n); g.rotateX(PI / 2); return crease(g, .45); };
export const cyl = (r, h, n = 32, z = 0) => { const g = new THREE.CylinderGeometry(r, r, h, n); g.rotateX(PI / 2); g.translate(0, 0, z + h / 2); return g; };
const spokes = (s, n, r1, r2, w, off = 0) => { for (let i = 0; i < n; i++) { const a = off + i * TAU / n, b = a + TAU / n, p = new THREE.Path(), o1 = w / 2 / r1, o2 = w / 2 / r2; p.absarc(0, 0, r2, a + o2, b - o2, false); p.absarc(0, 0, r1, b - o1, a + o1, true); p.closePath(); s.holes.push(p); } };
const hole = (s, r) => { const p = new THREE.Path(); p.absarc(0, 0, r, 0, TAU, true); s.holes.push(p); };
// z teeth of module m, with rounded tips. Tooth 0 points along +x.
export const gear = (z, m, { arms = 0, r1 = .9, rim = .7, w = .5, bore = 0 } = {}) => { const s = new THREE.Shape(), r = z * m / 2, ro = r + m * .98, ri = r - m * 1.12, p = TAU / z; for (let i = 0; i < z; i++) { const a = i * p; [[-.5, ri], [-.27, ri], [-.235, r - m * .3], [-.20, r + m * .25], [-.12, r + m * .74], [-.045, ro], [.045, ro], [.12, r + m * .74], [.20, r + m * .25], [.235, r - m * .3], [.27, ri]].forEach(([f, q], j) => { const x = cos(a + f * p) * q, y = sin(a + f * p) * q; i || j ? s.lineTo(x, y) : s.moveTo(x, y); }); } s.closePath(); if (arms) spokes(s, arms, r1, ri - rim, w); if (bore) hole(s, bore); return s; };
export const escape = (R, z = 15) => { const s = new THREE.Shape(), p = TAU / z; for (let i = 0; i < z; i++) { const a = -i * p; [[.76, .42], [.74, .12], [.80, .02], [.965, -.14], [.985, -.15], [1, -.02], [.975, .01], [.82, .20], [.765, .32]].forEach(([q, f], j) => { const x = cos(a + f * p) * R * q, y = sin(a + f * p) * R * q; i || j ? s.lineTo(x, y) : s.moveTo(x, y); }); } s.closePath(); spokes(s, 4, .42, R * .63, .2); return s; };
export const ringShape = (R, r) => { const s = new THREE.Shape(); s.absarc(0, 0, R, 0, TAU); hole(s, r); return s; };
export const wheelShape = (R, r, n, hub, w, off = 0) => { const s = new THREE.Shape(); s.absarc(0, 0, R, 0, TAU); spokes(s, n, hub, r, w, off); return s; };
// corners [x, y, radius]; radius 0 keeps the point as it is
export const path = pts => { const s = new THREE.Shape(), n = pts.length; pts.forEach((q, i) => { const [x, y, r = 0] = q, a = pts[(i + n - 1) % n], b = pts[(i + 1) % n]; if (!r) { i ? s.lineTo(x, y) : s.moveTo(x, y); return; } const la = hypot(a[0] - x, a[1] - y), lb = hypot(b[0] - x, b[1] - y), d = min(r, la * .48, lb * .48), p = [x + (a[0] - x) / la * d, y + (a[1] - y) / la * d]; i ? s.lineTo(...p) : s.moveTo(...p); s.quadraticCurveTo(x, y, x + (b[0] - x) / lb * d, y + (b[1] - y) / lb * d); }); s.closePath(); return s; };
export const arc = (cx, cy, r, a, b, n = 40) => Array.from({ length: n + 1 }, (_, i) => { const t = (a + (b - a) * i / n) * PI / 180; return [cx + cos(t) * r, cy + sin(t) * r]; });
// a thin spring: f(u) gives [x, y], updated in place
export const ribbon = (n, h, th, m, p) => { const g = new THREE.BufferGeometry(), P = new Float32Array((n + 1) * 8 * 3), N = new Float32Array((n + 1) * 8 * 3), I = []; for (let i = 0; i < n; i++) for (let k = 0; k < 4; k++) { const a = i * 8 + k * 2, b = a + 1, c = a + 8, d = b + 8; I.push(a, c, b, b, c, d); } g.setAttribute('position', new THREE.BufferAttribute(P, 3)); g.setAttribute('normal', new THREE.BufferAttribute(N, 3)); g.setAttribute('uv', new THREE.BufferAttribute(new Float32Array((n + 1) * 16), 2)); g.setIndex(I); const o = mesh(g, m, p); o.frustumCulled = false;
  o.shape = f => { let [ax, ay] = f(0); let [bx, by] = f(1 / n); for (let i = 0; i <= n; i++) { const [cx, cy] = f(min(1, (i + 1) / n)); let tx = cx - ax, ty = cy - ay; const l = hypot(tx, ty) || 1; tx /= l; ty /= l; const X = i ? bx : ax, Y = i ? by : ay, nx = -ty, ny = tx, t = th / 2, c = [[t, h, 0, 1], [-t, h, 0, 1], [-t, h, -1, 0], [-t, 0, -1, 0], [-t, 0, 0, -1], [t, 0, 0, -1], [t, 0, 1, 0], [t, h, 1, 0]]; c.forEach(([u, z, nn, nz], k) => { const q = (i * 8 + k) * 3; P[q] = X + nx * u; P[q + 1] = Y + ny * u; P[q + 2] = z; N[q] = nx * nn; N[q + 1] = ny * nn; N[q + 2] = nz; }); if (i) { ax = bx; ay = by; bx = cx; by = cy; } } g.attributes.position.needsUpdate = g.attributes.normal.needsUpdate = true; }; return o; };
