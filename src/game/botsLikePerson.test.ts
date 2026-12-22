/**
 * THE BOTS PLAY LIKE A PERSON (ENG-BOTS1, 12-19): five places where a person passes and the bots (tools/inspect/firsttimer.ts) were
 * rescued, each as a toy in the real engine on a bare world, so a level is never shaped around a bot. Each test is RED on the bots before
 * the fix (base f0aef5788) and GREEN after.
 *   1. a fall into a walled zone (4-9's ring zones): he turns back to the zone's climb, however far behind him, never one past a wall
 *      (backOutStep, backStretch).
 *   2-3. a long vine caught in the AIR (4-7's 1,800 px catch vines): his place on the way follows him up it, and at its top he steps on
 *      to the way, never jumping back off it toward the lip he was thrown from (followVine).
 *   4. a crumble: he never stands a beat on one (the pad pause, padPause), as on 4-9's crumbling ledge at a vine's top.
 *   5. a horn lookout's veils (4-8's floor V): in a veil he waits at its far side, and he holds the stick across a dash (hidePlan, rhythm).
 *   6. crumbling stepping stones (4-9's ring 2), told of the leaf: he lets the leaf go over the stone he lands on (leafDrop).
 *   7. a moss run's dip before its lip (4-7's last run): riding it forward is never a fall back (mossRide). On a line with no moss in the
 *      engine (moss is 4-7's piece) the toy has nothing to ride and is skipped.
 *   8. (ENG-BOTS2) backing out by a climb whose ledge stands on the side he walked back from (the tower's moves toy, 4-9): he leans to that
 *      ledge as he climbs and tops out on it the first time, never off the climb's far side (backOutStep).
 *   9. (ENG-BOTS2) a still spot across a gap (4-9's frond ledge): he jumps the gap to it, never walks at it over the lip (stillPlan, gapTo).
 *   10. (ENG-BOTS2) a press still on its way as he runs off a stone's end: the leaf never flicks first, so his single stays a single.
 *   11. (ENG-BOTS2) a gap missed short is tried with more, whatever spot he pressed from (missSide): 4-9's glide gap.
 */
import test from 'node:test';
import assert from 'node:assert/strict';
import './headlessDom.ts';
import { castRun } from '../../tools/inspect/castBots.ts';
import { RealPlay, withFixtureConfig } from './realPlay.ts';
import { LEAF_TEACH } from './direct/leafHarness.ts';
import { threadFixtureLevel } from './threadFixtureStage.ts';
import { DIRECT_LEVELS } from './direct/registry.ts';
import { HORN_LOOK_TOY, hornLookToyLayout } from './direct/hornLookHarness.ts';
import type { Setting } from './direct/lay.ts';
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

/**
 * The tower's moves toy, ring 3 under ring 4 (spireMovesHarness.ts), and 4-9's x 27,750: a miss sets him down on the floor under the way
 * on, and the only climb back up stands just before the START of the ledge over him, nothing on its other side. He walks back to it from
 * the ledge's side; a stick still held that way at the top vaults him off the far side, back to its foot (ENG-BOTS2: three times, rescued).
 */
