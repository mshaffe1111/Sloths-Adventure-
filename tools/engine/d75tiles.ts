/** 7-5's cracked tiles (DIRECT-63; the lead, 12-24): he is over a tile, stops at every spot behind it and waits for his friends, 20 s. Do they all come over? npx tsx tools/engine/d75tiles.ts [normal|easy]. Exit 1 if one never comes */
import '../../src/game/headlessDom.ts';
import { RealPlay, withFixtureConfig } from '../../src/game/realPlay.ts';
import { DIRECT_LEVELS } from '../../src/game/direct/registry.ts';
import { HALL75_TOY, hall75Layout, MARKS_75 } from '../../src/game/direct/hall75Harness.ts';
import { threadFixtureLevel } from '../../src/game/threadFixtureStage.ts';
import { setDifficulty } from '../../src/game/difficulty.ts';
import { pilot } from './d75pilot.mjs';
/* eslint-disable @typescript-eslint/no-explicit-any */
DIRECT_LEVELS[HALL75_TOY] = { id: HALL75_TOY, layouts: [{ normal: hall75Layout('normal'), easy: hall75Layout('easy') }] }; let never = 0;
for (const s of ['normal', 'easy'] as const) if (!process.argv[2] || process.argv[2] === s) { setDifficulty(s); const M: any = MARKS_75[s];
  for (const [a, b] of M.tiles.slice(4)) { const out: string[] = [];
    for (let off = 10; off <= 130; off += 10) withFixtureConfig(threadFixtureLevel(HALL75_TOY), () => {
      const r: any = new RealPlay(HALL75_TOY, 1), k = r.e.pieces.find((q: any) => q.kind === 'sentry'), go = pilot(M, {}), men = () => k.men.men.filter((m: any) => m.row.comes && m.phase !== 'asleep'); r.safe = false; let since = -1, came = -1;
      for (let f = 0; f < 30 * 180 && came < 0; f++) {
        const w = { x: r.p.x, y: r.p.y, vy: r.p.vy, g: r.p.grounded, heavy: true, doors: k.halls, men: k.men.men.map((m: any) => ({ x: m.x, id: m.row.id, dust: m.row.dust, comes: !!m.row.comes, phase: m.phase, moss: m.moss, given: m.given })) };
        // (as soon as he is down behind it he is set on the spot, and stands)
        if (since < 0 && r.p.grounded && r.p.x > b + 4 && r.p.x < b + 200) { since = f; r.stand(b + off, r.p.y); }
        r.frame(since >= 0 ? {} : go(w)); if (since >= 0 && men().length && men().every((m: any) => m.x > b)) came = f; if (since >= 0 && f - since > 600) break;
      }
      if (came < 0) { never++; out.push(`${off}: NEVER (${men().map((m: any) => Math.round(m.x - a)).join(' ')} from its near end)`); } else out.push(`${off}: ${((came - since) / 30).toFixed(1)}s`);
    });
    console.log(`${s} tile ${a}..${b} (${b - a} px), he stands so many px behind it: ${out.join(', ')}`); }
}
console.log(never ? `NEVER ${never} times` : 'they always come'); process.exit(never ? 1 : 0);
