/**
 * 8-3: WHO IS PROMISED A CATCH AND GIVEN UP BEFORE IT (ENG-BOTS2). troopPiece.ts gives a flight up as "past every hand" once he falls faster than 900 px/s; the reckoning that lifts her hands (troop.ts flown) knows no such
 * limit. For everybody, at every moment of the swing and at every lean: she who may catch him would (hurl), or he would come down on the old one's bough, and whether he is given up before that.   npx tsx tools/inspect/tooFast83.ts
 */
import '../../src/game/headlessDom.ts';
import { troopLevelLayout } from '../../src/game/direct/troopHarness.ts';
import { HANG_DROP } from '../../src/game/rope.ts';
import { flyStep, hurl, onward, TROOP, type MonkeyRow } from '../../src/game/troop.ts';
const LIMIT = 900;
for (const s of ['normal', 'easy'] as const) {
  const rows = (troopLevelLayout(s).beats.find((b) => b.troop) as unknown as { troop: { monkeys: MonkeyRow[] } }).troop.monkeys; console.log(s);
  rows.forEach((m, i) => {
    if (m.back || m.sits || m.chain) return; const on = onward(rows, i).filter((k) => !rows[k].back), out: string[] = []; let any = false;
    for (const lean of [0, 0.25, 0.5, 0.75, 1]) {
      let good = 0, killed = 0;
      for (let k = 0; k < 360; k++) {
        const q = hurl(rows, i, (k / 360) * Math.PI * 2, lean, 0); if (!on.includes(q.by)) continue; good++;
        const f = { ...q.fly }; let dead = false; for (let t = 0; t < 2; t += 1 / 60) { flyStep(f, 1 / 60); const h = rows[q.by]; if (h.sits ? f.vy > 0 && f.y + HANG_DROP >= h.y && Math.abs(f.x - h.x) < h.sits + 40 : Math.hypot(f.x - h.x, f.y - h.y - TROOP.L) < TROOP.reach) break; if (f.vy > LIMIT) { dead = true; break; } } if (dead) killed++;
      }
      if (killed) any = true; out.push(`lean ${lean}: ${good ? `${killed} of ${good}` : '-'}`);
    }
    if (any) { const f = on[0]; console.log(`  thrown by ${i + 1} (to ${on.map((k) => k + 1).join(', ')}, ${rows[f].x - m.x} px across, ${rows[f].y - m.y} px lower${rows[f].sits ? ', an old one on her bough' : ''}): given up ${out.join(' | ')}`); }
  });
}
