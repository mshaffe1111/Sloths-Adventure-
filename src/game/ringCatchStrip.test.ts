/**
 * ENG-SPIRECRUMBLE job 3 (spire/ringCatch.ts): the ring-catch check reads a real stage's WHOLE strip, every edge of every ring flown in the
 * real engine, both settings, and a full-speed run-off into a wall he cannot run off (a door's buttress, the stage's end, the exit's ledge
 * past the exit) is no miss. 4-9 is the stage read (its level data is read here, never changed). Before job 3: one turn was read ("no ledge
 * edge" on a real stage), and the whole strip read through a one-turn window gave 13 "never landed" run-offs into such walls
 * (logs/job3-today-kit49-catch.txt). The plant: a ring 1 floor taken out under ring 2, and the check names ring 2's edges over the hole.
 */
import test from 'node:test';
import assert from 'node:assert/strict';
import './headlessDom.ts';
import { RealPlay } from './realPlay.ts';
import { setDifficulty } from './difficulty.ts';
import { ringCatchFaults, ringEdges, flyOff } from './spire/ringCatch.ts';
import type { SpireSpec } from './spire/spire.ts';
import type { Platform } from './types.ts';

const ID = '4-9';

function spec(): SpireSpec {
  const s = new RealPlay(ID, 1).e.currentStage.spire;
  assert.ok(s, `${ID} is a spire stage`);
  return s!;
}

for (const s of ['normal', 'easy'] as const) {
  test(`${ID} ${s}: every edge of every ring on the whole strip, a drop and a full-speed run-off, lands on the ring below or nearer`, () => {
    setDifficulty(s);
    try {
      const S = spec(), make = () => new RealPlay(ID, 1);
      const edges = ringEdges(S, make().e.platforms);
      const faults = ringCatchFaults(S, make);
      // (the walls: run-offs that never left the ground, read again here to name them)
      const walls = edges.flatMap((e) => flyOff(make, e).filter((f) => f.how === 'run' && !f.left).map((f) => `${f.edge.side < 0 ? 'L' : 'R'}${Math.round(f.edge.x)}/r${Math.round((S.ringY - f.edge.y) / S.ringH)}`));
      console.log(`# ${ID} ${s}: ${edges.length} edges on ${new Set(edges.map((e) => e.y)).size} rings, ${edges.length * 2} flights, faults ${faults.length}; run-offs into a wall (not counted, their drops checked): ${walls.length} ${walls.join(' ')}`);
      assert.ok(edges.length > 20, `the whole strip is read (${edges.length} edges)`);
      assert.deepEqual(faults, []);
    } finally {
      setDifficulty('normal');
    }
  });
}

test(`PLANT: on ${ID}, a ring 1 floor taken out under ring 2: the check names ring 2's edges over the hole`, () => {
  setDifficulty('normal');
  const S = spec(), y1 = S.ringY - S.ringH, y2 = S.ringY - 2 * S.ringH;
  const probe = new RealPlay(ID, 1);
  // (the first ring 2 edge with a ring 1 floor under it: that floor goes)
  const e2 = ringEdges(S, probe.e.platforms).filter((e) => e.y === y2);
  const under = (x: number) => (probe.e.platforms as Platform[]).find((p) => p.y === y1 && p.x < x && p.x + p.width > x);
  const edge = e2.find((e) => under(e.x + e.side * 60));
  assert.ok(edge, 'a ring 2 edge over ring 1');
  const gone = under(edge!.x + edge!.side * 60)!;
  const make = () => {
    const r = new RealPlay(ID, 1);
    const i = (r.e.platforms as Platform[]).findIndex((p) => p.x === gone.x && p.y === gone.y && p.width === gone.width);
    r.e.platforms.splice(i, 1);
    return r;
  };
  const faults = ringCatchFaults(S, make);
  console.log(`# planted: ring 1 x ${gone.x}..${gone.x + gone.width} out: ${faults.length} faults, e.g. "${faults[0]}"`);
  assert.ok(faults.some((f) => f.includes(`at x ${Math.round(edge!.x)} (ring 2`) && /past the ring below|fell past/.test(f)), faults.join(' | '));
});
