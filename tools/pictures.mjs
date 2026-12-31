// Photographs the scenes of one world with the real app, into shots/. The Pictures workflow runs it and moves them to site/pictures. node tools/pictures.mjs "New York subway"
import {chromium} from 'playwright';import {mkdirSync} from 'node:fs';import {serve} from '../tests/serve.mjs';
const world=process.argv[2],slug=world.toLowerCase().replace(/ /g,'-'),out=new URL('../shots/',import.meta.url).pathname;mkdirSync(out,{recursive:true});await serve(8099);
const b=await chromium.launch({args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--autoplay-policy=no-user-gesture-required']});let bad=0;
for(const i of(process.argv[3]||'0,1,2,3,4').split(','))try{const p=await(await b.newContext({viewport:{width:960,height:600},hasTouch:true,isMobile:true})).newPage();p.setDefaultTimeout(400000);
 await p.goto(`http://localhost:8099/?world=${slug}&scene=${i}&plain`);await p.waitForFunction(()=>document.querySelector('#wait').classList.contains('rdy'),null,{polling:500});
 await p.evaluate(()=>document.querySelector('#mw').click());await p.waitForFunction(()=>document.querySelector('#wait').hidden,null,{polling:500});
 /* let the land grow. This browser is slow, so count drawn pictures and not seconds */
 await p.evaluate(()=>{document.body.classList.add('clean');window.__n=0;const f=()=>{__n++;requestAnimationFrame(f)};f()});await p.waitForFunction(()=>window.__n>80,null,{polling:1000,timeout:800000});
 await p.screenshot({path:`${out}${slug}-${i}.jpg`,type:'jpeg',quality:80,timeout:240000});console.log(slug,i,'done');await p.context().close()}catch(e){bad++;console.log(slug,i,String(e).split('\n')[0])}
process.exit(bad?1:0);
