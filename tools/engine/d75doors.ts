/** 7-5's three doors (DIRECT-63): Pokey comes with his friends and stops at every spot before a door, and waits there. Does it open, and after how long? npx tsx tools/engine/d75doors.ts [--setting easy] */
import '../../src/game/headlessDom.ts';
import { RealPlay, withFixtureConfig } from '../../src/game/realPlay.ts';
import { DIRECT_LEVELS } from '../../src/game/direct/registry.ts';
import { HALL75_TOY, hall75Layout, MARKS_75 } from '../../src/game/direct/hall75Harness.ts';
import { threadFixtureLevel } from '../../src/game/threadFixtureStage.ts';
import { setDifficulty } from '../../src/game/difficulty.ts';
import { pilot } from './d75pilot.mjs';
/* eslint-disable @typescript-eslint/no-explicit-any */
const s = process.argv.includes('easy') ? 'easy' as const : 'normal' as const, M: any = MARKS_75[s];
DIRECT_LEVELS[HALL75_TOY] = { id: HALL75_TOY, layouts: [{ normal: hall75Layout('normal'), easy: hall75Layout('easy') }] }; setDifficulty(s);
for (const [i, d] of M.doors.entries()) {
  const out: string[] = []; let shut = 0;
  for (let off = -60; off <= d.door - d.plate.x0 - 20; off += 6) withFixtureConfig(threadFixtureLevel(HALL75_TOY), () => {
    const r: any = new RealPlay(HALL75_TOY, 1), k = r.e.pieces.find((q: any) => q.kind === 'sentry'), go = pilot(M, {}), at = d.plate.x0 + off; let since = -1, open = -1;
    for (let f = 0; f < 30 * 160 && open < 0; f++) {
      const w = { x: r.p.x, y: r.p.y, vy: r.p.vy, g: r.p.grounded, heavy: true, doors: k.halls, men: k.men.men.map((m: any) => ({ x: m.x, id: m.row.id, dust: m.row.dust, comes: !!m.row.comes, phase: m.phase, moss: m.moss, given: m.given })) };
      // (there he lets go, a slide of some px before; and stands for 25 s)
      const there = since >= 0 || (r.p.grounded && r.p.x > at - 14 && r.p.x < d.door + 40 && k.halls.slice(0, i).every((h: any) => h.open));
      if (there && since < 0) since = f;
      r.frame(there ? {} : go(w)); if (k.halls[i].open) open = f; if (since >= 0 && f - since > 750) break;
    }
    const his = Math.round(r.p.x - d.plate.x0); if (open < 0) { shut++; out.push(`${his}: SHUT (friends ${k.men.men.filter((m: any) => m.row.comes && m.phase !== 'asleep').map((m: any) => `${Math.round(m.x - d.plate.x0)}${m.stands ? '*' : ''}`).join(' ')})`); } else out.push(`${his}: ${((open - since) / 30).toFixed(1)}s`);
  });
  console.log(`${s} door for ${d.wants}, plate ${d.plate.x1 - d.plate.x0} px, he stands at (px from its left end): ${out.join(', ')}\n   shut for good at ${shut} of ${out.length}`);
}
