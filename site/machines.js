/* The factory: machines, excavator, gears, boiler, pipes and the hall.
   Every model is described once and built three times: q 0 is the close one, q 1 the middle one, q 2 the far one. The kit
   leaves out what would be too small to see (`TH`) and gives round parts fewer sides, so the three always agree in shape. */
import {Mesh,clamp,lerp,sstep,add,dot,cross,nrm,side,vn,done} from './mesh.js';
const X=[1,0,0],Y=[0,1,0],Z=[0,0,1],TAU=6.28318,SEG=[.8,.4,.22,.14],TH=[0,.055,.16,.24],LIFT=2,DRAW=4;
/* what a part is made of. ax.y is -(number + how far it looks up to the sky), which the shader reads: 1 takes the color of the object and its rust picture, the others bring their own color */
export const mat=(c,m)=>{const a=[...c];a.m=m;return a};
export const PAINT=mat([1,1,1],1),STEEL=mat([.52,.51,.48],2),BRASS=mat([.5,.31,.09],2),BARE=mat([.25,.225,.2],3),DARK=mat([.06,.063,.068],3),RED=mat([.42,.045,.03],3),RUB=mat([.026,.026,.028],4),GLASS=mat([.045,.075,.09],5),YEL=mat([.55,.32,.035],3);
export const tint=(c,k)=>mat(c.map((v,i)=>v*(k.length?k[i]:k)),c.m||1),MUD=[.5,.4,.3];
const P2=(p,q,t)=>p.map((v,i)=>lerp(v,q[i],t));

export class Rig extends Mesh{
 constructor(q,O){super();this.own=true;this.q3=q;this.O=O;this.w0=.05;this.w1=.75;this.fine=0;this.alt=0}
 /* growth: a machine is put together from the ground up. `stage` sets the time window for the parts that follow; fine parts come a little after what they sit on */
 stage(a,b=a){this.w0=a;this.w1=b}
 when(o){const k=9/(this.O.u||1);return clamp(lerp(this.w0,this.w1,clamp(o[1]/(this.O.u||1)))+.05*vn(o[0]*k+20,o[2]*k+o[1]*k*.55+20)+this.fine*.1,0,1)}
 part(o,f){if(!this.hold)this.bt=this.when(o);super.part(o,f)}
 group(o,rg,f){if(!this.hold)this.bt=this.when(o);super.group(o,rg,f)}
 /* a part that only one in three of the machines has, so that neighbors are not twins. n: 0, 1 or 2 */
 some(n,f){this.alt=n+1;f();this.alt=0}
 v(p,n,u,v,c=1,g=0){const i=super.v(p,n,u,v,c,g,-(c.m||1));this.gv[i*4+3]+=(this.draw?DRAW:LIFT)+this.alt*10;return i}
 tube(P,R,seg,o={}){const h=this.hold,d=this.draw;if(!h){this.draw=1;o={...o,b0:this.when(P[0]),b1:Math.min(1,this.when(P[0])+.22)}}super.tube(P,R,seg,o);this.draw=d}
 /* all three versions are scaled by the height of the close one, or they would not lie on each other */
 end(k=0,oy=0){const U=this.O.u||1,n=this.count,p=this.p,el=this.O.el||{};if(!k){if(!this.q3||!el.tall){el.tall=0;for(let i=1;i<p.length;i+=3)el.tall=Math.max(el.tall,p[i])}k=1/el.tall}const B=new Map,key=i=>(Math.imul(Math.round(p[i*3]*500),73856093)^Math.imul(Math.round(p[i*3+1]*500),19349663)^Math.imul(Math.round(p[i*3+2]*500),83492791))&0x3fffffff,N=30,ro=new Float32Array(N*N).fill(-9),r=this.O.r||1.2,cell=i=>{const a=Math.floor((p[i*3]/r*.5+.5)*N),b=Math.floor((p[i*3+2]/r*.5+.5)*N);return clamp(a,0,N-1)+N*clamp(b,0,N-1)};
  /* which points look at the open sky: the corners of a top are shared with its sides, so that snow can lift both and stays closed */
  for(let i=0;i<n;i++){const t=this.m[i*4+3]==1?0:sstep(.3,.85,this.n[i*3+1]),q=key(i);if(t>(B.get(q)||0))B.set(q,t);const c=cell(i);if(p[i*3+1]>ro[c])ro[c]=p[i*3+1]}
  for(let i=0;i<n;i++){const t=this.m[i*4+3]==1?0:B.get(key(i))||0,o=this.O.open?1:1-.85*sstep(.08*U,.2*U,ro[cell(i)]-p[i*3+1]);this.a[i*2+1]-=.05+.85*t*o}
  let e=0;for(let i=0;i<p.length;i+=3)e=Math.max(e,Math.hypot(p[i],p[i+2]));return{solid:this.finish(k,oy),leaf:null,r:e*k}}}

