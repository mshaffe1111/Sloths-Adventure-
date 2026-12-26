/** 7-5 for whoever forgets a friend (DIRECT-63; the lead, 12-23: "no level of ours may hold a player who has done nothing wrong"): every one, two and all three of his friends left asleep, and he runs
 *  on to the door. Does he get out of the level? npx tsx tools/engine/d75missed.ts [normal|easy]. Exit 1 if he is ever held */
import '../../src/game/headlessDom.ts';
import { RealPlay, withFixtureConfig } from '../../src/game/realPlay.ts';
import { DIRECT_LEVELS } from '../../src/game/direct/registry.ts';
import { HALL75_TOY, hall75Layout, MARKS_75 } from '../../src/game/direct/hall75Harness.ts';
import { threadFixtureLevel } from '../../src/game/threadFixtureStage.ts';
import { setDifficulty } from '../../src/game/difficulty.ts';
import { pilot } from './d75pilot.mjs';
/* eslint-disable @typescript-eslint/no-explicit-any */
DIRECT_LEVELS[HALL75_TOY] = { id: HALL75_TOY, layouts: [{ normal: hall75Layout('normal'), easy: hall75Layout('easy') }] };
const ids = ['first', 'second', 'third']; let held = 0;
for (const s of ['normal', 'easy'] as const) if (!process.argv[2] || process.argv[2] === s) { setDifficulty(s); const M: any = MARKS_75[s];
  for (let mask = 1; mask < 8; mask++) withFixtureConfig(threadFixtureLevel(HALL75_TOY), () => {
    const missed = ids.filter((_, i) => mask & (1 << i)), r: any = new RealPlay(HALL75_TOY, 1), k = r.e.pieces.find((q: any) => q.kind === 'sentry'), go = pilot(M, { looks: 3, knocks: ids.filter((q) => !missed.includes(q)) } as any); r.safe = false;
    let T = 0, out = false, still = 0, most = 0, at = 0; const opened: string[] = [];
    while (T < 300 && !out && still < 45) {
      const w = { x: r.p.x, y: r.p.y, vy: r.p.vy, g: r.p.grounded, heavy: true, doors: k.halls, men: k.men.men.map((m: any) => ({ x: m.x, id: m.row.id, dust: m.row.dust, comes: !!m.row.comes, phase: m.phase, moss: m.moss, given: m.given })) }, x0 = r.p.x;
      r.frame(go(w)); T += 1 / 30; still = Math.abs(r.p.x - x0) < 0.5 && r.p.grounded ? still + 1 / 30 : 0; if (still > most) { most = still; at = r.p.x; }
      k.halls.forEach((h: any, i: number) => { if (h.open && !opened[i]) opened[i] = `${T.toFixed(0)}s`; }); out = Math.abs(r.p.x - M.exit.x) < 60 && Math.abs(r.p.y - M.exit.floor) < 8;
    }
    if (!out) held++;
    console.log(`${s}, forgets ${missed.join(' and ')}: ${out ? `OUT in ${T.toFixed(0)} s` : `HELD at x ${Math.round(r.p.x)}, door ${M.doors.findIndex((d: any) => d.door > r.p.x) + 1}`}; doors opened at ${[0, 1, 2].map((i) => opened[i] ?? 'never').join(', ')}; stood ${most.toFixed(1)} s at the most (x ${Math.round(at)}); goodbye ${k.log.some((q: any) => q.what === 'goodbye') ? 'yes' : 'no'}`);
  });
}
console.log(held ? `HELD ${held} times` : 'never held'); process.exit(held ? 1 : 0);