const FAR_SIDE = (mirror: boolean) => {
  const W = 4000, m = (x: number, w = 0) => (mirror ? W - x - w : x);
  return {
    platforms: [block(1, 0, Y, W, 600), block(2, m(1120, 2400), Y - 270, 2400)],
    vines: [trunk(10, m(1100), Y - 270, Y)],
    route: [
      ...Array.from({ length: 30 }, (_, i) => ({ x: m(380 + i * 24), y: Y })), ...Array.from({ length: 11 }, (_, i) => ({ x: m(1100), y: Y - 24 * (i + 1) })),
      ...Array.from({ length: 98 }, (_, i) => ({ x: m(1124 + i * 24), y: Y - 270 })),
    ],
    from: m(1900), way: mirror ? -1 : 1, climb: m(1100),
  };
};
for (const [name, who] of WHO) for (const mirror of [false, true]) {
  test(`${name}: backing out by a climb whose ledge is on the side he came from (${mirror ? 'left' : 'right'}), he tops out on the ledge the first time`, () => {
    for (const seed of [1, 2, 3, 4]) {
      const T = FAR_SIDE(mirror);
      const r = new FirstTimerRun('1-1', seed, who, { route: T.route, cap: 14, rescueAfter: 1000 });
      r.sim.bare(T.platforms, T.vines);
      (r.e as unknown as { skills: Set<string> }).skills.add('glide');
      (r as unknown as { learned: Set<string> }).learned.add('glide');
      r.sim.stand(T.from, Y);
      // (his place on the way: the ledge over him, where he fell from)
      r.prog.cur = r.prog.hi = r.prog.best = T.route.findIndex((q) => q.y === Y - 270 && Math.abs(q.x - T.from) <= 12);
      let climbs = 0, was = false, wrong = 0;
      const frame = r.sim.frame.bind(r.sim);
      r.sim.frame = (pad) => {
        frame(pad);
        const p = r.sim.p;
        if (p.climbing && !was) climbs++;
        was = !!p.climbing;
        if (climbs && !p.climbing && (p.x - T.climb) * T.way < -8) wrong++;
      };
      r.play();
      const at = `x ${Math.round(r.sim.p.x)}, ${Math.round(r.sim.p.y)}; stuck ${JSON.stringify(r.stuck)}`;
      assert.equal(wrong, 0, `seed ${seed}: ${wrong} frames off the climb's far side (${climbs} climbs; ${at})`);
      assert.equal(climbs, 1, `seed ${seed}: ${climbs} climbs (${at})`);
      assert.equal(r.backOuts, 1, `seed ${seed}: ${r.backOuts} back-outs (${at})`);
      assert.equal(r.stuck.filter((q) => q.rescued).length, 0, `seed ${seed}: rescued (${at})`);
    }
  });
}

/**
 * 4-9's frond ledge, as laid (x 5,320-5,600): the storey ends, a 120 px gap, then the ledge a frond grows from, its spot's middle 220 px
 * past his take-off; a zone's floor 270 px under the gap with a climb back up. The spot in reach of his eye across the gap, he walked at it
 * straight off the lip, the jump he had decided on never pressed, and again after each climb back out (kid Normal 10, rescued). ENG-BOTS2
 */
const spotGapRow = (): ReturnType<typeof hornLookToyLayout> => ({
  width: 3000, height: 1500, spawn: { x: 160, floor: 700 }, exit: { x: 2800, floor: 700 },
  beats: [{
    name: 'the frond over the gap', x0: 0, x1: 3000,
    floors: [
      { x0: 0, x1: 1000, y: 700, style: 'moss_stone', thin: 46 }, { x0: 1120, x1: 1280, y: 700, style: 'moss_stone', thin: 46 }, { x0: 1800, x1: 3000, y: 700, style: 'moss_stone', thin: 46 },
      { x0: 0, x1: 3000, y: 970, style: 'moss_stone' },
    ],
    says: [{ x: 220, text: LEAF_TEACH, teach: true }],
    climbs: [{ x: 800, top: 700, bottom: 970 }],
    patience: [{ id: 'frond', kind: 'frond', x0: 1160, x1: 1280, floor: 700, fill: 2.5, span: 520, dir: 1 }],
  }],
}) as unknown as ReturnType<typeof hornLookToyLayout>;

test('a frond\'s stand across a 120 px gap (4-9): the kid jumps the gap to it, never walks at it off the lip; no rescue', () => {
  const id = HORN_LOOK_TOY;
  DIRECT_LEVELS[id] = { id, layouts: [{ normal: spotGapRow(), easy: spotGapRow() }] };
  const route = Array.from({ length: 110 }, (_, i) => ({ x: 170 + i * 24, y: 700 }));
  try {
    const bad: string[] = [];
    for (const [setting, who] of [['normal', { ...FT_KID, setting: 'normal' }], ['easy', FT_KID]] as const) for (let seed = 1; seed <= 12; seed++) {
      const { falls, over, r } = withFixtureConfig(threadFixtureLevel(id), () => {
        const r = new FirstTimerRun(id, seed, who as FirstTimer, { route, cap: 40, rescueAfter: 1000 });
        (r.e as unknown as { skills: Set<string> }).skills.add('glide');
        (r as unknown as { learned: Set<string> }).learned.add('glide');
        // (off the lip: how he left the ground at it, a jump pressed or not)
        let was = false, falls = 0, over = false;
        const frame = r.sim.frame.bind(r.sim);
        r.sim.frame = (pad) => {
          frame(pad);
          const p = r.sim.p;
          const down = p.grounded && p.y > 900;
          if (down && !was) falls++;
          was = down || (was && !p.grounded);
          if (p.grounded && p.y < 710 && p.x > 1110) over = true;
        };
        r.play();
        return { falls, over, r };
      });
      if (!over || falls > 1 || r.stuck.some((q) => q.rescued)) bad.push(`${setting} ${seed}: over ${over}, ${falls} times down in the zone, stuck ${JSON.stringify(r.stuck.map((q) => q.what))}`);
    }
    assert.deepEqual(bad, []);
  } finally {
    delete DIRECT_LEVELS[id];
  }
});

