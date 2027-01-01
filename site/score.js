/* The composer. It deals one visit its music out of identity.js, and works out the tune. No sound is made here; sound.js plays it.
   A score is plain numbers and strings, so a saved land keeps it whole and sounds the same later. Everything that follows
   from it (which phrase comes when) is worked out from its seed, never from chance at the moment it plays. */
import {rng,clamp,lerp} from './mesh.js';
import {SCALES,FEELS,identOf,WAVESOF} from './identity.js';
const mod=(a,n)=>((a%n)+n)%n,one=(a,r)=>a[r()*a.length|0],DRUMS=['beat','clap','hat','shake','drum','bass'],TONE=['br','len','ec','wob','grit','busy','vol','pi'];
export const LEADS=['pluck','bell','voice','arp','horn','zap'];

/* a tune of 3 to 7 notes: mostly steps, one or two leaps, from and to a note of the chord. [when, which note, how long] */
export function motif(r,row,bar,ch,n){const[a,b,lens,]=row.tune,count=a+(r()*(b-a+1)|0),max=bar*2,home=ch.filter(c=>c<=n+1);
 for(let go=0;go<60;go++){const out=[];let t=r()<.3?lens[0]:0,d=one(home,r),leaps=0;for(let i=0;i<count;i++){const len=one(lens,r);out.push([t,d,len]);t+=len;let k=r();k=k<.1?0:k<.68?1:k<.88?2:3+(r()*2|0);if(k>2&&leaps++)k=1;let up=r()<.5;if(d<=0)up=true;if(d>=n+1)up=false;d+=up?k:-k;d=clamp(d,-1,n+2)}
  const last=out.at(-1);last[1]=home.reduce((x,c)=>Math.abs(c-last[1])<Math.abs(x-last[1])?c:x,home[0]);last[2]=Math.max(last[2],lens.at(-1));
  if(last[0]>max-2)continue;last[2]=Math.min(last[2],max-last[0]);if(new Set(out.map(q=>q[1])).size>=Math.min(3,count-1))return out}
 return[[0,0,lens[0]],[lens[0],ch[1]%n,lens[0]],[lens[0]*2,0,lens.at(-1)]]}

const pcs=s=>new Set(s.s.map(x=>mod(s.root+x,12))),tonic=s=>s.ch.map(c=>mod(s.root+s.s[c%s.s.length],12));
/* deal a scene its music. From a place that is already playing, the new home note is one that leaves many notes in common */
export function compose(world,scene,seed,from){const row=identOf(world,scene);if(!row)return null;const r=rng(seed^0x5bd1),F=FEELS[row.feel],sc=SCALES[one(row.keys,r)];
 const S={v:1,w:world,i:scene,seed:seed|0,at:0,s:[...sc.s],ch:[...sc.ch],root:0,bar:F.bar,pulse:F.pulse,sw:F.swing||0,pair:F.pair||1,cb:row.cb,bpm:Math.round(lerp(...row.bpm,r())),hand:0,lv:row.lv,reg:row.tune[3],loops:row.loops.map(x=>x),cast:[...row.cast],k:JSON.parse(JSON.stringify(row.k))};
 const a=r()*sc.pr.length|0,b=(a+1+(r()*(sc.pr.length-1)|0))%sc.pr.length;S.pr=[[...sc.pr[a]],[...sc.pr[b]]];
 S.pat=Object.fromEntries(DRUMS.map(k=>[k,one(F[k],r)]));
 const roots=[];for(let n=row.root[0];n<=row.root[1];n++)roots.push(n);
 if(from){const was=pcs(from),rate=n=>{S.root=n;const now=pcs(S);let c=0;for(const p of now)if(was.has(p))c++;return c/now.size+(shared(from,S)==null?-1:0)+(mod(n-from.root,12)?0:-.12)+r()*.15};S.root=roots.map(n=>[rate(n),n]).sort((x,y)=>y[0]-x[0])[0][1]}else S.root=one(roots,r);
 S.mo=motif(r,row,S.bar,S.ch,S.s.length);S.old=from?.mo?from.mo.map(q=>[...q]):null;return S}
