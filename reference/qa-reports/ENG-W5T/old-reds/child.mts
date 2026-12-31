import '../s4/src/game/headlessDom.ts'; import fs from 'node:fs';
import { RealPlay } from '../s4/src/game/realPlay.ts'; import { CRUMBLE_HOLD } from '../s4/src/game/regrow.ts';
import { firstTimer, FT_CHILD, FT_CHILD_EASY, FT_MIDDLE, FT_MIDDLE_EASY } from '../s4/tools/inspect/firsttimer.ts';
const [,,id,set,who,seedS,trialS]=process.argv; const P:any={child:{normal:FT_CHILD,easy:FT_CHILD_EASY},middle:{normal:FT_MIDDLE,easy:FT_MIDDLE_EASY}};
const wood=(q:any)=>q&&(q.type==='fragile'||q.crumbleAfter!==undefined);
const V:any[]=[]; let cur:any=null, sim:any=null; const f0=RealPlay.prototype.frame;
const file=`${process.cwd()}/../val/wood/${who}-${id}-${set}-${seedS}-${trialS}.json`; let maxX=0; const save=(end:string)=>fs.writeFileSync(file,JSON.stringify({id,set,who,seed:+seedS,trial:+trialS,end,maxX:Math.round(maxX),V}));
(RealPlay.prototype as any).frame=function(this:any,pad:any){ f0.call(this,pad); if(sim&&sim!==this)return; const e=this.e, p=this.p; maxX=Math.max(maxX,p.x); const q=p.grounded?e.platforms.find((z:any)=>z.id===e.standingOnId):undefined;
  if(cur){ const c=cur.q; if(c.broken){V.push({id:c.id,x:Math.round(c.x),t:+cur.t.toFixed(2),broke:true,on:cur.on});cur=null;} else if(q&&q!==c||(!q&&(p.climbing||p.y>c.y+30||p.x<c.x-60||p.x>c.x+c.width+60))){V.push({id:c.id,x:Math.round(c.x),t:+cur.t.toFixed(2),broke:false});cur=null;} else {cur.on=q===c; if(q===c)cur.t=(c.crumbleAfter??c.creak??c.hold??CRUMBLE_HOLD)-(c.fragileTimer??0);} }
  if(!cur&&wood(q)){cur={q,t:0,on:true};} };
process.on('SIGTERM',()=>{save('cut');process.exit(0);});
setInterval(()=>{},1e6); const tick=()=>{}; 
try{ const r:any=firstTimer(id,+seedS,P[who][set],{trial:+trialS} as any); save(r.pass?'home':'ended'); }catch(x:any){save('ERR '+String(x.message).slice(0,80));}
process.exit(0);
