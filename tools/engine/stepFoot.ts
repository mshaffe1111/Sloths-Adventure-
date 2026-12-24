/**
 * THE FOOT OF A STEP, READ FROM THE GROUND'S OWN OUTLINES (ENG-STEPFOOT, 2026-12-22): at each place a higher bank's end stands on a lower
 * floor, the units between the bank's soil and the floor's line that neither the floor's earth nor its lip's solid band covers: the
 * backdrop shows there. Read from what drawGround paints (protoArt.ts bankOpen, soilOutline; groundPaint.ts lipShadeRows), so no browser
 * is needed; tools/engine/stepfoot.mjs counts the same in painted pixels.
 *   npx tsx tools/engine/stepFoot.ts [--slice i/n]     every shipped stage, layout 1 and 2, both settings: which show it, how many feet
 */
import '../../src/game/headlessDom.ts';
import { bankOpen, groundBanks, groundCeilings, insideOutline, setGroundLook, setGroundStacks, setKitWorld, soilOutline, stepDownTo, STEP_MEET, type BankOpen } from '../../src/game/protoArt.ts';
import { lipShadeRows } from '../../src/game/groundPaint.ts';
import type { Platform } from '../../src/game/types.ts';

export interface Foot { x: number; y: number; h: number; side: 'l' | 'r'; open: number }
/** every foot of a step of `min` or more: how many square units of it are open. `plant` spoils a floor's outline, to prove the check */
export function stepFeet(w: number, banks: readonly Platform[], min = 60, plant?: (o: BankOpen) => BankOpen): Foot[] {
  setKitWorld(w);
  const cs = groundCeilings(banks, banks), out: Foot[] = [];
  for (const q of banks) for (const side of ['l', 'r'] as const) {
    const right = side === 'r', at = stepDownTo(q, banks, side);
    if (q.soil || q.pit === 'hurt' || at === undefined || at - q.y < min) continue;
    const x = right ? q.x + q.width : q.x;
    const p = banks.find((o) => o !== q && o.y === at && !o.soil && o.pit !== 'hurt' && Math.abs(right ? o.x - x : o.x + o.width - x) <= STEP_MEET);
    const hq = bankOpen(q, banks, undefined, cs), hp = p && bankOpen(p, banks, undefined, cs);
    // (a side that is closed runs straight down: no face, no notch)
    if (!p || !hq || !hp || !(right ? hq.open.right : hq.open.left)) continue;
    const open = plant ? plant(hp.open) : hp.open;
    const deep = p.y + 400, upper = soilOutline(w, q, hq.open, deep).pts, floor = soilOutline(w, p, open, deep).pts;
    const solid = lipShadeRows(w, p.y)![1], run = (right ? open.underL : open.underR) ?? 0;
    let n = 0;
    // (each foot has its own half of a narrow bank; read every 3 units across and 3 down, in from the end to the bank's own soil. Under
    //  a bank hung over open space, from its bottom down, there is air and no foot)
    if (hq.open.underside && q.y + q.height - 30 < p.y + 50) continue;
    for (let y = p.y + 1.5; y < p.y + 50; y += 3) for (let k = 0.5; k < Math.min(140, q.width / 2); k += 3) {
      const X = right ? x - k : x + k;
      if (insideOutline(upper, X, y)) break;
      if (insideOutline(floor, X, y)) continue;
      if (k <= run && y < solid - 1) continue;
      n += 9;
    }
    out.push({ x, y: p.y, h: at - q.y, side, open: n });
  }
  return out;
}

if (process.argv[1]?.endsWith('stepFoot.ts')) {
  const { generateAllLevels } = await import('../../src/game/worldsData.ts');
  const { generateStage, setLayoutVariant } = await import('../../src/game/stageGenerator.ts');
  const { easyStage } = await import('../../src/game/easyMode.ts');
  const { withGoals } = await import('../../src/game/goals.ts');
  const { stackZonesOf } = await import('../../src/game/groundStack.ts');
  const [i, n] = (process.argv[process.argv.indexOf('--slice') + 1] ?? '').match(/^(\d+)\/(\d+)$/)?.slice(1).map(Number) ?? [1, 1];
  const levels = generateAllLevels().filter((c) => !c.secret);
  let feet = 0, bad = 0, seen = 0;
  for (const c of levels.filter((_c, k) => k % n === i - 1)) {
    let most = 0, total = 0, worst: Foot | undefined, builds = 0;
    for (const setting of ['normal', 'easy'] as const) for (const v of [1, 2]) {
      setLayoutVariant(v);
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      const built = withGoals(generateStage({ ...c, unlocked: true }, setting)) as any, st = setting === 'easy' ? easyStage(built) : built;
      setLayoutVariant(null);
      builds++;
      if (st.groundLook === 'bough') continue;
      setKitWorld(c.worldIndex); setGroundLook(st.groundLook); setGroundStacks(stackZonesOf(st.gen2?.tower?.legs), st.rivers);
      const all = stepFeet(c.worldIndex, groundBanks(st.platforms)), open = all.filter((f) => f.open > 0);
      feet += all.length; total = Math.max(total, all.length);
      if (open.length > most) most = open.length;
      for (const f of open) if (!worst || f.open > worst.open) worst = f;
    }
    seen++;
    if (most) { bad++; console.log(`OPEN ${c.id}: ${most} feet of ${total} on its worst build; largest at x ${Math.round(worst!.x)} y ${Math.round(worst!.y)}, step ${Math.round(worst!.h)}, ${worst!.open} sq units`); }
  }
  console.log(`stepFoot: ${seen} stages, ${feet} feet, bad ${bad}`);
  process.exit(bad ? 1 : 0);
}
