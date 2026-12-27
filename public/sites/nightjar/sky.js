// The air: light scattered by the atmosphere, stars, a moon, and clouds with real depth. Distances in this file are kilometres.
import * as THREE from 'three';
const VS = 'varying vec2 v;void main(){v=uv;gl_Position=vec4(position.xy,0.,1.);}', V3 = THREE.Vector3;
export const LUTS = /* glsl */`uniform sampler2D lut;
vec3 skyAt(vec3 d){float a=atan(d.z,d.x)/6.2831853+.5,e=asin(clamp(d.y,-1.,1.))/1.5707963;return textureLod(lut,vec2(a,.5+.5*sign(e)*sqrt(abs(e))),0.).rgb;}`;
const ATM = /* glsl */`const float RG=6371.,RT=6451.;const vec3 bR=vec3(.0058,.0135,.0331);const vec3 oz=vec3(.00065,.00188,.000085);
float hit(vec3 o,vec3 d,float r){float b=dot(o,d),c=dot(o,o)-r*r,h=b*b-c;return h<0.?-1.:-b+sqrt(h);}
float grd(vec3 o,vec3 d){float b=dot(o,d),c=dot(o,o)-RG*RG,h=b*b-c;return h<0.?-1.:-b-sqrt(h);}
vec3 od(vec3 o,vec3 d){float L=hit(o,d,RT);vec3 s=vec3(0.);for(int i=0;i<10;i++){float x=(float(i)+.5)/10.;float t=x*x*L;float h=max(length(o+d*t)-RG,0.);s+=vec3(exp(-h/8.),exp(-h/1.2),max(0.,1.-abs(h-25.)/15.))*L*2.*x/10.;}return s;}
vec3 trn(vec3 o,vec3 d,float mie){if(grd(o,d)>0.)return vec3(0.);vec3 q=od(o,d);return exp(-(bR*q.x+.0044*mie*q.y+oz*q.z));}`;
// clouds: big billows carved by smaller ones
const CLOUD = /* glsl */`uniform highp sampler3D N3;uniform vec3 trip;uniform vec2 band;uniform float cover,mist;
float rm(float x,float a,float b,float c,float d){return c+(x-a)/(b-a)*(d-c);}
float dens(vec3 p,float det){float h=(p.y-band.x)/(band.y-band.x);if(h<0.||h>1.)return 0.;
 float w=textureLod(N3,vec3(p.xz*.0165,.37),0.).r,w2=textureLod(N3,vec3(p.xz*.061+.4,.71),0.).g;w=clamp(rm(w*.72+w2*.42,.30,.86,0.,1.),0.,1.);
 float top=mix(.20,1.,w*w*w),g=smoothstep(0.,.10,h)*smoothstep(top,top*.42,h);if(g<=0.)return 0.;
 vec4 n=textureLod(N3,p*vec3(.235,.27,.235),0.);float b=n.r*.62+n.g*.38,c=mix(cover,min(1.,cover+.18),1.-h);b=rm(b*g,1.-c,1.,0.,1.);if(b<=0.)return 0.;
 if(det>.01){vec4 m=textureLod(N3,p*1.13+vec3(0.,.1,0.),0.);float e=m.g*.55+m.b*.3+m.a*.15;b-=(1.-e)*.50*det*(1.-b*.8);if(det>.6){vec4 f=textureLod(N3,p*4.7,0.);b-=(1.-f.g*.6-f.b*.4)*.26*(det-.6)*2.5*(1.-b*.8);}}
 return clamp(b,0.,1.)*mix(.55,1.35,h);}`;
