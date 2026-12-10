/**
 * The roof-rail hunter (predators/rail.ts; ENG-35H, 3-5's Old Thorn): its moods, its rail, losing him, the search, the feeling tip, the
 * fairness rules on both settings, the lay row, and the toy's cast (direct/railHarness.ts) on CastPlay, the engine's own bridge.
 */
import test from 'node:test';
import assert from 'node:assert/strict';
import { checkPredator, speedOf, tellOf, TELL_MIN } from './predators/core.ts';
import { OLD_THORN, WORLD3 } from './predators/world3.ts';
import { castDef } from './predators/registry.ts';
import { resetRail, chaseOf, checkRail, hearOf, inLight, newRail, pulseOf, railFaults, railHurt, railY, searchOf, shadowOf, stepRail, hearRail, HERO_BODY, POKEY_H } from './predators/rail.ts';
import { HERO_SPRITE_SCALE, HERO_UNITS } from './heroSprite.ts';
import { newPredator } from './predators/core.ts';
import type { LurePost } from './predators/lure.ts';
import type { PredatorDef, PredatorState, Prey, Scene } from './predators/types.ts';
import { CastPlay, type CastHero } from './castPlay.ts';
import { layDirect, type DirectLayout } from './direct/lay.ts';
import { THORN_LANTERN, THORN_RAIL, THORN_X, THORN_Y, thornToyLayout, thornToyLures } from './direct/railHarness.ts';
import { threadFixtureLevel } from './threadFixtureStage.ts';
import { STILLNESS } from './stillness.ts';
import { PHYS } from './physics.ts';
import { thrownNoise } from './heroNoise.ts';

const DT = 1 / 30;
const FLOOR = THORN_Y.floor;
const RAIL = THORN_RAIL.map((p) => ({ ...p }));
const LANTERN: LurePost = { ...THORN_LANTERN };

function hunter(at = 820, loop: [number, number] = [560, 1400]): PredatorState {
  const s = newPredator(OLD_THORN, { x: at, y: railY(RAIL, at), minX: loop[0], maxX: loop[1], asleep: true });
  s.rail = newRail({ minX: loop[0], maxX: loop[1], rail: RAIL });
  return s;
}
const prey = (o: Partial<Prey> = {}): Prey => ({ x: 0, y: FLOOR, facing: 1, still: false, covered: false, moving: true, ...o });
function run(s: PredatorState, sc: Partial<Scene> & { hero: Prey }, seconds: number, t0 = 0, each?: (t: number) => void): number {
  let t = t0;
  for (let i = 0; i < Math.round(seconds / DT); i++) {
    t += DT;
    each?.(t);
    stepRail(OLD_THORN, s, { t, dt: DT, easy: false, ...sc }, [LANTERN]);
  }
  return t;
}

