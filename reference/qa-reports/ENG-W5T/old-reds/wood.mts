import '../s4/src/game/headlessDom.ts'; import fs from 'node:fs';
import { RealPlay } from '../s4/src/game/realPlay.ts'; import { setDifficulty } from '../s4/src/game/difficulty.ts'; import { CRUMBLE_HOLD } from '../s4/src/game/regrow.ts';
const [,,id,set,seedS='1']=process.argv, seed=+seedS; setDifficulty(set as any);
const wood=(q:any)=>(q.type==='fragile'||q.crumbleAfter!==undefined);
const r=new RealPlay(id,seed), e:any=r.e, st:any=r.stage; const list=(e.platforms as any[]).filter(wood);
const out:any[]=[];
for(const q of list){ const hold=q.crumbleAfter??q.creak??q.hold??CRUMBLE_HOLD; const whole=()=>{for(const z of e.platforms)if(wood(z)){z.broken=false;z.fragileTimer=undefined;z.regrowAt=undefined;}};
  // holding right over it, at full run from its left edge
  whole(); let run=-1, broke=false; try{ r.stand(q.x-6,q.y); Object.assign(r.p,{vx:285,facing:1}); let t=0,on=0; for(let i=0;i<150;i++){ r.frame({right:true}); if(e.standingOnId===q.id&&r.p.grounded){on++;} if(q.broken){broke=true;break;} if(r.p.x>q.x+q.width+14||(on&&e.standingOnId!==q.id&&r.p.y>q.y+20))break; } run=on/30; }catch(x){run=-2;}
  // what a fall off it costs: the piece gone from under his middle
  whole(); let cost='?',drop=0; try{ (r as any).safe=false; r.stand(q.x+q.width/2,q.y); q.broken=true; const p:any=r.p; p.invincibleTimer=0; p.hp=5; const hp=5, y0=p.y,x0=p.x; r.died=false; let px=p.x,py=p.y; for(let i=0;i<200;i++){ q.broken=true; q.regrowAt=1e9; r.frame({}); if(r.died){cost='life';drop=p.y-y0;break;} if(p.hp<hp){cost='heart';drop=py-y0;break;} if(Math.abs(p.x-px)>60||p.y<py-60){cost='set back';drop=py-y0;break;} px=p.x;py=p.y; if(p.grounded&&i>2){ for(let k=0;k<12;k++){r.frame({});if(p.hp<hp){cost='heart';break;}if(r.died){cost='life';break;}} if(cost==='?')cost='lands'; drop=py-y0;break;} if(p.swim){cost='swims';drop=py-y0;break;} } }catch(x:any){cost='?'+String(x.message).slice(0,30);} (r as any).safe=true; r.died=false; r.fell=null;
  out.push({x:Math.round(q.x),y:Math.round(q.y),w:Math.round(q.width),hold,style:q.style,run:+run.toFixed(2),broke,cost,drop:Math.round(drop)}); }
const lines:string[]=[]; const seen=new Set<any>(); const walk=(o:any,d:number)=>{ if(!o||d>5||seen.has(o))return; if(typeof o==='object'){seen.add(o); for(const k of Object.keys(o)){const v=o[k]; if(typeof v==='string'&&v.length>8&&/\s/.test(v)&&/crumbl|creak|breaks|won't hold|hold(s)? (you|him)|crack|keep moving|don't (stop|stand)|shaky|gives way|snap/i.test(v))lines.push(v); else if(typeof v==='object')walk(v,d+1);} } };
for(const k of ['hints','says','tips','lines','teach','direct','proto','zones'])walk(st[k],0);
fs.writeFileSync(`${process.cwd()}/../val/wood/${id}-${set}-${seed}.json`,JSON.stringify({id,set,seed,n:out.length,out,lines:[...new Set(lines)].slice(0,8)})); console.log(id,set,out.length,lines.slice(0,3).join(' | ').slice(0,200)); process.exit(0);
