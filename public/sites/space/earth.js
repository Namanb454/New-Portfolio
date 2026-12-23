// Earth, atmosphere and stars. No photos: real coastlines (vector data) + procedural terrain, climate and weather,
// baked once on the GPU into textures at load.
import * as THREE from 'three';
import { feature } from 'topojson-client';
import { geoEquirectangular, geoPath } from 'd3-geo';

export const R = 300;

const NOISE = /* glsl */`
float hash(vec3 p){p=fract(p*.3183099+.1);p*=17.;return fract(p.x*p.y*p.z*(p.x+p.y+p.z));}
float noise(vec3 x){vec3 i=floor(x),f=fract(x);f=f*f*f*(f*(f*6.-15.)+10.);
 return mix(mix(mix(hash(i),hash(i+vec3(1,0,0)),f.x),mix(hash(i+vec3(0,1,0)),hash(i+vec3(1,1,0)),f.x),f.y),
 mix(mix(hash(i+vec3(0,0,1)),hash(i+vec3(1,0,1)),f.x),mix(hash(i+vec3(0,1,1)),hash(i+vec3(1,1,1)),f.x),f.y),f.z);}
const mat3 M3=mat3(0.,.8,.6,-.8,.36,-.48,-.6,-.48,.64);
float fbm(vec3 p,int n){float a=.5,s=0.;for(int i=0;i<n;i++){s+=a*noise(p);p=M3*p*2.03+7.1;a*=.5;}return s;}
float ridged(vec3 p,int n){float a=.5,s=0.;for(int i=0;i<n;i++){float v=1.-abs(noise(p)*2.-1.);s+=a*v*v;p=M3*p*2.07+3.7;a*=.5;}return s;}`;

const BAKE_HEAD = /* glsl */`precision highp float;varying vec2 vUv;uniform sampler2D mask;${NOISE}
const float PI=3.14159265;
float blob(vec2 ll,float lon,float lat,float w,float h){vec2 d=vec2((ll.x-lon)/w,(ll.y-lat)/h);return exp(-dot(d,d));}
vec3 dir(vec2 uv){float lo=(uv.x-.5)*2.*PI,la=(uv.y-.5)*PI;return vec3(cos(la)*cos(lo),sin(la),cos(la)*sin(lo));}`;

