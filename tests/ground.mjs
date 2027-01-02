// Walks over the ground tiles and looks around: no tile that is in the picture may be left out. Runs without a browser.
import {beside} from '../site/view.js';
const TS=56,W=TS*.75,bad=[],ok=(n,v,d='')=>{console.log(`${v?'ok   ':'FAIL '} ${n} ${d}`);if(!v)bad.push(n)};
let seen=0,lost=0,all=0,left=0,first='';
for(const va of[.25,.45,.8,1.1])for(let ex=1;ex<TS;ex+=6)for(let ez=1;ez<TS;ez+=6)for(let a=0;a<6.28;a+=.39){const vx=-Math.sin(a),vz=-Math.cos(a);
 for(let i=-3;i<=3;i++)for(let j=-3;j<=3;j++){const x=i*TS-ex,z=j*TS-ez,cx=x+TS/2,cz=z+TS/2,out=beside(cx,cz,Math.hypot(cx,cz),W,vx,vz,va);all++;if(out)left++;
  let inside=false;for(let k=0;k<=8&&!inside;k++)for(let l=0;l<=8;l++){const px=x+k*TS/8,pz=z+l*TS/8;if(px*vx+pz*vz>=Math.hypot(px,pz)*Math.cos(va)){inside=true;break}}
  if(inside){seen++;if(out){lost++;first||=`eye ${ex},${ez} tile ${i},${j} turned ${a.toFixed(2)}`}}}}
ok('no ground tile in the picture is left out',seen>1e4&&!lost,`${lost} of ${seen} ${first}`);
ok('what is behind is still left out',left/all>.3,(left/all*100).toFixed(0)+'%');
if(bad.length){console.log('\nFailed: '+bad.join(', '));process.exit(1)}