/* the kit: parts that machines are made of. O: u how many units one height is (6 when a tunnel of 6 m is built in metres), k how much bigger than usual the whole is, mud, uv, open to the sky, r its radius */
export function kit(q,O={}){const u=O.u||1,S=new Rig(q,O),th=TH[q]*u/(O.k||1),BV=.011*(O.u?u*.6:1),sg=n=>Math.max(q?q>1?4:5:6,Math.round(n*SEG[q])),small=s=>s<th;
 const shade=(p,n,c)=>{if(u!=1)p=[p[0]/u,p[1]/u,p[2]/u];const d=(O.mud??1)*clamp(sstep(.3,.02,p[1])*(.4+.5*vn(p[0]*13+p[2]*9+40,p[1]*13+p[2]*5+40))),l=(.8+.2*clamp(n[1]*.5+.5))*(.93+.1*vn(p[0]*6+9,p[1]*6+p[2]*6+9)),o=c.map((v,i)=>v*lerp(1,MUD[i],d)*l);o.m=c.m||1;return o};
 /* worn paint lies on the rusty part of the picture, sound paint on its clean part */
 const uvs=(p,n,rust)=>{const a=n.map(Math.abs),t=a[0]>a[1]&&a[0]>a[2]?[p[2],p[1]]:a[1]>a[2]?[p[0],p[2]]:[p[0],p[1]];if(O.uv)return[t[0]*O.uv+.1,t[1]*O.uv+.7];if(u!=1){t[0]/=u;t[1]/=u}return rust?[t[0]*2.1+.1,t[1]*2.1+.7]:[.79+t[0]*.36,.4+t[1]*.2]};
 const K={S,q,
 v:(p,n,c,g=0,rust=0)=>{const[u,v]=uvs(p,n,rust);return S.v(p,n,u,v,shade(p,n,c),g)},
 fine(f){S.fine++;f();S.fine--},
 f(P,{c=PAINT,g=0,rust=0}={}){const n=nrm(cross(add(P[1],P[0],-1),add(P[2],P[0],-1))),b=P.map(p=>K.v(p,n,c,g,rust));for(let i=2;i<P.length;i++)S.i.push(b[0],b[i-1],b[i])},
 /* a flat face that looks along n, whichever way its corners were given */
 pane(P,n,o){if(dot(cross(add(P[1],P[0],-1),add(P[2],P[0],-1)),n)<0)P=[...P].reverse();if(S.hold)K.f(P,o);else S.part(P.reduce((a,p)=>add(a,p,1/P.length),[0,0,0]),()=>K.f(P,o))},
 /* a beam along the line, in pieces short enough to follow its bends. x is its middle, y its foot */
 long(x,y,w,h,L,c=PAINT,{n=0,g=0,z=0,top=1,bot=1}={}){if(small(Math.max(w,h)*3))return;n=n||Math.max(1,Math.round(L/[3,6,6,9][q]));const a=x-w/2,b=x+w/2,t=y+h;for(let i=0;i<n;i++){const p=z-L/2+i*L/n,e=p+L/n,o={c,g};S.part([x,y,(p+e)/2],()=>{if(w>0||h>0){if(h>0){K.pane([[a,y,p],[a,y,e],[a,t,e],[a,t,p]],[-1,0,0],o);K.pane([[b,y,p],[b,y,e],[b,t,e],[b,t,p]],X,o)}if(top&&w>0)K.pane([[a,t,p],[a,t,e],[b,t,e],[b,t,p]],Y,o);if(bot&&w>0&&q<2)K.pane([[a,y,p],[a,y,e],[b,y,e],[b,y,p]],[0,-1,0],o)}})}},
 /* skin through a row of sections {o,u,v,a,b,e}: a and b are the half sizes, e the worn bevel */
 loft(Q,o={}){let L=0;for(const s of Q)L=Math.max(L,Math.hypot(...add(s.o,Q[0].o,-1))*.7,s.a,s.b);if(small(L*2))return;const z=add(Q[Q.length-1].o,Q[0].o,-1);if(dot(cross(Q[0].u,Q[0].v),z)<0)Q=Q.map(s=>({...s,v:s.v.map(x=>-x)}));if(q>1&&Q.length>4)Q=Q.filter((_,i)=>i%2==0||i==Q.length-1);
  const bev=!q&&Q[0].e>0&&Math.min(Q[0].a,Q[0].b,Q[Q.length-1].a)>.011,c=o.c||PAINT,edge=(o.wear??.4)&&(c.m||1)==1?tint(c,1+.35*(o.wear??.4)):tint(c,1.15);
  S.part(Q[0].o,()=>{const pts=Q.map(({o,u,v,a,b,e})=>(bev?[[a-e,-b],[a,-b+e],[a,b-e],[a-e,b],[-a+e,b],[-a,b-e],[-a,-b+e],[-a+e,-b]]:[[a,-b],[a,b],[-a,b],[-a,-b]]).map(([x,y])=>add(add(o,u,x),v,y))),n=pts[0].length;for(let i=1;i<pts.length;i++)for(let k=0;k<n;k++){const m=(k+1)%n;K.f([pts[i-1][k],pts[i-1][m],pts[i][m],pts[i][k]],{...o,c:bev&&k%2==0?edge:c})}K.f(pts[pts.length-1],o);K.f([...pts[0]].reverse(),o)})},
 /* block between two corners, with bevelled ends */
 box(x0,x1,y0,y1,z0,z1,e=.01*u,o={}){if(x0>x1)[x0,x1]=[x1,x0];if(z0>z1)[z0,z1]=[z1,z0];const c=[0,(y0+y1)/2,(z0+z1)/2],a=(y1-y0)/2,b=(z1-z0)/2,s=(x,k)=>({o:[x,c[1],c[2]],u:Y,v:Z,a:a-k,b:b-k,e}),bev=!q&&e>0&&Math.min(a,b,(x1-x0)/2)>BV;K.loft(bev?[s(x0,e),s(x0+e,0),s(x1-e,0),s(x1,e)]:[s(x0,0),s(x1,0)],o)},
 /* the same, standing up: middle, two heights, width and depth */
 slab(x,z,y0,y1,w,d,e,o={}){K.loft([{o:[x,y0,z],u:Z,v:X,a:d/2,b:w/2,e},{o:[x,y1,z],u:Z,v:X,a:d/2,b:w/2,e}],o)},
 post(x,z,S2,o={}){K.loft(S2.map(([y,w,d,dx=0])=>({o:[x+dx,y,z],u:Z,v:X,a:d,b:w,e:o.e||.01*u})),o)},
 beam(a,b,w,h,o={}){const d=nrm(add(b,a,-1)),v=Math.abs(d[1])>.95?Z:Y,u=nrm(cross(v,d));K.loft([a,b].map(p=>({o:p,u,v:cross(d,u),a:w/2,b:h/2,e:Math.min(w,h)*.18})),o)},
 /* turned part: profile of [radius, height, color, glow] around an axis; sm rounds it off */
 turn(o,ax,pr,seg,{c=PAINT,g=0,sm=false,rust=0}={}){let R=0,lo=9,hi=-9;for(const p of pr){R=Math.max(R,p[0]);lo=Math.min(lo,p[1]);hi=Math.max(hi,p[1])}if(small(Math.max(R*2,hi-lo)))return;if(q&&pr.length>7){const n=pr.length-1,m=q>1?5:8;pr=Array.from({length:m+1},(_,i)=>pr[Math.round(i/m*n)])}seg=sg(seg);const d=nrm(ax),f=side(d),b=cross(d,f);
  S.part(o,()=>{const e=pr.slice(1).map((p,i)=>nrm([p[1]-pr[i][1],pr[i][0]-p[0],0])),ring=(p,n)=>{const row=[];for(let k=0;k<=seg;k++){const h=k/seg*TAU,w=add(f.map(v=>v*Math.cos(h)),b,Math.sin(h)),a=add(add(o,d,p[1]),w,p[0]),N=nrm(add(w.map(v=>v*n[0]),d,n[1])),cc=p[2]||c,uv=(cc.m||1)==1?(rust||O.uv?[k/seg*Math.max(1,Math.round(R*9)),p[1]*2.1+p[0]*1.4]:[.79+.06*Math.sin(h),.45+(p[1]+p[0])*.12]):[0,0];row.push(S.v(a,N,uv[0],uv[1],shade(a,N,cc),p[3]??g))}return row};
   for(let i=1;i<pr.length;i++){const a=e[i-1],l=sm&&i>1?nrm(add(a,e[i-2])):a,h=sm&&i<pr.length-1?nrm(add(a,e[i])):a,A=ring(pr[i-1],l),B=ring(pr[i],h);for(let k=0;k<seg;k++)S.quad(A[k],A[k+1],B[k+1],B[k])}})},
 can(a,ax,r,l,seg,{c=PAINT,g=0,rust=0,e=Math.min(.14*r,l*.3)}={}){K.turn(a,ax,q||r<.03*u?[[1e-4,0],[r,0],[r,l],[1e-4,l]]:[[1e-4,0],[r-e,0],[r,e],[r,l-e],[r-e,l],[1e-4,l]],seg,{c,g,rust})},
 ball:(o,r,{c=PAINT,g=0,seg=12}={})=>K.turn(o,Y,Array.from({length:7},(_,i)=>[Math.sin(i/6*3.14159)*r+1e-4,-Math.cos(i/6*3.14159)*r]),seg,{c,g,sm:true}),
 pin:(p,r,w,c=DARK)=>K.can(add(p,Z,-w/2),Z,r,w,12,{c}),
 bolt(p,n,r,c=BARE){if(q)return;const d=nrm(n),f=side(d),b=cross(d,f);S.fine++;S.part(p,()=>{const t=K.v(add(p,d,r*.9),d,c),ids=[];for(let i=0;i<5;i++){const a=i/5*TAU,w=add(f.map(v=>v*Math.cos(a)),b,Math.sin(a));ids.push(K.v(add(p,w,r),nrm(add(w,d,.6)),tint(c,.8)))}for(let i=0;i<5;i++)S.i.push(ids[i],ids[(i+1)%5],t)});S.fine--},
 /* a ring of bolts around a flange */
 bolts(o,ax,R,n,r,c=BARE){if(q)return;const d=nrm(ax),f=side(d),b=cross(d,f);for(let k=0;k<n;k++){const a=(k+.5)/n*TAU;K.bolt(add(add(o,f,Math.cos(a)*R),b,Math.sin(a)*R),d,r,c)}},
 rod(a,b,r,c=PAINT,seg=5){if(small(Math.hypot(...add(b,a,-1)))||q>1&&r*(O.k||1)/u<.006)return;S.tube([a,b],[r,r],Math.max(3,Math.round(seg*[1,.7,.6,.6][q])),{uv:2,c:()=>c})},
 line:(P,r,c=DARK,seg=5)=>{if(q>1&&r*(O.k||1)/u<.01)return;S.tube(P,P.map(()=>r),q?3:seg,{uv:2,c:()=>c})},
 hose(P,r,c=RUB){const m=q?q>1?1:2:4,Q=[];for(let i=0;i<P.length-1;i++)for(let k=0;k<m;k++){const t=k/m,a=P[Math.max(0,i-1)],b=P[i],e=P[i+1],h=P[Math.min(P.length-1,i+2)];Q.push([0,1,2].map(j=>.5*(2*b[j]+(e[j]-a[j])*t+(2*a[j]-5*b[j]+4*e[j]-h[j])*t*t+(3*b[j]-a[j]-3*e[j]+h[j])*t*t*t)))}Q.push(P[P.length-1]);K.line(Q,r,c,5)},
 /* pipe with rounded bends; fl lists the joints: [which length, how far along it] */
 pipe(P,r,fl=[],{c=PAINT,cap=true,n=12,rust=0}={}){const Q=[P[0]],m=[5,2,1,1][q];for(let i=1;i<P.length-1;i++){const k0=Math.min(r*2.4,Math.hypot(...add(P[i-1],P[i],-1))*.48),k1=Math.min(r*2.4,Math.hypot(...add(P[i+1],P[i],-1))*.48),a=add(P[i],nrm(add(P[i-1],P[i],-1)),k0),b=add(P[i],nrm(add(P[i+1],P[i],-1)),k1);for(let k=0;k<=m;k++){const t=k/m;Q.push([0,1,2].map(j=>(1-t)**2*a[j]+2*t*(1-t)*P[i][j]+t*t*b[j]))}}Q.push(P[P.length-1]);S.tube(Q,Q.map(()=>r),sg(n),{uv:rust?2.6:1.1,c:()=>c,cap});
  for(const[i,t]of fl)K.flange(P2(P[i],P[i+1],t),add(P[i+1],P[i],-1),r)},
 flange(o,ax,r){const d=nrm(ax);K.turn(add(o,d,-.016),d,q?[[r,0],[r*1.45,0],[r*1.45,.032],[r,.032]]:[[r*.9,0],[r*1.42,0],[r*1.42,.0135],[r*1.3,.014],[r*1.3,.018],[r*1.42,.0185],[r*1.42,.032],[r*.9,.032]],14);K.bolts(add(o,d,.016),d,r*1.2,6,.0065)},
 /* hydraulic ram: barrel, collar, bright rod, an eye and pin at each end */
 ram(a,b,r,k=.56){const d=nrm(add(b,a,-1)),l=Math.hypot(...add(b,a,-1));K.can(add(a,d,r*.6),d,r,l*k,12);K.can(add(a,d,l*k),d,r*1.16,r*.7,12,{c:DARK});K.can(add(a,d,l*k),d,r*.52,l*(1-k)-r*.4,9,{c:STEEL});for(const p of[a,b])K.pin(p,r*.95,r*2.9)},
 /* hand wheel */
 wheel(p,ax,r,c=RED){if(small(r*2))return;const d=nrm(ax),f=side(d),e=cross(d,f),n=q?7:14,P=[];for(let i=0;i<=n;i++){const a=i/n*TAU;P.push(add(add(p,f,Math.cos(a)*r),e,Math.sin(a)*r))}S.tube(P,P.map(()=>r*.13),q?3:5,{c:()=>c});if(q<2){for(let i=0;i<3;i++){const a=i*2.0944;K.rod(p,add(p,add(f.map(z=>z*Math.cos(a)),e,Math.sin(a)),r),r*.1,c,4)}K.can(add(p,d,-r*.5),d,r*.2,r*.7,7,{c:DARK})}},
 gauge(p,ax,r){K.can(p,ax,r,.018,16,{c:STEEL});K.can(add(p,nrm(ax),.0175),ax,r*.82,.003,16,{c:tint(STEEL,1.5),g:.1});if(!q){const d=nrm(ax),o=add(p,d,.023),u=side(d);K.rod(add(o,u,-r*.2),add(add(o,u,r*.5),Y,r*.4),r*.06,RED,3)}},
 /* smooth sheet over a grid of points, facing away from `out` */
 grid(ni,nj,P,{c=PAINT,g=0,out=null,rust=0,uv=null}={}){const A=Array.from({length:ni+1},(_,i)=>Array.from({length:nj+1},(_,j)=>P(i,j)));S.part(A[ni>>1][nj>>1],()=>{const N=(i,j)=>nrm(cross(add(A[Math.min(ni,i+1)][j],A[Math.max(0,i-1)][j],-1),add(A[i][Math.min(nj,j+1)],A[i][Math.max(0,j-1)],-1))),m=A[ni>>1][nj>>1],s=out?dot(N(ni>>1,nj>>1),add(m,out,-1))<0:false,ids=A.map((r,i)=>r.map((p,j)=>{const n=N(i,j).map(v=>s?-v:v),cc=typeof c=='function'?c(p,i,j):c,[u,v]=uv?uv(p):uvs(p,n,rust);return S.v(p,n,u,v,shade(p,n,cc),g)}));for(let i=1;i<=ni;i++)for(let j=1;j<=nj;j++){const Q=[ids[i-1][j-1],ids[i][j-1],ids[i][j],ids[i-1][j]];S.quad(...(s?Q.reverse():Q))}})},
 /* ladder between two heights, standing off along d */
 ladder(o,d,y1,w=.05,r=.007){const t=nrm(cross(Y,d));for(const k of[-w,w])K.rod(add(o,t,k),add(add(o,t,k),Y,y1),r,BARE,5);if(q<2)for(let i=1,n=Math.round(y1/(q?.11:.055));i<n;i++)K.rod(add(add(o,t,-w),Y,i*y1/n),add(add(o,t,w),Y,i*y1/n),r*.65,BARE,4)},
 rail(P,h,r=.006,c=YEL){if(q>1)return;for(const y of[h,h*.55])K.line(P.map(p=>add(p,Y,y)),r,c,5);for(const p of P)K.rod(p,add(p,Y,h),r,c,5)},
 lamp:(p,r,g=1)=>{S.part(p,()=>{const k=q;K.q=0;K.turn(p,Y,[[r*.9,-r],[r,-r*.3],[r*.75,r*.5],[1e-4,r*.8]],8,{c:STEEL,g,sm:true});K.q=k})}};
 return K}

/* ---- heavy machines ---- */
const shelf=(K,w,d)=>{const{S}=K;S.stage(0,.1);K.slab(0,0,0,.045,w*1.05,d*1.06,.02,{c:DARK});K.slab(0,0,.045,.1,w,d,.02);for(const s of[-1,1])for(let i=0;i<6;i++)K.bolt([(-.42+i*.168)*w,.045,s*d*.515],Y,.009,STEEL)};
export function machine(R,s,lv,el){const K=kit(+lv||0,{el,r:1.5}),{S,q}=K,b=s.bulk,t=Math.round(s.type);[press,turbine,engine,arm][t](K,R,b);
 /* control post, a hose across the floor, and what was left lying around */
 S.stage(.55,.8);const cx=(t==1?.78:.6)*b,cz=.3*b;K.post(cx,cz,[[0,.065,.06],[.34,.06,.05],[.42,.055,.022,-.01]],{e:.012});K.can([cx,.21,cz+.05],Z,.034,.014,16,{c:STEEL});K.fine(()=>{K.gauge([cx,.21,cz+.055],Z,.03);for(const[x,c,g]of[[-.03,RED,.6],[0,BRASS,1],[.03,STEEL,0]])K.can([cx+x,.3,cz+.049],Z,.011,.014,8,{c,g});K.line([[cx+.05,.34,cz],[cx+.08,.43,cz]],.006,DARK);K.ball([cx+.08,.435,cz],.014,{c:RED,seg:8})});K.lamp([cx-.012,.445,cz],.03);
 K.hose([[cx,.1,cz-.05],[cx-.04*b,.03,cz-.16*b],[cx-.1*b,.035,cz-.25*b],[cx-.24*b,.08,cz-.36*b]],.012);
 for(let i=0;i<Math.round(s.clutter*6);i++){const a=R()*6.28,d=(t==1?.74:.58)*b+R()*.12,p=[Math.cos(a)*d,-.03,Math.sin(a)*d],w=.04+R()*.05,h=.06+R()*.06,k=R(),z=R()*3;S.some(i%3,()=>{if(k<.4){const u=[Math.cos(z),0,Math.sin(z)],v=cross(u,Y);K.loft([{o:p,u,v,a:w,b:w*.7,e:.006},{o:add(p,Y,h),u,v,a:w,b:w*.7,e:.006}],{rust:1,c:tint(PAINT,.7)})}else if(k<.7)K.can(add(p,Y,.03),[Math.cos(z),0,Math.sin(z)],.016,.1+w,8,{rust:1});else K.turn(p,Y,[[w*.45,0],[w*.9,0],[w*.9,.05],[w*.45,.05],[w*.45,0]],8,{c:BARE})})}
 return S.end()}

