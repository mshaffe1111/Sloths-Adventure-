// ENG-MAIN31-a: one roll of 3-1's draft row on the engine line, dumped part by part (platforms, vines, errors, the tower's catches) so
// two trees' rolls can be diffed. Usage: GEN2_DRAFT=3-1 SEED=2 SETTING=easy npx tsx <this>
import '../../../../src/game/headlessDom.ts';
import { readied, readyDraft } from '../../../../tools/engine/draft.ts';
import { buildStage } from '../../../../tools/engine/libstage.ts';
if (readied !== '3-1') readyDraft('3-1');
const st: any = buildStage('3-1', Number(process.env.SEED ?? 2), (process.env.SETTING ?? 'easy') as 'easy' | 'normal');
const R = (n: number) => Math.round(n);
console.log(`errors: ${JSON.stringify(st.gen2.errors ?? [])}`);
for (const p of st.platforms) console.log(`P ${p.id} ${p.type} x ${R(p.x)}-${R(p.x + p.width)} y ${R(p.y)} h ${R(p.height)}${p.pit ? ' pit ' + p.pit : ''}`);
for (const v of st.vines ?? []) console.log(`V ${v.id} ${v.vineType} x ${R(v.x)} ${R(v.topY)}-${R(v.bottomY)}`);
for (const z of st.zones ?? []) console.log(`Z ${z.type} x ${R(z.x)} y ${R(z.y)} w ${R(z.width ?? 0)} h ${R(z.height ?? 0)}`);