const SURFACE = BAKE_HEAD + /* glsl */`
void main(){
 vec3 p=dir(vUv);vec2 ll=vec2((vUv.x-.5)*360.,(vUv.y-.5)*180.);
 float n1=fbm(p*7.,6),n2=fbm(p*26.+4.,6),n3=fbm(p*110.,5);
 vec2 w=ll+vec2(n1-.5,n2-.5)*vec2(14.,10.);
 float land=smoothstep(.42,.58,texture2D(mask,vUv).r);
 float dry=blob(w,4.,23.,24.,8.5)+blob(w,26.,23.,14.,8.)+blob(w,47.,23.,12.,9.)+blob(w,60.,33.,14.,7.)+blob(w,72.,27.,6.,5.)+blob(w,84.,40.,14.,5.)+blob(w,104.,42.,13.,5.)
  +blob(w,132.,-25.,15.,8.)+blob(w,20.,-24.,8.,7.)+blob(w,-111.,33.,9.,8.)+blob(w,-70.,-23.,4.,8.)+blob(w,-68.,-44.,5.,8.)+blob(w,60.,44.,12.,5.)+blob(w,46.,8.,6.,6.);
 dry=clamp(dry*1.25,0.,1.);
 float wet=clamp(blob(w,-62.,-4.,15.,10.)+blob(w,21.,0.,13.,7.)+blob(w,110.,2.,22.,11.)+blob(w,-85.,12.,9.,6.)+blob(w,100.,18.,10.,8.),0.,1.);
 float mtn=clamp(blob(ll,86.,31.,15.,5.)+blob(ll,72.,38.,8.,5.)+blob(ll,-71.,-16.,5.,16.)+blob(ll,-71.,-38.,3.,10.)+blob(ll,-113.,45.,9.,13.)+blob(ll,-130.,58.,9.,6.)+blob(ll,10.,46.5,6.,2.)+blob(ll,44.,42.,6.,2.5)+blob(ll,38.,9.,5.,6.)+blob(ll,15.,64.,5.,6.)+blob(ll,170.,-44.,3.,3.),0.,1.);
 float rg=ridged(p*30.,6);float al=abs(ll.y);
 vec3 forest=mix(vec3(.030,.058,.022),vec3(.058,.082,.030),n2),grass=mix(vec3(.105,.115,.048),vec3(.150,.135,.070),n2),
  sand=mix(vec3(.30,.185,.088),vec3(.47,.335,.165),n1*.6+n2*.5),jungle=mix(vec3(.018,.048,.016),vec3(.032,.066,.022),n3),tundra=vec3(.125,.115,.085);
 float veg=smoothstep(.36,.62,n1+.12*(n2-.5));
 vec3 c=mix(grass,forest,veg);c=mix(c,jungle,smoothstep(.2,.7,wet));
 c=mix(c,tundra,smoothstep(56.,68.,al+(n1-.5)*16.));
 float dd=smoothstep(.22,.72,dry+(n2-.5)*.35);c=mix(c,sand,dd);
 c=mix(c,c*vec3(.62,.50,.42),dd*smoothstep(.45,.62,n2)*.75);
 c*=.72+.56*n3;c*=mix(1.,.45+1.1*rg,.35+.65*mtn);
 float snow=smoothstep(.40,.62,mtn*(rg*.9+.15)+smoothstep(30.,62.,al)*.10);
 snow=max(snow,smoothstep(66.,75.,al+(n1-.5)*12.+(ll.y>0.?-3.:6.)));
 snow=max(snow,smoothstep(.35,.6,blob(ll,-41.,73.,17.,11.)+(n2-.5)*.2));
 c=mix(c,vec3(.80,.84,.88)*(.86+.2*rg),snow);
 float shelf=smoothstep(.02,.45,textureLod(mask,vUv,5.5).r);
 vec3 sea=mix(vec3(.0035,.0135,.040),vec3(.006,.026,.062),n1);
 float warm=1.-smoothstep(24.,38.,al);sea=mix(sea,mix(vec3(.010,.050,.075),vec3(.018,.125,.140),warm),shelf*shelf*(.35+.5*n2));
 float ice=smoothstep(72.,80.,ll.y+(n1-.5)*16.)+smoothstep(63.,69.,-ll.y+(n1-.5)*8.);sea=mix(sea,vec3(.70,.77,.83)*(.8+.3*n3),clamp(ice,0.,1.));
 gl_FragColor=vec4(sqrt(mix(sea,c,land)),(1.-land)*(1.-clamp(ice,0.,1.)));
}`;

