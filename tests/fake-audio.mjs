// An audio context that makes no sound: it only writes down what it is asked to play, and its clock is moved by hand.
export function fakeAudio(){let id=0;const log=[],own={now:0};
 const param=n=>{let v=0;return new Proxy({},{get:(_,k)=>k=='value'?v:k=='__id'?n:(...a)=>{log.push([n+'.'+k,...a])},set:(_,k,x)=>{v=x;log.push([n+'.'+k,x]);return true}})};
 const node=type=>{const me=type+(id++),params={};return new Proxy(function(){},{get:(_,k)=>typeof k=='symbol'?undefined:k=='__id'?me:k=='connect'?d=>{log.push([me+'.to',d?.__id]);return d}:k=='disconnect'?()=>{}:k=='start'||k=='stop'||k=='setPeriodicWave'?(...a)=>{log.push([me+'.'+k,...a])}:params[k]||=param(me+'.'+k),set:(_,k,v)=>{log.push([me+'.'+k,v]);return true}})};
 const ctx=new Proxy(own,{get:(_,k)=>k=='currentTime'?own.now:k=='sampleRate'?8000:k=='outputLatency'?0:k=='createBuffer'?(c,n)=>({getChannelData:()=>new Float32Array(n)}):k=='createPeriodicWave'?()=>({}):String(k).startsWith('create')?()=>node(String(k).slice(6)):undefined});
 return{ctx,log,own}}
/* the sounds in a log: [what, from, to, pitch] */
export function notes(log){const at={},hz={},out=[];for(const[k,a,b]of log){const m=/^((?:Oscillator|BufferSource)\d+)\.(\w+)(?:\.(\w+))?$/.exec(k);if(!m)continue;if(m[2]=='frequency'&&m[3]=='setValueAtTime')hz[m[1]]??=a;if(m[2]=='start')at[m[1]]=a;if(m[2]=='stop'&&at[m[1]]!=null&&a!=null)out.push([m[1],at[m[1]],a,hz[m[1]]||0])}return out}
