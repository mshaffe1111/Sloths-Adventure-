// seats.mts <tree> <level>: every follower chair at every 40 px of its stretch, its seat either way; every dining seat; every trolley seat: he sits, wiggles
// free, and does it again where he can. BAD: his body in a block after the pop, or a fall past the floor he was set on, or never free.
const R=process.argv[2]+'/src/game/';await import(R+'headlessDom.ts');const {RealPlay}=await import(R+'realPlay.ts');const {setDifficulty}=await import(R+'difficulty.ts');
const C=await import(R+'w5Chairs.ts') as any;const K=await import(R+'w5Kit.ts') as any;const id=process.argv[3];
const cnt:any={};const block=(sim:any)=>{const p=sim.p;return sim.e.platforms.find((o:any)=>!o.broken&&o.type==='solid'&&o.height>=50&&p.x>o.x-12&&p.x<o.x+o.width+12&&o.y<p.y-3&&o.y+o.height>p.y-40);};
const key=(k:string)=>cnt[k]??={sits:0,bad:0,nosit:0,inblock:0};
function ride(sim:any,k:string,tag:string,hold:()=>void,times:number){
 for(let n=1;n<=times;n++){let held=false;
  for(let i=0;i<50&&!held;i++){if(i===0||n===1)hold();sim.frame({});held=sim.e.w5.held;}
  if(!held){if(n===1)key(k).nosit++;return;}
  const b0=block(sim);if(b0){key(k).inblock++;return;}
  const sx=sim.p.x,sy=sim.p.y;let free=-1;for(let i=0;i<30*14&&free<0;i++){sim.frame(Math.floor(i/4)%2?{left:true}:{right:true});if(!sim.e.w5.held)free=i;}
  const lx=sim.p.x,ly=sim.p.y;let ins:any=null,max=ly;for(let i=0;i<18;i++){sim.frame({});ins??=block(sim);max=Math.max(max,sim.p.y);if(sim.e.w5.held)break;}
  const c=key(k);c.sits++;const bad=free<0||!!ins||max>ly+30||max>sim.stage.height-20;
  if(bad){c.bad++;console.log('BAD',id,k,tag,`sit ${n} at ${Math.round(sx)},${Math.round(sy)} land ${Math.round(lx)},${Math.round(ly)} max ${Math.round(max)} free ${free}`,ins?`in ${Math.round(ins.x)}-${Math.round(ins.x+ins.width)}@${Math.round(ins.y)}`:'');return;}
  hold();}
}
for(const s of ['normal','easy']){setDifficulty(s as any);const S0=new RealPlay(id,1) as any;const w=S0.stage.proto.w5;
 const W=C.CHAIRS.w;
 (w.followers??[]).forEach((row:any,r:number)=>row.at.forEach((_:any,i:number)=>{
  const xs=row.still||row.lip?[row.at[i]]:Array.from({length:Math.max(1,Math.floor((row.x1-row.x0-W)/40)+1)},(_,k)=>row.x0+W/2+k*40).concat([row.x1-W/2,row.at[i]]);
  const faces=row.still||row.lip?[row.lane==='left'?-1:1]:[1,-1];
  for(const x of xs)for(const face of faces){const sim=new RealPlay(id,1) as any;sim.frame({});
   const hold=()=>{const v=sim.e.w5.chairs.view[r].st.chairs[i];if(sim.e.w5.softNow.phase!=='free')return;Object.assign(v,{x,face,phase:'stand',t:0,from:x,to:x});const {seat}=C.chairParts(row,{x,face});Object.assign(sim.p,{x:(seat.x0+seat.x1)/2,y:seat.y,vx:0,vy:0,grounded:true,facing:-face});sim.e.w5.last={x:sim.p.x,y:sim.p.y};sim.e.w5.moved=true;};
   sim.stand(x,row.y);sim.frame({});ride(sim,`${s} chair${row.carry?' (carry)':row.lip?' (lip)':row.still?' (still)':''}`,`${row.id} #${i} x ${Math.round(x)} face ${face}`,hold,2);}
 }));
 (w.dining??[]).filter((d:any)=>d.kind==='seat').forEach((d:any)=>{for(const f of [1,-1]){const sim=new RealPlay(id,1) as any;sim.frame({});const x=(d.x0+d.x1)/2,y=d.y-d.up;sim.stand(x,y);sim.frame({});
  ride(sim,`${s} dining seat`,`x ${d.x0} facing ${f}`,()=>{if(sim.e.w5.softNow.phase!=='free')return;Object.assign(sim.p,{x,y,vx:0,vy:0,grounded:true,facing:f});sim.e.w5.last={x,y};sim.e.w5.moved=true;},3);}});
 (w.moons??[]).forEach((m0:any,mi:number)=>{if(m0.dark||m0.follow)return;m0.steps.forEach((q0:any,qi:number)=>{if(q0.petal===undefined)return;for(const f of [1,-1])for(const late of [0,1.5,3]){const sim=new RealPlay(id,1) as any;sim.frame({});
  const pl=()=>sim.e.platforms.find((o:any)=>o.id===q0.petal);sim.stand(q0.x,q0.y);let up=0;for(let i=0;i<30*25;i++){const q=pl();Object.assign(sim.p,{x:q0.x,y:q.y,vx:0,vy:0,grounded:true});sim.e.w5.calm();sim.frame({});up=pl().broken?0:up+1/30;if(up>late&&up<late+0.1)break;}
  ride(sim,`${s} petal`,`moon ${mi} step ${qi} x ${q0.x} facing ${f} late ${late}`,()=>{if(sim.e.w5.softNow.phase!=='free')return;const q=pl();if(q.broken)return;Object.assign(sim.p,{x:q0.x,y:q.y,vx:0,vy:0,grounded:true,facing:f});sim.e.w5.last={x:q0.x,y:q.y};sim.e.w5.moved=true;},1);}});});
 (w.trolleys??[]).forEach((tr:any,i:number)=>{for(let x=tr.x0;x<=tr.x1-K.TROLLEY.w+0.1;x+=30)for(const seat of [1,-1])for(const f of [1,-1]){const sim=new RealPlay(id,1) as any;sim.frame({});sim.stand(x+45+seat*70,tr.y);sim.frame({});
  const hold=()=>{if(sim.e.w5.softNow.phase!=='free')return;sim.e.w5.trolleySt[i]={...sim.e.w5.trolleySt[i],x,phase:'wait',t:0,seat,dir:seat,met:true};const sp=K.trolleySeat(tr,sim.e.w5.trolleySt[i]);Object.assign(sim.p,{x:seat<0?sp.x0+12:sp.x1-12,y:sp.y,vx:0,vy:0,grounded:true,facing:f});sim.e.w5.last={x:sim.p.x,y:sim.p.y};sim.e.w5.moved=true;};
  ride(sim,`${s} trolley seat`,`#${i} x ${x} side ${seat} facing ${f}`,hold,1);}});
}
let t=0,b=0;for(const [k,c] of Object.entries(cnt) as any){t+=c.sits;b+=c.bad;console.log(`-- ${id} ${k}: sits ${c.sits}, bad ${c.bad}, never sat ${c.nosit}, stood in a block by the script ${c.inblock}`);}console.log(`COUNTS ${id} sits ${t} bad ${b}`);
