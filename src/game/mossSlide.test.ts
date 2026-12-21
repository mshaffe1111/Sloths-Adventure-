/**
 * THE MOSS SLIDE (ENG-47A piece 1; mossSlide.ts, the engine's slide branch, pieces/mossPiece.ts, direct/lay.ts Beat.moss), on its toy row
 * (direct/mossHarness.ts, 4-95) in the REAL engine on the game's InputEngine, both settings:
 *   - with no input he slides from the top: the speed comes from the ground (past 1.5x his run in the dip), a rise slows him, he comes to
 *     rest on the level rest pool and stays; he is never at rest on a slope; the same run twice is the same, frame for frame;
 *   - walking on from the rest pool takes him onto the next slope, where Right does nothing (the slope's pull is his speed);
 *   - a tap mid-slope jumps off the slope's face and he lands back on the moss with his speed;
 *   - at the lip: Jump pressed and held opens the leaf and carries him over the gap to the landing; no jump falls into the pit;
 *   - hurt on the moss: a heart, the slide slowed (MOSS.hurtKeep), no knock-back (the lead's ruling, 12-15);
 *   - the builder's check: a stretch over MOSS.steepest, a basin he stops in for good, a ground end with no floor: none of them lays;
 *   - the level check (levelCheck.ts 3d, mossReach.ts) slides the run as the engine does: the landing is reached over the gap; with no moss,
 *     or with the landing past the leaf's reach, it is not;
 *   - the real-engine search (realReach.ts) rides the slide too: from the top it reaches the shrine, and strands him nowhere.
 */
import test from 'node:test';
import assert from 'node:assert/strict';
import './headlessDom.ts';
import { RealPlay, withFixtureConfig } from './realPlay.ts';
import { setDifficulty } from './difficulty.ts';
import { DIRECT_LEVELS } from './direct/registry.ts';
import { layDirect, type DirectLayout } from './direct/lay.ts';
import { threadFixtureLevel } from './threadFixtureStage.ts';
import { MOSS_ROW as T, MOSS_TOY, mossToyLayout, mossToyRun } from './direct/mossHarness.ts';
import { MOSS, MOSS_SETBACK_LINE, mossAt, mossFaults, mossJump, mossPath, mossStep, mossTop, mossValley, type MossRide } from './mossSlide.ts';
import { PHYS } from './physics.ts';
import { MOSS_PIECE, mossJoins } from './pieces/mossPiece.ts';
import { validateStage } from './levelCheck.ts';
import { RealReach } from './realReach.ts';

type Setting = 'normal' | 'easy';
const SETTINGS: Setting[] = ['normal', 'easy'];
const lay = (s: Setting, L: DirectLayout = mossToyLayout(s)) => layDirect(threadFixtureLevel(MOSS_TOY), L, s);

type Eng = { mossRide: MossRide | null; damagePlayer(n: number, fromX?: number): void; mossPaths: ReturnType<typeof mossPath>[] };
/** the toy in the real engine, set just short of the moss on the top floor; `fn` plays it */
function play<R>(s: Setting, fn: (r: RealPlay, e: Eng) => R): R {
  setDifficulty(s);
  DIRECT_LEVELS[MOSS_TOY] = { id: MOSS_TOY, layouts: [{ normal: mossToyLayout('normal'), easy: mossToyLayout('easy') }] };
  try {
    return withFixtureConfig(threadFixtureLevel(MOSS_TOY), () => {
      const r = new RealPlay(MOSS_TOY, 1);
      r.useRealInput();
      r.stand(T.start - 60, T.top);
      return fn(r, r.e as unknown as Eng);
    });
  } finally {
    setDifficulty('normal');
  }
}

/** a frame's record: where he is, his speed, on the moss or not, the slope's sine under him */
type Row = { x: number; y: number; vx: number; vy: number; on: boolean; v: number; sin: number; g: boolean };
const rec = (r: RealPlay, e: Eng): Row => {
  const ride = e.mossRide;
  const sin = ride ? Math.sin(mossAt(e.mossPaths[ride.run], ride.s).a) : NaN;
  return { x: r.p.x, y: r.p.y, vx: r.p.vx, vy: r.p.vy, on: !!ride, v: ride ? ride.v : NaN, sin, g: r.p.grounded };
};