/* steam turbine with its upper casing lifted off: rows of blades that grow toward the cold end, a split casing with bolted flanges, pedestals, and a ribbed generator on the same shaft */
function turbine(K,R,b){const{S,q}=K,y=.45,M=a=>[a*b,y,0],sp=1.1;shelf(K,1.34*b,.6*b);
 const row=(x,r,h,n,w)=>{if(q>1){K.turn([x*b,y,0],X,[[.05,-w*.6],[r+h,-w*.5],[r+h,w*.5],[.05,w*.6]],26,{c:tint(STEEL,.85)});return}/* disc, a ring of twisted blades, and the band that ties their tips */K.turn([x*b,y,0],X,[[.05,-w*.6],[r*.62,-w*.5],[r,-w*.42],[r,w*.42],[r*.62,w*.5],[.05,w*.6]],26,{c:BARE});n=q?Math.round(n*(q>1?.28:.55)):n;S.part([x*b,y,0],()=>{for(let i=0;i<n;i++){const a=i/n*TAU,D=[0,Math.cos(a),Math.sin(a)],T=[0,-D[2],D[1]],at=(t,k)=>{const g=lerp(.35,1.05,t),c=w*lerp(.85,.7,t)*(q>1?2:1);return add(add(add([x*b,y,0],D,lerp(r,r+h,t)),X,k*c*Math.cos(g)),T,k*c*Math.sin(g))},j=q?1:2;for(let m=0;m<j;m++){const P=[at(m/j,-1),at(m/j,1),at((m+1)/j,1),at((m+1)/j,-1)];K.f(P,{c:tint(STEEL,.82+.3*(i%2))})}}});if(q<2)K.turn([x*b,y,0],X,[[r+h,-w*.5],[r+h+.008,-w*.5],[r+h+.008,w*.5],[r+h,w*.5]],30,{c:STEEL})};
 /* everything that turns is one group, so that the blades never drift apart */
 S.stage(.4,.6);S.group(M(-.06),[...M(-.06),1,1,0,0,sp],()=>{K.turn(M(-.62),X,[[1e-4,0],[.045,0],[.045,.12*b],[.06,.125*b],[.06,.62*b],[.045,.64*b],[.045,.78*b],[1e-4,.78*b]],14,{c:STEEL});K.turn(M(-.6),X,[[.045,0],[.085,0],[.085,.018],[.06,.02],[.06,.03],[.085,.032],[.085,.05],[.045,.05]],16,{c:BRASS})});
 [[-.4,.1,.055,26,.036],[-.315,.115,.07,26,.038],[-.22,.13,.09,24,.042],[-.115,.145,.115,24,.047],[0,.155,.15,22,.054]].forEach(([x,r,h,n,w],i)=>{S.stage(.46+i*.07);const k=.55+.45*Math.min(b,1.2);S.group(M(x),[...M(x),1,1,0,0,sp],()=>row(x,r*k,h*k,n,w*b))});
 /* lower half of the casing: a stepped shell, open at the top, with a heavy bolted edge */
 S.stage(.1,.45);const sh=[[-.475,.15],[-.44,.19],[-.3,.215],[-.2,.25],[-.1,.29],[.01,.335],[.075,.345],[.085,.3]],k=.55+.45*Math.min(b,1.2),na=q?q>1?4:7:14;for(const[g,c]of[[0,PAINT],[-.014,tint(PAINT,.55)]])if(!g||!q)K.grid(sh.length-1,na,(i,j)=>{const a=Math.PI+j/na*Math.PI,r=sh[i][1]*k+g;return[sh[i][0]*b,y+Math.sin(a)*r,Math.cos(a)*r]},{c,out:g?[0,-5,0]:M(-.2),rust:0});
 for(const z of[-1,1]){const e=(i,o)=>[sh[i][0]*b,y,z*(sh[i][1]*k+o)];for(let i=1;i<sh.length-1;i++)K.beam(e(i-1,.018),e(i,.018),.05,.03,{wear:1});if(!q)for(let i=0;i<13;i++){const x=-.46+i*.0435;let j=1;while(sh[j][0]<x&&j<sh.length-1)j++;const t=(x-sh[j-1][0])/(sh[j][0]-sh[j-1][0]||1);K.bolt([x*b,y+.015,z*(lerp(sh[j-1][1],sh[j][1],clamp(t))*k+.022)],Y,.0095,STEEL)}
  for(const x of[-.38,-.06])K.post(x*b,z*.17*b,[[.1,.05*b,.03*b],[.2,.035*b,.025*b],[y-.16*k,.04*b,.03*b]],{})}
 /* the upper casing, set down at the back on blocks, still shows what it covered */
 S.some(0,()=>{S.stage(.7,.85);const o=[-.18*b,.1,-.52*b];K.grid(4,na,(i,j)=>{const a=j/na*Math.PI,r=[.13,.17,.2,.23,.2][i]*k;return[o[0]+(-.26+i*.13)*b,o[1]+Math.sin(a)*r*.9-.1,o[2]+Math.cos(a)*r]},{c:tint(PAINT,.9),out:[o[0],-.3,o[2]],rust:1})});
 /* bearing pedestals: split blocks with caps and an oil pipe */
 S.stage(.15,.5);for(const x of[-.55,.135]){K.post(x*b,0,[[.1,.05*b,.16*b],[.28,.04*b,.11*b],[y,.045*b,.1*b]]);K.turn([x*b-.045*b,y,0],X,[[.05,0],[.1,0],[.105,.01],[.105,.08*b],[.1,.09*b],[.05,.09*b]],20,{wear:1});for(const z of[-1,1])K.bolt([x*b,y+.012,z*.088*b],Y,.012,STEEL);K.pipe([[x*b,y+.1,0],[x*b,y+.17,0],[x*b,y+.17,-.2*b],[x*b,.1,-.2*b]],.012,[],{c:BRASS,n:7})}
 /* generator: a ribbed drum with end bells, feet and a terminal box */
 S.stage(.2,.6);const g0=.215*b,gl=.37*b,gr=.27*k,pr=[[.06,0],[gr*.62,.004],[gr*.9,.035],[gr*.97,.05]];for(let i=0;i<6;i++){const a=.055+i*(gl-.11)/6,c=(gl-.11)/6;pr.push([gr,a+c*.12],[gr,a+c*.62],[gr*.935,a+c*.68],[gr*.935,a+c*.98])}pr.push([gr*.97,gl-.05],[gr*.9,gl-.035],[gr*.62,gl-.004],[1e-4,gl]);if(q)K.turn([g0,y,0],X,[[1e-4,0],[gr*.62,.004],[gr*.97,.045],[gr,.06],[gr,gl-.06],[gr*.97,gl-.045],[gr*.62,gl-.004],[1e-4,gl]],30);else K.turn([g0,y,0],X,pr,34);
 K.bolts([g0+gl-.02,y,0],X,gr*.76,10,.011,STEEL);for(const z of[-1,1])K.loft([{o:[g0+gl/2,.1,z*gr*.82],u:Z,v:X,a:.05*b,b:gl*.45,e:.01},{o:[g0+gl/2,.24,z*gr*.86],u:Z,v:X,a:.022*b,b:gl*.42,e:.008},{o:[g0+gl/2,y-.05,z*gr*.97],u:Z,v:X,a:.016*b,b:gl*.4,e:.006}]);
 K.box(g0+gl*.25,g0+gl*.75,y+gr*.93,y+gr+.07,-.07*b,.07*b,.012);if(!q)for(let i=0;i<5;i++)K.box(g0+gl*(.3+i*.09),g0+gl*(.335+i*.09),y+gr+.07,y+gr+.076,-.05*b,.05*b,.002,{c:DARK});K.can([g0+gl-.005,y,0],X,gr*.34,.06,18,{c:DARK});
 K.fine(()=>{const o=[g0+gl*.5,y+.02,gr*.995];K.box(o[0]-.05,o[0]+.05,o[1]-.03,o[1]+.03,o[2]-.01,o[2]+.006,.002,{c:BRASS})});
 /* steam main: from the floor over the machine into the small end, with a big valve; a wide exhaust under the large end */
 S.stage(.45,.95);const hz=-.27*b;K.pipe([[-.66*b,.1,hz],[-.66*b,.9,hz],[-.44*b,.9,hz],[-.44*b,.9,-.06*b],[-.44*b,y+.17*k,-.06*b]],.052*b,[[0,.3],[0,.8],[2,.5],[3,.6]],{rust:1,n:14});K.turn([-.44*b,y+.1*k,-.06*b],Y,[[.09*b,0],[.085*b,.02],[.06*b,.07],[.055*b,.1]],16);
 K.ball([-.66*b,.52,hz],.075*b,{seg:16});K.can([-.66*b,.52,hz],Z,.04*b,.11*b,14);K.rod([-.66*b,.52,hz+.1*b],[-.66*b,.52,hz+.17*b],.011,STEEL);S.rg=[-.66*b,.52,hz+.17*b,2,0,0,1,.5];K.wheel([-.66*b,.52,hz+.17*b],Z,.065*b);S.rg=null;
 K.pipe([[0,y-.3*k,-.05*b],[0,.2,-.05*b],[0,.16,-.24*b],[0,.16,-.44*b],[0,0,-.44*b]],.08*b,[[2,.6]],{n:14});
 /* walkway rail along the front, and gauges on a board */
 S.stage(.7,.9);K.rail([-.6,-.36,-.12,.12].map(x=>[x*b,.1,.285*b]),.2);S.some(1,()=>{K.rod([-.2*b,.1,.27*b],[-.2*b,.5,.27*b],.012,BARE);K.box(-.32*b,-.08*b,.47,.6,.262*b,.28*b,.005,{c:DARK});for(let i=0;i<3;i++)K.gauge([(-.27+i*.07)*b,.535,.28*b],Z,.027)})}

/* press: four polished columns between a bed and a crown; the ram and its head slide */
function press(K,R,b){const{S,q}=K;shelf(K,.95*b,.62*b);S.stage(.05,.25);K.loft([{o:[-.43*b,.19,0],u:Y,v:Z,a:.09,b:.24*b,e:.02},{o:[.43*b,.19,0],u:Y,v:Z,a:.09,b:.24*b,e:.02}]);K.box(-.27*b,.27*b,.28,.325,-.19*b,.19*b,.008,{c:BARE});if(!q)for(let i=0;i<5;i++)K.box(-.255*b,.255*b,.325,.3275,(-.15+i*.07)*b,(-.14+i*.07)*b,.001,{c:DARK});
 for(const x of[-1,1]){for(const z of[-1,1]){const o=[x*.345*b,0,z*.15*b];S.stage(.2,.5);K.can(add(o,Y,.26),Y,.042*b,.53,16,{c:STEEL});for(const[y,c]of[[.275,BARE],[.755,BARE],[.965,STEEL]])K.turn(add(o,Y,y),Y,[[.03*b,0],[.066*b,0],[.066*b,.03],[.03*b,.03]],6*1.25,{c})}
  S.stage(.25,.5);K.loft([{o:[x*.345*b,.28,0],u:Z,v:X,a:.1*b,b:.03*b,e:.01},{o:[x*.345*b,.52,0],u:Z,v:X,a:.06*b,b:.022*b,e:.008},{o:[x*.345*b,.77,0],u:Z,v:X,a:.1*b,b:.03*b,e:.01}])}
 /* crown with ribs, two accumulators and a walk-round rail */
 S.stage(.5,.75);const c=[[-.47,.06,.2],[-.44,.1,.245],[-.2,.115,.25],[.2,.115,.25],[.44,.1,.245],[.47,.06,.2]];K.loft(c.map(([x,a,z])=>({o:[x*b,.875,0],u:Y,v:Z,a,b:z*b,e:.02})));for(const z of[-1,1]){for(const x of[-.3,-.1,.1,.3])K.box((x-.012)*b,(x+.012)*b,.785,.965,z*.248*b,z*.268*b,.004);K.fine(()=>{K.box(-.075*b,.075*b,.85,.91,z*.25*b,z*.257*b,.002,{c:BRASS})})}
 K.turn([0,.96,0],Y,[[.15*b,0],[.15*b,.03],[.12*b,.035],[.12*b,.1],[.09*b,.125],[1e-4,.13]],26);K.bolts([0,.99,0],Y,.137*b,12,.01,STEEL);
 for(const x of[-.3,.3]){K.can([x*b,.97,-.1*b],Y,.055*b,.12,14,{c:tint(PAINT,.8)});K.pipe([[x*b,1.09,-.1*b],[x*b,1.12,-.1*b],[x*.35*b,1.12,-.05*b],[x*.35*b,1.05,-.03*b]],.016*b,[],{c:BRASS,n:8})}
 S.rg=[0,0,0,3,0,-1,0,.075];S.stage(.6,.8);K.can([0,.56,0],Y,.095*b,.32,22,{c:STEEL});K.turn([0,.545,0],Y,[[.14*b,0],[.14*b,.03],[.11*b,.045],[.09*b,.05]],22,{c:BARE});K.loft([{o:[-.27*b,.5,0],u:Y,v:Z,a:.04,b:.16*b,e:.012},{o:[-.25*b,.5,0],u:Y,v:Z,a:.05,b:.18*b,e:.014},{o:[.25*b,.5,0],u:Y,v:Z,a:.05,b:.18*b,e:.014},{o:[.27*b,.5,0],u:Y,v:Z,a:.04,b:.16*b,e:.012}]);K.box(-.16*b,.16*b,.425,.452,-.12*b,.12*b,.006,{c:BARE});for(const x of[-1,1])for(const z of[-1,1])K.turn([x*.345*b,.47,z*.15*b],Y,[[.043*b,0],[.062*b,0],[.062*b,.06],[.043*b,.06]],14,{c:BRASS}),K.beam([x*.25*b,.5,z*.13*b],[x*.32*b,.5,z*.15*b],.05*b,.05);S.rg=null;
 /* the piece being pressed, still warm */
 K.turn([0,.327,0],Y,[[1e-4,0],[.1*b,0],[.105*b,.012],[.08*b,.028],[1e-4,.03]],18,{c:BARE,g:.35});
 S.stage(.7,.95);for(const z of[-1,1])K.hose([[z*.12*b,.97,.16*b],[z*.2*b,1.04,.24*b],[z*.43*b,.9,.3*b],[z*.46*b,.5,.29*b],[z*.4*b,.2,.23*b]],.014);K.pipe([[.5*b,.1,-.2*b],[.5*b,.88,-.2*b],[.42*b,.88,-.2*b]],.028*b,[[0,.4]],{n:10});
 K.ladder([-.49*b,.1,-.05*b],[-1,0,0],.95);K.rail([[-.45*b,.97,.23*b],[-.15*b,.97,.24*b],[.15*b,.97,.24*b],[.45*b,.97,.23*b]],.11)}