/**
 * 4-7's catch vines, as laid (lip D, adult Normal 1): thrown off the lip, he catches the 1,800 px vine in the air; the way runs down into
 * the pit, along it and up the vine (its points 65 past the lip's: Progress.step follows only 40 on). A person climbs and steps onto the
 * top floor. Before: the climb counted no progress, and at the top he jumped LEFT, back toward the lip, and fell to the pit floor.
 */
const CATCH = (() => {
  const T = 3000, VX = 1450, TOP = T - 1000, BOT = T + 800;
  return {
    T, VX, TOP,
    platforms: [block(1, 0, T, 1000, 900), block(2, 1000, BOT, 600, 300), block(3, VX + 20, TOP, 2600)],
    vines: [trunk(10, VX, TOP, BOT)],
    route: [
      ...Array.from({ length: 40 }, (_, i) => ({ x: 40 + i * 24, y: T })),
      ...Array.from({ length: 20 }, (_, i) => ({ x: 1000 + i * 22, y: T + 40 * (i + 1) })),
      ...Array.from({ length: 75 }, (_, i) => ({ x: VX, y: BOT - i * 24 })),
      ...Array.from({ length: 100 }, (_, i) => ({ x: VX + 24 + i * 24, y: TOP })),
    ],
  };
})();

for (const [name, who] of WHO) {
  test(`${name}: a long vine caught in the air: he climbs it and steps on onto the top floor, never back off it`, () => {
    for (const seed of [1, 2]) {
      const r = new FirstTimerRun('1-1', seed, who, { route: CATCH.route, cap: 12, rescueAfter: 1000 });
      r.sim.bare(CATCH.platforms, CATCH.vines);
      r.sim.stand(900, CATCH.T);
      r.prog.relocate(r.sim.p);
      // (caught in the air 100 px over the lip's height, his place still at the lip)
      r.sim.fly(CATCH.VX, CATCH.T - 100, 0, 0);
      r.sim.p.climbing = true;
      let lowest = -Infinity, onTop = -1;
      const frame = r.sim.frame.bind(r.sim);
      r.sim.frame = (pad) => {
        frame(pad);
        const p = r.sim.p;
        lowest = Math.max(lowest, p.y);
        if (onTop < 0 && p.grounded && Math.abs(p.y - CATCH.TOP) < 4 && p.x > CATCH.VX + 20) onTop = r.t;
      };
      r.play();
      assert.ok(lowest <= CATCH.T - 90, `seed ${seed}: fell off the vine (down to y ${Math.round(lowest)}, the catch at ${CATCH.T - 100})`);
      assert.ok(onTop >= 0 && onTop < 7, `seed ${seed}: not on the top floor within 7 s (${onTop})`);
    }
  });
}

/**
 * A crumble on the way (4-9's crumbling ledges, a 110 px one): he hops on and goes on. The pad pause (a beat on a small floor before he
 * flicks on) stood him still on it while it gave: 4-9 kid Normal 1, set on the crumbling ledge by a vine's top-out, stood 0.43 s.
 */
for (const [name, who] of WHO) {
  test(`${name}: on a crumble he never stands a beat`, () => {
    for (const seed of [1, 2, 3, 4]) {
      const r = new FirstTimerRun('1-1', seed, who, { route: Array.from({ length: 160 }, (_, i) => ({ x: 100 + i * 24, y: Y })), cap: 8, rescueAfter: 1000 });
      const crumble = { ...block(2, 1100, Y, 110), type: 'fragile', crumbleAfter: 0.6 } as Platform;
      r.sim.bare([block(1, 0, Y, 1000), crumble, block(3, 1310, Y, 2600), block(4, 0, Y + 300, 4000, 300)]);
      r.sim.stand(600, Y);
      r.prog.relocate(r.sim.p);
      let still = 0, most = 0;
      const frame = r.sim.frame.bind(r.sim);
      r.sim.frame = (pad) => {
        frame(pad);
        const p = r.sim.p;
        still = p.grounded && r.e.standingOnId === 2 && Math.abs(p.vx) < 20 ? still + 1 : 0;
        most = Math.max(most, still);
      };
      r.play();
      assert.ok(most <= 2, `seed ${seed}: stood still on the crumble ${most} frames`);
    }
  });
}

