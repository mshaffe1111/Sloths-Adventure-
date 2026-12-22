/**
 * 4-9's piece 3, DOORS THROUGH TO THE FAR FACE (spire/spireDoor.ts; toy 4-98 direct/spireDoorHarness.ts; ENG-49B), in the real engine on
 * the game's own InputEngine, both settings:
 *   - Up in a door's mouth (a slide up: the vine rule there, no jump) takes him through: held, out of the far mouth half a turn round on
 *     the same ring, standing, facing on; the camera's middle eases round (the spire turns half round) while he is inside;
 *   - a dead end takes him into its alcove and puts him back out where he went in, facing back;
 *   - a flick (a jump) in a mouth is a jump, never a door;
 *   - the kit check (in the level check): every door on a ring's floor, its far mouth half a turn round on a floor. The plant: the far mouth
 *     moved off its floor and short of half a turn -> the door is named;
 *   - the bots (DOOR_SKILL): every bot, every setting, goes through the door to the exit with no rescue; the skill off, the kid is
 *     stranded at the buttress (the plant: red).
 */
import test from 'node:test';
import assert from 'node:assert/strict';
import './headlessDom.ts';
import { RealPlay, withFixtureConfig } from './realPlay.ts';
import { DIRECT_LEVELS } from './direct/registry.ts';
import { buildThreadFixtureStage, threadFixtureLevel } from './threadFixtureStage.ts';
import { setDifficulty } from './difficulty.ts';
import { validateStage } from './levelCheck.ts';
import { circ, farness } from './spire/spire.ts';
import { DOOR, doorAt, doorFrame, spireDoorFaults } from './spire/spireDoor.ts';
import { SPIRE_DOOR_TOY, spireDoorLayout, spireDoorSpec } from './direct/spireDoorHarness.ts';
import { DOOR_SKILL, firstTimer } from '../../tools/inspect/firsttimer.ts';
import { CAST_BOTS } from '../../tools/inspect/castBots.ts';

type S = 'normal' | 'easy';
const SP = spireDoorSpec(), C = circ(SP);
const [DEAD, THROUGH] = SP.doors!;

function inToy<R>(s: S, fn: (make: () => RealPlay) => R): R {
  setDifficulty(s);
  DIRECT_LEVELS[SPIRE_DOOR_TOY] = { id: SPIRE_DOOR_TOY, layouts: [{ normal: spireDoorLayout('normal'), easy: spireDoorLayout('easy') }] };
  try {
    return withFixtureConfig(threadFixtureLevel(SPIRE_DOOR_TOY), () => fn(() => new RealPlay(SPIRE_DOOR_TOY, 1)));
  } finally {
    delete DIRECT_LEVELS[SPIRE_DOOR_TOY];
    setDifficulty('normal');
  }
}

test('the transit: in, the half turn (the camera\'s middle eased from mouth to mouth), out; a dead end: in, the alcove, back out', () => {
  const at = (t: number) => doorFrame({ door: THROUGH, t });
  assert.equal(at(0).show, 1);
  assert.equal(at(DOOR.inT + 0.01).show, 0);
  const mid = at(DOOR.inT + DOOR.turnT / 2);
  assert.ok(Math.abs(mid.centre - (THROUGH.x + C / 4)) < 2, `half way through the turn the middle is a quarter turn on (${mid.centre})`);
  assert.equal(at(DOOR.inT + DOOR.turnT + DOOR.outT + 0.01).x, THROUGH.to);
  assert.ok(at(9).done);
  const dead = doorFrame({ door: DEAD, t: DOOR.inT + DOOR.alcoveT + DOOR.outT + 0.01 });
  assert.equal(dead.x, DEAD.x);
  assert.ok(dead.done);
  assert.equal(doorAt(SP.doors!, THROUGH.x + DOOR.half - 1, THROUGH.y), THROUGH);
  assert.equal(doorAt(SP.doors!, THROUGH.x + DOOR.half + 2, THROUGH.y), null);
});

