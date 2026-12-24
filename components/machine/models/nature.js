/* eslint-disable */
// Sky, land, grass and trees. Metres. +X is east, +Z is south, so the sun moves the way it really does.
import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
const V = (x, y, z) => new THREE.Vector3(x, y, z);
let sd = 7; export const rnd = () => (sd = (sd * 16807) % 2147483647) / 2147483647;
const NOISE = /* glsl */`
float h21(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
float vn(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h21(i),h21(i+vec2(1,0)),f.x),mix(h21(i+vec2(0,1)),h21(i+1.),f.x),f.y);}
float fb3(vec2 p){float a=.5,s=0.;for(int i=0;i<3;i++){s+=a*vn(p);p=mat2(1.6,1.2,-1.2,1.6)*p;a*=.5;}return s;}
float fbm(vec2 p){float a=.5,s=0.;for(int i=0;i<6;i++){s+=a*vn(p);p=mat2(1.6,1.2,-1.2,1.6)*p;a*=.5;}return s;}`;
const EQ = 'vec2 eq(vec3 d){return vec2(atan(d.z,d.x)*.15915494+.5,asin(clamp(d.y,-1.,1.))*.31830989+.5);}';

// shared by every material that needs to know about the light
export const U = { uTime: { value: 0 }, sunDir: { value: V(0, 1, 0) }, sunCol: { value: new THREE.Color() }, skyTex: { value: null }, night: { value: 0 }, cloud: { value: .5 }, amb: { value: new THREE.Color() }, bake: { value: 0 } };

/* where the sun is, latitude 40 north */
export function sunAt(hour, month) {
  const n = 15 + month * 30.4, d = -23.44 * Math.PI / 180 * Math.cos(2 * Math.PI * (n + 10) / 365), H = (hour - 12) * Math.PI / 12, L = 40 * Math.PI / 180;
  return V(-Math.cos(d) * Math.sin(H), Math.sin(L) * Math.sin(d) + Math.cos(L) * Math.cos(d) * Math.cos(H), -(Math.cos(L) * Math.sin(d) - Math.sin(L) * Math.cos(d) * Math.cos(H)));
}
export function sunColor(dir, out = new THREE.Color()) {
  const e = Math.asin(dir.y) * 180 / Math.PI, m = 1 / (Math.max(dir.y, 0) + .15 * Math.pow(Math.max(e, 0) + 3.885, -1.253)), k = Math.min(1, Math.max(0, (e + .8) / 3));
  return out.setRGB(Math.exp(-.07 * m), Math.exp(-.135 * m), Math.exp(-.29 * m)).multiplyScalar(5.6 * k);
}

