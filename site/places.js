/* What each place does to the sound: a gentle filter, the size and hardness of the space, and a little of its own air.
   One row a scene, in the order of the scene menu.
   low: bass, dB | tone: where the place rings, Hz, by how much, dB, how narrowly | high: treble, dB
   space: how far the walls are, ms, how loud they answer, how long | air: pitch of the background, Hz, how much of it */
const NONE=[0,1000,0,1,0,20,0,0,400,0];
export const PLACES={
 'Forest':[[1,900,2,.8,-2,23,.06,.1,3200,.3],[3,350,3,.8,-5,47,.16,.25,900,.3],[-1,1600,3,.9,1,19,.08,.1,2200,.5],[2,600,-3,.8,-4,38,.14,.3,500,.25],[2,1050,5,2,-6,13,.18,.45,700,.5]],
 'Reef':[[2,900,5,1.8,-8,17,.16,.4,300,.5],[4,330,6,1.6,-10,29,.2,.45,240,.5],[7,220,5,1.5,-14,71,.26,.5,120,.8],[3,560,7,3,-8,41,.32,.55,260,.4],[0,1700,5,1.8,-5,11,.16,.4,420,.4]],
 'City':[[2,1500,4,1,2,63,.14,.15,160,.6],[-2,750,-5,.8,1,37,.08,.1,1400,.3],[4,500,-4,.9,-6,53,.2,.4,180,.4],[3,1000,5,1.2,-1,97,.22,.4,110,.7],[3,300,3,.8,-3,21,.06,.1,200,.5]],
 'Ruins':[[-4,1800,3,.8,0,9,.04,0,1200,.4],[2,700,4,1.6,-4,33,.22,.4,2600,.5],[-2,2400,4,1.2,3,27,.24,.35,900,.15],[-1,1100,5,1.3,-1,89,.24,.4,500,.3],[4,380,5,2,-7,45,.3,.5,200,.3]],
 'Crystals':[[-2,2600,5,2.4,4,7,.2,.55,4200,.15],[2,650,5,2.2,-1,12,.2,.5,1000,.2],[-4,3400,6,3,5,5,.22,.55,5200,.2],[-5,1250,5,1.8,3,31,.2,.5,3000,.1],[3,850,5,2,-4,36,.28,.55,450,.35]],
 'Blossom':[[1,1200,-2,.7,2,16,.07,.1,2400,.2],[-3,2000,2,.7,4,14,.05,.05,1500,.7],[2,480,4,.9,-5,28,.16,.35,600,.2],[1,950,6,2.5,-1,10,.24,.5,800,.2],[-2,900,-5,.7,3,18,.03,0,1800,.4]],
 'Space':[[-6,1100,4,1.3,-3,83,.22,.55,90,.5],[-7,2800,5,2,3,61,.2,.55,3800,.15],[1,450,4,1.2,-7,101,.26,.55,80,.9],[-3,2300,7,3.5,-2,6,.26,.55,1200,.4],[-6,1500,7,1.8,-9,15,.2,.4,120,.5]],
 'Volcano':[[5,250,3,1,-4,43,.1,.2,70,1],[6,180,4,1.2,-7,57,.14,.3,60,1.2],[3,500,-4,.8,-9,20,.04,.05,400,.5],[4,1300,5,2,0,77,.22,.45,90,.8],[4,700,4,.9,1,91,.14,.25,55,1.4]],
 'Abandoned factory':[[2,1250,5,2.6,-2,51,.26,.55,100,.7],[4,560,5,2,-6,43,.28,.55,130,.8],[5,400,4,1.4,-4,34,.2,.4,85,1.1],[0,1700,4,1.6,0,73,.12,.2,700,.4],[-1,2300,5,1.4,-5,39,.18,.35,2200,.3]],
 'Snow mountain':[[-1,800,-6,.7,-2,12,.03,0,1100,.3],[-5,1400,4,.9,-8,15,.03,0,900,1.2],[-3,2400,3,1,3,111,.16,.5,1600,.15],[0,1700,6,2.6,1,22,.26,.55,350,.4],[-5,1300,-3,.8,3,121,.1,.2,1300,.5]],
 'New York subway':[[4,750,6,2.8,-4,18,.3,.55,75,1.3],[1,2100,5,1.8,-1,29,.3,.55,110,.7],[3,360,6,2,-9,37,.34,.58,95,.4],[2,1500,7,3,-7,24,.34,.58,220,.5],[-1,1900,3,1,2,69,.1,.15,85,1.1]],
 'Icy tundra':[[-1,600,-4,.7,-1,16,.03,0,900,.7],[-4,2000,4,1.6,2,49,.14,.4,300,.4],[-2,1300,6,2.2,-4,26,.2,.4,1700,.6],[-3,650,4,1.2,3,131,.18,.5,500,.2],[2,420,5,2.4,-4,33,.2,.45,140,.6]],
 'Clouds':[[-3,1500,3,.7,1,14,.03,0,1500,.6],[-2,1900,4,1,2,27,.08,.15,2400,.5],[-1,800,3,.9,-1,18,.04,.05,900,.35],[6,260,5,1.1,-7,118,.2,.45,70,1.3],[0,1250,5,1.9,-1,64,.22,.45,1800,.2]]};