/** from the top: Right held until he steps off onto the moss, then `pad` (nothing pressed by default) for `secs` in all */
function ride(r: RealPlay, e: Eng, secs: number, pad: (row: Row, i: number) => Parameters<RealPlay['frame']>[0] = () => ({})): Row[] {
  const rows: Row[] = [];
  let on = false;
  for (let i = 0; i < secs * 30; i++) {
    r.frame(on ? pad(rows[rows.length - 1], i) : { right: true });
    rows.push(rec(r, e));
    on ||= !!e.mossRide;
  }
  return rows;
}

test('the toy lays one moss run, as written, and the moss piece draws it behind the platforms', () => {
  for (const s of SETTINGS) {
    const st = lay(s);
    assert.equal(st.moss?.length, 1);
    assert.deepEqual(st.moss![0].pts, mossToyRun().pts);
    const p = MOSS_PIECE.start(st, {} as never)!;
    // (the run on 'back', behind the platforms; and on 'world', after them, the moss's rock feathered over the end of the floor that
    //  meets the run's ground end (4-95's start floor: pieces/mossPiece.ts mossJoins, the lead's send-back 2, ENG-47B); no rocks here)
    assert.deepEqual([...p.layers], ['back', 'world']);
    assert.equal(mossJoins(st.moss!.map(mossPath), st.platforms).length, 1, 'one floor meets the run: its start floor');
  }
});

test('the run is laid out smooth: joined end to end, a dip bends up (curvature < 0), a crest bends down (> 0), no corner', () => {
  const m = mossPath(mossToyRun());
  let maxStep = 0, maxTurn = 0;
  for (let j = 1; j < m.x.length; j++) {
    maxStep = Math.max(maxStep, Math.hypot(m.x[j] - m.x[j - 1], m.y[j] - m.y[j - 1]));
    maxTurn = Math.max(maxTurn, Math.abs(m.a[j] - m.a[j - 1]));
  }
  assert.ok(maxStep <= MOSS.ds + 1e-6, `rows ${maxStep} px apart`);
  assert.ok(maxTurn < 0.05, `a corner of ${maxTurn} rad between rows`);
  const near = (x: number) => { let b = 0; for (let j = 0; j < m.x.length; j++) if (Math.abs(m.x[j] - x) < Math.abs(m.x[b] - x)) b = j; return b; };
  assert.ok(m.k[near(T.dip.x)] < 0, 'the dip bends up');
  assert.ok(m.k[near(T.rest0)] > 0, 'the rise\'s crest bends down');
  assert.ok(Math.abs(m.x[m.x.length - 1] - T.lip.x) < 1e-6 && Math.abs(m.y[m.y.length - 1] - T.lip.y) < 1e-6, 'it ends at the lip');
});

