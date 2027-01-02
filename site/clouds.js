/* Soft clouds: one ray through the air for each pixel of a half size picture, laid over the scene before the lens sees it.
   Where clouds stand comes from the same objects as before. They are drawn from above into a small map (ground, top, base, how far inside),
   so the cost is the same for three clouds and for three hundred. Noise does the rest: a slow body, and finer noise that eats its edges.
   The solid clouds in growers.js stay for slow phones and for scenes without the world setting `vol`. */
import * as THREE from 'three';
const u=v=>({value:v}),N=64,MAP=256,SIDE=512,BN=32,MAXP=900;
export const BODY=66,FINE=17;/* metres after which the body and the fine noise repeat */
/* blue noise: each next number goes where the ones before it are furthest away, so that neighbours always differ */
export function blue(n=BN){const E=new Float32Array(n*n),o=new Uint8Array(n*n),r=7,K=[];for(let y=-r;y<=r;y++)for(let x=-r;x<=r;x++)K.push([x,y,Math.exp(-(x*x+y*y)/4.5)]);let s=7;for(let i=0;i<n*n;i++)E[i]=(s=s*16807%2147483647)/2147483647*.01;
 for(let k=0;k<n*n;k++){let b=0;for(let i=1;i<n*n;i++)if(E[i]<E[b])b=i;o[b]=Math.floor(k/(n*n)*256);for(const[x,y,e]of K)E[((b/n|0)+y+n)%n*n+(b%n+x+n)%n]+=e;E[b]=1e9}return o}
