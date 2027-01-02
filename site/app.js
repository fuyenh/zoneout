import {createWorld} from './world.js';
import {F,COMMON,rollElement,growMesh,recipe,rng,clamp,lerp,hsl,hex2,toHex} from './growers.js';
import {SOUNDS,WAVES,TONAL,deal,makeSound} from './sound.js';
import {compose,gist,freshSeed,plainGist,OPENINGS} from './score.js';
import {makeTilt} from './tilt.js';
import {ICONS,ready as icons,draw} from './icons.js';
import {KN,button,paint,turning,turn} from './knob.js';
import {makeAmbience} from './ambience.js';
import {SCENES,FIRST,LANDS,LIFE,WEATHER} from './scenes.js';
icons();document.querySelector('#news svg').innerHTML=ICONS.sounds;
const $=i=>document.getElementById(i),esc=s=>String(s).replace(/[&<>"']/g,c=>'&#'+c.charCodeAt(0)+';'),KEY='growing-world-1',phone=()=>innerWidth<=760,low=matchMedia('(pointer:coarse)').matches||(navigator.hardwareConcurrency||8)<=4;
const pick=a=>a[Math.random()*a.length|0],rnd=(a,b)=>a+Math.random()*(b-a);let tt;/* full screen shows only the world, so nothing is announced there */
const toast=(m,act)=>{if(document.body.classList.contains('clean'))return;if(!act&&$('toast').classList.contains('act')&&!$('toast').hidden)return;const t=$('toast');t.textContent=m;t.classList.toggle('act',!!act);if(act){const b=document.createElement('button');b.textContent=act[0];b.onclick=()=>{t.hidden=true;act[1]()};t.append(b)}t.hidden=false;clearTimeout(tt);tt=setTimeout(()=>t.hidden=true,act?9000:2600)};

/* ---------- worlds ---------- */
const E=(kind,seed,p={},x={})=>{const e=rollElement(kind,seed);Object.assign(e.p,p);const{shape,...r}=x;Object.assign(e,r);if(shape)Object.assign(e.shape,shape);return e};
const BASE={time:.5,tint:'#ffffff',clouds:.45,fog:.35,light:1,wind:1,hills:1,waterOn:0,water:.55,waterC:'#1f4a52',g1:'#6c7a3e',g2:'#8d8573',g3:'#8f7a58',grid:0,gridC:'#ff3d7f',air:0,airAmt:.5,airC:'#ffffff',snow:0,lava:0,void:0,stars:0,nebula:0,nebC:'#2f7fd6',land:0,sunDir:0,windDir:70,gust:.35,rain:0,snowfall:0,thunder:0,fire:0,haze:0,hazeC:'#e6cfae',mist:0,indoor:0,puff:0,vol:0,sea:0};
const CAM={speed:7,alt:3.6,side:0,yaw:0,pitch:0,fov:62,sway:1,bounce:.3,focus:16},LOOK={bloom:.9,exposure:1,contrast:1.05,saturation:1.08,hue:0,ao:.8,dof:.14,rays:.9,vignette:.4,grain:.25,fringe:.2,kaleido:0,mirror:0,fade:1};
const FX={grid:0,cell:3,line:1.4,lineC:'#5cf2cf',place:0,noise:0,ntype:0,nscale:2,nspeed:.6,nglow:0,nglowC:'#ffb35c',iri:0,iriS:1,wave:0,wlen:26,ripple:0,glitch:0,slice:0,static:0,beat:0,toon:0,ink:.6,paint:.6,clay:0,woven:0,wash:0,riso:0,pix:0,pixN:144,pixD:.7,pixG:.4,ref:.5,refBlur:.35,refRip:.35};
const KEEP=()=>({lineC:st.fx.lineC,nglowC:st.fx.nglowC,ref:st.fx.ref,refBlur:st.fx.refBlur,refRip:st.fx.refRip,...Object.fromEntries(ART.map(k=>[k,st.fx[k]]))});
/* art styles sit on top of the other effects; tap again to switch one off */
const ART=['toon','ink','paint','clay','woven','wash','riso','pix','pixN','pixD','pixG'];/* every scene is printed with the same inks each time */const inksOf=()=>Math.max(0,Object.keys(W).indexOf(st.name))*2+(st.scene||0);
const W={
Forest:()=>({world:{time:.31,fog:.42,clouds:.4,g1:'#5d6d33',g2:'#7c7462',g3:'#7a6a48',air:1,airAmt:.35,airC:'#ffe9a8',hills:.8},cam:{speed:6,alt:2.6,focus:13},els:[E('tree',11,{density:.72,height:12,clear:3.4},{c1:'#6a5442',c2:'#6d9434',shape:{levels:3,kids:4,trunk:.4,leaves:1.1}}),E('conifer',4,{density:.6,height:18,clear:6},{c2:'#48704e'}),E('fern',8,{density:.7,height:1.3},{c2:'#6f9a3a'}),E('grass',3,{density:.62,height:.9},{c1:'#7f9a3e',shape:{with:4,and:5}}),E('flower',12,{density:.35,height:.8},{c2:'#fff0dc'}),E('mushroom',5,{density:.45,height:.9,clear:1.6,glow:0},{c1:'#c65138'}),E('rock',2,{density:.5,height:1.6,clear:3})]}),
Reef:()=>({world:{time:.52,tint:'#3fc0c8',clouds:.7,fog:.6,light:.9,g1:'#8f9a7a',g2:'#5e7f86',g3:'#c9bf98',air:4,airAmt:.5,airC:'#d8fbff',wind:.8,hills:.7},cam:{speed:4.5,alt:4.5,sway:1.6,focus:12},look:{bloom:1.2,rays:1.3},els:[E('coral',7,{density:.65,height:3.2,clear:2.6,glow:.5},{c1:'#f06a55'}),E('coral',23,{density:.5,height:2.2,clear:2.2,glow:.7},{c1:'#8a7ff0',c2:'#8af2ff',shape:{spread:1.1,girth:.7}}),E('kelp',5,{density:.6,height:11,clear:5}),E('jelly',3,{density:.6,height:2.6,glow:1.6}),E('rock',9,{density:.5,height:4,clear:4}),E('grass',6,{density:.45,height:1.2},{c1:'#5fa88a',shape:{tip:.6}})]}),
City:()=>({world:{time:.8,tint:'#c9b0ff',clouds:.6,fog:.4,g1:'#2b2f38',g2:'#23262e',g3:'#17191f',grid:1,gridC:'#ff3d7f',hills:.12,waterOn:1,water:.02,waterC:'#0a0d14',air:3,airAmt:.6,airC:'#a9b8d8'},cam:{speed:13,alt:7,bounce:.6,focus:40},look:{bloom:1.5,contrast:1.12,fringe:.6},els:[E('tower',3,{density:.8,height:52,clear:9,glow:1.5,beat:.3},{win:.45,c2:'#33d6ff'}),E('tower',18,{density:.7,height:30,clear:7,glow:1.7,beat:.5},{win:.55,c2:'#ff3d7f',shape:{round:1}}),E('gate',2,{density:.45,height:13,glow:3.4,beat:.6},{c2:'#ff3d7f'}),E('orb',8,{density:.5,height:.8,glow:3},{c2:'#ffb02e'})]}),
Ruins:()=>({world:{time:.7,fog:.4,clouds:.35,g1:'#c79a62',g2:'#a8794f',g3:'#d9b47c',air:2,airAmt:.25,airC:'#f2d6a4',hills:1.2},cam:{speed:7,alt:3.4,focus:20},look:{rays:1.2},els:[E('head',4,{density:.6,height:11,clear:5}),E('column',6,{density:.7,height:9,clear:3.5,vary:.2}),E('column',9,{density:.6,height:4.5,clear:3},{shape:{broken:1}}),E('arch',1,{density:.35,height:19}),E('palm',5,{density:.5,height:9}),E('obelisk',8,{density:.4,height:16,clear:7}),E('grass',14,{density:.34,height:1},{c1:'#b8a052',shape:{sort:3,with:1}}),E('rock',12,{density:.6,height:2})]}),
Crystals:()=>({world:{time:.86,tint:'#a9c4ff',clouds:.3,fog:.38,g1:'#3a4058',g2:'#2c2f45',g3:'#4d5270',waterOn:1,water:.5,waterC:'#142044',air:1,airAmt:.6,airC:'#9fd0ff',hills:1.5},cam:{speed:6,alt:4,bounce:.5,focus:16},look:{bloom:1.4},els:[E('crystal',6,{density:.7,height:9,clear:4,glow:.9,beat:.6},{c1:'#7aa9ea',c2:'#4f9dff'}),E('crystal',31,{density:.6,height:3.5,clear:2.4,glow:1.2,beat:.8},{c1:'#e79ac2',c2:'#ff5da2'}),E('mushroom',17,{density:.6,height:4,clear:3,glow:1.3},{c1:'#9a8fc4',c2:'#62e6d0'}),E('gate',5,{density:.3,height:12,glow:2.4},{c2:'#7dd8ff',shape:{sides:6,rings:3}}),E('orb',4,{density:.6,height:.6,glow:3},{c2:'#6fd3ff'})]}),
Blossom:()=>({world:{time:.27,tint:'#ffe6ea',clouds:.5,fog:.42,g1:'#7f9a50',g2:'#a08f7c',g3:'#d8c4a2',waterOn:1,water:.6,waterC:'#4f7f86',air:2,airAmt:.55,airC:'#ffc3d4',hills:1.1},cam:{speed:5.5,alt:2.8,focus:13},look:{rays:1.2,saturation:1.12},els:[E('tree',44,{density:.75,height:9,clear:3.2,mix:.2},{c1:'#5b463b',c2:'#f29db8',shape:{levels:3,kids:4,spread:.95,gnarl:1.2,droop:.35,trunk:.3,leaves:1.4}}),E('flower',21,{density:.7,height:.9},{c2:'#ffd0de'}),E('grass',9,{density:.65,height:.8},{c1:'#93b155',shape:{with:4,and:1}}),E('orb',2,{density:.55,height:.9,glow:2},{c1:'#ffe2b8',c2:'#ff9d5d'}),E('gate',12,{density:.22,height:9,glow:1.2},{c1:'#b8402c',c2:'#ffb07a',shape:{sides:4,rings:1,thick:1.8}}),E('rock',31,{density:.5,height:1.8})]}),
Space:()=>({world:{void:1,hills:0,time:.6,clouds:0,fog:.12,light:1.4,stars:1.3,nebula:1,nebC:'#2a86d8',air:1,airAmt:.3,airC:'#cfe2ff',g1:'#4a4a55'},cam:{speed:12,alt:6,sway:1.8,fov:66,focus:30},look:{bloom:1.2,rays:1.3,contrast:1.1},els:[E('asteroid',3,{density:.62,height:5,clear:4,vary:.8}),E('asteroid',16,{density:.6,height:1.6,clear:2.2,vary:.7},{c1:'#a58570'}),E('planet',7,{density:.48,height:46,clear:22,glow:.4},{c1:'#d98b5c',shape:{ring:1.1,gas:.8}}),E('planet',21,{density:.55,height:20,clear:12,glow:0},{c1:'#7fa3cf',shape:{ring:0,gas:.15}}),E('crystal',9,{density:.3,height:5,clear:4,glow:1.2},{c1:'#9fe0cf',c2:'#45f0c0'}),E('gate',4,{density:.32,height:15,glow:2.6},{c2:'#ffae5a',shape:{sides:12,rings:2,depth:4}})]}),
Volcano:()=>({world:{time:.8,tint:'#ffd2c0',clouds:.7,fog:.15,light:1.15,g1:'#3b3331',g2:'#292424',g3:'#4a3d38',hills:1.5,lava:1,waterOn:1,water:.45,waterC:'#2a0a04',air:5,airAmt:.5,airC:'#ff8a3a',wind:1},cam:{speed:7,alt:4.2,focus:24},look:{bloom:1.3,rays:.8,contrast:1.1},els:[E('volcano',5,{density:.8,height:62,clear:6,glow:2.8}),E('rock',8,{density:.65,height:3,clear:3},{c1:'#5c504c'}),E('rock',19,{density:.6,height:1.2,clear:1.8},{c1:'#4a4242'}),E('tree',27,{density:.5,height:9,clear:3,mix:.1},{c1:'#4a3d38',c2:'#5a4a40',shape:{leaves:0,levels:3,kids:3,gnarl:1.5}}),E('crystal',12,{density:.5,height:4.5,clear:3,glow:.25},{c1:'#3a323c',c2:'#ff5a1e'})]}),
'Abandoned factory':()=>({world:{time:.67,tint:'#e4e8d2',clouds:.55,fog:.36,light:1.15,g1:'#77736a',g2:'#6a645c',g3:'#5f5c56',hills:.32,waterOn:1,water:.17,waterC:'#26302b',air:1,airAmt:.45,airC:'#ffe6bd',wind:.5},cam:{speed:5.5,alt:3.2,fov:68,focus:16},look:{rays:1.8,bloom:1.1,contrast:1.1,saturation:.95,grain:.35},els:[E('hall',6,{density:.96,height:18,glow:.7},{c1:'#8a8f88',c2:'#dfe6c8',shape:{ruin:.55,wide:1.15,bay:1.1,crane:1}}),E('machine',3,{density:.72,height:5.2,clear:2.6,glow:1.4},{c1:'#7f9a8c',shape:{type:0}}),E('machine',14,{density:.66,height:4,clear:2.4,glow:1},{c1:'#c79a3a',shape:{type:1}}),E('machine',25,{density:.6,height:4.6,clear:2.6,glow:1.2},{c1:'#b5583c',shape:{type:2}}),E('gears',9,{density:.55,height:3.4,clear:2.4}),E('tank',5,{density:.55,height:6.5,clear:3.4,glow:.8},{c1:'#a8765a'}),E('pipes',8,{density:.6,height:3.6,clear:2.4}),E('digger',4,{density:.55,height:5.4,clear:3},{c1:'#d9a02e'}),E('grass',17,{density:.5,height:.85,clear:.9},{c1:'#7f8f4a',shape:{with:5,and:1}}),E('fern',12,{density:.35,height:.9,clear:1.3},{c2:'#6f8f45'})]}),
'Snow mountain':()=>({world:{time:.37,tint:'#d3e6ff',clouds:.3,fog:.13,light:.85,snow:.9,g1:'#aebbc9',g2:'#5f6977',g3:'#b9c5d2',hills:1.3,waterOn:1,water:.4,waterC:'#6fa6bc',air:2,airAmt:.6,airC:'#ffffff',wind:1.4},cam:{speed:7,alt:4,focus:22},look:{bloom:.6,saturation:1.12,contrast:1.12,exposure:.85},els:[E('peak',4,{density:.9,height:80,clear:4},{shape:{snow:.7,jag:1.2}}),E('conifer',9,{density:.66,height:13,clear:4},{c2:'#4a6f5c'}),E('conifer',31,{density:.5,height:6,clear:2.6},{c2:'#557a64'}),E('rock',6,{density:.6,height:1.8,clear:3},{c1:'#a7adb6',shape:{form:2}}),E('crystal',22,{density:.4,height:3.2,clear:2.6,glow:.15},{c1:'#bfe4f5',c2:'#9adfff'})]}),
'New York subway':()=>({world:{indoor:.96,time:.86,tint:'#ffdcb4',fog:.24,clouds:.2,light:1.6,hills:.02,g1:'#191716',g2:'#191716',g3:'#191716',air:1,airAmt:.18,airC:'#ffd8a0',wind:.5},cam:{speed:10,alt:2.7,fov:72,focus:18,bounce:.35},look:{bloom:1.25,contrast:1.12,vignette:.55,grain:.3},els:[E('tunnel',3,{density:.99,height:6,glow:2},{c1:'#ffffff',c2:'#ffc880',shape:{grime:.35,tags:1}}),E('train',9,{density:.85,height:3.7,glow:2},{c1:'#c8ccd2',c2:'#fff0d0',shape:{line:2,paint:.35}})]}),
'Icy tundra':()=>({world:{time:.7,tint:'#ffe8d8',fog:.17,clouds:.4,light:1.05,snow:.55,hills:.45,g1:'#a8a088',g2:'#8a8c88',g3:'#b8b4a8',waterOn:1,water:.25,waterC:'#5f8aa0',wind:1.7,snowfall:.18},cam:{speed:5.5,alt:3,focus:20},look:{rays:1.4,bloom:.85,exposure:.95},els:[E('grass',14,{density:.8,height:.9,clear:1.6},{c1:'#b89a5a',shape:{sort:3,with:1,and:5}}),E('flower',7,{density:.6,height:.8,clear:1.8},{c1:'#a8a070',c2:'#ffffff',shape:{heads:5,bloom:1.1,cup:1.2}}),E('slabs',5,{density:.45,height:1.7,clear:3.4},{shape:{flat:.6}}),E('rock',6,{density:.5,height:1.4,clear:3},{c1:'#8f8f8c'}),E('berg',13,{density:.4,height:18,clear:36},{})]}),
Clouds:()=>({world:{time:.56,tint:'#d4e6ff',fog:.1,clouds:.4,light:.86,hills:.9,land:6,puff:1,vol:1,g1:'#e6ebf4',g2:'#8fa8d2',g3:'#dfe6f2',wind:.7,air:1,airAmt:.15,airC:'#ffffff'},cam:{speed:8,alt:6.5,fov:70,focus:34},look:{rays:1.3,bloom:.7,exposure:.92,contrast:1.14,saturation:1.25},els:[E('cloud',4,{density:.7,height:40,clear:11,vary:.75},{c1:'#ffffff',shape:{tower:.85,puffs:38,wide:1.1}}),E('cloud',17,{density:.7,height:10,clear:7,vary:.6},{c1:'#fbf8ff',shape:{tower:.15,puffs:24,wide:1.6}}),E('cloud',29,{density:.3,height:3.6,clear:5},{c1:'#ffffff',shape:{tower:.1,puffs:14,wide:1.7}})]})};
const life=(n,i)=>(LIFE[n]?.[i]||[]).map(a=>E(...a));
const sceneOf=(n,i)=>{const q=i&&SCENES[n]?.[i-1],wx=WEATHER[q?q.n:FIRST[n]];if(!q){const s=W[n]();return{...s,world:wet({...s.world,...wx}),els:[...s.els,...life(n,0)]}}return{world:wet({...q.world,...wx}),cam:q.cam,look:q.look,sfx:q.fx,els:[...q.els.map(a=>E(...a)),...life(n,i)]}};
function randomWorld(){const h=Math.random(),kinds=Object.keys(F).filter(k=>!F[k].hidden&&!F[k].run),n=4+(Math.random()*3|0),ks=[pick(['tree','conifer','palm','crystal','coral','tower','column','kelp','mushroom'])];while(ks.length<n){const k=pick(kinds);if(ks.filter(x=>F[x].place=='path').length&&F[k].place=='path')continue;ks.push(k)}const odd=Math.random()<.6,tm=rnd(.05,.95);
 const els=ks.map((k,i)=>{const e=rollElement(k);if(odd){e.c2=hsl(h+pick([0,.08,.5,.58]),rnd(.5,.95),rnd(.45,.75));if(Math.random()<.5)e.c1=hsl(h+rnd(-.1,.1),rnd(.15,.6),rnd(.3,.7))}if(!i)e.p.density=rnd(.6,.85);return e});
 return{world:wet({time:tm,tint:Math.random()<.55?hsl(h,.6,.82):'#ffffff',clouds:rnd(.2,.8),fog:rnd(.25,.55),hills:rnd(.4,1.8),land:Math.random()<.5?0:1+Math.random()*5|0,g1:odd?hsl(h+rnd(-.1,.1),rnd(.15,.5),rnd(.25,.5)):pick(['#6c7a3e','#a88a5a','#5b6066']),g2:hsl(h+.05,.15,rnd(.3,.5)),g3:hsl(h+.1,.2,rnd(.35,.6)),waterOn:+(Math.random()<.45),waterC:hsl(h+.5,.5,.2),air:Math.random()*5|0,airAmt:rnd(.2,.7),airC:hsl(h+.5,.8,.85),grid:Math.random()<.2?1:0,gridC:hsl(h+.5,1,.6),wind:rnd(.4,1.8),...pick([{},{},{},{},{snow:rnd(.5,1)},{lava:rnd(.5,1.4),air:5,airC:'#ff8a3a'},{void:1,hills:0,stars:1.2,nebula:rnd(.5,1.5),nebC:hsl(h,.75,.5),clouds:0,fog:.12,time:.6,tint:'#ffffff',waterOn:0,light:1.2},{stars:1,nebula:rnd(.3,1),nebC:hsl(h,.7,.45),time:rnd(.84,.98)}]),...pick([{},{},{},{mist:rnd(.3,.8)},{haze:rnd(.2,.6),hazeC:hsl(h,.4,.7)},{rain:rnd(.3,.9),clouds:.9},{rain:1,thunder:.6,clouds:1,wind:2.3,gust:.8},{fire:rnd(.3,.8)}]),sunDir:rnd(-90,90),windDir:rnd(-180,180),gust:rnd(.1,.9)}),cam:{speed:rnd(5,12),alt:rnd(2.6,7)},els}}

/* ---------- state and engine ---------- */
const st={world:{...BASE},cam:{...CAM},look:{...LOOK},fx:{...FX},elements:[],fogMul:1,name:'Forest',scene:0},cfg={bpm:120,q:low?1:2,evolve:0,crowd:.5,vol:.8,mstyle:0,mlen:2};
let sel=null,tab='el',planting=false,world=null,want=null,phase=0;
/* the controls of one voice: key, name, what it does to the model, range, resting value */
const VOX=[['pi','Pitch','low is big',-1,1,0],['len','Length','long is tall',-1,1,0],['br','Brightness','bright shines',-1,1,0],['wob','Wobble','it writhes',0,1,0],['grit','Grit','',0,1,0],['busy','How often','more of them',-1,1,0],['ec','Echo','it pulses again',0,1,0],['vol','Volume','it swells',0,2,1]],ROUGH={sine:'it bulges',triangle:'facets',sawtooth:'spikes',square:'blocks'};
const slim=e=>({kind:e.kind,seed:e.seed,shape:e.shape,p:e.p,c1:e.c1,c2:e.c2,win:e.win,recipe:e.recipe,name:e.name,rg:e.rg,snd:e.snd,auto:e.auto?1:0,odd:e.odd?1:0,deco:e.deco?1:0,z:e.asleep?1:0});
/* the land that stands here. st.name is already the next one while that is still being built, so a save goes by this */let here=null;const dump=()=>({v:1,name:here?here[0]:st.name,scene:here?here[1]:st.scene,world:st.world,cam:st.cam,look:st.look,fx:st.fx,cfg,els:st.elements.filter(e=>!e.dying&&!e.guest&&e.kind!='model').map(slim),t:Date.now(),s:world?.cam.s||0,th:shot,wx:wxOn,ws:{on:WS.on?1:0,seed:WS.seed,step:Math.floor(beat*4),x:WS.x,mix:WS.mix,mute:WS.mute?1:0,mine:[...WS.mine],sky:WS.sky||'',was:WS.was,mu:WS.on&&snd?.score||0,op:WS.op||0,gr:WS.on&&snd?.ground||0}});const freeze=()=>JSON.parse(JSON.stringify(dump()));let shot='',ready=0;/* false until you are in a land, so that opening the app never overwrites the last one */
let sv,rev=0,epoch=0;const flush=()=>{clearTimeout(sv);if(ready)try{localStorage.setItem(KEY,JSON.stringify(dump()))}catch(e){}},save=()=>{rev++;clearTimeout(sv);sv=setTimeout(flush,600)};
const HEX=/^#[0-9a-f]{6}$/i,safe=(o,d)=>{const r={...d};for(const k in d){const v=o?.[k];if(typeof d[k]=='string'){if(HEX.test(v))r[k]=v}else if(isFinite(v)&&v!==null)r[k]=+v}return r};
function safeEl(o){if(!o||!Object.hasOwn(F,o.kind)||o.kind=='model'||(o.kind=='recipe'&&!Array.isArray(o.recipe?.parts)))return null;const e=rollElement(o.kind,o.seed>>>0);e.p=safe(o.p,e.p);for(const q of F[o.kind].shape)if(isFinite(o.shape?.[q.k]))e.shape[q.k]=clamp(+o.shape[q.k],q.a,q.b);for(const k of['c1','c2'])if(HEX.test(o[k]))e[k]=o[k];if(isFinite(o.win))e.win=+o.win;if(o.recipe)e.recipe=o.recipe;if(o.name)e.name=String(o.name).slice(0,28);if(o.rg)e.rg=o.rg|0;if(o.auto)e.auto=1;if(o.odd)e.odd=1;if(o.deco)e.deco=1;if(o.z)e.zz=1;if(o.snd&&Object.hasOwn(SOUNDS,o.snd.k)&&Object.hasOwn(WAVES,o.snd.w)){e.snd={k:o.snd.k,w:o.snd.w,seed:o.snd.seed|0};if(o.snd.u)e.snd.u=1;if(o.snd.wu)e.snd.wu=1;for(const[k,,,a,b]of VOX)if(isFinite(o.snd[k]))e.snd[k]=clamp(+o.snd[k],a,b)}return e}
/* trains need rails: give them plain track where a world has no line of its own */
const onRails=els=>{if(els.some(e=>F[e.kind].run)&&!els.some(e=>F[e.kind].bay))els.push(rollElement('track'));return els};
function addEl(e,quiet){if(!quiet&&F[e.kind].run){const on=st.elements.filter(x=>!x.dying);if(on.some(x=>x.kind=='vault')&&!on.some(x=>F[x.kind].rails)){toast('This station has only your own track, so trains cannot pass here.');return}if(!on.some(x=>F[x.kind].bay))addEl(rollElement('track'),true)}e.id||=Math.random().toString(36).slice(2,9);if(!quiet)e.hot=1;world.build(e);st.elements.push(e);e.cv=document.createElement('canvas');world.portrait(e,e.cv);if(!quiet){sel=e;tab='el';dock();panel(true)}save()}
function removeEl(e,now){if(now)drop(e);else e.dying=1;if(sel===e)sel=null;planting=false;dock();panel();save()}
const drop=e=>{world.strip(e);st.elements=st.elements.filter(x=>x!==e)};
/* a scene can bring its own effect settings; they leave with it unless you changed them */
let lent=null;const lend=(v,old=st.fx)=>{lent=v?{v,old:Object.fromEntries(Object.keys(v).map(k=>[k,old[k]]))}:null};
function settle(s){epoch++;GR.mine=s.els.map(e=>e.kind);give();J.base=null;J.to={};J.own=0;if(s.jr){SQ.from=null;SQ.rb=32}if(s.id){st.name=s.id[0];st.scene=s.id[1]}{const was=here;here=[st.name,st.scene];trail(was,s)}if(s.fx)lent=null;if(lent){for(const k in lent.v)if(st.fx[k]===lent.v[k])st.fx[k]=lent.old[k];lent=null}if(s.sfx){lend(s.sfx);Object.assign(st.fx,s.sfx)}Object.assign(st.world,BASE,s.world);home={...st.world};wxOn='';Object.assign(st.cam,CAM,s.cam);Object.assign(st.look,LOOK,s.look);drew={c:{...st.cam},l:{...st.look}};if(s.fx)Object.assign(st.fx,s.fx);if(s.fx)lend(SCENES[st.name]?.[st.scene-1]?.fx,FX);sel=null}
function apply(s){settle(s);for(const e of[...st.elements])drop(e);for(const e of onRails([...s.els]))addEl(e,true);dock();panel();chips();bar();save()}
/* ---------- morphing: the next world is built out of sight, one piece per frame, then both share the stage ----------
   old things shrink back, new ones grow, and land, water, sky, light and camera slide from one to the other */
let M=null;const TR={back:[],on:[]};
const target=s=>{const w={...BASE,...s.world},v=w.void>.5?1:0,fx={...st.fx};if(lent)for(const k in lent.v)if(fx[k]===lent.v[k])fx[k]=lent.old[k];Object.assign(fx,s.sfx,s.fx);return{b:1,water:w.waterOn&&!v?w.water:-99,amp:v?0:Math.max(.015,w.hills),empty:v,place:fx.place,land:Math.round(w.land||0)}};
function prepare(s,go){forget();M={s,go,env:target(s),todo:onRails([...s.els]),els:[],t:0,run:false,ready:false};world.M.land(M.env.land)}
function forget(){if(!M||M.run)return;for(const e of M.els)world.strip(e);for(const e of M.todo)delete e.pre;world.M.cancel();M=null}
function begin(){const s=M.s,old=st.elements.filter(e=>e.parts);M.from={world:{...shown.world},cam:{...shown.cam},look:{...(shown.look||st.look)}};const a={...world.M.env(),b:0};settle(s);M.env=target(s);for(const e of old){e.dying=1;e.env=a;e.fade=e.U.uGrow.value;e.f0=e.fade;e.re=null}for(const e of M.els){e.env=M.env;e.fade=0;e.dirty=true;e.id||=Math.random().toString(36).slice(2,9)}
 st.elements=[...M.els,...old];M.run=true;M.t=0;shown.look={...M.from.look};const k=s.front??(cfg.mstyle==1?1:0);for(const e of old)e.U.uFr.value=-k;for(const e of M.els)e.U.uFr.value=k;M.len=s.quick||clamp((s.bars||cfg.mlen)*240/cfg.bpm,.8,40);world.M.begin(a,M.env,k);dock();if(['world','weather','cam','el','pic'].includes(tab))panel();chips();bar();save()}
const mixAll=(a,b,e,o)=>{for(const n in b)o[n]=typeof b[n]=='string'?(a[n]===b[n]?b[n]:toHex(hex2(a[n]).map((x,i)=>lerp(x,hex2(b[n])[i],e)))):lerp(a[n]??b[n],b[n],e);return o};
function morph(dt){if(!M)return;if(!M.run){if(M.todo.length){if(world.grow(M.todo[0]))return;const e=M.todo.shift();world.build(e);e.env=M.env;world.M.prime(e,T);e.cv=document.createElement('canvas');world.portrait(e,e.cv);M.els.push(e)}else if(!M.ready)M.ready=world.M.land(M.env.land);if(!(M.ready&&M.go))return;begin();return}
 M.t+=dt*(want?4:1);const p=clamp(M.t/M.len),e=p*p*(3-2*p),a=M.from,w=shown.world;
 for(const x of st.elements){if(x.env===M.env)x.fade=clamp((p-.22)/.74);else if(x.f0!=null)x.fade=x.f0*(1-clamp(p/.66))}
 mixAll(a.world,st.world,e,w);if(!a.world.waterOn&&st.world.waterOn)w.waterC=st.world.waterC;else if(a.world.waterOn&&!st.world.waterOn)w.waterC=a.world.waterC;
 if(a.world.air!==st.world.air){const f=p<.5;w.air=f?a.world.air:st.world.air;w.airC=f?a.world.airC:st.world.airC;w.airAmt=(f?a.world.airAmt:st.world.airAmt)*Math.abs(2*p-1)}
 mixAll(a.cam,st.cam,e,shown.cam);shown.look||={};mixAll(a.look,st.look,e,shown.look);for(const k of['kaleido','mirror'])shown.look[k]=(p<.5?a.look:st.look)[k];world.M.set(e);
 if(p>=1){for(const x of[...st.elements])if(x.env&&x.env!==M.env)drop(x);for(const x of st.elements){x.fade=x.f0=null;if(x.U){x.U.uGrow.value=1;x.U.uFr.value=0}}world.M.end(st.elements);shown.world={...st.world};shown.cam={...st.cam};shown.look=null;M=null;bar()}}
/* travel: fog closes in, the world changes inside it, fog opens */
function travel(name,i=0){const s=name=='Random'?randomWorld():sceneOf(name,i);if(M&&!M.run)forget();st.name=name;st.scene=i;want=s;SQ.from=null;chips();bar()}
const step=d=>{if(W[st.name])travel(st.name,(st.scene+d+5)%5)};

/* ---------- dock and options ---------- */
const nameOf=e=>e.name||F[e.kind].n;
function chips(){$('wn').textContent=SCENES[st.name]?sceneName(st.name,st.scene):st.name=='Random'?'Somewhere new':'My land';under2();badge();if(tab=='worlds')panel()}
const under2=()=>{const t=AU.stuck&&A.src=='world'&&!PZ?'Tap to bring the sound back':st.name=='Random'?'Random world':st.name||'Your own';if($('ww').textContent!=t)$('ww').textContent=t};
const elsBox=$('els');
function dock(){const d=elsBox;d.textContent='';const g=document.createElement('button');g.className='el add';g.innerHTML='<svg class="i"><use href="#i-add"/></svg><span>Add</span>';g.onclick=()=>openTray(null);d.append(g);for(const e of st.elements){if(e.dying||e.guest)continue;const b=document.createElement('button');b.className='el'+(e===sel?' on':'');const s=document.createElement('span');s.textContent=nameOf(e);b.append(e.cv,s);b.onclick=()=>{sel=sel===e?null:e;planting=false;dock();panel()};d.append(b)}}
const CATS=['Any','Trees','Plants','Stone','Mountains','Space','Factory','Creatures','Sea life','Sky','Floating','City','Gates'];let cat='Any',tray=null,opts=[];
function openTray(swap){tray={swap};$('menu').hidden=true;$('tray').hidden=false;$('panel').hidden=true;$('tt').textContent=swap?'Swap '+nameOf(swap).toLowerCase():'Add an object';mark();$('cats').hidden=!!swap;$('say').hidden=!!swap||!canSay;$('cats').innerHTML=CATS.map(c=>`<button data-c="${c}" class="${c==cat?'on':''}">${c}</button>`).join('')+(swap?'':'<button data-c="glb">Use my GLB</button>');roll()}
function roll(){const box=$('opts');box.textContent='';const ks=Object.keys(F).filter(k=>!F[k].hidden&&(cat=='Any'||F[k].cat==cat));const deck=[...ks].sort(()=>Math.random()-.5);opts=[0,1,2,3].map(i=>{const e=tray.swap?rollElement(tray.swap.kind,undefined,tray.swap):rollElement(deck[i%deck.length]);if(tray.swap?.name)e.name=tray.swap.name;if(Math.random()<.18&&e.c2!='#ffffff')e.c2=hsl(Math.random(),.75,.6);return e});
 opts.forEach(e=>{const b=document.createElement('button'),c=document.createElement('canvas'),n=document.createElement('b'),s=document.createElement('small');n.textContent=nameOf(e);const sh=F[e.kind].shape.map(q=>[q,(e.shape[q.k]-q.d)/(q.b-q.a)]).sort((a,b)=>Math.abs(b[1])-Math.abs(a[1]))[0];s.textContent=sh&&Math.abs(sh[1])>.05?sh[0].l+(sh[1]>0?': high':': low'):Math.round(e.p.height)+' m tall';b.append(c,n,s);b.onclick=()=>choose(e);box.append(b);world.portrait(e,c)})}
function choose(e){const old=tray.swap;$('tray').hidden=true;if(old){old.dying=1;const i=st.elements.indexOf(old);addEl(e);st.elements=st.elements.filter(x=>x!==e);st.elements.splice(i,0,e);dock()}else addEl(e);toast(nameOf(e)+' is growing')}
$('reroll').onclick=roll;$('tx').onclick=()=>{tab='el';dock();panel(true)};$('cats').onclick=e=>{const c=e.target.dataset.c;if(!c)return;if(c=='glb'){$('glb').value='';return $('glb').click()}cat=c;[...$('cats').children].forEach(b=>b.classList.toggle('on',b.dataset.c==c));roll()};

/* ---------- inventing with Claude ---------- */
let sample=null,canSay=false;
/* on its own site there is no Claude: files are saved by the browser itself */
if(window.claude)$('ab').remove();window.claude?.use?.('sample').then(s=>{sample=s;canSay=!!s;if(!$('tray').hidden&&!tray.swap)$('say').hidden=!s}).catch(()=>{});
const SAY=d=>`Design one 3D element for an endless flying scene, as a recipe of simple solids. Reply with only JSON:
{"name":"Two words","place":"ground"|"air","height":metres,"parts":[...]}
Each part: {"shape":"box"|"sphere"|"cylinder"|"cone"|"torus"|"petal","pos":[x,y,z],"size":[w,h,d],"rot":[rx,ry,rz] radians,"color":"#rrggbb","glow":0..1,"repeat":n,"stack":[dx,dy,dz]}
The model stands on y=0, y up, about 1 unit tall, centered on x=z=0. Every shape is centered on pos and fills size. "repeat" copies a part n times in a ring around the y axis at pos's distance from it, or, if "stack" is given, n times offset by that step. A petal is a flat curved leaf, a torus lies flat.
Use 8 to 24 parts. Get the silhouette right first so it is recognisable from far away, let parts overlap so nothing floats loose, then add detail. Rich, natural material colors. glow only on things that would light up.
The element: """${d}"""`;
$('say').onsubmit=async e=>{e.preventDefault();const d=$('desc').value.trim();if(!d)return $('desc').focus();const b=$('say').querySelector('button');b.disabled=true;$('snote').textContent='Claude is building it…';try{const r=await sample.json(SAY(d),{cache:false}),parts=(Array.isArray(r?.parts)?r.parts:[]).filter(p=>p&&typeof p=='object').slice(0,40);if(!parts.length)throw{code:'invalid_json'};const el=rollElement('recipe');el.name=String(r.name||d).slice(0,28);el.recipe={parts,air:r.place=='air'};el.p.height=clamp(+r.height||4,.4,60);el.p.glow=parts.some(p=>p.glow>0)?1.6:0;el.p.clear=clamp(el.p.height*.3,2,9);$('desc').value='';$('snote').textContent='';$('tray').hidden=true;addEl(el);toast(el.name+' is growing')}catch(x){$('snote').textContent={not_granted:'Claude was not allowed here. Allow it to invent elements.',rate_limited:'Claude is at its usage limit. Try again later.',refused:'Claude declined that one. Try another idea.',sampling_disabled:'Claude is off for this account.'}[x?.code]||'That one did not come together. Try again or reword it.'}b.disabled=false};
/* your own model: every mesh is merged, textures are sampled into vertex colors */
$('glb').onchange=async()=>{const f=$('glb').files[0];if(!f)return;$('snote').textContent='Reading your model…';try{const{GLTFLoader}=await import('three/addons/loaders/GLTFLoader.js');const buf=await f.arrayBuffer(),g=await new Promise((ok,no)=>new GLTFLoader().parse(buf,'',ok,no));const el=rollElement('model');el.mesh=flatten(g.scene);el.meshR=el.mesh.r;el.name=f.name.replace(/\.glb$/i,'').slice(0,28);$('snote').textContent='';$('tray').hidden=true;addEl(el);toast('Your model is in. It is not kept after a reload.')}catch(y){$('snote').textContent=y?.message?.startsWith('Too')?y.message:'That file could not be read. Use a GLB without Draco or Meshopt compression.'}};
function flatten(root){const T=world.THREE,p=[],n=[],t=[],c=[],ix=[];root.updateMatrixWorld(true);const v=new T.Vector3(),nm=new T.Matrix3();root.traverse(o=>{if(!o.isMesh)return;const g=o.geometry;if(!g.attributes.normal)g.computeVertexNormals();const P=g.attributes.position,N=g.attributes.normal,U=g.attributes.uv,m=[o.material].flat()[0],b=p.length/3;if(b+P.count>60000)throw Error('Too detailed: keep it under 60,000 points.');nm.getNormalMatrix(o.matrixWorld);let px=null;const im=m.map?.image;if(im&&U)try{const k=document.createElement('canvas');k.width=k.height=256;const q=k.getContext('2d');q.drawImage(im,0,0,256,256);px=q.getImageData(0,0,256,256).data}catch(e){}const L=x=>x<.04?x/12.92:((x+.055)/1.055)**2.4;for(let i=0;i<P.count;i++){v.fromBufferAttribute(P,i).applyMatrix4(o.matrixWorld);p.push(v.x,v.y,v.z);v.fromBufferAttribute(N,i).applyMatrix3(nm).normalize();n.push(v.x,v.y,v.z);const u=U?U.getX(i):0,w=U?U.getY(i):0;t.push(u,w);let k=[1,1,1];if(px){const a=((Math.floor((w-Math.floor(w))*255)*256)+Math.floor((u-Math.floor(u))*255))*4;k=[L(px[a]/255),L(px[a+1]/255),L(px[a+2]/255)]}const q=m.color||{r:.8,g:.8,b:.8};c.push(k[0]*q.r,k[1]*q.g,k[2]*q.b)}const I=g.index;for(let i=0;i<(I?I.count:P.count);i++)ix.push(b+(I?I.getX(i):i))});if(!p.length)throw Error('empty');let lo=[1e9,1e9,1e9],hi=[-1e9,-1e9,-1e9];p.forEach((x,i)=>{lo[i%3]=Math.min(lo[i%3],x);hi[i%3]=Math.max(hi[i%3],x)});const k=1/Math.max(hi[1]-lo[1],1e-6),mx=(lo[0]+hi[0])/2,mz=(lo[2]+hi[2])/2;let r=0;for(let i=0;i<p.length;i+=3){p[i]=(p[i]-mx)*k;p[i+1]=(p[i+1]-lo[1])*k;p[i+2]=(p[i+2]-mz)*k;r=Math.max(r,Math.hypot(p[i],p[i+2]))}return{position:new Float32Array(p),normal:new Float32Array(n),uv:new Float32Array(t),color:new Float32Array(c),ax:new Float32Array(p.length/3*2),index:new Uint32Array(ix),r}}

/* ---------- attribute panel ---------- */
const f2=v=>Math.abs(v)>=100?v.toFixed(0):Math.abs(v)>=10?v.toFixed(1):v.toFixed(2);
const sl=(path,l,a,b,v,step)=>`<div class="f"><label for="r-${path.replace('.','-')}">${esc(l)}</label><input type="range" id="r-${path.replace('.','-')}" data-k="${path}" min="${a}" max="${b}" step="${step||'any'}" value="${v}" style="--p:${clamp((v-a)/(b-a))*100}%"><output>${step?Math.round(v):f2(v)}</output></div>`;
const co=(path,l,v)=>`<div class="two"><label for="r-${path.replace('.','-')}">${esc(l)}</label><input type="color" id="r-${path.replace('.','-')}" data-k="${path}" value="${v}"></div>`;
const se=(path,l,o,v)=>`<div class="two"><label for="r-${path.replace('.','-')}">${esc(l)}</label><select id="r-${path.replace('.','-')}" data-k="${path}">${o.map((x,i)=>{const[k,n]=Array.isArray(x)?x:[i,x];return`<option value="${k}" ${k==v?'selected':''}>${esc(n)}</option>`}).join('')}</select></div>`;
const WS={mix:{},mine:new Set,on:0,seed:1,join:0,x:0,sel:''};
const A={src:'beat',low:0,mid:0,high:0};
/* ---------- menus: one small pop-up, anchored to the button that opened it ---------- */
const ANCHOR={worlds:'wb',music:'mus',voice:'mus',fx:'bfx',art:'bart',more:'bmore',world:'bmore',weather:'bwx',cam:'bmore',el:'bmore',pic:'bmore'};
const src=g=>({r:WS,x:st.fx,l:st.look,w:st.world,c:st.cam,q:SQ})[g],mem={};
/* a switch: turning it on brings its settings (or the ones you last used), turning it off tucks them away */
const TG={
 ref:{n:'Ground reflection',g:'x',k:'ref',on:{ref:.6}},
 grid:{n:'3D grid lines',g:'x',k:'grid',on:{grid:1,line:1.6}},
 place:{n:'Line objects up',g:'x',k:'place',on:{place:1}},
 noise:{n:'Shape noise',g:'x',k:'noise',on:{noise:.6}},
 nglow:{n:'Glowing veins',g:'x',k:'nglow',on:{nglow:1.2}},
 wave:{n:'Ground wave',g:'x',k:'wave',on:{wave:2}},
 iri:{n:'Iridescent',g:'x',k:'iri',on:{iri:.9}},
 ripple:{n:'Liquid ripple',g:'x',k:'ripple',on:{ripple:.6}},
 glitch:{n:'Glitch tear',g:'x',k:'glitch',on:{glitch:.4}},
 slice:{n:'Slice shift',g:'x',k:'slice',on:{slice:.4}},
 static:{n:'Screen static',g:'x',k:'static',on:{static:.35}},
 kaleido:{n:'Kaleidoscope',g:'l',k:'kaleido',on:{kaleido:6}},
 mirror:{n:'Mirror',g:'l',k:'mirror',on:{mirror:1}},
 beat:{n:'Follow the beat',g:'x',k:'beat',on:{beat:1}},
 toon:{n:'Toon adventure',g:'x',k:'toon',on:{toon:1}},
 clay:{n:'Clay',g:'x',k:'clay',on:{clay:1}},
 woven:{n:'Woven',g:'x',k:'woven',on:{woven:1}},
 wash:{n:'Ink wash',g:'x',k:'wash',on:{wash:1}},
 riso:{n:'Risograph',g:'x',k:'riso',on:{riso:1}},
 ...Object.fromEntries([[1,'Game Boy',144,.7,.4],[5,'Big pixels',120,.3,0]].map(([i,n,N,D,G])=>['pix'+i,{n,g:'x',k:'pix',is:v=>v==i,on:{pix:i,pixN:N,pixD:D,pixG:G}}])),
 waterOn:{n:'Water',g:'w',k:'waterOn',on:{waterOn:1}},
 wind:{n:'Wind',g:'w',k:'wind',on:{wind:1}},
 clouds:{n:'Clouds',g:'w',k:'clouds',on:{clouds:.5}},
 rain:{n:'Rain',g:'w',k:'rain',on:{rain:.6}},
 snowfall:{n:'Falling snow',g:'w',k:'snowfall',on:{snowfall:.6}},
 thunder:{n:'Thunder',g:'w',k:'thunder',on:{thunder:.6}},
 fire:{n:'Fire',g:'w',k:'fire',on:{fire:.6}},
 haze:{n:'Haze',g:'w',k:'haze',on:{haze:.4}},
 fog:{n:'Fog',g:'w',k:'fog',on:{fog:.35}},
 mist:{n:'Ground mist',g:'w',k:'mist',on:{mist:.6}},
 snow:{n:'Snow on the ground',g:'w',k:'snow',on:{snow:.8}},
 lava:{n:'Lava',g:'w',k:'lava',on:{lava:1}},
 stars:{n:'Stars',g:'w',k:'stars',on:{stars:1}},
 nebula:{n:'Nebula',g:'w',k:'nebula',on:{nebula:1}},
 air:{n:'Floating particles',g:'w',k:'air',on:{air:1}},
 bounce:{n:'Bounce with the beat',g:'c',k:'bounce',on:{bounce:.4}},
 sway:{n:'Bank in curves',g:'c',k:'sway',on:{sway:1}},
 dof:{n:'Background blur',g:'l',k:'dof',on:{dof:.3}},
 bloom:{n:'Bloom',g:'l',k:'bloom',on:{bloom:1}},
 rays:{n:'Sun shafts',g:'l',k:'rays',on:{rays:1}},
 ao:{n:'Contact shadow',g:'l',k:'ao',on:{ao:.8}},
 vignette:{n:'Vignette',g:'l',k:'vignette',on:{vignette:.4}},
 grain:{n:'Film grain',g:'l',k:'grain',on:{grain:.25}},
 fringe:{n:'Color fringe',g:'l',k:'fringe',on:{fringe:.6}}};
const FXL=['ref','grid','place','noise','nglow','iri','wave','ripple','glitch','slice','static','kaleido','mirror','beat'],ARTL=['toon','clay','woven','wash','riso','pix1','pix5'],artOn=a=>{for(const k of ARTL)if(k!=a&&isOn(k)){WS.mine.delete(k);flip(k)}if(a){WS.mine[isOn(a)?'delete':'add'](a);flip(a)}},/* three screens are gone: lands saved with one of them open with the nearest that is left */fxOf=o=>{const x=safe(o,FX);if([2,3,4].includes(x.pix))Object.assign(x,TG[x.pix==2?'pix1':'pix5'].on);return x};
const isOn=id=>{const t=TG[id],v=src(t.g)[t.k];return t.is?t.is(v):v>.004};
function flip(id){const t=TG[id],o=src(t.g);if(isOn(id)){mem[id]=Object.fromEntries(Object.keys(t.on).map(k=>[k,o[k]]));o[t.k]=0}else Object.assign(o,t.on,mem[id]);if(t.g=='w'){delete J.to[t.k];wxOn=''}if(A.src=='world'&&HEARD[id])snd.sting(isOn(id));t.then?.(isOn(id));badge();save();panel()}
const HEARD={ref:'every tune answered a beat later',grid:'metal chimes',place:'a strict marimba line',noise:'a wobbling bass',nglow:'a warm buzzing drone',iri:'glassy notes that slide',wave:'a swell like surf, once a bar',ripple:'quick runs of notes',glitch:'stutters and torn bleeps',slice:'chopped chords',static:'radio crackle',kaleido:'notes spinning left and right',mirror:'a chord played backward',beat:'a harder, snappier beat',toon:'cartoon boings, short notes',clay:'round, squashy pops',woven:'the soft shuttle of a loom, left and right',wash:'one plucked string, left to ring',riso:'the thump and shuffle of a press',pix1:'chip sound and coins',pix5:'chip sound and coins',wind:'gusts that whistle',rain:'drops in key, and hiss',snowfall:'glassy sparkles',snow:'softer, colder notes',thunder:'claps and rumble',fire:'crackle and roar',haze:'a high shimmer',fog:'slow breaths of air, and now and then a distant horn',mist:'breathing voices',lava:'deep bubbles',waterOn:'trickling water'};
/* ---------- knobs: [switch, name, least, most, its number if that is another one] or, for things with a few positions, a list of them ---------- */
/* a knob goes from 0 to 1. get reads it, set turns it, tap switches it; all: it is never off */
const swt=([id,n,a,b,num])=>{const t=TG[id],o=()=>src(t.g),k=num||t.k,push=Array.isArray(a)&&a.length<2,few=Array.isArray(a)?a.length+1:0,/* the position nearest to the number, which may come from an older land */near=()=>a.reduce((m,x,i)=>Math.abs(x-o()[k])<Math.abs(a[m]-o()[k])?i:m,0),sw=()=>{if(t.g!='c')WS.mine[isOn(id)?'delete':'add'](id);if(t.g=='w')J.own=1;flip(id)},
 q={id,n,push,dots:push?0:few,get:()=>!isOn(id)?0:Array.isArray(a)?(near()+1)/a.length:clamp((o()[k]-a)/(b-a),.03,1),tap(){if(few)q.set((Math.round(q.get()*a.length)+1)%few/a.length);else sw()},
 set(v){const on=Array.isArray(a)?v>=.5/a.length:v>.02;if(on!=isOn(id))sw();if(!on)return;if(few){const i=clamp(Math.round(v*a.length)-1,0,a.length-1);if(i!=near())o()[k]=a[i]}else o()[k]=lerp(a,b,v);if(t.g=='w'){delete J.to[k];wxOn='';J.own=1}if(t.g=='c')J.soft=-99}};if(few)q.say=()=>isOn(id)?b?b[near()]:'On':'Off';return q};
/* a value that is never off: a tap brings back what the scene was drawn with */
const dialOf=(g,k,n,a,b)=>({id:k,n,all:1,get:()=>clamp((src(g)[k]-a)/(b-a)),set(v){put(g,k,lerp(a,b,clamp(v)))},tap(){put(g,k,(g=='w'?home:drew?.[g])?.[k]??({c:CAM,l:LOOK})[g]?.[k]??1);panel()}});
/* a choice: the knob steps through it and shows the name, a tap takes the next one. [value, name] */
const pickOf=(id,n,l,at,to)=>({id,n,all:1,dots:l.length,at:()=>l.findIndex(q=>q[0]==at()),say:()=>l.find(q=>q[0]==at())?.[1]??'Your own',get:()=>Math.max(0,l.findIndex(q=>q[0]==at()))/(l.length-1),set(v){const q=l[Math.round(clamp(v)*(l.length-1))];if(q[0]!=at())to(q[0])},tap(){to(l[(l.findIndex(q=>q[0]==at())+1)%l.length][0])}});
const cfgOf=(k,n,l)=>pickOf(k,n,l,()=>cfg[k],v=>put('g',k,v));
/* ways to fly: speed, height, tilt */
const VIEWS=[['7,3.6,0','Path'],['16,1.4,.05','Skim'],['12,26,-.38','Drone'],['2,2.2,0','Drift']],viewNow=()=>VIEWS.find(([q])=>{const[s,a,p]=q.split(',').map(Number),c=st.cam;return Math.abs(c.speed-s)+Math.abs(c.alt-a)+Math.abs(c.pitch-p)<.01&&!c.side&&!c.yaw})?.[0];
function view(q){const[s,a,p]=q.split(',').map(Number);Object.assign(st.cam,{speed:s,alt:a,pitch:p,yaw:0,side:0});J.soft=-99;world.cam.look=world.cam.lookY=0;tilt.center()}
const levels=new Map,voiced=()=>[...heardEls().filter(e=>e.snd),...(WS.left||[])];
const KNOBS={fx:()=>KN.fx.map(swt),
 world:()=>[dialOf('w','hills','Hills',0,3.5),pickOf('land','Landform',['Valley','Canyon','Ridge','Terraces','Islands','Dunes','Clouds'].map((n,i)=>[i,n]),()=>st.world.land|0,v=>put('w','land',v)),cfgOf('q','Quality',[[0,'Fast'],[1,'Balanced'],[2,'High']]),
  swt(['air','Particles',.02,1,'airAmt']),pickOf('kind','Particle',[[1,'Fireflies'],[2,'Petals'],[4,'Bubbles'],[5,'Embers']],()=>st.world.air||mem.air?.air||1,v=>{if(!st.world.airAmt)st.world.airAmt=.5;put('w','air',v)}),cfgOf('mstyle','Arrival',[[0,'At once'],[1,'Horizon'],[2,'Fog']]),
  cfgOf('evolve','Evolve',[[0,'Off'],[16,'4 bars'],[8,'2 bars'],[4,'Every bar']])],
 cam:()=>[pickOf('view','View',VIEWS,viewNow,view),dialOf('c','speed','Speed',-10,40),dialOf('c','alt','Height',.8,60),dialOf('c','side','Side',-25,25),dialOf('c','pitch','Tilt',-1.2,1),dialOf('c','yaw','Turn',-3.14,3.14),dialOf('c','fov','Lens',25,115),dialOf('c','focus','Focus',2,90),swt(['dof','Blur',.02,1.5]),swt(['bounce','Bounce',.02,2]),swt(['sway','Bank',.02,3])],
 pic:()=>[dialOf('l','exposure','Exposure',.3,2.5),dialOf('l','contrast','Contrast',.7,1.6),dialOf('l','saturation','Saturation',0,2),dialOf('l','hue','Hue',-.5,.5),swt(['bloom','Bloom',.02,4]),swt(['rays','Sun shafts',.02,3]),...(low?[]:[swt(['ao','Shadow',.02,1])]),swt(['vignette','Vignette',.02,1]),swt(['grain','Grain',.02,1]),swt(['fringe','Fringe',.02,3]),{id:'fade',n:'Fade',get:()=>clamp(1-st.look.fade),set(v){st.look.fade=1-clamp(v)},tap(){st.look.fade=st.look.fade>.5?0:1}}],weather:()=>KN.weather.map(q=>q[0]=='sun'?{id:'sun',n:'Sun',all:1,get:()=>clamp(st.world.time),set(v){st.world.time=clamp(v);delete J.to.time;wxOn='';J.own=1},tap(){this.set(home?.time??.4)}}:swt(q)),
 music:()=>[{id:'vol',n:'Volume',get:()=>WS.mute?0:cfg.vol,set(v){if(WS.mute&&v>0)hush();cfg.vol=clamp(v);ear()},tap(){if(A.src=='world')hush()}},{id:'bpm',n:'Tempo',all:1,get:()=>clamp((cfg.bpm-60)/120),set(v){cfg.bpm=Math.round(60+120*clamp(v));if(snd)snd.bpm=cfg.bpm},tap(){const b=synth()&&snd.home();if(b)cfg.bpm=Math.round(b);else this.set(.42)}},
  ...voiced().map(e=>({id:'v-'+e.id,n:nameOf(e),wait:!snd?.has(e.id),get:()=>clamp((ofId(e.id)?.snd?.vol??1)/2),set(v){const q=ofId(e.id);if(q?.snd){voiceSet(q,{vol:v<.02?0:v*2})}},tap(){const q=ofId(e.id),v=this.get();if(!q)return;if(v){levels.set(e.id,v);this.set(0)}else{this.set(levels.get(e.id)||.5);preview(q,1)}}}))]};
/* what a choice belongs to is told over the world: its label has room only for what is chosen */
let spoke='';/* the last message of a knob goes as soon as another knob is used */
const unsay=()=>{const t=$('toast');if(spoke&&t.textContent==spoke)t.hidden=true;spoke=''};
const told=(q,f)=>{const a=q.say?.();f();const b=q.say?.();if(!q.say)unsay();else if(b!=a){toast(q.n+': '+b);spoke=q.n+': '+b}};
let knob={},spunAt=0;

const knobs=(t,more='')=>{const l=KNOBS[t]();knob=Object.fromEntries(l.map(q=>[q.id,q]));return`<div class="ks">${l.map(button).join('')}${more}</div>`},
spin=()=>{for(const b of $('pb').querySelectorAll('.k'))if(knob[b.dataset.n])paint(b,knob[b.dataset.n])};
const badge=()=>{for(const[b,l]of[['bfx',FXL],['bart',ARTL]]){const n=l.filter(isOn).length,q=$(b).querySelector('em');q.textContent=n;q.hidden=!n}};
const wide=new Set(['size']),fold=(k,t,h)=>`<details data-d="${k}" ${wide.has(k)?'open':''}><summary>${t}</summary><div class="cg">${h}</div></details>`;
const closeMenu=()=>{$('panel').hidden=$('tray').hidden=$('menu').hidden=$('modes').hidden=true;RO=null;planting=false;mark()},menu=t=>{if(tab==t&&!$('panel').hidden)return closeMenu();RO=null;tab=t;if(t=='el')dock();panel(true)};
/* Edit objects (with Add and Options) is switched off for now: too much for most visitors. &edit in the address brings it back */
const EDIT=/[?&]edit\b/.test(location.search);if(!EDIT)document.querySelector('#menu [data-go=el]').remove();
/* these lie over the player, so that no more of the world is hidden than it takes. PAGES belong to the top menu, which stays open and shows which one it is */
const PAGES=new Set(['world','cam','el','pic']),OVER=new Set(['music','voice','fx','weather','art',...PAGES]);
const mark=()=>{document.body.classList.toggle('over',!$('panel').hidden&&OVER.has(tab));const m=!$('menu').hidden;document.body.classList.toggle('upon',m);for(const b of $('menu').querySelectorAll('[data-go]')){const on=!$('panel').hidden&&tab==b.dataset.go;b.classList.toggle('on',on);b.setAttribute('aria-expanded',on)}const a=m?'bmore':$('panel').hidden?null:ANCHOR[tab];for(const b of['wb','mus','bfx','bart','bwx','bmore'])$(b).setAttribute('aria-expanded',b==a);$('mode').setAttribute('aria-expanded',!$('modes').hidden)};
const corner=()=>{const a=$('bmore').parentElement.getBoundingClientRect();return{top:a.top,right:a.right,nav:$('nav').getBoundingClientRect()}};
/* the top menu lies over its buttons, from the same corner. Sideways there is room beside the player, and it may reach further down */
function topMenu(){const m=$('menu'),c=corner(),w=172,l=c.right-w;m.hidden=false;$('tray').hidden=true;Object.assign(m.style,{width:w+'px',left:l+'px',top:c.top+'px',maxHeight:(l>=c.nav.right?c.nav.bottom:flat.matches?c.nav.bottom:c.nav.top-40)-c.top+'px'})}
/* a phone held sideways: the player is one row, and the menus leave as much of the world free as they can */
const flat=matchMedia('(orientation:landscape) and (max-height:500px)');
function place(){const P=$('panel');if(flat.matches){const n=$('nav').getBoundingClientRect(),top=corner().top;if(OVER.has(tab)){Object.assign(P.style,{width:n.width+'px',left:n.left+'px',top:'auto',bottom:innerHeight-n.bottom+'px',maxHeight:(tab=='el'?Math.min(210,(n.bottom-top)*.62):n.bottom-top)+'px'});if(PAGES.has(tab)){/* the menu ends above the page, and is whole again without it: topMenu() */$('menu').style.maxHeight=P.getBoundingClientRect().top-8-top+'px';$('menu').querySelector(`[data-go=${tab}]`).scrollIntoView({block:'nearest'})}return}
  if(tab=='worlds'){Object.assign(P.style,{width:'max-content',left:n.left+'px',top:'auto',bottom:'var(--menu)',maxHeight:n.top-12-top+'px'});return}}
 if(OVER.has(tab)){const w=Math.min(480,innerWidth-16);Object.assign(P.style,{width:w+'px',left:(innerWidth-w)/2+'px',top:'auto',bottom:'max(8px,env(safe-area-inset-bottom))',maxHeight:PAGES.has(tab)?Math.min(560,$('nav').getBoundingClientRect().bottom-$('menu').getBoundingClientRect().bottom-8)+'px':'min(72vh,576px)'});return}
 const w=Math.min(480,innerWidth-16);Object.assign(P.style,{width:w+'px',left:(innerWidth-w)/2+'px',top:'auto',bottom:'var(--menu)',maxHeight:tab=='worlds'?'calc(100dvh - var(--menu) - 76px)':'min(44vh,460px)'})}
function panel(open){if(lift||turn)return;const P=$('panel');if(open){P.hidden=false;$('tray').hidden=$('modes').hidden=true;if(ANCHOR[tab]=='bmore')topMenu();else $('menu').hidden=true}if(P.hidden)return;P.setAttribute('aria-label',{worlds:'World and scene',music:'Sounds',voice:'Sound of this object',fx:'Effects',art:'Art style',weather:'Weather',world:'World',cam:'Camera',el:'Edit objects',pic:'Picture'}[tab]||'Menu');
 const w=st.world,c=st.cam,L=st.look,x=st.fx;let h='';
 if(tab=='worlds')h=worldsPanel();
 else if(tab=='music')h=(WS.on?'':'<div class="acts"><button data-ws="play" class="go">Start the sound</button></div>')+knobs('music',WS.on?'<button class="kb" data-ws="deal"><svg class="i"><use href="#i-new"/></svg><span>New</span></button>':'');
 else if(tab=='voice'){const e=ofId(WS.sel);if(!e?.snd){tab='music';return panel()}h=`<h3>${esc(nameOf(e))}</h3>`+voiceRow(e).replace(/^<button[\s\S]*?<\/button>/,'')}
 else if(tab=='fx')h=knobs('fx');
 else if(tab=='art')h=`<div class="pick two2"><button data-art="" class="${ARTL.some(isOn)?'':'on'}">Natural</button>${ARTL.map(k=>`<button data-art="${k}" class="${isOn(k)?'on':''}">${TG[k].n}</button>`).join('')}</div>`;
 else if(tab=='world')h=knobs('world')+`<p id="stats"></p>${phone()||low?'':'<p>Keys: S sequence, N next, L loop, V start or pause, M mute, T tap tempo, E random effect, C toon, P Game Boy, G regrow all, W weather, 1 to 0, - and = worlds, comma and period scenes, R random world, [ and ] density, H hide controls.</p>'}`;
 else if(tab=='weather')h=knobs('weather');
 else if(tab=='cam')h=knobs('cam');
 else if(tab=='pic')h=knobs('pic');
 else if(tab=='el'){const e=sel&&!sel.dying?sel:null;if(e){const f=F[e.kind];const R=k=>{if(k=='density'&&f.bay)return'';const q=COMMON.find(q=>q.k==k);let a=q.a,b=q.b;if(k=='height'){a=+(f.H[0]*.15).toFixed(2);b=Math.max(f.H[1]*2.5,e.p.height)}if(k=='clear'&&f.live&&!f.live.fly)return'';if(k=='clear'&&(f.place=='air'||f.live))return sl('p.clear','Float height',0,40,e.p.clear);return sl('p.'+k,{density:f.place=='path'?'How often':'How many',height:f.live?.fly?'Length':'Height',vary:'Variety',clump:f.live?'Closeness':'Clusters',clear:'From path',beat:'Beat glow',mix:'Color mix',move:'Motion'}[k]||q.l,a,b,e.p[k])};
  h+=`<h3>${esc(nameOf(e))}</h3><div class="acts"><button data-a="opts">Options</button><button data-a="seed">Reshape</button><button data-a="again">Regrow</button><button data-a="twin">Twin</button><button data-a="del">Remove</button>${f.place?'':`<button data-a="plant" class="${planting?'on':''}" aria-pressed="${planting}">${planting?'Tap the ground':'Plant by hand'}</button>`}</div>`+fold('size','Size and place',R('density')+R('height')+R('width')+(f.place=='path'?'':R('vary')+R('clump')+R('clear')))+fold('col','Color and light',(['recipe','model'].includes(e.kind)?co('e.c1','Tint',e.c1):co('e.c1',{tree:'Bark',conifer:'Bark',palm:'Trunk',flower:'Stem'}[e.kind]||'Main color',e.c1))+(e.kind!='model'?co('e.c2',{tree:'Leaves',conifer:'Needles',palm:'Fronds',fern:'Fronds',flower:'Petals'}[e.kind]||'Glow color',e.c2):'')+(f.place=='path'?'':R('mix'))+R('glow')+(f.win?sl('e.win','Windows',0,1,e.win):'')+R('beat'))+(f.shape.length?fold('shape','Shape',f.shape.map(q=>sl('s.'+q.k,q.l,q.a,q.b,e.shape[q.k],q.step)).join('')):'')+fold('move','Movement',R('move')+(f.live?sl('p.visit','Comes and goes',0,1,e.p.visit??1,1):R('bend')+R('twist')))}else h+='<p>Tap an object above, or one in the scene.</p>'}
 const pb=$('pb'),key=tab+(tab=='el'?sel?.seed||'':''),s=pb.dataset.t==key?$('pb').scrollTop:0,sx=pb.dataset.t==key?pb.scrollLeft:0;elsBox.remove();pb.innerHTML=h;if(tab=='el')pb.prepend(elsBox);pb.dataset.t=key;spin();mark();/* before place(): its classes decide how tall the panel is */place();document.body.style.setProperty('--lid',innerHeight-P.getBoundingClientRect().top+8+'px');$('pb').scrollTop=s;pb.scrollLeft=sx}
$('pb').addEventListener('toggle',e=>{const k=e.target.dataset?.d;if(k)e.target.open?wide.add(k):wide.delete(k)},true);
for(const[t,b]of[['worlds','wb'],['music','mus'],['fx','bfx'],['art','bart'],['weather','bwx']])$(b).onclick=()=>menu(t);
/* a tap outside closes what lies on top: first the page, then the menu it belongs to */
const stepOut=()=>{if(!$('menu').hidden&&!$('panel').hidden){planting=false;toTop()}else closeMenu()};
const toTop=()=>{$('panel').hidden=$('modes').hidden=true;tab='more';topMenu();mark()};$('bmore').onclick=()=>$('menu').hidden&&$('tray').hidden?toTop():closeMenu();
/* a tap anywhere outside closes the menus. Taps in the world are told from looking around where they end (cv, pointerup) */
addEventListener('pointerdown',e=>{if($('panel').hidden&&$('tray').hidden&&$('menu').hidden&&$('modes').hidden||!e.target.closest||e.target.closest('#panel,#tray,#menu,#modes,#toast,#news,#c,#wait'))return;const a=!$('modes').hidden?'mode':!$('menu').hidden?'bmore':$('panel').hidden?null:ANCHOR[tab];if(a&&e.target.closest('#'+a))return;stepOut()},true);
let rb;const rebuild=e=>{clearTimeout(rb);rb=setTimeout(()=>{if(!st.elements.includes(e))return;e.born=1;world.build(e);world.portrait(e,e.cv);rev++},120)};const again=e=>{e.rg=(e.rg||0)+1;world.regrow(e);rev++},regrow=()=>{for(const e of st.elements)if(!e.dying)again(e)};
$('pb').addEventListener('input',x=>{const t=x.target;const k=t.dataset.k;if(!k)return;const[g,n]=k.split('.'),col=t.type=='color',v=col?t.value:t.type=='checkbox'?+t.checked:+t.value;if(t.type=='range'){t.style.setProperty('--p',(v-t.min)/(t.max-t.min)*100+'%');const q=t.closest('.f')?.querySelector('output');if(q)q.textContent=t.step=='1'?Math.round(v):f2(v)}
 put(g,n,v);save()});
/* one way to write a value, for sliders and for knobs */
function put(g,n,v){
 if('pse'.includes(g)&&sel)sel.odd=sel.auto=0;/* what you shape yourself is yours, and stays */if(g=='p')sel.p[n]=v;else if(g=='s'){sel.shape[n]=v;rebuild(sel)}else if(g=='e'){sel[n]=v;world.tint(sel);clearTimeout(rb);const e=sel;rb=setTimeout(()=>world.portrait(e,e.cv),200)}else if(g=='w'){st.world[n]=v;delete J.to[n];if(wxOn){wxOn='';$('pb').querySelector('[data-wx].on')?.classList.remove('on')}}else if(g=='c'){st.cam[n]=v;J.soft=-99}else if(g=='l')st.look[n]=v;else if(g=='x'){st.fx[n]=v;if(n=='pix'){save();panel();return}}else if(g=='v'){const e=ofId(WS.sel);if(e?.snd){voiceSet(e,{[n]:v});preview(e)}}else if(g=='m')WS.mix[n]=v;else if(g=='g'){if(n=='bpm'){if(v>=40&&v<=240){cfg.bpm=v;if(snd)snd.bpm=v;}}else{cfg[n]=v;if(n=='q'){scale=1;vcl=2;vapors();size()}if(n=='crowd')crowd(v);if(n=='vol'){ear()}}}}
const tapped=x=>{const b=x.target.closest('button');if(!b)return;if(b.classList.contains('k'))return;if('art'in b.dataset){artOn(b.dataset.art);panel();return}if(b.dataset.ro||RO&&b.closest('[data-list]')){if(performance.now()-(reTap.at||0)>80)reTap(b);return}if(b.dataset.w){const n=b.dataset.w;travel(n,n=='Random'?0:scenesOf(n)[0]);if(n=='Random')closeMenu();return}if(b.dataset.sc){travel(st.name,+b.dataset.sc);closeMenu();return}if(b.dataset.go){if(tab==b.dataset.go&&!$('panel').hidden)return toTop();planting=false;tab=b.dataset.go;if(tab=='el')dock();panel(true);return}if(b.dataset.ws){const a=b.dataset.ws,e=ofId(WS.sel);if(a=='deal')redeal();else if(a=='play'){$('go').click();panel()}else if(a=='off'){quiet();panel()}else if(e?.snd){voiceSet(e,Object.fromEntries(VOX.map(([k,,,p,q,r])=>[k,a=='vzero'?r:k=='vol'?rnd(.7,1.5):Math.random()<.25?r:rnd(p,q)*.9])));e.snd.wu=a=='vzero'?0:1;if(a=='vrand')e.snd.w=pick(Object.keys(WAVES));revoice(e);preview(e,1);panel()}return}if(b.dataset.hear){const e=ofId(b.dataset.hear);if(!e?.snd)return;WS.sel=WS.sel==e.id?'':e.id;preview(e,1);panel();$('pb').querySelector('.vc')?.scrollIntoView({block:'nearest'});return}if(b.dataset.wv){const e=ofId(WS.sel);if(!e?.snd)return;voiceSet(e,{w:b.dataset.wv,wu:1});preview(e,1);panel();return}const e=sel;switch(b.dataset.a){
 case'nofx':Object.assign(st.fx,FX,{ref:0},Object.fromEntries(ART.map(k=>[k,st.fx[k]])));st.look.kaleido=st.look.mirror=0;badge();panel();save();break;
 case'opts':openTray(e);break;case'again':again(e);break;case'keep':keepLand();break;case'home':goHome();break;case'seed':e.seed=Math.random()*1e9|0;rebuild(e);e.rg=(e.rg||0)+1;world.regrow(e,true);save();break;case'twin':{const n=safeEl(slim(e))||null;if(!n){toast('Your own models cannot be twinned.');break}n.seed=Math.random()*1e9|0;n.p.height*=rnd(.5,1.4);addEl(n);break}case'del':removeEl(e);break;case'plant':planting=!planting;panel();if(planting)toast('Tap the ground to plant '+nameOf(e).toLowerCase());break;
 case'rworld':travel('Random');break;case'bolt':strike();break;}};$('pb').addEventListener('click',tapped);$('menu').addEventListener('click',tapped);addEventListener('resize',()=>{if(!$('modes').hidden)modes();if(!$('menu').hidden)topMenu();if(!$('panel').hidden)place()});
function load(o,then){const els=(o.els||[]).map(safeEl).filter(Boolean);if(!Array.isArray(o.els))throw 0;st.name=W[o.name]||o.name=='Random'?o.name:'';st.scene=W[st.name]?clamp(Math.round(+o.scene||0),0,4):0;want={fresh:here?.join()!=[st.name,st.scene].join(),world:safeW(o.world),cam:safe(o.cam,CAM),look:safe(o.look,LOOK),fx:fxOf(o.fx),els,hard:1,then};if(M&&!M.run)forget()}

/* one slider for how crowded the whole world is */
function crowd(v){cfg.crowd=v<.012?0:clamp(v);const e=$('r-g-crowd'),c=cfg.crowd;e.value=c;e.style.setProperty('--p',c*100+'%');e.setAttribute('aria-valuetext',!c?'Off':c<.3?'Loose':c<.62?'Medium':c<.88?'Dense':'Packed');if(c&&typeof beat=='number'){GR.at=Math.min(GR.at,beat+pace());WS.join=Math.min(WS.join||0,beat+pace())}for(const e of extras().slice(room()))e.dying=1;save()}
/* the same dial sets how fast new things arrive, in beats, and how many extra ones may stay. At zero nothing new arrives */
const GR={at:0,b:0,ks:{}},pace=()=>Math.max(4,Math.round(lerp(44,5,Math.pow(cfg.crowd,.75))*slowly()/4)*4),/* slow music does not make a slow land: things come as often as at 100 beats a minute */slowly=()=>synth()&&snd.cast?Math.min(1,cfg.bpm/100):1,drawn=()=>W[st.name]?sceneOf(st.name,st.scene).els.map(e=>e.kind):GR.mine||[],
/* how many objects Density may add: those of the scene that are missing, such as after Reset, and far up a few more of the same. Never a kind the scene does not have */
room=()=>{const c=cfg.crowd,n=st.elements.filter(e=>!e.dying&&!e.auto&&!e.guest&&!F[e.kind].bay).length;return Math.max(0,Math.round(drawn().length*Math.min(1,.35+1.3*c))-n)+Math.max(0,Math.round((c-.6)*5))};
const extras=()=>st.elements.filter(e=>e.auto&&!e.odd&&!e.dying&&!e.guest);
/* objects that do not belong here come only with Wildness, on top of what Density allows: none below its middle, three at full. Turned down, the latest leave first */
const odds=()=>st.elements.filter(e=>e.odd&&!e.dying),oddRoom=()=>SQ.w<=WILD.ob?0:Math.ceil((SQ.w-WILD.ob)/(1-WILD.ob)*3-.001),fewer=(n=oddRoom())=>{for(const e of odds().slice(n))e.dying=1;/* a visitor leaves when it gets calmer than it was when it came */for(const e of st.elements)if(e.guest&&!e.dying&&(!n||SQ.w<e.guest-.04))e.dying=1};
function addObject(odd){const els=heardEls(),fit=k=>F[k]&&!F[k].hidden&&!F[k].run&&!F[k].bay&&F[k].place!='path'&&k!='recipe'&&k!='model',gone=k=>!els.some(e=>e.kind==k),home=[...new Set(drawn())],own=home.filter(fit),miss=own.filter(gone),ks=odd?Object.keys(F).filter(k=>fit(k)&&gone(k)&&!home.includes(k)):miss.length?miss:own.filter(k=>!F[k].big&&!F[k].live);if(!ks.length)return;const x=odd?odds():extras();if(x.length>=(odd?oddRoom():room())){if(!odd)return;x[0].dying=1}const e=rollElement(pick(ks));e.auto=1;if(odd)e.odd=1;addEl(e,true);if(WS.on)e.hot=1}
/* without sound the land still fills up, at the same pace. Turning the dial down thins the extras out one by one */
function growth(){if(M||want)return;if(beat<GR.b-1)GR.at=beat+pace();GR.b=beat;const x=extras();if(beat>=(GR.th||0)||beat<(GR.th||0)-8){GR.th=beat+4;if(cfg.crowd&&x.length>room())x[0].dying=1}if(!cfg.crowd||WS.on){GR.at=beat+pace();return}if(beat>=GR.at){GR.at=beat+pace();addObject()}}
$('r-g-crowd').addEventListener('input',e=>crowd(+e.target.value));
/* ---------- touch: look around, pick, plant ---------- */
const cv=$('c');let g=null;cv.addEventListener('pointerdown',e=>{g={x:e.clientX,y:e.clientY,l:world.cam.look,v:world.cam.lookY,m:0};cv.setPointerCapture(e.pointerId)});cv.addEventListener('pointermove',e=>{if(!g)return;const dx=e.clientX-g.x,dy=e.clientY-g.y;if(!g.m&&Math.hypot(dx,dy)<8)return;g.m=1;world.cam.look=clamp(g.l+dx*.0042,-3,3);world.cam.lookY=clamp(g.v+dy*.0035,-1.2,1.2)});
cv.addEventListener('pointerup',e=>{const q=g;g=null;if(!q||q.m)return;if(document.body.classList.contains('clean'))return document.body.classList.remove('clean');if(A.src=='world'&&$('panel').hidden&&$('tray').hidden&&$('menu').hidden&&$('modes').hidden){const r=cv.getBoundingClientRect(),h=world.hit((e.clientX-r.left)/r.width*2-1,1-(e.clientY-r.top)/r.height*2,heardEls().filter(x=>!x.asleep)),o=h.el||h;if(o?.snd){WS.sel=o.id;o.flash=1;snd.try(o.snd,o.id);tab='voice';panel(true)}return}if($('panel').hidden||tab!='el')return stepOut();const r=cv.getBoundingClientRect(),h=world.hit((e.clientX-r.left)/r.width*2-1,1-(e.clientY-r.top)/r.height*2,st.elements.filter(x=>!x.dying&&!x.guest));if(planting&&sel){if(h.ground){world.plant(sel,h.ground.x,h.ground.z,T);rev++}return}if(h.el){sel=h.el;dock();panel()}else stepOut()});cv.addEventListener('pointercancel',()=>g=null);
$('hide').onclick=()=>{clean()};
addEventListener('keydown',e=>{if(e.key=='Escape'){document.body.classList.remove('clean');stepOut();return}if(e.metaKey||e.ctrlKey||e.target.closest('textarea,select,input:not([type=range])'))return;const k=e.key.toLowerCase();if(k==' '&&!e.target.closest('button')){e.preventDefault();if(EDIT)$('tray').hidden?openTray(null):roll()}else if(k>='0'&&k<='9')travel(Object.keys(W)[(+k+9)%10]);else if(k=='-'||k=='=')travel(Object.keys(W)[k=='-'?10:11]);else if(k=='r')travel('Random');else if(k==','||k=='.')step(k=='.'?1:-1);else if(k=='e'){menu('fx')}else if(k=='g')regrow();else if(k=='w')anySky();else if(k=='s')setMode(modeNow()=='mix'?'ord':'mix');else if(k=='n')hop(1);else if(k=='b')hop(-1);else if(k=='l')$('bloop').click();else if(k=='c')artOn('toon');else if(k=='p')artOn('pix1');else if(k=='h')document.body.classList.toggle('clean');else if(k=='t')tap();else if(k=='[')crowd(cfg.crowd-.05);else if(k=='m')hush();else if(k=='v')music();else if(k==']')crowd(cfg.crowd+.05)});

/* ---------- tilt: turn the phone to look around ---------- */
const tilt=makeTilt(),TK=KEY+'-tilt',canTilt='DeviceOrientationEvent'in window&&matchMedia('(pointer:coarse)').matches;let tiltOn=false,tiltEar=0;try{const v=localStorage.getItem(TK);tiltOn=canTilt&&(v?v=='1':!matchMedia('(prefers-reduced-motion: reduce)').matches)}catch(e){}
const angle=()=>screen.orientation?.angle??(window.orientation||0),felt=e=>tilt.read(e.alpha,e.beta,e.gamma,angle(),performance.now(),!!g),listen=v=>{if(v&&!tiltEar)addEventListener('deviceorientation',felt);else if(!v&&tiltEar)removeEventListener('deviceorientation',felt);tiltEar=v;tilt.center()};
/* phones may ask first, and only from a tap. Only a clear no switches it off: newer Chrome can also answer 'prompt', not decided yet */
async function tiltAsk(tapped){if(!tiltOn||tiltEar&&tilt.seen)return;try{const ask=DeviceOrientationEvent.requestPermission;if(ask&&await ask.call(DeviceOrientationEvent)=='denied'){tiltSet(0);if(tapped)toast('Motion is not allowed. Reload the page to be asked again.');return}}catch(e){if(tapped){tiltSet(0);toast('This browser does not share motion.')}return}
 if(!tiltOn)return;listen(1);if(tapped){const t=performance.now();setTimeout(()=>{if(tiltOn&&tilt.seen<t){tiltSet(0);toast('This browser does not share motion.')}},1500)}}
function tiltSet(v){tiltOn=!!v;try{localStorage.setItem(TK,v?'1':'0')}catch(e){}if(!v)listen(0);tiltSee()}
function tiltSee(){const b=$('btilt');b.hidden=!canTilt;b.setAttribute('aria-pressed',tiltOn);draw(b,tiltOn?'tilt-on':'tilt-off')}
tiltSee();$('btilt').onclick=()=>{tiltSet(!tiltOn);toast(tiltOn?'Tilt your phone to look around':'Tilt is off');tiltAsk(1)};
const spun=()=>tilt.center(performance.now()+500);screen.orientation?.addEventListener?.('change',spun);addEventListener('orientationchange',spun);

const STILL=/[?&]plain\b/.test(location.search);
/* ---------- clean output ---------- */
const awake=async()=>{try{await navigator.wakeLock?.request('screen')}catch(e){}},fs=()=>{try{(document.documentElement.requestFullscreen||document.documentElement.webkitRequestFullscreen)?.call(document.documentElement)?.catch?.(()=>{})}catch(e){}};
document.addEventListener('visibilitychange',()=>{if(!document.hidden&&document.body.classList.contains('clean'))awake()});
const clean=()=>{closeMenu();document.body.classList.add('clean');fs();awake()};
/* ---------- what comes next. Loop stays in the scene. Otherwise it moves on by itself: shuffled (mix), or in the order of the menu.
   w is the Wildness slider, which never decides where to go, only how strange it gets there ---------- */
const QK=KEY+'-seq',SQ={loop:0,mix:1,w:0,wo:[],so:{},rb:32,from:null,at:0,old:0};
try{const o=JSON.parse(localStorage.getItem(QK));if(o){SQ.old=!(o.v>2);if(o.v>2){SQ.loop=+!!o.loop;if(o.v>3){SQ.mix=+!!o.mix;if(isFinite(o.w)&&+o.w!=.2)SQ.w=clamp(+o.w)/* .2 was where it used to start */}if(Array.isArray(o.wo))SQ.wo=o.wo;if(o.so&&typeof o.so=='object')SQ.so=o.so}}}catch(e){}
let qsv;const keep=()=>{clearTimeout(qsv);qsv=setTimeout(()=>{try{localStorage.setItem(QK,JSON.stringify({v:4,loop:SQ.loop,mix:SQ.mix,w:SQ.w,wo:SQ.wo,so:SQ.so}))}catch(e){}},300)};
const sceneName=(n,i)=>i?SCENES[n]?.[i-1]?.n:FIRST[n]||n;
/* your order, with anything new at its end */
const sorted=(mine,all)=>{const a=(Array.isArray(mine)?mine:[]).filter((x,i,l)=>all.includes(x)&&l.indexOf(x)==i);return[...a,...all.filter(x=>!a.includes(x))]},worlds=()=>sorted(SQ.wo,Object.keys(W)),scenesOf=n=>sorted(Object.hasOwn(SQ.so,n)?SQ.so[n]:0,[0,1,2,3,4]);
const inOrder=()=>{const ks=worlds(),a=ks.indexOf(st.name);if(a<0)return[ks[0],scenesOf(ks[0])[0]];const q=scenesOf(st.name),k=q.indexOf(st.scene);if(k>=0&&k<4)return[st.name,q[k+1]];const n=ks[(a+1)%ks.length];return[n,scenesOf(n)[0]]};
function goTo(){if(M&&!M.run)forget();want=journey();bar()}
const looping=(v,quiet)=>{SQ.loop=v?1:0;if(M&&!M.run&&!M.go)forget();SQ.from=null;keep();bar();if(!quiet)toast(v?'Loop: staying in this scene':SQ.mix?'Shuffle: any scene next':'In order: the next scene on your list')};
const modeNow=()=>SQ.loop?'loop':SQ.mix?'mix':'ord',setMode=m=>{if(m!=modeNow())TR.on=[];if(m!='loop')SQ.mix=m=='mix'?1:0;closeMenu();looping(m=='loop')};
$('mmix').onclick=()=>setMode('mix');$('mord').onclick=()=>setMode('ord');$('bloop').onclick=()=>setMode('loop');
/* the menu of the play mode opens over its own button, from there upward. The player goes dark behind it */
function modes(){const m=$('modes'),b=$('mode').getBoundingClientRect();m.style.bottom=innerHeight-b.bottom-6+'px';m.style.left=b.left-6+'px'}
$('mode').onclick=()=>{if(!$('modes').hidden)return closeMenu();closeMenu();$('modes').hidden=false;modes();mark()};
/* ---------- previous and next. TR.back is where you have been since you came in, TR.on is what you went back from: Next returns there first, and so does the scene when its time is over. A named scene comes as it was drawn; what has no name (Random world) is remembered whole ---------- */
function trail(was,s){if(s.fresh){TR.back=[];TR.on=[];return}if(!was||was.join()==here.join()&&(s.hard||W[here[0]]))return;
 const e=W[was[0]]?{id:was}:{id:was,o:JSON.parse(JSON.stringify({world:st.world,cam:st.cam,look:st.look,els:st.elements.filter(e=>!e.dying&&!e.guest&&!e.odd&&e.kind!='model').map(slim)}))};
 if(s.dir<0){TR.back.pop();TR.on.push(e);return}TR.back.push(e);if(TR.back.length>30)TR.back.shift();if((s.jr||s.dir)&&TR.on.at(-1)?.id.join()==here.join())TR.on.pop();else TR.on=[]}
const sceneAt=e=>e.o?{world:safeW(e.o.world),cam:safe(e.o.cam,CAM),look:safe(e.o.look,LOOK),els:e.o.els.map(safeEl).filter(Boolean)}:sceneOf(...e.id);
/* on the way from one scene to the next, neither arrow can be used */
const between=()=>!!(want||M&&(M.run||M.go)||st.fogMul>3),arrows=()=>{const b=between(),p=b||!TR.back.length;if($('prev').disabled!=p)$('prev').disabled=p;if($('next').disabled!=b)$('next').disabled=b};
function hop(d){if(between()||d<0&&!TR.back.length)return;closeMenu();let s;
 if(d>0&&M?.s.jr){/* what comes next is being built already */s=M.s={...M.s,jr:0,dir:1};M.go=true}else{if(M)forget();const e=TR.back.at(-1);s=want=d>0?{...journey(),jr:0,dir:1}:{...sceneAt(e),id:e.id,dir:-1,bars:2,front:0}}
 [st.name,st.scene]=s.id;SQ.from=null;chips();bar();arrows()}
$('prev').onclick=()=>hop(-1);$('next').onclick=()=>hop(1);
/* what Wildness brings in, and from where on the slider. The camera comes first, then the sky, then visitors, effects and art styles */
const WILD={cam:0,wx:.25,ob:.45,fx:.7,art:.9};
function wildness(v,quiet){SQ.w=v<.03?0:clamp(v);const e=$('r-wild'),k=SQ.w;e.value=k;e.style.setProperty('--p',k*100+'%');e.setAttribute('aria-valuetext',!k?'Off':k<=WILD.ob?'Low':k<=WILD.fx?'Middle':k<=WILD.art?'High':'Full');if(quiet)return;
 /* turned down: what no longer belongs leaves at once */
 fewer();if(k<=WILD.art)give(q=>q.g=='art');if(k<=WILD.fx)give(q=>q.g=='fx');if(k<=WILD.ob){give(q=>q.g=='el');for(const e of st.elements)e.gv=null}if(k<=WILD.wx)calmSky();badge();keep()}
$('r-wild').addEventListener('input',e=>wildness(+e.target.value));
/* let go of the slider: show what it does now, one thing after another */
$('r-wild').addEventListener('change',()=>{give(q=>q.g=='cam');J.soft=T;J.nCam=beat+1;J.nWx=beat+2;J.nOb=beat+3;J.nFx=beat+5;J.nArt=beat+8});
function seq(){if(A.src!='world'||PZ)return;if(want||M?.go&&!M.run)return;/* a land that is opened again goes on at the beat where it was left (SQ.at). Until the music is there, the clock of the scene waits */if(beat<SQ.at-1)return;if(SQ.from==null||beat<SQ.from-4)SQ.from=Math.floor(beat);const len=SQ.rb*4,d=beat-SQ.from,left=(len-d)*60/cfg.bpm;
 if(SQ.loop){if(d>=len)SQ.from+=len*Math.floor(d/len)}else if(cfg.mstyle==2){if(d>=len)goTo()}else{if(left<3.2&&!M)prepare(journey(),false);if(d>=len&&M&&!M.run)M.go=true}
 $('sqb').style.width=SQ.loop?0:clamp(d/len)*100+'%'}
wildness(SQ.w,1);
function bar(){const m=modeNow(),b=$('mode'),n={mix:'Shuffle',ord:'In order',loop:'Loop'}[m];b.dataset.m=m;draw(b,{mix:'shuffle',ord:'in-order',loop:'loop'}[m]);b.querySelector('span').textContent=n;b.setAttribute('aria-label','Play mode: '+n);for(const[q,k]of[['mmix','mix'],['mord','ord'],['bloop','loop']]){$(q).setAttribute('aria-pressed',m==k);$(q).classList.toggle('on',m==k)}if(SQ.loop||A.src!='world')$('sqb').style.width=0}
/* ---------- your own order of worlds and scenes ---------- */
let RO=null,lift=null;const GRIP='<span class="grip" aria-hidden="true"><svg class="i"><use href="#i-move"/></svg></span>';
const mixed=()=>worlds().join()!=Object.keys(W).join()||Object.keys(W).some(n=>scenesOf(n).join()!='0,1,2,3,4');
function worldsPanel(){const on=RO||st.name,ws=worlds(),row=(k,v,name,sel)=>`<button data-${k}="${v}" class="${sel?'on':''}"${RO?` aria-label="${name}. Arrow keys move it"`:''}>${name}${RO?GRIP:''}</button>`;
 return`<div class="ro${RO?'':' e'}">${RO?`<span>Drag to reorder</span>${mixed()?'<button data-ro="first">Original</button>':''}<button data-ro="done" class="on">Done</button>`:'<button data-ro="edit">Reorder</button>'}</div><div class="ws2"><div class="pick" data-list="w"><h3>World</h3>${ws.map(n=>row('w',n,n,on==n)).join('')}${RO?'':row('w','Random','Random world',st.name=='Random')}</div><div class="pick" data-list="s">${SCENES[on]?'<h3>Scene</h3>'+scenesOf(on).map(i=>row('sc',i,sceneName(on,i),st.name==on&&st.scene==i)).join(''):''}</div></div>`}
function placed(list,from,to){if(from==to)return;const a=list=='w'?worlds():scenesOf(RO),[x]=a.splice(from,1);a.splice(to,0,x);if(list=='w')SQ.wo=a;else SQ.so={...SQ.so,[RO]:a};if(M&&!M.run&&!M.go)forget();keep()}
const reTap=b=>{const a=b.dataset.ro;if(a=='edit')RO=SCENES[st.name]?st.name:worlds()[0];else if(a=='done')RO=null;else if(a=='first'){SQ.wo=[];SQ.so={};keep()}else if(b.dataset.w)RO=b.dataset.w;panel()};
$('pb').addEventListener('pointerdown',e=>{const h=e.target.closest('.grip');if(!h||lift||!RO)return;const b=h.closest('button'),box=b.closest('[data-list]'),rows=[...box.querySelectorAll('button')],step=rows.length>1?rows[1].offsetTop-rows[0].offsetTop:b.offsetHeight;e.preventDefault();lift={b,rows,step,from:rows.indexOf(b),to:rows.indexOf(b),y:e.clientY,s:$('pb').scrollTop,list:box.dataset.list,id:e.pointerId};try{h.setPointerCapture(e.pointerId)}catch(x){}for(const r of rows)r.classList.add('drag');b.classList.add('lift')});
$('pb').addEventListener('pointermove',e=>{const q=lift;if(!q||e.pointerId!=q.id)return;const P=$('pb'),r=P.getBoundingClientRect();if(e.clientY>r.bottom-26)P.scrollTop+=6;else if(e.clientY<r.top+26)P.scrollTop-=6;const d=clamp(e.clientY-q.y+P.scrollTop-q.s,-q.from*q.step,(q.rows.length-1-q.from)*q.step);q.to=clamp(Math.round(q.from+d/q.step),0,q.rows.length-1);q.b.style.transform=`translateY(${d}px) scale(1.03)`;q.rows.forEach((x,i)=>{if(x!=q.b)x.style.transform=i>q.from&&i<=q.to?`translateY(${-q.step}px)`:i<q.from&&i>=q.to?`translateY(${q.step}px)`:''})});
for(const n of['pointerup','pointercancel'])$('pb').addEventListener(n,e=>{const q=lift;if(!q||e.pointerId!=q.id)return;lift=null;if(n=='pointerup')placed(q.list,q.from,q.to);q.done=performance.now();reTap.at=q.done;panel()});
$('pb').addEventListener('keydown',e=>{const d={ArrowUp:-1,ArrowDown:1}[e.key],b=e.target.closest?.('[data-list] button');if(!RO||!d||!b)return;e.preventDefault();const l=b.closest('[data-list]').dataset.list,a=[...b.parentElement.querySelectorAll('button')],i=a.indexOf(b),t=clamp(i+d,0,a.length-1);placed(l,i,t);panel();$('pb').querySelectorAll(`[data-list="${l}"] button`)[t]?.focus()});

/* ---------- tempo and music ---------- */
let T=0,beat=0,hitv=0;const taps=[];function tap(){const n=performance.now();if(taps.length&&n-taps[taps.length-1]>2000)taps.length=0;taps.push(n);if(taps.length>8)taps.shift();if(taps.length>2)cfg.bpm=clamp(Math.round(6e5*(taps.length-1)/(n-taps[0]))/10,40,240);if(snd)snd.bpm=cfg.bpm;beat=Math.round(beat);save();if(tab=='music')panel()}
const synth=()=>A.src=='world';
/* ---------- play the world: every kind of object has a voice, and sounds as it passes a line just ahead of you ---------- */
const HEAD=9;let snd=null;
const sizeOf=e=>{const f=F[e.kind];return f.live?'live':f.big||f.bay||f.H[1]>=25?'big':f.D?.[1]>15?'many':'mid'};
/* deco: plants that only cover the ground. They have no voice */const heardEls=()=>st.elements.filter(e=>!e.dying&&!e.guest&&!e.deco),ofId=id=>st.elements.find(e=>e.id==id&&!e.dying)||WS.left?.find(e=>e.id==id);
const giveVoices=list=>{const all=heardEls(),q=deal(all.map(e=>({size:sizeOf(e),snd:list.includes(e)?null:e.snd})),Math.random,synth()?snd.cast:null);all.forEach((e,i)=>{if(list.includes(e))e.snd=q[i]})};
const revoice=e=>{if(snd?.has(e.id))snd.voice(e.id,e.snd);save()};
/* the world as it was before the music, so that switching off gives back the plain journey */
const before=()=>({name:st.name,scene:st.scene,world:{...st.world},fx:{...st.fx},k:st.look.kaleido,m:st.look.mirror,bpm:cfg.bpm});
const ownNow=()=>{const o=[];for(const id of WS.mine){const t=TG[id];if(!isOn(id))continue;const s=src(t.g);for(const k of new Set([...Object.keys(t.on),...[...(t.a?.(s)||'').matchAll(/data-k="[a-z]\.(\w+)"/g)].map(m=>m[1])]))if(k in s)o.push([t.g,k,s[k]])}const w=WS.sky&&wxOn==WS.sky?{...st.world}:null;return()=>{if(w){Object.assign(st.world,w);wxOn=WS.sky}for(const[g,k,v]of o)src(g)[k]=v;badge()}};
function goBack(){const own=ownNow(),q=WS.was;WS.was=null;give();for(const e of st.elements)if(e.auto)e.dying=1;if(!q)return;Object.assign(st.fx,q.fx);st.look.kaleido=q.k;st.look.mirror=q.m;J.to={};Object.assign(st.world,q.name==st.name&&q.scene==st.scene?q.world:home||{});wxOn='';cfg.bpm=q.bpm;own();badge();save()}
/* what the last two visits to each scene sounded like, so that the next one is different */
const newSeed=()=>{const k=KEY+'-heard',at=st.name+'|'+st.scene;let h={};try{h=JSON.parse(localStorage.getItem(k))||{}}catch(e){}const seen=Array.isArray(h[at])?h[at]:[],seed=freshSeed(st.name,st.scene,seen,Math.random),S=compose(st.name,st.scene,seed);h[at]=[S?gist(S):plainGist(seed),...seen].slice(0,2);try{localStorage.setItem(k,JSON.stringify(h))}catch(e){}return seed};
/* how the sine begins: never one of the ways it began lately, in any scene */
const newOpen=()=>{const k=KEY+'-heard';let h={};try{h=JSON.parse(localStorage.getItem(k))||{}}catch(e){}const was=Array.isArray(h.open)?h.open.slice(0,6):[],can=Array.from({length:OPENINGS},(_,i)=>i+1).filter(o=>!was.some(w=>w%10==o%10)),o=pick(can);h.open=[o,...was].slice(0,6);try{localStorage.setItem(k,JSON.stringify(h))}catch(e){}return o};
function playWorld(){const was=WS.live?WS.was:before();if(WS.live){for(const e of st.elements)if(e.auto)e.dying=1;WS.was=null}quiet();WS.was=was;WS.live=1;CTX();WS.on=1;WS.x=0;WS.base=0;WS.join=8;WS.first=1;WS.seed=newSeed();WS.op=newOpen();SQ.at=0;
 /* back to nothing: bare land, clear air, one sine, and whatever you switched on yourself */
 const own=ownNow();give();Object.assign(st.fx,FX,{ref:0});st.look.kaleido=st.look.mirror=0;badge();J.to={};if(st.world.void<.5&&!under())Object.assign(st.world,sky('clear'));wxOn='';own();
 const els=heardEls();for(const e of els){e.asleep=1;e.hot=0}cfg.bpm=Math.round(rnd(100,124));snd.start(WS.seed,cfg.bpm,{pull,fired,at:st.name,scene:st.scene,open:WS.op});cfg.bpm=Math.round(snd.bpm);WS.join=snd.intro||pick([8,8,12]);A.src='world';giveVoices(els.filter(e=>!e.snd));note();panel()}
function redeal(){const els=heardEls();giveVoices(els);for(const e of els)revoice(e);panel();toast('Everything has a new sound')}
const BAYS={bridge:4.5,viaduct:4.5,track:4.5};
/* asked by the music for each sixteenth: what of this kind crosses the line in that moment? */
function pull(id,s0,s1){const e=ofId(id),q=e?.spots;if(!q||e.asleep)return null;const f=F[e.kind],v=shown.cam?.speed??st.cam.speed,h0=world.cam.s+HEAD-v*snd.now,a=Math.min(h0+v*s0,h0+v*s1),b=Math.max(h0+v*s0,h0+v*s1);
 if(f.bay){const g=BAYS[e.kind]||3,k=Math.floor(b/g);if(k==Math.floor(a/g))return null;return{x:k%2?.55:-.55,z:e.kind=='bridge'?(1-Math.abs((((b%144)+144)%144)/72-1))**1.5:.5+.45*Math.sin(k*1.7),n:1}}
 const low=['beat','bass','pad'].includes(e.snd.k),pad=low?130:f.live?16:f.run?1.5:0;let n=0,best=null,d0=1e9;for(let i=0;i<q.length;i+=5){const s=-q[i+2];if(s<=a-pad||s>b+pad)continue;n++;const d=Math.abs(s-b);if(d<d0){d0=d;best=i}}if(!n)return null;
 return{x:clamp((q[best]-world.cam.x)/22,-1,1),z:clamp((q[best+3]/Math.max(.01,e.live?.height||e.p.height)-.5)/1.1),n}}
function fired(id,s){const e=ofId(id);if(!e)return;const ec=e.snd.ec||0,go=(a,late)=>setTimeout(()=>{e.flash=Math.max(e.flash||0,a);e.hit=Math.max(e.hit||0,a)},Math.max(0,(s-snd.now)*1000+late));go(1,0);if(ec>.05)for(let i=1;i<4;i++)go(Math.pow(ec*.85,i),i*45000/cfg.bpm)}
/* the same numbers that bend a sound bend its model. Untouched voices leave their model alone */
function shapes(dt){const on=A.src=='world';for(const e of st.elements){const q=e.snd;if(!on||!q?.u||e.dying&&!e.mo){e.mul=e.mo=null;continue}const f=F[e.kind],fixed=f.bay||f.run,z=e.vx||={},k=1-Math.exp(-dt*6);for(const[n,,,,,r]of VOX)z[n]=(z[n]??r)+((q[n]??r)-(z[n]??r))*k;e.hit=(e.hit||0)*Math.exp(-dt*3.6/Math.pow(2,z.len));const w=T*(2.5+4*z.wob),ty=['sine','triangle','sawtooth','square'].indexOf(q.w);
  e.mul=fixed?null:{height:Math.pow(2,-z.pi*1.15)*Math.pow(1.75,z.len),width:Math.pow(1.9,-z.len),density:z.busy*(z.busy<0?.38:.5)};
  e.mo={twist:fixed?0:Math.sin(w)*z.wob*1.5,lean:fixed?0:Math.sin(w*.73+1)*z.wob*.5,glow:Math.max(0,z.br)*2.4,lit:Math.max(0,z.br)*.7,dim:1+Math.min(0,z.br),gr:clamp(z.grit*.9+(q.wu?.22:0))*(fixed?.25:1),gt:ty,size:fixed?0:(f.big?.25:1)*(e.hit*clamp(.1+.3*(z.vol-1)+.12*z.ec,0,.5)-(z.vol<1?(1-z.vol)*.25:0))}}}
/* the picture as sound. Uses the values on screen, so everything eases */
function mods(){const w=shown.world||st.world,x=shown.fx||st.fx,p=st.fx,l=st.look,air=1-(w.void||0),g=w.gust*(.5+.5*Math.sin(T*.41)*Math.sin(T*.27+1)+.25*Math.sin(T*1.15)),n=snd.ids().length,nf=FXL.filter(isOn).length+(wxOn?1:0);
 const far=beat-WS.base,goal=clamp(n*.08+nf*.05+Math.min(.34,far/900));WS.x=lerp(WS.x,goal,.012);
 return{at:st.name,scene:st.scene,crowd:cfg.crowd,wild:SQ.w,rich:WS.x,fog:clamp((w.fog-.14)/.6)*air,haze:w.haze*air,mist:w.mist*air,cold:Math.max(w.snowfall,w.snow>.5?.3:0)*air,night:clamp((w.time-.76)/.1)+clamp((.16-w.time)/.08),wind:w.wind*air,gust:clamp(g)*air,rain:w.rain*air,fire:w.fire*air,space:clamp((w.void||0)+w.indoor*.55),
  count:nf+(ARTL.some(isOn)?1:0),horn:clamp((w.fog-.22)/.3)*air,snowf:w.snowfall*air,thunder:w.thunder*air,nite:under()?0:(clamp((w.time-.76)/.1)+clamp((.16-w.time)/.08))*air*(st.name=='Reef'?0:1),lava:w.lava*air,water:w.waterOn&&w.water>-5?.5*air:0,voided:w.void||0,rows:p.place?1:0,veins:x.nglow,iri:x.iri||0,ripple:x.ripple||0,mix:{...WS.mix,pix:WS.mix['pix'+(p.pix|0)]??1},tear:x.glitch,slice:x.slice,static:x.static||0,flip:l.mirror?1:0,pump:x.beat||0,
  mirror:clamp(x.ref),kaleido:l.kaleido>1?.8:l.mirror?.5:0,melt:clamp(x.noise/1.1)+(p.place?.15:0),wave:clamp(x.wave/4+(x.ripple||0)*.3),glitch:clamp(Math.max(x.glitch,x.slice,(x.static||0)*.7)),metal:clamp([0,.3,.75,.55][p.grid|0]+w.grid*.15),heat:clamp(x.nglow*.3+w.lava*.22+w.fire*.25),toon:p.toon>.3,clay:p.clay>.3,woven:p.woven>.3,wash:p.wash>.3,riso:p.riso>.3,chip:[0,1,.95,.8,.65,.55][p.pix|0]||0}}
/* what the journey adds by itself, and what it does to the sound */
const SKYSAY={clear:'opens up',golden:'opens up',overcast:'closes in',misty:'muffled and wide',rain:'drops and hiss',storm:'dark, with thunder',snow:'soft and glassy',blizzard:'muffled and windy',dust:'dull and windy',fire:'crackle and grit'};
/* the open menu already shows what changed */
/* what the world does is told in its own place, top left, so that it never meets a message about a knob */
let nt=0,who=0;const say=(a,b,id)=>{who=id;if(document.body.classList.contains('clean'))return;const n=$('news');n.querySelector('b').textContent=a;n.querySelector('small').textContent=b;n.style.setProperty('--bt',(60/cfg.bpm).toFixed(2)+'s')/* its bars move with the beat */;n.hidden=false;clearTimeout(nt);nt=setTimeout(()=>n.hidden=true,3600)};
/* a tap on it lights up the one it speaks of */
$('news').onclick=()=>{const e=ofId(who);if(!e)return;e.shine=1;clearTimeout(nt);nt=setTimeout(()=>$('news').hidden=true,3600)};
let modAt=0;
/* redraw the list only when it is showing and nobody is choosing from it */
const rows=()=>{if((tab=='music'||tab=='voice')&&!$('panel').hidden&&!held&&!document.activeElement?.dataset?.vo)panel()};
/* and never under a finger that is moving a slider */
/* turning them is in knob.js. What a choice belongs to is told over the world, and everything is saved as soon as the finger is gone */
turning($('pb'),{find:b=>knob[b.dataset.n],big:()=>small,row:flat,told,unsay,done(){badge();save();spin()},typed(){badge();save()}});
let held=0;addEventListener('pointerdown',x=>{held=x.target.type=='range'},true);for(const n of['pointerup','pointercancel'])addEventListener(n,()=>held=0,true);
/* in a place with a cast of its own, the players arrive in the order of that cast */
const nextUp=q=>{const left=[...snd.cast];for(const e of voiced())if(snd.has(e.id)){const i=left.indexOf(e.snd.k);if(i>=0)left.splice(i,1)}const at=e=>{const i=left.indexOf(e.snd.k);return i<0?99:i};return q.reduce((a,b)=>at(b)<at(a)?b:a)};
/* a voice goes along to the next scene if it belongs there too, or if the visitor chose it */
const stays=q=>!snd.cast||q.snd.u||q.snd.wu||snd.cast.includes(q.snd.k);
function worldSound(){if(A.src!='world')return;const els=heardEls(),L=WS.left||=[];
 /* a voice whose object is gone keeps playing. The next world's objects take these voices over; any left over play on until there is enough without them */
 for(const e of st.elements)if(e.dying&&snd.has(e.id)){if(M?.run||e.fade!=null||els.some(q=>!snd.has(q.id)&&!q.asleep&&!q.hot))L.push({id:e.id,snd:e.snd,name:nameOf(e)}),e.id+='x';else snd.drop1(e.id)}
 for(const id of snd.ids())if(!els.some(e=>e.id==id)&&!L.some(e=>e.id==id))snd.drop1(id);
 if(L.length&&!M?.run){for(const e of els)if(!snd.has(e.id)&&!e.asleep&&!e.hot&&!e.snd&&L.length){const z=sizeOf(e),fit=q=>['bass','pad','beat','horn'].includes(q.snd.k)==(z=='big'),q=L.find(q=>fit(q)&&stays(q))||L.find(stays);if(!q)break;L.splice(L.indexOf(q),1);snd.move(q.id,e.id);e.snd=q.snd;e.flash=1;WS.moved=1}if(WS.moved){WS.moved=0;WS.join=Math.min(WS.join,(Math.floor(beat/4)+2)*4);rows()}
  if(L.length&&beat>=(WS.trim||0)){WS.trim=beat+16;if(snd.ids().length>6){const q=L.shift();snd.drop1(q.id);rows()}}
  const q=!M&&(beat>=(WS.part||0)||beat<WS.part-8)&&L.find(q=>!stays(q));if(q){WS.part=beat+6;L.splice(L.indexOf(q),1);snd.drop1(q.id);rows()}}
 const mute=els.filter(e=>!e.snd);if(mute.length&&!M?.run)giveVoices(mute);
 for(const e of els)if(e.hot){e.hot=0;e.asleep=0;snd.voice(e.id,e.snd);say(nameOf(e)+' joined',SOUNDS[e.snd.k],e.id);rows()}
 const still=!cfg.crowd&&snd.ids().length>0;if(beat>=WS.join&&!M?.run){const q=els.filter(e=>!snd.has(e.id)&&!(still&&e.asleep));if(q.length){const e=snd.cast?nextUp(q):q.find(e=>['bass','pad'].includes(e.snd.k)&&!snd.ids().length)||q[Math.random()*q.length|0];e.asleep=0;snd.voice(e.id,e.snd);say(nameOf(e)+' joined',SOUNDS[e.snd.k],e.id);rows();WS.join=Math.floor(beat/4)*4+(still?8:Math.min(Math.round(5*slowly())*4,pace()))/* what the scene was drawn with arrives at a steady pace, however sparse it is */}else{WS.first=0;if(cfg.crowd)addObject();WS.join=Math.floor(beat/4)*4+pace()}}
 if(T-modAt>.09){modAt=T;snd.set(mods())}}
const vbar=(e,[k,n,h,a,b,r])=>{const v=e.snd[k]??r;return`<div class="f vf"><label for="r-v-${k}">${n}<small>${k=='grit'?ROUGH[e.snd.w]:h}</small></label><input type="range" id="r-v-${k}" data-k="v.${k}" min="${a}" max="${b}" step="any" value="${v}" style="--p:${(v-a)/(b-a)*100}%"></div>`};
const voiceRow=e=>{const on=WS.sel==e.id;return`<button class="vr${snd?.has(e.id)?'':' dim'}${on?' sel':''}" data-hear="${e.id}" aria-expanded="${on}"><b>${esc(nameOf(e))}</b><small>${SOUNDS[e.snd.k]}</small></button>`+(on?`<div class="vc cg"><div class="acts"><select data-vo="${e.id}" aria-label="Sound of ${esc(nameOf(e))}">${Object.entries(SOUNDS).map(([k,n])=>`<option value="${k}" ${k==e.snd.k?'selected':''}>${n}</option>`).join('')}</select><button data-ws="vrand">Random</button><button data-ws="vzero">Reset</button></div><div class="ws">${Object.keys(WAVES).map(k=>`<button data-wv="${k}" class="${e.snd.w==k?'on':''}" aria-label="${WAVES[k]}, ${ROUGH[k]}"><svg class="i"><use href="#i-wave-${k}"/></svg></button>`).join('')}</div>${VOX.map(q=>vbar(e,q)).join('')}</div>`:'')};
const voiceRows=()=>[...heardEls().filter(e=>e.snd),...(WS.left||[])].map(voiceRow).join('');
const voiceSet=(e,q)=>{e.snd={...e.snd,...q,u:1};revoice(e)};let lastTry=0;const preview=(e,now)=>{const t=performance.now();if(!snd||!now&&t-lastTry<260)return;lastTry=t;snd.try(e.snd,e.id);e.flash=1;e.hit=1};
/* while a slider is held, the menu steps aside so that you can see the model change */
$('pb').addEventListener('pointerdown',x=>{const f=x.target.closest?.('.vf');if(!f||x.target.type!='range')return;f.classList.add('hold');$('panel').classList.add('peek');const off=()=>{f.classList.remove('hold');$('panel').classList.remove('peek');removeEventListener('pointerup',off);removeEventListener('pointercancel',off)};addEventListener('pointerup',off);addEventListener('pointercancel',off)});
$('pb').addEventListener('change',x=>{const e=x.target.dataset?.vo&&ofId(x.target.dataset.vo);if(!e)return;e.snd={...e.snd,k:x.target.value,seed:Math.random()*1e6|0};revoice(e);WS.sel=e.id;preview(e,1);x.target.blur();panel()});
/* the sound bar: start, mute, and what is playing */
const ear=()=>{if(snd)snd.volume=WS.mute||PZ?0:cfg.vol};
const CTX=()=>{try{if(navigator.audioSession)navigator.audioSession.type='playback'}catch(e){}if(!A.ctx)A.ctx=new(window.AudioContext||webkitAudioContext)();A.ctx.resume().catch(()=>{});snd||=makeSound(A.ctx,A.ctx.destination);ear()};
let PZ=0,HOME=0;
/* pause holds the land and the sound at the same instant; both go on from there */
function pause(v){v=v?1:0;if(PZ==v)return;PZ=v;if(A.ctx&&A.src=='world'){if(v){snd.volume=0;setTimeout(()=>{if(PZ)A.ctx.suspend()},90)}else{A.ctx.resume().catch(()=>{});ear()}}note()}
/* both mute buttons, here and on the start screen: a slash whenever it is silent, like the phone of the tilt button */
const speaker=(b,off,start)=>{b.setAttribute('aria-pressed',off);b.setAttribute('aria-label',!off?'Mute':start?'Start sound':'Unmute');draw(b,off?'sound-off':'sound-on')};
const note=()=>{const on=A.src=='world',n=on?snd.ids().length:0,t=on?(PZ?'Paused':AU.stuck?'Tap to bring it back':WS.mute?'Muted':n<2?'One sound':n+' sounds'):'Sound is off',q=(under2(),$('sst')),b=$('go'),m=$('mute'),k=on?(PZ?2:1):0;if(q.textContent!=t)q.textContent=t;if(b.dataset.on!=k){b.dataset.on=k;b.setAttribute('aria-label',['Start sound','Pause','Resume'][k]);draw(b,k==1?'pause':'play')}speaker(m,!on||!!WS.mute,!on)};
const music=()=>{if(A.src=='world')pause(!PZ);else{WS.mute=0;PZ=0;playWorld()}},hush=()=>{if(A.src!='world')return;WS.mute=!WS.mute;if(!PZ)ear();note()};
/* silence without giving back the land from before the music */
const cutSound=()=>{WS.live=0;WS.was=null;PZ=0;quiet()};
/* the voices go on where they were: same key, same place in the tune */
function resound(q){const id=Object.fromEntries(heardEls().map(e=>[e.id,e.zz]));CTX();WS.live=1;WS.on=1;WS.first=0;WS.left=[];WS.base=0;WS.join=0;A.src='world';const step=Math.max(0,Math.floor((q.step||0)/64)*64);SQ.at=step/4;snd.start(q.seed|0,cfg.bpm,{pull,fired,step,score:q.mu,open:q.op,ground:q.gr});cfg.bpm=Math.round(snd.bpm);giveVoices(heardEls().filter(e=>!e.snd));let n=0;for(const e of heardEls()){e.asleep=id[e.id]?1:0;e.zz=0;e.hot=0;if(!e.asleep){snd.voice(e.id,e.snd);n++}}WS.join=step/4+(n?pace():2);GR.at=step/4+pace();modAt=0;note();panel()}
/* what a saved land knew about its sound, checked before use */
function openWS(o){const q=o.ws||{},num=v=>isFinite(v)?+v:0;WS.mix={};for(const k in q.mix||{})if(/^\w{1,12}$/.test(k)&&isFinite(q.mix[k]))WS.mix[k]=clamp(+q.mix[k],0,2);WS.mine=new Set((Array.isArray(q.mine)?q.mine:[]).filter(k=>Object.hasOwn(TG,k)&&'xlw'.includes(TG[k].g)));WS.sky=Object.hasOwn(WXN,q.sky)?q.sky:'';WS.mute=q.mute?1:0;WS.x=num(q.x);WS.seed=num(q.seed)|0;WS.op=clamp(num(q.op)|0,0,OPENINGS);if(Object.hasOwn(WXN,o.wx))wxOn=o.wx;const p=q.was;WS.was=p&&typeof p=='object'?{name:p.name,scene:p.scene,world:safeW(p.world),fx:fxOf(p.fx),k:num(p.k),m:num(p.m),bpm:clamp(num(p.bpm)||120,40,240)}:null;if(q.on)resound({seed:WS.seed,step:num(q.step),mu:q.mu,op:WS.op,gr:q.gr});else{WS.was=null;for(const e of st.elements)e.zz=0}{const k=drawn();if(W[st.name])for(const e of st.elements)if(e.auto&&!k.includes(e.kind))e.odd=1;/* lands saved before Density kept to the scene */}fewer();badge();chips();save()}
/* open a remembered land. Call from a tap, so that the browser allows sound */
/* a land of your own stays: loop is on until you switch it off */
function openLand(o,keepOn=true){shot=typeof o.th=='string'?o.th:'';const w=o.ws?.on;if(w)CTX();cutSound();looping(keepOn,1);if(isFinite(o.cfg?.bpm))cfg.bpm=clamp(+o.cfg.bpm,40,240);load(o,()=>{if(isFinite(o.s))world.cam.s=+o.s;openWS(o)});if(isFinite(o.cfg?.crowd))crowd(+o.cfg.crowd)}
/* wipe the land clean: objects, creatures, effects, art style, weather and every sound. The ground, tunnels and tracks stay */
function restart(){const was=freeze(),loop=SQ.loop,on=WS.on;closeMenu();if(M&&!M.run)forget();want=null;looping(true,1);cutSound();give();lent=null;Object.assign(st.fx,FX,{ref:0});st.look.kaleido=st.look.mirror=0;WS.mine.clear();WS.mix={};WS.sky='';WS.mute=0;J.to={};if(st.world.void<.5&&!under())Object.assign(st.world,sky('clear'));wxOn='';home={...st.world};for(const e of st.elements)if(!F[e.kind].bay){e.dying=1;e.auto=0}sel=null;dock();badge();if(on){playWorld();for(const e of heardEls())e.asleep=0}GR.at=0;addObject();const e=st.elements.at(-1);if(e?.auto){e.asleep=0;if(on){e.hot=0;e.snd||(giveVoices([e]));snd.voice(e.id,e.snd)}}save();toast('A clean land',['Undo',()=>openLand(was,loop)])}
/* ---------- the browser takes the sound away in the background: hold it while away, bring it back on return ---------- */
const AU={stuck:0,at:0,ct:-1,tries:0};
function newEar(){const step=Math.floor(beat*4),mu=snd?.score,gr=snd?.ground;try{snd.stop();A.ctx.close()}catch(e){}A.ctx=null;snd=null;AU.tries=0;for(const e of heardEls())e.zz=e.asleep;resound({seed:WS.seed,step,mu,op:WS.op,gr})}
function alive(now){if(A.src!='world'||PZ||HOME||document.hidden){AU.stuck=0;AU.at=now;return}const c=A.ctx.currentTime;if(c!=AU.ct){AU.ct=c;AU.at=now;if(AU.stuck){AU.stuck=0;AU.tries=0;note()}}else if(now-AU.at>700&&!AU.stuck){AU.stuck=1;note();A.ctx.resume().catch(()=>{})}}
const away=()=>{flush();if(A.ctx&&A.src=='world')A.ctx.suspend().catch(()=>{})},came=()=>{if(document.hidden)return;last=performance.now();AU.at=last;if(A.ctx&&A.src=='world'&&!PZ&&!HOME)A.ctx.resume().catch(()=>{})};
/* a tap is the one thing every browser accepts. If a tap does not wake the old sound, the next one builds it again */
const wake=()=>{if(A.src!='world'||PZ||HOME||!A.ctx)return;if(A.ctx.state=='closed'||AU.stuck&&AU.tries){newEar();return}if(AU.stuck||A.ctx.state!='running'){AU.tries++;AU.stuck=1;AU.at=performance.now()-300;A.ctx.resume().catch(()=>{})}};
document.addEventListener('visibilitychange',()=>document.hidden?away():came());addEventListener('pagehide',away);addEventListener('pageshow',came);addEventListener('focus',came);for(const n of['touchend','click','keydown'])addEventListener(n,wake,true);
$('again').onclick=restart;$('go').onclick=music;$('mute').onclick=()=>A.src=='world'?hush():music();
const quiet=()=>{PZ=0;snd?.stop();WS.on=0;WS.left=[];if(WS.live){WS.live=0;for(const e of st.elements)e.asleep=0;goBack()}if(synth())beat=Math.floor(beat);A.src='beat';note()};
function pulse(){return synth()?snd.hit()*.9:Math.exp(-4.2*(beat-Math.floor(beat)))*.8}
/* evolve: nudge one thing at a time */
let evo=-1;function evolve(){const e=pick(st.elements.filter(x=>!x.dying&&!x.guest&&x.kind!='model'&&!F[x.kind].bay&&!F[x.kind].run));if(!e)return;const f=F[e.kind],r=Math.random();if(r<.6){const k=pick(['density','height','width','twist','bend','glow','clump']);if(k=='glow'&&!e.p.glow)return evolve();const q=COMMON.find(q=>q.k==k);e.p[k]=k=='height'?rnd(f.H[0]*.6,f.H[1]*1.5):k=='twist'?(f.tex=='rock'||f.square?0:rnd(-2,2)):k=='bend'?rnd(-.3,.3):k=='density'?rnd(.25,.9):k=='glow'?rnd(.4,4):rnd(q.a,q.b*.7)}else if(r<.75)st.world.time=rnd(.08,.92);else if(r<.85)st.world.hills=rnd(.2,2.6);else if(r<.93&&st.cam.alt<15)st.cam.alt=pick([1.6,3,6,14]);else{const n=rollElement(e.kind,undefined,e);if(e.recipe){return}e.dying=1;addEl(n,true);dock()}if(!$('panel').hidden&&!$('panel').contains(document.activeElement))panel()}

/* ---------- the drop: hold to build, let go to release ---------- */
const DR={hold:0,v:0,a:0,f:0,b:0,s:9,n:0};
function blast(a){DR.a=a;DR.b=a;DR.f=1;if(st.world.thunder>.02)strike();DR.s=0;DR.v=0;if(synth())snd.drop(a)}
function drop1(dt){if(DR.hold){DR.v=Math.min(1,DR.v+dt*cfg.bpm/60/8);if(synth())snd.build(DR.v)}else DR.v*=Math.exp(-dt*9);DR.s+=dt;DR.b*=Math.exp(-dt*1.35);if(DR.b<.004)DR.b=0;if(DR.f){DR.f+=dt*(70+DR.f*1.1);if(DR.f>330){DR.f=0;DR.a=0}}
 const v=DR.v*DR.v*(3-2*DR.v);return{v,a:DR.f?DR.a:v,f:DR.f,spread:(1-.55*v)*(1+1.4*DR.b)}}
/* what the drop does to camera and picture, on top of whatever is set */
const dropCam=(c,d)=>d.v||DR.b?{...c,speed:c.speed*(1-.82*d.v)+DR.b*(24+Math.abs(c.speed)*1.6),fov:clamp(c.fov*(1-.3*d.v)+DR.b*34,20,125),bounce:c.bounce*(1-d.v)}:c,dropLook=(L,d)=>{L.exposure+=BO.k*.45;if(!d.v&&!DR.b)return L;const fl=DR.a*Math.exp(-DR.s*5);return Object.assign(L,{saturation:L.saturation*(1-.88*d.v)+.35*DR.b,exposure:L.exposure*(1-.3*d.v)+1.1*fl,contrast:L.contrast+.12*d.v,vignette:Math.min(1,L.vignette+.28*d.v),grain:Math.min(1,L.grain+.45*d.v),fringe:L.fringe+1.2*d.v+2.6*DR.b,bloom:L.bloom+1.2*DR.b,rays:L.rays+.8*DR.b})};


/* ---------- weather: one set of numbers for the whole world ---------- */
const WXN={clear:'Clear',golden:'Golden',overcast:'Overcast',misty:'Misty',rain:'Rain',storm:'Storm',snow:'Snow',blizzard:'Blizzard',dust:'Dusty',fire:'Wildfire'};
let home=null,drew=null,wxOn='';
/* a sky to move to; it starts from how the scene was made, so coming back to clear really is clear */
function sky(x){const b=home||st.world,t={rain:0,snowfall:0,thunder:0,fire:0,haze:b.haze>.3?.3:b.haze,mist:0,gust:.35,wind:rnd(.6,1.1),clouds:.3,fog:b.fog,light:b.light,snow:b.snow,time:b.time},o=(q)=>Object.assign(t,q);
 if(x=='clear')o({clouds:rnd(.08,.3),fog:b.fog*.6,haze:0,light:b.light*1.1});
 else if(x=='golden')o({time:pick([.27,.29,.72,.74]),clouds:rnd(.15,.4),haze:rnd(.25,.45),hazeC:'#ffbe78',light:b.light*1.15});
 else if(x=='overcast')o({clouds:1,fog:clamp(b.fog*1.15),wind:rnd(.8,1.5),light:b.light*.8});
 else if(x=='misty')o({mist:rnd(.65,1),fog:clamp(b.fog+.08),clouds:.6,wind:rnd(.2,.5),gust:.1});
 else if(x=='rain')o({rain:rnd(.4,.75),clouds:.95,fog:clamp(b.fog+.05),wind:rnd(.8,1.6),gust:.5,mist:chance(.4)?.3:0,light:b.light*.85,snow:b.snow*.6});
 else if(x=='storm')o({rain:1,thunder:rnd(.6,1),clouds:1,fog:clamp(b.fog+.08),wind:rnd(2,2.8),gust:.9,light:b.light*.7,snow:b.snow*.6});
 else if(x=='snow')o({snowfall:rnd(.4,.7),clouds:.8,fog:clamp(b.fog+.05),wind:rnd(.3,1),snow:Math.max(b.snow,.7)});
 else if(x=='blizzard')o({snowfall:1,clouds:1,fog:clamp(b.fog+.2),haze:.45,hazeC:'#e4ecf6',wind:3,gust:.9,snow:Math.max(b.snow,.9)});
 else if(x=='dust')o({haze:rnd(.7,.95),hazeC:pick(['#d39a58','#c98a5a','#d8b070']),wind:rnd(2,2.8),gust:.9,clouds:.4});
 else if(x=='fire')o({fire:rnd(.65,1),haze:.3,hazeC:'#c8622c',wind:rnd(1.2,2.2),gust:.7,clouds:.6});return t}
function setSky(x){if(A.src=='world')snd.sting(1);J.to={};Object.assign(st.world,sky(x));wxOn=x;save();panel()}
const anySky=()=>setSky(pick(Object.keys(WXN).filter(k=>k!=wxOn)));
/* older worlds kept rain and snow among the floating particles */
const wet=w=>{if(w.air==3){w.rain=w.airAmt??.5;w.air=0}else if(w.air==2&&w.snow>.3){w.snowfall=w.airAmt??.5;w.air=0}return w},safeW=o=>wet(safe(o,BASE));
/* lightning: a bolt somewhere ahead, two soft flickers, then thunder. Never more than one strike in three seconds */
const BO={x:0,z:-1,seed:0,k:0,s:9},calmEyes=matchMedia('(prefers-reduced-motion: reduce)').matches;let nextBolt=0,lastBolt=-9;
function strike(){if(T-lastBolt<3||st.world.void>.5)return false;lastBolt=T;const y=world.camera.rotation.y+rnd(-.5,.5);BO.x=-Math.sin(y);BO.z=-Math.cos(y);BO.seed=Math.random()*90;BO.s=0;rumble(rnd(.3,1.6))}
function rumble(late){const c=A.ctx;if(!c||c.state!='running'||A.src!='world'||WS.mute)return;const n=c.sampleRate*3|0,b=c.createBuffer(1,n,c.sampleRate),d=b.getChannelData(0);let v=0;for(let i=0;i<n;i++){v=v*.985+(Math.random()*2-1)*.09;d[i]=v*Math.exp(-i/n*4)*(1+.6*Math.sin(i/c.sampleRate*17))}const s=c.createBufferSource(),f=c.createBiquadFilter(),g=c.createGain();s.buffer=b;f.type='lowpass';f.frequency.value=240;g.gain.value=.5*cfg.vol;s.connect(f).connect(g).connect(c.destination);s.start(c.currentTime+late)}
function bolts(dt){BO.s+=dt;const a=BO.s,q=st.world.thunder;BO.k=a>1.2?0:(Math.exp(-a*13)+(a>.16?.7*Math.exp(-(a-.16)*6):0))*(calmEyes?.25:1);if(q>.02&&!M?.run){if(!nextBolt||nextBolt-T>30)nextBolt=T+rnd(1,4);if(T>nextBolt){strike();nextBolt=T+lerp(15,4,q)*rnd(.6,1.5)}}else nextBolt=0}

/* ---------- random journey: worlds, weather, light, objects and surprises that nobody planned ---------- */
const J={own:0,soft:-99,nCam:0,nFx:0,nArt:0,wx:'',base:null,to:{},nWx:0,nOb:0,back:[],past:[],hold:null},live=()=>SQ.w>0&&A.src=='world',wild=()=>SQ.w,chance=p=>Math.random()<p;
const under=()=>st.name=='New York subway'&&st.scene<4;
const CREA=['bird','butterfly','fish','manta','whale','serpent','deer','strider','mammoth'],fit=()=>under()?['bird','bird','butterfly']:st.name=='Reef'?['fish','fish','manta','whale']:st.world.void>.5?['whale','manta','serpent','bird']:['bird','bird','butterfly','whale','serpent','deer','deer','strider','manta'];
/* the next stop, always as it was drawn. Shuffled: any scene of another world, not seen lately */
function journey(){const on=TR.on.at(-1);if(on)return{...sceneAt(on),id:on.id,jr:1,bars:2,front:0};let id=inOrder();if(SQ.mix&&!SQ.loop){id=pick(Object.keys(W).filter(n=>n!=st.name).flatMap(n=>[0,1,2,3,4].map(i=>[n,i])).filter(q=>!J.past.includes(q.join())));J.past.push(id.join());if(J.past.length>30)J.past.shift()}return{...sceneOf(...id),id,jr:1,bars:2,front:0}}
/* weather and sun move by drifting toward a mood, never by jumping */
function weather(){const b=J.base,w=st.world,k=wild();if(!b)return;const lit=q=>b.light*q;let t;
 if(b.void>.5){t=J.to={nebula:rnd(.3,2),stars:rnd(.5,2.2),light:lit(rnd(.8,1.3)),sunDir:clamp(w.sunDir+rnd(-90,90),-180,180)};if(chance(.5))w.nebC=hsl(Math.random(),.7,.5);J.wx='space';return}
 if(under()){J.to={haze:rnd(0,.35),mist:chance(.4)?rnd(.3,.8):0,light:lit(rnd(.7,1.25)),wind:rnd(.3,1.4),windDir:rnd(-180,180)};w.hazeC=pick(['#c89868','#8fb8b0','#b8a0c8','#d88a68']);J.wx='tunnel';return}
 if(st.name=='Reef'){J.to={fog:clamp(b.fog+rnd(-.15,.12)),light:lit(rnd(.75,1.35)),clouds:rnd(.1,.8),wind:rnd(.5,2),windDir:rnd(-180,180),sunDir:rnd(-60,60)};J.wx='current';return}
 const o=['clear','golden','overcast','misty','petals'];if(k>.4)o.push('rain','rain',b.lava<.3?'snow':'fire');if(k>.6)o.push('storm');if(k>.75)o.push('blizzard','dust','fire');const x=J.wx=pick(o.filter(q=>q!=J.wx));t=J.to=sky(x=='petals'?'clear':x);if(x!='golden')delete t.time;
 t.windDir=clamp(w.windDir+rnd(-120,120),-180,180);t.sunDir=clamp(w.sunDir+rnd(-70,70)*(.4+k),-180,180);if(t.time==null&&chance(.45+.3*k))t.time=clamp(w.time+rnd(-.28,.28)*(.5+k),.06,.94);
 if(x=='petals'){[t.air,t.airC]=pick([[1,'#ffe58a'],[2,'#ffb8cc'],[2,'#ffcf70'],[5,'#ff8a3a'],[1,'#9affd8']]);t.airAmt=rnd(.5,.9)}else{t.air=b.air;t.airAmt=t.rain>.3||t.snowfall>.3?b.airAmt*.3:b.airAmt;t.airC=b.airC}
 if(t.hazeC)w.hazeC=t.hazeC}
function drift(dt){const w=st.world,t=J.to;for(const k in t){if(k=='air'||k=='airC'||k=='hazeC')continue;if(k=='airAmt'){if(w.air!=t.air||w.airC!=t.airC&&t.air){w.airAmt-=w.airAmt*Math.min(1,dt*.9);if(w.airAmt<.05||!w.air){w.air=t.air;w.airC=t.airC;w.airAmt=0}}else w.airAmt+=(t.airAmt-w.airAmt)*dt*.35;continue}w[k]+=(t[k]-w[k])*dt*(k=='snow'?.1:k=='time'||k=='sunDir'?.12:.28)}}
/* a change that gives itself back after some beats, unless you touched it meanwhile */
const lendTo=(o,k,v,beats,g='')=>{J.back=J.back.filter(q=>!(q.o===o&&q.k==k&&(o[k]=q.v0,1)));J.back.push({o,k,v0:o[k],v1:v,at:beat+beats,g});o[k]=v},give=(f=()=>true)=>{J.back=J.back.filter(q=>{if(!f(q))return true;if(q.o[q.k]===q.v1)q.o[q.k]=q.v0;return false})};
/* objects catch the beat for a few bars: stretch, swell, twist, lean, light up, or multiply */
function groove(){const es=st.elements.filter(e=>!e.dying&&!e.guest&&!F[e.kind].bay&&!F[e.kind].run&&e.parts?.length);if(!es.length)return;const n=1+(chance(.35+.4*wild())?1:0)+(chance(.3*wild())?1:0),len=pick([8,8,16]);for(const e of es.sort(()=>Math.random()-.5).slice(0,n)){const f=F[e.kind],l=f.live,o=['stretch','stretch','swell'];if(!l&&f.place!='path')o.push('twist','lean','lean','more');if(e.p.glow>.1)o.push('glow','glow');const m=pick(o);if(m=='more'){lendTo(e.p,'density',clamp(e.p.density+(chance(.6)?.3:-.3),.08,1),len,'el');continue}
  e.gv={m,from:Math.ceil(beat),len,rate:pick(f.big?[.5,.25]:[1,1,.5,2]),amp:(.5+.8*wild())*rnd(.7,1.2)*(f.big?.5:1),way:Math.random()*3|0}}}
const ease=x=>x*x*(3-2*x);
function grooving(e){const q=e.gv,z=e.bt||={h:0,w:0,way:0,k:0,p:0,tw:0,be:0,gl:1};z.h=z.w=z.tw=z.be=z.k=0;z.gl=1;if(!q)return;const a=beat-q.from;if(a>q.len||a<-20){e.gv=null;return}if(a<0)return;const k=ease(clamp(a/2))*ease(clamp((q.len-a)/2)),p=beat*q.rate,i=Math.floor(p),fr=p-i,hit=Math.exp(-fr*4)*ease(clamp(fr/.08));z.p=p%4096;z.way=q.way;z.k=k;
 if(q.m=='stretch'){z.h=.42*q.amp;z.w=-.1*q.amp}else if(q.m=='swell'){z.h=.12*q.amp;z.w=.32*q.amp}else{const s=(i%2?1:-1)*ease(clamp(fr/.35))-(i%2?1:-1)*(1-ease(clamp(fr/.35)));if(q.m=='twist')z.tw=s*.8*q.amp*k;else if(q.m=='lean')z.be=s*.2*q.amp*k;else z.gl=1+2.4*q.amp*hit*k}}
/* one-off events */
let lastSu='';
function guest(){if(st.elements.some(e=>e.guest&&!e.dying))return false;const e=rollElement(pick(fit()));e.guest=Math.max(.05,wild());e.p.visit=1;if(chance(.12*wild()))e.p.height*=rnd(2,4);e.id=Math.random().toString(36).slice(2,9);world.build(e);st.elements.push(e);return true}
const EV={guest,
 giant(){const e=pick(st.elements.filter(e=>!e.dying&&!e.guest&&!F[e.kind].big&&F[e.kind].place!='path'));if(!e)return false;lendTo(e.p,'height',e.p.height*rnd(1.7,2.6),16,'el')},
 bloomy(){const e=pick(st.elements.filter(e=>!e.dying&&!e.guest&&!F[e.kind].live));if(!e)return false;again(e)},
 swell(){if(st.fx.wave>.01||st.world.void>.5)return false;lendTo(st.fx,'wlen',rnd(16,40),16,'fx');lendTo(st.fx,'wave',rnd(1,3),pick([8,12]),'fx')},
 melt(){if(st.fx.noise>.01)return false;lendTo(st.fx,'noise',rnd(.4,.9),pick([4,8]),'fx')},
 veins(){if(st.fx.nglow>.01)return false;lendTo(st.fx,'nglow',rnd(.8,2),8,'fx')},
 pearl(){if(st.fx.iri>.01)return false;lendTo(st.fx,'iri',rnd(.6,1.2),16,'fx')},
 tear(){if(st.fx.glitch>.01)return false;lendTo(st.fx,'glitch',.35,2,'fx');lendTo(st.fx,'slice',.3,2,'fx')},
 prism(){if(st.look.kaleido>1)return false;lendTo(st.look,'kaleido',pick([4,6,8]),8,'fx')},
 holo(){if(st.fx.grid)return false;lendTo(st.fx,'line',2,8,'fx');lendTo(st.fx,'grid',pick([1,2]),8,'fx')},
 style(){if(ARTL.some(isOn))return false;const k=pick(ARTL);lendTo(st.fx,TG[k].k,TG[k].on[TG[k].k],16,'art')},
 gale(){if(st.world.void>.5)return false;lendTo(st.world,'wind',3,8,'wx');lendTo(st.world,'gust',1,8,'wx')},
 bolt(){if(st.world.void>.5||st.name=='Reef'||under())return false;return strike()},
 dawn(){if(st.world.void>.5)return false;J.to.time=st.world.time>.5?rnd(.2,.4):rnd(.66,.9)}};
/* the camera wanders off and comes back. Never while it is already away, and never up through a roof */
const ROOF=new Set(['hall','tunnel','station','vault','bridge','track','viaduct']);
function stray(){if(calmEyes||J.back.some(q=>q.g=='cam'))return;const a=.2+.8*wild(),c=st.cam,roof=st.elements.some(e=>!e.dying&&ROOF.has(e.kind)),go=(k,v,b)=>lendTo(c,k,v,b,'cam'),b=pick([12,16,20]);
 ({up(){go('alt',c.alt+rnd(4,26)*a,b);go('pitch',c.pitch-.2*a,b)},down(){go('alt',Math.max(1.6,c.alt*(1-.6*a)),b)},turn(){go('yaw',c.yaw+pick([-1,1])*rnd(.3,1.1)*a,b)},slow(){go('speed',c.speed*(1-.75*a),b)},fast(){go('speed',c.speed+rnd(8,26)*a,b);go('fov',clamp(c.fov+22*a,30,112),b)}})[pick(roof?['turn','slow','fast']:c.alt>3?['up','down','turn','slow','fast']:['up','turn','slow','fast'])]();J.soft=T}
/* the sky goes back to how the scene was drawn */
function calmSky(){give(q=>q.g=='wx');if(J.base)for(const k in J.to)if(k in J.base)st.world[k]=J.base[k];J.to={};J.wx=''}
const some=(...l)=>{for(let i=0;i<6;i++){const n=pick(l);if(n!=lastSu&&EV[n]()!==false){lastSu=n;badge();return}}};
function organic(dt){for(const e of st.elements){if(e.guest&&e.done&&!e.dying)e.dying=1;if(e.gv||e.bt)grooving(e)}
 if(J.back.length){const away=J.back.some(q=>q.g=='cam');give(q=>beat>=q.at||beat<q.at-80);if(away&&!J.back.some(q=>q.g=='cam'))J.soft=T}
 if(!live()){if(J.base){give();calmSky();J.base=null;J.soft=T}return}
 if(M?.run)return;if(!J.base){J.base={...st.world};J.wx='';J.to={};J.nCam=beat+rnd(12,24);J.nWx=beat+rnd(8,20);J.nOb=beat+rnd(4,12);J.nFx=beat+rnd(8,20);J.nArt=beat+rnd(24,48)}
 const k=wild(),on=n=>k>WILD[n],due=(n,a,b)=>{if(beat<J[n]&&J[n]-beat<140)return false;J[n]=Math.ceil(beat+rnd(a,b)*(1.5-k));return true};
 if(due('nCam',32,64))stray();
 if(on('wx')){if(due('nWx',28,56)&&!J.own){if(k>.6&&chance(.3))some('gale','bolt','dawn');else weather()}drift(dt)}
 if(on('ob')&&due('nOb',24,48))chance(.3)?groove():chance(.45)?addObject(1):some('guest','guest','giant','bloomy');
 if(on('fx')&&due('nFx',24,48))some('swell','melt','veins','pearl','pearl','tear','prism','holo');
 if(on('art')&&due('nArt',48,80)){EV.style();badge()}}

/* ---------- loop ---------- */
/* soft clouds cost the most. Too slow for a while: first smaller, then the solid ones, until the page is opened again. Photographs always get them */
let vcl=2,lag=0;const vapors=()=>world.softness(STILL||cfg.q?vcl:0),/* a slow phone: first the soft clouds get coarser; then, in turns, things are drawn in full only from closer by, and the picture gets a little smaller */thin=dt=>{const so=world.soft;if(STILL||fps>=(so?46:54)||!so&&fineN>5){lag=0;return}lag+=dt;if(lag>2){lag=0;fps=60;if(so){vcl--;vapors()}else if(++fineN%2)world.detail([.72,.5,.34][fineN>>1]);else{scale*=.9;size()}}};let fineN=0
let scale=1,slow=0,fps=60;const size=()=>world.resize(cv.clientWidth||innerWidth,cv.clientHeight||innerHeight,[.6,.85,1.25][cfg.q]*scale*Math.min(devicePixelRatio||1,cfg.q==2?1.6:1.25)/(low?1.1:1));
/* sliders glide: the scene follows the panel a moment later */
const shown={world:null,cam:null,fx:{...FX}},FSNAP=new Set(['pix','pixN','grid','place','ntype','lineC','nglowC']);const COL=new Set(['tint','waterC','airC','gridC','hazeC']),SNAP=new Set(['land','void','waterOn','air','g1','g2','g3']);
function glide(dt){const k=1-Math.exp(-dt*2.6);if(!shown.world){shown.world={...st.world};shown.cam={...st.cam}}if(!M?.run)for(const n in st.world){const v=st.world[n];if(SNAP.has(n))shown.world[n]=v;else if(COL.has(n)||typeof v=='string'){const a=hex2(shown.world[n]),b=hex2(v);shown.world[n]=a.every((x,i)=>Math.abs(x-b[i])<.012)?v:toHex(a.map((x,i)=>lerp(x,b[i],Math.max(k,.06))))}else if(n=='time'){let d=v-shown.world.time;shown.world.time+=d*k}else shown.world[n]=lerp(shown.world[n],v,k)}shown.crowd=shown.crowd==null||Math.abs(shown.crowd-cfg.crowd)<.002?cfg.crowd:lerp(shown.crowd,cfg.crowd,k);for(const n in st.fx)shown.fx[n]=FSNAP.has(n)?st.fx[n]:Math.abs(st.fx[n]-shown.fx[n])<.002?st.fx[n]:lerp(shown.fx[n],st.fx[n],k);if(!M?.run){/* a wandering camera sets off and comes back softly */const a=T-J.soft,c=a<16?1-Math.exp(-dt*.9*clamp(a/3)):k;for(const n in st.cam)shown.cam[n]=lerp(shown.cam[n],st.cam[n],c)}}
let moved=0,shotAt=4,onShot=null;for(const n of['pointerdown','pointermove','keydown','input','wheel'])addEventListener(n,()=>moved=performance.now(),true);
/* a small picture of the land, for the list of saved ones */
function snap(){try{const c=snap.c||=document.createElement('canvas'),W0=240,H0=150,x=c.getContext('2d'),k=Math.max(W0/cv.width,H0/cv.height);c.width=W0;c.height=H0;x.drawImage(cv,(W0-cv.width*k)/2,(H0-cv.height*k)/2,cv.width*k,cv.height*k);shot=c.toDataURL('image/jpeg',.6)}catch(e){}}
/* the bars around the page take the color of the picture next to them */
let rimAt=0,rimC=null;const small=matchMedia('(pointer:coarse)').matches;function rim(now){if(!small||now<rimAt)return;const q=world.edge?.();if(!q)return;rimAt=now+250;rimC=rimC?rimC.map((c,i)=>c.map((v,k)=>lerp(v,q[i][k],.55))):q;window.edges?.(...rimC)}
let last=0,dead=false,frames=0,fadeV=0;
function loop(now){if(dead)return;requestAnimationFrame(loop);if(HOME)return;alive(now);arrows();if(!turn&&now>spunAt&&document.body.classList.contains('over')){spunAt=now+250;spin()}if(PZ&&want)pause(0);const rt=clamp((now-last)/1000,0,.08);last=now;if(!rt)return;if(PZ&&now-moved>1800&&++frames%8)return;const dt=PZ?1e-6:rt;fps=PZ?fps:lerp(fps,1/rt,.04);T+=dt;if(synth()&&snd.easing)cfg.bpm=Math.round(snd.bpm);beat=synth()?snd.beat():beat+dt*cfg.bpm/60;frames++;if(T>5&&!PZ&&!document.hidden&&!M){thin(dt);slow=fps<26&&!STILL&&!world.soft?slow+dt:0;if(slow>2.5&&scale>.5){scale*=.8;slow=0;fps=40;size()}}
 if(!PZ)seq();if(want&&!want.hard&&cfg.mstyle<2){if(!M?.run){const s=want;want=null;prepare(s,true)}}else if(want&&!M?.run){if(M)forget();st.fogMul=Math.min(60,st.fogMul*Math.exp(dt*4.5)+dt);if(st.fogMul>=60){const s=want;want=null;apply(s);shown.world={...st.world};shown.cam={...st.cam};s.then?.()}}else if(st.fogMul>1)st.fogMul=Math.max(1,st.fogMul*Math.exp(-dt*2.4));
 if(cfg.evolve&&!PZ){const b=Math.floor(beat/cfg.evolve);if(b!=evo){if(evo>=0){evolve();save()}evo=b}}
 for(const e of[...st.elements])if(e.dying&&e.U&&e.U.uGrow.value<=0)drop(e);if(!PZ){morph(dt);organic(dt);growth();worldSound();bolts(dt)}shapes(rt);glide(rt);tilt.step(rt,!!g);world.cam.tiltX=tilt.x;world.cam.tiltY=tilt.y;if(tilt.moving)moved=now;fadeV=lerp(fadeV,st.look.fade,1-Math.exp(-rt*3));const p=pulse(dt);const dq=drop1(dt),L=dropLook({...(M?.run?shown.look:st.look),fx:shown.fx,inks:inksOf(),fade:fadeV,focus:shown.focus},dq);world.frame({world:shown.world,cam:dropCam(shown.cam,dq),look:L,elements:st.elements,fogMul:st.fogMul*(1+3.2*dq.v),drop:dq,head:world.cam.s+HEAD,bolt:BO,slow:live(),crowd:shown.crowd,crowdTo:cfg.crowd},T,dt,p);shown.focus=L.focus;rim(now);
 if(T>shotAt){shotAt=T+20;snap();const f=onShot;onShot=null;f?.()}
 if(frames%20==0)note();if(frames%30==0&&$('stats')){const n=st.elements.reduce((s,e)=>s+(e.spots?.length||0)/5,0);$('stats').textContent=`${Math.round(fps)} fps, ${world.size.join(' × ')}, ${n} things`}}
async function start(){const bar=(n,m)=>{$('wbar').style.strokeDashoffset=100-n;if(m)$('wmsg').textContent=m};bar(20);let o=null;try{o=JSON.parse(localStorage.getItem(KEY))}catch(e){}if(o?.cfg){for(const k in cfg)if(isFinite(o.cfg[k]))cfg[k]=+o.cfg[k]}
 world=createWorld(cv,{low,alt:()=>shown.cam?.alt??st.cam.alt});world.renderer.debug.onShaderError=(gl,p,v,f)=>{const m='A shader did not compile: '+(gl.getShaderInfoLog(f)||gl.getShaderInfoLog(v)||gl.getProgramInfoLog(p)||'').slice(0,220);console.error(m);const w=$('wmsg');HOME||!ready?w.textContent=m:toast(m)};size();vapors();bar(45,'Loading stone and bark');await world.loadKit().catch(e=>console.warn('Stone models did not load, using simple stones',e));bar(70,'Planting the first scene');await new Promise(r=>setTimeout(r,30));if(o?.els?.length)try{load(o);const s=want;want=null;apply(s)}catch(e){apply(sceneOf('Forest',0))}else apply(sceneOf('Forest',0));world.cam.y=st.cam.alt+1;world.floor(true);chips();crowd(cfg.crowd);st.fogMul=12;bar(100);cv.addEventListener('webglcontextlost',e=>{e.preventDefault();dead=true;flush();lost()});addEventListener('resize',size);{let w=cv.clientWidth,h=cv.clientHeight;new ResizeObserver(()=>{if(cv.clientWidth==w&&cv.clientHeight==h)return;w=cv.clientWidth;h=cv.clientHeight;size()}).observe(cv)}last=performance.now();shotAt=1e9;requestAnimationFrame(t=>{last=t;loop(t+16);HOME=1;LAST=o?.els?.length?o:null;landing()})}
/* ---------- the start screen ---------- */
/* its sound: made for the picture that was dealt. Browsers only allow it after a tap, so the first tap anywhere starts it.
   It has a player of its own, because the land's one is asleep while you are here */
const HK=KEY+'-hush';let AC=null,AB=null,hushed=false,abT=0,abOff=0;try{hushed=localStorage.getItem(HK)=='1'}catch(e){}
const heardHere=()=>!!(AB?.on&&AC.state=='running'),showWs=()=>speaker($('ws'),!heardHere(),!hushed);
function airOn(tapped){if(!HOME||hushed||document.hidden||!tapped&&!navigator.userActivation?.hasBeenActive)return showWs();clearTimeout(abOff);
 try{if(tapped&&navigator.audioSession)navigator.audioSession.type='playback'}catch(e){}
 try{if(!AC){AC=new(window.AudioContext||webkitAudioContext)();AB=makeAmbience(AC,AC.destination);AC.onstatechange=showWs}const w=$('wait').dataset,k=w.view+w.air;if(!AB.on||AB.of!=k){AB.play(w.view,w.air);AB.of=k}AC.resume().then(showWs,()=>{});clearInterval(abT);abT=setInterval(()=>{if(AC.state=='running')AB.fill(AC.currentTime+.7)},250)}catch(e){}showWs()}
function airOff(fade=1.6){clearInterval(abT);AB?.stop(fade);clearTimeout(abOff);abOff=setTimeout(()=>AC?.suspend().catch(()=>{}),fade*1000+400);showWs()}
$('ws').onclick=()=>{hushed=heardHere();try{localStorage.setItem(HK,hushed?'1':'0')}catch(e){}hushed?airOff(.6):airOn(1)};
$('wait').addEventListener('click',e=>{if(HOME&&!e.target.closest('#ws,#mw,#mc,[data-l]')&&!heardHere())airOn(1)});
document.addEventListener('visibilitychange',()=>{if(!AC)return;if(document.hidden)AC.suspend().catch(()=>{});else airOn()});
let LAST=null;const SV=KEY+'-saves',lands=()=>{try{const l=JSON.parse(localStorage.getItem(SV));return Array.isArray(l)?l.filter(x=>x&&Array.isArray(x.els)):[]}catch(e){return[]}},putLands=l=>{for(;;)try{localStorage.setItem(SV,JSON.stringify(l));return true}catch(e){const i=l.findLastIndex(x=>x.auto);if(i<0||l.length<2)return false;l.splice(i,1)}};
const landName=o=>[W[o.name]?o.name:'Mixed land',W[o.name]?sceneName(o.name,o.scene|0):''].filter(Boolean).join(', '),ago=t=>{const m=(Date.now()-t)/6e4;return!isFinite(m)?'':m<1.5?'just now':m<60?Math.round(m)+' minutes ago':m<1440?(q=>q+(q==1?' hour ago':' hours ago'))(Math.round(m/60)):m<2880?'yesterday':new Date(t).toLocaleDateString(undefined,{month:'short',day:'numeric'})};
const setAside=o=>{if(!o?.els?.length)return;const l=lands();if(l.some(x=>x.t==o.t))return;const k=[{...o,auto:1},...l],old=k.filter(x=>x.auto).slice(3);putLands(k.filter(x=>!old.includes(x)))};
function keepLand(){shotAt=0;onShot=()=>{const l=[{...dump(),auto:0},...lands()].slice(0,24);toast(putLands(l)?'Saved. Find it under Load on the start screen.':'This browser has no room left. Delete a saved world under Load on the start screen first.')}}
/* Load is only there when something is saved; with the last one deleted, its list closes */
function landing(list){const w=$('wait'),m=$('mn'),b=$('ls'),l=lands();if(!l.length)list=0;$('ml').hidden=!l.length;w.classList.add('rdy');if(!AB?.on)airOn();m.hidden=!!list;b.hidden=!list;if(!list){$('mc').hidden=!LAST;const[n,i]=HOME==2?due()?.id||[st.name,st.scene]:[LAST?.name,LAST?.scene|0];if(LAST)$('mc').querySelector('small').textContent=(W[n]?sceneName(n,i):'Mixed land')+(LAST.t?', '+ago(LAST.t):'');$('mw').classList.toggle('go',!LAST)}else{$('ll').innerHTML=l.map((o,i)=>`<li><button data-l="${i}">${/^data:image\/jpeg;base64,[\w+/=]+$/.test(o.th||'')?`<img alt="" src="${o.th}">`:'<i></i>'}<span><b>${esc(landName(o))}</b><small>${o.auto?'Kept for you, ':''}${esc(ago(o.t))}</small></span></button><button data-x="${i}" aria-label="Delete ${esc(landName(o))}"><svg class="i"><use href="#i-delete"/></svg></button></li>`).join('')}}
/* through the trees and into the land */
function enter(){const w=$('wait');HOME=0;airOff(2);ready=1;last=performance.now();AU.at=last;shotAt=T+5;st.fogMul=Math.max(st.fogMul,12);w.classList.remove('back');w.classList.add('go');setTimeout(()=>{if(!HOME){w.hidden=true;w.querySelectorAll('canvas').forEach(c=>c.width=c.height=0)}},calmEyes?700:2300)}
function goHome(){closeMenu();shotAt=0;onShot=toHome}
/* what is on its way, but not here yet */
const due=()=>want||M&&!M.run&&M.go&&M.s||null;
/* Continue must open what it says: a scene that you chose still comes, but the one the app would have gone to by itself waits for its full time again */
function toHome(){if(!due()||due().jr){forget();want=null}SQ.from=null;flush();if(A.ctx&&A.src=='world')A.ctx.suspend().catch(()=>{});LAST=freeze();HOME=2;const w=$('wait');$('toast').hidden=true;paintWood();w.classList.remove('go');w.classList.add('back');w.hidden=false;landing()}
/* a link can name a place: /?world=forest&scene=2. Start New goes there, once. &plain leaves the music and the surprises out, for photographs */
let GO=null,plain=false;try{const q=new URLSearchParams(location.search),k=q.get('world'),n=k&&Object.keys(W).find(n=>n.toLowerCase().replace(/ /g,'-')==k);if(n){plain=STILL;GO=[n,clamp(Math.round(+q.get('scene')||0),0,4)];$('mw').textContent='Go to '+sceneName(...GO)}}catch(e){}
$('mw').onclick=()=>{CTX();tiltAsk();tilt.center();setAside(LAST);cutSound();shot='';const[n,i]=GO||[pick(Object.keys(W).filter(k=>k!=st.name)),Math.random()*5|0],q=sceneOf(n,i);if(GO){GO=null;$('mw').textContent='Start New'}SQ.loop=0;SQ.rb=32;SQ.from=null;keep();WS.mix={};WS.mine.clear();WS.sky='';WS.mute=0;crowd(.5);if(M&&!M.run)forget();st.fogMul=60;want={...q,fresh:1,sfx:undefined,look:{...LOOK,...q.look},fx:{...FX,ref:0,...q.sfx},id:[n,i],hard:1,then(){world.cam.s=0;if(plain)plain=false;else playWorld()}};enter();bar()};
$('mc').onclick=()=>{if(SQ.old){/* made before shuffle was on by itself: keep a copy, since it will travel on */SQ.old=0;setAside(LAST);keep()}tiltAsk();tilt.center();if(HOME==2){enter();if(A.ctx&&A.src=='world'&&!PZ)A.ctx.resume().catch(()=>{})}else{if(LAST.ws?.on)CTX();if(isFinite(LAST.s))world.cam.s=+LAST.s;openWS(LAST);shot=LAST.th||'';enter()}};
$('ml').onclick=()=>landing(1);/* a tap outside closes the list, like every menu, and so does Escape */$('wait').addEventListener('click',e=>{if(HOME&&!$('ls').hidden&&e.target.isConnected&&!e.target.closest('#ls,#ml,#ws,#ab'))landing()});addEventListener('keydown',e=>{if(HOME&&e.key=='Escape'&&!$('ls').hidden)landing()});
$('ll').onclick=e=>{const b=e.target.closest('button');if(!b)return;const l=lands();if(b.dataset.x){l.splice(+b.dataset.x,1);putLands(l);landing(1);return}const o=l[+b.dataset.l];if(o){tiltAsk();tilt.center();setAside(LAST);st.fogMul=60;openLand(o);enter()}};
/* phones sometimes take the graphics away in the background. Start again by itself; the last land is waiting under Continue */
function lost(){const go=()=>{let t=0;try{t=+sessionStorage.getItem(KEY+'-r')||0;sessionStorage.setItem(KEY+'-r',Date.now())}catch(e){}if(Date.now()-t<3e4){document.body.classList.remove('clean');toast('The graphics stopped. Reload the page; your land is saved.');return}location.reload()};if(document.hidden)document.addEventListener('visibilitychange',()=>{if(!document.hidden)go()},{once:true});else go()}
setInterval(()=>{if(!HOME&&!document.hidden&&!PZ)flush()},15000);
start().catch(e=>{$('wmsg').textContent='This could not start: '+(e?.message||e)+'. It needs a browser with WebGL 2.';console.error(e)});