for (const s of SETTINGS) {
  test(`${s}: with no input he slides; the speed comes from the ground, a rise slows him, he rests on the rest pool and stays`, () => {
    const rows = play(s, (r, e) => ride(r, e, 9));
    const on = rows.filter((w) => w.on);
    assert.ok(on.length > 60, `on the moss ${on.length} frames`);
    const top = Math.max(...on.map((w) => Math.abs(w.v)));
    assert.ok(top >= 1.5 * PHYS.maxRun, `his top speed ${top.toFixed(0)} px/s, under 1.5x his run (${1.5 * PHYS.maxRun})`);
    assert.ok(top <= mossTop(s === 'easy') + 1e-6, `over the top speed: ${top}`);
    // (the rise: after the dip his speed falls while he climbs)
    const dipI = rows.findIndex((w) => w.x >= T.dip.x);
    const crestI = rows.findIndex((w) => w.x >= T.rest0);
    assert.ok(dipI > 0 && crestI > dipI, `dip ${dipI} crest ${crestI}`);
    assert.ok(rows[crestI].v < rows[dipI].v - 100, `the rise slowed him only from ${rows[dipI].v.toFixed(0)} to ${rows[crestI].v.toFixed(0)}`);
    // (at rest: on level moss, on the rest pool, and still there at the end; never stopped on a slope)
    const stops = on.filter((w) => w.v === 0);
    assert.ok(stops.length > 30, `stopped ${stops.length} frames`);
    for (const w of stops) assert.ok(Math.abs(w.sin) < MOSS.flat, `stopped on a slope at x ${w.x.toFixed(0)} (sine ${w.sin.toFixed(3)})`);
    const last = rows[rows.length - 1];
    assert.ok(last.on && last.v === 0 && last.x > T.rest0 && last.x < T.rest1, `he ends at ${last.x.toFixed(0)}, v ${last.v}`);
  });

  test(`${s}: the same slide twice is the same, frame for frame (the fixed step)`, () => {
    const a = play(s, (r, e) => ride(r, e, 6));
    const b = play(s, (r, e) => ride(r, e, 6));
    assert.deepEqual(a, b);
  });

  test(`${s}: walking on from the rest pool takes him onto the next slope, where Right does nothing and the slope is his speed`, () => {
    // (the first pass only: past the lip he falls into the pit and comes back to the top)
    const first = (rs: Row[]) => rs.slice(0, Math.max(0, rs.findIndex((w) => w.x > T.lip.x)));
    const rows = first(play(s, (r, e) => ride(r, e, 14, (w) => ({ right: !!w && w.x < T.rest1 + 60 }))));
    const slope2 = rows.filter((w) => w.on && w.x > T.rest1 + 80 && w.x < T.foot.x - 40);
    assert.ok(slope2.length > 10, `on the second slope ${slope2.length} frames`);
    for (let i = 1; i < slope2.length; i++) assert.ok(slope2[i].v > slope2[i - 1].v - 1e-9, 'gathering speed down the slope');
    assert.ok(Math.max(...slope2.map((w) => w.v)) > PHYS.maxRun * 1.3, 'faster than he can run');
    // (and the same slope with Right held all the way: the same speeds; left and right do nothing on a slope, the lead's ruling)
    const held = first(play(s, (r, e) => ride(r, e, 14, () => ({ right: true })))).filter((w) => w.on && w.x > T.rest1 + 80 && w.x < T.foot.x - 40);
    const at = (rs: Row[], x: number) => rs.find((w) => w.x >= x)!.v;
    assert.ok(Math.abs(at(held, T.rest1 + 300) - at(slope2, T.rest1 + 300)) < 30, 'Right held changed the slide');
  });

  test(`${s}: a tap on a slope jumps off its face; he lands back on the moss and keeps sliding`, () => {
    const rows = play(s, (r, e) => {
      const out: Row[] = [];
      let tapped = -1;
      for (let i = 0; i < 90; i++) {
        const w = out[out.length - 1];
        const tap = tapped < 0 && !!w && w.on && w.x > T.start + 250;
        if (tap) tapped = i;
        r.frame(!out.some((q) => q.on) ? { right: true } : tap ? { press: true, jump: true } : {});
        out.push(rec(r, e));
      }
      return { out, tapped };
    });
    const { out, tapped } = rows;
    assert.ok(tapped > 0, 'never on the slope');
    const before = out[tapped - 1];
    const air = out.slice(tapped, tapped + 30).filter((w) => !w.on && !w.g);
    assert.ok(air.length >= 6, `in the air ${air.length} frames`);
    assert.ok(Math.min(...air.map((w) => w.vy)) < -200, 'a real jump up off the slope');
    const back = out.slice(tapped).find((w, i) => i > 2 && w.on);
    assert.ok(back, 'never landed back on the moss');
    assert.ok(back!.v > before.v * 0.8, `his slide fell from ${before.v.toFixed(0)} to ${back!.v.toFixed(0)} on landing`);
  });

  test(`${s}: at the lip, Jump pressed and held opens the leaf over the gap to the landing; no jump drops him into the pit`, () => {
    const end = (leaf: boolean) => play(s, (r, e) => {
      let pressed = false;
      const rows = ride(r, e, 22, (w) => {
        if (!w) return {};
        const pad: Parameters<RealPlay['frame']>[0] = { right: w.x > T.rest0 - 40 && w.x < T.rest1 + 60 };
        if (leaf && w.x >= T.lip.x - 4) { pad.jump = true; if (!pressed) { pad.press = true; pressed = true; } }
        return pad;
      });
      return rows.find((w) => (w.g && !w.on && w.x > T.lip.x + 20) || w.y > T.land + 120) ?? null;
    });
    const glided = end(true), fell = end(false);
    assert.ok(glided && Math.abs(glided.y - T.land) < 2 && glided.x >= T.land0[s], `with the leaf he came down at ${JSON.stringify(glided)}`);
    assert.ok(fell && fell.y > T.land + 120 && fell.x < T.land0[s], `with no jump he did not fall into the pit: ${JSON.stringify(fell)}`);
  });

  test(`${s}: hurt on the moss: a heart, the slide slowed, no knock-back`, () => {
    const got = play(s, (r, e) => {
      ride(r, e, 1.6);
      assert.ok(e.mossRide && e.mossRide.v > 300, `not sliding fast: ${JSON.stringify(e.mossRide)}`);
      const v0 = e.mossRide!.v, hp = r.p.hp;
      r.safe = false;
      r.p.invincibleTimer = 0;
      e.damagePlayer(1, r.p.x + 40);
      const v1 = e.mossRide?.v;
      r.frame({});
      return { v0, v1, hp0: hp, hp1: r.p.hp, on: !!e.mossRide, vx: r.p.vx };
    });
    assert.equal(got.hp1, got.hp0 - 1);
    assert.ok(Math.abs(got.v1! - got.v0 * MOSS.hurtKeep) < 1e-6, `slowed from ${got.v0} to ${got.v1}`);
    assert.ok(got.on && got.vx > 0, `knocked off or back: ${JSON.stringify(got)}`);
  });
}