/**
 * 4-8's floor V, on the horn lookout's toy row (direct/hornLookHarness.ts, 4-64) with its veils laid as floor V's are spread: 520 px of
 * open floor veil to veil, the lookout turned away 4 s. From a veil's NEAR edge the dash needs 4.2 s at the bot's 170 px/s (hidePlan's
 * KEEP_BOT.walk), so he never went (floor V: 17,153 -> 17,762, 3.98 s, kid Easy 39, 37 s to a rescue); from inside its far side, 3.9 s.
 * A person waits behind the water at the side he goes on from, and holds the stick across. Every bot crosses with no rescue
 */
function veilRow(setting: Setting) {
  const L = hornLookToyLayout(setting) as unknown as { width: number; exit: { x: number; floor: number }; beats: Array<Record<string, unknown>> };
  const b = L.beats[0], veils = [1000, 1640, 2280], end = 2680, ledge0 = end + 40, top = 420, floor = 700;
  L.width = ledge0 + 1100;
  L.exit = { x: ledge0 + 350, floor: top };
  Object.assign(b, {
    x1: L.width,
    floors: [{ x0: 0, x1: ledge0, y: floor, style: 'moss_stone' }, { x0: ledge0, x1: ledge0 + 700, y: top, style: 'moss_stone' }],
    climbs: [{ x: ledge0 - 20, top, bottom: floor }],
    veils: veils.map((x) => ({ x, width: 120, top: 200, floor })),
    monkeys: [{ job: 'horn', x: ledge0 + 550, floor: top, x0: 700, x1: end, ground: floor, fumble: ledge0 + 250 }],
    notches: [{ x: ledge0 + 60, floor, n: 5 }],
  });
  return L as unknown as ReturnType<typeof hornLookToyLayout>;
}

test('a horn lookout\'s veils spread as 4-8\'s floor V: every bot waits at a veil\'s far side and crosses, no rescue', () => {
  const id = HORN_LOOK_TOY;
  DIRECT_LEVELS[id] = { id, layouts: [{ normal: veilRow('normal'), easy: veilRow('easy') }] };
  try {
    for (const [bot, setting] of [['kid', 'easy'], ['kid', 'normal'], ['child', 'normal'], ['child', 'easy'], ['adult', 'normal']] as const) for (const seed of [1, 2]) {
      const r = withFixtureConfig(threadFixtureLevel(id), () => castRun(bot, setting, id, seed));
      assert.ok(r.pass && r.rescues === 0, `${bot} ${setting} seed ${seed}: ${r.end}, ${r.rescues} rescues, stuck ${JSON.stringify(r.stuck)}`);
    }
  } finally {
    delete DIRECT_LEVELS[id];
  }
});

/**
 * 4-9 ring 2's crumbling stepping stones, as laid on Easy (130 px stones, 120 px gaps, 270 px over the zone's floor), told of the leaf.
 * Hopping off the ledge, the leaf opened as he fell (overDeep: the zone under the gap) and was kept to the ground, so he floated on past
 * the stone into the zone (kid Easy 7, x 10,162 at 11 px over its top, past its end at 10,150), three times, rescued. DIRECT-49's scripted
 * thumb (logs/runC-thumb.txt: hold right, jump at each edge) crosses them. A person lets go over the stone he lands on.
 */