// r: cloud cover, g: city lights
const WEATHER = BAKE_HEAD + /* glsl */`
vec3 twist(vec3 p,vec3 c,float r,float k){float d=acos(clamp(dot(p,c),-1.,1.));float a=k*exp(-d*d/(r*r));float s=sin(a),q=cos(a);return p*q+cross(c,p)*s+c*dot(c,p)*(1.-q);}
vec3 at(float lon,float lat){return dir(vec2(lon/360.+.5,lat/180.+.5));}
void main(){
 vec3 p=dir(vUv);vec2 ll=vec2((vUv.x-.5)*360.,(vUv.y-.5)*180.);float al=abs(ll.y);
 vec3 q=p;
 q=twist(q,at(-32.,50.),.15,3.);q=twist(q,at(-160.,46.),.17,2.8);q=twist(q,at(-58.,24.),.075,7.);q=twist(q,at(138.,20.),.08,7.);
 q=twist(q,at(20.,-50.),.17,-3.);q=twist(q,at(-100.,-52.),.18,-2.8);q=twist(q,at(95.,-48.),.16,-3.);q=twist(q,at(68.,-17.),.075,-7.);q=twist(q,at(165.,-55.),.18,-2.8);q=twist(q,at(14.,60.),.10,2.2);
 q.y*=1.35;
 vec3 wv=vec3(fbm(q*3.2,5),fbm(q*3.2+5.2,5),fbm(q*3.2+9.7,5))-.5;
 float big=fbm(q*3.4+wv*1.9,7),mid=fbm(q*11.+wv*3.,7),fine=fbm(p*70.+wv*6.,5);
 float band=.50*exp(-pow((ll.y-5.)/9.,2.))+.58*exp(-pow((al-52.)/15.,2.))+.04*smoothstep(62.,80.,al)-.30*exp(-pow((al-23.)/9.,2.));
 float dry=blob(ll,12.,23.,30.,10.)+blob(ll,48.,24.,16.,10.)+blob(ll,132.,-25.,14.,8.);
 float d=big*.72+mid*.36+(fine-.5)*.22+band*.26-dry*.22;
 float c=smoothstep(.56,.86,d);
 float cell=smoothstep(.55,.75,fbm(p*46.,5))*smoothstep(.44,.6,big+band*.15)*.45;
 c=max(c,cell*(1.-clamp(dry,0.,1.)));
 float land=smoothstep(.45,.6,texture2D(mask,vUv).r),coast=1.-textureLod(mask,vUv,5.).r;
 float pop=blob(ll,8.,49.,16.,8.)+blob(ll,78.,22.,10.,10.)*1.1+blob(ll,115.,32.,9.,9.)*1.1+blob(ll,137.,36.,5.,4.)*1.3+blob(ll,-80.,38.,12.,7.)+blob(ll,-119.,36.,4.,6.)+blob(ll,-46.,-22.,8.,6.)*.9+blob(ll,31.,29.,2.5,3.)*1.5+blob(ll,106.,-7.,7.,3.)+blob(ll,5.,8.,7.,4.)*.6+blob(ll,28.,-27.,5.,4.)*.7+blob(ll,-99.,20.,6.,4.)*.8+blob(ll,45.,33.,9.,6.)*.6+blob(ll,148.,-35.,5.,4.)*.6+blob(ll,40.,54.,14.,6.)*.6+.10;
 float town=pow(noise(p*330.),7.)*2.4+pow(noise(p*760.),9.)*3.,metro=smoothstep(.60,.80,fbm(p*42.,4));
 float web=pow(ridged(p*95.,3),5.)*1.2;
 float li=land*clamp(pop,0.,1.3)*(town*(.35+1.6*metro)+web*.35*metro+metro*.02)*(.7+.9*coast);
 gl_FragColor=vec4(c,clamp(li,0.,1.),0.,1.);
}`;

async function landMask() {
  const cv = document.createElement('canvas'); cv.width = 4096; cv.height = 2048;
  const g = cv.getContext('2d'); g.fillStyle = '#000'; g.fillRect(0, 0, 4096, 2048);
  const topo = await (await fetch('https://cdn.jsdelivr.net/npm/world-atlas@2.0.2/land-50m.json')).json();
  g.fillStyle = '#fff'; g.beginPath();
  geoPath(geoEquirectangular().translate([2048, 1024]).scale(4096 / (2 * Math.PI)).precision(.1), g)(feature(topo, topo.objects.land)); g.fill();
  const t = new THREE.CanvasTexture(cv); t.wrapS = THREE.RepeatWrapping; t.minFilter = THREE.LinearMipmapLinearFilter; t.anisotropy = 4; return t;
}
function bake(renderer, frag, mask, w, format = THREE.RGBAFormat) {
  const rt = new THREE.WebGLRenderTarget(w, w / 2, { format, generateMipmaps: true, minFilter: THREE.LinearMipmapLinearFilter, magFilter: THREE.LinearFilter, wrapS: THREE.RepeatWrapping, depthBuffer: false, anisotropy: 12 });
  const m = new THREE.ShaderMaterial({ uniforms: { mask: { value: mask } }, vertexShader: 'varying vec2 vUv;void main(){vUv=uv;gl_Position=vec4(position.xy,0.,1.);}', fragmentShader: frag });
  const s = new THREE.Scene(), q = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), m); q.frustumCulled = false; s.add(q);
  renderer.setRenderTarget(rt); renderer.render(s, new THREE.Camera()); renderer.setRenderTarget(null); m.dispose();
  return rt.texture;
}
export async function bakeEarth(renderer, small) {
  let mask; try { mask = await landMask(); } catch { const c = document.createElement('canvas'); c.width = c.height = 4; mask = new THREE.CanvasTexture(c); }
  const w = Math.min(small ? 2048 : 4096, renderer.capabilities.maxTextureSize);
  const maps = { surf: bake(renderer, SURFACE, mask, w), sky: bake(renderer, WEATHER, mask, Math.min(w * 2, renderer.capabilities.maxTextureSize), THREE.RGFormat) }; mask.dispose(); return maps;
}

