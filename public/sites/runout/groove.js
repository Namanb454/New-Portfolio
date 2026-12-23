// Inside the groove: about a thousand times closer. One unit is one groove's width; the needle rides the middle one.
import * as THREE from 'three';
import { NOISE, phys, rnd, TAU, PI, sin, cos, canvas, tex } from './kit.js';
const WIG = z => .085 * sin(z * 1.7) * sin(z * .31 + 1) + .05 * sin(z * 4.3 + 1.2) * sin(z * .53) + .022 * sin(z * 9.1);
export function groove(env) {
  const S = new THREE.Scene(); S.background = new THREE.Color(.010, .006, .004); S.environment = env; S.environmentIntensity = .8;
  const U = { off: { value: 0 }, zf: { value: 9 }, sunD: { value: new THREE.Vector3(-.62, .40, -.55).normalize() } };
  const g = new THREE.PlaneGeometry(1, 1, 300, 460), P = g.attributes.position; for (let i = 0; i < P.count; i++) { const v = P.getY(i) + .5; P.setXYZ(i, P.getX(i) * 13, 0, 4.5 - (1 - v) ** 1.0 * 0 - v ** 1.9 * 42); } g.computeBoundingSphere();
  const land = new THREE.Mesh(g, new THREE.ShaderMaterial({ side: THREE.DoubleSide, uniforms: U, vertexShader: `HEIGHT varying vec3 w;void main(){vec3 p=position;p.y=H(p.xz,0.);w=p;gl_Position=projectionMatrix*modelViewMatrix*vec4(p,1.);}`, fragmentShader: `HEIGHT varying vec3 w;uniform vec3 sunD;
    vec3 sky(vec3 d){float u=d.y*.5+.5;vec3 c=mix(vec3(.02,.011,.007),vec3(.10,.068,.046),smoothstep(.3,1.,u));float win=smoothstep(.62,1.,dot(d,normalize(vec3(-.75,.45,-.5))));return c+vec3(3.0,2.0,1.2)*win*win+vec3(.5,.6,.72)*smoothstep(.88,.99,dot(d,normalize(vec3(.6,.6,.5))));}
    void main(){vec2 q=w.xz;float dz=length(w-cameraPosition),e=.0035+dz*.0016;float h=H(q,1.),hx=H(q+vec2(e,0.),1.),hz=H(q+vec2(0.,e),1.);vec3 n=normalize(vec3(h-hx,e,h-hz)),v=normalize(cameraPosition-w);
     float sh=1.;for(int i=1;i<8;i++){float t=float(i)*.09;vec3 p=vec3(w.x,h+.012,w.z)+sunD*t;sh=min(sh,1.-smoothstep(-.012,.03,H(p.xz,-1.)-p.y));}
     float ao=mix(.22,1.,smoothstep(-.42,-.02,h)),k=dm(q),nv=max(dot(n,v),.02),F=.045+.955*pow(1.-nv,5.);vec3 r=reflect(-v,n),hh=normalize(sunD+v);float nl=max(dot(n,sunD),0.);
     float ro=mix(.10,.5,k*(.5+.5*fb3(q*3.+vec2(0.,off*3.))));vec3 alb=mix(vec3(.0018,.0016,.0016),vec3(.040,.030,.022),k*smoothstep(.35,.75,fb3((q+vec2(0.,off))*2.6)));
     float sp=pow(max(dot(n,hh),0.),mix(190.,26.,ro*1.6))*mix(5.,1.5,ro*1.6);vec3 c=alb*(vec3(5.5,3.7,2.2)*nl*sh+vec3(.5,.42,.36)*ao)+vec3(1.,.72,.45)*sp*sh*nl*mix(1.1,.45,k)+sky(r)*min(F,.42)*ao*mix(1.15,.35,smoothstep(.1,.45,ro));
     float ln=exp(-abs(w.z-zf)*9.)+.35*exp(-abs(w.z-zf)*1.4);c+=vec3(3.4,1.5,.45)*ln*(.25+.75*max(n.y,0.))*step(zf,8.5);c=mix(c,vec3(.030,.017,.010),smoothstep(9.,34.,-w.z));gl_FragColor=vec4(min(c,vec3(4.)),1.);}` }));
  const HE = `uniform float off,zf;${NOISE}float fb3(vec2 p){float a=.5,s=0.;for(int i=0;i<3;i++){s+=a*n2(p);p=mat2(1.6,1.2,-1.2,1.6)*p;a*=.5;}return s+.0625;}float dm(vec2 q){return 1.-smoothstep(zf-.35,zf+.35,q.y);}
   float wig(float z){return .085*sin(z*1.7)*sin(z*.31+1.)+.05*sin(z*4.3+1.2)*sin(z*.53)+.022*sin(z*9.1);}
   float H(vec2 q,float fine){float z=q.y-off,i=floor(q.x+.5),c=i+(i==0.?wig(z):wig(z*.93+i*17.3)*(.8+.3*sin(i*5.)));float d=abs(q.x-c),wd=.35+.025*sin(z*1.3+i*2.);float s=wd-d,h=-.5*(s+sqrt(s*s+.0012));h=max(h,-.36-.02*sin(z*6.+i));h=-.5*(-h+.36-sqrt((h+.36)*(h+.36)+.0009))-.0;h=min(h,.01);
    float k=dm(q);if(k>.001&&fine>-.5){vec2 p=vec2(q.x,z);float r=(fb3(p*vec2(5.,3.))-.5)*.075,u=.03*n2(p*6.);if(fine>.5)r+=(fb3(p*24.)-.5)*.018;for(int j=0;j<3;j++){float f=float(j),pd=7.+f*3.1,zz=p.y+q.x*(.7-f*.55)+f*2.3,l=abs(fract(zz/pd)-.5)*pd;r-=.13*(1.-smoothstep(.0,.075+u,l))*step(.35,n2(vec2(q.x*.35+f*4.,floor(zz/pd))));}h+=r*k;}
    if(fine>.5)h+=(n2(vec2(q.x*160.,z*7.))-.5)*.0012;return h;}`;
  land.material.vertexShader = land.material.vertexShader.replace('HEIGHT', HE); land.material.fragmentShader = land.material.fragmentShader.replace('HEIGHT', HE); land.frustumCulled = false; S.add(land);
  const sun = new THREE.DirectionalLight(0xffc68a, 7); sun.position.copy(U.sunD.value).multiplyScalar(20); S.add(sun);

  /* dirt: grit and fibres that the repair clears away */
  const rock = new THREE.IcosahedronGeometry(1, 4), RP = rock.attributes.position, nn = (x, y, z) => sin(x * 3.1 + y * 1.7) * .5 + sin(y * 4.3 + z * 2.9) * .3 + sin(z * 7.7 + x * 5.1) * .16 + sin(x * 13 + z * 11 + y * 9) * .07; for (let i = 0; i < RP.count; i++) { const x = RP.getX(i), y = RP.getY(i), z = RP.getZ(i), k = .72 + .34 * nn(x, y, z); RP.setXYZ(i, x * k, y * k * .8, z * k); } rock.computeVertexNormals();
  const N = 230, dirt = new THREE.InstancedMesh(rock, phys({ color: 0x9c8468, roughness: .86 }), N), col = new THREE.Color(), D = []; for (let i = 0; i < N; i++) { const gr = Math.round((rnd() - .5) * 8), big = rnd() < .16; D.push({ x: gr + (rnd() - .5) * (big ? .5 : .9), z: rnd() * 34, s: big ? .10 + rnd() * .12 : .018 + rnd() * .05, r: rnd() * TAU, u: rnd() }); dirt.setColorAt(i, col.setHSL(.06 + rnd() * .05, .18 + rnd() * .3, .16 + rnd() * .5)); } dirt.frustumCulled = false; S.add(dirt);
  const F = []; for (let i = 0; i < 16; i++) { const pts = []; let x = (rnd() - .5) * 5, z = 0, a = rnd() * TAU; for (let k = 0; k < 9; k++) { pts.push(new THREE.Vector3(x, .05 + .10 * rnd(), z)); a += (rnd() - .5) * 1.5; x += cos(a) * .22; z += sin(a) * .22; } const m = new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 60, .008 + rnd() * .010, 7), phys({ color: [0xb9a68a, 0x5b6b86, 0x8c3a2c, 0xd8cbb2][i % 4], roughness: .7 })); m.frustumCulled = false; m.userData.z = rnd() * 34; F.push(m); S.add(m); }

  /* the diamond */
  const tip = new THREE.Group(); tip.scale.setScalar(.84); S.add(tip); { const mk = (pts, m, n = 64) => { const o = new THREE.Mesh(new THREE.LatheGeometry(pts.map(p => new THREE.Vector2(...p)), n), m); tip.add(o); return o; }; mk([[0, 0], [.05, .004], [.085, .03], [.11, .075], [.30, .52], [.31, .56], [.31, 1.0], [0, 1.0]], phys({ color: 0x3a2410, roughness: .05, clearcoat: 1, clearcoatRoughness: .01, ior: 2.33, emissive: 0x8a4a14, emissiveIntensity: .10 })); mk([[.31, .82], [.40, .84], [.42, .90], [.42, 1.02], [.36, 1.06]], phys({ color: 0xc2b9ab, metalness: 1, roughness: .3 })); const c = new THREE.Mesh(new THREE.CylinderGeometry(.30, .22, 7, 48), phys({ color: 0xb4aa9c, metalness: 1, roughness: .34 })); c.rotation.set(1.18, 0, 0); c.position.set(0, 2.3, 3.0 * -1); tip.add(c); }
  const M = new THREE.Object3D(); let off = 0;
  return { S, tip, get x() { return WIG(tip.position.z - off); }, step(v, dt, zf, up = 0) { off += v * dt; U.off.value = off; U.zf.value = zf; tip.position.set(WIG(-1.5 - off), -.325 + up * 2.6, -1.5); const tz = (z) => ((z + off) % 34 + 34) % 34 - 30;
    D.forEach((d, i) => { const z = tz(d.z), clean = Math.min(1, Math.max(0, (z - zf) / .5 + d.u * .4)), s = d.s * (1 - clean), dx = Math.abs(d.x - Math.round(d.x)); M.position.set(d.x, -Math.max(0, .36 - dx) + s * .35 + clean * .5, z); M.rotation.set(d.r, d.r * 2, 0); M.scale.setScalar(Math.max(.0001, s)); M.updateMatrix(); dirt.setMatrixAt(i, M.matrix); }); dirt.instanceMatrix.needsUpdate = true;
    F.forEach(m => { const z = tz(m.userData.z); m.position.z = z; m.visible = z < zf; }); } };
}