for (const [name, who] of WHO) {
  test(`${name}: told of the leaf, he hops 4-9's crumbling stepping stones and never floats past one`, () => {
    for (const seed of [1, 2, 3]) {
      const stones = [0, 1, 2, 3].map((i) => ({ ...block(10 + i, 1150 + i * 250, Y, 130), type: 'fragile' }) as Platform);
      const route = Array.from({ length: 200 }, (_, i) => ({ x: 100 + i * 24, y: Y }));
      const r = new FirstTimerRun('1-1', seed, who, { route, cap: 14, rescueAfter: 1000 });
      r.sim.bare([block(1, 0, Y, 1030), ...stones, block(2, 2270, Y, 2600), block(3, 0, Y + 270, 5000, 300)]);
      (r.e as unknown as { skills: Set<string> }).skills.add('glide');
      (r as unknown as { learned: Set<string> }).learned.add('glide');
      r.sim.stand(600, Y);
      r.prog.relocate(r.sim.p);
      let fell = false;
      const frame = r.sim.frame.bind(r.sim);
      r.sim.frame = (pad) => {
        frame(pad);
        if (r.sim.p.grounded && r.sim.p.y > Y + 100) fell = true;
      };
      r.play();
      assert.ok(!fell, `seed ${seed}: fell into the zone (now x ${Math.round(r.sim.p.x)}, ${Math.round(r.sim.p.y)})`);
      assert.ok(r.sim.p.x > 2400, `seed ${seed}: never across (x ${Math.round(r.sim.p.x)})`);
    }
  });
}

/**
 * 4-9 ring 2's stones as laid on Normal (110 px stones, 90 px gaps), told of the leaf. The kid's press often comes a frame after he has run
 * off a stone's end. The leaf's own flick came first and took his ground jump, his press took the air jump: a hop he meant as a single flew
 * as a double, over the next stone, and the leaf took him down into the zone (kid Normal 7, 12, 14, 16, 24: three times each, rescued).
 */
test("told of the leaf, a single pressed late off a crumbling stone is flown as a single: the leaf's flick never comes before it", () => {
  let late = 0;
  const bad: string[] = [];
  for (let seed = 1; seed <= 16; seed++) {
    const stones = Array.from({ length: 6 }, (_, i) => ({ ...block(10 + i, 1120 + i * 200, Y, 110), type: 'fragile' }) as Platform);
    const r = new FirstTimerRun('1-1', seed, { ...FT_KID, setting: 'normal' }, { route: Array.from({ length: 200 }, (_, i) => ({ x: 100 + i * 24, y: Y })), cap: 14, rescueAfter: 1000 });
    r.sim.bare([block(1, 0, Y, 1030), ...stones, block(2, 2320, Y, 2600), block(3, 0, Y + 270, 5000, 300)]);
    (r.e as unknown as { skills: Set<string> }).skills.add('glide');
    (r as unknown as { learned: Set<string> }).learned.add('glide');
    r.sim.stand(600, Y);
    r.prog.relocate(r.sim.p);
    const bot = r as unknown as { pending: unknown; jump: { kind: string; t0: number } | null };
    let seen: unknown = null;
    const frame = r.sim.frame.bind(r.sim);
    r.sim.frame = (pad) => {
      const air = !r.sim.p.grounded, left = (r.sim.p as unknown as { jumpsLeft: number }).jumpsLeft;
      const j = bot.jump;
      // (the frame his own press goes in: off the stone already, a single, both jumps still his)
      if (j && j !== seen && j.kind === 'single' && air) {
        late++;
        if (left < 2) bad.push(`seed ${seed}: at x ${Math.round(r.sim.p.x)}, y ${Math.round(r.sim.p.y)} a jump was already spent before his press`);
      }
      seen = j ?? seen;
      frame(pad);
    };
    r.play();
  }
  assert.ok(late >= 3, `only ${late} late presses seen: the toy no longer shows the case`);
  assert.deepEqual(bad, []);
});

/**
 * 4-9's glide gap at x 27,950 (380 px, a climb 200 px before its lip, the zone 270 px under it): a single and the leaf came down short of it. The miss was remembered by where he pressed (late, off the lip) and never found from where he decides the next one, 79 px
 * back, so he took the same single three times and was rescued (kid Normal 14). A person takes more after falling short. (The kid here
 * always presses that late, 0.22 s, off the lip itself, so the gap is 410 px: a single from there reaches 380.)
 */
