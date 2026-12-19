/**
 * ENG-WIND job 2: the leaf off a raised step (direct/stepHarness.ts, 4-79 on 4-2's config). On the phone only a flick holds Jump
 * (realPlay.ts jumpHold, the touch layer's rule on both drivers), so the first-timer bot, told of the leaf, opens it with a flick and keeps
 * his thumb on the glass: off the raised stone the leaf opens and he lands across, on the game's own InputEngine (the page's touch path)
 * and on FakeInput alike. And the rule itself: a hold that starts with no press holds nothing; one kept from a press carries on.
 */
import './headlessDom.ts';
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { firstTimer, FirstTimerRun, FT_KID, FT_ADULT } from '../../tools/inspect/firsttimer.ts';
import { jumpHold, RealPlay, withFixtureConfig } from './realPlay.ts';
import { STEP_TOY, stepGap, stepToyLayout } from './direct/stepHarness.ts';
import { DIRECT_LEVELS } from './direct/registry.ts';
import { threadFixtureLevel } from './threadFixtureStage.ts';
import { SPRAY_ROW, SPRAY_TOY, sprayToyLayout } from './direct/sprayHarness.ts';

// (the toy as the bots play it: tools/inspect/fallsBots.ts's way)
DIRECT_LEVELS[STEP_TOY] = { id: STEP_TOY, layouts: [{ normal: stepToyLayout('normal'), easy: stepToyLayout('easy') }] };

test('jumpHold: a hold begins only with a press; a hold kept from a press carries on; a let-go ends it', () => {
  assert.equal(jumpHold(false, { jump: true }), false, 'a thumb that lands with no flick holds nothing');
  assert.equal(jumpHold(false, { press: true, jump: true }), true, 'a flick holds');
  assert.equal(jumpHold(true, { jump: true }), true, 'kept from the flick');
  assert.equal(jumpHold(true, {}), false, 'let go');
});

for (const input of ['touch', 'fake'] as const) for (const [name, who] of [['kid', FT_KID], ['adult', FT_ADULT]] as const) for (const setting of ['easy', 'normal'] as const) {
  test(`the step toy, ${name} ${setting}, ${input === 'touch' ? "the game's InputEngine (the page's touch path)" : 'FakeInput'}: off the raised stone the leaf opens and he lands across`, () => {
    const g = stepGap(setting);
    let leafOverGap = 0, inHollow = false, across = false;
    const r = withFixtureConfig(threadFixtureLevel(STEP_TOY), () => firstTimer(STEP_TOY, 1, { ...who, setting }, {
      cap: 120, dotSetting: true, ...(input === 'touch' ? { realInput: true as const } : {}),
      onFrame: (sim: RealPlay) => {
        const p = sim.p, e = sim.e as unknown as { glide: { on: boolean } };
        if (e.glide.on && p.x > g.x0 - 60 && p.x < g.x1 + 60) leafOverGap++;
        if (p.grounded && p.y > g.far + 40) inHollow = true;
        if (p.grounded && !inHollow && Math.abs(p.y - g.far) < 2 && p.x > g.x1) across = true;
      },
    }));
    assert.ok(leafOverGap > 0, `the leaf never opened over the gap (end ${r.end} at t ${r.time})`);
    assert.ok(across, `he did not land across first (in the hollow: ${inHollow}; end ${r.end})`);
    assert.equal(r.end, 'shrine');
  });
}

// the drivers themselves, no bot: he walks off the raised stone, and in the fall a thumb lands on the glass and holds (no flick), or flicks
// and holds. Only the flick opens the leaf, on FakeInput and on the game's InputEngine alike (the two branches of RealPlay.frame)
for (const input of ['touch', 'fake'] as const) for (const flick of [false, true]) {
  test(`the drivers, ${input}: walked off the stone, a hold ${flick ? 'begun with a flick opens the leaf' : 'with no flick opens nothing'}`, () => {
    const g = stepGap('normal');
    const sim = withFixtureConfig(threadFixtureLevel(STEP_TOY), () => new RealPlay(STEP_TOY, 1));
    sim.e.skills?.add?.('glide');
    if (input === 'touch') sim.useRealInput();
    let leaf = 0, fell = 0, hopped = false, hopAt = -1;
    for (let f = 0; f < 30 * 30 && !(fell > 0 && sim.p.grounded); f++) {
      const air = !sim.p.grounded;
      if (air && sim.p.x > g.x0) fell++;
      // (up onto the stone with a hop and its whole hold, then on off its far edge with no press: a walk-off, as 4-2's kid off the fence)
      const hop = !hopped && sim.p.grounded && sim.p.x > g.x0 - 260;
      if (hop) { hopped = true; hopAt = f; }
      const holding = hopped && f - hopAt < 10;
      sim.frame(holding ? { right: true, press: hop, jump: true } : air && sim.p.x > g.x0 + 10 ? { right: true, jump: true, press: flick && fell === 3 } : { right: true });
      if ((sim.e as unknown as { glide: { on: boolean } }).glide.on) leaf++;
    }
    assert.ok(fell >= 10, `he walked off the stone into the gap (${fell} frames in the air over it)`);
    assert.ok(hopped, 'he hopped onto the stone');
    if (flick) assert.ok(leaf > 0, 'the flick and hold opened the leaf');
    else assert.equal(leaf, 0, 'a press-less hold opened the leaf');
  });
}