export const placeOf=(name,scene)=>PLACES[name]?.[scene]||PLACES[name]?.[0]||NONE;
/* how much louder or softer a place makes things, so that only the character changes. Measured on the running music */
export const TRIM={Forest:[.84,.63,.89,1.21,.8],Reef:[.8,.47,.44,.58,.87],City:[.78,1.5,1.17,.66,.6],Ruins:[.94,.73,.86,.76,.52],Crystals:[.92,.66,.94,.91,.65],Blossom:[1.04,.97,.57,.75,1.43],Space:[.9,.96,.6,.83,.77],Volcano:[.58,.53,1.35,.7,.6],'Abandoned factory':[.79,.61,.55,.84,.91],'Snow mountain':[1.61,.9,.93,.83,1.24],'New York subway':[.64,.88,.5,.72,.87],'Icy tundra':[1.53,.96,.86,.73,.59],Clouds:[1.01,.94,.86,.48,.84]};
/* how strongly all of it is felt: 0 is no difference between places, 1 is as drawn above */
const LOW=1.2,TONE=1.7,WALL=1.5;
export function makeRoom(ctx,to){
 const gain=(v,d)=>{const g=ctx.createGain();g.gain.value=v;if(d)g.connect(d);return g},filter=(t,f,d)=>{const b=ctx.createBiquadFilter();b.type=t;b.frequency.value=f;if(d)b.connect(d);return b};
 const out=gain(1,to),high=filter('highshelf',3200,out),tone=filter('peaking',1000,high),low=filter('lowshelf',240,tone),input=gain(1,low);
 /* the walls: a short echo that loses its edge each time round */
 const wall=ctx.createDelay(.2),soft=filter('lowpass',3200,wall),back=gain(0,soft),say=gain(0,high);input.connect(soft);wall.connect(back);wall.connect(say);
 /* the air: very quiet noise around one pitch, breathing slowly */
 const n=ctx.createBuffer(1,ctx.sampleRate*3,ctx.sampleRate),d=n.getChannelData(0);for(let i=0;i<d.length;i++)d[i]=Math.random()*2-1;
 const src=ctx.createBufferSource(),air=gain(0,to),hum=filter('bandpass',400,air),sway=ctx.createOscillator(),swayA=gain(0,air.gain);src.buffer=n;src.loop=true;src.connect(hum);src.start();hum.Q.value=1.1;sway.frequency.value=.11;sway.connect(swayA);sway.start();
 let on=false,now=NONE;const level=(k=1.2)=>{const v=on?.028*now[9]*Math.sqrt(1400/Math.max(120,now[8])):0;for(const[p,x]of[[air.gain,v],[swayA.gain,v*.35]])p.setTargetAtTime(x,ctx.currentTime,k)};
 return{input,
  /* move in. At once when the music starts; otherwise as if through a door: it closes a little, then the new place opens up */
  go(p,trim=1,quick=false){now=p;const t=ctx.currentTime,k=quick?.02:.75,to=(q,v,at=t,s=k)=>{q.cancelScheduledValues(at);q.setTargetAtTime(v,at,s)};
   to(low.gain,p[0]*LOW);to(tone.frequency,p[1]);to(tone.gain,p[2]*TONE);to(tone.Q,p[3]);to(out.gain,trim);to(hum.frequency,p[8]);
   if(quick)to(high.gain,p[4]);else{to(high.gain,Math.min(p[4],high.gain.value)-5,t,.25);to(high.gain,p[4],t+.8,.7)}
   /* the walls go quiet before they move: sliding a delay bends the pitch */
   if(quick){to(wall.delayTime,p[5]/1000);wall.delayTime.setValueAtTime(p[5]/1000,t);to(say.gain,p[6]*WALL);to(back.gain,p[7])}
   else{to(say.gain,0,t,.12);to(back.gain,0,t,.12);wall.delayTime.cancelScheduledValues(t);wall.delayTime.setValueAtTime(p[5]/1000,t+.8);say.gain.setTargetAtTime(p[6]*WALL,t+.82,.5);back.gain.setTargetAtTime(p[7],t+.82,.3)}
   level(quick?.4:1.2)},
  awake(v){on=v;level(v?.8:.15)}}}
