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

/* k: how each voice is colored here, on top of what the visitor sets: br bright, len long, ec echo, wob wobble, busy how many notes, vol, pi pitch */
const SEA={pad:{br:-.1,len:.3,wob:.25},bell:{len:.5,ec:.3,wob:.2,busy:-.3},voice:{len:.5,ec:.2,wob:.3},pluck:{br:-.2,len:.4,ec:.35,busy:-.4},arp:{busy:-.5,ec:.4,len:.3},horn:{br:-.2},bass:{br:-.1,len:.6}};
const STREET={bass:{grit:.12,len:.25,vol:1.25},pluck:{len:-.3,ec:.25},pad:{br:-.1,vol:.9},arp:{ec:.25,len:-.2},voice:{ec:.3}};
const GARDEN={pluck:{len:.25,ec:.15,vol:1.2},bell:{busy:-.4,len:.3},pad:{br:-.25,vol:.75},arp:{busy:-.3,len:.1},voice:{busy:-.5},bass:{vol:.8,len:.3},drum:{vol:.75}};
const mix=(a,b={})=>Object.fromEntries([...new Set([...Object.keys(a),...Object.keys(b)])].map(k=>[k,{...a[k],...b[k]}]));

/* bpm: from, to. keys: scales it may take. root: lowest and highest home note. feel. cb: bars to a chord.
   cast: who plays, the first to arrive first; the same name twice is two players. loops: lengths of the patterns of everyone else, in steps.
   tune: [fewest notes, most, lengths of a note in steps, height in semitones]. lv: loudness, measured like TRIM */
const row=(bpm,keys,root,feel,cb,cast,loops,tune,k,lv=1)=>({bpm,keys,root,feel,cb,cast,loops,tune,k,lv});
export const WAVESOF={pad:['sine','triangle'],bell:['sine','triangle'],voice:['triangle','sine'],horn:['triangle','sawtooth'],pluck:['triangle','sine'],arp:['triangle','sine'],bass:['sine','triangle']};
export const IDENTITY={
 Reef:[
  row([68,84],['lydian','major'],[38,43],'float',2,['pad','bell','voice','pluck','horn','bell','arp'],[20,24,32,28],[4,6,[4,6,8,10],12],SEA,.74),
  row([62,70],['mixo','dorian'],[36,41],'float',4,['pad','horn','voice','bell','voice','bass'],[32,40,24],[3,5,[6,8,12],12],mix(SEA,{voice:{vol:1.3},horn:{len:.4}}),.55),
  row([60,64],['dark','dorian'],[33,37],'none',4,['pad','voice','bass','bell','horn','voice'],[48,40,56],[3,4,[8,12,16],12],mix(SEA,{pad:{br:-.45,len:.4},voice:{br:-.35,len:.8},bell:{br:-.3,len:.8},bass:{len:1}}),.47),
  row([66,76],['dorian','insen'],[37,42],'waltz',4,['bell','pad','voice','pluck','bass','horn'],[24,36,30],[4,6,[4,4,6,8],12],mix(SEA,{bell:{ec:.4,vol:1.15}}),.62),
  row([84,94],['penta','lydian'],[40,45],'six',2,['pluck','pad','bell','arp','voice','shake','bell'],[18,24,30],[5,7,[2,4,4,6],24],mix(SEA,{pluck:{br:0,len:.2,busy:-.1},bell:{busy:-.1}}),.85)],
 City:[
  row([118,136],['minor','dorian'],[29,34],'broken',2,['bass','beat','pluck','clap','hat','pad','voice','shake','arp'],[16,12,24,20],[3,5,[2,3,3,4,6],24],STREET,.55),
  row([100,112],['dorian','major'],[36,41],'swing',2,['pluck','bass','hat','pad','clap','bell','beat','arp'],[16,12,20],[4,7,[2,2,4,4,6],24],mix(STREET,{bass:{grit:0,vol:1},pluck:{len:0},pad:{br:0}}),.65),
  row([132,140],['dark','minor'],[28,32],'half',4,['bass','pad','beat','clap','voice','bell','hat','drum'],[32,24,28],[3,4,[4,6,8,12],12],mix(STREET,{bass:{len:.9,wob:.35,vol:1.3},pad:{br:-.35},voice:{br:-.3,len:.5}}),.4),
  row([112,122],['blues','dorian'],[29,34],'half',4,['bass','beat','horn','clap','pluck','hat','pad','drum'],[24,20,32],[3,5,[3,3,4,6],12],mix(STREET,{pluck:{ec:.7,len:-.1},horn:{ec:.45},clap:{ec:.5},bass:{len:.5}}),.92),
  row([102,112],['mixo','minor'],[32,37],'drive',2,['bass','pad','beat','arp','clap','pluck','hat','voice'],[16,16,12],[4,6,[2,4,4,6],24],mix(STREET,{bass:{len:-.25},pad:{br:.1,vol:1.1},arp:{busy:.3}}),.4)],
 Blossom:[
  row([72,90],['sus','penta'],[40,45],'walk',2,['pluck','bell','pad','pluck','arp','voice','drum'],[20,28,24],[4,7,[2,4,4,6,8],24],GARDEN,.9),
  row([108,122],['penta','major'],[40,45],'six',2,['pluck','arp','pad','bell','pluck','shake','bass','voice'],[18,24,30],[5,7,[2,2,4,4,6],24],mix(GARDEN,{pluck:{len:0,br:.1,busy:.15},arp:{busy:.2}}),.95),
  row([66,76],['hira','insen'],[38,43],'waltz',4,['pad','pluck','voice','bell','horn','pluck'],[36,30,48],[3,5,[4,6,8,12],24],mix(GARDEN,{pluck:{len:.6,ec:.4,busy:-.4},pad:{br:-.35,vol:.9},voice:{len:.4}}),.72),
  row([80,92],['insen','hira'],[36,41],'walk',4,['drum','pluck','bell','horn','pluck','pad','clap'],[20,32,28],[3,5,[2,4,6,8],24],mix(GARDEN,{drum:{vol:1.1,br:-.1},pluck:{len:-.1,ec:.35},bell:{pi:-.3}}),.93),
  row([94,106],['major','penta'],[40,45],'waltz',2,['pluck','pad','bell','pluck','bass','arp','voice','shake'],[18,24,30],[5,7,[2,2,4,4,8],24],mix(GARDEN,{pluck:{br:.1},pad:{br:-.1}}),.89)]};
export const identOf=(world,scene)=>IDENTITY[world]?.[scene]||null;
