const R='../../../../src/game/';await import(R+'headlessDom.ts');const {RealPlay}=await import(R+'realPlay.ts');const {setDifficulty}=await import(R+'difficulty.ts');const {DIRECT_LEVELS}=await import(R+'direct/registry.ts') as any;
for(const id of process.argv[2].split(','))for(const s of ['normal','easy'] as const){setDifficulty(s);const L=DIRECT_LEVELS[id].layouts[0][s];
for(const b of L.beats)for(const f of b.floors??[])if(f.soft)for(const [n,x,dir] of [['right end',f.x1-30,1],['left end',f.x0+30,-1],['middle',(f.x0+f.x1)/2,1],['middle L',(f.x0+f.x1)/2,-1]] as any){
 const sim=new RealPlay(id,1) as any;sim.stand(x,f.y);const l0=sim.p.lives??sim.e.lives;const h0=sim.p.health??sim.p.hp;
 // come from the other side facing dir
 sim.p.facing=dir;for(let i=0;i<4;i++)sim.frame(dir>0?{right:true}:{left:true});
 let held=false,top=sim.p.y,out:any=null,phases:string[]=[];
 for(let i=0;i<30*3;i++){sim.frame({});if(sim.e.w5.held)held=true;}
 const sat=[Math.round(sim.p.x),Math.round(sim.p.y)];
 // wiggle
 let maxY=0,land:any=null;for(let i=0;i<30*6;i++){const k=Math.floor(i/4)%2;sim.frame(k?{left:true}:{right:true});maxY=Math.max(maxY,sim.p.y);if(held&&!sim.e.w5.held&&!land&&sim.p.grounded)land=[i,Math.round(sim.p.x),Math.round(sim.p.y)];if(land&&i>land[0]+20)break;}
 const bad=maxY>f.y+40; console.log(bad?'BAD':'ok ',id,s,n,`${f.x0}-${f.x1}@${f.y}`,'held',held,'sat',sat.join(','),'land',land?.join(','),'maxY',Math.round(maxY));}}
