/**
 * THE BOTS PLAY LIKE A PERSON (ENG-BOTS1, 12-19): five places where a person passes and the bots (tools/inspect/firsttimer.ts) were
 * rescued, each as a toy in the real engine on a bare world, so a level is never shaped around a bot. Each test is RED on the bots before
 * the fix (base f0aef5788) and GREEN after.
 *   1. a fall into a walled zone (4-9's ring zones): he turns back to the zone's climb, however far behind him, never one past a wall
 *      (backOutStep, backStretch).
 */
import test from 'node:test';
import assert from 'node:assert/strict';
import { FirstTimerRun, FT_ADULT, FT_KID, type FirstTimer } from '../../tools/inspect/firsttimer.ts';
import type { Platform, Vine } from './types.ts';

const Y = 2000;
const block = (id: number, x: number, y: number, width: number, height = 46): Platform => ({ id, x, y, width, height, type: 'solid' }) as Platform;
const trunk = (id: number, x: number, topY: number, bottomY: number): Vine =>
  ({ id, x, topY, bottomY, swaySpeed: 0, swayPhase: 0, vineType: 'tree_climb' }) as unknown as Vine;

/** a bare-world run along `route`, set down at (x, y), told of the leaf (the back-out is a leaf world's skill) */
function run(who: FirstTimer, seed: number, platforms: Platform[], vines: Vine[], route: Array<{ x: number; y: number }>, at: { x: number; y: number }, cap: number) {
  const r = new FirstTimerRun('1-1', seed, who, { route, cap, rescueAfter: 1000 });
  r.sim.bare(platforms, vines);
  (r.e as unknown as { skills: Set<string> }).skills.add('glide');
  (r as unknown as { learned: Set<string> }).learned.add('glide');
  r.sim.stand(at.x, at.y);
  r.prog.relocate(r.sim.p);
  let top = -Infinity;
  const frame = r.sim.frame.bind(r.sim);
  r.sim.frame = (pad) => {
    frame(pad);
    const p = r.sim.p;
    if (p.grounded && Math.abs(p.y - (Y - 270)) < 4) top = Math.max(top, p.x);
  };
  r.play();
  return { r, top };
}

const WHO: Array<[string, FirstTimer]> = [
  ['the adult (Normal)', FT_ADULT],
  ['the kid (Easy)', FT_KID],
];

/**
 * 4-9's ring zone, as laid (ring 5, kid Easy seed 3): the way on runs along the storey 270 px over the zone's floor; a miss sets him down
 * on the floor in front of the zone's pillar (a 270 px wall, past a double), with the zone's only vine 1,800 px BEHIND him; past the
 * pillar, 400 px ahead, another zone's vine he cannot reach. A person turns round, walks back to the vine and climbs it.
 */
const ZONE = {
  platforms: [
    block(1, 0, Y - 270, 1800), block(2, 1950, Y - 270, 950), block(3, 3070, Y - 270, 3000),
    block(4, 900, Y, 2100, 600), block(5, 3000, Y - 270, 70, 900), block(6, 3070, Y, 3000, 600), block(7, 0, Y + 300, 900, 300),
  ],
  vines: [trunk(11, 3300, Y - 270, Y), trunk(10, 1100, Y - 270, Y)],
  route: Array.from({ length: 250 }, (_, i) => ({ x: 100 + i * 24, y: Y - 270 })),
};

for (const [name, who] of WHO) {
  test(`${name}: set down in a walled zone, he turns back to its climb 1,800 px behind him, never the one past the wall`, () => {
    for (const seed of [1, 2]) {
      const { r, top } = run(who, seed, ZONE.platforms, ZONE.vines, ZONE.route, { x: 2900, y: Y }, 60);
      assert.ok(r.backOuts >= 1, `seed ${seed}: never backed out (x ${Math.round(r.sim.p.x)}, ${Math.round(r.sim.p.y)}; stuck ${JSON.stringify(r.stuck)})`);
      assert.ok(top > 3200, `seed ${seed}: never up on the storey past the pillar (furthest up there x ${Math.round(top)}; now ${Math.round(r.sim.p.x)}, ${Math.round(r.sim.p.y)})`);
      assert.equal(r.stuck.filter((s) => s.rescued).length, 0, `seed ${seed}: rescued ${JSON.stringify(r.stuck)}`);
    }
  });
}