test('the kind is fair (checkPredator) and its world lists it; a planted fault is caught', () => {
  assert.deepEqual(checkPredator(OLD_THORN), []);
  assert.ok(WORLD3.includes(OLD_THORN));
  assert.equal(castDef('oldThorn', 3)?.rail, OLD_THORN.rail);
  // (the plant: a tip shadow under TELL_MIN, an Easy that hears further, a tip that reaches past 2.5 Pokey heights)
  const bad: PredatorDef = { ...OLD_THORN, rail: { ...OLD_THORN.rail!, shadow: { normal: 0.3, easy: 0.2 }, easyHear: 1.2, tip: 260 } };
  const said = checkRail(bad).join(' | ');
  assert.match(said, /shadow shows 0.3 s/);
  assert.match(said, /Easy's tip shadow/);
  assert.match(said, /Easy's hearing/);
  assert.match(said, /at most 2.5 Pokey heights/);
});

test('Easy is never harder in any number (tell, chase, search, tip shadow, hearing, edge pulse)', () => {
  const d = OLD_THORN;
  assert.ok(tellOf(d, true) >= tellOf(d, false) && tellOf(d, false) >= TELL_MIN);
  assert.equal(tellOf(d, false), 1.0);
  assert.ok(Math.abs(tellOf(d, true) - 1.6) < 1e-9);
  // (the lead's ruling, 3:43 PM ET 12-09: Normal 300, a little faster than his 285; Easy 170, slower than him)
  assert.equal(chaseOf(d, false), 300);
  assert.ok(chaseOf(d, false) > PHYS.maxRun);
  assert.ok(Math.abs(chaseOf(d, true) - 170) < 1e-9);
  assert.equal(searchOf(d, false), 3);
  assert.equal(searchOf(d, true), 2);
  assert.equal(shadowOf(d, false), 0.6);
  assert.equal(shadowOf(d, true), 1.0);
  assert.equal(hearOf(d, false), 1);
  assert.equal(hearOf(d, true), 0.75);
  assert.equal(pulseOf(d, false), 900);
  assert.equal(pulseOf(d, true), 1100);
  assert.ok(STILLNESS.easy.calmIn <= STILLNESS.normal.calmIn && STILLNESS.normal.calmIn === 0.5 && STILLNESS.easy.calmIn === 0.35);
  // (the flown numbers against Pokey's real top speed: Easy's chase is slower than him; see the report for Normal's)
  assert.ok(chaseOf(d, true) < PHYS.maxRun);
});

test('ASLEEP it sees nothing: a sloth walking in its light does not wake it; it drifts its loop and never leaves its rail', () => {
  const s = hunter();
  let lo = Infinity, hi = -Infinity;
  run(s, { hero: prey({ x: 820, still: false, moving: true }) }, 40, 0, () => {
    lo = Math.min(lo, s.x);
    hi = Math.max(hi, s.x);
    assert.ok(Math.abs(s.y - railY(RAIL, s.x)) < 1e-9, 'its head is on its rail');
  });
  assert.equal(s.asleep, true);
  assert.equal(s.rail!.mood, 'asleep');
  assert.ok(lo <= 561 && hi >= 1399, `it drifted its loop (${lo.toFixed(0)}..${hi.toFixed(0)})`);
});

test('a noise in reach wakes it WARY: it goes to the spot along its rail and looks; seeing nobody it sleeps again', () => {
  const s = hunter(820);
  assert.equal(hearRail(OLD_THORN, s, thrownNoise(1300, FLOOR, 0), false), 'woke');
  assert.equal(s.rail!.mood, 'wary');
  // (he stands far off, out of its light)
  const t = run(s, { hero: prey({ x: 200, still: true, moving: false }) }, 4.5);
  assert.ok(Math.abs(s.x - 1300) < 7, `it went to the noise (${s.x.toFixed(0)})`);
  run(s, { hero: prey({ x: 200, still: true, moving: false }) }, OLD_THORN.hears! + 0.2, t);
  assert.equal(s.rail!.mood, 'asleep');
  // a noise out of its reach wakes nothing; Easy hears 0.75 as far
  const f = hunter(820);
  assert.equal(hearRail(OLD_THORN, f, thrownNoise(820 + 500, FLOOR, 0), true), null, 'Easy: 500 px is past 0.75 x 520');
  assert.equal(hearRail(OLD_THORN, f, thrownNoise(820 + 500, FLOOR, 0), false), 'woke', 'Normal: 500 px is in 520');
});

test('WARY, a still sloth in the open in its light is safe; moving in its light turns it HUNTING only after its full tell', () => {
  for (const easy of [false, true]) {
    const s = hunter(1000);
    hearRail(OLD_THORN, s, thrownNoise(1000, FLOOR, 0), easy);
    const sc = { easy };
    let t = run(s, { ...sc, hero: prey({ x: 1000, still: true, moving: false }) }, 1.5, 0);
    assert.notEqual(s.phase, 'tell', 'still in its light: not seen');
    assert.ok(inLight(OLD_THORN, s, { x: 1000, y: FLOOR }));
    // he moves: the tell begins, and the chase only after tellOf
    const hero = prey({ x: 1000, still: false, moving: true });
    stepRail(OLD_THORN, s, { t: (t += DT), dt: DT, easy, hero }, [LANTERN]);
    assert.equal(s.phase, 'tell');
    assert.equal(s.rail!.mood, 'hunting');
    let told = 0;
    while (s.phase === 'tell') { stepRail(OLD_THORN, s, { t: (t += DT), dt: DT, easy, hero }, [LANTERN]); told += DT; }
    assert.equal(s.phase, 'act');
    assert.ok(told >= tellOf(OLD_THORN, easy) - 1e-6, `${easy ? 'Easy' : 'Normal'}: the tell ran ${told.toFixed(2)} s`);
  }
});

test('losing him: still in cover for the calm-in, or in a lantern\'s light; then it searches the spot, goes wary, then sleeps', () => {
  for (const easy of [false, true]) {
    // cover and still
    const s = hunter(1000);
    // (it has just chased him here: its last sight of him is the curtain he went still in)
    s.asleep = false; s.phase = 'act'; s.rail!.mood = 'hunting'; s.rail!.lastX = 1200; s.x = 1200;
    let t = run(s, { easy, hero: prey({ x: 1200, still: true, covered: true, moving: false }) }, DT);
    assert.equal(s.phase, 'hunt', 'still in cover: lost');
    assert.ok(s.rail!.search >= 0, 'it searches');
    t = run(s, { easy, hero: prey({ x: 1200, still: true, covered: true, moving: false }) }, searchOf(OLD_THORN, easy) + 0.1, t);
    assert.equal(s.rail!.search, -1, 'the search ends after its time');
    assert.equal(s.drawn, true, 'then wary at the spot');
    run(s, { easy, hero: prey({ x: 1200, still: true, covered: true, moving: false }) }, OLD_THORN.hears! + 0.5, t);
    assert.equal(s.rail!.mood, 'asleep');
    // in the open, still or not: NOT lost while hunting
    const o = hunter(1000);
    o.asleep = false; o.phase = 'act';
    run(o, { easy, hero: prey({ x: 1600, still: true, moving: false }) }, 0.5);
    assert.equal(o.phase, 'act', 'still in the open is not enough while it hunts');
    // in a lantern's light: lost, and it never enters the lantern's reach
    const l = hunter(1000);
    l.asleep = false; l.phase = 'act';
    let tt = 0;
    const runner = prey({ x: 1000, still: false, moving: true });
    for (let i = 0; i < 900 && l.phase === 'act'; i++) {
      runner.x = Math.min(LANTERN.x, runner.x + PHYS.maxRun * 0.5 * DT);
      stepRail(OLD_THORN, l, { t: (tt += DT), dt: DT, easy, hero: runner }, [LANTERN]);
      assert.ok(Math.abs(l.x - LANTERN.x) >= LANTERN.reach - 1e-6, `it never enters the lantern's reach (${l.x.toFixed(0)})`);
    }
    assert.equal(l.phase, 'hunt', 'in the lantern\'s light: lost');
  }
});

test('the feeling tip: while HUNTING it finds a sloth still in the open, only after its shadow; asleep or wary it never touches', () => {
  for (const easy of [false, true]) {
    const s = hunter(1000);
    s.asleep = false; s.phase = 'act';
    const hero = prey({ x: 1000, still: true, moving: false });
    let t = 0, shadow = 0, hurtAt = -1;
    for (let i = 0; i < 120 && hurtAt < 0; i++) {
      // (the shadow is on the screen for every frame drawn after a step that leaves it showing)
      stepRail(OLD_THORN, s, { t: (t += DT), dt: DT, easy, hero }, [LANTERN]);
      if (s.rail!.tip === 'shadow') shadow += DT;
      if (railHurt(OLD_THORN, s)) hurtAt = t;
    }
    assert.ok(hurtAt > 0, 'it touched');
    assert.ok(shadow >= shadowOf(OLD_THORN, easy) - 1e-6, `${easy ? 'Easy' : 'Normal'}: its shadow showed ${shadow.toFixed(2)} s first`);
    const box = railHurt(OLD_THORN, s)!;
    assert.ok(box.y + box.h <= s.y + 2.5 * POKEY_H + 1e-6, 'the tip reaches at most 2.5 Pokey heights under the rail');
    assert.ok(hero.y - HERO_BODY < box.y + box.h, 'it reaches a standing sloth');
    // asleep and wary: the tip never comes
    for (const mood of ['asleep', 'wary'] as const) {
      const q = hunter(1000);
      if (mood === 'wary') hearRail(OLD_THORN, q, thrownNoise(1000, FLOOR, 0), easy);
      let tq = 0;
      for (let i = 0; i < 150; i++) {
        stepRail(OLD_THORN, q, { t: (tq += DT), dt: DT, easy, hero }, [LANTERN]);
        assert.equal(railHurt(OLD_THORN, q), null, `${mood}: no touch`);
      }
    }
  }
});

test('the rail never leaves: a long hunt back and forth keeps the head on its rail and between its ends', () => {
  const s = hunter(1000);
  s.asleep = false; s.phase = 'act';
  let t = 0;
  for (let i = 0; i < 900; i++) {
    const x = 200 + 3000 * (0.5 + 0.5 * Math.sin(i / 60));
    stepRail(OLD_THORN, s, { t: (t += DT), dt: DT, easy: false, hero: prey({ x, moving: true }) }, []);
    assert.ok(s.x >= RAIL[0].x && s.x <= RAIL[RAIL.length - 1].x);
    assert.ok(Math.abs(s.y - railY(RAIL, s.x)) < 1e-9);
  }
});

test('the lay row: a rail is checked (left to right, in the world, its loop on it, its head on its loop) and laid as one cast animal', () => {
  assert.deepEqual(railFaults(RAIL), []);
  assert.match(railFaults([{ x: 10, y: 0 }, { x: 5, y: 0 }]).join(), /not right of/);
  const cfg = threadFixtureLevel('3-91');
  const L = thornToyLayout('normal');
  const st = layDirect(cfg, L, 'normal');
  const heads = st.enemies.filter((e) => e.type === 'oldThorn');
  assert.equal(heads.length, 1);
  assert.deepEqual(heads[0].kitRail, RAIL);
  assert.equal(heads[0].asleep, true);
  const bad = (f: (L: DirectLayout) => void) => { const B = thornToyLayout('normal'); f(B); return () => layDirect(cfg, B, 'normal'); };
  assert.throws(bad((B) => { B.beats[0].rails![0].pts = [{ x: 900, y: 600 }, { x: 800, y: 600 }]; }), /left to right/);
  assert.throws(bad((B) => { B.beats[0].rails![0].pts[4].x = 9000; }), /out of the world/);
  assert.throws(bad((B) => { B.beats[0].rails![0].at = 2000; }), /off its loop/);
  assert.throws(bad((B) => { B.beats[0].rails![0].loop = [100, 900]; }), /not on its rail/);
});

/** the toy's cast on the engine's bridge (castPlay.ts), with a scripted Pokey */
function toyCast(easy: boolean) {
  const cfg = threadFixtureLevel('3-91');
  const st = layDirect(cfg, thornToyLayout(easy ? 'easy' : 'normal'), easy ? 'easy' : 'normal');
  const proto = (st as unknown as { proto: { cast: import('./castPlay.types.ts').CastData; bushes: import('./stillness.ts').Cover[] } }).proto;
  const cast = new CastPlay({ ...proto.cast, lures: thornToyLures() }, st.enemies, st.platforms, 3, proto.bushes, st.zones ?? []);
  return cast;
}
const hero = (x: number, vx = 0): CastHero => ({ x, y: FLOOR, vx, vy: 0, facing: 1, grounded: true, holding: false });

test('the toy on CastPlay: one rail hunter, asleep; a thrown noise wakes it; the catch is raised as a tangle', () => {
  for (const easy of [false, true]) {
    const c = toyCast(easy);
    assert.equal(c.railers.length, 1);
    const m = c.railers[0];
    assert.equal(m.s.rail!.mood, 'asleep');
    assert.ok(Math.abs(m.e.y - railY(RAIL, m.e.x)) < 1e-9, 'its body is drawn from its rail');
    let t = 0;
    // (330 px off: in its reach on both settings; Easy hears 0.75 x 520 = 390)
    c.noise(thrownNoise(1150, FLOOR, t));
    for (let i = 0; i < 3; i++) c.step(hero(400), DT, (t += DT), easy);
    assert.equal(m.s.rail!.mood, 'wary');
    // force the hunt and stand still in the open under it: the tip comes, and its hurt carries the catch
    // (at 1000: in the open, between the toy's two curtains)
    m.s.phase = 'act';
    m.s.x = 1000;
    let caught: string | undefined;
    for (let i = 0; i < 90 && !caught; i++) {
      const r = c.step(hero(1000), DT, (t += DT), easy);
      if (r.hurts.length) caught = r.hurts[0].catch;
    }
    assert.equal(caught, 'tangle');
  }
});

test('the toy\'s pieces: two moss curtains under its rail, the lantern past them, the rail low enough for the tip', () => {
  const L = thornToyLayout('normal');
  assert.equal(L.beats[0].ferns!.length, 2);
  for (const f of THORN_X.fern) assert.ok(f > RAIL[0].x && f < THORN_LANTERN.x);
  for (const p of RAIL) assert.ok(FLOOR - HERO_BODY <= p.y + OLD_THORN.rail!.tip, 'a standing sloth\'s body is in the tip\'s reach');
  // (Pokey heights are his drawn height, the catalog's: the brief's unit)
  assert.equal(POKEY_H, HERO_UNITS * HERO_SPRITE_SCALE);
});

test('after a catch (the tangle), the hunter is reset: asleep on its loop, its tip up, no search, its rail kept', () => {
  for (const easy of [false, true]) {
    const s = hunter(1000);
    s.asleep = false; s.phase = 'act'; s.x = 2400; s.y = railY(RAIL, 2400);
    s.rail!.tip = 'touch'; s.rail!.search = 1;
    resetRail(OLD_THORN, s, easy);
    assert.equal(s.asleep, true);
    assert.equal(s.phase, 'rest');
    assert.equal(s.rail!.mood, 'asleep');
    assert.equal(s.rail!.tip, 'none');
    assert.equal(s.rail!.search, -1);
    assert.equal(s.x, 1400, 'the nearest point of its loop');
    assert.ok(Math.abs(s.y - railY(RAIL, s.x)) < 1e-9);
    assert.ok(s.cool >= OLD_THORN.cool);
  }
});

/**
 * ENG-DRIFT: a head that falls asleep OUTSIDE its loop (it slept where it looked) drifts back to its loop at its rest speed, facing that
 * way, and joins its loop's drift there. Never a jump (the old rest clamp set it to the loop's end in one frame: 3-5 roll 32, 13014 to
 * 13200 at f3600). `step` is the hunter's step; the checker returns what is wrong, every frame checked.
 */
type Step = typeof stepRail;
function driftFaults(step: Step, easy: boolean, from: 'left' | 'right'): string[] {
  const bad: string[] = [];
  const loop: [number, number] = [560, 1400];
  // (the real way in: a noise past its loop's end wakes it WARY; it goes there, looks, sees nobody and sleeps where it looked)
  const s = hunter(from === 'left' ? 600 : 1360, loop);
  const spot = from === 'left' ? 300 : 1700;
  if (hearRail(OLD_THORN, s, thrownNoise(spot, FLOOR, 0), easy) !== 'woke') return [`the noise at ${spot} did not wake it`];
  const away = prey({ x: 3300, still: true, moving: false });
  let t = 0;
  for (let i = 0; i < 30 * 30 && s.phase !== 'rest'; i++) step(OLD_THORN, s, { t: (t += DT), dt: DT, easy, hero: away }, [LANTERN]);
  if (s.phase !== 'rest' || !s.asleep) return ['it never slept again'];
  if (s.x >= loop[0] && s.x <= loop[1]) return [`it slept inside its loop (${s.x.toFixed(1)}): the case is not made`];
  const v = OLD_THORN.speed.rest * speedOf(OLD_THORN, easy) * DT;
  const toLoop = from === 'left' ? 1 : -1;
  let back = -1;
  for (let i = 0; i < 30 * 60; i++) {
    const x0 = s.x;
    step(OLD_THORN, s, { t: (t += DT), dt: DT, easy, hero: away }, [LANTERN]);
    const dx = s.x - x0;
    if (Math.abs(dx) > v + 1e-6) bad.push(`frame ${i}: it moved ${dx.toFixed(1)} px (${x0.toFixed(1)} to ${s.x.toFixed(1)}); one frame of rest drift is ${v.toFixed(2)}`);
    if (Math.abs(s.y - railY(RAIL, s.x)) > 1e-9) bad.push(`frame ${i}: off its rail`);
    if (!s.asleep || s.phase !== 'rest') bad.push(`frame ${i}: it woke (${s.phase})`);
    const inLoop = s.x >= loop[0] && s.x <= loop[1];
    if (!inLoop && (s.facing !== toLoop || Math.sign(dx) !== toLoop)) bad.push(`frame ${i}: outside its loop at ${s.x.toFixed(1)} it is not drifting toward it`);
    if (inLoop && back < 0) back = i;
    if (bad.length > 3) break;
    if (back >= 0 && i > back + 30) break;
  }
  if (back < 0) bad.push('it never got back to its loop');
  else if (!(s.x > loop[0] && s.x < loop[1])) bad.push(`it did not join its loop's drift (at ${s.x.toFixed(1)} a second after)`);
  return bad;
}

test('asleep outside its loop it drifts back at its rest speed, every frame, both settings; a planted copy of the old clamp is caught', () => {
  for (const easy of [false, true]) for (const from of ['left', 'right'] as const) {
    assert.deepEqual(driftFaults(stepRail, easy, from), [], `${easy ? 'Easy' : 'Normal'}, from the ${from}`);
  }
  // (the plant: the old rest, clamping the head onto its loop's end in one frame)
  const oldClamp: Step = (def, s, sc, posts) => {
    const r = s.rail!;
    const [a, b] = r.loop;
    if (s.phase === 'rest' && s.asleep && (s.x < a || s.x > b) && sc.t >= s.stunUntil) {
      let nx = s.x + s.facing * def.speed.rest * speedOf(def, sc.easy) * sc.dt;
      if (nx <= a) { nx = a; s.facing = 1; } else if (nx >= b) { nx = b; s.facing = -1; }
      s.x = nx;
      s.y = railY(r.pts, s.x);
      s.t += sc.dt;
      return {};
    }
    return stepRail(def, s, sc, posts);
  };
  for (const easy of [false, true]) for (const from of ['left', 'right'] as const) {
    assert.match(driftFaults(oldClamp, easy, from).join(' | '), /one frame of rest drift/, `the plant is caught (${easy ? 'Easy' : 'Normal'}, ${from})`);
  }
});
