/* What makes a world recognizable with your eyes closed: its keys, its chords, its tempo, how it moves, and who plays.
   One row a scene, in the order of the scene menu, like places.js. A world without rows keeps the plain music: four beats, any scale.
   A land takes a copy of everything it was dealt (score.js) and saves that, so these tables may change without changing a saved land. */

/* s: the scale. ch: which of its notes stand together as a chord. pr: chord patterns, in steps of the scale */
export const SCALES={
 lydian:{s:[0,2,4,6,7,9,11],ch:[0,4,8,2],pr:[[0,1,0,4],[0,0,1,1],[0,4,1,5]]},
 major:{s:[0,2,4,5,7,9,11],ch:[0,2,4,8],pr:[[0,3,0,4],[0,5,3,4],[0,2,3,3]]},
 sus:{s:[0,2,5,7,9],ch:[0,2,3],pr:[[0,0,3,0],[0,4,0,2],[0,0,1,3]]},
 penta:{s:[0,2,4,7,9],ch:[0,2,3],pr:[[0,0,3,0],[0,4,3,0],[0,0,2,3]]},
 dorian:{s:[0,2,3,5,7,9,10],ch:[0,2,4,6],pr:[[0,3,0,6],[0,0,3,3],[0,6,3,1]]},
 minor:{s:[0,2,3,5,7,8,10],ch:[0,2,4,6],pr:[[0,5,2,6],[0,0,5,6],[0,3,5,4]]},
 dark:{s:[0,1,3,5,7,8,10],ch:[0,4,7],pr:[[0,0,1,0],[0,0,6,1],[0,5,1,0]]},
 mixo:{s:[0,2,4,5,7,9,10],ch:[0,4,7,2],pr:[[0,6,3,0],[0,0,6,6],[0,3,6,3]]},
 blues:{s:[0,3,5,6,7,10],ch:[0,1,4,5],pr:[[0,0,1,0],[0,1,0,1],[0,0,0,1]]},
 insen:{s:[0,1,5,7,10],ch:[0,2,3],pr:[[0,0,2,0],[0,4,0,2],[0,0,1,0]]},
 hira:{s:[0,2,3,7,8],ch:[0,3,5],pr:[[0,0,3,0],[0,4,3,0],[0,0,2,3]]}};

/* How a scene moves. bar: steps (sixteenths) in a bar, 16 is 4/4, 12 is 3/4 or 6/8. pulse: steps between two beats.
   swing: how late the second half of a pair comes, and pair: how many steps that half is.
   Patterns: x loud, o softer, - a whisper, ? only now and then, 5 and 8 the fifth and the octave. They may be of any length, so that they shift against each other */