test('the slide itself steps the same from the same start (pure), and he is never at rest on a slope', () => {
  const m = mossPath(mossToyRun());
  const go = () => {
    const r: MossRide = { run: 0, s: 5, v: 0 };
    const out: number[] = [];
    for (let i = 0; i < 300; i++) {
      const o = mossStep([m], r, { dir: 0, easy: false }, 1 / 30);
      out.push(r.s, r.v);
      if (r.v === 0 && i > 3) assert.ok(Math.abs(Math.sin(mossAt(m, r.s).a)) < MOSS.flat, `at rest on a slope at s ${r.s}`);
      if (o.kind !== 'on') break;
    }
    return out;
  };
  assert.deepEqual(go(), go());
});

test('the builder\'s check: too steep, a ground end with no floor: neither lays; a basin is a fault only without the set-back (planted)', () => {
  const ok = mossToyLayout('normal');
  assert.doesNotThrow(() => lay('normal', ok));
  // (planted: the first slope made 40 degrees)
  const steep = mossToyLayout('normal');
  steep.beats[1].moss = [{ ...mossToyRun(), pts: [{ x: T.start, y: T.top }, { x: T.start + 300, y: T.top + 252 }, ...mossToyRun().pts.slice(1)] }];
  assert.throws(() => lay('normal', steep), /° steep, over 32°/);
  // (a U he rolls into and stops in, rising both ways, lays: the engine sets him back from it, ruling (A); the plant of the set-back
  //  taken away is the valley test below)
  const basin = mossToyLayout('normal');
  basin.beats[1].moss = [{ pts: [{ x: T.start, y: T.top }, { x: T.start + 500, y: T.top + 260 }, { x: T.start + 700, y: T.top + 260 }, { x: T.start + 1100, y: T.top + 40 }], ends: ['ground', 'lip'] }];
  assert.match(mossFaults(basin.beats[1].moss, () => true, { setBack: false }).join(), /stops in a basin/);
  // (planted: a ground end with nothing meeting it)
  assert.match(mossFaults([{ pts: [{ x: 0, y: 0 }, { x: 300, y: 100 }], ends: ['ground', 'lip'] }], () => false).join(), /ground end with no floor/);
});

for (const s of SETTINGS) {
  test(`${s}: the level check slides the run: the landing over the gap is reached; with no moss, or past the leaf's reach, it is not`, () => {
    setDifficulty(s);
    try {
      const st = lay(s);
      assert.deepEqual(validateStage(st).errors, []);
      assert.ok(validateStage({ ...st, moss: [] }).errors.some((e) => /exit platform .* not reachable/.test(e)), 'reached with no moss');
      // (planted: the landing moved 900 px further, past any leaf off the lip)
      const far = mossToyLayout(s);
      far.beats[2].x1 += 900;
      far.beats[3].x0 += 900;
      far.beats[3].x1 += 900;
      far.beats[3].floors = far.beats[3].floors!.map((f) => ({ ...f, x0: f.x0 + 900, x1: f.x1 + 900 }));
      far.beats[3].flags = far.beats[3].flags!.map((f) => ({ ...f, x: f.x + 900 }));
      const farSt = lay(s, { ...far, width: far.width + 900, exit: { ...far.exit, x: far.exit.x + 900 } });
      assert.ok(validateStage(farSt).errors.some((e) => /exit platform .* not reachable/.test(e)), JSON.stringify(validateStage(farSt).errors));
    } finally {
      setDifficulty('normal');
    }
  });
}

for (const s of SETTINGS) {
  test(`${s}: the real-engine search rides the slide: the shrine is reached from the top, no place strands him`, () => {
    setDifficulty(s);
    DIRECT_LEVELS[MOSS_TOY] = { id: MOSS_TOY, layouts: [{ normal: mossToyLayout('normal'), easy: mossToyLayout('easy') }] };
    try {
      const r = withFixtureConfig(threadFixtureLevel(MOSS_TOY), () => new RealReach(MOSS_TOY, 1).search());
      assert.ok(r.exitReached, `the shrine is never reached: ${JSON.stringify(r.notes)}`);
      assert.deepEqual(r.traps.map((a) => a.key), []);
    } finally {
      setDifficulty('normal');
    }
  });
}

