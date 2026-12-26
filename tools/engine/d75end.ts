/** 7-5's LAST STEPS AS THEY ARE REALLY PLAYED (DIRECT-63; the lead, 12-24): whole engine plays; he lands on the slab over his friends and stands there 4 s as he landed, or runs on at once. Do they say goodbye while he
 *  stands there, how long after his landing, and which way does he look?   npx tsx tools/engine/d75end.ts [--n 12]     exit 1 if whoever stands there is not said goodbye to while he stands (as he turns to go is too late) */
import '../../src/game/headlessDom.ts';
import { RealPlay, withFixtureConfig } from '../../src/game/realPlay.ts';
import { DIRECT_LEVELS } from '../../src/game/direct/registry.ts';
import { HALL75_TOY, hall75Layout, MARKS_75 } from '../../src/game/direct/hall75Harness.ts';
import { threadFixtureLevel } from '../../src/game/threadFixtureStage.ts';
import { setDifficulty } from '../../src/game/difficulty.ts';
import { pilot } from './d75pilot.mjs';
/* eslint-disable @typescript-eslint/no-explicit-any */
DIRECT_LEVELS[HALL75_TOY] = { id: HALL75_TOY, layouts: [{ normal: hall75Layout('normal'), easy: hall75Layout('easy') }] };
const i0 = process.argv.indexOf('--n'), n = Number(i0 > 0 ? process.argv[i0 + 1] : 12); let bad = 0;
for (const s of ['normal', 'easy'] as const) for (const looks of [4, 0]) { setDifficulty(s); const M: any = MARKS_75[s]; let out = 0, there = 0, ever = 0; const after: number[] = [], miss: string[] = [], faces = { left: 0, right: 0 };
  for (let k = 0; k < n; k++) withFixtureConfig(threadFixtureLevel(HALL75_TOY), () => {
    let seed = 7 + k * 13; const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647, r: any = new RealPlay(HALL75_TOY, 1), q = r.e.pieces.find((z: any) => z.kind === 'sentry'), go = pilot(M, { looks, sloppy: 0.06, rnd } as any); r.safe = false; let T = 0, done = false, land = -1, left = -1, at = 0, said = -1;
    while (T < 260 && !done) {
      r.frame(go({ x: r.p.x, y: r.p.y, vy: r.p.vy, g: r.p.grounded, heavy: true, doors: q.halls, men: q.men.men.map((m: any) => ({ x: m.x, id: m.row.id, dust: m.row.dust, comes: !!m.row.comes, phase: m.phase, moss: m.moss, given: m.given })) })); T += 1 / 30;
      const on = r.p.grounded && Math.abs(r.p.y - (1000 - 215)) < 3 && r.p.x < M.sill - 70 && r.p.x > M.sill - 320; if (on && land < 0) { land = T; at = Math.round(r.p.x - M.sill); faces[r.p.facing < 0 ? 'left' : 'right']++; } if (land > 0 && left < 0 && !on) left = T;
      if (said < 0 && q.log.some((e: any) => e.what === 'goodbye')) said = T; done = Math.abs(r.p.x - M.exit.x) < 60 && Math.abs(r.p.y - M.exit.floor) < 8;
    }
    if (done) out++; if (said > 0) ever++; if (land > 0 && said > 0 && (looks ? said < land + looks - 0.05 : left < 0 || said <= left)) { there++; after.push(said - land); } else miss.push(`${at}`);
  });
  if (looks && there < out) bad++; after.sort((a, b) => a - b);
  console.log(`${s}, ${looks ? 'he lands and stands 4 s' : 'he runs on at once'}: out ${out} of ${n}; landed looking left ${faces.left}, right ${faces.right}; goodbye while he ${looks ? 'stands there' : 'is on that slab'} ${there}, at any time ${ever}${after.length ? `; half of them ${after[after.length >> 1].toFixed(1)} s after he lands, the last ${after.at(-1)!.toFixed(1)}` : ''}${miss.length ? `; not there, landed at ${miss.join(' ')}` : ''}`);
}
process.exit(bad ? 1 : 0);
