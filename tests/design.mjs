// The interface uses only the values, icons and parts of the design system (DESIGN.md). npm run check runs this.
import {readFileSync} from 'node:fs';
const read=f=>readFileSync(new URL('../'+f,import.meta.url),'utf8');
/* ---------- the only places that may have values of their own, and why ---------- */
const FREE=[
 [/^#wait(\.go|\.back)?( (canvas|\.ray|\.gr|\.ty::before|h1)|$|\.go canvas)/,'the painting of the start screen, and its slow fade into the world'],
 [/^(#wait )?:is\(\.fx|^\.f[xg]\b|^\.sh\b|^#wait>\.fx/,'rain, snow and leaves on the start screen'],
 [/^#news path/,'the bars of the news move in parts of a beat'],
 [/^\.sr$|^:is\(#mode,#nav nav\) span$/,'names for a screen reader, which nobody sees'],
];
const LAYOUT=/^(color|background(-color|-image)?|border(-\w+)*|outline(-offset|-color|-width)?|(box|text)-shadow|fill|stroke(-width)?|font(-size|-weight)?|line-height|letter-spacing|(row-|column-)?gap|padding(-\w+)*|margin(-\w+)*|transition(-duration)?|animation(-duration|-delay)?|opacity|filter|z-index|(min-|max-)?(width|height)|top|left|right|bottom|inset)$/;
const USE={color:'a color: --color-…',background:'a color: --color-…',font:'a size or weight: --font-size-…, --font-weight-…',line:'--line-height-…',letter:'--letter-spacing-…',gap:'a gap: --space-…',padding:'a gap: --space-…',margin:'a gap: --space-…',border:'--border-width-…, --color-border or --radius-…',outline:'--border-width-…',box:'--shadow-…',text:'--shadow-…',transition:'a speed: --motion-…',animation:'a speed: --motion-…',opacity:'--opacity-…',z:'--layer-… (1 to 3 may be typed, for the order inside one part)',stroke:'--stroke-… or --color-…',filter:'--shadow-glow or --blur-glass',width:'--width-… or --size-…',height:'--size-…'};
/* what is typed by hand in one value. Nothing, all of it (100%), a share of it, and how many times a value is taken are no values of their own */
export function typed(p,v){
 if(!LAYOUT.test(p)||/^(none|inherit|auto)/.test(v))return null;let t=v.replace('!important','').replace(/url\([^)]*\)/g,'').replace(/var\(--[\w-]+,[^()]*\)/g,'§').replace(/var\(--[\w-]+\)/g,'§');
 const c=t.match(/#[0-9a-f]{3,8}\b|\b(rgba?|hsla?|oklch)\(|(?<![\w-])(white|black|red|green|blue|gray|grey|orange|yellow)(?![\w-])/i);if(c)return c[0];
 t=t.replace(/(-?[\d.]+(em)?\*(?=§|[a-z]*\())|((?<=[§)])[*/][\d.]+)/g,'').replace(/-?[\d.]+(%|vw|vh|dvh|ch|fr|deg)/g,'');
 if(p=='z-index'||p=='opacity'||p=='line-height')return p=='z-index'&&+t<=3||+t==1||+t==0||!/\d/.test(t)?null:t.trim();
 const n=[...t.matchAll(/(?<![\w§-])-?\d*\.?\d+(px|r?em|ms|s)?(?![\w.])/g)].map(m=>m[0]).filter(x=>parseFloat(x)!=0&&!(p=='font'||p=='animation')|(/[a-z]/.test(x)&&parseFloat(x)!=0));return n[0]??null}
const rulesOf=(css,each)=>{css=css.replace(/\/\*[\s\S]*?\*\//g,s=>s.replace(/[^\n]/g,' '));for(const r of css.matchAll(/([^{};]+)\{([^{}]*)\}/g))each(r[1].trim(),r[2],r.index+r[1].search(/\S/))};
/* ---------- every check; files can be handed in, to try it out ---------- */
export function design({html=read('site/index.html'),app=read('site/app.js'),knob=read('site/knob.js'),pages=read('tools/pages.mjs'),guide=read('site/design/guide.js'),frame=read('site/design/index.html'),icons}={}){
 const bad=[],root=html.match(/:root\{color-scheme[^}]*\}/)[0].replace(/\/\*[\s\S]*?\*\//g,''),VAL=new Map([...root.matchAll(/--([\w-]+):([^;}]+)/g)].map(m=>[m[1],m[2].trim()])),line=(s,i)=>s.slice(0,i).split('\n').length;
 const look=(f,src,css,base)=>rulesOf(css,(q,body,at)=>{if(/^:root\b/.test(q)||/^(from|to|[\d.]+%)/.test(q)||FREE.some(([r])=>q.split(/,(?![^(]*\))/).every(x=>r.test(x.trim()))))return;for(const d of body.split(/;(?![^(]*\))/)){const i=d.indexOf(':');if(i<0)continue;const p=d.slice(0,i).trim(),v=d.slice(i+1).trim(),x=typed(p,v);if(x!=null)bad.push(`${f}:${line(src,base+at)}: ${q.slice(0,60)} has ${p}: ${x} typed by hand. Use ${USE[p]||USE[p.replace(/^(min|max)-/,'')]||USE[p.split('-')[0]]||'--space-…'}`)}});
 const styles=(f,src)=>{for(const m of src.matchAll(/<style(?: [^>]*)?>([\s\S]*?)<\/style>/g))look(f,src,m[1],m.index+m[0].indexOf('>')+1)};
 styles('site/index.html',html);styles('site/design/index.html',frame);{const i=pages.indexOf('const css=VALUES+`')+18;look('tools/pages.mjs',pages,pages.slice(i,pages.indexOf('`;',i)),i)}
 for(const[f,src]of[['site/app.js',app],['site/knob.js',knob]])for(const m of src.matchAll(/style="([^"]*)"|cssText=`([^`]*)`/g))for(const d of(m[1]??m[2]).split(';')){const[p,v='']=d.split(/:(.*)/),x=typed(p.trim(),v.replace(/\$\{[^}]*\}/g,'§'));if(x!=null)bad.push(`${f}:${line(src,m.index)}: a style has ${p.trim()}: ${x} typed by hand. Use a value from :root in index.html`)}
 /* text is never under 14 px, and nothing to tap under 36 */
 for(const[k,v]of VAL){const n=parseFloat(v.match(/[\d.]+/)?.[0]);if(k.startsWith('font-size')&&n<14)bad.push(`site/index.html: --${k} is ${v}; text is never under 14 px`);if(k.startsWith('size-control')&&n<36)bad.push(`site/index.html: --${k} is ${v}; nothing to tap is under 36 px`)}
 /* every value that is asked for exists, and none is left over */
 const all=html+app+knob+pages+frame+guide,own=new Set([...all.matchAll(/(?:^|[^\w(])--([a-z][\w-]*)\s*:|'--([\w-]+)'/g)].map(m=>m[1]||m[2]));for(const[,k]of(html+app+knob+pages+frame).matchAll(/var\(--([a-z][\w-]*)/g))if(!VAL.has(k)&&!own.has(k))bad.push(`there is no value --${k}`);
 for(const k of VAL.keys())if(!(html+app+pages).includes(`var(--${k})`)&&!app.includes(`px('${k}')`))bad.push(`site/index.html: the value --${k} is not used anywhere. Remove it`);
 /* every style belongs to something */
 const bare=html.replace(/<style>[\s\S]*?<\/style>/g,'')+app+knob+read('site/icons.js'),names=new Set;for(const m of html.matchAll(/<style>([\s\S]*?)<\/style>/g))rulesOf(m[1],q=>{for(const[,n]of q.matchAll(/[.#]([A-Za-z][\w-]*)/g))names.add(n)});for(const n of names)if(!new RegExp(`(?<![\\w-])${n}(?![\\w-])`).test(bare))bad.push(`site/index.html: there is a style for "${n}", which the app does not have. Remove it`);
 /* icons are drawn in icons.js and nowhere else. The start screen has copies (check.mjs compares them), and a line that shows how far it has loaded */
 for(const[f,src]of[['site/index.html',html.replace(/<symbol[\s\S]*?<\/symbol>/g,s=>s.replace(/[^\n]/g,' ')).replace(/<div class="wv">[\s\S]*?<p id="wmsg"/,s=>s.replace(/[^\n]/g,' '))],['site/app.js',app]])for(const m of src.matchAll(/<(path|circle|rect|polyline|polygon|line|ellipse) [^>]*>/g))bad.push(`${f}:${line(src,m.index)}: an icon is drawn by hand. Draw it in site/icons.js and use <svg class="i"><use href="#i-name"/></svg>`);
 /* the guide has words for everything */
 for(const k of VAL.keys())if(!guide.includes(`'${k}':`))bad.push(`site/design/guide.js: the guide says nothing about --${k}. Add it to WORDS or COLOR`);
 const mean=guide.slice(guide.indexOf('const MEAN='),guide.indexOf('\n',guide.indexOf('const MEAN=')));for(const k in icons||{})if(!new RegExp(`[{,]'?${k}'?:`).test(mean))bad.push(`site/design/guide.js: the guide says nothing about the icon "${k}". Add it to MEAN`);
 return bad}
/* ---------- does it notice? Each of these must be found ---------- */
export function tried(icons){const html=read('site/index.html'),app=read('site/app.js'),put=s=>html.replace('/* a slider */',s+'/* a slider */'),miss=[];for(const[n,o,say]of[['a wrong color',{html:put('.row{color:#ff0000}')},'#ff0000'],['a 13 px label',{html:put('.row{font-size:13px}')},'13px'],['a gap by hand',{html:put('.row{gap:7px}')},'7px'],['a speed by hand',{html:put('.row{transition:opacity .2s}')},'.2s'],['a corner by hand',{html:put('.row{border-radius:9px}')},'9px'],['a value under 14 px',{html:html.replace('--font-size-sm:14px','--font-size-sm:13px')},'never under 14'],['a stray icon',{app:app+'`<svg viewBox="0 0 24 24"><path d="M0 0h9"/></svg>`'},'drawn by hand'],['a value that is missing',{html:put('.row{color:var(--color-nothing)}')},'no value --color-nothing'],['a value without words',{html:html.replace('--radius-md:','--radius-new:3px;--radius-md:')},'says nothing about --radius-new'],['a style of nothing',{html:put('.zz-none{color:var(--color-text)}')},'zz-none']])if(!design({...o,icons}).some(b=>b.includes(say)))miss.push(`tests/design.mjs does not notice ${n}`);return miss}