export function sky(R, small) {
  const quad = new THREE.Mesh(new THREE.PlaneGeometry(2, 2)), qs = new THREE.Scene(), qc = new THREE.Camera(); quad.frustumCulled = false; qs.add(quad);
  const pass = (m, t, l) => { quad.material = m; R.setRenderTarget(t, l); R.render(qs, qc); }, M = o => new THREE.ShaderMaterial({ depthTest: false, depthWrite: false, vertexShader: VS, ...o });
  /* a block of tiling noise */
  const NS = small ? 96 : 128, n3 = new THREE.WebGL3DRenderTarget(NS, NS, NS, { depthBuffer: false }); Object.assign(n3.texture, { wrapS: THREE.RepeatWrapping, wrapT: THREE.RepeatWrapping, wrapR: THREE.RepeatWrapping, minFilter: THREE.LinearFilter, magFilter: THREE.LinearFilter });
  { const m = M({ uniforms: { z: { value: 0 } }, fragmentShader: /* glsl */`varying vec2 v;uniform float z;
    vec3 h33(vec3 p,float t){p=mod(p,t);p=fract(p*vec3(.1031,.1030,.0973));p+=dot(p,p.yxz+33.33);return fract((p.xxy+p.yxx)*p.zyx);}
    float wor(vec3 p,float t){p*=t;vec3 i=floor(p),f=fract(p);float d=9.;for(int x=-1;x<=1;x++)for(int y=-1;y<=1;y++)for(int k=-1;k<=1;k++){vec3 o=vec3(x,y,k);vec3 r=o+h33(i+o,t)-f;d=min(d,dot(r,r));}return 1.-clamp(sqrt(d),0.,1.);}
    float gr(vec3 p,float t){p*=t;vec3 i=floor(p),f=fract(p),u=f*f*f*(f*(f*6.-15.)+10.);float s=0.;vec2 e=vec2(0.,1.);
     #define G(o) dot(h33(i+o,t)*2.-1.,f-o)
     return mix(mix(mix(G(e.xxx),G(e.yxx),u.x),mix(G(e.xyx),G(e.yyx),u.x),u.y),mix(mix(G(e.xxy),G(e.yxy),u.x),mix(G(e.xyy),G(e.yyy),u.x),u.y),u.z);}
    void main(){vec3 p=vec3(v,z);float s=0.,a=.5,t=4.;for(int i=0;i<5;i++){s+=a*gr(p,t);a*=.5;t*=2.;}s=clamp(s*.9+.5,0.,1.);
     float w1=wor(p,4.)*.625+wor(p,8.)*.25+wor(p,16.)*.125,w2=wor(p,8.)*.625+wor(p,16.)*.25+wor(p,32.)*.125,w3=wor(p,16.)*.65+wor(p,32.)*.35;
     float r=clamp((s-(w1-1.)*1.)/(1.+(1.-w1)),0.,1.);r=clamp(w1+(s-.5)*.75*(1.-w1*.4),0.,1.);gl_FragColor=vec4(r,w1,w2,w3);}` }); for (let i = 0; i < NS; i++) { m.uniforms.z.value = (i + .5) / NS; pass(m, n3, i); } }
  /* the sky, worked out once per change of light */
  const U = { sun: { value: new V3(0, -.3, -1).normalize() }, moon: { value: new V3(.4, .5, -.7).normalize() }, sunI: { value: 22 }, moonI: { value: .42 }, alt: { value: 3 }, mie: { value: 1 }, glow: { value: new V3() }, lut: { value: null }, N3: { value: n3.texture }, trip: { value: new V3() }, band: { value: new THREE.Vector2(1.2, 3.3) }, cover: { value: .62 }, mist: { value: 0 }, kd: { value: new V3() }, kc: { value: new V3() }, iP: { value: new THREE.Matrix4() }, iV: { value: new THREE.Matrix4() }, cam: { value: new V3() }, fr: { value: 0 }, flash: { value: 0 }, city: { value: 0 }, aur: { value: 0 }, time: { value: 0 }, stars: { value: 1 }, sharp: { value: 1 } };
  const lut = new THREE.WebGLRenderTarget(256, 192, { type: THREE.HalfFloatType, depthBuffer: false }); lut.texture.wrapS = THREE.RepeatWrapping; U.lut.value = lut.texture;
  const mL = M({ uniforms: U, fragmentShader: /* glsl */`varying vec2 v;uniform vec3 sun,moon,glow;uniform float sunI,moonI,alt,mie;${ATM}
    void main(){float a=(v.x-.5)*6.2831853,y=(v.y-.5)*2.,e=sign(y)*y*y*1.5707963;vec3 d=vec3(cos(a)*cos(e),sin(e),sin(a)*cos(e)),o=vec3(0.,RG+max(alt,.05),0.);float L=hit(o,d,RT),g=grd(o,d);if(g>0.)L=min(L,g);
     vec3 s1=vec3(0.),s2=vec3(0.),T=vec3(1.);float m1=dot(d,sun),m2=dot(d,moon),G=.78;
     #define HG(m) (.119366*(1.-G*G)*(1.+m*m)/((2.+G*G)*pow(1.+G*G-2.*G*m,1.5)))
     float pa=0.;for(int i=0;i<24;i++){float x=(float(i)+.5)/24.,t=x*x*L,dt=2.*x*L/24.;vec3 p=o+d*t;float h=max(length(p)-RG,0.),r=exp(-h/8.),m=exp(-h/1.2)*mie;vec3 ex=bR*r+.0044*m+oz*max(0.,1.-abs(h-25.)/15.),st=exp(-ex*dt);
      vec3 t1=trn(p,sun,mie),t2=trn(p,moon,mie);vec3 w=T*dt;s1+=w*(t1*(bR*r*.0596831*(1.+m1*m1)+.004*m*HG(m1))+bR*r*.018*(t1+smoothstep(-.28,.12,sun.y)*vec3(.10,.13,.2)*.5));s2+=w*(t2*(bR*r*.0596831*(1.+m2*m2)+.004*m*HG(m2))+bR*r*.022*t2);T*=st;}
     vec3 c=s1*sunI+s2*moonI+vec3(.00030,.00042,.0008)*(.5+.5*smoothstep(.0,.25,1.-abs(d.y)));c+=glow*exp(-abs(d.y)*9.)*.5;{float up2=smoothstep(-.10,.10,sun.y);c*=mix(vec3(1.),vec3(1.05,.93,1.06),up2);c+=vec3(.045,.060,.095)*.16*up2*sunI*.05*smoothstep(-.3,.4,d.y);}gl_FragColor=vec4(c,1.);}` });
  // how much light is left after the air, on the way from a lamp in the sky
  const tint = (dir, alt) => { const o = new V3(0, 6371 + alt, 0), b = o.dot(dir), c = o.lengthSq(), h = b * b - c + 6451 ** 2, g = b * b - c + 6371 ** 2; if (g > 0 && -b - Math.sqrt(g) > 0) return new V3(); const L = -b + Math.sqrt(h); let r = 0, m = 0, z = 0; for (let i = 0; i < 40; i++) { const x = (i + .5) / 40, t = x * x * L, H = Math.max(0, o.clone().addScaledVector(dir, t).length() - 6371), w = 2 * x * L / 40; r += Math.exp(-H / 8) * w; m += Math.exp(-H / 1.2) * w; z += Math.max(0, 1 - Math.abs(H - 25) / 15) * w; } return new V3(...[[.0058, .00065], [.0135, .00188], [.0331, .000085]].map(([a, q]) => Math.exp(-(a * r + .0044 * U.mie.value * m + q * z)))); };
  /* clouds */
  const mC = new THREE.ShaderMaterial({ glslVersion: THREE.GLSL3, depthTest: false, depthWrite: false, uniforms: U, vertexShader: `out vec2 v;flat out vec3 up,ho,dn;${LUTS}
    void main(){v=uv;up=(skyAt(vec3(0.,1.,0.))+skyAt(normalize(vec3(1.,1.,0.)))+skyAt(normalize(vec3(-1.,1.,0.)))+skyAt(normalize(vec3(0.,1.,1.)))+skyAt(normalize(vec3(0.,1.,-1.))))/5.;ho=(skyAt(normalize(vec3(1.,.08,0.)))+skyAt(normalize(vec3(-1.,.08,0.)))+skyAt(normalize(vec3(0.,.08,1.)))+skyAt(normalize(vec3(0.,.08,-1.))))/4.;gl_Position=vec4(position.xy,0.,1.);}`,
    fragmentShader: /* glsl */`precision highp sampler3D;in vec2 v;flat in vec3 up,ho;layout(location=0) out vec4 o0;layout(location=1) out vec4 o1;uniform vec3 kd,kc,cam;uniform mat4 iP,iV;uniform float fr,flash,city;${LUTS}${CLOUD}
    uniform float aur,time;float h1(vec2 p){vec3 q=fract(p.xyx*.1031);q+=dot(q,q.yzx+33.33);return fract((q.x+q.y)*q.z);}float n2(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h1(i),h1(i+vec2(1,0)),f.x),mix(h1(i+vec2(0,1)),h1(i+vec2(1,1)),f.x),f.y);}
    vec3 aurora(vec3 d,float j){if(aur<.002||d.y<.015)return vec3(0.);vec3 a=vec3(0.);for(int i=0;i<44;i++){float u=(float(i)+j)/44.,hh=1.+u*u*1.5;vec2 p=d.xz/(d.y+.10)*hh;float w=n2(p*.34+time*.012)*4.2+n2(p*.9-time*.02)*.8;float l=abs(sin(p.x*.42-p.y*.16+w));float z=pow(1.-l,14.);float ray=.35+.9*pow(n2(vec2(p.x*5.+w*3.,time*.22)),1.5);float pt=smoothstep(.30,.75,n2(p*.22+vec2(time*.02,5.)));a+=z*ray*pt*mix(vec3(.12,1.,.46),vec3(.50,.16,.80),smoothstep(.22,.95,u))*exp(-u*3.1);}return a*aur*.017*smoothstep(.015,.14,d.y);}
    float hg(float c,float g){return .0795775*(1.-g*g)/pow(1.+g*g-2.*g*c,1.5);}
    void main(){vec4 q=iP*vec4(v*2.-1.,1.,1.);vec3 d=normalize(mat3(iV)*q.xyz/q.w),o=cam;float R2=6371.;
     float yb=band.x,yt=band.y,dy=abs(d.y)<1e-4?1e-4:d.y,ta=(yb-o.y)/dy,tb=(yt-o.y)/dy,t0=max(min(ta,tb),0.),t1=min(max(ta,tb),46.);
     float j=fract(52.9829189*fract(dot(gl_FragCoord.xy+5.588238*mod(fr,64.),vec2(.06711056,.00583715))));vec3 au=aurora(d,j);
     if(t1<=t0||t0>46.){o0=vec4(au,1.);o1=vec4(60.);return;}
     float c=dot(d,kd),T=1.,D=0.,W=0.;vec3 S=vec3(0.),bg=skyAt(normalize(vec3(d.x,max(d.y,.004),d.z)));
     float ph0=mix(hg(c,.80),hg(c,-.18),.42),ph1=mix(hg(c,.48),hg(c,-.10),.5),ph2=.0795775;float t=t0,st=.03;int miss=0;const float SG=44.;
     t+=j*max(.022,t0*.011);
     for(int i=0;i<STEPS;i++){if(t>t1||T<.012)break;st=max(.022,t*mix(.0115,.034,smoothstep(4.,22.,t)));vec3 p=o+d*t;float det=1.-smoothstep(3.,16.,t),n=dens(p+trip,det);
      if(n<=0.){miss++;t+=st*(miss>3?2.6:1.3);continue;}if(miss>3){t-=st*1.6;miss=0;continue;}miss=0;
      float l=0.,s=.035;vec3 pl=p+trip;for(int k=0;k<5;k++){pl+=kd*s;l+=dens(pl,k<2?.5:0.)*s;s*=1.9;}l*=SG;
      float h=clamp((p.y-yb)/(yt-yb),0.,1.),x=n*SG;
      vec3 li=kc*(exp(-l)*ph0+.55*exp(-l*.32)*ph1+.34*exp(-l*.09)*ph2)*12.*(1.-.6*exp(-x*.5));
      vec3 am=(up*mix(.30,1.,h*h)+ho*mix(.35,.6,h))*(.45+.55*exp(-n*2.2))*.55;am+=vec3(1.,.60,.32)*city*pow(1.-h,2.)*.014+vec3(.75,.88,1.)*flash*exp(-t*2.4)*1.6;
      float tr=exp(-x*st),w=T*(1.-tr);float f=1.-exp(-pow(t/21.,1.5));S+=w*mix((li+am)*.92,bg,f);D+=w*t;W+=w;T*=tr;t+=st;}
     T=T<.013?0.:T;{float f=smoothstep(30.,46.,t0);S=mix(S,bg*(1.-T),f);}
     if(!(dot(S,vec3(1.))<1e4))S=vec3(0.);o0=vec4(max(S,0.)+au*T,T);o1=vec4(W>0.?D/W:60.);}`.replace('STEPS', small ? '84' : '110').replace('t*mix(.0115,.034,', small ? 't*mix(.0165,.060,' : 't*mix(.0115,.034,') });
  /* spread the work over several frames */
  const H = { tA: { value: null }, tD: { value: null }, tH: { value: null }, pPV: { value: new THREE.Matrix4() }, pcam: { value: new V3() }, ptrip: { value: new V3() }, keep: { value: 0 }, iP: U.iP, iV: U.iV, cam: U.cam, trip: U.trip }, mH = M({ uniforms: H, fragmentShader: /* glsl */`varying vec2 v;uniform sampler2D tA,tD,tH;uniform mat4 pPV,iP,iV;uniform vec3 pcam,ptrip,cam,trip;uniform float keep;
    void main(){vec2 e=1./vec2(textureSize(tA,0));vec4 c=texture2D(tA,v),m=c,s=c*c;float D=texture2D(tD,v).x;for(int i=0;i<8;i++){float a=float(i)*.785398;vec2 o=vec2(cos(a),sin(a))*e*(1.+.4*float(i&1));vec4 q=texture2D(tA,v+o);m+=q;s+=q*q;D=min(D,texture2D(tD,v+o).x);}m/=9.;s=sqrt(max(s/9.-m*m,0.));
     vec4 q=iP*vec4(v*2.-1.,1.,1.);vec3 d=normalize(mat3(iV)*q.xyz/q.w),w=cam+d*D+trip-ptrip-pcam;vec4 h=pPV*vec4(w,1.);vec2 u=h.xy/h.w*.5+.5;float k=keep*step(0.,h.w);if(u.x<0.||u.x>1.||u.y<0.||u.y>1.)k=0.;vec4 z=clamp(texture2D(tH,u),m-s*1.5-.002,m+s*1.5+.002);gl_FragColor=mix(mix(c,m,.12),z,k);}` });
  let ct, h0, h1, W = 0, Hh = 0; const size = (w, h) => { if (w === W && h === Hh) return; [ct, h0, h1].forEach(t => t?.dispose()); W = w; Hh = h; ct = new THREE.WebGLRenderTarget(w, h, { type: THREE.HalfFloatType, count: 2, depthBuffer: false }); [h0, h1] = [0, 1].map(() => new THREE.WebGLRenderTarget(w, h, { type: THREE.HalfFloatType, depthBuffer: false })); H.tA.value = ct.textures[0]; H.tD.value = ct.textures[1]; first = 1; };
  let first = 1; const PV = new THREE.Matrix4(), rv = new THREE.Matrix4();
  /* what lies behind everything else */
  const BU = { ...U, tC: { value: null } }, back = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), new THREE.ShaderMaterial({ depthWrite: false, depthTest: false, uniforms: BU, vertexShader: VS, fragmentShader: /* glsl */`varying vec2 v;uniform sampler2D tC;uniform mat4 iP,iV;uniform vec3 moon,sun,kc;uniform float stars,aur,time,sunI,sharp;${LUTS}
    float h1(vec2 p){vec3 q=fract(p.xyx*.1031);q+=dot(q,q.yzx+33.33);return fract((q.x+q.y)*q.z);}float n2(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h1(i),h1(i+vec2(1,0)),f.x),mix(h1(i+vec2(0,1)),h1(i+vec2(1,1)),f.x),f.y);}
    float fb(vec2 p){float a=.5,s=0.;for(int i=0;i<4;i++){s+=a*n2(p);p=p*2.03+3.1;a*=.5;}return s;}
    vec3 star(vec3 d,float K,float th){vec3 a=abs(d);vec2 u=a.y>a.x&&a.y>a.z?d.xz/a.y:a.x>a.z?d.yz/a.x+3.:d.xy/a.z+7.;u*=K;vec2 i=floor(u),f=fract(u)-.5;float r=h1(i);if(r<th)return vec3(0.);vec2 o=vec2(h1(i+3.),h1(i+9.))-.5;float b=pow((r-th)/(1.-th),5.),w=fwidth(u.x)*.75;float q=length(f-o*.6);float tw=.8+.2*sin(time*(2.+r*5.)+r*90.);return mix(vec3(1.,.82,.66),vec3(.72,.84,1.),h1(i+5.))*exp(-q*q/(w*w))*(.05+b*1.6)*tw;}
    void main(){vec4 q=iP*vec4(v*2.-1.,1.,1.);vec3 d=normalize(mat3(iV)*q.xyz/q.w),c=skyAt(d);
     if(d.y>-.02){float ex=smoothstep(-.02,.22,d.y);vec3 s=star(d,150.,.975)+star(d.zxy,70.,.985)*1.8;float mw=exp(-pow(dot(d,normalize(vec3(.72,.25,.62)))*3.2,2.));s+=vec3(.010,.011,.014)*mw*(.25+1.5*pow(fb(d.xz*5.+d.y*4.),2.));c+=s*stars*ex*.55;
      float m=dot(d,moon),r=acos(clamp(m,-1.,1.))/.0125;if(r<1.4){vec3 x=normalize(cross(moon,vec3(0.,1.,0.))),y=cross(x,moon);vec2 u=vec2(dot(d,x),dot(d,y))/.0125;float k=smoothstep(1.04,.97,r),ma=smoothstep(.42,.66,fb(u*1.7+4.));c=mix(c,vec3(1.,.95,.86)*(1.5-.65*ma-.3*fb(u*6.))*(.75+.25*sqrt(max(0.,1.-r*r)))*1.6*max(stars,.12),k);}c+=vec3(.8,.88,1.)*(.05*exp(-r*.35)+.010*exp(-r*.06))*stars;}
     if(false){vec3 a=vec3(0.);float av=0.;for(int i=0;i<26;i++){float hh=1.+float(i)*.085+h1(gl_FragCoord.xy)*.05;vec2 p=d.xz/d.y*hh*1.1;float wv=n2(p*.55+time*.03)*3.,l=abs(sin(p.x*.9+wv+sin(p.y*.7+time*.05)*1.2));float z=pow(1.-l,9.)*(.5+.8*n2(vec2(p.x*7.+p.y*3.,time*.35)));av=mix(av,z,.5);a+=mix(vec3(.10,1.,.42),vec3(.55,.16,.85),smoothstep(4.,24.,float(i)))*av*exp(-float(i)*.085);}c+=a*aur*.028*smoothstep(.02,.20,d.y)*smoothstep(1.,.55,d.y);}
     {float s=dot(d,sun),r=acos(clamp(s,-1.,1.))/.0072;vec3 k=skyAt(normalize(vec3(d.x,max(d.y,.0),d.z)));c+=k*smoothstep(1.1,.9,r)*26.*step(-.012,d.y);}
     vec4 k=texture2D(tC,v);gl_FragColor=vec4(max(c*k.a+k.rgb,0.),1.);}` })); back.frustumCulled = false; back.renderOrder = -1000;
  let key = ''; const state = { U, back, lut: lut.texture, tint, light: new THREE.Color(), dir: new V3(), clouds: () => h0?.texture ?? null,
    // cam: a three.js camera placed in kilometres
    draw(cam, w, h, blend = .9) { const tm = R.toneMapping; R.toneMapping = THREE.NoToneMapping; const s = U.sun.value, m = U.moon.value; U.alt.value = Math.max(.05, cam.position.y);
      const k = [s.y.toFixed(4), s.x.toFixed(3), m.y.toFixed(3), U.alt.value.toFixed(1), U.mie.value.toFixed(2), U.glow.value.x.toFixed(4), U.moonI.value.toFixed(3)].join(); if (k !== key) { key = k; pass(mL, lut); }
      const a = tint(s, 2.6).multiplyScalar(U.sunI.value * .16), b = tint(m, 2.6).multiplyScalar(U.moonI.value * .30).multiply(new V3(.70, .90, 1.28)), use = a.x * 1.2 > b.x; U.kd.value.copy(use ? s : m); const lo = Math.max(0, 1 - Math.min(a.x * 1.2, b.x) / Math.max(a.x * 1.2, b.x, 1e-6)); U.kc.value.copy(use ? a : b).multiplyScalar(.35 + .65 * lo); state.light.setRGB(...U.kc.value); state.dir.copy(U.kd.value);
      size(w, h); U.iP.value.copy(cam.projectionMatrixInverse); U.iV.value.copy(cam.matrixWorld); U.cam.value.copy(cam.position); U.fr.value++; pass(mC, ct); H.tH.value = h0.texture; H.keep.value = first ? 0 : blend; first = 0; pass(mH, h1); [h0, h1] = [h1, h0]; rv.copy(cam.matrixWorld).setPosition(0, 0, 0).invert(); H.pPV.value.multiplyMatrices(cam.projectionMatrix, rv); H.pcam.value.copy(cam.position); H.ptrip.value.copy(U.trip.value); BU.tC.value = h0.texture; R.setRenderTarget(null); R.toneMapping = tm; } };
  return state;
}
