/**
 * ENG-LAND31-a job (3): darkBots.test.ts #27 (:756, the noLevelRead plant, R-165.637) searched BY ITS SHAPE over any child Normal roll
 * range, with the test's OWN watcher: lipRun and the lipShape loop body are copied from src/game/gen2/darkBots.test.ts unchanged (same
 * bot, same cap 240, same dotSetting, same 2 px / 40 px read window, same 4 px / 60 px stand window, same toy row via onDarkToy).
 * Unlike the test it does not stop at the first hit: it prints every roll's verdict, so the first hit in 1-100 and every other is seen.
 * usage: npx tsx reference/qa-reports/ENG-LAND31-a/lipSearch.mts <from> <to>
 */
import '../../../src/game/headlessDom.ts';
import { readied, readyDraft } from '../../../tools/engine/draft.ts';
import { onDarkToy } from '../../../src/game/gen2/darkHarness.ts';

const DRAFT = '3-1';
type LipAt = { x: number; y: number };
async function lipRun(roll: number, noLevelRead: boolean, at: LipAt[]) {
  if (readied !== DRAFT) readyDraft(DRAFT);
  const { firstTimer } = await import('../../../tools/inspect/firsttimer.ts');
  const { CAST_BOTS } = await import('../../../tools/inspect/castBots.ts');
  const reads = new Map<number, string>();
  const r = firstTimer(DRAFT, roll, { ...CAST_BOTS.child.normal!, noLevelRead }, { cap: 240, dotSetting: true, onFrame(sim, b) {
    const p = sim.p;
    if (!p.grounded) return;
    at.forEach((q, i) => {
      if (reads.has(i) || Math.abs(p.y - q.y) > 2 || Math.abs(p.x - q.x) > 40) return;
      const bot = b as unknown as { jumpFor(p: unknown, dir: number, here: unknown): string; floorAt(x: number, y: number, d: number): unknown };
      reads.set(i, bot.jumpFor(p, p.facing < 0 ? -1 : 1, bot.floorAt(p.x, p.y, 6)));
    });
  } });
  const near = (q: LipAt) => r.stuck.filter((s) => s.dip !== null && Math.abs(s.y - q.y) < 4 && Math.abs(s.x - q.x) < 60);
  return { r, reads, near };
}

const from = Number(process.argv[2] ?? 1), to = Number(process.argv[3] ?? 40);
if (!(from >= 1 && to >= from)) { console.log('BAD RANGE'); process.exit(1); }
console.log(`lipSearch child Normal rolls ${from}-${to} (${to - from + 1} rolls)`);
await onDarkToy(async () => {
  let hits = 0;
  for (let roll = from; roll <= to; roll++) {
    const t0 = Date.now();
    const first = await lipRun(roll, true, []);
    const at: LipAt[] = first.r.stuck.filter((s) => s.dip !== null).map((s) => ({ x: s.x, y: s.y }));
    if (!at.length) { console.log(`roll ${roll}: planted stands in no dip (${Date.now() - t0} ms)`); continue; }
    const plain = await lipRun(roll, false, at);
    const keep = at.map((q, i) => ({ q, i })).filter(({ q, i }) => plain.near(q).length === 0 && plain.reads.get(i) === 'single');
    const why = at.map((q, i) => `(${q.x | 0},${q.y | 0}) plain read ${plain.reads.get(i) ?? 'none'} stand ${plain.near(q).length}`).join('; ');
    if (!keep.length) { console.log(`roll ${roll}: ${at.length} planted dip stand(s), none kept: ${why} (${Date.now() - t0} ms)`); continue; }
    const planted = await lipRun(roll, true, keep.map((k) => k.q));
    let hit = false;
    for (let j = 0; j < keep.length; j++) {
      const stand = planted.near(keep[j].q);
      const ok = planted.reads.get(j) === 'double' && stand.length > 0;
      console.log(`roll ${roll}: kept (${keep[j].q.x | 0},${keep[j].q.y | 0}) planted read ${planted.reads.get(j) ?? 'none'} stand ${JSON.stringify(stand.map((s) => s.what))} plain ${plain.reads.get(keep[j].i)} => ${ok ? 'HIT' : 'no'}`);
      if (ok) hit = true;
    }
    if (hit) hits++;
    console.log(`roll ${roll}: ${hit ? 'HIT' : 'no hit'} (${Date.now() - t0} ms)`);
  }
  console.log(`DONE rolls ${from}-${to}: ${hits} roll(s) with the shape`);
});
