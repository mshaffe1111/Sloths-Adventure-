// roomcards.mts <tree> <tape.json> <fresh|played>: a bot's recorded thumbs on 5-9 in the real engine, Dot's queue listening as on the page (cards untapped):
// each card: the room it goes up in, its frame up, the room and frame it comes down
import fs from 'node:fs';
const [tree,file,save]=process.argv.slice(2);const R=tree+'/src/game/';await import(R+'headlessDom.ts');
const {RealPlay}=await import(R+'realPlay.ts');const {setDifficulty}=await import(R+'difficulty.ts');const {engineGuideLine}=await import(R+'dotLines.ts');const {FADE_K,GuideQueue}=await import(R+'dotGuide.ts');const {DotSay}=await import(R+'dotSay.ts');const {FIRST_OF}=await import(R+'dotTips.ts');const {unpackPad}=await import(tree+'/tools/testlink/tapeTrack.ts');
const tape=JSON.parse(fs.readFileSync(file,'utf8'));setDifficulty(tape.setting);const sim:any=new RealPlay('5-9',tape.seed);sim.useRealInput();const e:any=sim.e;
const q:any=Object.assign(new GuideQueue(true),{fadeK:FADE_K,readDone:true,seesScreen:true});const dot=new DotSay(q,tape.setting==='easy'?'teach':'reminders',new Set(save==='played'?Object.values(FIRST_OF as any).flatMap((k:any)=>[k,`mech:${k}`]):[]),new Set());
let clock=0,f=-120;const cards:any[]=[];const at=()=>{const i=e.w5.rooms.at;return i<0?'between':`${i+1} ${e.w5.rooms.row.rooms[i].id}`;};
e.callbacks.onGuide=(t:string,s:number,passed:boolean,o:any={})=>{if(o.leaves!==undefined)return q.leaveRoom(o.leaves,clock);if(passed){const l=engineGuideLine(t,'5-9',{dot:true});if(l)q.clear((w:any)=>w.key===l.key,clock);return;}if(!t)return;const l=engineGuideLine(t,'5-9',{dot:true,ms:s*1000,...o});if(l)dot.say({...l,...(o.place?{place:o.place}:{}),...(o.room!==undefined?{room:o.room}:{})} as any,clock);};
const step=(pad:any)=>{sim.frame(pad);f++;clock+=1000/30;q.tick(clock,{danger:false,moveCount:()=>0,px:sim.p.x,roomDoor:!!e.w5.rooms.atDoor?.(sim.p),room:e.w5.rooms.here});q.onScreen(clock);dot.keep(clock);
 for(const ev of q.drain()){if(ev.type==='start')cards.push({text:ev.show.line.text,up:f,room:at()});else{const c=[...cards].reverse().find((k)=>k.text===ev.show.line.text&&k.down===undefined);if(c){c.down=f;c.out=at();}}}
 for(const k of q.takeDropped?.()??[])if(k.place?.key)e.tipUntaught?.(k.place.key);};
for(let i=0;i<120;i++)step({});for(const p of tape.tape)step(unpackPad(p));
console.log(`${file.split('/').slice(-2)[0]} ${save}: end x ${Math.round(sim.p.x)}, frames ${tape.frames}`);
for(const c of cards)console.log(`| ${c.room} | ${c.text} | ${c.up} | ${c.down??'end'} | ${c.out??''} |${c.out!==undefined&&c.out!==c.room&&c.down-c.up>0?(c.room===c.out?'':' crossed'):''}`);
