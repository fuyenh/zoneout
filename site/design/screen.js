/* A whole screen of the app inside the design guide: the page of the app itself, without its 3D world and its sound. What is here only
   opens and closes things, the way app.js does. guide.js puts the page into a frame, adds this file, and calls show() */
import {ready} from '/icons.js';
import {button,paint,turning,KN} from '/knob.js';
import {SCENES,FIRST} from '/scenes.js';
const $=i=>document.getElementById(i),B=document.body,flat=matchMedia('(orientation:landscape) and (max-height:500px)'),phone=matchMedia('(pointer:coarse)').matches;
ready();
/* ---------- knobs that remember what they were turned to, of the kinds that the app gives them ---------- */
export const knobOf=([id,n,a,b],v=0)=>{const l=Array.isArray(a)?a.length:0,names=Array.isArray(b)?b:null;if(l==1)return{id,n,push:1,get:()=>v,set(x){v=+(x>.5)},tap(){v=+!v}};if(l)return{id,n,dots:l+1,get:()=>v,say:()=>v?names[Math.round(v*l)-1]:'Off',set(x){v=Math.round(x*l)/l},tap(){v=Math.round(v*l+1)%(l+1)/l}};return{id,n,all:id=='sun',get:()=>v,set(x){v=x<.02?0:x},tap(){v=v?0:.6}}};
const SET={weather:KN.weather.map((q,i)=>knobOf(q,{sun:.55,rain:.6,fog:.3}[q[0]]||0)),fx:KN.fx.map(q=>knobOf(q,{iri:.4,mirror:1}[q[0]]||0))};
let scene=['Forest',0],open='';
const px=k=>parseFloat(getComputedStyle(document.documentElement).getPropertyValue('--'+k)),width=()=>Math.min(px('width-panel'),innerWidth-2*px('space-screen')),shut=()=>{open='';for(const i of['panel','menu','modes'])$(i).hidden=true;B.classList.remove('over','upon');for(const e of document.querySelectorAll('[aria-expanded]'))e.setAttribute('aria-expanded',false)},say=m=>{const t=$('toast');t.textContent=m;t.hidden=false;clearTimeout(say.t);say.t=setTimeout(()=>t.hidden=true,2600)};
const OPEN={
 modes(){const m=$('modes'),b=$('mode').getBoundingClientRect();m.hidden=false;m.style.bottom=innerHeight-b.bottom-px('space-sm')+'px';m.style.left=b.left-px('space-sm')+'px';$('mode').setAttribute('aria-expanded',true)},
 menu(){const c=$('bmore').parentElement.getBoundingClientRect(),m=$('menu');m.hidden=false;Object.assign(m.style,{left:c.right-px('width-menu')+'px',top:c.top+'px',maxHeight:innerHeight-c.top-8+'px'});B.classList.add('upon')},
 worlds(){const[w,i]=scene,P=$('panel'),row=(k,v,n,on)=>`<button data-${k}="${v}" class="${on?'on':''}">${n}</button>`;P.hidden=false;$('pb').dataset.t='worlds';$('pb').innerHTML=`<div class="ro e"><button>Reorder</button></div><div class="ws2"><div class="pick"><h3>World</h3>${Object.keys(SCENES).map(n=>row('w',n,n,n==w)).join('')}</div><div class="pick"><h3>Scene</h3>${[0,1,2,3,4].map(j=>row('sc',j,name(w,j),i==j)).join('')}</div></div>`;const n=$('nav').getBoundingClientRect();Object.assign(P.style,{width:flat.matches?'max-content':width()+'px',left:flat.matches?n.left+'px':(innerWidth-width())/2+'px',bottom:'var(--menu)',maxHeight:flat.matches?n.top-20+'px':'calc(100dvh - var(--menu) - 76px)'});$('wb').setAttribute('aria-expanded',true)},
 knobs(t,at){const P=$('panel'),n=$('nav').getBoundingClientRect();P.hidden=false;$('pb').dataset.t=t;$('pb').innerHTML=`<div class="ks">${SET[t].map(button).join('')}</div>`;for(const b of $('pb').querySelectorAll('.k'))paint(b,SET[t].find(q=>q.id==b.dataset.n));const w=flat.matches?n.width:width();Object.assign(P.style,{width:w+'px',left:(innerWidth-w)/2+'px',bottom:'var(--inset-bottom)',maxHeight:'min(72vh,576px)'});B.classList.add('over');$(at).setAttribute('aria-expanded',true);B.style.setProperty('--lid',innerHeight-P.getBoundingClientRect().top+8+'px')}};