export const FEELS={
 none:{bar:16,pulse:16,beat:['-...............'],clap:['................-...............'],hat:['......-.............'],shake:['-.........-.............'],drum:['o...............................'],bass:['x...............................','x...............o...............']},
 float:{bar:16,pulse:8,beat:['o...............','o.........-.....'],clap:['............-...................'],hat:['....-.........-.....','......-...-.............'],shake:['-.....-...-.','..-...-.....-...-...'],drum:['x..........-............'],bass:['x...............','x.........o.....','x.......5.......']},
 broken:{bar:16,pulse:4,swing:.14,pair:1,beat:['x.....x...x.....x..x......x.....','x.........x..x..x.x.......x.....','x..x......x.....x.....x..x......'],clap:['....x.......x.......x..-....x...','....x..-....x....-..x.......x.-.'],hat:['x.o.x.oox.o.x.-ox.o.x.o-x.oox.o.','..x.-.x-..x.o.x...x.-.x-.ox.-.x.'],shake:['-.o--.o--.o--.oo','--o---o---o-'],drum:['..........o...-.....','.......o......-.........'],bass:['x.......x..o....x..o......5.....','x..o......x.....x.....o...8.....','x.........5..o..x...............']},
 half:{bar:16,pulse:8,beat:['x.......o.......x..o......o.....','x.....o.........x.........o..o..'],clap:['........x...............x.......','........x...............x.....-.'],hat:['x...-...x...-.o.','..o...o...o...o-..o...o...oo..o.'],shake:['-...o...-...o.-.','--..o-......'],drum:['..............o.........','.....o........-.....'],bass:['x...............x.........5.....','x.........o.....x...............','x.....8.........x.........o.....']},
 swing:{bar:16,pulse:4,swing:.3,pair:2,beat:['x.......x.o.....','x.....o.x.......'],clap:['....o.......o...','....o.......o.-.'],hat:['x...o.-.x...o.-.','..o...o...o...o.'],shake:['o.-.o.-.o.-.','-...o...-...o.-.'],drum:['......o.............','o...........-...........'],bass:['x.....o.5.......x.....o.8.......','x...5...8...5...','x.......5.....o.']},
 drive:{bar:16,pulse:4,beat:['x...x...x...x...'],clap:['....x.......x...','....x.......x..-'],hat:['..x...x...x...x.','-.x.-.x.-.x.-.xo'],shake:['o-o-o-o-','-.o-'],drum:['..............o.','......o.......oo........'],bass:['x.x.x.x.x.x.x.x.','x.xxx.xxx.xxx.xx','x.o.8.o.x.o.8.o.']},
 waltz:{bar:12,pulse:4,swing:.12,pair:2,beat:['x...........','x.........-.'],clap:['....-...-...','........-...............'],hat:['....o...o...','....o...-.-.'],shake:['--o-','....-.-.'],drum:['o...........-...-...','x...........'],bass:['x...........','x.......5...','x...........5...........']},
 six:{bar:12,pulse:6,beat:['x.....o.....','x.........-.'],clap:['......o.....','......o...-.'],hat:['x.-.-.o.-.-.','..o...o.-...'],shake:['o.-.-.','-.o.-.-.o...'],drum:['x.....-...o.............','......o...o.'],bass:['x.....o.....','x.....5...8.','x...o.5.....']},
 walk:{bar:16,pulse:8,beat:['x...............','x...........-...'],clap:['........-...........'],hat:['........-...-...'],shake:['....-...-...'],drum:['x.......o...o...x.......o.......','x...........o.o.'],bass:['x...............5...............','x.......o.......']}};

/* k: how each voice is colored here, on top of what the visitor sets: br bright, len long, ec echo, wob wobble, busy how many notes, vol, pi pitch (.625 is an octave).
   Each world has five or six players of its own, and only the chords are shared. That is most of what tells them apart */
const SEA={pad:{br:-.1,len:.3,wob:.25},glass:{wob:.15,ec:.2},bell:{len:.5,ec:.3,wob:.2,busy:-.3},voice:{len:.5,ec:.2,wob:.3},grain:{ec:.15,wob:.2,vol:.9},horn:{br:-.2}};
const STREET={bass:{grit:.12,len:.25,vol:1.25},keys:{ec:.2},metal:{busy:-.3,ec:.3,vol:.85},pad:{br:-.1,vol:.9},arp:{ec:.25,len:-.2}};
const GARDEN={string:{ec:.12},mallet:{ec:.1},flute:{ec:.2,busy:-.2},pad:{br:-.25,vol:.75},drum:{vol:.75}};
const mix=(a,b={})=>Object.fromEntries([...new Set([...Object.keys(a),...Object.keys(b)])].map(k=>[k,{...a[k],...b[k]}]));

/* bpm: from, to. keys: scales it may take. root: lowest and highest home note. feel. cb: bars to a chord.
   cast: who plays, the first to arrive first; the same name twice is two players. loops: lengths of the patterns of everyone else, in steps.
   tune: [fewest notes, most, lengths of a note in steps, height in semitones]. lv: loudness, measured like TRIM.
   hum: how loosely people play here, 0 a machine, 1 a garden on a warm day */
