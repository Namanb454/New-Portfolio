// What a camera adds: shallow focus, contact shade in every corner, light that blooms, film-like highlights, a little grain.
import * as THREE from 'three';
const VS = 'varying vec2 v;void main(){v=uv;gl_Position=vec4(position.xy,0.,1.);}';
export function lens(R, taps = 36, small = false) {
  let W = 0, H = 0, rt, ao; const quad = new THREE.Mesh(new THREE.PlaneGeometry(2, 2)), sc = new THREE.Scene(), cam = new THREE.Camera(); quad.frustumCulled = false; sc.add(quad);
  const uA = { tD: { value: null }, r: { value: new THREE.Vector4() }, P: { value: new THREE.Matrix4() }, Q: { value: new THREE.Matrix4() } };
  const mA = new THREE.ShaderMaterial({ depthTest: false, depthWrite: false, uniforms: uA, vertexShader: VS.replace('varying vec2 v;', 'varying vec2 vUv;').replace('v=uv', 'vUv=uv'), fragmentShader: /* glsl */`
    varying vec2 vUv;uniform highp sampler2D tD;uniform vec4 r;uniform mat4 P,Q;
    vec3 at(vec2 q){vec4 p=Q*vec4(vec3(q,texture2D(tD,r.xy+q*r.zw).x)*2.-1.,1.);return p.xyz/p.w;}
    void main(){vec2 sz=r.zw*vec2(textureSize(tD,0)),v=(floor(vUv*sz+.25)+.5)/sz;vec3 p=at(v);float z=-p.z;if(z>140.){gl_FragColor=vec4(1.);return;}
     vec2 e=1./(r.zw*vec2(textureSize(tD,0)));vec3 a=at(v+vec2(e.x,0.))-p,b=p-at(v-vec2(e.x,0.)),c=at(v+vec2(0.,e.y))-p,d=p-at(v-vec2(0.,e.y));
     vec3 n=normalize(cross(abs(a.z)<abs(b.z)?a:b,abs(c.z)<abs(d.z)?c:d));
     float ph=fract(52.9829189*fract(dot(gl_FragCoord.xy,vec2(.06711056,.00583715))))*6.2831,s=0.;const float RR=1.1;vec2 k=vec2(P[0][0],P[1][1])*.5*RR/z;k=min(k,vec2(.22));
     for(int i=0;i<14;i++){float t=(float(i)+.6)/14.;vec2 o=vec2(cos(ph+float(i)*2.39996),sin(ph+float(i)*2.39996))*t*t*k;vec3 w=at(clamp(v+o,.001,.999))-p;float l=dot(w,w);s+=max(dot(w,n)-.012-z*.0009,0.)/(sqrt(l)+.02)*max(0.,1.-l/(RR*RR));}
     float o=clamp(1.-s*1.9/14.,0.,1.);gl_FragColor=vec4(vec3(o>=0.?mix(o,1.,smoothstep(70.,140.,z)):1.),1.);}` });
  const uC = { tC: { value: null }, tA: { value: null }, r: uA.r, px: { value: new THREE.Vector2() }, seed: { value: 0 }, tD: uA.tD, P: uA.P, foc: { value: new THREE.Vector2(30, 0) }, shade: { value: new THREE.Vector4() } };
  const mC = new THREE.ShaderMaterial({ depthTest: false, depthWrite: false, uniforms: uC, vertexShader: VS, defines: { TAPS: taps, WHI: small ? '.74' : '.36', WLO: small ? '.52' : '.16' }, fragmentShader: /* glsl */`
    varying vec2 v;uniform sampler2D tC,tA;uniform vec4 r;uniform vec2 px;uniform float seed;uniform highp sampler2D tD;uniform mat4 P;uniform vec2 foc;uniform vec4 shade;
    float dist(vec2 q){return P[3][2]/(texture2D(tD,q).x*2.-1.+P[2][2]);}float coc(float d){return min(foc.y*abs(d-foc.x)/d,.016);}
    float h(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
    void main(){vec2 u=r.xy+v*r.zw,lo=r.xy+px,hi=r.xy+r.zw-px;float a=0.;for(int i=0;i<4;i++)for(int j=0;j<4;j++)a+=texture2D(tA,clamp(u+(vec2(i,j)-1.5)*px*2.,lo,hi)).x;a/=16.;
     vec3 c=texture2D(tC,u).rgb;
     if(foc.y>0.){float d0=abs(dist(u)),c0=coc(d0),asp=px.x/px.y,ja=h(gl_FragCoord.xy+seed)*6.2832,wt=1.;vec3 s=min(c,vec3(9.));for(int i=0;i<TAPS;i++){float rr=sqrt((float(i)+.6)/float(TAPS))*.016,a=ja+float(i)*2.39996;vec2 q=clamp(u+vec2(cos(a)*asp,sin(a))*rr,lo,hi);float d=abs(dist(q)),k=coc(d);k=d>d0?min(k,c0*1.2):k;float w=smoothstep(rr-.0016,rr+.0006,k);s+=min(textureLod(tC,q,clamp(log2(k/px.y*.28),0.,3.)).rgb,vec3(9.))*w;wt+=w;}c=s/wt;}
     c*=mix(vec3(1.),pow(vec3(max(a,.02)),vec3(1.25,1.3,1.36)),.92);
     vec3 b=vec3(0.);for(int l=3;l<7;l++){float s=exp2(float(l))*.75;for(int i=0;i<4;i++){vec2 o=vec2(i<2?-1.:1.,(i==0||i==2)?-1.:1.)*s*px;b+=textureLod(tC,clamp(u+o,lo,hi),float(l)).rgb;}}b/=16.;c=mix(c,b,.075);
     vec2 q=v-.5;c*=1.-dot(q,q)*.26;c*=(1.-shade.x*smoothstep(.52,.26,v.x))*(1.-shade.y*smoothstep(.46,.68,v.x))*(1.-shade.z*smoothstep(.62,.9,v.y))*(1.-shade.w*smoothstep(WHI,WLO,v.y));gl_FragColor=vec4(c,1.);
     #include <tonemapping_fragment>
     vec3 g=clamp(gl_FragColor.rgb,0.,1.);g=pow(g,vec3(1.05));float y=dot(g,vec3(.2126,.7152,.0722));g=mix(vec3(y),g,1.06);gl_FragColor.rgb=max(g,0.);
     #include <colorspace_fragment>
     gl_FragColor.rgb+=(h(gl_FragCoord.xy+seed)-.5)*.014;}` });
  const size = () => { const s = R.getDrawingBufferSize(new THREE.Vector2()); if (s.x === W && s.y === H) return; W = s.x; H = s.y; rt?.depthTexture.dispose(); rt?.dispose(); ao?.dispose();
    const d = new THREE.DepthTexture(W, H, THREE.UnsignedIntType); rt = new THREE.WebGLRenderTarget(W, H, { type: THREE.HalfFloatType, samples: 4, depthTexture: d, generateMipmaps: true, minFilter: THREE.LinearMipmapLinearFilter }); rt.scissorTest = true;
    ao = new THREE.WebGLRenderTarget(Math.ceil(W / 2), Math.ceil(H / 2), { depthBuffer: false }); ao.scissorTest = true; uA.tD.value = d; uC.tC.value = rt.texture; uC.tA.value = ao.texture; uC.px.value.set(1 / W, 1 / H); };
  // x, y, w, h in CSS pixels, from the bottom left
  return (S, c, x, y, w, h, focus, aperture, shade) => { size(); const k = R.getPixelRatio(), b = [x * k, y * k, w * k, h * k].map(Math.round); rt.viewport.set(...b); rt.scissor.set(...b); ao.viewport.set(...b.map(n => n / 2)); ao.scissor.set(...b.map(n => n / 2)); uA.r.value.set(b[0] / W, b[1] / H, b[2] / W, b[3] / H); uA.P.value.copy(c.projectionMatrix); uA.Q.value.copy(c.projectionMatrixInverse); uC.foc.value.set(focus, aperture); uC.shade.value.copy(shade); uC.seed.value = (uC.seed.value + 1.37) % 91;
    R.setRenderTarget(rt); R.render(S, c); quad.material = mA; R.setRenderTarget(ao); R.render(sc, cam); quad.material = mC; R.setRenderTarget(null); R.setViewport(x, y, w, h); R.setScissor(x, y, w, h); R.render(sc, cam); };
}