test('a jump off the moss never takes his speed across: up an up-ramp (a lip) it keeps the slide\'s whole run, and rises off the face', () => {
  // (an up-ramp to a lip, 17° up, at a lip's speed)
  const m = mossPath({ pts: [{ x: 0, y: 0 }, { x: 400, y: 200 }, { x: 600, y: 140 }], ends: ['ground', 'lip'] });
  const s = m.len - 40;
  const a = mossAt(m, s).a;
  assert.ok(a < -0.2, 'not on the up-ramp');
  for (const v of [300, 450]) {
    const j = mossJump([m], { run: 0, s, v }, PHYS.jumpV);
    assert.ok(Math.abs(j.vx - v * Math.cos(a)) < 1e-9, `the jump took ${(v * Math.cos(a) - j.vx).toFixed(0)} px/s of his run`);
    assert.ok(j.vy < v * Math.sin(a) - PHYS.jumpV * 0.9, 'no jump up');
  }
});

test('a valley is legal only because the engine sets him back from it: with the set-back taken away the check finds the trap (planted)', () => {
  // (4-95's foot before its up-ramp lip is a valley: a slide from rest on the ramp stops there, rising both ways)
  assert.deepEqual(mossFaults([mossToyRun()], () => true), []);
  assert.match(mossFaults([mossToyRun()], () => true, { setBack: false }).join(), /stops in a basin/);
  const m = mossPath(mossToyRun());
  const r: MossRide = { run: 0, s: m.len - 6, v: 0 };
  for (let t = 0; t < 3600 && !(r.v === 0 && t > 3); t++) mossStep([m], r, { dir: 0, easy: false }, 1 / 30);
  assert.ok(mossValley(m, r.s), `stopped at x ${mossAt(m, r.s).x.toFixed(0)}, not in the valley`);
});

for (const s of SETTINGS) {
  test(`${s}: stopped in a valley he is set back to the flag after MOSS.stuck, nothing lost; Dot says so the first time only`, () => {
    const got = play(s, (r, e) => {
      const eng = e as unknown as Eng & { checkpoint: { x: number; y: number }; lives: number };
      const lives0 = eng.lives, hp0 = r.p.hp, said0 = r.said.length;
      const backs: Array<{ stuck: number; back: number }> = [];
      let on = false, cut = false, stuck = -1;
      for (let i = 0; i < 30 * 60 && backs.length < 2; i++) {
        const ride = e.mossRide;
        // (Right to step off the top and to walk on from the rest pool; nothing on the slopes)
        const walk = !on || (!!ride && ride.v === 0 && r.p.x > T.rest0 - 50 && r.p.x < T.rest1 + 20);
        r.frame(walk ? { right: true } : {});
        on ||= !!e.mossRide;
        // (planted: on the up-ramp to the lip his slide cut to a crawl, as a hit there would: he cannot clear it, and rolls back down)
        if (!cut && e.mossRide && r.p.x > T.foot.x + 40) { e.mossRide.v = 120; cut = true; }
        if (cut && e.mossRide && e.mossRide.v === 0 && stuck < 0) stuck = i;
        if (cut && !e.mossRide && r.p.grounded && Math.abs(r.p.x - eng.checkpoint.x) < 2 && Math.abs(r.p.y - eng.checkpoint.y) < 2) {
          backs.push({ stuck, back: i });
          cut = false;
          on = false;
          stuck = -1;
        }
      }
      return { backs, lives: eng.lives - lives0, hp: r.p.hp - hp0, said: r.said.slice(said0).map((q) => q.text) };
    });
    assert.equal(got.backs.length, 2, `set back ${got.backs.length} times`);
    for (const b of got.backs) {
      assert.ok(b.stuck > 0, 'never stopped in the valley');
      const waited = (b.back - b.stuck) / 30;
      assert.ok(waited >= MOSS.stuck - 0.07 && waited <= MOSS.stuck + 0.2, `set back ${waited.toFixed(2)} s after he stopped`);
    }
    assert.equal(got.lives, 0, 'a life lost');
    assert.equal(got.hp, 0, 'a heart lost');
    assert.equal(got.said.filter((t) => t === MOSS_SETBACK_LINE).length, 1, `Dot's line: ${JSON.stringify(got.said)}`);
  });
}
