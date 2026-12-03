import '../../../../src/game/headlessDom.ts';
import { readied, readyDraft } from '../../../../tools/engine/draft.ts';
import { buildStage } from '../../../../tools/engine/libstage.ts';
import { STAGE_31 } from '../../../../src/game/gen2/worlds/w3.ts';
if (readied !== STAGE_31) readyDraft(STAGE_31);
let lit = 0, n = 0;
for (const seed of [1,2,3,4,5,6,7,8]) for (const d of ['normal','easy'] as const) {
  n++; const st: any = buildStage(STAGE_31, seed, d);
  const sp=(st.zones??[]).filter((z:any)=>z.kind==='spore');
  const cl=(st.zones??[]).filter((z:any)=>z.kind==='dark').flatMap((z:any)=>(z.lights??[]).filter((l:any)=>l.clock));
  const ok = sp.length>0 && cl.some((l:any)=>sp.some((z:any)=>l.x>=z.x0&&l.x<=z.x1)); if (ok) lit++;
  const errC=(st.gen2.errors??[]).filter((e:string)=>/"C[^"]*": hazard #dark@puff/.test(e));
  console.log(`puff ${d} ${seed}: spore ${sp.map((z:any)=>z.x0+'-'+z.x1+'@'+z.baseY).join(',')} clocked ${cl.map((l:any)=>l.x+','+l.y).join(' ')} ${ok?'LIT':'NOT LIT'} C@puff errs ${errC.length}`);
}
console.log(`PUFF COUNTS: ${lit}/${n} rolls: the combine's last landing lit by its puff`);
