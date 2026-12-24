/* eslint-disable */
// A 1950s transcription turntable: walnut plinth, cream enamel deck, cast platter, S-shaped arm. y = 0 is the enamel surface.
import * as THREE from 'three';
import { PI, TAU, sin, cos, abs, max, min, sqrt, hypot, atan2, acos, rnd, canvas, tex, phys, bake, wood, solids, rrect, FONT } from './kit';
export const PX = -.62, PZ = -.06, TOP = .335, DESK = -1.27; const AX = 1.45, AZ = -.86, AY = .60, L = 2.36;

export function player(R, res = 1024) {
  const G = new THREE.Group(), { put, box, turned, rod, plate } = solids(G);
  const walnut = bake(R, res, res, 6, 4.6, wood('.06,.029,.016', '.26,.135,.068', { mid: 1.6, rings: 13, ring: .42, rough: .36, scr: 26, w: 6, h: 4.6 }));
  const enamel = bake(R, res, res, 5, 4, `float a=fbm(p*17.),b=fbm(p*1.3+4.),d=n2(p*60.);he=.5+a*.22;c=mix(vec3(.62,.55,.40),vec3(.70,.64,.50),b);float gr=fbm(p*vec2(2.2,2.6)+20.);c*=1.-.28*smoothstep(.5,.75,gr);ro=.36+.25*gr+.1*d;
    float ch=smoothstep(.775,.79,fbm(p*9.+31.)+.17*smoothstep(.10,.0,min(min(p.x-.15,4.65-p.x),min(p.y-.15,3.75-p.y))));c=mix(c,vec3(.09,.07,.055),ch);he-=ch*.25;ro+=ch*.2;`);
  const worn = bake(R, res / 2, res / 2, 2, 2, `float a=fbm(p*5.),b=n2(p*vec2(140.,9.)),d=fbm(p*30.);he=.5+.05*b;ro=.24+.30*a*a+.08*b+.12*smoothstep(.55,.7,d);c=mix(vec3(.60,.58,.54),vec3(.46,.42,.36),smoothstep(.35,.7,a));`);
  const M = { walnut: phys({ ...walnut, roughness: 1, bumpScale: .9, clearcoat: .35, clearcoatRoughness: .28 }), enamel: phys({ ...enamel, roughness: 1, bumpScale: 1.4, clearcoat: .25, clearcoatRoughness: .22 }),
    metal: phys({ ...worn, metalness: 1, roughness: 1, bumpScale: .3 }), chrome: phys({ color: 0xd6d2ca, metalness: 1, roughness: .13, roughnessMap: null }), brass: phys({ color: 0xb98a45, metalness: 1, roughness: .28 }),
    black: phys({ color: 0x0e0d0c, roughness: .36, clearcoat: .4, clearcoatRoughness: .25 }), rubber: phys({ color: 0x100f0e, roughness: .78 }), dark: phys({ color: 0x050404, roughness: .7 }), ivory: phys({ color: 0xcdb98c, roughness: .35, clearcoat: .5, clearcoatRoughness: .2 }) };

  /* plinth and deck */
  box(5.1, 1.02, 4.2, .07, M.walnut, 0, -.55, 0); box(4.9, .1, 4, .03, M.dark, 0, -1.1, 0); for (const x of [-2.1, 2.1]) for (const z of [-1.65, 1.65]) turned([[.2, 0], [.24, .03], [.24, .12], [.18, .16]], M.rubber, x, DESK, z);
  plate(rrect(4.68, 3.78, .22), .055, .016, M.enamel, 0, -.055, 0); { const g = G.children.at(-1).geometry, U = g.attributes.uv; for (let i = 0; i < U.count; i++) U.setXY(i, U.getX(i) + 2.5, U.getY(i) + 2); }
  for (const x of [-2.19, 2.19]) for (const z of [-1.74, 1.74]) { turned([[0, .022], [.035, .02], [.055, .01], [.058, 0]], M.metal, x, 0, z, G, 32); const s = put(new THREE.BoxGeometry(.075, .006, .012), M.dark, x, .021, z); s.rotation.y = rnd() * 3; }

  /* platter with speed dots on the rim */
  const spin = new THREE.Group(); spin.position.set(PX, 0, PZ); G.add(spin); turned([[1.62, -.004], [1.62, .004], [1.55, .004]], M.dark, PX, .001, PZ);
  turned([[1.44, .02], [1.555, .03], [1.565, .042], [1.565, .24], [1.55, .262], [1.47, .272], [0, .272]], M.metal, 0, 0, 0, spin, 192);
  const dots = canvas(4096, 128, (x, w, h) => { x.fillStyle = '#17140f'; x.fillRect(0, 0, w, h); [[180, 20, 11], [200, 50, 10], [216, 80, 9], [240, 108, 8]].forEach(([n, y, s]) => { for (let i = 0; i < n; i++) { const g = 200 + rnd() * 30; x.fillStyle = `rgb(${g},${g * .95},${g * .84})`; x.beginPath(); x.ellipse((i + .5) * w / n, y, s * .62, s, 0, 0, TAU); x.fill(); } }); });
  put(new THREE.CylinderGeometry(1.5665, 1.5665, .17, 192, 1, true), phys({ map: tex(dots), metalness: .55, roughness: .42 }), 0, .143, 0, spin); turned([[1.40, .272], [1.43, .29], [1.41, .305], [0, .305]], M.rubber, 0, 0, 0, spin, 128);

  const disk = new THREE.Group(); disk.position.set(PX, 0, PZ); G.add(disk);
  /* the record: light runs along the grooves, so each point mirrors a whole fan of directions */
  const rec = phys({ color: 0x050505, roughness: .3, specularIntensity: .5 }); rec.onBeforeCompile = s => { s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vL;varying vec3 vC,vUp;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvL=position;vC=(modelViewMatrix*vec4(0.,position.y,0.,1.)).xyz;vUp=normalize(normalMatrix*vec3(0.,1.,0.));');
    s.fragmentShader = s.fragmentShader.replace('#include <common>', `#include <common>
      varying vec3 vL,vC,vUp;float q1(vec2 p){vec3 q=fract(p.xyx*.1031);q+=dot(q,q.yzx+33.33);return fract((q.x+q.y)*q.z);}float qn(float x,float k){float i=floor(x),f=fract(x);return mix(q1(vec2(i,k)),q1(vec2(i+1.,k)),f*f*(3.-2.*f));}
      float q2(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(q1(i),q1(i+vec2(1,0)),f.x),mix(q1(i+vec2(0,1)),q1(i+vec2(1,1)),f.x),f.y);}`)
     .replace('#include <roughnessmap_fragment>', `float rr=length(vL.xz),an=atan(vL.z,vL.x);float dust=smoothstep(.93,1.,q2(vL.xz*95.))*step(.55,q2(vL.xz*7.))*.8+smoothstep(.62,.9,q2(vL.xz*3.+7.))*.10;float roughnessFactor=mix(roughness,.7,dust);diffuseColor.rgb+=vec3(.10,.085,.065)*dust;`)
     .replace('#include <lights_fragment_end>', `#include <lights_fragment_end>
      {float px=fwidth(rr)*60.,cut=smoothstep(1.462,1.452,rr)*smoothstep(.64,.65,rr);float gap=0.;gap=max(gap,1.-smoothstep(.006,.013,abs(rr-1.21)));gap=max(gap,1.-smoothstep(.006,.013,abs(rr-1.03)));gap=max(gap,1.-smoothstep(.006,.013,abs(rr-.82)));cut*=1.-.8*gap;
       float loud=.45+.75*qn(rr*38.,1.)*qn(rr*9.,4.)+.35*qn(rr*170.,2.)*exp(-px*.6)+.12*(qn(an*9.+rr*60.,6.)-.5);float wd=.16+.55*loud;
       vec3 ps=-vViewPosition,ra=normalize(ps-vC),up=vUp,ta=cross(up,ra),v=geometryViewDir;vec3 sm=vec3(0.);float ww=0.;
       for(int i=0;i<9;i++){float t=(float(i)-4.)/4.;float w=exp(-t*t*1.6);vec3 n=normalize(up+ra*t*wd*1.5);float nv=clamp(dot(n,v),0.,1.);float F=.045+.955*pow(1.-nv,5.);sm+=getIBLRadiance(v,n,.2)*min(F,.4)*w;ww+=w;}
       vec3 h=normalize(directLight.direction+v);float th=dot(h,ta),ti=dot(h,ra)/max(dot(h,up),.05);vec3 sun=directLight.color*(exp(-th*th/.0009)*.65+exp(-th*th/.012)*.10)*exp(-ti*ti/(wd*wd*2.2))*.24;
       reflectedLight.indirectSpecular=mix(reflectedLight.indirectSpecular,sm/ww*2.1*loud+sun*1.5*loud,cut);reflectedLight.directSpecular*=1.-cut;}`); };
  const disc = turned([[1.487, .306], [1.503, .315], [1.503, .325], [1.49, .334], [1.462, .332], [.54, .330], [.50, .3305], [.0, .3305]], rec, 0, 0, 0, disk, 256); disc.geometry.computeVertexNormals();
  const LC = document.createElement('canvas'); LC.width = LC.height = 1400; const labelT = tex(LC);
  // every record in the archive gets its own printed label
  const print = ({ title, by, date, color }) => { const x = LC.getContext('2d'), w = 1400, c = w / 2; x.globalAlpha = 1; x.fillStyle = color; x.fillRect(0, 0, w, w); for (let i = 0; i < 16000; i++) { x.fillStyle = `rgba(${rnd() < .5 ? '255,225,190' : '10,0,0'},${rnd() * .07})`; x.fillRect(rnd() * w, rnd() * w, 1 + rnd() * 5, 1); } x.strokeStyle = x.fillStyle = '#ecd9b0'; x.lineWidth = 5; x.beginPath(); x.arc(c, c, 655, 0, TAU); x.stroke(); x.lineWidth = 2; x.beginPath(); x.arc(c, c, 636, 0, TAU); x.stroke(); x.textAlign = 'center'; const t = (s, y, z, wt = 500) => { x.font = `${wt} ${z}px ${FONT}`; x.fillText(s, c, y); }; t('Runout', 420, 190, 700); t('Archive pressing', 488, 50); x.textAlign = 'left'; x.font = `600 58px ${FONT}`; x.fillText('Side A', 150, 720); x.textAlign = 'right'; x.fillText('33⅓', w - 150, 720); x.textAlign = 'center'; t(title, 960, 72, 600); t(by, 1036, 48); t(date, 1100, 44); x.globalAlpha = .18; x.lineWidth = 26; x.strokeStyle = '#1a0603'; x.beginPath(); x.arc(c + 14, c - 8, 210, .3, 3.9); x.stroke(); labelT.needsUpdate = true; };
  const lab = put(new THREE.RingGeometry(.036, .5, 128, 1), phys({ map: labelT, roughness: .55, clearcoat: .15, clearcoatRoughness: .4 }), 0, .3325, 0, disk); lab.rotation.x = -PI / 2; lab.castShadow = false; turned([[.036, .29], [.036, .42], [.028, .455], [0, .468]], M.chrome, 0, 0, 0, spin, 32);

  /* the arm */
  const arm = new THREE.Group(), tilt = new THREE.Group(); turned([[.37, 0], [.37, .03], [.35, .045], [.25, .055], [.24, .07], [.24, .20], [.225, .215], [.14, .22]], M.metal, AX, 0, AZ); turned([[.13, .2], [.13, .40], [.12, .415], [0, .415]], M.chrome, AX, 0, AZ); arm.position.set(AX, AY, AZ); G.add(arm); arm.add(tilt);
  for (const s of [-1, 1]) { box(.20, .30, .045, .02, M.metal, 0, -.02, s * .155, arm); const c = turned([[.05, 0], [.05, .02], [.03, .035], [0, .035]], M.brass, 0, .03, s * .178, arm, 32); c.rotation.x = s * PI / 2; } box(.20, .05, .35, .02, M.metal, 0, -.17, 0, arm);
  const S = new THREE.CatmullRomCurve3([[-.22, 0, 0], [.2, 0, 0], [.62, 0, .01], [1.0, 0, .10], [1.34, 0, .16], [1.66, 0, .115], [1.90, -.002, .02], [2.02, -.004, -.03]].map(a => new THREE.Vector3(...a)), 0, 'centripetal'); put(new THREE.TubeGeometry(S, 160, .036, 24), M.chrome, 0, 0, 0, tilt); const X = new THREE.Vector3(1, 0, 0), along = (pts, m, x, n = 48) => { const o = turned(pts, m, x, 0, 0, tilt, n); o.rotation.z = -PI / 2; return o; };
  along([[0, -.13], [.075, -.13], [.085, -.12], [.085, .12], [.075, .13], [.04, .16]], M.black, 0); along([[0, -.95], [.02, -.94], [.03, -.2]], M.metal, 0); along([[.03, -.80], [.165, -.80], [.18, -.785], [.18, -.52], [.165, -.505], [.03, -.505]], M.metal, 0); along([[.05, -.50], [.155, -.50], [.158, -.49], [.158, -.45], [.15, -.44], [.05, -.44]], M.black, 0); for (let i = 0; i < 40; i++) { const a = i / 40 * TAU, o = put(new THREE.BoxGeometry(.05, .003, i % 5 ? .003 : .005), M.ivory, -.47, sin(a) * .1585, cos(a) * .1585, tilt); o.rotation.x = -a; o.castShadow = false; }
  const head = new THREE.Group(); head.position.set(2.02, -.004, -.03); head.rotation.y = .39; tilt.add(head); { const c = turned([[.036, -.03], [.052, -.02], [.052, .07], [.04, .08]], M.metal, 0, 0, 0, head, 32); c.rotation.z = -PI / 2; const s = new THREE.Shape(); s.moveTo(.06, -.045); s.lineTo(.16, -.095); s.lineTo(.47, -.09); s.quadraticCurveTo(.51, 0, .47, .09); s.lineTo(.16, .095); s.lineTo(.06, .045); s.closePath(); plate(s, .034, .009, M.black, 0, .0, 0, head, 12); box(.23, .12, .145, .012, M.ivory, .30, -.065, 0, head); box(.20, .03, .147, .006, M.black, .30, -.125, 0, head); for (const q of [-.045, .045]) turned([[0, .05], [.02, .048], [.022, .03]], M.brass, .30, 0, q, head, 20); const f = rod([.44, .02, .08], [.52, .05, .24], .009, M.chrome, head); rod([.40, -.135, 0], [.355, -.195, 0], .006, M.chrome, head, 10); }
  // rest, lift lever, little weight
  turned([[.05, 0], [.045, .03], [.03, .05], [.03, .5], [0, .5]], M.metal, 1.86, 0, .32, G, 32); { const t = put(new THREE.TorusGeometry(.052, .014, 14, 30, PI), M.black, 1.86, .548, .32); t.rotation.set(0, PI / 2 - .1, PI); } rod([AX + .2, .16, AZ + .22], [AX + .42, .30, AZ + .62], .014, M.chrome); turned([[0, .05], [.03, .04], [.034, 0], [.03, -.04], [0, -.05]], M.black, AX + .42, .30, AZ + .62, G, 24);

  /* controls */
  const knob = (x, z, r, h) => { const g = new THREE.Group(); g.position.set(x, 0, z); G.add(g); turned([[r * 1.35, 0], [r * 1.33, .012], [r * 1.1, .02], [0, .02]], M.metal, 0, 0, 0, g, 64); const s = new THREE.Shape(), n = 40; for (let i = 0; i <= n * 6; i++) { const a = i / n / 6 * TAU, q = r * (1 - .035 * (.5 + .5 * cos(a * n))); s[i ? 'lineTo' : 'moveTo'](cos(a) * q, sin(a) * q); } plate(s, h, .02, M.black, 0, .02, 0, g, 4); turned([[r * .62, h + .015], [r * .62, h + .026], [0, h + .028]], M.brass, 0, 0, 0, g, 64); box(r * .5, .012, .014, .004, M.ivory, r * .72, h + .018, 0, g); return g; };
  const power = knob(-1.98, 1.50, .17, .17), speed = knob(1.86, 1.36, .20, .18); speed.rotation.y = 2.2; power.rotation.y = 1; knob(1.18, 1.62, .085, .1);
  turned([[.0, .10], [.05, .095], [.085, .07], [.095, .03], [.095, 0]], phys({ color: 0xff7a2a, emissive: 0xff5a12, emissiveIntensity: 1.6, roughness: .15, clearcoat: 1 }), -1.52, 0, 1.62, G, 32); turned([[.095, .035], [.12, .03], [.13, 0]], M.chrome, -1.52, 0, 1.62, G, 48);
  const ink = canvas(2048, 1654, (x, w, h) => { const k = w / 4.68, X = a => (a + 2.34) * k, Y = a => (a + 1.89) * k; x.fillStyle = '#2a1c12'; x.textAlign = 'center'; const t = (s, a, b, z, wt = 600) => { x.font = `${wt} ${z}px ${FONT}`; x.fillText(s, X(a), Y(b)); }; t('Runout', .35, 1.77, 62, 700); t('33', 1.47, 1.30, 28); t('45', 1.62, 1.12, 28); t('78', 1.86, 1.05, 28); t('Speed', 1.86, 1.72, 26); t('Pitch', 1.18, 1.80, 24); t('Motor', -1.98, 1.80, 26); }), im = put(new THREE.PlaneGeometry(4.68, 3.78), phys({ map: tex(ink), transparent: true, roughness: .5, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2 }), 0, .0012, 0); im.rotation.x = -PI / 2; im.castShadow = false;

  const D = hypot(PX - AX, PZ - AZ), base = atan2(PZ - AZ, PX - AX), at = r => base - acos((L * L + D * D - r * r) / (2 * L * D)), off = atan2(-.03 - .12, 2.32), rest = at(1.46) - .47; let a = rest, li = 1;
  const tip = new THREE.Vector3();
  return { G, M, rec, spin, disk, arm, speed, power, print,
    // where the needle touches for a given radius
    tip: r => { const q = at(r); return tip.set(AX + cos(q) * L, .335, AZ + sin(q) * L); },
    // turn: radians; r: needle radius; out: 0 parked .. 1 over the record; lift 0..1
    set(turn, r, out, lift) { spin.rotation.y = -turn; a = rest + (at(r) - rest) * out; li = lift; arm.rotation.y = -(a - off); tilt.rotation.z = -.0315 + .055 * li; } };
}