/* A seed for a visit that does not sound like the last ones here: another home note, and another tempo or scale or chords. seen: what gist() said of them */
export const gist=S=>[S.root,Math.round(S.bpm),S.s.join(),S.pr[0].join()+S.mo.map(x=>x[1]).join('')];
export function freshSeed(world,scene,seen,R){let best=0,top=-1;for(let go=0;go<24;go++){const seed=R()*1e9|0,S=compose(world,scene,seed);if(!S)return seed;const g=gist(S);let k=99;for(const o of Array.isArray(seen)?seen:[])if(Array.isArray(o))k=Math.min(k,(mod(g[0]-o[0],12)?4:0)+(g[3]!=o[3]?4:0)+(Math.abs(g[1]-o[1])>g[1]*.05?1:0)+(g[2]!=o[2]?1:0));if(k>top){top=k;best=seed}if(k>=9)break}return best}
/* the note two keys have in common, to lean on while one turns into the other: 0 to 11, or null */
export function shared(a,b){const was=pcs(a),now=tonic(b),old=tonic(a);return now.find(p=>old.includes(p))??now.find(p=>was.has(p))??null}

/* ---- what becomes of the tune ----
   Eight phrases of four bars make a round. A: as it is. V: a new ending. U: moved up or down. H: only its head, twice. S: half as fast.
   P: two voices share it. O: the tune of the place you came from. A dot is silence */
const ROUNDS=['A.AV.P..','AV..A.U.','A.P.H.A.','AU.V..A.','A..S..AP','AH.A..V.'],LATER=['.A.O..V.','S..A.P..','..O.A.H.','U.A...S.'];
export const PH=4;
export function phrase(S,p){const c=Math.floor(p/8),r=rng(S.seed+c*7919+11),round=one(c&&r()<.5?LATER:ROUNDS,r),q=rng(S.seed*3+p*104729+5);let k=round[p%8];if(k=='O'&&!S.old)k='A';if(k=='.'||p<0)return{k:'.',notes:[]};
 const len=S.bar*PH,n=S.s.length,src=k=='O'?S.old:S.mo;let m=src.map(x=>[...x]);const end=()=>m.at(-1)[0]+m.at(-1)[2];
 if(k=='V'){const x=m.at(-1),home=S.ch;x[1]=one([x[1]+n-3,home[1]%n,home[0]+n,home.at(-1)%n],q);if(m.length>3)m[1+(q()*(m.length-2)|0)][1]+=q()<.5?1:-1}
 else if(k=='U'){const d=one([1,2,-1,-2],q);for(const x of m)x[1]+=d}
 else if(k=='H'){const h=m.slice(0,Math.min(3,m.length-1)),t=Math.ceil((h.at(-1)[0]+h.at(-1)[2])/S.pulse)*S.pulse;m=[...h,...h.map(x=>[x[0]+Math.max(t,S.bar),x[1]+1,x[2]])]}
 else if(k=='S'&&end()*2<=len)m=m.map(x=>[x[0]*2,x[1],x[2]*2]);
 /* a place begins with its beat alone; the tune comes in the third bar */
 const wait=!p?S.bar*2:end()+S.bar<=len&&q()<.45?S.bar:0,half=Math.ceil(m.length/2),again='AP'.includes(k)&&wait+end()+S.bar*2<=len&&q()<.4?S.bar*2:0;
 let notes=m.map((x,i)=>[x[0]+wait,x[1],x[2],k=='P'&&i>=half?1:0]);if(again)notes=[...notes,...notes.map(x=>[x[0]+again,x[1],x[2],1])];
 return{k,notes:notes.filter(x=>x[0]<len)}}