const AIR = /* glsl */`
vec3 airColor(float s){ // s: sun height at that point of the atmosphere
 vec3 day=vec3(.20,.46,1.),dusk=vec3(1.,.40,.16);
 return mix(dusk*.6,day,smoothstep(-.10,.10,s))*smoothstep(-.20,.14,s);}`;

export function makeEarth(maps, seg = 320) {
  const u = { surf: { value: maps.surf }, sky: { value: maps.sky }, sun: { value: new THREE.Vector3(0, 1, 0) }, drift: { value: 0 }, center: { value: new THREE.Vector3() }, rad: { value: R }, lights: { value: 1 } };
  const vertexShader = /* glsl */`varying vec2 vUv;varying vec3 vN,vW,vO,vE;void main(){vUv=uv;vO=normalize(position);vN=normalize(mat3(modelMatrix)*normal);
   vE=normalize(mat3(modelMatrix)*normalize(vec3(position.z,1e-5,-position.x)));vec4 w=modelMatrix*vec4(position,1.);vW=w.xyz;gl_Position=projectionMatrix*viewMatrix*w;}`;
  const ground = new THREE.Mesh(new THREE.SphereGeometry(R, seg, seg / 2), new THREE.ShaderMaterial({ uniforms: u, vertexShader, fragmentShader: /* glsl */`
   uniform sampler2D surf,sky;uniform vec3 sun;uniform float drift,lights;varying vec2 vUv;varying vec3 vN,vW,vO,vE;${NOISE}${AIR}
   float clouds(vec2 uv,float det){float c=texture2D(sky,uv).r;float e=clamp(c+(det-.5)*2.1*smoothstep(.0,.30,c)*(1.2-c),0.,1.);return mix(c,smoothstep(.04,.92,e),step(.001,abs(det-.5)));}
   void main(){
    vec3 N=normalize(vN),V=normalize(cameraPosition-vW),E=normalize(vE),T=normalize(cross(N,E));
    float s=dot(N,sun),nv=max(dot(N,V),0.);
    vec4 g=texture2D(surf,vUv);vec3 al=g.rgb*g.rgb;float water=g.a;
    vec2 cuv=vUv+vec2(drift,0.);
    float dist=length(cameraPosition-vW),near=1.-smoothstep(80.,420.,dist);
    float det=mix(.5,(fbm(vO*150.,6)*.72+ridged(vO*340.,4)*.42)*.98,near);
    al*=mix(1.,.72+.56*fbm(vO*420.,4),near*(1.-water));
    float c=clouds(cuv,det);
    vec2 so=vec2(dot(sun,E),dot(sun,T))*vec2(.0011,.0022)/max(s+.12,.14);
    float sh=clouds(cuv+so,det);
    // relief from cloud thickness toward the sun
    float rel=clamp((c-texture2D(sky,cuv+so*.55).r)*1.1,-.35,.35);
    vec3 sunC=mix(vec3(1.,.50,.25),vec3(1.,.965,.91),smoothstep(-.03,.16,s))*3.3;
    float lit=smoothstep(-.04,.10,s)*max(s,.0)+.012*smoothstep(-.12,.1,s);
    vec3 H=normalize(sun+V);float nh=max(dot(N,H),0.),fr=.02+.98*pow(1.-max(dot(H,V),0.),5.);
    float rough=noise(vO*60.);
    float spec=(pow(nh,220.)*.30*(.4+rough)+pow(nh,60.)*.22*(.5+rough)+pow(nh,18.)*.09)*(.5+6.*fr)*water;
    vec3 col=al*sunC*lit*(1.-.62*sh)+sunC*spec*smoothstep(0.,.12,s)*.55*(1.-sh*.9);
    vec3 cc=vec3(.80,.82,.85)*sunC*(lit*(.86+rel)+.02*smoothstep(-.1,.1,s));
    col=mix(col,cc,c*.95);
    float night=1.-smoothstep(-.12,.05,s);float li=texture2D(sky,vUv).g;li*=mix(1.,pow(noise(vO*1500.),3.)*5.+smoothstep(.62,.9,fbm(vO*620.,3))*2.,near);
    col+=lights*night*(1.-c*.85)*(vec3(1.,.60,.26)*li*1.5+vec3(1.,.84,.62)*li*li*2.6);
    col+=night*c*vec3(.0025,.0035,.006);
    float f=1.-nv;
    float haze=.034+.32*pow(f,2.2)+1.5*pow(f,7.);
    col=mix(col,col*vec3(.75,.86,1.),clamp(haze,0.,.8));
    col+=airColor(s)*haze*.86;
    gl_FragColor=vec4(col,1.);
    #include <tonemapping_fragment>
    #include <colorspace_fragment>
   }` }));
  const air = new THREE.Mesh(new THREE.SphereGeometry(R * 1.07, 128, 96), new THREE.ShaderMaterial({ uniforms: u, side: THREE.BackSide, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending,
    vertexShader: 'varying vec3 vW;void main(){vec4 w=modelMatrix*vec4(position,1.);vW=w.xyz;gl_Position=projectionMatrix*viewMatrix*w;}',
    fragmentShader: /* glsl */`uniform vec3 sun,center;uniform float rad;varying vec3 vW;${AIR}
    void main(){vec3 ro=cameraPosition-center,d=normalize(vW-cameraPosition);float t=max(-dot(ro,d),0.);vec3 P=ro+d*t;float b=length(P),h=max(b-rad,0.)/rad;
     float s=dot(P/b,sun);float fwd=pow(max(dot(d,sun),0.),24.);
     vec3 c=airColor(s)*(exp(-h/.0036)*1.35+exp(-h/.0105)*.32);
     c+=vec3(1.,.5,.2)*fwd*exp(-h/.004)*2.*smoothstep(-.25,.0,s);
     gl_FragColor=vec4(c*smoothstep(.07,.045,h),1.);
     #include <tonemapping_fragment>
     #include <colorspace_fragment>
    }` }));
  air.renderOrder = 2;
  const group = new THREE.Group(), spin = new THREE.Group(); spin.add(ground); group.add(spin, air);
  return { group, spin, u, sync() { group.updateWorldMatrix(true, false); u.center.value.setFromMatrixPosition(group.matrixWorld); u.rad.value = R * group.scale.x; } };
}