/* physically based sky, ray marched into a small panorama whenever the sun moves */
export function skyMaker(R) {
  const q = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), new THREE.ShaderMaterial({ depthTest: false, uniforms: { s: { value: V(0, 1, 0) }, env: { value: 0 } }, vertexShader: 'varying vec2 v;void main(){v=uv;gl_Position=vec4(position.xy,0.,1.);}', fragmentShader: /* glsl */`
  varying vec2 v;uniform vec3 s;uniform float env;const float RE=6371e3,RA=6471e3;
  vec2 hit(vec3 o,vec3 d,float r){float b=dot(o,d),c=dot(o,o)-r*r,k=b*b-c;if(k<0.)return vec2(1.,-1.);k=sqrt(k);return vec2(-b-k,-b+k);}
  void main(){float a=(v.x-.5)*6.2831853,t=(v.y-.5)*3.14159265;vec3 d=vec3(cos(a)*cos(t),sin(t),sin(a)*cos(t));float below=smoothstep(0.,-.12,d.y);d.y=max(d.y,.004);d=normalize(d);
   vec3 o=vec3(0.,RE+200.,0.);float L=hit(o,d,RA).y,ds=L/20.,x=0.;vec3 bR=vec3(5.8e-6,13.5e-6,33.1e-6),bO=vec3(.65e-6,1.88e-6,.085e-6);float bM=9e-6,oR=0.,oM=0.;vec3 sR=vec3(0.),sM=vec3(0.);
   for(int i=0;i<20;i++){vec3 p=o+d*(x+ds*.5);float h=length(p)-RE,r=exp(-h/8000.)*ds,m=exp(-h/1200.)*ds;oR+=r;oM+=m;float js=hit(p,s,RA).y/6.,jx=0.,jr=0.,jm=0.;bool dark=false;
    for(int j=0;j<6;j++){float jh=length(p+s*(jx+js*.5))-RE;if(jh<-3000.)dark=true;jr+=exp(-max(jh,0.)/8000.)*js;jm+=exp(-max(jh,0.)/1200.)*js;jx+=js;}
    if(!dark){vec3 T=exp(-(bR*(oR+jr)+bO*(oR+jr)*1.2+bM*1.1*(oM+jm)));sR+=T*r;sM+=T*m;}x+=ds;}
   float mu=dot(d,s),pR=.0596831*(1.+mu*mu),g=.78,pM=.1193662*((1.-g*g)*(1.+mu*mu))/((2.+g*g)*pow(1.+g*g-2.*g*mu,1.5));
   vec3 c=19.*(sR*bR*pR+sM*bM*pM);c=min(c,vec3(9.));c+=vec3(.0022,.0038,.0095)*(1.+.8*(1.-d.y));
   vec3 G=vec3(.055,.075,.03)*(dot(c,vec3(.5))+max(s.y,0.)*2.2);c=mix(c,G,below);if(env>.5){float e=(v.y-.5)*3.14159,ho=.10+.045*sin(a*3.+1.)+.03*sin(a*11.)+.018*sin(a*31.+2.)+.012*sin(a*67.);float sl=max(dot(-normalize(vec3(cos(a),.0,sin(a))),s),0.);vec3 tr=vec3(.030,.040,.018)*(dot(c,vec3(.4))+max(s.y+.05,0.)*3.*sl+.25*max(s.y,0.));c=mix(c,tr,smoothstep(ho+.012,ho-.012,e)*smoothstep(-.03,.0,e));}gl_FragColor=vec4(c,1.);}` })), sc = new THREE.Scene(), cam = new THREE.Camera(); q.frustumCulled = false; sc.add(q);
  const pm = new THREE.PMREMGenerator(R);
  return () => { const mk = (w, h) => { const t = new THREE.WebGLRenderTarget(w, h, { type: THREE.HalfFloatType, depthBuffer: false, wrapS: THREE.RepeatWrapping }); t.texture.mapping = THREE.EquirectangularReflectionMapping; return t; }, rt = mk(256, 128), rf = mk(512, 256); let env = null; const last = V(9, 9, 9);
    return { tex: rt.texture, get env() { return env.texture; }, update(dir) { if (last.distanceToSquared(dir) < 6e-6) return; last.copy(dir); q.material.uniforms.s.value.copy(dir); const o = R.getRenderTarget(), sx = R.getScissorTest(); R.setScissorTest(false); const E = q.material.uniforms.env; E.value = 0; R.setRenderTarget(rt); R.render(sc, cam); E.value = 1; R.setRenderTarget(rf); R.render(sc, cam); env = pm.fromEquirectangular(rf.texture, env); R.setRenderTarget(o); R.setScissorTest(sx); } }; };
}
export function dome() {
  const m = new THREE.ShaderMaterial({ side: THREE.BackSide, depthWrite: false, uniforms: U, vertexShader: 'varying vec3 d;void main(){d=position;vec4 p=projectionMatrix*mat4(mat3(modelViewMatrix))*vec4(position,1.);gl_Position=p.xyww;}', fragmentShader: NOISE + EQ + /* glsl */`
  varying vec3 d;uniform sampler2D skyTex;uniform vec3 sunDir,sunCol;uniform float uTime,night,cloud;
  void main(){vec3 r=normalize(d);vec3 c=texture2D(skyTex,eq(vec3(r.x,max(r.y,.004),r.z))).rgb;float mu=dot(r,sunDir);
   c+=sunCol*(smoothstep(.99994,.99998,mu)*60.+pow(max(mu,0.),1800.)*1.6+pow(max(mu,0.),90.)*.10);
   if(r.y>0.){vec2 g=vec2(atan(r.z,r.x)*160.,r.y*190.);vec2 i=floor(g);float s=h21(i),z=length(fract(g)-.5);c+=vec3(.9,.95,1.)*step(.985,s)*smoothstep(.22,.0,z)*pow(h21(i+7.),3.)*.55*night*smoothstep(.02,.3,r.y);
    vec2 p=r.xz/(r.y+.13)*.95+uTime*.0035+3.7;vec2 w=vec2(fb3(p*.9+4.),fb3(p*.9+9.))-.45;vec2 cp=p*vec2(1.,1.35)+w*1.1;float cov=mix(.60,.34,cloud);
    float a=fbm(cp)+.22*(fb3(cp*4.3)-.45);vec2 ld=normalize(sunDir.xz+1e-4)*.16;float b=fbm(cp+ld)+.22*(fb3((cp+ld)*4.3)-.45);
    float k=smoothstep(cov,cov+.20,a),th=smoothstep(cov,cov+.42,a),sh=clamp((b-a)*3.2+.45+th*.35,0.,1.);
    float ci=smoothstep(.50,.95,fbm(vec2(p.x*.55+p.y*.3,p.y*2.6)+w*1.6))*.34*(1.-cloud);
    vec3 am=texture2D(skyTex,eq(normalize(vec3(r.x,.5,r.z)))).rgb,hz=texture2D(skyTex,eq(normalize(vec3(r.x,.05,r.z)))).rgb;
    vec3 lit=mix(am*1.05+sunCol*(.30+1.1*pow(max(mu,0.),8.)*(1.-th)),am*.62+hz*.12+sunCol*.035,sh)+vec3(.0016,.002,.003);lit=mix(hz,lit,smoothstep(.03,.28,r.y));
    float hf=smoothstep(.015,.13,r.y);c=mix(c,am+sunCol*(.16+.5*pow(max(mu,0.),10.)),ci*hf);c=mix(c,lit,k*mix(.55+.45*th,.97,cloud)*hf);}
   gl_FragColor=vec4(c,1.);
   #include <tonemapping_fragment>
   #include <colorspace_fragment>
  }` });
  const o = new THREE.Mesh(new THREE.SphereGeometry(500, 48, 32), m); o.renderOrder = 3; o.frustumCulled = false; return o; // last, so only visible sky is painted
}
const AIR = /* glsl */`{vec3 ad=normalize(wp-cameraPosition);float dist=length(wp-cameraPosition);vec3 sc=texture2D(skyTex,eq(normalize(vec3(ad.x,.035,ad.z)))).rgb;col=mix(col,sc*.92,1.-exp(-max(dist-30.,0.)*.0042));}`;