/* three-cylinder engine with a rocker beam and a heavy flywheel */
function engine(K,R,b){const{S,q}=K,fx=.36*b,fy=.5;shelf(K,.94*b,.6*b);S.stage(.05,.35);
 K.post(-.13*b,0,[[.1,.31*b,.21*b],[.14,.3*b,.2*b],[.3,.285*b,.185*b],[.4,.285*b,.185*b],[.42,.3*b,.2*b],[.455,.3*b,.2*b],[.465,.29*b,.19*b]],{e:.022});
 for(const s of[-1,1])for(let i=0;i<3;i++){const x=(-.32+i*.2)*b,z=s*.19*b;K.can([x,.27,z-s*.012],[0,0,s],.07*b,.03,18);K.fine(()=>K.can([x,.27,z+s*.016],[0,0,s],.045*b,.01,14,{c:DARK}));K.bolts([x,.27,z+s*.018],[0,0,s],.059*b,7,.007,STEEL)}
 for(let i=0;i<3;i++){const x=(-.32+i*.2)*b;S.stage(.35+i*.06,.55+i*.06);const pr=[[.088*b,.46],[.088*b,.475]];if(!q)for(let k=0;k<5;k++){const y=.48+k*.03;pr.push([.07*b,y],[.07*b,y+.01],[.09*b,y+.012],[.09*b,y+.024],[.07*b,y+.026])}pr.push([.082*b,.63],[.092*b,.632],[.092*b,.655],[.06*b,.668],[1e-4,.672]);K.turn([x,0,0],Y,q?[[.088*b,.46],[.082*b,.48],[.082*b,.63],[.092*b,.635],[.092*b,.655],[1e-4,.67]]:pr,20);K.bolts([x,.655,0],Y,.078*b,7,.009,STEEL);
  S.stage(.6,.8);S.rg=[x,.46,0,3,0,-1,0,.06];K.can([x,.66,0],Y,.018*b,.15,10,{c:STEEL});K.can([x,.8,0],Y,.034*b,.03,12,{c:BRASS});S.rg=null;if(!q){for(const s of[-1,1])K.can([x+s*.035*b,.66,-.05*b],Y,.011,.05,7,{c:BRASS});K.turn([x,.67,.055*b],Y,[[.006,0],[.006,.02],[.016,.03],[.016,.055],[1e-4,.066]],8,{c:BRASS,sm:true})}
  K.pipe([[x,.56,-.085*b],[x,.56,-.19*b],[x,.69,-.2*b]],.018*b,[],{n:8})}
 S.stage(.5,.7);K.pipe([[.17*b,.7,-.2*b],[-.42*b,.7,-.2*b],[-.42*b,.965,-.2*b],[-.54*b,.985,-.2*b]],.032*b,[[0,.3],[0,.64],[1,.45]],{n:12,rust:1});
 /* rocker shaft on two columns */
 for(const x of[-.43,.19])K.post(x*b,0,[[.46,.02,.03],[.845,.016,.022]],{e:.006});K.can([-.45*b,.855,0],X,.016,.66*b,10,{c:STEEL});for(let i=0;i<3;i++){const x=(-.32+i*.2)*b;K.loft([[-.1,.01],[0,.022],[.1,.01]].map(([z,a])=>({o:[x,.858,z*b],u:X,v:Y,a:.014,b:a,e:.003})),{c:BARE});K.line([[x,.85,.095*b],[x,.47,.15*b]],.006,STEEL,5)}
 /* flywheel: rim with a groove, six curved spokes, hub */
 S.stage(.55,.75);const F=.42,zf=.14*b,o=[fx,fy,zf];S.group(o,[...o,1,0,0,1,1.25],()=>{K.turn(o,Z,q?[[F-.058,-.045],[F,-.042],[F,.042],[F-.058,.045],[F-.058,-.045]]:[[F-.055,-.045],[F-.006,-.045],[F,-.038],[F,-.014],[F-.012,-.01],[F-.012,.01],[F,.014],[F,.038],[F-.006,.045],[F-.055,.045],[F-.06,0],[F-.055,-.045]],46,{sm:false});K.turn(o,Z,[[.03,-.06],[.075,-.06],[.082,-.05],[.082,.05],[.075,.06],[.03,.06]],18,{c:DARK});for(let i=0;i<6;i++){const a=i*1.0472,n=q?q>1?1:2:4;K.loft(Array.from({length:n+1},(_,k)=>{const t=k/n,r=lerp(.07,F-.05,t),h=a+.187*Math.sin(t*3.14159),d=[Math.cos(h),Math.sin(h),0];return{o:add(o,d,r),u:cross(Z,d),v:Z,a:lerp(.03,.021,t),b:.018,e:.007}}))}K.bolts(add(o,Z,.06),Z,.056,6,.009,STEEL)});
 K.can([fx,fy,-.3*b],Z,.032,.6*b,14,{c:STEEL});for(const z of[-.2,.235]){K.post(fx,z*b,[[.1,.085*b,.028*b],[.3,.05*b,.028*b],[.47,.045*b,.028*b],[.51,.055*b,.028*b]],{e:.008});K.turn([fx,fy,z*b-.03*b],Z,[[.03,0],[.056*b,0],[.06*b,.006],[.06*b,.054*b],[.056*b,.06*b],[.03,.06*b]],16,{c:BRASS})}
 K.turn([fx,fy,-.34*b],Z,[[.03,-.01],[.16,-.01],[.165,0],[.165,.07],[.16,.08],[.03,.08]],26,{c:DARK});
 S.group([fx,fy,-.1*b],[fx,fy,-.1*b,1,0,0,1,1.25],()=>K.post(fx,-.1*b,[[fy-.06,.035,.025],[fy+.13,.025,.02]],{c:BARE,e:.008}));K.ram([-.04*b,.3,-.1*b],[fx,fy,-.1*b],.02,.3);
 /* governor and rail */
 S.stage(.7,.9);K.can([.2*b,.46,.12*b],Y,.012,.24,8,{c:BRASS});K.fine(()=>{for(const s of[-1,1]){K.line([[.2*b,.69,.12*b],[.2*b+s*.055,.6,.12*b]],.005,BRASS);K.ball([.2*b+s*.058,.59,.12*b],.021,{c:BRASS,seg:9})}K.ball([.2*b,.71,.12*b],.014,{c:BRASS,seg:8})});K.rail([-.44,-.22,0].map(x=>[x*b,.1,.28*b]),.2)}

/* robot arm: the turret, two limbs and the hand swing together */
function arm(K,R,b){const{S,q}=K,x0=-.15*b;shelf(K,.95*b,.62*b);S.stage(.05,.3);K.turn([x0,.1,0],Y,[[.3*b,0],[.3*b,.03],[.25*b,.05],[.22*b,.2],[.225*b,.33],[.25*b,.36],[.25*b,.4],[1e-4,.4]],28);K.bolts([x0,.13,0],Y,.276*b,14,.012,STEEL);K.fine(()=>{K.box(x0-.06*b,x0+.06*b,.2,.3,.2*b,.235*b,.006,{c:DARK});K.can([x0,.25,.235*b],Z,.02,.006,10,{c:RED,g:.5})});
 /* the bench and the part it was welding */
 K.post(.33*b,.02*b,[[.1,.09*b,.11*b],[.27,.08*b,.1*b],[.28,.11*b,.13*b],[.305,.11*b,.13*b]]);K.turn([.33*b,.305,.02*b],Y,[[.055*b,0],[.055*b,.035],[.03*b,.045],[.03*b,0]],14,{c:STEEL});
 S.stage(.35,.5);const rg=[x0,0,0,2,0,1,0,.65];S.rg=rg;K.turn([x0,.5,0],Y,[[.215*b,0],[.215*b,.035],[.185*b,.05],[.17*b,.1],[1e-4,.1]],26,{c:DARK});
 const p=[[x0,.66,0]];for(const[dx,dy,dz]of[[.12,.34,0],[.46,.02,.05],[.1,-.25,.02]])p.push(add(p[p.length-1],[dx*b,dy,dz]));const z=[.085,.07,.05];
 for(const s of[-1,1])K.loft([{o:[x0,.57,s*.115*b],u:X,v:Z,a:.11*b,b:.025*b,e:.01},{o:[x0,.66,s*.115*b],u:X,v:Z,a:.085*b,b:.025*b,e:.01},{o:[x0,.72,s*.115*b],u:X,v:Z,a:.04*b,b:.025*b,e:.01}]);
 const joint=(o,r,w,i)=>{K.turn(add(o,Z,-w),Z,[[1e-4,0],[r*.8,0],[r,.012],[r,w*2-.012],[r*.8,w*2],[1e-4,w*2]],22);K.turn(add(o,Z,w),Z,[[r*.66,0],[r*.66,.05],[r*.5,.065],[1e-4,.066]],16,{c:DARK});K.bolts(add(o,Z,w),Z,r*.78,7,.008,STEEL)};
 S.stage(.5,.6);joint(p[0],.095*b,.1*b);
 const limb=(a,c,W,H,n)=>{const d=nrm(add(c,a,-1)),u=nrm(cross(Z,d)),L=[[0,1],[.18,1.12],[.5,.8],[.85,.72],[1,.78]];K.loft(L.map(([t,k])=>({o:P2(a,c,t),u,v:cross(d,u),a:H*k,b:W*k,e:.012})));if(!q)for(const s of[-1,1])K.loft([.25,.5,.75].map((t,i)=>({o:add(P2(a,c,t),Z,s*W*.84),u,v:cross(d,u),a:H*.42,b:.006,e:.002})),{c:tint(PAINT,.75)})};
 S.stage(.6,.7);limb(p[0],p[1],.055*b,.075*b);S.stage(.68,.76);joint(p[1],.08*b,.085*b);S.stage(.74,.84);limb(p[1],p[2],.045*b,.058*b);K.can(add(p[1],[-.17*b,.02,0]),X,.05*b,.13*b,14,{c:DARK});S.stage(.82,.88);joint(p[2],.06*b,.065*b);K.ram(add(p[0],[.1*b,-.01,-.09*b]),P2(p[0],p[1],.75),.022*b);
 S.stage(.88,.95);const h=p[3],d=nrm(add(h,p[2],-1));K.can(p[2],d,.036*b,.15,14);K.turn(add(h,d,-.1),d,[[.02,0],[.06*b,0],[.06*b,.03],[.045*b,.035],[.045*b,.06],[.02,.06]],16,{c:BARE});for(const s of[-1,1])K.loft([{o:add(add(h,d,-.045),Z,s*.018*b),u:X,v:Z,a:.014,b:.01,e:.003},{o:add(add(h,d,.005),Z,s*.045*b),u:X,v:Z,a:.014,b:.009,e:.003},{o:add(add(h,d,.06),Z,s*.02*b),u:X,v:Z,a:.01,b:.007,e:.003}],{c:STEEL});K.lamp(add(h,d,-.03),.012,.8);
 K.hose([[x0-.13*b,.56,.06*b],[x0-.17*b,.8,.09*b],add(p[1],[-.1*b,.1,.1*b]),add(P2(p[1],p[2],.4),[0,.1,.07*b]),add(p[2],[.02,.07,.07*b]),add(p[2],[.07*b,-.08,.05*b])],.015);S.rg=null;
 S.stage(.7,.9);S.some(1,()=>K.rail([[-.46*b,.1,.28*b],[-.15*b,.1,.29*b],[.16*b,.1,.28*b]],.24));K.pipe([[-.44*b,.1,-.2*b],[-.44*b,.36,-.2*b],[x0-.18*b,.36,-.1*b]],.022*b,[[0,.5]],{n:9})}