/* long notes lean on the chord that sounds with them; short ones pass */
export const lean=(S,d,len,c)=>{if(len<4)return d;const n=S.s.length,in2=S.ch.map(x=>mod(x+c,n));for(const k of[0,-1,1])if(in2.includes(mod(d+k,n)))return d+k;return d};
export const chordAt=(S,bar)=>{const i=Math.floor(bar/S.cb);return S.pr[Math.floor(i/8)%2][mod(i,4)]};
export const loopOf=(S,v)=>S.loops[mod(v.seed,S.loops.length)];

/* deal the voices of a scene: its own players, the first of them first, each to the object that suits it best */
const SUITS={big:['bass','pad','beat','horn','drum'],mid:['pluck','drum','clap','bell','arp','voice'],many:['hat','shake','arp','pluck','bell'],live:['voice','bell','pluck','arp','zap']};
export function cast(list,names,R){const out=list.map(q=>q.snd||null),left=[...names];for(const v of out){const i=v?left.indexOf(v.k):-1;if(i>=0)left.splice(i,1)}
 let free=out.map((v,i)=>v?-1:i).filter(i=>i>=0);const more=names.filter(k=>LEADS.includes(k));
 while(free.length){const k=left.length?left.shift():one(more,R),fit=free.filter(i=>SUITS[list[i].size]?.includes(k)),i=one(fit.length?fit:free,R),w=WAVESOF[k]||['sine','triangle','sawtooth','square'];out[i]={k,w:one(w,R),seed:R()*1e6|0};free=free.filter(x=>x!=i)}
 return out}

/* a score out of a saved land, or null if anything about it is odd */
export function clean(o){try{if(!o||o.v!=1)return null;const num=(x,a,b)=>{if(typeof x!='number'||!isFinite(x))throw 0;return clamp(x,a,b)},int=(x,a,b)=>Math.round(num(x,a,b)),list=(x,a,b,f)=>{if(!Array.isArray(x)||x.length<a||x.length>b)throw 0;return x.map(f)},tune=x=>list(x,1,9,q=>list(q,3,3,(y,i)=>int(y,i?-9:0,i==1?24:96)));
 if(o.plain)return{v:1,plain:1,seed:int(o.seed,-2147483648,2147483647),at:int(o.at,0,1e9),root:int(o.root,24,60),s:list(o.s,3,12,x=>int(x,0,11)),ch:list(o.ch,2,6,x=>int(x,0,24)),pr:list(o.pr,4,4,x=>int(x,-12,12)),bpm:num(o.bpm,40,240),hand:o.hand?1:0};
 const S={v:1,w:String(o.w).slice(0,30),i:int(o.i,0,20),seed:int(o.seed,-2147483648,2147483647),at:int(o.at,-1e9,1e9),root:int(o.root,24,60),s:list(o.s,3,12,x=>int(x,0,11)),ch:list(o.ch,2,6,x=>int(x,0,24)),pr:list(o.pr,2,2,p=>list(p,4,4,x=>int(x,-12,12))),bar:int(o.bar,6,32),pulse:int(o.pulse,1,32),sw:num(o.sw,0,.5),pair:int(o.pair,1,2),cb:int(o.cb,1,8),bpm:num(o.bpm,40,240),hand:o.hand?1:0,lv:num(o.lv,.05,4),reg:int(o.reg,0,36),loops:list(o.loops,1,8,x=>int(x,4,96)),cast:list(o.cast,1,16,x=>String(x).slice(0,9)),mo:tune(o.mo),old:o.old?tune(o.old):null,pat:{},k:{}};
 for(const k of DRUMS){if(!/^[-xo?58.]{4,64}$/.test(o.pat[k]))throw 0;S.pat[k]=o.pat[k]}
 for(const k in o.k||{})if(/^[a-z]{3,6}$/.test(k)){S.k[k]={};for(const t of TONE)if(t in o.k[k])S.k[k][t]=num(o.k[k][t],-1,t=='vol'?3:1)}
 return S}catch(e){return null}}