/* land */
const sm = (a, b, x) => { x = Math.min(1, Math.max(0, (x - a) / (b - a))); return x * x * (3 - 2 * x); };
export const ground = (x, z) => { const r = Math.hypot(x, z), f = sm(11, 34, r); return f * (Math.sin(x * .07 + 1) * Math.cos(z * .06) * 1.1 - .5) + sm(50, 330, r) * (24 + 15 * Math.sin(x * .013 + 2) + 13 * Math.cos(z * .017 + x * .006)) * (.45 + .55 * sm(60, -140, z)); };
// soft contact shade around the house, which a single sun can't give
export const AO = /* glsl */`float houseAO(vec3 p){vec2 q=max(abs(p.xz)-vec2(6.,3.5),0.);return 1.-.62*exp(-length(q)*1.05)*exp(-max(p.y,0.)*.25);}`;
export function land() {
  const N = 180, M = 150, v = [], ix = []; for (let j = 0; j <= M; j++) { const r = .01 + 560 * Math.pow(j / M, 2.6); for (let i = 0; i < N; i++) { const a = i / N * 6.28318, x = Math.cos(a) * r, z = Math.sin(a) * r; v.push(x, ground(x, z), z); if (j < M) { const b = j * N + i, c = j * N + (i + 1) % N; ix.push(b, c, b + N, c, c + N, b + N); } } }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(v, 3)); g.setIndex(ix); g.computeVertexNormals();
  const m = new THREE.MeshStandardMaterial({ roughness: 1, side: THREE.DoubleSide }); m.onBeforeCompile = s => { Object.assign(s.uniforms, U);
    s.vertexShader = 'varying vec3 wp;\n' + s.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\nwp=(modelMatrix*vec4(position,1.)).xyz;');
    s.fragmentShader = NOISE + EQ + AO + 'varying vec3 wp;uniform sampler2D skyTex;\n' + s.fragmentShader.replace('#include <map_fragment>', /* glsl */`float n1=fbm(wp.xz*.11),n2=fbm(wp.xz*1.7),n3=vn(wp.xz*19.),n4=fbm(wp.xz*vec2(.9,.35)*.9+7.),dc=length(wp.xz);
      vec3 near=mix(vec3(.030,.044,.012),vec3(.078,.108,.028),n2*.7+n3*.5),far=mix(vec3(.046,.082,.020),vec3(.120,.140,.046),smoothstep(.3,.72,n1*.55+n4*.5))*(.62+.5*n3*n2+.25*n2);
      float wd=sin(wp.x*.045+2.)+cos(wp.z*.05+1.)+sin((wp.x+wp.z)*.021);far*=1.-.62*smoothstep(-.1,.7,wd)*smoothstep(30.,46.,dc);far=mix(far,vec3(.022,.032,.013)*(.6+.9*n2),smoothstep(110.,170.,dc)*smoothstep(-.6,.2,wd));
      diffuseColor.rgb=mix(near,far,smoothstep(24.,44.,dc));
      vec2 hq=max(abs(wp.xz)-vec2(6.,3.5),0.);float gd=length(hq);vec2 gi=floor(wp.xz*42.),gf=fract(wp.xz*42.)-.5;float gs=h21(gi);vec3 gr=mix(vec3(.16,.15,.135),vec3(.44,.42,.38),gs)*(1.-1.1*dot(gf,gf));diffuseColor.rgb=mix(diffuseColor.rgb,gr,smoothstep(.62,.54,gd+.06*n3));`)
      .replace('#include <aomap_fragment>', 'reflectedLight.indirectDiffuse*=houseAO(wp);').replace('#include <opaque_fragment>', `vec3 col=outgoingLight;${AIR}outgoingLight=col;\n#include <opaque_fragment>`); };
  const o = new THREE.Mesh(g, m); o.renderOrder = 2; o.receiveShadow = true; return o;
}
const LEAFLIGHT = (n, back) => ({ v: n, f: /* glsl */`{vec3 vd=normalize(vViewPosition);vec3 sl=normalize((viewMatrix*vec4(sunDir,0.)).xyz);float b=pow(max(dot(-vd,sl),0.),3.);reflectedLight.directDiffuse*=1.+b*${back};}` });

