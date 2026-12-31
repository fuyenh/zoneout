/* Look around by moving the phone.
   Works from how far the phone turned since the last reading, never from a compass heading, so any way of holding it is
   a fine starting point and nothing can jump when the heading wraps, the screen rotates or the app comes back. */
const D=Math.PI/180,clamp=(v,a,b)=>Math.min(b,Math.max(a,v));
const GAIN={yaw:1.5,pitch:1.15,lean:1},MAX={yaw:1.5,pitch:.6,lean:.5};
const STILL=.008,/* a hand is never quite still: this much turning is ignored */SPIKE=.35,/* more than this in one reading is a sensor fault */
  SPEED=6.5,LEAD=.4,/* how eagerly the view follows, and how far it may lag, which sets its top speed */HOME=40;/* seconds to drift back to the path */
export function quat(al,be,ga){const a=al*D/2,b=be*D/2,g=ga*D/2,cz=Math.cos(a),sz=Math.sin(a),cx=Math.cos(b),sx=Math.sin(b),cy=Math.cos(g),sy=Math.sin(g);return[cz*sx*cy-sz*cx*sy,sz*sx*cy+cz*cx*sy,cz*sx*sy+sz*cx*cy,cz*cx*cy-sz*sx*sy]}
/* the turn from p to q, seen from the phone itself: about its short side, its long side and its screen */
export function turned(p,q){const[a,b,c,d]=[-p[0],-p[1],-p[2],p[3]],[x,y,z,w]=q;let i=d*x+a*w+b*z-c*y,j=d*y-a*z+b*w+c*x,k=d*z+a*y-b*x+c*w,r=d*w-a*x-b*y-c*z;if(r<0){i=-i;j=-j;k=-k;r=-r}const s=Math.hypot(i,j,k),m=s<1e-7?2:2*Math.atan2(s,r)/s;return[i*m,j*m,k*m]}
export function makeTilt(){
 let prev=null,at=0,wait=0,yaw=0,pitch=0,lean=0,hx=0,hy=0;const o={x:0,y:0,seen:0,moving:false},vx={v:0},vy={v:0};
 const slack=(h,t)=>t>h+STILL?t-STILL:t<h-STILL?t+STILL:h;
 const ease=(k,s,to,dt)=>{const x=o[k],t=x+clamp(to-x,-LEAD,LEAD),n=x-t,j=s.v+SPEED*n,e=Math.exp(-SPEED*dt);o[k]=t+(n+j*dt)*e;s.v=(s.v-SPEED*j*dt)*e};
 /* a reading. hold: a finger is on the screen and has the view */
 o.read=(al,be,ga,angle,now,hold)=>{if(al==null||be==null||ga==null)return;o.seen=now;const q=quat(al,be,ga),p=prev,gap=now-at;prev=q;at=now;if(!p||gap>700||now<wait||hold)return;
  const[x,y,z]=turned(p,q);if(Math.hypot(x,y,z)>SPIKE+gap*.001)return;const c=Math.cos(angle*D),s=Math.sin(angle*D);
  pitch=clamp(pitch+(x*c-y*s)*GAIN.pitch,-MAX.pitch,MAX.pitch);yaw=clamp(yaw+(x*s+y*c)*GAIN.yaw,-MAX.yaw,MAX.yaw);lean=clamp(lean+z*GAIN.lean,-MAX.lean,MAX.lean)};
 /* once a picture */
 o.step=(dt,hold)=>{if(!hold){const k=Math.exp(-dt/HOME);yaw*=k;pitch*=k;lean*=k}hx=slack(hx,yaw+lean);hy=slack(hy,pitch);ease('x',vx,hx,dt);ease('y',vy,hy,dt);o.moving=Math.abs(vx.v)+Math.abs(vy.v)>.004;if(!o.moving&&!hx&&!hy&&Math.abs(o.x)+Math.abs(o.y)<1e-4)o.x=o.y=0};
 /* the way the phone is held now becomes straight ahead; the view eases there */
 o.center=(now=0)=>{yaw=pitch=lean=hx=hy=0;prev=null;wait=now};
 return o}