/* ---- excavator ---- */
export function digger(R,s,lv,el){const K=kit(+lv||0,{el,r:1.7}),{S,q}=K,w=.36;
 for(const sg of[-1,1]){const z=.25*sg,out=z+sg*.075,D=[0,0,sg];S.stage(.02,.14);
  /* side frame, sprocket, idler, rollers */
  K.box(-w+.03,w-.03,.075,.165,z-.035,z+.035,.014);K.box(-.2,.2,.1,.175,z,z-sg*.16,.012,{c:DARK});
  K.can([-w,.115,out-sg*.11],D,.07,.085,14,{c:DARK});K.can([-w,.115,out-sg*.03],D,.042,.03,12);K.bolts([-w,.115,out],D,.029,5,.007,STEEL);if(!q)for(let i=0;i<11;i++){const a=i/11*TAU,d=[Math.cos(a),Math.sin(a),0];K.loft([[.064,.013],[.088,.006]].map(([r,k])=>({o:add([-w,.115,z],d,r),u:cross(Z,d),v:Z,a:k,b:.015,e:.003})),{c:BARE})}
  K.can([w,.115,out-sg*.11],D,.08,.085,14,{c:DARK});K.can([w,.115,out-sg*.03],D,.034,.025,10);for(let i=0;i<6;i++){const x=-.235+i*.094;K.can([x,.055,out-sg*.11],D,.031,.09,9,{c:DARK});if(!q)K.can([x,.055,out-sg*.025],D,.014,.018,7,{c:BARE})}
  for(const x of[-.13,.13])K.can([x,.187,out-sg*.1],D,.02,.06,7,{c:DARK});
  /* the belt: shoes with a raised bar, hanging a little on top. Seen from far it is one band */
  const r=.1,per=4*w+TAU*r,n=[34,22,14][q],at=t=>{t=((t%1)+1)%1*per;if(t<2*w)return[-w+t,.215-.011*Math.sin(t/(2*w)*TAU)**2];t-=2*w;if(t<3.14159*r){const a=1.5708-t/r;return[w+Math.cos(a)*r,.115+Math.sin(a)*r]}t-=3.14159*r;if(t<2*w)return[w-t,.015];t-=2*w;const a=-1.5708-t/r;return[-w+Math.cos(a)*r,.115+Math.sin(a)*r]};
  S.stage(.14,.3);for(let i=0;i<n;i++){const a=at((i+(q?0:.07))/n),b=at((i+(q?1:.93))/n),d=nrm([b[0]-a[0],b[1]-a[1],0]),u=cross(Z,d),c=tint(BARE,.55);S.part([a[0],a[1],z],()=>{const P=[-1,1].flatMap(y=>[a,b].map(p=>[-1,1].map(k=>[p[0]+u[0]*.0085*y,p[1]+u[1]*.0085*y,z+k*.076]))),[A,B,C,E]=P;K.f([C[1],C[0],E[0],E[1]].reverse(),{c});K.f([A[1],A[0],B[0],B[1]],{c});if(q<2)for(const k of[0,1]){const F=[A[k],B[k],E[k],C[k]];K.f(k?F:F.reverse(),{c:tint(BARE,.8)})}if(!q){const m=[(a[0]+b[0])/2,(a[1]+b[1])/2],h=(e,y)=>[m[0]+d[0]*e+u[0]*y,m[1]+d[1]*e+u[1]*y];for(const[e0,y0,e1,y1]of[[-.005,.008,-.003,.022],[-.003,.022,.003,.022],[.003,.022,.005,.008]]){const g=h(e0,y0),f=h(e1,y1);K.f([[...g,z+.074],[...f,z+.074],[...f,z-.074],[...g,z-.074]].reverse(),{c:BARE})}}})}}
 S.stage(.25,.3);K.can([0,.165,0],Y,.15,.05,22,{c:DARK});
 S.rg=[0,0,0,2,0,1,0,.32];K.can([0,.21,0],Y,.165,.03,22,{c:BARE});
 /* deck, engine housing with a rounded counterweight */
 S.stage(.28,.5);K.box(-.34,.235,.238,.272,-.235,.235,.01,{c:DARK});const sec=(x,y0,y1,b,e)=>({o:[x,(y0+y1)/2,0],u:Y,v:Z,a:(y1-y0)/2,b,e});
 K.loft([sec(-.455,.31,.42,.15,.03),sec(-.44,.275,.45,.19,.034),sec(-.41,.255,.47,.22,.036),sec(-.34,.25,.478,.235,.036),sec(-.325,.25,.478,.235,.036)]);K.loft([sec(-.318,.275,.5,.222,.022),sec(-.3,.275,.515,.228,.026),sec(-.08,.275,.505,.228,.026),sec(-.06,.275,.49,.222,.022)]);
 K.box(-.05,.09,.275,.4,.1,.228,.012);K.box(-.05,.06,.275,.44,-.02,.03,.008);
 K.fine(()=>{for(const sg of[-1,1]){const z=sg*.2285;if(!q)for(let i=0;i<7;i++)K.box(-.285,-.2,.335+i*.018,.345+i*.018,z,z+sg*.007,.003,{c:DARK});else K.box(-.285,-.2,.335,.453,z,z+sg*.005,.003,{c:tint(PAINT,.45)});if(!q){for(const x of[-.19,-.085])K.box(x,x+.004,.29,.47,z-sg*.001,z+sg*.0025,.001,{c:DARK});K.box(-.115,-.1,.375,.383,z,z+sg*.012,.003,{c:STEEL})}for(const[x,y]of[[-.172,.3],[-.172,.46],[-.095,.3],[-.095,.46]])K.bolt([x,y,z],[0,0,sg],.007)}for(let i=0;i<4;i++)K.bolt([-.455,.335+(i>>1)*.055,(i%2?1:-1)*.1],[-1,0,0],.01,DARK)});
 K.can([-.24,.505,.13],Y,.026,.09,10,{c:DARK});K.pipe([[-.24,.59,.13],[-.24,.65,.13],[-.275,.67,.13]],.015,[],{c:BARE,n:8});K.can([-.15,.505,-.16],Y,.03,.035,12,{c:DARK});
 /* cab: posts, roof with visor, glass, door, mirror, lights */
 S.stage(.35,.75);const x0=-.045,x1=.215,y0=.275,y1=.715,z0=-.232,z1=-.04,T=.011;K.box(x0,x1,y0,y0+.05,z0,z1,.008);const post=(a,b,z)=>K.beam([a,y0+.04,z],[b,y1,z],.022,.022);for(const z of[z0+T,z1-T]){post(x1-T,x1-.045,z);post(x0+T,x0+T,z);if(q<2)post(x0+.1,x0+.1,z)}
 const cz=(z0+z1)/2;K.loft([sec(x0-.014,y1-.004,y1+.02,.096,.008),sec(x0,y1-.008,y1+.03,.104,.01),sec(x1-.03,y1-.008,y1+.03,.104,.01),sec(x1+.035,y1-.006,y1+.014,.1,.006)].map(p=>({...p,o:[p.o[0],p.o[1],cz]})));
 {const w0=S.w0,w1=S.w1;S.stage(.84,.9);S.part([(x0+x1)/2,y1,(z0+z1)/2],()=>{const i=.006,G={c:GLASS,g:.07},a=z0+i*2,b=z1-i*2;K.f([[x1-i,y0+.05,b],[x1-i,y0+.05,a],[x1-.042,y1,a],[x1-.042,y1,b]],G);K.f([[x0+i,y0+.18,z0+T],[x0+i,y0+.18,z1-T],[x0+i,y1,z1-T],[x0+i,y1,z0+T]],G);for(const[z,f]of[[z1-i,0],[z0+i,1]]){const P=[[x0+T,y0+.05,z],[x1-T,y0+.05,z],[x1-.045,y1,z],[x0+T,y1,z]];K.f(f?P.reverse():P,G)}});S.stage(w0,w1)}
 for(const z of[z0+.003,z1-.003]){K.box(x0+.01,x0+.098,y0+.045,y0+.2,z-.006,z+.006,.003);K.box(x0+.112,x1-.02,y0+.045,y0+.1,z-.006,z+.006,.003)}
 K.fine(()=>{K.rod([x0+.115,y0+.19,z0-.012],[x0+.115,y0+.29,z0-.012],.005,DARK);K.rod([x1+.001,y0+.1,z0+.05],[x1-.03,y0+.34,z0+.1],.0035,RUB);K.rod([x1-.02,y0+.26,z0],[x1+.03,y0+.28,z0-.045],.004,DARK);K.box(x1+.02,x1+.032,y0+.23,y0+.33,z0-.075,z0-.035,.004,{c:DARK})});for(const z of[z0+.035,z1-.035]){K.can([x1+.02,y1+.034,z],X,.017,.022,10,{c:DARK});K.lamp([x1+.045,y1+.034,z],.012)}K.can([x0+.05,y1+.03,z1-.05],Y,.016,.03,10,{c:RED,g:.35});
 K.rail([[-.3,.5,.21],[-.1,.5,.21]],.08,.0055,DARK);K.box(.1,.2,.225,.235,.15,.235,.003,{c:DARK});
 /* arm: curved boom, stick, rams, hoses */
 const L=s.reach,A=[.13,.34,.06],B=[.42*L+.1,.95*(.75+.25*s.raise)+.1*s.raise,.06],C=[.98*L+.05,.5+.32*s.raise,.06],m=add(add(A,B).map(v=>v/2),[-.11,.16,0]);m[2]=.06;const bz=t=>[0,1,2].map(i=>(1-t)**2*A[i]+2*t*(1-t)*m[i]+t*t*B[i]),bd=t=>nrm([0,1,2].map(i=>2*(1-t)*(m[i]-A[i])+2*t*(B[i]-m[i]))),on=(t,k,z=0)=>add(add(bz(t),cross(Z,bd(t)),k),Z,z),hb=t=>lerp(.034,.066,Math.sin(Math.PI*t**.9)**.8);
 S.stage(.55,.7);const nb=[10,5,3][q];K.loft(Array.from({length:nb+1},(_,i)=>{const t=i/nb;return{o:bz(t),u:cross(Z,bd(t)),v:Z,a:hb(t),b:.036,e:.008}}));
 for(const sg of[-1,1]){if(!q)for(const[a,b]of[[.12,.44],[.56,.9]])K.loft([a,(a+b)/2,b].map(t=>({o:on(t,0,sg*.0375),u:cross(Z,bd(t)),v:Z,a:hb(t)*.56,b:.003,e:.002})),{c:tint(PAINT,1.1)});K.loft([[.06,.3,.03],[.15,.33,.055],[.175,.335,.04]].map(([x,y,a])=>({o:[x,y,.06+sg*.056],u:Y,v:Z,a,b:.012,e:.004})));K.ram([.2,.285,.06+sg*.062],on(.47,-.02,sg*.062),.021,.55)}
 K.box(.13,.225,.262,.31,-.02,.14,.008);K.pin(A,.03,.15);K.pin(on(.47,-.02),.016,.15);
 const dS=nrm(add(C,B,-1)),uS=cross(Z,dS),ls=Math.hypot(...add(C,B,-1)),st=(t,k,z=0)=>add(add(add(B,dS,t*ls),uS,k),Z,z);
 S.stage(.72,.8);K.loft([[-.13/ls,.03],[-.03,.055],[.1,.056],[.55,.042],[1,.027]].map(([t,a])=>({o:st(t,t<0?.018:.01),u:uS,v:Z,a,b:.029,e:.007})));for(const sg of[-1,1])K.loft([{o:add(on(.93,0),Z,sg*.043),u:cross(Z,bd(1)),v:Z,a:.045,b:.007,e:.003},{o:add(add(B,bd(1),.035),Z,sg*.043),u:cross(Z,bd(1)),v:Z,a:.026,b:.007,e:.003}]);K.pin(B,.024,.118);K.pin(C,.02,.12);
 for(const[a,b]of[[.46,.52]])K.loft([a,b].map(t=>({o:on(t,.07),u:cross(Z,bd(t)),v:Z,a:.03,b:.02,e:.004})));K.ram(on(.5,.085),st(-.11/ls,.045),.02,.55);const k1=st(.86,.092);K.ram(st(.1,.082),k1,.017,.56);K.loft([.05,.14].map(t=>({o:st(t,.06),u:uS,v:Z,a:.026,b:.018,e:.004})));for(const z of[-.034,.034]){K.rod(add(k1,Z,z),st(.86,0,z),.009,DARK);K.rod(add(k1,Z,z),add(C,[.085,.028,z]),.009,DARK)}
 S.stage(.82,.9);for(const z of[-.014,.014]){K.hose([[.1,.3,.06+z],on(.1,hb(.1)+.016,z),on(.28,hb(.28)+.011,z),on(.45,hb(.45)+.03,z+.03*Math.sign(z))],.0065);K.hose([on(.6,hb(.6)+.008,z*1.5),on(.85,hb(.85)+.01,z*1.5),add(st(-.02,.1),Z,z*2),st(.1,.075,z*2.2)],.006)}
 /* bucket: a rolled shell with cheeks, lip, teeth and wear strips */
 S.stage(.84,.92);const pr=[[-.045,.012],[.02,.034],[.09,.03],[.15,-.005],[.19,-.065],[.198,-.13],[.172,-.19],[.118,-.23],[.04,-.243],[-.07,-.236]],W=.115,at=(p,z)=>add(C,[p[0],p[1]-.02,z]),F=q>1?pr.filter((_,i)=>i%3==0):pr,bc=tint(PAINT,.62);
 for(const[o,c]of[[0,bc],[.009,DARK]])K.grid(F.length-1,1,(i,j)=>{const a=F[Math.max(0,i-1)],b=F[Math.min(F.length-1,i+1)],n=nrm([b[1]-a[1],a[0]-b[0],0]);return at([F[i][0]+n[0]*o,F[i][1]+n[1]*o],(j*2-1)*W)},{c,rust:1,out:o?add(C,[.6,-.1,.06]):at([.06,-.1],0)});
 for(const sg of[-1,1]){const P=F.map(p=>at(p,sg*W)),I=F.map(p=>at(p,sg*(W-.009)));S.part(P[0],()=>{K.f(sg<0?P:[...P].reverse(),{c:bc,rust:1});K.f(sg<0?[...I].reverse():I,{c:DARK});const a=P[0],b=P[P.length-1],c=I[0],d=I[I.length-1];K.f(sg>0?[a,c,d,b]:[b,d,c,a],{c:STEEL})});K.beam(at([-.064,-.225],sg*(W+.004)),at([-.052,-.03],sg*(W+.004)),.012,.03,{c:BARE})}
 K.box(C[0]-.088,C[0]-.05,C[1]-.266,C[1]-.25,C[2]-W-.004,C[2]+W+.004,.004,{c:BARE});for(let i=0;i<5;i++){const z=-W*.86+i*W*.43,o=at([-.06,-.237],z),d=nrm([-1,-.1,0]),u=cross(Z,d);K.loft([[0,.017,.015],[.035,.015,.013],[.085,.003,.009]].map(([t,a,b])=>({o:add(o,d,t),u,v:Z,a,b,e:.002})),{c:STEEL})}
 for(const z of[-.042,.042])K.loft([{o:add(C,[-.02,-.005,z]),u:Y,v:Z,a:.03,b:.009,e:.003},{o:add(C,[.1,.022,z]),u:Y,v:Z,a:.026,b:.009,e:.003}]);K.pin(add(C,[.085,.028,0]),.014,.11);S.rg=null;
 return S.end()}