/* the density of the air at a point. inside: metres inside the smooth outline of a cloud or of the vapor on the ground */
const AIR=`uniform sampler2D tM;uniform sampler3D tN;uniform vec3 uCen,uBo,uFo;uniform float uK,uTime;
float fall=1.,own=1.;/* own: 1 in a cloud, less in the vapor on the ground, which has no light of its own */
vec4 map(vec3 p){return texture2D(tM,(p.xz-uCen.xy)/${SIDE}.+.5);}
/* x: how deep inside, 0..1. y: metres of empty air around. z: height in the cloud, 0..1 */
vec3 form(vec3 p,vec4 m){float h=max(m.y-m.z,.1),a=min(m.w,m.y-p.y),b=p.y-m.z,f=m.x-p.y,far=smoothstep(${SIDE/2}.,${SIDE/2-34}.,length(p.xz-uCen.xy));
 float c=clamp(a/clamp(h*.5,3.,15.),0.,1.)*smoothstep(0.,1.1,b),g=clamp(f/7.,0.,.85);
 own=c>g?1.:.12;return vec3(max(c,g)*far*uK,min(max(-a,-b),-f*fall),c>g?clamp(b/h,0.,1.):clamp(1.05-f*.11,.25,1.));}
float cut(float v,float lo){return clamp((v-lo)/max(1.-lo,.001),0.,1.);}
/* only the body: enough for the light */
float body(vec3 p,float d){return cut(texture(tN,(p-uBo)/${BODY}.).r,1.-d);}
float dens(vec3 p,vec3 f,float near){float s=body(p,f.x);if(s<=0.)return 0.;vec3 n=texture(tN,(p-uFo)/${FINE}.).gba;float w=dot(n,vec3(.55,.3,.15));
 /* wisps where it is low, billows where it is high */
 w=mix(w,1.-w,smoothstep(.12,.45,f.z));s=min(1.,cut(s,w*mix(.55,.85,near)*(1.-s))*2.8);return s*mix(1.15,.85,f.z);}
`;
/* a box of noise, made once and shared by the clouds and the smoke, a few layers a picture */
let BOX=null;
function noiseBox(run,pass){if(BOX)return BOX;
 const noiseT=new THREE.WebGL3DRenderTarget(N,N,N,{depthBuffer:false});Object.assign(noiseT.texture,{minFilter:THREE.LinearFilter,magFilter:THREE.LinearFilter,wrapS:THREE.RepeatWrapping,wrapT:THREE.RepeatWrapping,wrapR:THREE.RepeatWrapping,generateMipmaps:false});
 /* r: Perlin noise opened up by Worley noise. gba: Worley noise, finer and finer */
 const noiseM=pass(`uniform float uZ;vec3 h3(ivec3 i,int n){uvec3 q=uvec3((i%n+n)%n)*uvec3(1597334673u,3812015801u,2798796415u);uint k=(q.x^q.y^q.z)+uint(n)*747796405u;k=(k^(k>>15))*2246822519u;uvec3 r=uvec3(k,k*3266489917u,(k^(k>>13))*668265263u);r^=r>>16;return vec3(r)/4294967296.;}
float worley(vec3 p,int n){p*=float(n);ivec3 i=ivec3(floor(p));vec3 f=fract(p);float d=1.;for(int z=-1;z<=1;z++)for(int y=-1;y<=1;y++)for(int x=-1;x<=1;x++){vec3 o=vec3(x,y,z),r=o+h3(i+ivec3(x,y,z),n)-f;d=min(d,dot(r,r));}return 1.-sqrt(d);}
float gr(ivec3 i,int n,vec3 f){return dot(normalize(h3(i,n)-.5+1e-4),f);}
float perlin(vec3 p,int n){p*=float(n);ivec3 i=ivec3(floor(p));vec3 f=fract(p),w=f*f*f*(f*(f*6.-15.)+10.);
#define g(a,b,c) gr(i+ivec3(a,b,c),n,f-vec3(a,b,c))
return mix(mix(mix(g(0,0,0),g(1,0,0),w.x),mix(g(0,1,0),g(1,1,0),w.x),w.y),mix(mix(g(0,0,1),g(1,0,1),w.x),mix(g(0,1,1),g(1,1,1),w.x),w.y),w.z);}
void main(){vec3 p=vec3(vU,uZ);float a=0.,k=.5;int n=4;for(int i=0;i<4;i++){a+=k*perlin(p,n);k*=.5;n*=2;}float pf=clamp(.5+a*.9,0.,1.);
float w4=worley(p,5),w8=worley(p,10),w16=worley(p,20),w=w4*.625+w8*.25+w16*.125;float b=clamp((pf*.55+.45-(1.-w))/max(w,.01),0.,1.);b=clamp(mix(b,w,.5)*1.35-.08,0.,1.);
gl_FragColor=vec4(b,worley(p,6),worley(p,12),worley(p,24));}`,{uZ:u(0)});
 let baked=0,ready=false;const bake=()=>{for(let i=0;i<8&&baked<N;i++,baked++){noiseM.uniforms.uZ.value=(baked+.5)/N;run(noiseM,noiseT,baked)}ready=baked>=N};
 return BOX={target:noiseT,bake,get ready(){return ready}}}
function softPasses(pass,U){
 /* two soft passes: the grain of the few steps melts, the edges of islands and columns stay. Neighbours count only when they lie at the same depth */
 const ND=`uniform vec4 uP;uniform sampler2D tD,tC;float lz(vec2 v){float d=texture2D(tD,v).r*2.-1.;return min(300.,2.*uP.x*uP.y/(uP.y+uP.x-d*(uP.y-uP.x)));}`;
 const mend=pass(ND+`uniform vec2 uS;void main(){float z=lz(vU),w=0.;vec4 s=vec4(0.);for(int y=-1;y<=1;y++)for(int x=-1;x<=1;x++){vec2 q=vU+vec2(x,y)*uS;float k=(2.-abs(float(x)))*(2.-abs(float(y)))/(1.+60.*abs(lz(q)-z)/z);s+=texture2D(tC,q)*k;w+=k;}gl_FragColor=s/w;}`,{tC:u(null),tD:U.tD,uP:U.uP,uS:u(new THREE.Vector2)});
 const lay=pass(ND+`uniform sampler2D tA;uniform vec2 uS;void main(){float z=lz(vU);vec2 g=vU/uS-.5,i=floor(g),f=g-i;vec4 s=vec4(0.);float w=0.;for(int y=0;y<2;y++)for(int x=0;x<2;x++){vec2 o=vec2(x,y),q=(i+o+.5)*uS,b=mix(1.-f,f,o);float k=(b.x*b.y+1e-3)/(1.+60.*abs(lz(q)-z)/z);s+=texture2D(tC,q)*k;w+=k;}s/=w;gl_FragColor=vec4(texture2D(tA,vU).rgb*s.a+s.rgb,s.a);}`,{tC:u(null),tA:u(null),tD:U.tD,uP:U.uP,uS:mend.uniforms.uS});
 return{mend,lay}}
