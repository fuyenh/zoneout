/* The start screen's own air: what you would hear standing in that picture. Nothing is recorded; every visit deals it again.
   VIEW is the place, AIR is what falls or drifts through it. Both use the names that paintWood() writes on #wait.
   wind: pitch Hz, how narrow, how much, how gusty | everything else: how many a second */
export const VIEW={
 wood:{wind:[520,.7,.5,.4],bird:.42,rustle:.25},night:{wind:[300,.8,.35,.3],cricket:1,owl:.07},blossom:{wind:[640,.7,.4,.4],bird:.3,chime:.28},
 autumn:{wind:[460,.8,.6,.6],rustle:.6,crow:.06,bird:.08},snow:{wind:[420,2.4,.6,.5],ice:.12},city:{wind:[110,.6,1.5,.2],car:.16,horn:.035,buzz:1},
 crystal:{wind:[900,3.5,.3,.4],glass:.75,drip:.25},ember:{wind:[95,.7,1.9,.4],crackle:5,groan:.07},dune:{wind:[360,3,.8,.8],grain:1}};
export const AIR={rain:{hiss:[1500,.13],drip:3.5},leaves:{rustle:.5},fly:{twinkle:.35},seeds:{gust:.3},mist:{dull:.45,drone:1},petals:{gust:.2,chime:.12},stars:{twinkle:.5},snow:{dull:.6,ice:.2},blizzard:{hiss:[1200,.1],gust:1.3},embers:{crackle:4},ash:{dull:.5,crackle:1.5},glint:{glass:.5},sand:{hiss:[3800,.07],gust:.7}};
export function makeAmbience(ctx,dest){
 const R=Math.random,r=(a,b)=>a+(b-a)*R(),pick=a=>a[R()*a.length|0],rate=ctx.sampleRate;
 const gain=(v,to)=>{const g=ctx.createGain();g.gain.value=v;if(to)g.connect(to);return g},filter=(t,f,q,to)=>{const b=ctx.createBiquadFilter();b.type=t;b.frequency.value=f;b.Q.value=q;if(to)b.connect(to);return b},pan=(x,to)=>{if(!ctx.createStereoPanner)return to;const p=ctx.createStereoPanner();p.pan.value=x;p.connect(to);return p};
 const noise=ctx.createBuffer(1,rate*4,rate),nd=noise.getChannelData(0);for(let i=0;i<nd.length;i++)nd[i]=R()*2-1;
 const ir=ctx.createBuffer(2,rate*2.6,rate);for(let c=0;c<2;c++){const d=ir.getChannelData(c);for(let i=0;i<d.length;i++)d[i]=(R()*2-1)*(1-i/d.length)**3.2}
 const lim=ctx.createDynamicsCompressor();lim.threshold.value=-14;lim.ratio.value=8;lim.connect(dest);const hall=ctx.createConvolver();hall.buffer=ir;hall.connect(gain(.5,lim));
 let S=null;
 const env=(t,a,d,v,to)=>{const g=ctx.createGain();g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(v,t+a);g.gain.exponentialRampToValueAtTime(.0001,t+a+d);g.connect(to);return g},
 tone=(t,f,a,d,v,to,type='sine',slide=0,st=.1)=>{const o=ctx.createOscillator();o.type=type;o.frequency.setValueAtTime(f,t);if(slide)o.frequency.exponentialRampToValueAtTime(slide,t+st);o.connect(env(t,a,d,v,to));o.start(t);o.stop(t+a+d+.05)},
 puff=(t,f,q,a,d,v,to,type='bandpass')=>{const b=ctx.createBufferSource();b.buffer=noise;b.connect(filter(type,f,q,env(t,a,d,v,to)));b.start(t,R()*3);b.stop(t+a+d+.05)},
 at=(x,wet)=>{const g=gain(1,pan(x,S.out));g.connect(gain(wet,S.send));return g};
 /* one of each thing you may hear */
 const DO={
  bird(t){const to=at(r(-.9,.9),r(.3,1)),f=r(2300,4300),kind=R()*3|0,n=2+(R()*4|0),v=r(.02,.05);for(let i=0;i<n;i++){const s=t+i*(kind==1?.085:r(.13,.2)),g=f*(kind==2?1-.07*i:r(.92,1.1));tone(s,g*(kind?1.18:.86),.012,kind==1?.05:.11,v,to,'sine',g,.07)}},
  rustle(t){const to=at(r(-.8,.8),.25),f=r(2200,4200);for(let i=0;i<3+R()*4;i++)puff(t+i*r(.05,.16),f*r(.8,1.2),.8,.03,r(.06,.2),r(.05,.13),to)},
  crow(t){const to=at(r(-.9,.9),1.2);for(let i=0;i<2+(R()*2|0);i++)tone(t+i*.42,r(560,620),.03,.2,.022,filter('bandpass',1300,1.4,to),'sawtooth',430,.24)},
  owl(t){const to=at(r(-.8,.8),1.6),f=r(330,410);for(const[d,l]of[[0,.16],[.42,.1],[.62,.42]])tone(t+d,f,.05,l,.06,to,'sine',f*.94,l)},
  chime(t){const to=at(r(-.6,.6),1),b=S.root*4;for(let i=0;i<1+R()*3;i++){const f=b*pick([1,1.125,1.25,1.5,1.667,2]),s=t+i*r(.12,.4);tone(s,f,.003,1.8,.022,to);tone(s,f*2.76,.002,.5,.007,to)}},
  ice(t){const to=at(r(-.8,.8),1),f=r(3200,5600);for(let i=0;i<1+R()*3;i++)tone(t+i*r(.05,.16),f*r(.8,1.25),.001,.35,.014,to)},
  glass(t){const to=at(r(-.9,.9),1.4),f=S.root*pick([4,5,6,7.5,8,10,12]);tone(t,f,.01,r(1.6,3),.02,to);tone(t,f*1.003,.02,r(1.6,3),.014,to);tone(t,f*2.41,.004,.7,.006,to)},
  drip(t){const to=at(r(-.9,.9),.7),f=r(700,1500);tone(t,f,.002,.07,r(.02,.055),to,'sine',f*r(1.4,2),.06)},
  twinkle(t){const to=at(r(-.9,.9),1.5),f=S.root*pick([8,9,10,12,15,16]);tone(t,f,.02,1.3,.013,to)},
  crackle(t){puff(t,r(900,4200),2.4,.001,r(.008,.045),r(.08,.42),at(r(-.7,.7),.12));if(R()<.12)puff(t,r(300,600),1.5,.002,.12,.35,at(r(-.5,.5),.3))},
  groan(t){tone(t,r(52,70),.9,2.6,.16,at(r(-.4,.4),.7),'triangle',r(38,48),3)},
  car(t){const d=r(4,8),x=R()<.5?-1:1,g=ctx.createGain(),b=ctx.createBufferSource(),p=ctx.createStereoPanner?.(),f=filter('bandpass',r(240,420),.7,g);g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(r(.12,.26),t+d*.5);g.gain.linearRampToValueAtTime(0,t+d);f.frequency.linearRampToValueAtTime(r(170,260),t+d);if(p){p.pan.setValueAtTime(-x*.9,t);p.pan.linearRampToValueAtTime(x*.9,t+d);g.connect(p);p.connect(S.out)}else g.connect(S.out);b.buffer=noise;b.loop=true;b.connect(f);b.start(t,R()*3);b.stop(t+d+.05)},
  horn(t){const to=filter('lowpass',800,.7,at(r(-.8,.8),1.6)),f=r(290,370);for(const k of[1,1.26])tone(t,f*k,.04,r(.3,.7),.03,to,'sawtooth')}};
 const bed=(type,f,q,v,gust,speed)=>{const g=gain(v,S.out),h=filter(type,f,q,g),b=ctx.createBufferSource(),l=ctx.createOscillator(),m=ctx.createOscillator();b.buffer=noise;b.loop=true;b.connect(h);b.start(0,R()*3);l.frequency.value=speed*r(.7,1.3);m.frequency.value=speed*r(1.5,2.4);l.connect(gain(v*gust*.6,g.gain));m.connect(gain(v*gust*.3,g.gain));l.connect(gain(f*gust*.35,h.frequency));l.start();m.start();S.src.push(b,l,m)};
 const o={get on(){return!!S},
  play(view,air,fade=2.2){if(S)o.stop(1.2);const v=VIEW[view]||VIEW.wood,a=AIR[air]||{},t=ctx.currentTime,out=gain(0,lim),send=gain(.8,hall),shade=filter('lowpass',a.dull?9000*(1-a.dull)**1.7:8500,.5,out);S={out:shade,top:out,send,src:[],root:pick([196,207.7,220,233.1,246.9,261.6]),at:t+.15,next:{}};
   const[f,q,l,g]=v.wind;bed('bandpass',f*r(.85,1.2),q,.11*l*(1+(a.gust||0)*1.1)*Math.sqrt(Math.max(1,q)),Math.min(.95,g+(a.gust||0)*.35),r(.07,.13));
   if(a.hiss)bed('highpass',a.hiss[0],.4,.09*a.hiss[1],.35,.16);if(v.grain)bed('highpass',3600,.5,.006,.9,.11);
   if(v.buzz){const b=gain(.012,S.out),z=ctx.createOscillator();z.type='sawtooth';z.frequency.value=119;z.connect(filter('bandpass',480,3,b));z.start();S.src.push(z)}
   if(v.cricket&&air!='rain')for(const x of[-.6,.55]){const c=ctx.createOscillator(),w=gain(0,pan(x,S.out)),p=ctx.createOscillator(),s=ctx.createOscillator();c.frequency.value=r(3900,4700);p.type='square';p.frequency.value=r(13,19);s.frequency.value=r(.35,.7);p.connect(gain(.007,w.gain));s.connect(gain(.006,w.gain));c.connect(w);for(const n of[c,p,s]){n.start();S.src.push(n)}}
   if(a.drone)for(const k of[.5,.75,1.004]){const d=ctx.createOscillator(),h=gain(.022,S.out);d.type='triangle';d.frequency.value=S.root*k;d.connect(filter('lowpass',420,.6,h));d.start();S.src.push(d)}
   S.many={};for(const k in DO){const n=(typeof v[k]=='number'?v[k]:0)+(typeof a[k]=='number'?a[k]:0);if(n&&!(k=='bird'&&(air=='rain'||a.dull)))S.many[k]=n*r(.75,1.3)}
   for(const k in S.many)S.next[k]=t+.4+R()*Math.min(5,1/S.many[k]);out.gain.setValueAtTime(0,t);out.gain.linearRampToValueAtTime(air=='rain'?3.4:a.hiss||a.dull?1.6:2.7,t+fade)},
  /* lay out what happens up to a moment */
  fill(to){if(!S)return;for(const k in S.many)while(S.next[k]<to){DO[k](Math.max(S.next[k],ctx.currentTime+.01));S.next[k]+=-Math.log(1-R()*.98)/S.many[k]+.02}},
  stop(fade=1.6){if(!S)return;const q=S,t=ctx.currentTime;S=null;q.top.gain.cancelScheduledValues(t);q.top.gain.setValueAtTime(q.top.gain.value,t);q.top.gain.linearRampToValueAtTime(0,t+fade);for(const n of q.src)n.stop(t+fade+.1);setTimeout(()=>{q.top.disconnect();q.send.disconnect()},fade*1000+300)}};
 return o}
