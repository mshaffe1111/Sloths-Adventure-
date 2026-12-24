import '../src/game/headlessDom.ts';
const { CAST_BOTS } = await import('./inspect/castBots.ts'); const { firstTimer, FT_KID } = await import('./inspect/firsttimer.ts'); const { setDifficulty } = await import('../src/game/difficulty.ts');
const [stage,bot,set,seeds,input='fake']=process.argv.slice(2); const { realInputOf } = await import('./inspect/castBots.ts');
for(const seed of seeds.split(',').map(Number)){ setDifficulty(set as any); const who:any=bot==='kid'?{...FT_KID,setting:set}:(CAST_BOTS as any)[bot][set];
 let t=0,hp:any,lv:any,last=[0,0]; const lost:string[]=[];
 const r:any=firstTimer(stage,seed,who,{cap:700,dotSetting:true,realInput:realInputOf(input as any),onFrame:(sim:any)=>{t+=1/30;const e=sim.e,p=e.player; if(hp!==undefined&&(p.hp<hp||e.lives<lv)) lost.push(`${last[0]}/${last[1]}@${t.toFixed(0)}`); hp=p.hp;lv=e.lives; if(p.grounded) last=[Math.round(p.x),Math.round(p.y)];}});
 console.log(stage,bot,set,input,seed,r.end,'t',t.toFixed(0),'hearts lost',lost.length,lost.join(' ')); }
