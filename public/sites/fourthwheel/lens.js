// What a camera adds: contact shade, a shallow depth of field, light that blooms, film-like highlights, a little grain.
import * as THREE from 'three';
const VS = 'varying vec2 v;void main(){v=uv;gl_Position=vec4(position.xy,0.,1.);}', V2 = THREE.Vector2;
export function lens(R) {
  let W = 0, H = 0, rt, ao, mid, dof, dof2, vo, vo2; const quad = new THREE.Mesh(new THREE.PlaneGeometry(2, 2)), sc = new THREE.Scene(), cam = new THREE.Camera(); quad.frustumCulled = false; sc.add(quad);
  const M = (uniforms, fragmentShader) => new THREE.ShaderMaterial({ depthTest: false, depthWrite: false, uniforms, vertexShader: VS, fragmentShader }), P = { value: new THREE.Matrix4() }, Q = { value: new THREE.Matrix4() }, tD = { value: null }, px = { value: new V2() };
  const rad = { value: .5 }, mA = M({ tD, P, Q, RR: rad }, /* glsl */`varying vec2 v;uniform highp sampler2D tD;uniform mat4 P,Q;uniform float RR;
    vec3 at(vec2 q){vec4 p=Q*vec4(vec3(q,texture2D(tD,q).x)*2.-1.,1.);return p.xyz/p.w;}
    void main(){vec2 sz=vec2(textureSize(tD,0)),u=(floor(v*sz+.25)+.5)/sz,e=1./sz;vec3 p=at(u);float z=-p.z;if(z>90.){gl_FragColor=vec4(1.);return;}
     vec3 a=at(u+vec2(e.x,0.))-p,b=p-at(u-vec2(e.x,0.)),c=at(u+vec2(0.,e.y))-p,d=p-at(u-vec2(0.,e.y)),n=normalize(cross(abs(a.z)<abs(b.z)?a:b,abs(c.z)<abs(d.z)?c:d));
     float ph=fract(52.9829189*fract(dot(gl_FragCoord.xy,vec2(.06711056,.00583715))))*6.2831,s=0.;vec2 k=min(vec2(P[0][0],P[1][1])*.5*RR/z,vec2(.2));
     for(int i=0;i<16;i++){float t=(float(i)+.6)/16.;vec2 o=vec2(cos(ph+float(i)*2.39996),sin(ph+float(i)*2.39996))*t*t*k;vec3 w=at(clamp(u+o,.001,.999))-p;float l=dot(w,w);s+=max(dot(w,n)-.002-z*.0006,0.)/(sqrt(l)+.008)*max(0.,1.-l/(RR*RR));}
     gl_FragColor=vec4(vec3(clamp(1.-s*2.1/16.,0.,1.)),1.);}`);
  const mD = M({ tC: { value: null }, tD, Q, px, focus: { value: 8 }, ap: { value: 0 } }, /* glsl */`varying vec2 v;uniform sampler2D tC;uniform highp sampler2D tD;uniform mat4 Q;uniform vec2 px;uniform float focus,ap;
    float zz(vec2 q){vec4 p=Q*vec4(vec3(q,texture2D(tD,q).x)*2.-1.,1.);return -p.z/p.w;}
    float coc(vec2 q){float z=zz(q);return clamp((z-focus)/z*ap,-34.,34.);}
    vec3 col(vec2 q){return min(texture2D(tC,q).rgb,vec3(5.));}
    void main(){float c0=coc(v);
     float ph=fract(52.9829189*fract(dot(gl_FragCoord.xy,vec2(.06711056,.00583715))))*6.2831,R=max(abs(c0),ap*.1);vec3 s=col(v);float w=1.;
     for(int i=0;i<28;i++){float t=sqrt((float(i)+.5)/28.)*R,g=ph+float(i)*2.39996;vec2 q=v+vec2(cos(g),sin(g))*t*px;float c=coc(q),k=smoothstep(t-1.5,t+.5,c>c0?min(abs(c),abs(c0)+.5):abs(c));s+=col(q)*k;w+=k;}
     gl_FragColor=vec4(s/w,abs(c0)<.8?R*step(1.2,R):R);}`);
  // sunlight caught in the air: step along each view ray and ask the shadow map whether that point is lit
  const mV = M({ tD, Q, tS: { value: null }, sM: { value: new THREE.Matrix4() }, iV: { value: new THREE.Matrix4() }, ld: { value: new THREE.Vector3() }, lc: { value: new THREE.Color() }, hz: { value: new THREE.Color() }, t: { value: 0 } }, /* glsl */`#include <packing>
    varying vec2 v;uniform highp sampler2D tD;uniform sampler2D tS;uniform mat4 Q,sM,iV;uniform vec3 ld,lc,hz;uniform float t;
    void main(){vec4 p=Q*vec4(vec3(v,texture2D(tD,v).x)*2.-1.,1.);vec3 a=iV[3].xyz,b=(iV*vec4(p.xyz/p.w,1.)).xyz,d=b-a;float L=min(length(d),74.);d=normalize(d);float j=fract(52.9829189*fract(dot(gl_FragCoord.xy,vec2(.06711056,.00583715)))),s=0.;const int N=24;
     for(int i=0;i<N;i++){float x=(float(i)+j)/float(N);x=x*x*.5+x*.5;float l=x*L;vec3 q=a+d*l,w=(sM*vec4(q,1.)).xyz;float o=0.;if(w.x>0.&&w.x<1.&&w.y>0.&&w.y<1.)o=step(w.z-.0012,unpackRGBAToDepth(texture2D(tS,w.xy)));float dn=.72+.28*sin(q.x*.31+t*.11+sin(q.z*.23))*sin(q.y*.37-t*.07+q.z*.17);s+=o*dn*exp(-l*.014)*(x+.5);}
     float c=dot(d,ld),g=.5,ph=.30+.30*(1.-g*g)/pow(1.+g*g-2.*g*c,1.5);gl_FragColor=vec4(lc*s/float(N)*L*ph+hz*(1.-exp(-L*.022))*7.,1.);}`);
  const mW = M({ tC: { value: null }, px }, /* glsl */`varying vec2 v;uniform sampler2D tC;uniform vec2 px;void main(){vec3 s=vec3(0.);for(int x=-2;x<=2;x++)for(int y=-2;y<=2;y++)s+=texture2D(tC,v+vec2(x,y)*2.*px).rgb;gl_FragColor=vec4(s/25.,1.);}`);
  const mF = M({ tC: { value: null }, px }, /* glsl */`varying vec2 v;uniform sampler2D tC;uniform vec2 px;
    void main(){vec4 c=texture2D(tC,v);float r=c.a*.22;if(r<.35){gl_FragColor=c;return;}vec3 s=c.rgb;float w=1.;for(int i=0;i<10;i++){float g=float(i)*2.39996,t=sqrt((float(i)+.6)/10.)*r;vec4 q=texture2D(tC,v+vec2(cos(g),sin(g))*t*px);float k=smoothstep(.0,.6,q.a/c.a);s+=q.rgb*k;w+=k;}gl_FragColor=vec4(s/w,c.a);}`);
  // sharp where the lens is in focus, half-size blur elsewhere, contact shade over both
  const mM = M({ tC: { value: null }, tB: { value: null }, tA: { value: null }, tV: { value: null }, von: { value: 0 }, px }, /* glsl */`varying vec2 v;uniform sampler2D tC,tB,tA,tV;uniform vec2 px;uniform float von;
    void main(){float a=(texture2D(tA,v+px*vec2(-1.5,-1.5)).x+texture2D(tA,v+px*vec2(1.5,-1.5)).x+texture2D(tA,v+px*vec2(-1.5,1.5)).x+texture2D(tA,v+px*vec2(1.5,1.5)).x+texture2D(tA,v+px*vec2(3.5,0.)).x+texture2D(tA,v+px*vec2(-3.5,0.)).x)/6.;vec4 b=texture2D(tB,v);vec3 s=mix(min(texture2D(tC,v).rgb,vec3(5.)),b.rgb,smoothstep(.9,2.8,b.a));gl_FragColor=vec4(s*mix(vec3(1.),pow(vec3(max(a,.02)),vec3(1.,1.12,1.16)),.9)+texture2D(tV,v).rgb*von,1.);}`);
  const mC = M({ tC: { value: null }, px, seed: { value: 0 }, dim: { value: 1 }, bloom: { value: .065 }, pun: { value: 0 } }, /* glsl */`varying vec2 v;uniform sampler2D tC;uniform vec2 px;uniform float seed,dim,bloom,pun;
    float h(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
    void main(){vec3 c=texture2D(tC,v).rgb,b=vec3(0.);for(int l=2;l<7;l++){float s=exp2(float(l))*.75;for(int i=0;i<4;i++)b+=textureLod(tC,v+vec2(i<2?-1.:1.,(i==0||i==2)?-1.:1.)*s*px,float(l)).rgb;}c=mix(c,b/20.,bloom);
     vec2 q=v-.5;c*=(1.-dot(q,q)*.5)*dim;gl_FragColor=vec4(c,1.);
     #include <tonemapping_fragment>
     vec3 g=clamp(gl_FragColor.rgb,0.,1.);g=pow(g,vec3(1.15));g=mix(vec3(dot(g,vec3(.2126,.7152,.0722))),g,1.18);gl_FragColor.rgb=max(g,0.);
     #include <colorspace_fragment>
     {vec3 g=gl_FragColor.rgb;vec3 z=pow(g,vec3(1.10));z=mix(z,smoothstep(0.,1.,z),.45);float l=dot(z,vec3(.2126,.7152,.0722));gl_FragColor.rgb=mix(g,mix(vec3(l),z,.98)*1.06,pun);}
     gl_FragColor.rgb+=(h(gl_FragCoord.xy+seed)-.5)*.02;}`);
  const size = () => { const s = R.getDrawingBufferSize(new V2()); if (s.x === W && s.y === H) return; W = s.x; H = s.y; rt?.depthTexture.dispose(); [rt, ao, mid, dof, dof2, vo, vo2].forEach(t => t?.dispose()); const d = tD.value = new THREE.DepthTexture(W, H, THREE.UnsignedIntType);
    rt = new THREE.WebGLRenderTarget(W, H, { type: THREE.HalfFloatType, samples: 4, depthTexture: d }); ao = new THREE.WebGLRenderTarget(Math.ceil(W / 2), Math.ceil(H / 2), { depthBuffer: false }); [dof, dof2] = [0, 1].map(() => new THREE.WebGLRenderTarget(Math.ceil(W / 2), Math.ceil(H / 2), { type: THREE.HalfFloatType, depthBuffer: false })); [vo, vo2] = [0, 1].map(() => new THREE.WebGLRenderTarget(Math.ceil(W / 2), Math.ceil(H / 2), { type: THREE.HalfFloatType, depthBuffer: false })); mW.uniforms.tC.value = vo.texture; mM.uniforms.tV.value = vo2.texture; mM.uniforms.tC.value = rt.texture; mM.uniforms.tB.value = dof2.texture; mM.uniforms.tA.value = ao.texture; mF.uniforms.tC.value = dof.texture; mid = new THREE.WebGLRenderTarget(W, H, { type: THREE.HalfFloatType, depthBuffer: false, generateMipmaps: true, minFilter: THREE.LinearMipmapLinearFilter }); mD.uniforms.tC.value = rt.texture; mC.uniforms.tC.value = mid.texture; px.value.set(1 / W, 1 / H); };
  const pass = (m, t) => { quad.material = m; R.setRenderTarget(t); R.render(sc, cam); };
  // focus in world units, blur as pixels at 1000 px tall
  return (S, c, focus, blur, dim = 1, air = null, radius = .5, time = 0) => { rad.value = radius; size(); mC.uniforms.dim.value = dim; mC.uniforms.bloom.value = air ? .10 : .065; mC.uniforms.pun.value = air ? 1 : 0; P.value.copy(c.projectionMatrix); Q.value.copy(c.projectionMatrixInverse); mD.uniforms.focus.value = focus; mD.uniforms.ap.value = blur * H / 1000; mC.uniforms.seed.value = (mC.uniforms.seed.value + 1.37) % 91; const tm = R.toneMapping; R.toneMapping = THREE.NoToneMapping; R.setRenderTarget(rt); R.render(S, c); pass(mA, ao); mM.uniforms.von.value = air ? 1 : 0; if (air) { const u = mV.uniforms; u.tS.value = air.sun.shadow.map.texture; u.sM.value.copy(air.sun.shadow.matrix); u.iV.value.copy(c.matrixWorld); u.ld.value.copy(air.sd); u.lc.value.copy(air.col).multiplyScalar(air.k ?? 1); u.hz.value.copy(air.haze); u.t.value = time; pass(mV, vo); pass(mW, vo2); } pass(mD, dof); pass(mF, dof2); pass(mM, mid); R.toneMapping = tm; pass(mC, null); };
}
