// Chance and time, in one place, so that a test can take hold of both. Nobody else ever notices this file.
// A test sets window.__test before the app starts: {seed} deals the same luck every time, {speed} makes one scene turn into the next faster.
const T=globalThis.__test||{};
let a=T.seed>>>0;
/* a number from 0 to 1, like Math.random() */
export const luck=T.seed==null?Math.random:()=>{a=a+0x6D2B79F5>>>0;let t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296};
/* how fast one scene turns into the next. 1 for everybody */
export const SPEED=T.speed>0?+T.speed:1;