for (const s of ['normal', 'easy'] as const) {
  test(`${s}: in the real engine, a slide up in the door's mouth takes him through to the far mouth; a dead end puts him back; a flick there is a jump`, () => {
    inToy(s, (make) => {
      // through
      let r = make();
      r.useRealInput();
      r.stand(THROUGH.x, THROUGH.y);
      r.frame({ right: true });
      for (let i = 0; i < 6; i++) r.frame({});
      let seen = 0;
      for (let i = 0; i < 50; i++) { r.frame(i < 3 ? { up: true } : {}); if (r.p.x === THROUGH.to) seen++; }
      assert.equal(Math.round(r.p.x), THROUGH.to, `${s}: out of the far mouth (at ${r.p.x})`);
      assert.equal(r.p.y, THROUGH.y);
      assert.ok(r.p.grounded && seen > 0);
      assert.equal(r.p.facing, 1, 'facing on');
      // a dead end
      r = make();
      r.useRealInput();
      r.stand(DEAD.x, DEAD.y);
      r.frame({ right: true });
      for (let i = 0; i < 6; i++) r.frame({});
      for (let i = 0; i < 60; i++) r.frame(i < 3 ? { up: true } : {});
      assert.ok(Math.abs(r.p.x - DEAD.x) < 2, `${s}: back out where he went in (at ${r.p.x})`);
      assert.equal(r.p.facing, -1, 'facing back the way he came');
      // a flick in the mouth: a jump, no door
      r = make();
      r.useRealInput();
      r.stand(THROUGH.x, THROUGH.y);
      for (let i = 0; i < 6; i++) r.frame({});
      r.frame({ press: true, jump: true });
      let rose = false;
      for (let i = 0; i < 30; i++) { r.frame({ jump: true }); if (r.p.y < THROUGH.y - 40) rose = true; }
      assert.ok(rose, `${s}: the flick jumped`);
      assert.ok(Math.abs(r.p.x - THROUGH.x) < 60, `${s}: and took no door (at ${r.p.x})`);
    });
  });

  test(`${s}: the kit check passes the toy, and the level check walks it through the door`, () => {
    setDifficulty(s);
    const st = buildThreadFixtureStage(threadFixtureLevel(SPIRE_DOOR_TOY), s);
    assert.deepEqual(spireDoorFaults(st.spire!, st.platforms), []);
    assert.deepEqual(validateStage(st).errors, []);
    // (the door's link is the level check's: layDirect lays it. The check's model does not see the buttresses between the two floors, so
    //  it cannot show the walk round barred; the real engine does: the DOOR_SKILL plant below strands the kid at the buttress)
    assert.ok((st.links ?? []).some((l) => st.platforms.find((p) => p.id === l.from)!.x <= THROUGH.x && st.platforms.find((p) => p.id === l.to)!.x <= THROUGH.to!), 'the door is laid as a link');
    setDifficulty('normal');
  });
}

test('PLANT: the far mouth moved 200 px short of half a turn, off its floor: the kit check and the level check name the door', () => {
  setDifficulty('normal');
  const st = buildThreadFixtureStage(threadFixtureLevel(SPIRE_DOOR_TOY), 'normal');
  const doors = st.spire!.doors!.map((d) => (d.to === null ? d : { ...d, to: d.to - 200 }));
  const planted = { ...st, spire: { ...st.spire!, doors } };
  const f = spireDoorFaults(planted.spire, planted.platforms);
  assert.equal(f.length, 2, f.join(' | '));
  assert.ok(f.every((q) => q.includes(`the door at x ${THROUGH.x}`)), f.join(' | '));
  assert.ok(validateStage(planted).errors.some((e) => e.includes(`the door at x ${THROUGH.x}`)));
  console.log(`# planted: ${f.join(' | ')}`);
});

for (const [name, by] of Object.entries(CAST_BOTS)) for (const [setting, who] of Object.entries(by)) {
  test(`the bots: ${name} ${setting} goes through the door to the exit, with no rescue`, () => {
    inToy(setting as S, () => {
      let through = false;
      const r = firstTimer(SPIRE_DOOR_TOY, 1, who!, { cap: 120, realInput: true, onFrame: (sim: RealPlay) => { if (Math.abs(sim.p.x - THROUGH.to!) < 2 && sim.p.y === THROUGH.y) through = true; } });
      assert.equal(r.end, 'shrine', `${name} ${setting}: ended ${r.end} at ${r.time} s (${JSON.stringify(r.stuck).slice(0, 300)})`);
      assert.deepEqual(r.stuck.filter((q) => (q as { rescued?: boolean }).rescued), [], `${name} ${setting}: rescued`);
      assert.ok(through, `${name} ${setting}: came out of the far mouth`);
      console.log(`# ${name} ${setting}: through the door, the exit at ${r.time} s`);
    });
  });
}

test('PLANT: DOOR_SKILL off, the kid never goes in: he does not reach the exit without a rescue', () => {
  DOOR_SKILL.use = false;
  try {
    inToy('normal', () => {
      const r = firstTimer(SPIRE_DOOR_TOY, 1, CAST_BOTS.kid.normal!, { cap: 60, realInput: true });
      const rescued = r.stuck.some((q) => (q as { rescued?: boolean }).rescued);
      assert.ok(r.end !== 'shrine' || rescued, `the skill off, the kid still went through (${r.end})`);
      console.log(`# planted: the skill off, the kid ended ${r.end}${rescued ? ' (rescued)' : ''} at ${r.time} s`);
    });
  } finally {
    DOOR_SKILL.use = true;
  }
});

test('the far face: farness 1 at its middle round the spire, 0 a quarter turn away and on the near side, the same one turn on; none with no far face', () => {
  const far = SP.far!;
  const at = (u: number) => farness(SP, SP.x0 + u);
  assert.ok(Math.abs(at(far.at) - 1) < 1e-9);
  assert.ok(Math.abs(at(far.at + C / 4)) < 1e-9 && Math.abs(at(far.at - C / 4)) < 1e-9);
  assert.equal(at(far.at + C / 2), 0, 'the near face: none of it');
  assert.ok(Math.abs(at(far.at + C / 6) - 0.5) < 1e-9, 'a sixth of a turn away: half');
  assert.ok(Math.abs(at(far.at + 3 * C) - 1) < 1e-9, 'one turn on, the same');
  // (the door comes out on the far face; the near mouth is on the near side)
  assert.ok(farness(SP, THROUGH.to!) > 0.99 && farness(SP, THROUGH.x) < 0.01);
  assert.equal(farness({ ...SP, far: undefined }, THROUGH.to!), 0);
});
