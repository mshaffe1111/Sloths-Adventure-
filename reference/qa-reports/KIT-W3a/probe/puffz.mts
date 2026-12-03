// KIT-W3a box y: the puff check PER ZONE (box t's Suggestion (a): puffc.mts counts a roll LIT when ANY spore zone holds a clocked light,
// so the signature puff brick's own zone hid the combine's). Each spore zone is named by the laid section that holds its middle
// (st.gen2.sections x0/x1, template); LIT = a clocked light (a dark zone's light with a clock) inside the zone's x band.
// Usage: SEEDS=1,..,8 npx tsx <this>
import '../../../../src/game/headlessDom.ts';
import { readied, readyDraft } from '../../../../tools/engine/draft.ts';
import { buildStage } from '../../../../tools/engine/libstage.ts';
import { STAGE_31 } from '../../../../src/game/gen2/worlds/w3.ts';
if (readied !== STAGE_31) readyDraft(STAGE_31);
const per = new Map<string, { lit: number; n: number; unlit: string[] }>();
let rolls = 0;
for (const seed of (process.env.SEEDS ?? '1,2,3,4,5,6,7,8').split(',').map(Number)) for (const d of ['normal', 'easy'] as const) {
  rolls++;
  let st: any;
  try { st = buildStage(STAGE_31, seed, d); } catch (e) { console.log(`PUFFZ ${d} ${seed}: THREW ${(e as Error).message.slice(0, 200)}`); continue; }
  const secs = st.gen2.sections as Array<{ x0: number; x1: number; template: string; node: string }>;
  const sp = (st.zones ?? []).filter((z: any) => z.kind === 'spore');
  const cl = (st.zones ?? []).filter((z: any) => z.kind === 'dark').flatMap((z: any) => (z.lights ?? []).filter((l: any) => l.clock));
  const line: string[] = [];
  for (const z of sp) {
    const mid = (z.x0 + z.x1) / 2;
    const s = secs.find((q) => mid >= q.x0 && mid <= q.x1);
    const owner = s ? s.template : 'NO SECTION';
    const ok = cl.some((l: any) => l.x >= z.x0 && l.x <= z.x1);
    const e = per.get(owner) ?? { lit: 0, n: 0, unlit: [] };
    e.n++; if (ok) e.lit++; else e.unlit.push(`${d[0].toUpperCase()}${seed}`);
    per.set(owner, e);
    line.push(`${owner}(${s?.node ?? '-'}) ${Math.round(z.x0)}-${Math.round(z.x1)}@${Math.round(z.baseY)} ${ok ? 'LIT' : 'NOT LIT'}`);
  }
  console.log(`PUFFZ ${d} ${seed}: ${line.join(' | ') || 'no spore zone'}`);
}
for (const [k, v] of per) console.log(`PUFFZ COUNTS ${k}: ${v.lit}/${v.n} zones lit; not lit: ${v.unlit.join(',') || 'none'}`);
console.log(`PUFFZ ROLLS: ${rolls}`);