// the bot's two rules for the leaf's flick (tools/inspect/firsttimer.ts pad(), ENG-WIND j2 day: 4-2's four new rescues were each a leaf
// flick the engine spent as a jump): (1) he flicks for the leaf only over a real drop (LEAF_DEEP, 180 px or more under him), never over a
// floor he is about to land on; (2) mid-hop, with his own second flick still to come, the leaf's flick IS that second flick (pressed2)
type Bot = { sim: RealPlay; readonly t: number; learned: Set<string>; jump: Record<string, unknown> | null; pad(): { press?: boolean; jump?: boolean } };
const botIn = (fn: (b: Bot) => void) => withFixtureConfig(threadFixtureLevel(STEP_TOY), () => {
  const b = new FirstTimerRun(STEP_TOY, 1, { ...FT_KID, setting: 'normal' }) as unknown as Bot;
  b.learned.add('glide');
  // (past the stage's first moments, when he takes nothing in yet)
  for (let f = 0; f < 150; f++) b.sim.frame({});
  fn(b);
});
test('the leaf flick, rule 1: falling 60 px over a floor he wants the leaf but makes no flick; 250 px over the hollow he flicks', () => {
  const g = stepGap('normal');
  botIn((b) => {
    b.sim.fly(g.x1 + 300, g.far - 60, 0, 400, 1);
    const near = b.pad();
    assert.equal(!!near.jump, true, 'he wants the leaf (LEAF_HOLD: falling faster than 150 px/s)');
    assert.equal(!!near.press, false, 'no flick 60 px over the floor');
  });
  botIn((b) => {
    b.sim.fly((g.x0 + g.x1) / 2, g.hollow - 250, 0, 400, 1);
    const deep = b.pad();
    assert.equal(!!deep.jump, true, 'he wants the leaf');
    assert.equal(!!deep.press, true, 'a flick 250 px over the hollow');
  });
});
test("the leaf flick, rule 2: mid-hop with his own second flick still to come, the leaf's flick is that second flick (marked pressed, never pressed again)", () => {
  const g = stepGap('normal');
  botIn((b) => {
    b.sim.fly((g.x0 + g.x1) / 2, g.hollow - 250, 120, 300, 1);
    // (a double hop in progress: off 0.5 s ago, its hold let go, its second flick planned for later)
    b.jump = { t0: b.t - 0.5, x: g.x0, y: g.near, cur: 0, kind: 'double', hold: 0.09, upOnly: 0, dir: 1, pressed2: false, dblAt: -1e9, d2: 5, left: false, harms: 0, running: false };
    const out = b.pad();
    assert.equal(!!out.press, true, 'the leaf flick comes now');
    assert.equal(b.jump?.pressed2, true, 'and it is his second flick: not pressed again');
  });
});

// and inside a lift (a spray or warm air) the flick comes whatever the depth: the lift carries the leaf up, and a lift can stand over a
// shallow basin (4-2's way-back spray door, 60 over its basin: ENG-WIND job 3). On the spray toy (4-86), low in its spray, 50 over its basin
DIRECT_LEVELS[SPRAY_TOY] = { id: SPRAY_TOY, layouts: [{ normal: sprayToyLayout('normal'), easy: sprayToyLayout('easy') }] };
test('the leaf flick, in a lift: low in the spray, 50 px over its basin (no real drop under him), he flicks so the spray can lift the leaf', () => {
  const T = SPRAY_ROW;
  withFixtureConfig(threadFixtureLevel(SPRAY_TOY), () => {
    const b = new FirstTimerRun(SPRAY_TOY, 1, { ...FT_KID, setting: 'normal' }) as unknown as Bot;
    b.learned.add('glide');
    for (let f = 0; f < 150; f++) b.sim.frame({});
    b.sim.fly((T.basin0 + T.sprayIn + T.basin1) / 2, T.basin - 50, 0, 300, 1);
    const out = b.pad();
    assert.equal(!!out.jump, true, 'he wants the leaf');
    assert.equal(!!out.press, true, 'a flick inside the spray, 50 px over the basin');
  });
});
