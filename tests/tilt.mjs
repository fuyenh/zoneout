// Moves a pretend phone and checks that the view follows it smoothly. Runs without a browser.
import {makeTilt} from '../site/tilt.js';
const bad=[],ok=(n,v,d='')=>{console.log(`${v?'ok   ':'FAIL '} ${n} ${d}`);if(!v)bad.push(n)},noise=()=>(Math.random()-.5)*.12;
// pose(t) gives alpha, beta, gamma, and maybe the screen's angle, for each moment
function play(pose,secs,{shake=0,spike=0,hold=()=>false,t=makeTilt()}={}){let x=t.x,y=t.y,v=[0,0],jump=0,jolt=0,out=[];for(let i=0;i<secs*60;i++){const now=1000+(play.at=(play.at||0)+1)*1000/60,s=i/60,p=pose(s);if(p)t.read((p[0]+shake*noise()+720)%360,p[1]+shake*noise()+(spike&&i%50==49?spike:0),p[2]+shake*noise(),p[3]||0,now,hold(s));t.step(1/60,hold(s));const a=[t.x-x,t.y-y];jump=Math.max(jump,Math.hypot(...a));jolt=Math.max(jolt,Math.hypot(a[0]-v[0],a[1]-v[1]));v=a;x=t.x;y=t.y;out.push([x,y])}return{t,x,y,jump,jolt,out}}
const f=n=>n.toFixed(4),ramp=(s,to,d=1)=>to*Math.min(1,s/d);
let r=play(()=>[10,50,0],8,{shake:1});ok('a phone held still keeps the view still',Math.max(...r.out.slice(60).map(p=>Math.hypot(...p)))<.02&&r.jump<.0004,`largest step ${f(r.jump)}`);
r=play(s=>[ramp(s,25),50,0],3);ok('turning left looks left',r.x>.2&&Math.abs(r.y)<.2,`${f(r.x)}, ${f(r.y)}`);
r=play(s=>[ramp(s,-25),50,0],3);ok('turning right looks right',r.x<-.2);
r=play(s=>[0,50+ramp(s,15),0],3);ok('raising it looks up',r.y>.15&&Math.abs(r.x)<.02,`${f(r.x)}, ${f(r.y)}`);
r=play(s=>[357+ramp(s,20),50,0],3);ok('passing north does not jump',r.jump<.03,`largest step ${f(r.jump)}`);
r=play(s=>[0,80+ramp(s,20),0],3);ok('passing upright does not jump',r.jump<.03&&r.y>.2,`largest step ${f(r.jump)}`);
r=play(s=>s<1?[0,50,0]:s<4?null:[140,20,30],6);ok('coming back held another way does not move the view',Math.hypot(r.x,r.y)<.01);
{const t=makeTilt();t.read(0,50,0,0,1000);t.read(15,50,0,0,1500);for(let i=0;i<120;i++)t.step(1/60);ok('a short stall does not lose the turn',t.x>.25,f(t.x))}
r=play(()=>[0,50,0],8,{spike:60});ok('a faulty reading is ignored',Math.hypot(r.x,r.y)<.01&&r.jump<.002);
r=play(s=>[ramp(s,60,.15),50,0],3);ok('a sudden flick is eased',r.jump<.03&&r.jolt<.005,`largest step ${f(r.jump)}, change ${f(r.jolt)}`);
r=play(s=>[ramp(s,30),50,0],2,{hold:()=>true});ok('a finger on the screen has the view',Math.hypot(r.x,r.y)<.001);
r=play(s=>[ramp(s,30),50,0],2);{const a=r.x,q=play(()=>[30,50,0],120,{t:r.t});ok('it drifts back to the path, slowly',a>.3&&Math.abs(q.x)<.06&&q.jump<.0005,`largest step ${f(q.jump)}`)}
r=play(s=>[0,ramp(s,0),-50-ramp(s,15),90],3);ok('sideways, raising it looks up',Math.abs(r.y)>.15&&Math.abs(r.x)<.05,`${f(r.x)}, ${f(r.y)}`);
if(bad.length){console.error('\nFAILED: '+bad.join('; '));process.exit(1)}