const row=(bpm,keys,root,feel,cb,cast,loops,tune,k,lv=1,hum=.7)=>({bpm,keys,root,feel,cb,cast,loops,tune,k,lv,hum});
const SOFT=['triangle','sine'];
export const WAVESOF={pad:['sine','triangle'],bell:['sine','triangle'],voice:SOFT,horn:['triangle','sawtooth'],pluck:SOFT,arp:SOFT,bass:['sine','triangle'],string:['triangle','sine','sawtooth'],mallet:SOFT,keys:SOFT,flute:['sine','triangle'],glass:['sine','triangle'],metal:['triangle','sine','square'],grain:SOFT};
export const IDENTITY={
 Reef:[
  row([68,84],['lydian','major'],[38,43],'float',2,['pad','glass','voice','bell','grain','horn','glass'],[20,24,32,28],[4,6,[4,6,8,10],12],SEA,.68,.9),
  row([62,70],['mixo','dorian'],[36,41],'float',4,['pad','voice','horn','glass','voice','grain'],[32,40,24],[3,5,[6,8,12],12],mix(SEA,{voice:{vol:1.3},horn:{len:.4}}),.54,.9),
  row([60,64],['dark','dorian'],[33,37],'none',4,['pad','glass','grain','horn','voice','glass'],[48,40,56],[3,4,[8,12,16],12],mix(SEA,{pad:{br:-.45,len:.4,pi:-.625,vol:1.2},voice:{br:-.35,len:.8},glass:{br:-.3,len:.5},grain:{pi:-.625}}),.46,.8),
  row([66,76],['dorian','insen'],[37,42],'waltz',4,['bell','pad','glass','voice','horn','bell'],[24,36,30],[4,6,[4,4,6,8],12],mix(SEA,{bell:{ec:.4,vol:1.15}}),.68,.8),
  row([84,94],['penta','lydian'],[40,45],'six',2,['bell','pad','glass','grain','bell','voice'],[18,24,30],[5,7,[2,4,4,6],24],mix(SEA,{bell:{busy:.1,len:.2},glass:{len:-.2}}),.81,1)],
 City:[
  row([118,136],['minor','dorian'],[29,34],'broken',2,['bass','beat','keys','clap','hat','metal','pad','keys'],[16,12,24,20],[3,5,[2,3,3,4,6],24],STREET,.62,.35),
  row([100,112],['dorian','major'],[36,41],'swing',2,['keys','bass','hat','pad','clap','keys','beat','metal'],[16,12,20],[4,7,[2,2,4,4,6],24],mix(STREET,{bass:{grit:0,vol:1},pad:{br:0}}),.68,.7),
  row([132,140],['dark','minor'],[28,32],'half',4,['bass','pad','beat','clap','metal','keys','hat'],[32,24,28],[3,4,[4,6,8,12],12],mix(STREET,{bass:{len:.9,wob:.35,vol:1.3},pad:{br:-.35},metal:{len:.4,ec:.5},keys:{br:-.3}}),.38,.4),
  row([112,122],['blues','dorian'],[29,34],'half',4,['bass','beat','keys','clap','metal','hat','pad'],[24,20,32],[3,5,[3,3,4,6],12],mix(STREET,{keys:{ec:.6},metal:{ec:.6},clap:{ec:.5},bass:{len:.5}}),.93,.5),
  row([102,112],['mixo','minor'],[32,37],'drive',2,['bass','arp','beat','pad','clap','keys','hat','arp'],[16,16,12],[4,6,[2,4,4,6],24],mix(STREET,{bass:{len:-.25},pad:{br:.1,vol:1.1},arp:{busy:.3}}),.38,.25)],
 Blossom:[
  row([72,90],['sus','penta'],[40,45],'walk',2,['string','flute','pad','mallet','string','drum'],[20,28,24],[4,7,[2,4,4,6,8],24],GARDEN,.93,1),
  row([108,122],['penta','major'],[40,45],'six',2,['string','mallet','pad','string','shake','flute'],[18,24,30],[5,7,[2,2,4,4,6],24],mix(GARDEN,{string:{br:.1,busy:.15},mallet:{busy:.2}}),1,.8),
  row([66,76],['hira','insen'],[38,43],'waltz',4,['pad','string','flute','mallet','string'],[36,30,48],[3,5,[4,6,8,12],24],mix(GARDEN,{string:{len:.4,ec:.3,busy:-.3},pad:{br:-.35,vol:.9},flute:{len:.3}}),.7,1),
  row([80,92],['insen','hira'],[36,41],'walk',4,['drum','string','flute','mallet','string','pad'],[20,32,28],[3,5,[2,4,6,8],24],mix(GARDEN,{drum:{vol:1.1,br:-.1},string:{ec:.3},mallet:{pi:-.625,vol:1.2}}),.95,.7),
  row([94,106],['major','penta'],[40,45],'waltz',2,['mallet','string','pad','flute','string','shake'],[18,24,30],[5,7,[2,2,4,4,8],24],mix(GARDEN,{pad:{br:-.1}}),1,.9)]};
export const identOf=(world,scene)=>IDENTITY[world]?.[scene]||null;

/* The low bass that belongs to no object and keeps time until a beat or a bass comes. Always soft, low and plain: only its color and its rhythm differ.
   One row for every scene of every world: [color, rhythm, how open, how long]. The colors are made in under(), in sound.js */