export function grass(count, r0, r1, blades, fine) {
  const g = new THREE.InstancedBufferGeometry(), p = [], t = [], bl = [], nn = [], ix = [], rows = fine ? [[0, 1], [.35, .92], [.7, .62]] : [[0, 1], [.55, .8]];
  for (let b = 0; b < blades; b++) { const a = rnd() * 6.28, ra = Math.sqrt(rnd()) * (fine ? .17 : .42), an = rnd() * 6.28, ox = Math.cos(an) * ra, oz = Math.sin(an) * ra, h = .45 + rnd() * .75, l = (.12 + rnd() * rnd() * .9) * (rnd() > .5 ? 1 : -1) * .55, w = fine ? .0021 + rnd() * .0024 : .007 + rnd() * .006, o = p.length / 3, id = rnd(), ca = Math.cos(a), sa = Math.sin(a), droop = rnd() * .35;
    const at = (k, s, q) => { p.push(ox + ca * w * q * s - sa * l * k * k, h * (k - droop * k * k * k), oz + sa * w * q * s + ca * l * k * k); t.push(k); bl.push(id); nn.push(-sa + ca * s * .5, .5, ca + sa * s * .5); }; rows.forEach(([k, q]) => { at(k, -1, q); at(k, 1, q); }); at(1, 0, 0); const R = rows.length; for (let i = 0; i < R - 1; i++) { const u = o + i * 2; ix.push(u, u + 1, u + 2, u + 1, u + 3, u + 2); } ix.push(o + R * 2 - 2, o + R * 2 - 1, o + R * 2); }
  const F = (n, a, s) => g.setAttribute(n, new THREE.Float32BufferAttribute(a, s)); F('position', p, 3); F('k', t, 1); F('bl', bl, 1); F('normal', nn, 3); g.setIndex(ix);
  const A = new Float32Array(count * 4), B = new Float32Array(count * 2), clump = (x, z) => .5 + .25 * Math.sin(x * 1.9 + Math.sin(z * 1.3) * 2) + .25 * Math.sin(z * 2.3 + Math.sin(x * .9) * 2.4); let i = 0; while (i < count) { const r = Math.sqrt(r0 * r0 + (r1 * r1 - r0 * r0) * Math.pow(rnd(), fine ? .92 : 1)), a = rnd() * 6.28318, x = Math.cos(a) * r, z = Math.sin(a) * r; if (Math.abs(x) < 6.55 && Math.abs(z) < 4.05) continue; if (x > -5.5 && x < 3.2 && z > 3.4 && z < 6.8) continue; if (x > 3.5 && x < 5 && z > 3 && z < 16.4 && (z % 1.15) < .97 && rnd() > .04) continue; const cl = clump(x, z), big = clump(x * .21 + 4, z * .21); if (rnd() > .35 + cl * .75) continue; const edge = sm(4.1, 7, Math.max(Math.abs(x) - 2.4, Math.abs(z)));
    A.set([x, ground(x, z), z, rnd() * 6.28], i * 4); B.set([(.07 + .10 * rnd() + .12 * cl * big + .05 * big) * (.55 + .45 * edge) * (1 + .75 * sm(10, 19, r)), rnd()], i * 2); i++; }
  g.setAttribute('at', new THREE.InstancedBufferAttribute(A, 4)); g.setAttribute('sz', new THREE.InstancedBufferAttribute(B, 2)); g.instanceCount = count;
  const m = new THREE.MeshStandardMaterial({ roughness: .82, side: THREE.DoubleSide }); m.onBeforeCompile = s => { Object.assign(s.uniforms, U);
    s.vertexShader = NOISE + 'attribute float k,bl;attribute vec4 at;attribute vec2 sz;uniform float uTime;uniform vec3 sunDir;varying float vk,vr,gn,vb;varying vec3 wp;\n' + s.vertexShader.replace('#include <beginnormal_vertex>', 'float c0=cos(at.w),s0=sin(at.w);gn=fbm(at.xz*.13)*.65+vn(at.xz*.9)*.35;vec3 bn=vec3(normal.x*c0-normal.z*s0,normal.y,normal.x*s0+normal.z*c0);bn*=dot(bn.xz,sunDir.xz)<0.?vec3(-1.,1.,-1.):vec3(1.);vec3 objectNormal=normalize(vec3(0.,.9,0.)+bn*.55);').replace('#include <begin_vertex>', /* glsl */`vec3 transformed=vec3(position.x*c0-position.z*s0,position.y*sz.x*(.75+.5*fract(bl*7.+sz.y)),position.x*s0+position.z*c0);transformed.xz=mix(transformed.xz,transformed.xz*sz.x*4.2,k*k*.6);float w=vn(at.xz*.22+uTime*vec2(.5,.28))-.45;transformed.xz+=vec2(.8,.45)*w*k*k*sz.x*.8+sin(uTime*2.3+at.w*5.+bl*9.)*.008*k;transformed+=at.xyz;vk=k;vr=sz.y;vb=bl;wp=transformed;`);
    s.fragmentShader = AO + 'uniform vec3 sunDir;varying float vk,vr,gn,vb;varying vec3 wp;\n' + s.fragmentShader.replace('#include <normal_fragment_begin>', 'vec3 normal=normalize(vNormal);vec3 nonPerturbedNormal=normal;').replace('#include <map_fragment>', /* glsl */`float bv=fract(vb*13.7+vr*5.3);vec3 gg=mix(vec3(.046,.102,.015),vec3(.108,.178,.034),clamp(gn*.75+bv*.45-.1,0.,1.));gg=mix(gg,vec3(.135,.140,.040),smoothstep(.55,.85,gn)*.5);vec3 dry=mix(vec3(.24,.19,.095),vec3(.36,.30,.17),vr);gg=mix(gg,dry,step(.91-.13*smoothstep(.45,.75,gn),bv)*.85);gg=mix(gg,dry*.8,smoothstep(.82,1.,vk)*.25*step(.6,bv));diffuseColor.rgb=mix(vec3(.040,.050,.016),gg,smoothstep(0.,.45,vk))*mix(mix(.38,.72,smoothstep(14.,40.,length(wp.xz))),1.08,vk);`).replace('#include <aomap_fragment>', '{vec3 vd=normalize(vViewPosition);vec3 sl=normalize((viewMatrix*vec4(sunDir,0.)).xyz);float b=pow(max(dot(-vd,sl),0.),3.);reflectedLight.directDiffuse*=mix(vec3(1.),vec3(1.)+vec3(2.6,2.3,.9)*b,vk);reflectedLight.directSpecular*=.45*vk;reflectedLight.indirectSpecular*=.3*vk;}reflectedLight.indirectDiffuse*=houseAO(wp)*mix(.35,1.,vk);'); };
  const o = new THREE.Mesh(g, m); o.frustumCulled = false; o.receiveShadow = true; return o;
}