/* ---- gears: cut teeth, a rim on tapered spokes, a keyed hub, and a stand that carries the shaft ---- */
export function gears(R,s,lv,el){const K=kit(+lv||0,{el,uv:.55,r:2.6,mud:.5}),{S,q}=K,n=Math.round(s.count);let x=0;
 for(let i=0;i<n;i++){const r=i?.24+R()*.2:.5,te=Math.max(8,Math.round(s.teeth*(r/.5))),a=(R()-.5)*.5,lean=s.lean*(.3+R()*.8),U=[Math.cos(a),0,Math.sin(a)],V=nrm([-Math.sin(a)*lean,1,Math.cos(a)*lean]),N=nrm(cross(U,V)),o=[x,r*(i?.86:.8),i*.17*(i%2?1:-1)],th=.05*s.thick,sp=3+(R()*4|0),foot=.13*r;
  const P=(h,k,z)=>add(add(add(o,U,Math.cos(h)*k),V,Math.sin(h)*k),N,z);S.stage(.25+i*.1,.45+i*.1);
  S.group(o,[...o,1,...N,(i%2?-.16:.16)/r],()=>{
   /* rim and teeth: each tooth is a wedge with sloped sides */
   const f=(Q,c=PAINT)=>K.f(Q,{c}),nt=q>1?Math.ceil(te/(q>2?4:2)):te,b=r-foot,inn=r*.7,e=q?0:th*.16;for(let k=0;k<nt;k++){const A=t=>(k+t)/nt*TAU,g=[0,.13,.25,.55,.67,1],rr=[b,b,r,r,b,b],sh=.92+.12*(k%2);for(let j=0;j<5;j++){if(q>1&&j==0)continue;const a0=A(q>1&&j==1?0:g[j]),a1=A(g[j+1]),r0=rr[j],r1=rr[j+1];f([P(a0,r0,-th),P(a1,r1,-th),P(a1,r1,th),P(a0,r0,th)],tint(PAINT,j==2?1.25:sh));for(const z of[-1,1]){const F=[P(a0,inn,z*th),P(a1,inn,z*th),P(a1,r1,z*th),P(a0,r0,z*th)];f(z<0?F:F.reverse(),tint(PAINT,sh))}}
    f([P(A(1),inn,-th),P(A(0),inn,-th),P(A(0),inn,th),P(A(1),inn,th)],tint(PAINT,.7));if(!q)for(const z of[-1,1]){/* a raised lip inside the teeth */const L=[[b*.985,0],[b*.97,th*.18],[b*.9,th*.18],[b*.885,0]];for(let j=0;j<3;j++){const F=[P(A(0),L[j+1][0],z*(th+L[j+1][1])),P(A(1),L[j+1][0],z*(th+L[j+1][1])),P(A(1),L[j][0],z*(th+L[j][1])),P(A(0),L[j][0],z*(th+L[j][1]))];f(z<0?F:F.reverse(),tint(PAINT,1.1))}}}
   /* hub and spokes with a rib down the middle */
   K.turn(add(o,N,-th*1.7),N,[[r*.07,0],[r*.17,0],[r*.2,th*.3],[r*.2,th*3.1],[r*.17,th*3.4],[r*.07,th*3.4]],20,{rust:1});for(const z of[-1,1])K.bolts(add(o,N,z*th*1.7),N.map(v=>v*z),r*.135,6,r*.022,STEEL);
   for(let k=0;k<sp;k++){const h=k/sp*TAU+.3,d=add(U.map(v=>v*Math.cos(h)),V,Math.sin(h)),u=cross(N,d),at=(t,w,z)=>({o:add(o,d,t*r),u,v:N,a:r*w,b:z,e:.006});K.loft([at(.17,.085,th*.62),at(.45,.05,th*.5),at(.72,.07,th*.62)]);if(!q)K.loft([at(.2,.016,th*.95),at(.45,.013,th*.8),at(.7,.016,th*.95)],{c:tint(PAINT,1.1)})}});
  /* shaft and stand */
  S.stage(.05,.3);const w=th*1.7+.09;K.can(add(o,N,-w-.05),N,r*.072,w*2+.1,12,{c:STEEL});for(const z of[-1,1]){const c=add(o,N,z*w);K.turn(add(c,N,-.03),N,[[r*.07,0],[r*.13,0],[r*.14,.01],[r*.14,.05],[r*.13,.06],[r*.07,.06]],14,{c:BRASS});for(const k of[-1,1]){const f=[c[0]+U[0]*k*r*.3+N[0]*z*.05,0,c[2]+U[2]*k*r*.3+N[2]*z*.05];K.beam(add(c,Y,-r*.05),f,.045,.06,{c:tint(PAINT,.8)});K.slab(f[0],f[2],0,.018,.13,.11,.006,{c:DARK})}K.beam(add(c,add(U.map(v=>v*-r*.17),Y,-o[1]*.55)),add(c,add(U.map(v=>v*r*.17),Y,-o[1]*.55)),.03,.03,{c:tint(PAINT,.8)})}
  x+=(r+.27)*(i%2?-1.6:1)}
 return S.end()}

