/* The world as an instrument. It begins as one sine wave. Every kind of object gets a voice, and sounds when you fly past it.
   The picture is the mixer: weather filters the sound, effects bend it, and the art style decides what it is made of. */
import {rng,clamp,lerp} from './growers.js';
import {makeRoom,placeOf,TRIM} from './places.js';
import {compose,shared,phrase,lean,chordAt,loopOf,clean,cast,LEADS,PH} from './score.js';
const hz=n=>440*2**((n-69)/12);
export const SOUNDS={beat:'Beat',bass:'Bass',pluck:'Pluck',bell:'Bell',pad:'Chords',arp:'Arp',voice:'Voice',horn:'Horn',drum:'Drum',clap:'Clap',hat:'Hi-hat',shake:'Shaker',zap:'Zap',off:'Silent'};
export const WAVES={sine:'Sine',triangle:'Triangle',sawtooth:'Saw',square:'Square'};
export const TONAL=new Set(['bass','pluck','bell','pad','arp','voice','horn']);
/* how many of the 16 steps a voice may use when the music is simple, and when it is full */
const FILL={beat:[4,4],bass:[2,7],pluck:[2,8],bell:[1,4],pad:[1,1],arp:[1,3],voice:[1,3],horn:[1,1],drum:[2,6],clap:[1,3],hat:[3,8],shake:[6,15],zap:[1,2]};
const SCALES=[[0,3,5,7,10],[0,2,4,7,9],[0,2,3,5,7,8,10],[0,2,3,5,7,9,10],[0,2,4,6,7,9,11],[0,1,3,5,7,8,10]];
const spread=(k,n,r)=>Array.from({length:n},(_,i)=>((i+r)*k)%n<k);
/* deal the voices: big, rare things carry the low end and the chords, crowds become rhythm, creatures sing */
export function deal(list,R,names){if(names)return cast(list,names,R);const big=['bass','pad','bell','horn','beat'],mid=['pluck','drum','arp','bell','voice','clap','zap'],many=['hat','shake','arp','pluck'],live=['voice','bell','zap','pluck','arp'],used=new Set,take=a=>{const f=a.filter(x=>!used.has(x)),k=(f.length?f:Object.keys(SOUNDS).filter(x=>x!='off'&&!used.has(x))),v=k.length?k[R()*k.length|0]:a[R()*a.length|0];used.add(v);return v};for(const q of list)if(q.snd)used.add(q.snd.k);const out=list.map(q=>q.snd||{k:take({big,mid,many,live}[q.size]),w:Object.keys(WAVES)[R()*4|0],seed:R()*1e6|0});if(list.length>1&&!out.some(v=>v.k=='bass'||v.k=='pad'))out[0].k=R()<.6?'bass':'pad';return out}