export function makeClouds(renderer,{run,pass,low,camera,G,skyU,fog}){
 const air=noiseBox(run,pass),noiseT=air.target,bake=air.bake;
 /* ---- the map ---- */
 const rt=(w,h,type=THREE.HalfFloatType)=>new THREE.WebGLRenderTarget(w,h,{type,depthBuffer:false}),spotT=rt(MAP,MAP),mapT=rt(MAP,MAP);
 const sg=new THREE.InstancedBufferGeometry();sg.setAttribute('position',new THREE.BufferAttribute(new Float32Array([-1,-1,0,1,-1,0,1,1,0,-1,1,0]),3));sg.setIndex([0,1,2,0,2,3]);const PA=new THREE.InstancedBufferAttribute(new Float32Array(MAXP*3),3),PB=new THREE.InstancedBufferAttribute(new Float32Array(MAXP*2),2);sg.setAttribute('a',PA);sg.setAttribute('b',PB);
 const REACH=48,cen=u(new THREE.Vector3(1e9,0,0)),spotM=new THREE.ShaderMaterial({uniforms:{uCen:cen},depthTest:false,depthWrite:false,transparent:true,blending:THREE.CustomBlending,blendEquation:THREE.MaxEquation,blendSrc:THREE.OneFactor,blendDst:THREE.OneFactor,
  vertexShader:`attribute vec3 a;attribute vec2 b;uniform vec3 uCen;varying vec2 q;varying vec3 vA;varying vec2 vB;void main(){q=position.xy*(a.z+${REACH}.);vA=a;vB=b;gl_Position=vec4((a.xy+q-uCen.xy)/${SIDE/2}.,0.,1.);}`,
  fragmentShader:`varying vec2 q;varying vec3 vA;varying vec2 vB;void main(){float d=length(q),R=vA.z,o=max(0.,d-R),k=clamp(d/R,0.,1.);gl_FragColor=vec4(0.,vB.x+(vB.y-vB.x)*sqrt(1.-k*k*.999)-o,-vB.x-o*.5,R-d);}`});
 const ss=new THREE.Scene(),sm=new THREE.Mesh(sg,spotM),sc=new THREE.OrthographicCamera(-1,1,1,-1,0,1);sm.frustumCulled=false;ss.add(sm);
 /* the height of the cloud sea: landform 6 of world.js, in the same numbers */
 const mapM=pass(`uniform sampler2D tS;uniform vec3 uCen;uniform float uAmp,uSea;float ih(ivec2 p){uint h=uint(p.x)*374761393u+uint(p.y)*668265263u;h=(h^(h>>13))*1274126177u;return float(h^(h>>16))/4294967296.;}
float no(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);ivec2 k=ivec2(i);return mix(mix(ih(k),ih(k+ivec2(1,0)),f.x),mix(ih(k+ivec2(0,1)),ih(k+1),f.x),f.y);}
float bk(vec2 p,float f,float o){return 1.-abs(no(p*f+vec2(o,o*.7))*2.-1.);}float ro(vec2 p,float f,float o){float q=1.-bk(p,f,o);return sqrt(1.-(1.-q)*(1.-q)*.96);}
void main(){vec2 p=(vU-.5)*${SIDE}.+uCen.xy;float d=abs(p.x-(38.*sin(p.y*.0063)+14.*sin(p.y*.017+1.))),n=no(p*.011)*.62+no(p*.027+vec2(9.,0.))*.27+no(p*.07+vec2(0.,5.))*.11;
float g=smoothstep(3.,46.,d)*(n*17.+ro(p,.03,3.)*6.)+ro(p,.062,8.)*2.6*smoothstep(0.,14.,d)+ro(p,.15,1.)*.8;vec4 s=texture2D(tS,vU);/* the vapor: thin where the path runs, in high slow billows to the sides */
g=g*uAmp+mix(3.,10.5,smoothstep(7.,42.,d))+(no(p*.045+20.)-.5)*mix(1.,8.,smoothstep(7.,42.,d))+uSea*smoothstep(1.5,5.5,d);/* deeper around the feet of what stands in it */gl_FragColor=vec4(g,s.y,-s.z,s.w);}`,{tS:u(spotT.texture),uCen:cen,uAmp:G.uAmp,uSea:u(0)});
 let top=0,key='',count=0;const old=new THREE.Color();
 function chart(els){const cx=Math.round(camera.position.x/12)*12,cz=Math.round((camera.position.z-130)/12)*12;let k=cx+','+cz+','+G.uAmp.value.toFixed(3)+','+mapM.uniforms.uSea.value.toFixed(2);for(const e of els)k+='|'+(e.sid2||=Math.random())+':'+(e.nth||0)+':'+e.U.uGrow.value.toFixed(2);if(k===key)return;key=k;cen.value.set(cx,cz,0);let n=0;top=G.uAmp.value*28+15+mapM.uniforms.uSea.value;
  for(const e of els){const q=e.spots||[],g0=e.U.uGrow.value,r=e.r||.9,T=e.shape.tower??.35;for(let i=0;i<q.length&&n<MAXP-7;i+=5){const x=q[i],z=q[i+2];if(Math.abs(x-cx)>SIDE*.6||Math.abs(z-cz)>SIDE*.6)continue;const g=g0*(e.gw?.[i/5]??1);if(g<.02)continue;
   const h=q[i+3]*(.35+.65*g),R=q[i+4]*r*.92*Math.sqrt(g),f=s=>{const v=Math.sin(x*12.9898+z*78.233+s*37.7)*43758.5453;return v-Math.floor(v)},lift=q[i+1]+.14*q[i+3]+(h<14?1.5+f(9)*h*.32:1.2)+1.2,B=lift;
   /* one cloud is a heap: a tall middle and a few lower shoulders around it */
   const add=(X,Z,w,H)=>{PA.setXYZ(n,X,Z,w);PB.setXY(n++,B,B+H);top=Math.max(top,B+H)};add(x,z,R*lerp(.8,.55,T),h);const m=5;for(let j=0;j<m;j++){const a=(j+f(j)*.7)/m*6.283,o=R*(.42+.22*f(j+20));add(x+Math.cos(a)*o,z+Math.sin(a)*o,R*(.3+.24*f(j+40)),h*lerp(.72,.5,T)*(.55+.75*f(j+60)))}}}
  count=n;sg.instanceCount=n;PA.needsUpdate=PB.needsUpdate=true;renderer.getClearColor(old);const oa=renderer.getClearAlpha(),ac=renderer.autoClear;renderer.setRenderTarget(spotT);clear();renderer.autoClear=false;if(n)renderer.render(ss,sc);renderer.autoClear=ac;renderer.setClearColor(old,oa);run(mapM,mapT)}
 const lerp=(a,b,t)=>a+(b-a)*t;
 /* what the map says where there is no cloud: nothing above, and the nearest edge is out of reach */
 const clearM=pass(`void main(){gl_FragColor=vec4(0.,-${REACH}.,-400.,-${REACH}.);}`,{}),clear=()=>run(clearM,spotT);
 /* ---- the rays ---- */
 const bn=new THREE.DataTexture(blue(),BN,BN,THREE.RedFormat);bn.wrapS=bn.wrapT=THREE.RepeatWrapping;bn.needsUpdate=true;
 const U={tD:u(null),tM:u(mapT.texture),tN:u(noiseT.texture),tB:u(bn),uCen:cen,uBo:u(new THREE.Vector3),uFo:u(new THREE.Vector3),uK:u(0),uTime:G.uT,uP:u(new THREE.Vector4),uCM:u(camera.matrixWorld),uCp:u(camera.position),uSun:skyU.uSun,uSunC:u(new THREE.Color),uTop:u(new THREE.Color),uLow:u(new THREE.Color),uTint:u(new THREE.Color(1,1,1)),uHeat:u(new THREE.Color()),uGlow:u(new THREE.Color),uHit:u(new THREE.Vector2),uFog:u(new THREE.Color),uDen:u(.003),uYm:u(40),uFr:u(0)};
 const rays=pass(`precision highp sampler3D;uniform sampler2D tD,tB;uniform vec4 uP;uniform mat4 uCM;uniform vec3 uCp,uSun,uSunC,uTop,uLow,uTint,uGlow,uFog,uHeat;uniform vec2 uHit;uniform float uDen,uYm,uFr;
`+AIR+`float hg(float c,float g){float k=1.+g*g-2.*g*c;return (1.-g*g)/(k*sqrt(k));}
/* how much cloud lies between here and the sun: a few steps, each longer than the last */
float shade(vec3 p,float j){float s=0.,l=1.1,t=0.;for(int i=0;i<LT;i++){vec3 q=p+uSun*(t+l*(.45+.25*j));vec3 f=form(q,map(q));if(f.x>0.)s+=(i<LT-1?min(1.,body(q,f.x)*1.7):f.x*.45)*l;t+=l;l*=2.3;}return s;}
void main(){float d=texture2D(tD,vU).r,z=2.*uP.x*uP.y/(uP.y+uP.x-(d*2.-1.)*(uP.y-uP.x));vec3 r=(uCM*vec4((vU*2.-1.)*vec2(uP.z*uP.w,uP.w),-1.,0.)).xyz;float len=length(r);r/=len;
/* stop at whatever stands in the way, and leave the layer of air that can hold clouds */
fall=1.3/(.5+max(0.,-r.y)*1.1);bool open=d>.99999;float t=.4,t1=min(d>.99999?1e5:z*len,340.);if(r.y>0.)t1=min(t1,(uYm-uCp.y)/r.y);else if(uCp.y>uYm)t=(uYm-uCp.y)/r.y;
float j=fract(texture2D(tB,gl_FragCoord.xy/${BN}.).r+uFr),T=1.,c=dot(r,uSun);vec3 S=vec3(0.);float ph=mix(hg(c,-.18),hg(c,.72),.42),ph2=mix(1.,hg(c,.35),.5);
for(int i=0;i<32;i++){if(t>=t1||T<.015)break;vec3 p=uCp+r*t;vec4 m=map(p);vec3 f=form(p,m);float dt=clamp(t*.03,.8,5.)*(i>23?1.9:1.);
 if(f.x<=0.){t+=max(f.y*.75,dt);continue;}
 dt=min(dt,t1-t);p+=r*dt*j;f=form(p,map(p));float lit=own,near=smoothstep(150.,25.,t),s=f.x>0.?dens(p,f,near):0.;
 if(s>.004){float x=s*.34,a=shade(p,j)*.34,o=exp(-x*dt),mine=lit;
  /* Beer and Lambert, and a softer second helping for light that has bounced around inside. Fresh edges send less back: that is the powder */
  float b=exp(-a),b2=exp(-a*.2)*.36,pw=mix(1.,1.-exp(-(a+x)*3.2),.5*(.5-.5*c));
  float sky=.35+.65*f.z;vec3 L=uSunC*(b*(ph*.75+.35)*pw+b2*ph2*(.35+.65*f.z))+mix(uLow,uTop,sky)*(.55+.45*exp(-a*.12));
  L*=uTint;L+=uHeat*(.1+1.5*(1.-f.z)*(1.-f.z))*(.4+1.2*texture(tN,(p+vec3(0.,uTime*-1.5,0.))/90.).r);L+=uGlow*mine*(.1+1.1*f.x*f.x)+uTint*uHit.y*exp(-abs(p.z-uHit.x)*.09)*.5;
  float w=uDen*(t+dt*j);L=mix(uFog,L,exp(-w*w));S+=T*L*(1.-o);T*=o;}
 t+=dt;}
/* below the horizon the cloud sea goes on and on */
if(open&&r.y<0.){float k=smoothstep(0.,-.07,r.y)*uK;S+=T*k*mix(uFog,(uSunC*.42+uTop*.8)*uTint,.45);T*=1.-k;}
T=T<.02?0.:T;gl_FragColor=vec4(S,T);}`.replace(/LT/g,low?'4':'5'),U);
 const{mend,lay}=softPasses(pass,U);
 let A=null,B=null,out=null,W=0,H=0,div=2;const drop=()=>{A?.dispose();B?.dispose();out?.dispose();A=B=out=null};
 const wind=new THREE.Vector3;let fr=0;
 return{get ready(){return air.ready},bake,drop,
  /* 2: half size. 1: a third, for phones that are nearly fast enough */
  fine(l){const d=l>1?2:3;if(d!=div){div=d;drop()}},
  /* els: the cloud objects. k: 0..1, how much of them is soft */
  draw(main,els,k,w,dt,hit){if(!out||W!=main.width||H!=main.height){drop();W=main.width;H=main.height;const a=Math.ceil(W/div),b=Math.ceil(H/div);A=rt(a,b);B=rt(a,b);out=rt(W,H);mend.uniforms.uS.value.set(1/a,1/b)}
   mapM.uniforms.uSea.value=w.sea||0;chart(els);U.uK.value=k;U.uYm.value=top+1;
   /* the wind carries the body, and the fine noise a little faster, rising as it goes */
   const v=G.uWd.value,s=(.35+.75*G.uWind.value)*dt,o=(q,a,up,n)=>{q.x=(q.x+v.x*s*a)%n;q.z=(q.z+v.y*s*a)%n;q.y=(q.y+up*dt)%n};o(U.uBo.value,1,.05,BODY);o(U.uFo.value,1.7,.32,FINE);
   U.uP.value.set(camera.near,camera.far,camera.aspect,Math.tan(camera.fov*Math.PI/360));U.tD.value=main.depthTexture;U.uFr.value=fr=(fr+.61803)%1;
   /* light: the sun of this hour, the sky above, and below a blue gray that never goes black */
   const q=w.light>1?1+(w.light-1)*.6:w.light;U.uSunC.value.copy(G.uSunC.value).multiplyScalar(.8);U.uTop.value.copy(skyU.uTop.value).lerp(skyU.uHor.value,.5).multiplyScalar(.8*q);U.uLow.value.copy(skyU.uHor.value).lerp(skyU.uTop.value,.6).multiplyScalar(.5*q);
   {const b=skyU.uBolt.value.w;if(b>.004)for(const c of[U.uTop.value,U.uLow.value]){c.r+=b*.5;c.g+=b*.6;c.b+=b*.85}}
   /* fire and lava glow up through the clouds from below */
   U.uHeat.value.setRGB(1,.3,.05).multiplyScalar(Math.min(1.3,G.uFire.value*.8+G.uLava.value*.6));
   U.uFog.value.copy(fog.color);U.uDen.value=fog.density;
   {const c=U.uTint.value.setRGB(0,0,0),g=U.uGlow.value.setRGB(0,0,0),t=new THREE.Color;let n=0;for(const e of els){const a=(e.spots?.length||0)/5+.01;n+=a;t.set(e.c1);c.r+=t.r*a;c.g+=t.g*a;c.b+=t.b*a;t.set(e.c2).multiplyScalar(a*.5*(e.shape.lit??.4)*e.U.uGlow.value*(1+e.U.uPump.value*G.uBeat.value*.45));g.add(t)}if(n){c.multiplyScalar(1/n);g.multiplyScalar(1/n)}else c.setRGB(1,1,1)}
   U.uHit.value.copy(hit);run(rays,A);mend.uniforms.tC.value=A.texture;run(mend,B);lay.uniforms.tC.value=B.texture;lay.uniforms.tA.value=main.texture;run(lay,out);return out}}}

