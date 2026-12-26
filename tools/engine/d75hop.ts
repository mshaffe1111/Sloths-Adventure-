/** THE CHILD WHO DOES NOT STAND STILL at a shut door of 7-5 (READ-1's find, 12-24; the lead: "each friend forgotten, out within 15 s"): he forgot a friend, and at the door he hops against it, punches, or
 *  wanders to and fro. How long from his coming to the plate till the door opens?   npx tsx tools/engine/d75hop.ts [normal|easy]     exit 1 if any takes over 15 s */
import '../../src/game/headlessDom.ts';
import { RealPlay, withFixtureConfig } from '../../src/game/realPlay.ts';
import { DIRECT_LEVELS } from '../../src/game/direct/registry.ts';
import { HALL75_TOY, hall75Layout, MARKS_75 } from '../../src/game/direct/hall75Harness.ts';
import { threadFixtureLevel } from '../../src/game/threadFixtureStage.ts';
import { setDifficulty } from '../../src/game/difficulty.ts';
import { pilot } from './d75pilot.mjs';
/* eslint-disable @typescript-eslint/no-explicit-any */
DIRECT_LEVELS[HALL75_TOY] = { id: HALL75_TOY, layouts: [{ normal: hall75Layout('normal'), easy: hall75Layout('easy') }] };
const ids = ['first', 'second', 'third']; let bad = 0;
/** what he does with the seconds at the door: t since he came, x from the plate's left edge */
const WAYS: Record<string, (t: number, x: number) => any> = {
  stands: () => ({}),
  'hops at it': (t) => ({ right: true, jump: t % 0.9 < 0.2, press: t % 0.9 < 1 / 30 }),
  punches: (t) => ({ right: true, punch: t % 0.7 < 1 / 30 }),
  // (to and fro over the floor there, never as far back as the hole behind the door)
  wanders: (() => { let d = -1; return (t: number, x: number) => { if (x < -90) d = 1; else if (x > 30 && d > 0) d = -1; return { left: d < 0, right: d > 0, jump: t % 1.1 < 0.2, press: t % 1.1 < 1 / 30 }; }; })(),
};
for (const s of ['normal', 'easy'] as const) if (!process.argv[2] || process.argv[2] === s) { setDifficulty(s); const M: any = MARKS_75[s];
  for (const [name, does] of Object.entries(WAYS)) for (let mask = 1; mask < 8; mask++) withFixtureConfig(threadFixtureLevel(HALL75_TOY), () => {
    const missed = ids.filter((_, i) => mask & (1 << i)), r: any = new RealPlay(HALL75_TOY, 1), k = r.e.pieces.find((q: any) => q.kind === 'sentry'), go = pilot(M, { looks: 3, knocks: ids.filter((q) => !missed.includes(q)) } as any); r.safe = false;
    let T = 0, out = false; const came: number[] = [], took: number[] = [];
    while (T < 330 && !out) {
      const w = { x: r.p.x, y: r.p.y, vy: r.p.vy, g: r.p.grounded, heavy: true, doors: k.halls, men: k.men.men.map((m: any) => ({ x: m.x, id: m.row.id, dust: m.row.dust, comes: !!m.row.comes, phase: m.phase, moss: m.moss, given: m.given })) };
      const i = M.doors.findIndex((d: any, j: number) => !k.halls[j].open && r.p.x > d.plate.x0 - 5 && r.p.x < d.door); if (i >= 0 && came[i] === undefined) came[i] = T;
      const at = came.findIndex((c, j) => c !== undefined && took[j] === undefined), pad = go(w);
      r.frame(at >= 0 ? does(T - came[at], r.p.x - M.doors[at].plate.x0) : pad); T += 1 / 30;
      if (at >= 0 && k.halls[at].open) took[at] = T - came[at];
      out = Math.abs(r.p.x - M.exit.x) < 60 && Math.abs(r.p.y - M.exit.floor) < 8;
    }
    // (a door is his friends' first of all: whoever was missed at an earlier one is with him at the next)
    const long = [0, 1, 2].filter((i) => !(took[i] <= 15)); if (long.length || !out) bad++;
    console.log(`${s}, ${name}, forgets ${missed.join(' and ')}: door ${[0, 1, 2].map((i) => (came[i] === undefined ? '-' : took[i] === undefined ? 'NEVER' : took[i].toFixed(1))).join(' / ')} s; ${out ? `out in ${T.toFixed(0)} s` : `NOT OUT, x ${Math.round(r.p.x)}`}${long.length ? '   <<' : ''}`);
  });
}
console.log(bad ? `${bad} plays with a door over 15 s, or not out` : 'every door within 15 s'); process.exit(bad ? 1 : 0);