/* trees: branches grown recursively, leaves as small sprays */
function spray() {
  const N = 512, c = document.createElement('canvas'); c.width = c.height = N; const g = c.getContext('2d'); g.translate(N / 2, N - 6);
  const leaf = (x, y, a, s, q) => { g.save(); g.translate(x, y); g.rotate(a); g.scale(.55 + rnd() * .45, 1); const L = 22 + q * 15, gr = g.createLinearGradient(-s * .4, 0, s * .4, 0); gr.addColorStop(0, `hsl(${78 + q * 22},${30 + q * 14}%,${L}%)`); gr.addColorStop(.49, `hsl(${76 + q * 22},${32 + q * 14}%,${L + 3}%)`); gr.addColorStop(.52, `hsl(${80 + q * 20},${28 + q * 12}%,${L - 5}%)`); gr.addColorStop(1, `hsl(${80 + q * 20},${28 + q * 12}%,${L - 2}%)`); g.fillStyle = gr; g.beginPath(); g.moveTo(0, 0); g.bezierCurveTo(s * .42, -s * .2, s * .36, -s * .72, 0, -s); g.bezierCurveTo(-s * .36, -s * .72, -s * .42, -s * .2, 0, 0); g.fill(); g.strokeStyle = 'rgba(170,180,110,.35)'; g.lineWidth = 1.2; g.beginPath(); g.moveTo(0, 0); g.lineTo(0, -s * .9); g.stroke(); g.restore(); };
  const twig = (x, y, a, len, lv) => { const n = lv ? 5 : 8; let px = x, py = y, an = a; for (let i = 0; i < n; i++) { const nx = px + Math.sin(an) * len / n, ny = py - Math.cos(an) * len / n; g.strokeStyle = '#4b3c28'; g.lineWidth = (lv ? 2 : 4) * (1 - i / n * .6); g.beginPath(); g.moveTo(px, py); g.lineTo(nx, ny); g.stroke(); px = nx; py = ny; an += (rnd() - .5) * .22; const sd = i % 2 ? 1 : -1; if (!lv && i > 0 && i < 8) twig(px, py, an + sd * (.65 + rnd() * .35), len * (.52 - i * .035), 1); if (lv || i > 5) { leaf(px, py, an + sd * (.6 + rnd() * .7), 44 + rnd() * 20, rnd()); if (rnd() > .55) leaf(px, py, an - sd * (.4 + rnd() * .9), 38 + rnd() * 18, rnd()); } } leaf(px, py, an, 46, rnd()); };
  twig(0, 0, 0, N * .80, 0);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return t;
}
function bark() { const c = document.createElement('canvas'); c.width = 128; c.height = 256; const g = c.getContext('2d'); g.fillStyle = '#5b4c3c'; g.fillRect(0, 0, 128, 256); for (let i = 0; i < 700; i++) { g.fillStyle = `rgba(${rnd() > .5 ? '25,18,12' : '150,135,115'},${rnd() * .3})`; g.fillRect(rnd() * 128, rnd() * 256, 1 + rnd() * 3, 6 + rnd() * 30); } const t = new THREE.CanvasTexture(c); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.colorSpace = THREE.SRGBColorSpace; return t; }
let SPRAY, LEAF, BARK;
const BAKE = 'if(bake>.5)gl_FragColor=bake>1.5?vec4(normalize(vNormal)*.5+.5,1.):vec4(diffuseColor.rgb*BK,1.);';
export function tree(height, leaves, spread = 1, size = 1) {
  SPRAY ??= spray(); if (!BARK) { BARK = new THREE.MeshStandardMaterial({ map: bark(), roughness: .95 }); BARK.onBeforeCompile = s => { s.uniforms.bake = U.bake; s.fragmentShader = 'uniform float bake;\n' + s.fragmentShader.replace('#include <dithering_fragment>', '#include <dithering_fragment>\n' + BAKE.replace('BK', '.5')); }; }
  const tubes = [], tips = [], up = V(0, 1, 0); const grow = (p, d, len, r, lv) => { const pts = [p.clone()], dir = d.clone(); for (let i = 0; i < 4; i++) { dir.add(V(rnd() - .5, (rnd() - .35) * .7, rnd() - .5).multiplyScalar(.28)).normalize(); pts.push(pts[i].clone().addScaledVector(dir, len / 4)); } const cv = new THREE.CatmullRomCurve3(pts), tb = new THREE.TubeGeometry(cv, 6, 1, lv > 2 ? 4 : 9), q = tb.attributes.position, n = tb.attributes.normal, seg = lv > 2 ? 5 : 10; for (let i = 0; i < q.count; i++) { const k = Math.floor(i / seg) / 6, w = r * (1 - k * .48) - 1; q.setXYZ(i, q.getX(i) + n.getX(i) * w, q.getY(i) + n.getY(i) * w, q.getZ(i) + n.getZ(i) * w); } tubes.push(tb);
    if (lv >= 2) for (let i = 1; i < 5; i++) tips.push(pts[i]); if (lv >= 4) return; const kids = lv === 0 ? 7 : 4; for (let i = 0; i < kids; i++) { const k = lv === 0 ? .42 + .58 * i / (kids - 1) : .35 + .65 * (i + rnd() * .5) / kids, a = i * 2.4 + rnd() * .8, nd = V(Math.cos(a), .25 + rnd() * .5, Math.sin(a)).multiplyScalar(spread).addScaledVector(dir, .75).normalize(); grow(cv.getPoint(Math.min(1, k)), nd, len * (.52 + rnd() * .16), r * .5, lv + 1); } };
  grow(V(0, -.1, 0), up, height * .5, height * .022, 0); const G = new THREE.Group(), wood = new THREE.Mesh(mergeGeometries(tubes), BARK); wood.castShadow = wood.receiveShadow = true;
  const box = new THREE.Box3().setFromPoints(tips), ctr = box.getCenter(V()); LEAF ??= (() => { const m = new THREE.MeshStandardMaterial({ map: SPRAY, alphaTest: .36, alphaToCoverage: true, side: THREE.DoubleSide, roughness: .58 }); m.onBeforeCompile = s => { Object.assign(s.uniforms, U); s.vertexShader = 'uniform float uTime;attribute vec3 ln;varying float din;varying vec3 vln;\n' + s.vertexShader.replace('#include <beginnormal_vertex>', 'vec3 fn=normalize(mat3(instanceMatrix)*vec3(0.,0.,1.));fn*=dot(fn,ln)<0.?-1.:1.;vec3 objectNormal=transpose(mat3(instanceMatrix))*normalize(normalize(ln+vec3(0.,.2,0.))*.62+fn*.9);din=clamp(length(ln*vec3(1.,.92,1.)),0.,1.);').replace('#include <begin_vertex>', 'vec3 transformed=position;float ws=instanceMatrix[3].x*1.3+instanceMatrix[3].y*1.7+instanceMatrix[3].z;transformed.x+=(sin(uTime*1.3+ws*.5)+.5*sin(uTime*3.1+ws*2.))*.035*position.y;transformed.z+=(position.x*position.x-.5*position.y*position.y)*.35;'); s.fragmentShader = 'uniform vec3 sunDir;uniform float bake;varying float din;\n' + s.fragmentShader.replace('#include <map_fragment>', 'vec4 lt=texture2D(map,vMapUv);vec2 dx=dFdx(vMapUv)*512.,dy=dFdy(vMapUv)*512.;float ld=max(0.,.5*log2(max(dot(dx,dx),dot(dy,dy))));diffuseColor*=vec4(lt.rgb/max(lt.a,.08),min(1.,lt.a*(1.+ld*.22)));').replace('#include <normal_fragment_begin>', 'vec3 normal=normalize(vNormal);vec3 nonPerturbedNormal=normal;').replace('#include <aomap_fragment>', '{float dp=smoothstep(.15,.95,din);reflectedLight.directDiffuse*=vec3(.74,.80,.74);vec3 vd=normalize(vViewPosition);vec3 sl=normalize((viewMatrix*vec4(sunDir,0.)).xyz);float b=pow(max(dot(-vd,sl),0.),2.5);reflectedLight.directDiffuse*=mix(.45,1.,dp)*(vec3(1.)+vec3(3.4,3.1,.8)*b*dp);reflectedLight.indirectDiffuse*=mix(.16,1.,dp);reflectedLight.indirectSpecular*=.35*dp;}').replace('#include <dithering_fragment>', '#include <dithering_fragment>\n' + BAKE.replace('BK', 'mix(.2,1.,smoothstep(.15,.95,din))')); }; return m; })();
  const pg = new THREE.PlaneGeometry(1, 1); pg.translate(0, .45, 0); const lv = new THREE.InstancedMesh(pg, LEAF, leaves), ln = new Float32Array(leaves * 3), m = new THREE.Matrix4(), q = new THREE.Quaternion(), e = new THREE.Euler(), k = new THREE.Color(), hs = box.getSize(V()).multiplyScalar(.55); for (let i = 0; i < leaves; i++) { const p = tips[Math.floor(rnd() * tips.length)].clone().add(V(rnd() - .5, rnd() - .5, rnd() - .5).multiplyScalar(height * .072)); e.set((rnd() - .5) * 3.1, rnd() * 6.28, (rnd() - .5) * 3.1); const s = (.26 + rnd() * .22) * size; lv.setMatrixAt(i, m.compose(p, q.setFromEuler(e), V(s, s, s))); const d = p.clone().sub(ctr).divide(hs); ln.set([d.x, d.y, d.z], i * 3); lv.setColorAt(i, k.setHSL(.20 + rnd() * .08, .2, .46 + rnd() * .5)); }
  pg.setAttribute('ln', new THREE.InstancedBufferAttribute(ln, 3)); lv.castShadow = lv.receiveShadow = true; lv.onBeforeShadow = () => { lv.count = Math.ceil(leaves * .3); }; lv.onAfterShadow = () => { lv.count = leaves; }; lv.frustumCulled = false; G.add(wood, lv); return G;
}
// distant woods: several full trees rendered once with their shape and shade, then relit as cards every frame
export function woods(R, makes, count) {
  const NV = makes.length, CW = 1024, CH = 1280, opt = { generateMipmaps: true, minFilter: THREE.LinearMipmapLinearFilter, samples: 4, anisotropy: 4 }, col = new THREE.WebGLRenderTarget(CW * NV, CH, opt), nor = new THREE.WebGLRenderTarget(CW * NV, CH, opt), asp = [], tm = R.toneMapping, sx = R.getScissorTest(); R.toneMapping = THREE.NoToneMapping; R.setScissorTest(false);
  const ac = R.autoClear; R.autoClear = false; for (const t of [col, nor]) { R.setRenderTarget(t); R.setClearColor(0x000000, 0); R.clear(); }
  makes.forEach((make, i) => { const sc = new THREE.Scene(), t = make(); sc.add(t); const b = new THREE.Box3().setFromObject(t.children[0]), w = Math.max(b.max.x, -b.min.x, b.max.z, -b.min.z) + .7, h = b.max.y + .7, c = new THREE.OrthographicCamera(-w, w, h, 0, .1, 80); c.position.set(0, 0, 40); asp.push(w * 2 / h); [col, nor].forEach((t2, k) => { U.bake.value = k + 1; t2.viewport.set(i * CW, 0, CW, CH); R.setRenderTarget(t2); R.render(sc, c); }); t.traverse(o => { if (o.isMesh) o.geometry.dispose(); }); });
  U.bake.value = 0; R.autoClear = ac; R.setRenderTarget(null); R.toneMapping = tm; R.setScissorTest(sx);
  const g = new THREE.InstancedBufferGeometry().copy(new THREE.PlaneGeometry(1, 1)); g.translate(0, .5, 0); const L = []; while (L.length < count) { const a = rnd() * 6.28318, r = 40 + 240 * Math.pow(rnd(), 1.7), x = Math.cos(a) * r, z = Math.sin(a) * r, n = Math.sin(x * .045 + 2) + Math.cos(z * .05 + 1) + Math.sin((x + z) * .021); if (n < .15 || z > 26 && r < 80) continue; const bush = rnd() < (n < .8 ? .8 : .5), s = bush ? 2.6 + rnd() * rnd() * 7 : 7 + rnd() * rnd() * 11; L.push([x, ground(x, z) - s * (bush ? .38 : .12), z, s, rnd() > .5 ? 1 : -1, rnd(), Math.floor(rnd() * NV), r]); }
  L.sort((p, q) => p[7] - q[7]); g.setAttribute('at', new THREE.InstancedBufferAttribute(new Float32Array(L.flatMap(e => e.slice(0, 4))), 4)); g.setAttribute('v2', new THREE.InstancedBufferAttribute(new Float32Array(L.flatMap(e => [e[4], e[5], e[6], asp[e[6]]])), 4)); g.instanceCount = count;
  const m = new THREE.ShaderMaterial({ side: THREE.DoubleSide, alphaToCoverage: true, uniforms: { ...U, map: { value: col.texture }, nm: { value: nor.texture } }, defines: { NV: NV + '.' }, vertexShader: 'attribute vec4 at,v2;uniform float uTime;varying vec2 v;varying vec3 wp,rt,ff;varying float q,fl,vv,hh;void main(){fl=v2.x;float ux=fl>0.?uv.x:1.-uv.x;v=vec2((clamp(ux,.004,.996)+v2.z)/NV,uv.y);vv=uv.y;hh=uv.x;q=v2.y;vec3 f=normalize(vec3(cameraPosition.x-at.x,0.,cameraPosition.z-at.z));ff=f;rt=vec3(f.z,0.,-f.x);wp=at.xyz+rt*(position.x*at.w*v2.w+sin(uTime*.8+at.x)*.012*at.w*uv.y*uv.y)+vec3(0.,position.y*at.w,0.);gl_Position=projectionMatrix*viewMatrix*vec4(wp,1.);}', fragmentShader: EQ + /* glsl */`
   uniform sampler2D map,nm,skyTex;uniform vec3 sunDir,sunCol,amb;varying vec2 v;varying vec3 wp,rt,ff;varying float q,fl,vv,hh;void main(){vec4 t=texture2D(map,v);vec2 dx=dFdx(v)*vec2(NV*1024.,1280.),dy=dFdy(v)*vec2(NV*1024.,1280.);float ld=max(0.,.5*log2(max(dot(dx,dx),dot(dy,dy)))),al=t.a*(1.+ld*.13);al=clamp((al-.45)/max(fwidth(al),.001)+.5,0.,1.);if(al<.02)discard;
   vec4 nt=texture2D(nm,v);vec3 k=nt.rgb/max(nt.a,.05)*2.-1.;k.x*=fl;vec3 n=normalize(rt*k.x+vec3(0.,k.y,0.)+ff*k.z),vd=normalize(cameraPosition-wp);float l=max(dot(n,sunDir)*.85+.15,0.),b=pow(max(dot(-vd,sunDir),0.),3.);
   vec3 a=t.rgb/max(t.a,.05);a*=mix(vec3(.40,.52,.46),vec3(.84,.74,.50),q*q);float sh=smoothstep(.02,.5,vv)*.7+.3;
   vec3 col=a*(sunCol*.318*sh*(l+b*vec3(1.5,1.35,.4)*smoothstep(.2,.8,vv))+amb*(.30+.70*max(n.y*.5+.5,0.))*sh);${AIR}gl_FragColor=vec4(col,al);
   #include <tonemapping_fragment>
   #include <colorspace_fragment>
  }` });
  const o = new THREE.Mesh(g, m); o.frustumCulled = false; return o;
}