/* ---- boiler: standing on legs, or on its side in saddles ---- */
export function tank(R,s,lv,el){const K=kit(+lv||0,{el,r:1.6}),{S,q}=K,lying=s.lying>.5,r=.3*s.girth,seg=[36,18,10][q];
 /* shell along an axis: domed ends, overlapping plates, rust that runs from the seams */
 const shell=(at,len,dome,nP,low)=>{const pl=Array.from({length:nP+1},(_,i)=>i/nP*len),pr=[],m=[6,3,2,2][q];for(let i=0;i<=m;i++){const t=i/m*1.5708;pr.push([Math.sin(t)*r+1e-4,-Math.cos(t)*dome])}for(let j=0;j<nP;j++){const k=j%2?0:.006;if(q)pr.push([r+.003,pl[j+1]]);else pr.push([r+k,pl[j]+.004],[r+k,(pl[j]+pl[j+1])/2],[r+k,pl[j+1]-.002])}for(let i=1;i<=m;i++){const t=i/m*1.5708;pr.push([Math.cos(t)*r+1e-4,len+Math.sin(t)*dome])}
  S.part(at(0,0,0),()=>{const rows=pr.map(([k,y],i)=>{const a=pr[Math.max(0,i-1)],c=pr[Math.min(pr.length-1,i+1)],nr=nrm([c[1]-a[1],a[0]-c[0],0]),row=[];for(let j=0;j<=seg;j++){const h=j/seg*TAU,p=at(h,k,y),n=nrm(add(at(h,nr[0],nr[1]),at(h,0,0),-1)),fall=lying?clamp(.9-p[1]*1.1):Math.max(0,...pl.map(v=>v>=y-.01?Math.exp((y-v)*7):0)),run=clamp((vn((j%seg)/seg*20+3,lying?y*16:2)*1.6-.55)*fall+.5*sstep(low+.1,low-.02,p[1]));row.push(S.v(p,n,lerp(.66,.98,Math.abs((j/seg*4)%2-1)),.4+y*(lying?.95:.25),tint(mat([lerp(1,.62,run),lerp(1,.34,run),lerp(1,.22,run)],1),lerp(.66,1,sstep(0,.7,p[1])))))}return row});for(let i=1;i<rows.length;i++)for(let j=0;j<seg;j++){const Q=[rows[i-1][j],rows[i][j],rows[i][j+1],rows[i-1][j+1]];S.quad(...(lying?Q.reverse():Q))}});return pl};
 const band=(o,ax,w=.014)=>{K.turn(add(o,ax,-w),ax,[[r-.01,0],[r+.014,0],[r+.014,w*2],[r-.01,w*2]],45,{c:tint(PAINT,.9)});K.bolts(o,ax,r+.014,0,.006);if(!q){const f=side(ax),b=cross(ax,f);for(let k=0;k<26;k++){const a=(k+.5)/26*TAU,d=add(f.map(v=>v*Math.cos(a)),b,Math.sin(a));K.bolt(add(o,d,r+.0135),d,.008)}}};
 if(lying){const y=r+.14,l=.62*s.long,at=(h,k,t)=>[-l+t,y+Math.cos(h)*k,Math.sin(h)*k];S.stage(.15,.45);const pl=shell(at,l*2,.1,4,y-r);S.stage(.35,.6);for(const t of pl)band([-l+t,y,0],X);
  /* saddles on footings, hoops over the top */
  S.stage(.02,.15);for(const x of[-.6,.6]){const n=q?4:9;K.slab(x*l,0,0,.03,.17,r*2.1,.01,{c:DARK});S.part([x*l,0,0],()=>{const A=[];for(let i=0;i<=n;i++){const a=Math.PI+(.14+.72*i/n)*Math.PI;A.push([Math.cos(a)*(r+.01),y+Math.sin(a)*(r+.01)])}for(const k of[-1,1])for(let i=0;i<n;i++){const F=[[x*l+k*.045,.03,A[i][0]],[x*l+k*.045,.03,A[i+1][0]],[x*l+k*.045,A[i+1][1],A[i+1][0]],[x*l+k*.045,A[i][1],A[i][0]]];K.f(k<0?F:F.reverse())}for(const i of[0,n]){const F=[[x*l-.045,.03,A[i][0]],[x*l+.045,.03,A[i][0]],[x*l+.045,A[i][1],A[i][0]],[x*l-.045,A[i][1],A[i][0]]];K.f(i?F:F.reverse())}});for(const z of[-1,1])K.loft([{o:[x*l,.03,z*r*.5],u:X,v:Z,a:.07,b:.01,e:.003},{o:[x*l,y-r*.8,z*r*.5],u:X,v:Z,a:.05,b:.01,e:.003}])}
  /* dome, stack with a cowl, safety valves */
  S.stage(.55,.85);K.turn([l*.3,y+r*.93,0],Y,[[r*.42,0],[r*.36,.02],[r*.31,.05],[r*.31,.15],[r*.25,.2],[1e-4,.22]],20);K.bolts([l*.3,y+r*.93+.022,0],Y,r*.37,10,.008);K.can([l*.3,y+r*.93+.2,0],Y,.02,.06,8,{c:BRASS});K.turn([-l*.45,y+r*.93,0],Y,[[.085,0],[.07,.03],[.052,.06],[.05,.36],[.07,.38],[.072,.42],[.05,.425]],16,{rust:1});
  /* pipe from the end to the ground, with a valve */
  K.pipe([[l+.06,y,0],[l+.3,y,0],[l+.3,0,0]],.05,[[0,.55],[1,.55]],{n:14,rust:1});K.can([l+.3,0,0],Y,.08,.02,14,{c:DARK});K.can([l+.3,y*.62,0],Z,.03,.1,10);K.wheel([l+.3,y*.62,.12],Z,.055);
  /* furnace front: a door, rivets, gauges */
  const D=[-1,0,0],e=-l-.085;K.can([e+.04,y-.02,0],D,r*.5,.07,24);K.bolts([e-.03,y-.02,0],D,r*.43,10,.01);K.turn([e-.03,y-.02,0],D,[[r*.34,0],[r*.33,.015],[r*.2,.028],[1e-4,.03]],20,{c:DARK});K.rod([e-.065,y-.02-r*.2,r*.24],[e-.065,y-.02+r*.2,r*.24],.008,STEEL);for(let i=0;i<3;i++)K.box(e-.064,e-.058,y-.05+i*.025,y-.04+i*.025,-.05,.05,.001,{c:STEEL,g:.9});
  K.gauge([-l*.15,y+.02,r+.005],Z,.042);K.lamp([-l*.3,y+.05,r+.03],.022);S.some(1,()=>K.ladder([0,0,r+.06],Z,y+r*.75));S.some(2,()=>K.pipe([[-l*.7,y+r*.95,0],[-l*.7,y+r+.12,0],[-l*.7,y+r+.12,-r-.1],[-l*.7,0,-r-.1]],.03,[[2,.5]]));
  return S.end()}
 const b=.2*s.legs,y0=b+.16,y1=.84,seg4=i=>i*1.5708+.78,on=(a,k,y)=>[Math.cos(a)*k,y,Math.sin(a)*k];
 S.stage(.15,.5);const pl=shell((h,k,t)=>[Math.cos(h)*k,y0+t,Math.sin(h)*k],y1-y0,.13,3,y0);S.stage(.35,.65);for(const t of pl)band([0,y0+t,0],Y);
 /* legs on foot plates, with gussets and cross bracing */
 S.stage(.02,.2);for(let i=0;i<4;i++){const a=seg4(i),f=on(a,1,0),t=[-f[2],0,f[0]],P=(y,k,A,B,e=.005)=>({o:on(a,k,y),u:f,v:t,a:A,b:B,e});K.loft([P(.012,r*1.06,.02,.024),P(y0+.12,r+.012,.02,.024)]);K.loft([P(0,r*1.07,.045,.045),P(.014,r*1.07,.045,.045)],{c:DARK});for(const[c,d]of[[1,1],[1,-1],[-1,1],[-1,-1]])K.bolt(add(add(on(a,r*1.07,.014),f,c*.032),t,d*.032),Y,.0085,STEEL);K.loft([P(y0+.02,r+.01,.012,.05,.004),P(y0+.15,r+.01,.012,.05,.004)]);if(b>.06){const c=seg4(i+1);K.rod(on(a,r*1.05,.05),on(c,r*1.03,b+.02),.008,BARE);K.rod(on(c,r*1.05,.05),on(a,r*1.03,b+.02),.008,BARE)}}
 /* fire door, gauges, valves: turned toward the front */
 S.stage(.5,.75);const F0=1.5708,d0=on(F0,1,0),t0=[-d0[2],0,d0[0]],at=(a,o,y)=>add(on(F0,r+o,y),t0,a),yd=lerp(y0,y1,.18);K.can(at(0,-.03,yd),d0,.088,.055,20);K.can(at(0,.02,yd),d0,.07,.018,20,{c:DARK});K.bolts(at(0,.025,yd),d0,.079,8,.008);for(let i=0;i<4;i++)K.loft([-.04,.04].map(k=>({o:add(at(k,.04,yd),Y,-.03+i*.02),u:d0,v:Y,a:.003,b:.005,e:.001})),{c:STEEL,g:.9});K.rod(at(.075,.045,yd-.02),at(.075,.045,yd+.03),.007,STEEL);
 const yg=lerp(y0,y1,.5);for(const[x,y,k]of[[-.05,yg,.036],[.05,yg+.02,.028]]){K.can(at(x,-.01,y),d0,k*.4,.04,8,{c:DARK});K.gauge(at(x,.02,y),d0,k)}K.lamp(at(.0,.02,yg+.1),.024);
 const px=-r-.13;S.stage(.5,.9);K.pipe([[-r*.3,.9,0],[-r*.3,1.07,0],[px,1.07,0],[px,0,0]],.042,[[0,.55],[1,.55],[2,.28],[2,.72]],{n:14,rust:1});K.can([px,0,0],Y,.07,.02,16,{c:DARK});K.can([px,.52,0],Z,.026,.085,10);K.wheel([px,.52,.105],Z,.05);for(const y of[.32,.74]){K.box(px,-r+.01,y-.008,y+.008,-.012,.012,.003,{c:DARK});K.can([px,y-.012,0],Y,.049,.024,14,{c:DARK})}
 K.pipe([[r*.25,.93,-.03],[r*.25,1,-.03]],.03,[[0,.9]]);K.can([r*.25,1,-.03],Y,.02,.06,10,{c:STEEL});K.can([r*.25,1.06,-.03],Y,.032,.014,12,{c:RED});
 const a2=F0-.4,yv=lerp(y0,y1,.06);K.can(on(a2,r-.02,yv),on(a2,1,0),.022,.1,10);K.wheel(on(a2,r+.045,yv+.06),Y,.036);K.can(on(a2,r+.045,yv),Y,.01,.06,7,{c:STEEL});
 /* ladder with a cage on some, a second feed pipe on others */
 S.some(0,()=>{const a=.12,l=(k,o,y)=>add(on(a,r+o,y),[-Math.sin(a),0,Math.cos(a)],k);K.ladder(l(0,.055,0),on(a,1,0),1,.055,.008);for(const y of[y0+.06,y1-.05])for(const k of[-.055,.055])K.rod(l(k,.055,y),l(k,-.005,y),.006,BARE);const n=q?5:9,hoop=y=>Array.from({length:n+1},(_,i)=>{const t=i/n*3.14159;return l(-Math.cos(t)*.075,.055+Math.sin(t)*.1,y)});for(const y of[.45,.63,.81,.98])K.line(hoop(y),.0055,BARE);if(!q)for(const i of[2,5,7])K.rod(hoop(.45)[i],hoop(.98)[i],.004,BARE,4)});
 S.some(1,()=>{const a=-.05,f=on(a,1,0);K.pipe([on(a,r-.02,.7),on(a,r+.12,.7),on(a,r+.12,0)],.034,[[1,.3]],{n:12});K.can(on(a,r+.12,0),Y,.06,.02,12,{c:DARK});K.wheel(add(on(a,r+.12,.42),f,.07),f,.045);K.rod(on(a,r+.12,.42),on(a,r+.19,.42),.01,STEEL)});
 S.some(2,()=>{const a=0;K.can(on(a,r-.03,lerp(y0,y1,.72)),on(a,1,0),.1,.06,20);K.turn(on(a,r+.03,lerp(y0,y1,.72)),on(a,1,0),[[.115,0],[.115,.02],[.08,.03],[1e-4,.034]],20,{c:tint(PAINT,.8)});K.bolts(on(a,r+.05,lerp(y0,y1,.72)),on(a,1,0),.1,8,.009,STEEL)});
 return S.end()}

/* ---- pipework: runs with rounded bends, bolted joints, valves and saddles on a rack ---- */
export function pipes(R,s,lv,el){const K=kit(+lv||0,{el,r:1.8}),{S,q}=K,n=Math.round(s.runs),L=s.long,hs=[];
 for(let i=0;i<n;i++){const r=(.028+R()*.045)*s.girth,z=(i-(n-1)/2)*.15,h=.3+R()*.7,l=.75*L*(.7+R()*.5),P=[[-l,0,z],[-l,h,z]],end=R();let x1=l*.7+.08;if(end<.45)P.push([x1,h,z],[x1,0,z]);else if(end<.75){x1=Math.max(.38*L,l*(.1+R()*.5));P.push([x1,h,z])}else{x1=.05;P.push([x1,h,z],[x1,h,z+.45],[x1,0,z+.45])}
  const t0=.1+i/n*.35;S.stage(t0,t0+.2);K.pipe(P,r,[[0,.5],[1,.18],[1,.6]].concat(P.length>3?[[P.length-2,.45]]:[]),{n:13,rust:i%2,c:tint(PAINT,[1,.82,1.12,.7][i%4])});K.can([-l,0,z],Y,r*1.7,.018,12,{c:DARK});if(P.length>3)K.can([P[P.length-1][0],0,P[P.length-1][2]],Y,r*1.7,.018,12,{c:DARK});else if(end<.75){/* a run that was cut: a blind flange closes it */K.flange([x1,h,z],X,r);K.can([x1+.014,h,z],X,r*1.42,.014,14,{c:BARE})}
  const v=R(),vx=-l*.35;S.stage(.6,.8);if(v<.55){const o=[vx,h,z];K.turn(add(o,X,-.055),X,[[r,0],[r*1.3,.015],[r*1.55,.055],[r*1.3,.095],[r,.11]],14,{sm:true});K.can(add(o,Y,r),Y,r*.6,.05,10);K.can(add(o,Y,r+.04),Y,.01,.075,7,{c:STEEL});S.rg=[vx,h+r+.1,z,2,0,1,0,.9];K.wheel([vx,h+r+.1,z],Y,.065);S.rg=null}else if(v<.8){K.can([vx,h,z],Y,.01,r+.05,7,{c:BRASS});K.gauge([vx,h+r+.07,z-.008],Z,.034)}
  hs.push([l,h,r,z,x1])}
 /* rack: two frames with a saddle under every run that passes */
 S.stage(.02,.3);for(const x of[-.45,.3]){const X0=x*L,w=n*.08+.02;let top=.3;for(const[l,h,r,z,x1]of hs)if(X0>-l+.05&&X0<x1-.03)top=Math.max(top,h-r);for(const z of[-w,w]){K.beam([X0,.012,z],[X0,top+.03,z],.032,.045,{c:tint(PAINT,.75),rust:1});K.slab(X0,z,0,.014,.1,.1,.005,{c:DARK});for(const a of[-1,1])K.bolt([X0+a*.035,.014,z],Y,.009,STEEL)}
  for(const[l,h,r,z,x1]of hs){if(!(X0>-l+.05&&X0<x1-.03))continue;K.beam([X0,h-r-.014,-w],[X0,h-r-.014,w],.026,.026,{c:tint(PAINT,.75)});if(!q){const Q=[];for(let k=0;k<=6;k++){const a=k/6*3.14159;Q.push([X0,h+Math.sin(a)*(r+.004),z+Math.cos(a)*(r+.004)])}K.line([[X0,h-r,z+r+.004],...Q,[X0,h-r,z-r-.004]],.006,STEEL,4)}}
  K.beam([X0,.1,-w],[X0,top,w],.014,.014,{c:BARE})}
 return S.end()}