test('told of the leaf, a gap he fell short of is tried with a double the next time, wherever he pressed from', () => {
  let short = 0;
  const bad: string[] = [];
  for (let seed = 1; seed <= 16; seed++) {
    const r = new FirstTimerRun('1-1', seed, { ...FT_KID, setting: 'normal', thumb: [0.22, 0.02] }, { route: Array.from({ length: 200 }, (_, i) => ({ x: 100 + i * 24, y: Y - 270 })), cap: 40, rescueAfter: 1000 });
    r.sim.bare([block(1, 0, Y - 270, 1200), block(2, 1610, Y - 270, 3000), block(3, 0, Y, 1790, 600), block(4, 1790, Y - 270, 70, 900)], [trunk(10, 1000, Y - 270, Y)]);
    (r.e as unknown as { skills: Set<string> }).skills.add('glide');
    (r as unknown as { learned: Set<string> }).learned.add('glide');
    r.sim.stand(500, Y - 270);
    r.prog.relocate(r.sim.p);
    r.play();
    const tries = (r as unknown as { tries: Array<{ x: number; y: number; kind: string; ok: boolean }> }).tries.filter((q) => q.x > 1100 && q.x < 1320 && q.y < Y - 150);
    tries.forEach((q, i) => {
      if (q.ok || q.kind !== 'single' || !tries[i + 1]) return;
      short++;
      if (tries[i + 1].kind !== 'double') bad.push(`seed ${seed}: a ${tries[i + 1].kind} again from x ${Math.round(tries[i + 1].x)} after falling short from ${Math.round(q.x)}`);
    });
    if (r.stuck.some((q) => q.rescued)) bad.push(`seed ${seed}: rescued ${JSON.stringify(r.stuck.map((q) => q.what))}`);
  }
  assert.ok(short >= 3, `only ${short} short singles seen: the toy no longer shows the case`);
  assert.deepEqual(bad, []);
});

/**
 * 4-7's last run, as laid on Easy (x 46,150-48,250, shifted by -45,750, -4,360): moss into a dip, a small rise, down to the lip over a catch
 * 600 px under it, a vine up from the catch to the shrine's ledge. Riding the dip at full speed with no input, the route's next point past
 * it sits lower, and the off-route rewind counted the ride as falls back: kid and adult Easy 0/40, 'fell back down from here 3 times' at
 * x ~47,074. A person just rides it; DIRECT-47B's scripted run reaches the shrine on Easy (164.5 s).
 */
function mossDipRow(): unknown {
  return {
    width: 4400, height: 2000, spawn: { x: 160, floor: 500 }, exit: { x: 3640, floor: 320 },
    beats: [
      { name: 'A the top', x0: 0, x1: 400, floors: [{ x0: 0, x1: 400, y: 500, style: 'moss_stone' }], says: [{ x: 220, text: LEAF_TEACH, teach: true }] },
      { name: 'B the run', x0: 400, x1: 2500, moss: [{ pts: [{ x: 400, y: 500 }, { x: 1200, y: 800 }, { x: 1500, y: 750 }, { x: 2300, y: 1060 }, { x: 2500, y: 1020 }], ends: ['ground', 'lip'] }] },
      { name: 'C the catch', x0: 2500, x1: 3200, floors: [{ x0: 2500, x1: 3200, y: 1620, style: 'moss_stone' }], climbs: [{ x: 3176, top: 320, bottom: 1620 }] },
      { name: 'D the top', x0: 3200, x1: 4400, floors: [{ x0: 3200, x1: 4400, y: 320, style: 'moss_stone' }] },
    ],
  };
}

test('4-7\'s last moss run, its dip before the lip: the kid and the adult on Easy ride it, never "fell back down", no rescue', (t) => {
  const id = HORN_LOOK_TOY;
  const row = mossDipRow() as ReturnType<typeof hornLookToyLayout>;
  DIRECT_LEVELS[id] = { id, layouts: [{ normal: row, easy: row }] };
  try {
    const runs = withFixtureConfig(threadFixtureLevel(id), () => ((new RealPlay(id, 1) as unknown as { e: { mossPaths?: unknown[] } }).e.mossPaths ?? []).length);
    if (!runs) { t.skip('no moss in this engine (4-7\'s piece)'); return; }
    for (const bot of ['kid', 'adult'] as const) for (const seed of [1, 2]) {
      const r = withFixtureConfig(threadFixtureLevel(id), () => castRun(bot, 'easy', id, seed));
      assert.ok(r.pass && r.rescues === 0, `${bot} easy seed ${seed}: ${r.end}, ${r.rescues} rescues, stuck ${JSON.stringify(r.stuck)}`);
    }
  } finally {
    delete DIRECT_LEVELS[id];
  }
});
