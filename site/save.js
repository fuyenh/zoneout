// What a saved land is made of, and how it is opened again. No screen and no 3D in here, so tests/saves.mjs can try it with lands from old versions.
// Saved lands live in each visitor's browser. Never rename a key. A new field needs a default here, so that old lands still open.
import {F,rollElement,clamp} from './growers.js';
import {SOUNDS,WAVES} from './sound.js';
/* every key in the browser starts with this */
export const KEY='growing-world-1';
/* ---------- what every land has, and the value of each thing when nothing is said about it ---------- */
export const BASE={time:.5,tint:'#ffffff',clouds:.45,fog:.35,light:1,wind:1,hills:1,waterOn:0,water:.55,waterC:'#1f4a52',g1:'#6c7a3e',g2:'#8d8573',g3:'#8f7a58',grid:0,gridC:'#ff3d7f',air:0,airAmt:.5,airC:'#ffffff',snow:0,lava:0,void:0,stars:0,nebula:0,nebC:'#2f7fd6',land:0,sunDir:0,windDir:70,gust:.35,rain:0,snowfall:0,thunder:0,fire:0,haze:0,hazeC:'#e6cfae',mist:0,indoor:0,puff:0,vol:0,sea:0};
export const CAM={speed:7,alt:3.6,side:0,yaw:0,pitch:0,fov:62,sway:1,bounce:.3,focus:16},LOOK={bloom:.9,exposure:1,contrast:1.05,saturation:1.08,hue:0,ao:.8,dof:.14,rays:.9,vignette:.4,grain:.25,fringe:.2,kaleido:0,mirror:0,fade:1};
export const FX={grid:0,cell:3,line:1.4,lineC:'#5cf2cf',place:0,noise:0,ntype:0,nscale:2,nspeed:.6,nglow:0,nglowC:'#ffb35c',iri:0,iriS:1,wave:0,wlen:26,ripple:0,glitch:0,slice:0,static:0,beat:0,toon:0,ink:.6,paint:.6,clay:0,woven:0,wash:0,riso:0,pix:0,pixN:144,pixD:.7,pixG:.4,ref:.5,refBlur:.35,refRip:.35};
/* the controls of one voice: key, name, what it does to the model, range, resting value */
export const VOX=[['pi','Pitch','low is big',-1,1,0],['len','Length','long is tall',-1,1,0],['br','Brightness','bright shines',-1,1,0],['wob','Wobble','it writhes',0,1,0],['grit','Grit','',0,1,0],['busy','How often','more of them',-1,1,0],['ec','Echo','it pulses again',0,1,0],['vol','Volume','it swells',0,2,1]];
/* ---------- one object, as it is saved ---------- */
export const slim=e=>({kind:e.kind,seed:e.seed,shape:e.shape,p:e.p,c1:e.c1,c2:e.c2,win:e.win,recipe:e.recipe,name:e.name,rg:e.rg,snd:e.snd,auto:e.auto?1:0,odd:e.odd?1:0,deco:e.deco?1:0,z:e.asleep?1:0});
/* ---------- and back: only what is known, in its range. Anything else gets its default ---------- */
export const HEX=/^#[0-9a-f]{6}$/i,safe=(o,d)=>{const r={...d};for(const k in d){const v=o?.[k];if(typeof d[k]=='string'){if(HEX.test(v))r[k]=v}else if(isFinite(v)&&v!==null)r[k]=+v}return r};
export function safeEl(o){if(!o||!Object.hasOwn(F,o.kind)||o.kind=='model'||(o.kind=='recipe'&&!Array.isArray(o.recipe?.parts)))return null;const e=rollElement(o.kind,o.seed>>>0);e.p=safe(o.p,e.p);for(const q of F[o.kind].shape)if(isFinite(o.shape?.[q.k]))e.shape[q.k]=clamp(+o.shape[q.k],q.a,q.b);for(const k of['c1','c2'])if(HEX.test(o[k]))e[k]=o[k];if(isFinite(o.win))e.win=+o.win;if(o.recipe)e.recipe=o.recipe;if(o.name)e.name=String(o.name).slice(0,28);if(o.rg)e.rg=o.rg|0;if(o.auto)e.auto=1;if(o.odd)e.odd=1;if(o.deco)e.deco=1;if(o.z)e.zz=1;if(o.snd&&Object.hasOwn(SOUNDS,o.snd.k)&&Object.hasOwn(WAVES,o.snd.w)){e.snd={k:o.snd.k,w:o.snd.w,seed:o.snd.seed|0};if(o.snd.u)e.snd.u=1;if(o.snd.wu)e.snd.wu=1;for(const[k,,,a,b]of VOX)if(isFinite(o.snd[k]))e.snd[k]=clamp(+o.snd[k],a,b)}return e}
/* snow and rain were once what floats in the air */
export const wet=w=>{if(w.air==3){w.rain=w.airAmt??.5;w.air=0}else if(w.air==2&&w.snow>.3){w.snowfall=w.airAmt??.5;w.air=0}return w};
export const safeW=o=>wet(safe(o,BASE));
/* three screens are gone: lands saved with one of them open with the nearest that is left */
export const PIX={1:{pix:1,pixN:144,pixD:.7,pixG:.4},5:{pix:5,pixN:120,pixD:.3,pixG:0}};
export const fxOf=o=>{const x=safe(o,FX);if([2,3,4].includes(x.pix))Object.assign(x,PIX[x.pix==2?1:5]);return x};
/* a whole land. known are the names of all worlds; a name that is gone becomes '', and the land still opens */
export function readLand(o,known){if(!Array.isArray(o?.els))throw Error('no land');const name=known.includes(o.name)||o.name=='Random'?o.name:'';return{name,scene:known.includes(name)?clamp(Math.round(+o.scene||0),0,4):0,world:safeW(o.world),cam:safe(o.cam,CAM),look:safe(o.look,LOOK),fx:fxOf(o.fx),els:o.els.map(safeEl).filter(Boolean)}}
/* ---------- the list under Load. When the browser has no room, the oldest land that was saved by itself goes ---------- */
const SV=KEY+'-saves';
export const lands=()=>{try{const l=JSON.parse(localStorage.getItem(SV));return Array.isArray(l)?l.filter(x=>x&&Array.isArray(x.els)):[]}catch(e){return[]}};
export const putLands=l=>{for(;;)try{localStorage.setItem(SV,JSON.stringify(l));return true}catch(e){const i=l.findLastIndex(x=>x.auto);if(i<0||l.length<2)return false;l.splice(i,1)}};