/* The smoke of volcanoes: a plume over each crater that widens, leans over with the wind and rises for ever. Made like the clouds: one ray for each pixel of a small picture, and only inside the plumes.
   Its noise lives in the measure of the plume itself (L counts how many widths high a point is), so the billows swell as they climb. uA: crater and its radius. uB: height, drift to x and z, how much. uC: color and strength of the fire below */
export const PLUMES=6;
export function makeSmoke(renderer,{run,pass,low,camera,G,skyU,fog}){const air=noiseBox(run,pass),rt=(w,h)=>new THREE.WebGLRenderTarget(w,h,{type:THREE.HalfFloatType,depthBuffer:false});
 const bn=new THREE.DataTexture(blue(),BN,BN,THREE.RedFormat);bn.wrapS=bn.wrapT=THREE.RepeatWrapping;bn.needsUpdate=true;const four=()=>u(Array.from({length:PLUMES},()=>new THREE.Vector4));
 const U={tD:u(null),tN:u(air.target.texture),tB:u(bn),uA:four(),uB:four(),uC:four(),uNum:u(0),uTime:G.uT,uP:u(new THREE.Vector4),uCM:u(camera.matrixWorld),uCp:u(camera.position),uSun:skyU.uSun,uSunC:u(new THREE.Color),uTop:u(new THREE.Color),uLow:u(new THREE.Color),uFog:u(new THREE.Color),uDen:u(.003),uFr:u(0)};
 const rays=pass(`precision highp sampler3D;uniform sampler2D tD,tB;uniform sampler3D tN;uniform vec4 uA[${PLUMES}],uB[${PLUMES}],uC[${PLUMES}],uP;uniform int uNum;uniform mat4 uCM;uniform vec3 uCp,uSun,uSunC,uTop,uLow,uFog;uniform float uTime,uDen,uFr;
const float WIDE=.32;
float cut(float v,float lo){return clamp((v-lo)/max(1.-lo,.001),0.,1.);}float hg(float c,float g){float k=1.+g*g-2.*g*c;return (1.-g*g)/(k*sqrt(k));}
/* where a point lies in the plume: xy from the axis in widths, z height 0..1 */
vec3 at(vec3 p,vec4 a,vec4 b,out float R){float h=max(p.y-a.y,0.),s=h/b.x;R=a.w*.82+WIDE*h;return vec3((p.xz-a.xz-b.yz*pow(s,1.5))/R,s);}
void main(){float d=texture2D(tD,vU).r,z=2.*uP.x*uP.y/(uP.y+uP.x-(d*2.-1.)*(uP.y-uP.x));vec3 r=(uCM*vec4((vU*2.-1.)*vec2(uP.z*uP.w,uP.w),-1.,0.)).xyz;float len=length(r);r/=len;float end=d>.99999?1e5:z*len,j=fract(texture2D(tB,gl_FragCoord.xy/${BN}.).r+uFr),T=1.,c=dot(r,uSun),ph=mix(hg(c,-.15),hg(c,.6),.4);vec3 S=vec3(0.);
for(int i=0;i<${PLUMES};i++){if(i>=uNum||T<.02)break;vec4 a=uA[i],b=uB[i];
 /* a leaning tube that holds all of the plume: where the ray enters and leaves it */
 vec3 ax=normalize(vec3(b.y,b.x,b.z)),o=uCp-a.xyz;float Rm=a.w*.82+WIDE*b.x+.15*length(b.yz);vec3 e=r-ax*dot(r,ax),f=o-ax*dot(o,ax);float A=dot(e,e),B=dot(e,f),C=dot(f,f)-Rm*Rm,D=B*B-A*C;if(D<=0.||A<1e-5)continue;D=sqrt(D);float t0=max((-B-D)/A,.3),t1=min((-B+D)/A,end);
 float y0=(a.y-a.w*.25-uCp.y)/r.y,y1=(a.y+b.x-uCp.y)/r.y;if(abs(r.y)>1e-4){t0=max(t0,min(y0,y1));t1=min(t1,max(y0,y1));}if(t1<=t0)continue;
 float dt=(t1-t0)/float(ST),t=t0+dt*j;
 for(int k=0;k<ST;k++,t+=dt){if(T<.02)break;vec3 p=uCp+r*t;float R;vec3 q=at(p,a,b,R);float m=length(q.xy);if(m>1.||q.z>=1.)continue;
  float L=log(R/(a.w*.82))/WIDE,up=L*.8-uTime*.3;vec3 n=vec3(q.x,up,q.y)*.27+float(i)*.37;float body=texture(tN,n).r,s=cut(body,1.-min(1.,(1.-m)*1.75));if(s<=0.)continue;
  vec3 w=texture(tN,n*1.9+vec3(0.,-uTime*.03,0.)).gba;float bil=dot(w,vec3(.6,.28,.12));s=min(1.,cut(s,(1.-bil)*.95*(1.-s*.7))*3.4);if(s<.01)continue;
  float x=s*b.w*mix(8.,2.6,sqrt(q.z))/R*smoothstep(1.,.45,q.z),ab=0.;
  /* how much smoke lies towards the sun: three steps, in widths */
  for(int l=1;l<=3;l++){float R2;vec3 q2=at(p+uSun*R*.3*float(l),a,b,R2);ab+=clamp((1.-length(q2.xy))*1.5,0.,1.);}ab=ab*.8*(1.2-.6*q.z)+(1.-bil)*2.1;/* the folds between the billows lie in shade */
  vec3 al=mix(vec3(.2,.18,.17),vec3(.66,.63,.62),smoothstep(0.,.7,q.z));vec3 Lt=al*(uSunC*(exp(-ab*1.7)*(ph*.7+.45)+exp(-ab*.4)*.16)+mix(uLow,uTop,clamp(.35+.4*q.z+.25*(1.-m),0.,1.))*(.18+1.05*bil*bil));
  /* the fire in the crater lights it from below, and shows through where it is thin */
  float hi=(p.y-a.y)/a.w;Lt+=uC[i].rgb*uC[i].w*(exp(-hi*.95)*(.1+2.*bil*bil*bil)+.07*exp(-hi*.3));
  float fg=uDen*t*.8;Lt=mix(uFog,Lt,exp(-fg*fg));float oq=exp(-x*dt);S+=T*Lt*(1.-oq);T*=oq;}}
T=T<.02?0.:T;gl_FragColor=vec4(S,T);}`.replace(/\bST\b/g,low?'14':'22'),U),{mend,lay}=softPasses(pass,U);
 let A=null,B=null,out=null,W=0,H=0,div=2,fr=0;const drop=()=>{A?.dispose();B?.dispose();out?.dispose();A=B=out=null},C=new THREE.Color;
 return{get ready(){return air.ready},bake:air.bake,drop,fine(l){const d=l>1?2:3;if(d!=div){div=d;drop()}},
  /* list: one {x,y,z,r,h,k,c,g} for each crater: place, radius, height of the plume, how much of it, color and strength of the fire */
  draw(main,list,w){if(!out||W!=main.width||H!=main.height){drop();W=main.width;H=main.height;const a=Math.ceil(W/div),b=Math.ceil(H/div);A=rt(a,b);B=rt(a,b);out=rt(W,H);mend.uniforms.uS.value.set(1/a,1/b)}
   const v=G.uWd.value,lean=Math.min(1.1,.22+.34*w.wind);list.forEach((q,i)=>{U.uA.value[i].set(q.x,q.y,q.z,q.r);U.uB.value[i].set(q.h,v.x*q.h*lean,v.y*q.h*lean,q.k);C.set(q.c);U.uC.value[i].set(C.r,C.g,C.b,q.g)});U.uNum.value=list.length;
   U.uP.value.set(camera.near,camera.far,camera.aspect,Math.tan(camera.fov*Math.PI/360));U.tD.value=main.depthTexture;U.uFr.value=fr=(fr+.61803)%1;
   U.uSunC.value.copy(G.uSunC.value).multiplyScalar(.8);U.uTop.value.copy(skyU.uTop.value).lerp(skyU.uHor.value,.5).multiplyScalar(.85*w.light);U.uLow.value.copy(skyU.uHor.value).lerp(skyU.uTop.value,.5).multiplyScalar(.45*w.light);{const b=skyU.uBolt.value.w;if(b>.004)for(const c of[U.uTop.value,U.uLow.value]){c.r+=b*.5;c.g+=b*.6;c.b+=b*.85}}
   U.uFog.value.copy(fog.color);U.uDen.value=fog.density;run(rays,A);mend.uniforms.tC.value=A.texture;run(mend,B);lay.uniforms.tC.value=B.texture;lay.uniforms.tA.value=main.texture;run(lay,out);return out}}}