export function makeStars(n = 3600, radius = 3200) {
  const pos = new Float32Array(n * 3), col = new Float32Array(n * 3), size = new Float32Array(n), v = new THREE.Vector3(), k = new THREE.Color();
  for (let i = 0; i < n; i++) {
    v.randomDirection(); if (i % 2) { v.y *= .22; v.normalize().applyAxisAngle(new THREE.Vector3(1, 0, .4).normalize(), 1.05); }
    v.multiplyScalar(radius).toArray(pos, i * 3); const m = Math.pow(Math.random(), 7);
    k.setHSL(Math.random() > .5 ? .6 : .09, .35 * Math.random(), .8).multiplyScalar(.16 + m * 1.5).toArray(col, i * 3); size[i] = 1.05 + m * 1.7;
  }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(pos, 3)); g.setAttribute('color', new THREE.BufferAttribute(col, 3)); g.setAttribute('size', new THREE.BufferAttribute(size, 1));
  const p = new THREE.Points(g, new THREE.ShaderMaterial({ transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, uniforms: { dpr: { value: 1 } },
    vertexShader: 'attribute vec3 color;attribute float size;uniform float dpr;varying vec3 c;void main(){c=color;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);gl_PointSize=size*dpr*1.5;}',
    fragmentShader: 'varying vec3 c;void main(){float d=length(gl_PointCoord-.5)*2.;gl_FragColor=vec4(c*exp(-d*d*3.5),1.);}' }));
  p.frustumCulled = false; return p;
}

export function makeSun(size) {
  return new THREE.Mesh(new THREE.PlaneGeometry(size, size), new THREE.ShaderMaterial({ transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, uniforms: { k: { value: 1 } },
    vertexShader: 'varying vec2 v;void main(){v=uv*2.-1.;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
    fragmentShader: `uniform float k;varying vec2 v;void main(){float d=length(v);float a=atan(v.y,v.x);
     float ray=pow(abs(cos(a*3.+.3)),90.)*.20+pow(abs(cos(a*4.+1.)),160.)*.10;
     float g=smoothstep(.030,.018,d)*6.+.030/(d*d*9.+.012)*.32+ray*exp(-d*5.)*1.2;
     vec3 c=mix(vec3(1.,.70,.42),vec3(1.,.96,.9),exp(-d*9.))*g*smoothstep(1.,.25,d);gl_FragColor=vec4(c*k,1.);
     #include <tonemapping_fragment>
     #include <colorspace_fragment>
    }` }));
}
export { NOISE };