const go=(k,...a)=>{const was=open;shut();if(was==k+a)return;open=k+a;OPEN[k](...a)};
const scenes=()=>{$('wn').textContent=name(...scene);$('ww').textContent=scene[0]},name=(w,i)=>i?SCENES[w][i-1].n:FIRST[w];
$('mode').onclick=()=>go('modes');$('bmore').onclick=()=>go('menu');$('wb').onclick=()=>go('worlds');$('bwx').onclick=()=>go('knobs','weather','bwx');$('bfx').onclick=()=>go('knobs','fx','bfx');
/* the rest is only to be seen */for(const b of[$('mus'),$('bart'),...$('menu').querySelectorAll('button')])b.onclick=()=>{shut();say('Opens in the app only')};
$('modes').onclick=e=>{const b=e.target.closest('button');if(!b)return;if(b.id!='again')for(const x of $('modes').querySelectorAll('button')){const on=x==b;x.classList.toggle('on',on);if(x.id!='again')x.setAttribute('aria-pressed',on)}if(b.id!='again'){$('mode').querySelector('span').textContent=b.textContent;$('mode').querySelector('use').setAttribute('href',b.querySelector('use').getAttribute('href'))}shut()};
$('pb').onclick=e=>{const b=e.target.closest('button');if(b?.dataset.w){scene=[b.dataset.w,0];open='';OPEN.worlds();scenes()}else if(b?.dataset.sc){scene[1]=+b.dataset.sc;scenes();shut()}};
$('prev').onclick=$('next').onclick=e=>{const d=e.currentTarget.id=='next'?1:4;scene[1]=(scene[1]+d)%5;scenes()};$('prev').disabled=false;
const draw=(b,k)=>b.querySelector('use').setAttribute('href','#i-'+k);let run=true,mute=false;
$('go').onclick=()=>{run=!run;draw($('go'),run?'pause':'play')};$('mute').onclick=()=>{mute=!mute;draw($('mute'),mute?'sound-off':'sound-on')};let tilt=true;$('btilt').onclick=()=>{tilt=!tilt;draw($('btilt'),tilt?'tilt-on':'tilt-off')};
$('hide').onclick=()=>{shut();B.classList.add('clean')};
turning($('pb'),{find:b=>SET[$('pb').dataset.t]?.find(q=>q.id==b.dataset.n),big:()=>phone,row:flat,told:(q,f)=>{f();say(q.n+': '+(q.say?.()??(q.get()?Math.round(q.get()*100)+'%':'Off')))},unsay(){$('toast').hidden=true}});
addEventListener('pointerdown',e=>{if(B.classList.contains('clean')){B.classList.remove('clean');return}if(open&&!e.target.closest('#panel,#menu,#modes,[aria-haspopup]'))shut()});
for(const r of document.querySelectorAll('input[type=range]')){const f=()=>r.style.setProperty('--p',r.value*100+'%');r.addEventListener('input',f);f()}
$('btilt').hidden=innerWidth>1000;draw($('btilt'),'tilt-on');draw($('go'),'pause');draw($('mute'),'sound-on');$('menu').querySelector('[data-go=el]')?.remove();$('mmix').classList.add('on');scenes();
/* ---------- what guide.js asks for ---------- */
const NEWS=()=>{$('news').hidden=false;$('news').querySelector('b').textContent='Fern joined';$('news').querySelector('small').textContent='Kalimba'};$('news').querySelector('svg').innerHTML=document.getElementById('i-sounds').innerHTML;
window.show=(k='',pic)=>{B.style.background=pic?`#14281f url(${pic}) center/cover`:'#14281f';shut();B.classList.toggle('clean',k=='clean');$('news').hidden=true;$('toast').hidden=true;$('btilt').hidden=innerWidth>1000;if(k=='news')NEWS();else if(k=='toast'){say('Everything has a new sound');clearTimeout(say.t)}else if(k=='weather')$('bwx').click();else if(k=='fx')$('bfx').click();else if(k&&OPEN[k])go(k)};
addEventListener('resize',()=>{if(open)shut()});
parent.postMessage('screen','*');