/* ---- one bay of a ruined hall: portal frame, roof truss, window walls and a roof with holes. Height 1, the path runs through it ---- */
export function hall(R,s,lv,el){const K=kit(+lv||0,{el,k:3,mud:.5,open:1}),{S,q}=K,W=.95*s.wide,H=.68,D=.62*s.bay,ruin=s.ruin,roof=u=>H+(1-H)*(1-Math.abs(u)),LIT=mat([.62,.67,.6],5),OLD=mat([.15,.2,.19],5),CON=mat([.25,.24,.215],4),bar=(a,b,w,h,c=PAINT)=>K.beam(a,b,w,h,{c});
 for(const z of[-D,0]){for(const k of[-1,1]){const x=k*W;S.stage(0,.35);
   /* column: two flanges and a web */
   if(!q){for(const t of[-1,1])bar([x+t*.021,.03,z],[x+t*.021,H,z],.01,.085);bar([x,.03,z],[x,H,z],.034,.012,tint(PAINT,.8))}else bar([x,.03,z],[x,H,z],.05,.085);K.slab(x,z,0,.03,.12,.13,.01,{c:CON});K.slab(x,z,.03,.042,.095,.11,.006,{c:DARK});for(const[a,b]of[[1,1],[1,-1],[-1,1],[-1,-1]])K.bolt([x+a*.038,.042,z+b*.047],Y,.0065,STEEL);S.stage(.3,.5);bar([x*.985,H*.72,z],[x*.85,H*.765,z],.03,.045);bar([x,H*.56,z],[x*.87,H*.74,z],.018,.03);for(let i=0;i<7;i++)for(const t of[-.026,.026])K.bolt([x-k*.0265,.12+i*.075,z+t],[-k,0,0],.0045)}
  S.stage(.35,.6);const n=q>1?6:10;let p=null;for(let i=0;i<=n;i++){const u=i/n*2-1,t=[u*W,roof(u),z],c=[u*W,H,z],l=i%2==(i<=n/2);if(p){bar(p[0],t,.02,.032);bar(p[1],c,.018,.028);bar(l?p[1]:p[0],l?t:c,.01,.015)}if(i&&i<n){bar(c,t,.01,.015);if(!q)for(const[g,y]of[[c,0],[t,-.006]])for(const k of[-1,1]){const P=[[-1,-.7],[1,-.7],[.7,.8],[-.7,.8]].map(([a,b])=>[g[0]+a*.022,g[1]+y+b*.022,z+k*.0165]);K.f(k>0?P:P.reverse());K.bolt([g[0],g[1]+y,z+k*.0165],[0,0,k],.005)}}p=[t,c]}}
 S.stage(.5,.7);const np=q>1?6:12;for(let i=0;i<=12;i++){const u=i/12*2-1,keep=R()>ruin*.2||i==6;if(keep&&i%(12/np)==0)bar([u*W,roof(u)+.018,-D],[u*W,roof(u)+.018,D],.01,.02,tint(PAINT,.85))}
 /* roof: corrugated sheets, some slipped or gone, and glazing beside the ridge. Loose ones rattle in the wind */
 const nx=12,nz=5;for(let i=0;i<nx;i++)for(let k=0;k<nz;k++){const mid=Math.abs((i+.5)/nx*2-1),sky=mid<.34,gone=R()<ruin*(sky?.5:.42),slip=R()<ruin*.25?R()*.05:0,ti=(R()-.5)*slip*1.6,a=.55+.35*R(),ru=R()<.35,h=[R(),R(),R()];if(gone)continue;const P=(a,b)=>{const u=a/nx*2-1;return[u*W+Math.sign(u)*slip*.5,roof(u)+.03-slip*.25+ti*(b-k),-D+b/nz*2*D]};S.stage(.62,.95);const c0=P(i+(i<6?1:0),k+.5);if(slip>.012||(i*7+k*3)%11==0)S.rg=[...c0,2.4,0,0,1,slip>.012?.11:.05];
  if(sky){const A=P(i,k+.03),B=P(i,k+.97),C=P(i+1,k+.97),E=P(i+1,k+.03);S.part(P(i+.5,k+.5),()=>{for(let m=0;m<(q>1?1:3);m++){const l=h[m]<.72;if(!q&&h[m]<ruin*.28)continue;const t0=m/(q>1?1:3),t1=(m+(q>1?1:.94))/(q>1?1:3);K.f([P2(A,B,t0),P2(A,B,t1),P2(E,C,t1),P2(E,C,t0)],{c:l?LIT:OLD,g:l?.34+.2*h[2-m]:.03})}});if(!q)for(const e of[[A,E],[B,C]])K.rod(e[0],e[1],.006,DARK,4)}
  else K.grid(1,q?1:14,(a,b)=>{const p=P(i+a*1.04,k+b/(q?1:14)*1.03);if(!q)p[1]+=.0055*Math.cos(b*3.14159);return p},{out:[0,0,0],c:p=>tint(ru?mat([.75,.42,.3],1):PAINT,a),rust:ru,uv:p=>ru?[p[0]*1.4,p[2]*1.4]:[.8+p[0]*.1,.48+p[2]*.08]});S.rg=null}
 S.stage(.7,.9);K.beam([0,1.038,-D],[0,1.038,D],.036,.018,{c:DARK});
 /* walls: concrete foot, steel windows with single panes, corrugated top, gutter and pipes */
 for(const k of[-1,1]){const x=k*(W+.03),B=(y0,y1,t,e,o)=>K.box(x,x+t*k,y0,y1,-D,D,e,o);S.stage(.15,.4);B(0,.185,.03,.006,{c:CON});B(.185,.2,-.014,.004,{c:tint(CON,1.25)});S.stage(.45,.7);const nc=q?q>1?1:4:60;K.grid(1,nc,(a,b)=>[x+(q?0:.005*Math.cos(b*3.14159)),a?H+.02:.56,-D+b/nc*2*D],{out:[k*9,.5,0],c:p=>tint(PAINT,.5+.25*vn(p[2]*3+5,p[1]*4)),uv:p=>[p[2]*.9,p[1]*.9]});
  for(const y of[.2,.375,.555])bar([x,y,-D],[x,y,D],.012,.018,DARK);const cols=18,rows=8,wy=.355;S.stage(.5,.75);if(q<2){for(let i=0;i<=cols;i++)S.part([x,.2,-D+i/cols*2*D],()=>S.tube([[x,.2,-D+i/cols*2*D],[x,.555,-D+i/cols*2*D]],[1,1].map(()=>i%6?.0036:.009),q?3:4,{c:()=>DARK}));for(let j=1;j<rows;j++)if(j!=4)S.part([x,.2+j/rows*wy,0],()=>S.tube([[x,.2+j/rows*wy,-D],[x,.2+j/rows*wy,D]],[.0032,.0032],q?3:4,{c:()=>DARK}))}
  /* panes: dark, lit, broken or gone. From farther away, neighbors become one */
  const C=[];for(let i=0;i<cols;i++)for(let j=0;j<rows;j++)C.push([R(),vn(i*.5+k*9+20,j*.5)>.42,R(),R()]);const m=[1,2,4,4][q],mc=[1,3,6][q];S.stage(.6,.95);for(let i=0;i<cols;i+=mc)for(let j=0;j<rows;j+=m){const c=C[i*rows+j];let on=0,lit=0,g=0;for(let a=0;a<mc;a++)for(let b=0;b<m;b++){const d=C[(i+a)*rows+j+b];if(d[0]>=ruin*.34){on++;if(d[1]){lit++;g+=.3+.3*d[2]}}}const t=on/(mc*m);if(q?t<.35:!on)continue;const z0=-D+(i+.06)/cols*2*D,z1=-D+(i+mc-.06)/cols*2*D,y0=.2+(j+.06)/rows*wy,y1=.2+(j+m-.06)/rows*wy,o={c:q?mat(P2(OLD,LIT,lit/(on||1)),5):lit?LIT:OLD,g:lit?g/on*(q?.9:1):.03};S.part([x,y0,(z0+z1)/2],()=>K.f(!q&&c[0]<ruin*.34+.1?[[x,y0,z0],[x,y0,z1],[x,lerp(y0,y1,.5+c[3]*.4),z1],[x,lerp(y0,y1,.15),(z0+z1)/2],[x,y1,z0]]:[[x,y0,z0],[x,y0,z1],[x,y1,z1],[x,y1,z0]],o))}
  S.stage(.7,.9);for(const z of[-D*.5,D*.5]){K.line([[x-k*.045,H-.02,z],[x-k*.045,.05,z],[x-k*.07,.02,z]],.011,BARE,7);for(const y of[.15,.4])K.can([x-k*.045,y,z],Y,.0145,.014,8,{c:DARK})}
  bar([k*W*.86,H*.78,-D],[k*W*.86,H*.78,D],.035,.06);if(!q)K.line([[k*W*.93,.6,-D],[k*W*.93,.592,-D/2],[k*W*.93,.6,0],[k*W*.93,.592,D/2],[k*W*.93,.6,D]],.006,RUB,4)}
 /* travelling crane: two ribbed girders on wheels, trolley with drum, ropes, block and hook */
 const cz=-D*.35,cy=H*.84,cx=(R()-.5)*W*.5;if(s.crane>.5){S.stage(.7,.85);S.rg=[0,0,cz,3,0,0,1,D*.8];for(const d of[-.06,.06]){K.box(-W*.88,W*.88,cy,cy+.07,cz+d-.016,cz+d+.016,.004,{c:YEL});if(!q)for(let i=0;i<14;i++){const x=(-.82+i*.126)*W;K.box(x-.003,x+.003,cy+.008,cy+.062,cz+d-.021,cz+d+.021,.001,{c:YEL})}}
  for(const k of[-1,1]){K.box(k*W*.86-.022,k*W*.86+.022,cy-.005,cy+.05,cz-.13,cz+.13,.006,{c:YEL});for(const d of[-.1,.1])K.can([k*W*.86-.014,cy-.003,cz+d],X,.022,.028,12,{c:DARK})}
  S.stage(.82,.95);K.box(cx-.08,cx+.08,cy+.075,cy+.092,cz-.085,cz+.085,.004,{c:DARK});K.turn([cx-.045,cy+.125,cz],X,[[1e-4,0],[.034,0],[.034,.008],[.024,.01],[.024,.08],[.034,.082],[.034,.09],[1e-4,.09]],14,{c:BARE});K.can([cx+.045,cy+.12,cz],X,.026,.055,12);const hy=H*.52;for(const a of[-.012,.012])for(const b of[-.02,.02])K.rod([cx+a,cy+.1,cz+b],[cx+a*.8,hy+.05,cz+b*.5],.0024,RUB,3);K.loft([[0,.016,.024],[.045,.022,.034],[.062,.014,.02]].map(([y,a,b])=>({o:[cx,hy+y,cz],u:Z,v:X,a,b,e:.005})),{c:YEL});const hk=[[cx,hy,cz],[cx,hy-.02,cz]],hn=q?4:8;for(let i=0;i<=hn;i++){const a=1.5708-i/hn*4.3;hk.push([cx+Math.cos(a)*.026,hy-.05+Math.sin(a)*.026,cz])}S.tube(hk,hk.map((_,i)=>.008*(1-.5*clamp(i/hn-.7)*3)),q?4:7,{c:()=>STEEL,cap:true});S.rg=null}
 /* enamel lamps, hanging from the truss */
 for(const u of[-.45,.45]){const o=[u*W,H-.1,D*.3];S.stage(.85,.95);bar([u*W,roof(u),0],[u*W,roof(u),D*.32],.008,.012);S.rg=[u*W,roof(u),D*.3,2.4,.3,0,.95,.16];K.rod([o[0],roof(u),o[2]],[o[0],o[1]+.02,o[2]],.003,RUB,3);K.turn(o,Y,[[.055,-.022],[.05,-.018],[.014,.008],[.012,.024],[1e-4,.026]],18,{sm:true,c:mat([.05,.12,.09],3)});K.turn(add(o,Y,-.004),Y,[[.052,-.02],[.014,.004],[1e-4,.006]],16,{c:STEEL,g:.7});K.turn(add(o,Y,-.014),Y,[[1e-4,-.011],[.011,0],[1e-4,.011]],8,{c:STEEL,g:1,sm:true});S.rg=null}
 const g=S.end(1);g.r=W;return g}
