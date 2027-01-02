// Lands that visitors saved must still open. tests/lands has one from eight versions of ZoneOut, each saved by that version itself.
// When what is saved changes, add one of the version before; never change or remove one that is there.
import {readFileSync,readdirSync} from 'node:fs';import {F} from '../site/growers.js';import {SCENES} from '../site/scenes.js';
import {KEY,BASE,CAM,LOOK,FX,slim,readLand,lands,putLands} from '../site/save.js';
const bad=[],must=(v,n,more='')=>{if(!v)bad.push(n+' '+more);else if(!said.has(n)){said.add(n);console.log('ok    '+n)}},said=new Set,worlds=Object.keys(SCENES),dir=new URL('./lands/',import.meta.url),near=(a,b)=>typeof a=='number'?Math.abs(a-b)<1e-9:a===b,again=o=>JSON.parse(JSON.stringify(o)),all=readdirSync(dir).sort(),same=(a,b)=>JSON.stringify(a)==JSON.stringify(b);
must(KEY=='growing-world-1','the key in the browser has its old name',KEY);must(all.length>7,'there are lands of old versions to try',all.length);
for(const f of all){const o=JSON.parse(readFileSync(new URL(f,dir),'utf8')),q=readLand(o,worlds);
 must(q.name==o.name&&q.scene==o.scene,'it opens in its own world and scene',`${f}: ${o.name} ${o.scene} became ${q.name} ${q.scene}`);
 must(q.els.length==o.els.length,'nothing in it is missing',`${f}: ${o.els.map(e=>e.kind).filter(k=>!F[k])} is not known any more`);
 q.els.forEach((e,i)=>{const was=o.els[i];must(e.kind==was.kind&&e.seed==was.seed&&e.c1==was.c1&&e.c2==was.c2,'every object is the same one, in its colors',`${f}: ${was.kind}`);
  must(Object.keys(was.p).every(k=>!(k in e.p)||near(was.p[k],e.p[k])),'it has its size and place',`${f}: ${was.kind} ${JSON.stringify([was.p,e.p])}`);must(Object.keys(was.shape).every(k=>!(k in e.shape)||near(was.shape[k],e.shape[k])),'it has its shape',`${f}: ${was.kind}`);
  must(!was.snd||e.snd&&e.snd.k==was.snd.k&&e.snd.w==was.snd.w&&e.snd.seed==was.snd.seed,'it has its voice',`${f}: ${was.kind}`)});
 for(const[n,d]of Object.entries({world:BASE,cam:CAM,look:LOOK,fx:FX})){must(Object.keys(d).every(k=>typeof q[n][k]==typeof d[k]&&(typeof d[k]=='string'||isFinite(q[n][k]))),'every setting has a value, also new ones',f+' '+n);must(Object.keys(d).every(k=>!(k in o[n])||near(o[n][k],q[n][k])),'every setting is as it was left',`${f} ${n} ${Object.keys(d).filter(k=>k in o[n]&&!near(o[n][k],q[n][k]))}`)}
 const two=readLand(again({...q,els:q.els.map(slim)}),worlds);must(same(two.world,q.world)&&same(two.fx,q.fx)&&same(two.els.map(slim),q.els.map(slim)),'saved and opened once more, it is the same',f)}
/* what once meant something else */
{const o=JSON.parse(readFileSync(new URL(all[0],dir),'utf8')),w=x=>readLand({...o,world:{...o.world,...x}},worlds).world,fx=x=>readLand({...o,fx:{...o.fx,...x}},worlds).fx;
must(w({air:3,airAmt:.7,rain:0}).rain==.7&&w({air:3}).air==0,'rain that was once in the air is rain');must(w({air:2,snow:.9,airAmt:.6,snowfall:0}).snowfall==.6,'snow that was once in the air is snowfall');
must(fx({pix:2}).pix==1&&fx({pix:3}).pix==5&&fx({pix:4}).pix==5&&fx({pix:0}).pix==0,'art styles that are gone open as the nearest one');
/* broken or made up */
must(readLand({...o,name:'Atlantis',scene:99},worlds).name=='','a world that is gone still opens, without a name');must(readLand({...o,name:'constructor'},worlds).name=='','a made up name is no world');
const odd=readLand({name:'Forest',scene:99,world:{time:'x',tint:'red',fog:null},els:[null,{kind:'nothing'},{kind:'__proto__'},{kind:'model'},{kind:'recipe'},{kind:'tree',seed:'a',p:{height:'big'},shape:{levels:1e9},snd:{k:'none',w:'sine'}}]},worlds);
must(odd.scene==4&&odd.els.length==1&&isFinite(odd.els[0].p.height)&&odd.els[0].shape.levels<100&&!odd.els[0].snd&&odd.world.tint==BASE.tint&&odd.world.fog==BASE.fog,'what makes no sense gets its default',JSON.stringify(odd.els));
let threw=0;for(const x of[null,{},{els:'no'}])try{readLand(x,worlds)}catch(e){threw++}must(threw==3,'what is no land is refused')}
/* the list under Load */
{const box={};let room=1e9;globalThis.localStorage={getItem:k=>box[k]??null,setItem:(k,v)=>{if(v.length>room)throw Error('full');box[k]=v}};const l=n=>({name:'L'+n,auto:n%2,els:[{}]});
must(lands().length==0,'the list begins empty');box[KEY+'-saves']='{broken';must(lands().length==0,'a broken list does not stop anything');must(putLands([l(1),l(2),l(3)])&&lands().map(x=>x.name).join()=='L1,L2,L3','lands are kept in their order');
room=JSON.stringify([l(1),l(2)]).length;must(putLands([l(1),l(2),l(3)])&&lands().map(x=>x.name).join()=='L1,L2','without room, the oldest one saved by itself goes');room=5;must(!putLands([l(2)])&&lands().length==2,'what the visitor saved is never thrown away')}
if(bad.length){console.error('FAILED\n- '+bad.join('\n- '));process.exit(1)}console.log(`Saved lands still open: ${all.length} old versions`);