export function makeSound(ctx,dest){
 const G=(v,to)=>{const g=ctx.createGain();g.gain.value=v;if(to)g.connect(to);return g},F=(t,f,q,to)=>{const b=ctx.createBiquadFilter();b.type=t;b.frequency.value=f;b.Q.value=q;if(to)b.connect(to);return b},ramp=(p,v,k=.25)=>p.setTargetAtTime(v,ctx.currentTime,k);
 const end=ctx.createDynamicsCompressor();end.threshold.value=-10;end.knee.value=6;end.ratio.value=12;end.attack.value=.003;end.release.value=.14;const vol=G(.8,dest);end.connect(vol);
 /* everything passes through the place you are in. See places.js */
 const room=makeRoom(ctx,end),lim=room.input;
 const N=ctx.createBuffer(1,ctx.sampleRate*2,ctx.sampleRate),nd=N.getChannelData(0);for(let i=0;i<nd.length;i++)nd[i]=Math.random()*2-1;
 const ir=ctx.createBuffer(2,ctx.sampleRate*3,ctx.sampleRate);for(let c=0;c<2;c++){const d=ir.getChannelData(c);for(let i=0;i<d.length;i++)d[i]=(Math.random()*2-1)*(1-i/d.length)**3}
 /* the chain, in the order the picture is made: matter, damage, air, space */
 const even=G(1,lim),hp=F('highpass',18,.7,even),dull=F('lowpass',18000,1.6,hp),trem=G(1,dull),dry=G(1,trem);
 const bend=ctx.createDelay(.1);bend.delayTime.value=.012;bend.connect(trem);const bendIn=G(0,bend),lfo=ctx.createOscillator(),lfoA=G(0,bend.delayTime);lfo.frequency.value=.7;lfo.connect(lfoA);lfo.start();
 const tl=ctx.createOscillator(),tlA=G(0,trem.gain);tl.type='sine';tl.frequency.value=4;tl.connect(tlA);tl.start();
 const stairs=b=>{const c=new Float32Array(1025),n=2**b;for(let i=0;i<1025;i++)c[i]=Math.round((i/512-1)*n)/n;return c},soft=k=>{const c=new Float32Array(1025);for(let i=0;i<1025;i++)c[i]=Math.tanh((i/512-1)*k)/Math.tanh(k);return c};
 const heat=ctx.createWaveShaper();heat.curve=soft(1);const chip=ctx.createWaveShaper();heat.connect(chip);chip.connect(dry);chip.connect(bendIn);
 const ring=G(1,heat),ro=ctx.createOscillator(),roA=G(0,ring.gain);ro.frequency.value=180;ro.connect(roA);ro.start();
 const bus=G(.6,ring),duck=G(1,bus),drums=G(1,bus);
 const rev=ctx.createConvolver();rev.buffer=ir;const revOut=G(.25,dull);rev.connect(revOut);const send=G(1,rev);
 const dl=ctx.createDelay(2),dr=ctx.createDelay(2),fb=G(.3),pl=ctx.createStereoPanner?.(),pr=ctx.createStereoPanner?.(),eOut=G(.2,dull);if(pl){pl.pan.value=-.7;pr.pan.value=.7;dl.connect(pl);dr.connect(pr);pl.connect(eOut);pr.connect(eOut)}else{dl.connect(eOut);dr.connect(eOut)}dl.connect(dr);dr.connect(fb);fb.connect(dl);const echo=G(1,dl);
 /* beds: wind, rain and fire are sounds of their own */
 const bed=(type,f,q)=>{const g=G(0,lim),b=ctx.createBufferSource(),x=F(type,f,q,g);b.buffer=N;b.loop=true;b.connect(x);b.start(0,Math.random());return{g,f:x}},windB=bed('bandpass',400,2.2),rainB=bed('highpass',5200,.4),fireB=bed('lowpass',420,.6);
 let live=false,timer=0,step=0,next=0,bpm=110,log=[],kicks=[],V=new Map,on={},M={},X=0,root=45,scale=SCALES[0],prog=[0,0,0,0],R=rng(1),rise=null,full=-1;const playing=new Set;
 /* S: the score of this place (score.js), or null for the plain music of every land saved before there were scores. P: a plain key that a score led to. go: on the way to the next key. ease: on the way to the next tempo */
 let S=null,P=null,go=null,ease=null,hand=0,off=0,PL=0,seed0=0,now0=null;const ends=[],tell=e=>{if(S)ends.push(e)},crowded=s=>{let n=0;for(let i=ends.length;i--;)if(ends[i]>s)n++;else if(ends[i]<ctx.currentTime)ends.splice(i,1);return n},MANY=30,MOST=44,mod=(a,n)=>((a%n)+n)%n;
 const heard=()=>ctx.currentTime-Math.min(.35,ctx.outputLatency||0);
 /* waves grow from a bare sine: rich 0 is one partial, rich 1 is the whole shape */
 const cache={},wave=(w,rich)=>{const h=w=='sine'?1+Math.round(rich*1.4):Math.max(1,Math.round(1+rich*rich*30)),k=w+h;if(cache[k])return cache[k];const re=new Float32Array(h+1),im=new Float32Array(h+1);for(let n=1;n<=h;n++)im[n]=w=='sine'?(n==1?1:.16):w=='sawtooth'?.62/n:w=='square'?(n%2?.8/n:0):(n%2?(n%4==1?1:-1)*.95/(n*n):0);return cache[k]=ctx.createPeriodicWave(re,im,{disableNormalization:true})};
 const osc=(w,f,s,e,to,det=0,rich=X)=>{const o=ctx.createOscillator();o.setPeriodicWave(wave(M.chip>.4&&w!='sine'?'square':w,M.chip>.4?.55:rich));o.frequency.setValueAtTime(clamp(f,16,12000),s);o.detune.value=det;o.connect(to);playing.add(o);o.onended=()=>playing.delete(o);o.start(s);const z=LN>1?s+(e-s)*LN:e;o.stop(z);tell(z);return o};
 const env=(s,a,d,g,to)=>{const v=ctx.createGain(),k=M.toon?.65:1;v.gain.setValueAtTime(0,s);v.gain.linearRampToValueAtTime(g,s+a+(M.cold||0)*.02);v.gain.exponentialRampToValueAtTime(.0007,s+a+(M.cold||0)*.02+d*k*LN);v.connect(to);return v};
 const noise=(s,d,g,type,f,q,to)=>{const b=ctx.createBufferSource();b.buffer=N;b.loop=true;if(M.chip>.4)b.playbackRate.value=.35;const v=env(s,.001,d,g,to);b.connect(F(type,f,q,v));playing.add(b);b.onended=()=>playing.delete(b);b.start(s,Math.random()*1.5);b.stop(s+d*Math.max(1,LN)+.1);tell(s+d*Math.max(1,LN)+.1)};
 const pan=(x,to)=>{if(!ctx.createStereoPanner)return to;const p=ctx.createStereoPanner();p.pan.value=clamp(x,-1,1);p.connect(to);return p};
 const wet=(v,r,e)=>{v.connect(G(r,send));v.connect(G(e,echo))};
 const deg=(d,o=0)=>{const n=scale.length;return hz(root+o+scale[((d%n)+n)%n]+12*Math.floor(d/n))},chord=j=>{const n=scale.length,s=n>5?2:1;if(S)return S.ch[j%S.ch.length]+n*Math.floor(j/S.ch.length);return(j%3)*s+n*Math.floor(j/3)};
 const thump=(s,v,to=drums,pf=1)=>{const g=env(s,.003,.2+.16*X,v,to),f0=lerp(70,150,X)*pf,o=osc('sine',f0,s,s+.45,g,0,0);o.frequency.exponentialRampToValueAtTime(lerp(62,44,X)*pf,s+.06);if(X>.25)noise(s,.012,.16*X*v,'highpass',2500,.5,to);duck.gain.cancelScheduledValues(s);duck.gain.setValueAtTime(1-.6*X,s);duck.gain.linearRampToValueAtTime(1,s+.22);kicks.push(s)};
 /* a voice's own chain: grit, brightness, wobble, volume, echo. These are the same numbers that shape its model */
 const strip=v=>{for(const x of v.nodes||[])try{x.disconnect();x.stop?.()}catch(e){}v.nodes=null;v.bus=null},chain=v=>{const to=['beat','drum','clap','hat','shake'].includes(v.k)?drums:duck;if(v.bus&&v.to===to)return;strip(v);v.to=to;const i=G(1),w=ctx.createWaveShaper(),l=F('lowpass',16000,.8),h=F('highshelf',2400,.7),d=ctx.createDelay(.05),t=G(1),g=G(1,to),e=G(0,echo),o=ctx.createOscillator(),od=G(0,d.delayTime),ot=G(0,t.gain);d.delayTime.value=.006;i.connect(w);w.connect(l);l.connect(h);h.connect(d);d.connect(t);t.connect(g);g.connect(e);o.connect(od);o.connect(ot);o.start();v.bus=i;v.nodes=[i,w,l,h,d,t,g,e,o,od,ot];v.fx={w,l,h,g,e,o,od,ot}},tune=v=>{chain(v);const x=v.fx,b=v.br||0,w=v.wob||0,r=v.grit||0;ramp(x.l.frequency,b<0?16000*Math.pow(2,b*5.6):16000,.05);ramp(x.h.gain,b>0?b*14:0,.05);x.o.frequency.value=3+5*w;ramp(x.od.gain,.0022*w,.05);ramp(x.ot.gain,.42*w,.05);ramp(x.g.gain,(v.vol??1)/(1+3.6*r),.05);ramp(x.e.gain,(v.ec||0)*1.1,.05);const k=Math.round(r*20);if(v.gk!==k){v.gk=k;x.w.curve=k?soft(1+k*1.1):null}};
 let LN=1;
 /* one note of one voice. q: x where it stands (-1..1), z how big it is (0..1), n how many at once */
 function sound(v,s,q,c,acc=1){LN=Math.pow(2.6,v.len||0);try{sound1(v,s,q,c+Math.round((v.pi||0)*scale.length*1.6),acc,v.bus||duck,v.bus||drums,Math.pow(2,(v.pi||0)*1.3))}finally{LN=1}}
 function sound1(v,s,q,c,acc,duck,drums,pf){const w=v.w,o=pan(q.x*.85,duck),sd=15/bpm,n=scale.length,cold=M.cold>.3?12:0,hi=Math.round((1-q.z)*5),g=.17*acc*v.lv;let e;switch(v.k){
  case'beat':thump(s,.85*acc,drums,pf);break;
  case'bass':{e=env(s,.006,sd*2.6,.36*acc*v.lv,duck);const f=F('lowpass',300+900*X,2+3*X,e);f.frequency.setTargetAtTime(170,s,.09);osc(w,deg(c),s,s+sd*3.4,f);osc('sine',deg(c),s,s+sd*3.4,e,0,0);/* so that a phone can be heard to play it */if(S)osc('triangle',deg(c,12),s,s+sd*3.4,G(.3,e),0,.3);break}
  case'pluck':e=env(s,.003,.7,g,o);wet(e,.4,.45);osc(w,deg(c+chord(hi+(R()*2|0)),12+cold),s,s+.9,e,-4);osc(w,deg(c+chord(hi),12+cold),s,s+.9,e,5);break;
  case'bell':{e=env(s,.002,1.9,g*.75,o);wet(e,.7,.4);const f=deg(c+chord(hi+2),12+cold);osc('sine',f,s,s+2.2,e,0,0);osc('sine',f*(2.76+.24*(v.seed%5)),s,s+.7,env(s,.001,.5,g*.3*X,o),0,0);if(w!='sine')osc(w,f*2,s,s+1,env(s,.002,.6,g*.16,o));break}
  case'pad':{const d=sd*(PL||30),y=ctx.createGain();y.gain.setValueAtTime(.0001,s);y.gain.linearRampToValueAtTime(.062*v.lv,s+d*.3);y.gain.setValueAtTime(.062*v.lv,s+d*.7);y.gain.linearRampToValueAtTime(.0001,s+d*1.2);y.connect(duck);wet(y,.7,.1);const f=F('lowpass',700+2200*X,.8,y);if(M.chip>.4){for(let i=0;i<(PL||32);i++)osc(w,deg(c+chord(i%3),12),s+i*sd,s+i*sd+sd*.8,G(.5,y))}else for(const j of[0,1,2,X>.5?4:3])for(const t of[-7,7])osc(w,deg(c+chord(j),12),s,s+d*1.25,f,t);break}
  case'arp':for(let i=0;i<(X>.5?6:4);i++){const t=s+i*sd,a=env(t,.003,.24,g*1.35*(1-i*.1),pan(q.x*.85*(i%2?-1:1),duck));wet(a,.3,.5);osc(w,deg(c+chord((v.seed%2?i:5-i)+(hi>2?1:0)),12+cold),t,t+.35,a)}break;
  case'voice':{const f=deg(c+chord(hi>2?3:1),12),d=.5+.4*X,A=[[730,1090],[300,870],[530,1840],[270,2290]][(v.seed+hi)%4];e=env(s,.05,d,g*5,o);wet(e,.6,.3);for(let i=0;i<2;i++){const b=F('bandpass',A[i],7,G(i?.5:1,e));const p=osc(w=='sine'?'triangle':w,f,s,s+d+.2,b,0,.4+.6*X);p.frequency.setTargetAtTime(f*1.012,s+.15,.1)}osc('sine',f,s,s+d+.2,G(.12,e),0,0);break}
  case'horn':{const d=sd*7*LN,y=ctx.createGain();y.gain.setValueAtTime(0,s);y.gain.linearRampToValueAtTime(.15*v.lv,s+.16);y.gain.setValueAtTime(.15*v.lv,s+d*.7);y.gain.linearRampToValueAtTime(0,s+d);y.connect(o);wet(y,.7,.2);const f=F('lowpass',260,1.4,y);f.frequency.linearRampToValueAtTime(500+700*X,s+.25);for(const j of[0,scale.length>5?4:3])osc(w,deg(c+j),s,s+d+.05,f,j*3);break}
  case'drum':{const f=lerp(210,85,q.z)*pf;e=env(s,.002,.24,.6*acc*v.lv,pan(q.x*.85,drums));e.connect(G(.25,send));const p=osc(w=='sawtooth'?'triangle':w,f*1.6,s,s+.35,e,0,X*.6);p.frequency.exponentialRampToValueAtTime(f,s+.06);break}
  case'clap':for(const t of[0,.011,.022])noise(s+t,t>.02?.14:.02,.8*acc*v.lv,'bandpass',1500*pf,.8,pan(q.x*.5,drums));noise(s,.16,.22*acc,'bandpass',1700,.8,send);break;
  case'hat':noise(s,.035+.06*(1-q.z),.5*acc*v.lv,'highpass',clamp(lerp(5200,8200,1-q.z)*pf,800,15000),.7,pan(q.x*.8,drums));break;
  case'shake':noise(s,.04,.62*acc*v.lv*(.5+.5*Math.min(1,q.n/3)),'bandpass',clamp((4300+1500*(v.seed%3))*pf,500,14000),1.3,pan(q.x*.9,drums));break;
  case'zap':{const f=deg(c+chord(hi),24);e=env(s,.002,.24,g*1.7,o);wet(e,.3,.6);osc(w,f*2,s,s+.3,e).frequency.exponentialRampToValueAtTime(f*.25,s+.18);break}}}
 function maskOf(v){const a=FILL[v.k]||[1,2],r=rng(v.seed+v.turn*77);const bz=v.busy||0;if(v.k=='beat')return Array.from({length:16},(_,i)=>i%(bz>.35?2:bz<-.35?8:4)==0);if(v.k=='clap')return Array.from({length:16},(_,i)=>i==4||i==12||(X>.7&&i==(v.seed%2?15:10)));const k=clamp(Math.round(lerp(a[0],a[1],X)*Math.pow(2.8,bz)),1,16);if(k<=1){const at=v.k=='horn'?0:[0,3,6,8,10,14][r()*6|0];return Array.from({length:16},(_,i)=>i==at)}return spread(k,16,(r()*16|0))}
 function play(i,s){const b=i%16,q=i%4,bar=Math.floor(i/16),sd=15/bpm,c=X>.22?prog[Math.floor(bar/2)%4]:0,hold=rise&&rise.v>.55;
  /* the seed of it all: a plain sine that keeps time until a real beat takes over */
  const hasBeat=[...V.values()].some(v=>v.k=='beat'&&!v.rest);if(q==0&&!hasBeat){const e=env(s,.012,sd*3.1,b==0?.3:.2,duck);osc('sine',deg(c,X>.4?0:12),s,s+sd*4,e,0,0);kicks.push(s)}
  layers(i,s,c);
  /* now and then a voice sits out or changes its pattern, so nothing loops forever */
  if(b==0&&bar%8==0&&bar>on.bar0+8){const a=[...V.values()].filter(v=>v.k!='off');for(const v of a){v.rest=0;if(R()<.3)v.turn++}if(a.length>3&&full<i&&R()<.6)a[R()*a.length|0].rest=1;if(R()<.25)prog[1+(R()*3|0)]=[0,3,4,5,-1,2][R()*6|0]%scale.length}
  for(const[id,v]of V){const p=on.pull?.(id,s,s+sd);if(p){v.wait={...p,t:i};v.seen=i}else if(!v.wait&&i-(v.seen??-99)>12&&b%4==0)v.wait={x:Math.sin(i*.7+v.seed)*.5,z:.5,n:2,t:i,soft:1};if(!v.wait||v.rest||v.k=='off')continue;if(i-v.wait.t>(v.k=='pad'||v.k=='horn'?32:8)){v.wait=null;continue}if(v.k=='pad'?i%32!=0&&!v.fresh:!maskOf(v)[b])continue;if(hold&&(v.k=='beat'||v.k=='bass'))continue;if(v.k=='horn'&&i-(v.last||-99)<48)continue;const at=s+(M.toon&&q%2?sd*.18:0),ac=(b%8==0?1:.72+.28*R())*(v.wait.soft?.75:1);sound(v,at,v.wait,c,ac);if(M.mirror>.2&&['pluck','bell','arp','voice','zap','drum'].includes(v.k))sound(v,at+sd*4,{...v.wait,x:-v.wait.x,z:v.wait.z*.4},c,ac*.6*mx('ref'));v.last=i;v.fresh=0;v.wait=null;on.fired?.(id,s)}
  /* torn picture, torn sound: the last bit of a beat repeats */
  tear(s,sd)}
 function tear(s,sd){if(M.glitch>.03&&R()<M.glitch*.35){const t=s,k=3+(R()*3|0),d=sd/k;for(let j=0;j<k;j++){trem.gain.setValueAtTime(0,t+j*d);trem.gain.setValueAtTime(1,t+j*d+d*.45)}trem.gain.setValueAtTime(1,t+sd)}}
 /* ---- the same voices, led by a score ---- */
 const isLead=v=>LEADS.includes(v.k)&&!v.rest&&(v.vol??1)>.02;
 /* one note of the tune. d: which note of the scale, L: how many seconds. Without a voice, it is the plain sine that hums it */
 function sing(v,s,q,d,L,acc){const w=v?.w||'sine',k=v?.k,up=S.reg,n=scale.length;LN=v?Math.pow(2.6,(v.len||0)*.5):1;const o=pan(q.x*.7,v?.bus||duck),f=deg(d+Math.round((v?.pi||0)*n*1.6),k=='horn'?up-12:up),g=.2*acc*(v?.lv??1);try{
  if(!v){const e=env(s,.03,.5+L,.2*acc,o);wet(e,.5,.25);osc('sine',f,s,s+.6+L,e,0,0)}
  else if(k=='bell'){const e=env(s,.003,1.1+L,g*.8,o);wet(e,.6,.35);osc('sine',f,s,s+1.2+L,e,0,0);osc('sine',f*2.76,s,s+.6,env(s,.001,.4,g*.22*(.3+X),o),0,0);if(w!='sine')osc(w,f*2,s,s+.8,env(s,.002,.5,g*.12,o))}
  else if(k=='voice'){const A=[[730,1090],[530,1840],[300,870],[400,2000]][v.seed%4],e=env(s,.06,.25+L*.9,g*4.2,o);wet(e,.55,.25);for(let i=0;i<2;i++){const b=F('bandpass',A[i],5,G(i?.5:1,e)),p=osc(w=='sine'?'triangle':w,f,s,s+.35+L,b,0,.4+.6*X);p.frequency.setTargetAtTime(f*1.008,s+.15,.1)}osc('sine',f,s,s+.35+L,G(.2,e),0,0)}
  else if(k=='horn'){const e=env(s,.12,.3+L,g*.9,o),l=F('lowpass',500+900*X,1,e);wet(e,.5,.15);osc(w,f,s,s+.45+L,l);osc(w,f,s,s+.45+L,l,6)}
  else{const e=env(s,.004,.45+L*.7,g*1.1,o);wet(e,.4,.35);osc(w,f,s,s+.5+L,e,-4);osc(w,f,s,s+.5+L,e,4);osc('sine',f*2,s,s+.25,env(s,.001,.12,g*.35,o),0,0)}}finally{LN=1}}
 /* swing: the second half of each pair comes late */
 const late=b=>{const u=S.pair,x=mod(b,2*u);return!S.sw?0:x<=u?x*S.sw:(2*u-x)*S.sw},LOUD={x:1,o:.6,'-':.3,'?':.5,5:.85,8:.8},grid=()=>S.bar==12||S.pulse>4||S.pair>1?2:1;
 const dots=v=>{const L=loopOf(S,v),g=grid(),n=Math.max(2,Math.floor(L/g)),key=L+'|'+v.turn+'|'+(v.busy||0).toFixed(2)+'|'+X.toFixed(1)+'|'+S.seed;if(v.dk!=key){const a=FILL[v.k]||[1,2],k=clamp(Math.round(lerp(a[0],a[1],X)*Math.pow(2.8,v.busy||0)*L/16/Math.sqrt(g)),1,n);v.dk=key;v.dots=spread(k,n,rng(v.seed+v.turn*77)()*n|0);v.dl=n*g;v.dg=g}return v};
 function playS(i,s0){if(go&&i>=go.at)arrive(i);if(!S)return play(i-off,s0);
  const r=i-S.at,b=mod(r,S.bar),bar=Math.floor(r/S.bar),sd=15/bpm,s=s0+late(b)*sd,near=go?go.at-i:1e9,hold=rise&&rise.v>.55,n=scale.length,all=[...V.values()],c=near<=S.bar||all.length<2?0:chordAt(S,bar),hush=near<=S.bar*2?.65:1;
  /* leaving: the two keys meet on a note they share. It is held across the change, and the rest makes room for it */
  if(go&&!go.held&&near<=S.bar){go.held=1;const d=(near+16)*sd,e=ctx.createGain(),f=hz(60+mod(go.note-60,12));e.gain.setValueAtTime(.0001,s0);e.gain.linearRampToValueAtTime(.13,s0+d*.35);e.gain.setValueAtTime(.13,s0+d*.6);e.gain.linearRampToValueAtTime(.0001,s0+d);e.connect(duck);wet(e,.6,.2);osc('sine',f,s0,s0+d+.05,e,0,0);osc('sine',f/2,s0,s0+d+.05,G(.5,e),0,0)}
  /* the seed of it all: a plain sine that keeps time until a real beat takes over */
  const beatOn=all.some(v=>v.k=='beat'&&!v.rest&&(v.vol??1)>.02),pulse=all.length<2?Math.min(8,S.pulse):S.pulse;if(!beatOn&&b%pulse==0){const e=env(s,.012,Math.min(1.6,sd*4),(b==0?.3:.19)*(all.length>2?.7:1)*hush,duck);osc('sine',deg(0,12*Math.ceil((49-root)/12)),s,s+Math.min(1.8,sd*5),e,0,0);kicks.push(s)}
  if(crowded(s)<MOST){const six=S.bar==12&&S.pulse==6;layers(bar*16+(six&&b>5?b+2:b),s,c)}
  if(b==0&&bar%8==0&&bar>8){for(const v of all){v.rest=0;if(R()<.3)v.turn++}const a=all.filter(v=>!['off','beat','bass','pad'].includes(v.k));if(a.length>3&&full<i&&R()<.6)a[R()*a.length|0].rest=1}
  /* the tune: one voice after another has it, and the others step back while it sounds */
  const p=Math.floor(bar/PH),at=mod(bar,PH)*S.bar+b;if(now0?.S!=S||now0.p!=p)now0={S,p,...phrase(S,p)};const T=now0.notes,ids=[...V].filter(([,v])=>isLead(v)),on1=T.length&&at>=T[0][0]-2&&at<T.at(-1)[0]+T.at(-1)[2],lead=ids.length?[ids[mod(p,ids.length)],ids[mod(p+1,ids.length)]]:[null,null],busy=on1?new Set(lead.filter((x,j)=>x&&T.some(q=>(q[3]||0)==j)).map(x=>x[1])):null;
  if(near>S.bar)for(const[t,d,len,who=0]of T)if(t==at&&crowded(s)<MOST){const x=lead[who]||lead[0],v=x?.[1],q=v?.wait||{x:v?Math.sin(p*1.7+v.seed)*.5:0};sing(v,s,q,lean(S,d,len,c),len*sd,(t==T[0][0]||b==0?1:.84)*hush);if(x)on.fired?.(x[0],s)}
  for(const[id,v]of V){const p=on.pull?.(id,s,s+sd);if(p){v.wait={...p,t:i};v.seen=i}if(v.rest||v.k=='off')continue;const far=i-(v.seen??-99)>32,q=v.wait||{x:Math.sin(i*.7+v.seed)*.5,z:.5,n:2,soft:1};let ac=(far?.75:1)*hush,say=null;
   const pat=S.pat[v.k];if(pat){const h=pat[mod(r,pat.length)];if(h=='.'||hold&&(v.k=='beat'||v.k=='bass')||(v.busy<-.35&&h!='x')||h=='-'&&X<.1||h=='?'&&R()<.5)continue;ac*=LOUD[h];if(v.k=='bass'){const five=scale.reduce((x,y,j)=>Math.abs(y-7)<Math.abs(scale[x]-7)?j:x,0);say=c+(h=='5'?five:h=='8'?n:0)}else ac*=.9+.1*R()}
   else if(v.k=='pad'){const k=Math.min(S.cb*S.bar,S.bar==12?24:32);if(mod(r,k)&&!(v.fresh&&b==0)||near<8)continue;PL=Math.min(k-mod(r,k),near)}
   else{if(near<=S.bar||busy?.has(v))continue;if(!v.wait&&!(far&&b%4==0))continue;if(v.wait&&i-v.wait.t>8){v.wait=null;continue}
    if(v.k=='horn'){if(b||i-(v.last??-99)<48)continue}else{dots(v);if(mod(r,v.dg)||!v.dots[mod(r,v.dl)/v.dg])continue}
    if(busy&&R()<.5||crowded(s)>MANY)continue;ac*=(b%8==0?1:.72+.28*R())*(busy?.6:.85)}
   if(crowded(s)>MOST){PL=0;continue}sound(v,s,q,say??c,ac);PL=0;if(M.mirror>.2&&['pluck','bell','arp','voice','zap','drum'].includes(v.k)&&crowded(s)<MANY)sound(v,s+sd*4,{...q,x:-q.x,z:q.z*.4},c,ac*.6*mx('ref'));v.last=i;v.fresh=0;v.wait=null;on.fired?.(id,s)}
  tear(s,sd)}
 /* another scene: find the way there. The key changes at a bar line half way, and the tempo leans over 4 to 8 bars */
 const key=()=>S||P||{root,s:scale,ch:scale.length>5?[0,2,4]:[0,1,2],seed:seed0};
 function travel(at,scene){const a=key();let to=compose(at,scene,Math.imul(a.seed+step+1,48271),a);if(!to){if(!S){go=null;return}
   const r=rng(a.seed+step),was=new Set(a.s.map(x=>mod(a.root+x,12)));let best=null,top=-1;for(const s of SCALES)for(let n=38;n<46;n++){const c=s.filter(x=>was.has(mod(n+x,12))).length/s.length+r()*.15;if(c>top&&was.has(n%12)){top=c;best={root:n,s:[...s]}}}const n=best.s.length;
   to={v:1,plain:1,seed:a.seed,at:0,...best,ch:n>5?[0,2,4]:[0,1,2],pr:[0,[3,4,2,-1][r()*4|0],[4,2,3,n-1][r()*4|0],[3,1,-1,4][r()*4|0]],bpm:Math.round(100+24*r()),hand:0}}
  if(hand){to.hand=1}const b=S?S.bar:16,from=S?S.at:off,goal=hand?bpm:to.bpm,bars=4+Math.min(4,Math.round(Math.abs(Math.log(goal/bpm))*8));
  go={to,note:shared(a,to)??mod(a.root,12),at:from+Math.ceil((step-from)/b+bars/2)*b};ease={from:bpm,to:goal,i:step,n:bars*16}}
 /* take up a score, or a plain key */
 function take(q){if(q.plain){P=q;S=null;off=q.at;prog=[...q.pr]}else{S=q;P=null}root=q.root;scale=q.s;now0=null;for(const v of V.values()){v.wait=null;v.seen=v.last=undefined;v.dk='';v.fresh=1;dress(v)}}
 function arrive(i){const q=go.to;q.at=i;go=null;take(q);ramp(even.gain,S?.lv||1,.8);on.bar0=Math.floor((i-off)/16)}
 const own=['br','len','ec','wob','grit','busy','vol','pi'],dress=v=>{const k=S?.k[v.k],q=v.raw;if(!q)return;for(const x of own)v[x]=x=='vol'?q.vol*(k?.vol??1):clamp(q[x]+(k?.[x]||0),x=='ec'||x=='wob'||x=='grit'?0:-1,1);tune(v)};
 /* what the weather, the effects and the art style add: each has a sound of its own, on top of what it does to the rest */
 let lg=1;const mx=k=>M.mix?.[k]??1,lay=G(.9,lim),one=(w,f,s,d,g,x=0,a=.004,r=.35,e=.2)=>{const v=env(s,a,d,g*lg,pan(x,lay));v.connect(G(r,send));if(e)v.connect(G(e,echo));return osc(w,f,s,s+a+d+.15,v,0,.55)},hiss=(s,d,g,type,f,q,x=0)=>noise(s,d,g*lg,type,f,q,pan(x,lay)),long=(s,d,g,f0,f1,q,fs,w='sawtooth')=>{const v=ctx.createGain();v.gain.setValueAtTime(.0001,s);v.gain.linearRampToValueAtTime(g,s+d*.35);v.gain.setValueAtTime(g,s+d*.65);v.gain.linearRampToValueAtTime(.0001,s+d);v.connect(lay);v.connect(G(.5,send));const l=F('lowpass',f0,q,v);l.frequency.linearRampToValueAtTime(f1,s+d);for(const f of fs)for(const t of[-6,6])osc(w,f,s,s+d+.05,l,t,.6)};
 const had={},enter=(k,v,i,every)=>{const on=v>.03;const first=on&&!had[k];had[k]=on;return on&&(first||i%every==0)};
 function layers(i,s,c){const b=i%16,q=i%4,sd=15/bpm,m=M,r=R();lay.gain.setTargetAtTime(.95/(1+.1*Math.max(0,(m.count||1)-2)),s,.2);
  if(enter('fog',m.horn,i,32)){const t=s,v=ctx.createGain(),l=F('lowpass',380,1.2,v),d=2.3;v.gain.setValueAtTime(0,t);v.gain.linearRampToValueAtTime(.22*mx('fog')*(.5+.5*m.horn),t+.25);v.gain.setValueAtTime(.22*mx('fog')*(.5+.5*m.horn),t+d*.6);v.gain.linearRampToValueAtTime(0,t+d);v.connect(pan(R()<.5?-.5:.5,lay));v.connect(G(.7,send));l.frequency.linearRampToValueAtTime(1000,t+.5);for(const f of[deg(c,12),deg(c,12)*1.5])osc('sawtooth',f*.75,t,t+d+.05,l,0,.7)}
  if(enter('mist',m.mist,i,16)){for(let j=0;j<3;j++){const v=ctx.createGain(),n=ctx.createBufferSource(),d=sd*15;n.buffer=N;n.loop=true;v.gain.setValueAtTime(.0001,s);v.gain.linearRampToValueAtTime(7*mx('mist')*m.mist,s+d*.45);v.gain.linearRampToValueAtTime(.0001,s+d);v.connect(pan(j-1,lay));v.connect(G(.5,send));n.connect(F('bandpass',deg(c+chord(j+2),12),38,v));playing.add(n);n.onended=()=>playing.delete(n);n.start(s,R());n.stop(s+d+.05)}}
  lg=2.3*mx('haze');if(m.haze>.05&&i%8==0)for(const j of[0,1])one('triangle',deg(c+chord(3+j+(i/8%2)),24)*(1+j*.004),s,1.5,.07*(.4+.6*m.haze),j?.6:-.6,.35,.6,.3);
  lg=1*mx('rain');if(m.rain>.05){if(r<.35+.55*m.rain)one('sine',deg(chord(2+(R()*7|0)),24)*(1+R()*.01),s+R()*sd*.5,.12,.05+.07*R(),R()*2-1,.001,.5,.35);if(R()<m.rain*.7)hiss(s+R()*sd,.012,.35,'bandpass',3000+3500*R(),3,R()*2-1)}
  lg=2.3*mx('snowfall');if(m.snowf>.05&&r<.25+.3*m.snowf){const f=deg(chord(5+(R()*5|0)),24);one('sine',f*2,s,.9,.05,R()*2-1,.001,.8,.4);one('sine',f*5.4,s,.12,.022,0,.001,.6,0)}
  lg=3*mx('thunder');if(m.thunder>.05&&(enter('thunder',m.thunder,i,64)||b==8&&r<m.thunder*.12)){hiss(s,.5,.9*m.thunder,'bandpass',900,.6,-.3);hiss(s+.05,2.6,1.6*m.thunder,'lowpass',260,.8,.2);one('sine',70,s,1.6,.4*m.thunder,0,.01,.4,0).frequency.exponentialRampToValueAtTime(34,s+1.2)}
  lg=1.9*mx('fire');if(m.fire>.05){if(r<.3+.5*m.fire)hiss(s+R()*sd,.012+.02*R(),.5+.5*R(),'bandpass',900+2600*R(),2.5,R()*2-1);if(q==0)hiss(s,.3,.3*m.fire,'lowpass',700,.7)}
  lg=4.5;if(m.nite>.1&&(b==2||b==3||b==10||b==11||b==12))for(let j=0;j<3;j++)one('sine',4300+(b>8?350:0),s+j*.028,.02,.05*m.nite,b>8?.7:-.7,.002,.25,0);
  lg=1.6*mx('lava');if(m.lava>.05&&r<.22+.2*m.lava)one('sine',90+90*R(),s,.16,.26,R()-.5,.004,.3,.1).frequency.exponentialRampToValueAtTime(330+200*R(),s+.14);
  lg=4.5*mx('waterOn');if(m.water>.05&&r>.72)one('sine',500+500*R(),s,.1,.05,R()*2-1,.003,.5,.3).frequency.exponentialRampToValueAtTime(900+900*R(),s+.08);
  lg=2.4*mx('void');if(m.voided>.4&&b==0&&Math.floor(i/16)%2==0)one('sine',deg(chord(4),24),s,1.8,.14,.4,.002,.9,.6);
  /* effects */
  lg=5*mx('grid');if(m.metal>.05&&q%2==0){const f=deg(c+chord(2+((i/2|0)*3)%5),24);one('sine',f*2.76,s,.1,.1*(.5+m.metal),i%8?.5:-.5,.001,.4,.4);one('sine',f*5.4,s,.05,.06*(.5+m.metal),0,.001,.3,.2)}
  lg=2.7*mx('place');if(m.rows>.05&&q%2==0)one('triangle',deg(c+chord([0,2,1,3,2,4,3,1][(i/2|0)%8]),24),s,.14,.13,i%4?.3:-.3,.002,.25,.1);
  if(m.melt>.05&&q==0){const g=env(s,.01,sd*4,.3*mx('noise')*(.4+.6*m.melt),lay),l=F('lowpass',300,9,g),n=[2,3,4,3][(i/4|0)%4];for(let j=0;j<=n*4;j++)l.frequency.linearRampToValueAtTime(300+1700*(.5-.5*Math.cos(j/(n*4)*n*6.283)),s+j/(n*4)*sd*4);const f=deg(c,12);osc('sawtooth',f,s,s+sd*4.2,l,-8,.8);osc('square',f,s,s+sd*4.2,l,8,.8)}
  /* iridescent: three glass notes that slide into each other, left to right */
  lg=2.2*mx('iri');if(m.iri>.05&&i%8==4)for(let j=0;j<3;j++){const f=deg(c+chord(2+((i/8|0)+j*2)%5),24),o=one('sine',f,s+j*sd*.66,.9,.06*(.5+.5*Math.min(1,m.iri)),j*.7-.7,.05,.8,.45);o.frequency.linearRampToValueAtTime(deg(c+chord(3+((i/8|0)+j*2)%5),24),s+j*sd*.66+.8)}
  if(enter('veins',m.veins,i,32))long(s,sd*34,.045*mx('nglow')*(.5+.5*Math.min(1,m.veins)),500,1500,2,[deg(c,12),deg(c,12)*1.5,deg(c,24)]);
  if(m.wave>.05&&b==0){const d=sd*15,z=ctx.createBufferSource(),v=ctx.createGain(),f=F('bandpass',280,1.6,v);z.buffer=N;z.loop=true;v.gain.setValueAtTime(.001,s);v.gain.linearRampToValueAtTime(.95*mx('wave')*(.4+.6*m.wave),s+d*.55);v.gain.linearRampToValueAtTime(.001,s+d);f.frequency.setValueAtTime(280,s);f.frequency.exponentialRampToValueAtTime(1900,s+d*.55);f.frequency.exponentialRampToValueAtTime(280,s+d);z.connect(f);v.connect(pan(Math.floor(i/16)%2?.4:-.4,lay));playing.add(z);z.onended=()=>playing.delete(z);z.start(s,R());z.stop(s+d+.05)}
  lg=2.3*mx('ripple');if(m.ripple>.05&&(b==0||b==10))for(let j=0;j<6;j++)one('sine',deg(c+chord(j+2),12),s+j*.055,.3,.12*(1-j*.12),j/3-.8,.002,.6,.4);
  lg=4*mx('glitch');if(m.tear>.03&&r<.12+.35*m.tear){const f=300*Math.pow(2,R()*4),n=2+(R()*4|0);for(let j=0;j<n;j++)one('square',f*(1+j*.12),s+j*sd/n,.03,.13,R()*2-1,.001,.1,.1)}
  lg=4.5*mx('slice');if(m.slice>.03&&[1,0,0,1,0,0,1,0,1,0,1,1,0,1,0,0][b])for(const j of[0,1,2])one('sawtooth',deg(c+chord(j+1),12),s,sd*.7,.075,j-1,.002,.15,.25);
  lg=3*mx('static');if(m.static>.03){if(r<.5)hiss(s+R()*sd,.02+.05*R(),.4*m.static+.1,'highpass',2500,.5,R()*2-1);if(b==6||b==14)hiss(s,.12,.3,'bandpass',2200,.8)}
  lg=1.8*mx('kaleido');if(m.kaleido>.05)one('triangle',deg(c+chord([0,1,2,3,4,3,2,1][i%8]+1),24),s,.16,.095,Math.sin(i*.785),.002,.35,.4);
  if(m.flip>.05&&b==0&&Math.floor(i/16)%2==0)for(const j of[0,1,2]){const d=sd*15,v=ctx.createGain();v.gain.setValueAtTime(.0008,s);v.gain.exponentialRampToValueAtTime(.34*Math.max(.01,mx('mirror')),s+d);v.gain.linearRampToValueAtTime(0,s+d+.03);v.connect(pan(j-1,lay));osc('sawtooth',deg(c+chord(j+1),12),s,s+d+.05,v,0,.35)}
  lg=2.6*mx('beat');if(m.pump>.05){if(q==0)hiss(s,.05,.5*m.pump,'bandpass',1800,.8);if(q==2)hiss(s,.05,.45*m.pump,'highpass',7000,.7)}
  lg=3.5*mx('toon');if(m.toon&&(b==6||b==13))one('triangle',deg(c+chord(b==6?1:3),12),s,.2,.22,b==6?-.4:.4,.002,.15,.1).frequency.exponentialRampToValueAtTime(deg(c+chord(b==6?3:5),12),s+.09);
  lg=2.5*mx('pix');if(m.chip>.4&&(b==0||b==11)){one('square',deg(c+chord(3),24),s,.06,.085,.2,.001,0,.1);one('square',deg(c+chord(5),24),s+.065,.2,.085,.2,.001,0,.1)}}
 const tick=()=>{if(!live)return;const now=ctx.currentTime,ahead=typeof document!='undefined'&&document.hidden?1.6:.2;if(next<now-.3)next=now+.05;while(next<now+ahead){if(ease){const t=(step-ease.i)/ease.n;bpm=t>=1?ease.to:ease.from*Math.pow(ease.to/ease.from,t*t*(3-2*t));if(t>=1)ease=null}playS(step,next);log.push([step,next]);step++;next+=15/bpm;dl.delayTime.setTargetAtTime(45/bpm,now,.05);dr.delayTime.setTargetAtTime(45/bpm,now,.05)}while(log.length>40&&log[1][1]<now)log.shift();while(kicks.length>1&&kicks[1]<now)kicks.shift()};
 let last={},settled=0;const same=(k,v)=>{if(last[k]===v)return true;last[k]=v;return false};
 return{
  start(seed,tempo,o){this.stop();R=rng(seed);on={bar0:0,...o};root=38+(R()*8|0);scale=SCALES[R()*SCALES.length|0];const n=scale.length;prog=[0,[3,4,2,-1][R()*4|0],[4,2,3,n-1][R()*4|0],[3,1,-1,4][R()*4|0]];bpm=tempo;X=0;full=-1;S=P=go=ease=null;off=hand=0;seed0=seed|0;ends.length=0;for(const v of V.values())strip(v);V.clear();live=true;settled=0;last={};step=on.step|0;/* a score that was saved goes on at the start of the phrase it was in; a new visit gets one of its own, if this world has them */{const q=on.score?clean(on.score):on.at?compose(on.at,on.scene,seed):null;if(q){if(on.score){const k=(q.bar||16)*(q.plain?1:PH);step=Math.max(0,q.at,q.at+Math.floor((step-q.at)/k)*k)}else q.at=step;hand=q.hand?1:0;if(!hand&&!q.plain)bpm=q.bpm;take(q)}even.gain.cancelScheduledValues(0);even.gain.value=S?.lv||1}log=[];kicks=[];next=ctx.currentTime+.1;duck.gain.cancelScheduledValues(0);duck.gain.value=1;tick();timer=setInterval(tick,40)},
  stop(){live=false;settled=0;room.awake(false);clearInterval(timer);for(const v of V.values())strip(v);for(const v of playing)try{v.stop()}catch(e){}playing.clear();for(const b of[windB,rainB,fireB])ramp(b.g.gain,0,.1);if(rise){try{rise.b.stop()}catch(e){}rise=null}hp.frequency.cancelScheduledValues(0);hp.frequency.value=18;trem.gain.cancelScheduledValues(0);trem.gain.value=1;last={}},
  voice(id,d){let v=V.get(id);const q={w:d.w,pi:d.pi||0,len:d.len||0,br:d.br||0,wob:d.wob||0,grit:d.grit||0,ec:d.ec||0,busy:d.busy||0,vol:d.vol??1};if(v){if(v.k!=d.k||v.seed!=d.seed)Object.assign(v,{k:d.k,seed:d.seed,wait:null,fresh:1})}else V.set(id,v={k:d.k,seed:d.seed,turn:0,lv:1,rest:0,fresh:1});v.w=q.w;v.raw=q;dress(v)},
  /* a voice moves to a new thing in the next world and keeps playing */
  move(a,b){const v=V.get(a);if(v){V.delete(a);V.set(b,v)}},
  /* the moment something is switched: a sweep and two notes, up for on and down for off */
  sting(on){if(!live)return;const s=ctx.currentTime+.01,z=ctx.createBufferSource(),v=env(s,on?.28:.02,.4,.35,lim),f=F('bandpass',on?500:4000,2,v);z.buffer=N;z.loop=true;f.frequency.exponentialRampToValueAtTime(on?5000:400,s+.45);z.connect(f);z.start(s);z.stop(s+.8);for(const j of[0,1])osc('triangle',deg(chord(on?2+j*2:4-j*2),12),s+j*.11,s+j*.11+.7,env(s+j*.11,.003,.5,.16,lim),0,.4)},
  drop1(id){const v=V.get(id);if(v){V.delete(id);setTimeout(()=>strip(v),2500)}},has:id=>V.has(id),ids:()=>[...V.keys()],
  try(d,id){if(!live)return;const v=V.get(id);sound(v||{turn:0,lv:1.15,...d},ctx.currentTime+.02,{x:0,z:.4,n:3},0)},
  /* the picture, as numbers. Every one of these can be heard */
  set(m){M=m;X=m.rich;if(!same('at',m.at+'|'+m.scene)){if(settled&&live)travel(m.at,m.scene);room.go(placeOf(m.at,m.scene),TRIM[m.at]?.[m.scene]??1,!settled);settled=1;if(live)room.awake(true)}const n=V.size,air=clamp(1-.62*m.fog-.5*m.haze-.35*m.mist-.4*m.cold-.25*m.night,.06,1);
   ramp(dull.frequency,260*Math.pow(65,Math.pow(air,1.8))*(1-.35*m.gust),.2);ramp(revOut.gain,clamp(.14+.55*m.space+.3*m.mist+.3*m.mirror+.35*m.cold-.12*m.chip,.03,1),.4);ramp(eOut.gain,clamp(.12+.5*m.mirror+.45*m.kaleido,0,.75),.3);ramp(fb.gain,clamp(.2+.35*m.mirror+.35*m.kaleido,0,.72),.3);
   ramp(bendIn.gain,clamp(m.melt*.9),.3);ramp(lfoA.gain,.0005+.0075*m.melt,.3);lfo.frequency.value=.35+m.melt*1.6;ramp(tlA.gain,m.wave*.42,.2);tl.frequency.value=bpm/60*(m.wave>.6?2:1);ramp(roA.gain,m.metal*.9,.2);ramp(ring.gain,1-m.metal*.55,.2);
   const h=1+Math.round(clamp(m.heat)*8);if(!same('h',h))heat.curve=soft(h);const c=m.chip>.4?Math.round(lerp(4,2.6,m.chip)*2)/2:0;if(!same('c',c))chip.curve=c?stairs(c):null;ramp(bus.gain,(.72-.02*Math.min(n,10))/(1+.22*(h-1)),.3);
   ramp(windB.g.gain,mx('wind')*clamp(m.wind-.5,0,3)*.24*(.6+m.gust),.3);ramp(windB.f.frequency,320+260*m.wind+900*m.gust,.35);ramp(rainB.g.gain,mx('rain')*m.rain*.085,.4);ramp(fireB.g.gain,mx('fire')*m.fire*.3,.4)},
  chance:()=>R(),
  build(v){const t=ctx.currentTime;if(!rise){const b=ctx.createBufferSource();b.buffer=N;b.loop=true;const g=G(0,lim),f=F('bandpass',500,1.6,g);b.connect(f);b.start();rise={b,g,f,v:0}}rise.v=v;hp.frequency.setTargetAtTime(18+1100*v*v,t,.05);rise.g.gain.setTargetAtTime(.17*v*v,t,.05);rise.f.frequency.setTargetAtTime(450*Math.pow(18,v),t,.05)},
  drop(a){const t=ctx.currentTime;hp.frequency.cancelScheduledValues(t);hp.frequency.setTargetAtTime(18,t,.008);if(rise){const q=rise;rise=null;q.g.gain.cancelScheduledValues(t);q.g.gain.setTargetAtTime(0,t,.01);q.b.stop(t+.15)}if(!live)return;full=step+128;for(const v of V.values()){v.rest=0;v.turn++}thump(t+.01,1);const g=env(t+.01,.004,1.5,.5*a,lim),o=osc('sine',88,t+.01,t+1.6,g,0,0);o.frequency.exponentialRampToValueAtTime(30,t+1.1);noise(t+.01,1.7*a+.2,.18*a,'highpass',3800,.5,lim)},
  /* the visitor's own tempo stays, wherever they go; home() gives the tempo back to the place */
  set bpm(v){bpm=v;hand=1;ease=null;if(S)S.hand=1;if(go)go.to.hand=1},get bpm(){return bpm},get easing(){return!!ease},home(){const q=go?.to||S||P;if(!q)return 0;hand=0;q.hand=0;if(S)S.hand=0;ease=null;return bpm=q.bpm},
  /* what to keep with a saved land: everything this place was dealt, or nothing for the plain music */
  get score(){const q=go?{...go.to,at:go.at}:S||P;return q?JSON.parse(JSON.stringify(q)):0},get cast(){return(go?go.to:S)?.cast||null},get load(){return crowded(ctx.currentTime)},
  set volume(v){vol.gain.setTargetAtTime(v,ctx.currentTime,.03)},get playing(){return live},get now(){return heard()},
  beat(){const now=heard();for(let k=log.length-1;k>=0;k--)if(log[k][1]<=now)return log[k][0]/4+Math.min(1,(now-log[k][1])*bpm/15)/4;return 0},
  hit(){const now=heard();let t=-9;for(const k of kicks)if(k<=now)t=k;return Math.exp(-6*(now-t))},
  render(seed,n,voices,m,pull,score){R=rng(seed);on={bar0:0,pull};root=40;scale=SCALES[2];prog=[0,3,4,2];bpm=score?.bpm||110;if(score)take(score);even.gain.value=S?.lv||1;this.set(m);V.clear();for(const[k,v]of voices)this.voice(k,v);for(let i=0;i<n;i++)playS(i,.05+i*15/bpm)}}}