export const GROUND={
 Forest:[['pluck',1,.4,1],['round',0,.3,1.4],['pluck',3,.5,.9],['tube',2,.3,1.1],['soft',0,.2,1.5]],
 Reef:[['round',0,.4,1.4],['soft',0,.3,1.6],['deep',0,.2,1.8],['round',1,.2,1.3],['soft',1,.5,1]],
 City:[['warm',3,.5,.8],['pluck',2,.6,.9],['drift',0,.3,1.6],['warm',2,.3,1],['hollow',4,.5,.6]],
 Ruins:[['hollow',0,.3,1.3],['tube',1,.4,1],['soft',2,.3,1.3],['hollow',5,.4,1],['deep',0,.3,1.6]],
 Crystals:[['tube',1,.6,1.1],['tube',0,.4,1.4],['round',2,.5,.9],['drift',0,.2,1.5],['soft',5,.5,1]],
 Blossom:[['pluck',0,.5,1.2],['pluck',5,.6,.8],['round',0,.5,1.5],['pluck',2,.3,1],['soft',2,.6,.9]],
 Space:[['drift',0,.4,1.7],['round',5,.2,1.6],['drift',1,.3,1.4],['warm',4,.4,.6],['deep',5,.3,1.5]],
 Volcano:[['deep',1,.4,1.3],['drift',0,.5,1.5],['deep',0,.4,1.7],['hollow',1,.2,1.2],['warm',5,.3,1.2]],
 'Abandoned factory':[['hollow',2,.5,.9],['drift',5,.2,1.4],['warm',1,.4,1],['hollow',0,.5,1.4],['tube',5,.3,1.1]],
 'Snow mountain':[['soft',0,.4,1.4],['deep',0,.5,1.5],['tube',0,.2,1.6],['round',1,.5,1.1],['soft',5,.3,1.3]],
 'New York subway':[['warm',6,.5,.7],['hollow',3,.4,.8],['tube',2,.5,1],['drift',1,.2,1.3],['pluck',6,.5,.8]],
 'Icy tundra':[['tube',5,.4,1.3],['drift',0,.3,1.4],['round',0,.2,1.7],['soft',1,.3,1.3],['deep',5,.2,1.4]],
 Clouds:[['soft',0,.5,1.6],['round',2,.4,1.1],['pluck',1,.3,1.2],['deep',1,.3,1.4],['round',5,.3,1.3]]};
export const COLORS=['round','soft','pluck','warm','hollow','tube','deep','drift'];
/* by the quarter of a bar of 4/4, and by the half beat of one of 3/4 or 6/8 */
export const RHYTHMS=[['x...............','x...........'],['x.......o.......','x.....o.....'],['x.....o.........','x.......o...'],['x.....o...o.....','x...o...o...'],['x...o...x...o...','x...o...o...'],['x.........o.....','x.........o.'],['x..o..o...x.....','x.....o.o...']];
export const groundOf=(world,scene)=>GROUND[world]?.[scene]||null;
/* out of a saved land; null is the plain sine of older ones */
export const cleanGround=g=>Array.isArray(g)&&g.length==4&&COLORS.includes(g[0])&&g.slice(1).every(x=>typeof x=='number'&&isFinite(x))?[g[0],Math.max(0,Math.min(RHYTHMS.length-1,Math.round(g[1]))),Math.max(0,Math.min(1,g[2])),Math.max(.3,Math.min(2.5,g[3]))]:null;

/* What fog sounds like: quiet breaths of air, never a horn at every turn. One row for each world, no two alike:
   [notes of the chord it breathes on, octaves up, how pure, steps between two breaths, how long one is (1 is the whole way to the next), how far it opens] */
export const FOGS={Forest:[[0,2],1,9,32,.8,1.6],Reef:[[0,1],0,16,48,.95,1.3],City:[[2],0,4,32,.6,2.4],Ruins:[[0],1,22,48,.7,1],Crystals:[[1,3],2,26,32,.7,1.1],Blossom:[[1,2],1,14,48,.6,1.5],Space:[[0,2],0,24,64,.9,.7],
 Volcano:[[0],0,5,32,.7,2],'Abandoned factory':[[0,1],0,7,64,.5,2.2],'Snow mountain':[[2],2,8,48,.8,1.8],'New York subway':[[1],0,6,32,.45,.6],'Icy tundra':[[0,3],2,18,64,.8,1.4],Clouds:[[0,1,2],1,11,64,.95,1.2]};
