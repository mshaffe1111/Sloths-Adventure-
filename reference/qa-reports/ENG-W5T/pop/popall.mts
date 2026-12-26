// popall.mts <tree> <ids>: on every soft platform of a level or toy, as the engine laid it, he is sat at its left end, its middle and its right
// end, facing each way, and wiggled free. BAD: ever inside a block, or fallen out of the world, or not free again. (chairs and trolleys apart)
const R=process.argv[2]+'/src/game/';await import(R+'headlessDom.ts');const {RealPlay,withFixtureConfig}=await import(R+'realPlay.ts');const {setDifficulty}=await import(R+'difficulty.ts');
const {DIRECT_LEVELS}=await import(R+'direct/registry.ts') as any;const F=await import(R+'threadFixtureStage.ts') as any;
let skipped=0,runs=0,bad=0,far=0;const list=process.argv[4]==='-v';
for(const id of process.argv[3].split(',')){
 const toy=Object.values(F.TOYS??{}).find((t:any)=>t.id===id) as any;
 if(toy)DIRECT_LEVELS[id]={id,layouts:[{normal:toy.layout('normal'),easy:toy.layout('easy')}]};
 const go=()=>{for(const s of ['normal','easy'] as const){setDifficulty(s);let r0=0,b0=0;
  const soft=(new RealPlay(id,1) as any).e.platforms.filter((q:any)=>q.soft).map((q:any)=>q.id);
  for(const pid of soft)for(const at of ['left','middle','right'])for(const dir of [1,-1]){
   const sim=new RealPlay(id,1) as any;for(let i=0;i<3;i++)sim.frame({});
   const q=sim.e.platforms.find((o:any)=>o.id===pid);if(!q||q.broken)continue;
   const x=at==='left'?q.x+Math.min(24,q.width/2):at==='right'?q.x+q.width-Math.min(24,q.width/2):q.x+q.width/2;
   sim.stand(x,q.y);sim.frame({});sim.p.facing=dir;sim.e.w5.moved=true;
   let held=false;for(let i=0;i<60&&!held;i++){sim.p.facing=sim.e.w5.softNow.phase==='free'?dir:sim.p.facing;sim.frame({});held=sim.e.w5.held;}
   if(!held)continue;
   const block=(p:any)=>sim.e.platforms.some((o:any)=>!o.broken&&o.type==='solid'&&o.height>=50&&p.x>o.x-12&&p.x<o.x+o.width+12&&o.y<p.y-3&&o.y+o.height>p.y-40);
   if(block(sim.p)){skipped++;continue;} // (the script itself stood him in a block)
   const sx=sim.p.x,sy=sim.p.y;let free=-1,inside=0,maxY=sy,again=0,land='';
   for(let i=0;i<30*7;i++){const k=Math.floor(i/4)%2;sim.frame(free<0?(k?{left:true}:{right:true}):{});
    const p=sim.p;maxY=Math.max(maxY,p.y);
    if(free<0&&!sim.e.w5.held){free=i;land=`${Math.round(p.x)},${Math.round(p.y)}`;if(Math.abs(p.x-sx)>300)far++;}
    if(free>=0&&i<free+20&&block(p))inside++;
    if(free>=0&&i>free+2&&i<free+15&&sim.e.w5.held)again++;}
   runs++;r0++;const no=free<0||inside>0||again>0||maxY>Math.max(sy,+land.split(',')[1]||0)+30||maxY>sim.stage.height-10;if(no){bad++;b0++;}
   if(no||list)console.log(no?'BAD':'ok ',id,s,`${Math.round(q.x)} w${Math.round(q.width)} ${at} ${dir>0?'>':'<'} sat ${Math.round(sx)},${Math.round(sy)} land ${land} inside ${inside} again ${again} maxY ${Math.round(maxY)}`);
  }
  console.log(`-- ${id} ${s}: soft ${soft.length}, sits ${r0}, bad ${b0}`);}};
 if(toy)withFixtureConfig(F.threadFixtureLevel(id),go);else go();}
console.log(`COUNTS sits ${runs} bad ${bad} thrown over 300 px ${far} skipped ${skipped}`);
