// THE WANT KIT ON ITS TOY ROWS (ENG-39A; direct/wantHarness.ts: 3-81 the bat, 3-80 the cub), on the REAL engine (RealPlay) and as laid:
// each toy lays CLEAN on both settings (validateStage, the builder's check wantFaults); the builder's check catches a planted fault of
// every test kind; the bat's gap holds him with a push that never costs a heart, Dot points after the wrong tries, hanging still on its
// hook 2 s calms it and opens the gap; the cub (the jaguar's own drop, laid under its want) is beaten by nothing, its calm survives a
// put-back, its taught act goes through its whole tell, and a held body tells and never acts. RED on db2b3351a (no want kit), GREEN after.
import test from 'node:test';
import assert from 'node:assert/strict';
import './headlessDom.ts';
import { RealPlay, withFixtureConfig } from './realPlay.ts';
import { setDifficulty } from './difficulty.ts';
import { DIRECT_LEVELS } from './direct/registry.ts';
import { layDirect, type DirectLayout, type Setting } from './direct/lay.ts';
import { threadFixtureLevel } from './threadFixtureStage.ts';
import { BAT_ROW, CUB_ROW, WANT_BAT_TOY, WANT_CUB_TOY, batToyLayout, cubToyLayout } from './direct/wantHarness.ts';
import { validateStage } from './levelCheck.ts';
import { SHUT, wantFaults } from './wants/check.ts';
import { DOUBLE_RISE, FORGIVE } from './physics.ts';
import { hurt, newPredator, stepPredator, tellAt, tellOf } from './predators/core.ts';
import { JAGUAR } from './predators/world3.ts';
import { underWant } from './predators/ways.ts';
import type { WantRow } from './wants/types.ts';
import type { WantPlay } from './wantPlay.ts';
import type { CastPlay } from './castPlay.ts';
import type { Enemy, Platform, Rope, Vine } from './types.ts';

const TOYS = { [WANT_BAT_TOY]: batToyLayout, [WANT_CUB_TOY]: cubToyLayout } as const;
type Id = keyof typeof TOYS;
const laid = (id: Id, s: Setting) => {
  const cfg = threadFixtureLevel(id);
  return withFixtureConfig(cfg, () => layDirect(cfg, TOYS[id](s), s));
};

for (const id of [WANT_BAT_TOY, WANT_CUB_TOY] as const) {
  for (const s of ['normal', 'easy'] as const) {
    test(`${id} ${s}: lays CLEAN (validateStage []), its want row laid with its hook, wall and body`, () => {
      const st = laid(id, s);
      assert.deepEqual(validateStage(st).errors, [], `${id} ${s}`);
      const w = (st as unknown as { proto: { wants: Array<WantRow & { wall?: number }> } }).proto.wants;
      assert.equal(w.length, 1);
      const wall = st.platforms.find((p) => p.id === w[0].wall);
      assert.ok(wall && wall.art === 'kit' && wall.type === 'solid', 'its wall is laid, drawn by the want');
      if (id === WANT_BAT_TOY) assert.ok((st.ropes ?? []).some((r) => r.x0 === BAT_ROW.hook[0] && r.x1 === BAT_ROW.hook[1]), 'its hook is a rope');
      else {
        const cub = st.enemies.find((e) => e.kitWant === 'cub');
        assert.ok(cub && cub.type === 'jaguar', 'its body is the jaguar, laid under its want');
      }
    });
  }
}

test('wantFaults: the toys are clean, and a planted fault of every test kind is caught', () => {
  const st = laid(WANT_CUB_TOY, 'normal');
  const bat = laid(WANT_BAT_TOY, 'normal');
  const world = (x: typeof st, extra: Partial<Parameters<typeof wantFaults>[1]> = {}) => ({ platforms: x.platforms as Platform[], ropes: x.ropes as Rope[], vines: x.vines as Vine[], enemies: x.enemies as Enemy[], width: x.config.levelWidth, world: 3, ...extra });
  const rowsOf = (x: typeof st) => (x as unknown as { proto: { wants: Array<WantRow & { wall?: number }> } }).proto.wants;
  const cub = rowsOf(st)[0], b = rowsOf(bat)[0];
  assert.deepEqual(wantFaults([cub], world(st)), []);
  assert.deepEqual(wantFaults([b], world(bat)), []);
  const caught = (rows: Array<WantRow & { wall?: number }>, x: typeof st, what: RegExp, extra = {}) => {
    const f = wantFaults(rows, world(x, extra));
    assert.ok(f.some((m) => what.test(m)), `expected ${what}: ${f.join('; ') || 'none'}`);
  };
  // hangNear
  caught([{ ...b, hook: undefined }], bat, /needs its hook/);
  caught([{ ...b, hook: { ...b.hook!, up: 300 } }], bat, /not laid as a rope|within one jump's catch/);
  caught([{ ...b, hook: { x0: 1150, x1: 1190, up: 160 } }], bat, /runs into its own block|not laid as a rope/);
  caught([{ ...b, hook: { ...b.hook!, up: 60 } }], bat, /feet on the floor|not laid as a rope/);
  // endured
  caught([{ ...cub, seat: { x0: 1700, x1: 1740, y: CUB_ROW.boughY } }], st, /inside its sight/);
  caught([{ ...cub, seat: { x0: 1500, x1: 1560, y: CUB_ROW.boughY } }], st, /past its sit/);
  caught([{ ...cub, seat: { ...cub.seat!, y: 600 } }], st, /not on one floor/);
  caught([{ ...cub, teach: { at: 1700, fruit: CUB_ROW.cub } }], st, /in its reach/);
  caught([{ ...cub, teach: { at: 1400, fruit: 1600 } }], st, /not where its act lands/);
  {
    const noVine = world(st, { vines: [] });
    const f = wantFaults([cub], noVine);
    assert.ok(f.some((m) => /no climb or hop reaches its seat/.test(m)), f.join('; '));
  }
  // (the opens wall must stand on a floor and be laid)
  caught([{ ...b, wall: undefined }], bat, /what it opens is not laid/);
  caught([{ ...b, opens: { x: 5000, floor: 770 } }], bat, /no floor under what it opens/);
  {
    // (a free-standing wall with a ledge near it, within a double jump of its top: a step, not a bar; planted by laying one 150 px off)
    const wall = (bat.platforms as Platform[]).find((p) => p.id === b.wall)!;
    const ledge = { id: 9999, x: wall.x - 300, y: wall.y + 120, width: 150, height: 30, type: 'solid' } as Platform;
    const f = wantFaults([b], { ...world(bat), platforms: [...(bat.platforms as Platform[]), ledge] });
    assert.ok(f.some((m) => /a jump could land him on it/.test(m)), f.join('; '));
    // (ENG-39C's planted RED for the lip's hoist: a floor near it at the OLD shut line, DOUBLE_RISE + 30 under its top + 4, passed the old
    //  rule; his real reach is DOUBLE_RISE + the 26 px hoist, so the new rule (that + 15) refuses it; and a floor past the new line passes)
    {
      const old = { id: 9997, x: wall.x - 300, y: wall.y + DOUBLE_RISE + 34, width: 150, height: 30, type: 'solid' } as Platform;
      const f2 = wantFaults([b], { ...world(bat), platforms: [...(bat.platforms as Platform[]), old] });
      assert.ok(f2.some((m) => /a jump could land him on it/.test(m)), `the old shut line is in his real reach: ${f2.join('; ')}`);
      assert.equal(SHUT.over, DOUBLE_RISE + FORGIVE.normal.mantle + 15);
      const past = { ...old, y: wall.y + SHUT.over + 1 };
      assert.deepEqual(wantFaults([b], { ...world(bat), platforms: [...(bat.platforms as Platform[]), past] }), []);
    }
    // (a rope near it hung so his feet are within reach of its top: the same)
    const rope = { id: 99, x0: wall.x - 200, x1: wall.x - 100, y: wall.y - 20, g0: 770, g1: 770, required: false, look: 'root', speed: 85 } as unknown as Rope;
    const g = wantFaults([b], { ...world(bat), ropes: [...((bat.ropes ?? []) as Rope[]), rope] });
    assert.ok(g.some((m) => /the rope at .* a jump could land him on it/.test(m)), g.join('; '));
    // (a roof that overhangs the wall on both sides: jumped up into before the wall; planted)
    const roof = { id: 9998, x: wall.x - 60, y: 0, width: wall.width + 120, height: wall.y, type: 'solid' } as Platform;
    const h = wantFaults([b], { ...world(bat), platforms: [...(bat.platforms as Platform[]), roof] });
    assert.ok(h.some((m) => /overhangs it on both sides/.test(m)), h.join('; '));
    // (and flush on its near side, it is shut by its roof)
    const flush = { ...roof, x: wall.x, width: wall.width + 60 };
    assert.deepEqual(wantFaults([b], { ...world(bat), platforms: [...(bat.platforms as Platform[]), flush] }), []);
  }
  // (an unknown kind)
  caught([{ ...b, kind: 'nobody' }], bat, /no want kind/);
});

test("wantFaults: 'delivered' needs its trader and 'ledHome' its follower, each by the want's own id (planted)", async () => {
  const { WANT_KINDS } = await import('./wants/kinds.ts');
  const st = laid(WANT_BAT_TOY, 'normal');
  const W = { platforms: st.platforms as Platform[], ropes: st.ropes as Rope[], vines: st.vines as Vine[], enemies: st.enemies as Enemy[], width: 2600 };
  const kinds = WANT_KINDS as Record<string, (typeof WANT_KINDS)[string]>;
  kinds.__del = { kind: '__del', test: { kind: 'delivered', item: 'mango' }, tell: { every: 2, seconds: 1 }, notThat: { push: 40, on: ['touch'] }, dotAfter: { normal: 2, easy: 1 } };
  kinds.__home = { ...kinds.__del, kind: '__home', test: { kind: 'ledHome' } };
  try {
    const d: WantRow = { id: 'mum', kind: '__del', x: 1200, floor: 770 };
    const h: WantRow = { id: 'sal', kind: '__home', x: 1200, floor: 770 };
    assert.ok(wantFaults([d], W).some((m) => /no trader with its id 'mum'/.test(m)));
    assert.deepEqual(wantFaults([d], { ...W, traders: ['mum'] }), []);
    assert.ok(wantFaults([h], W).some((m) => /no follower with its id 'sal'/.test(m)));
    assert.deepEqual(wantFaults([h], { ...W, followers: ['sal'] }), []);
    assert.ok(wantFaults([{ ...d, lane: { x0: 1300, x1: 1500 } }], { ...W, traders: ['mum'] }).some((m) => /off its lane/.test(m)));
  } finally {
    delete kinds.__del;
    delete kinds.__home;
  }
});

/** the toy on the real engine */
function play(id: Id, setting: Setting) {
  setDifficulty(setting);
  DIRECT_LEVELS[id] = { id, layouts: [{ normal: TOYS[id]('normal'), easy: TOYS[id]('easy') }] };
  const r = withFixtureConfig(threadFixtureLevel(id), () => new RealPlay(id, 1));
  const e = r.e as unknown as { wants: WantPlay; cast: CastPlay; player: { x: number; y: number; hp: number; hanging?: boolean; grounded: boolean }; platforms: Platform[]; stop(): void };
  const n = (k: number, pad = {}) => { for (let i = 0; i < k; i++) r.frame(pad); };
  const go = (x: number) => {
    const dir = x > e.player.x ? 1 : -1;
    for (let i = 0; i < 900 && (x - e.player.x) * dir > 4; i++) r.frame(dir > 0 ? { right: true } : { left: true });
    n(10);
  };
  return { r, e, n, go, done() { e.stop(); delete DIRECT_LEVELS[id]; setDifficulty('normal'); } };
}

for (const setting of ['normal', 'easy'] as const) {
  test(`3-81 ${setting}: the bat's gap holds him with a push that costs no heart; Dot points after the wrong tries; hanging still on its hook 2 s calms it and the gap opens`, () => {
    const { r, e, n, go, done } = play(WANT_BAT_TOY, setting);
    try {
      const run = e.wants.runs[0];
      const hp = e.player.hp;
      // (walk into the gap, again and again: pushed back each time, never past its wall, never a heart)
      for (let k = 0; k < 4; k++) {
        for (let i = 0; i < 90; i++) r.frame({ right: true });
        assert.ok(e.player.x < BAT_ROW.bat, `held out of the gap (x ${e.player.x.toFixed(0)})`);
        n(30);
      }
      assert.equal(e.player.hp, hp, 'a not-that never costs a heart');
      assert.ok(run.s.wrong >= 2, `wrong tries ${run.s.wrong}`);
      assert.equal(run.s.pointed, true, "Dot points at the hook after the setting's wrong tries");
      assert.notEqual(run.s.phase, 'calm');
      // (hang on the hook, still, 2 s)
      go((BAT_ROW.hook[0] + BAT_ROW.hook[1]) / 2);
      r.frame({ press: true, jump: true, up: true });
      for (let i = 0; i < 30 && !e.player.hanging; i++) r.frame({ jump: true, up: true });
      assert.ok(e.player.hanging, 'he caught the hook');
      n(45);
      assert.notEqual(run.s.phase, 'calm', 'not yet: 1.5 s');
      n(20);
      assert.equal(run.s.phase, 'calm', 'calmed after 2 s still on its hook');
      n(30);
      assert.equal(run.wall!.broken, true, 'the gap is open');
      // (and he walks through)
      r.frame({ down: true });
      n(20);
      go(BAT_ROW.flag + 100);
      assert.ok(e.player.x > BAT_ROW.wall + 100, 'through the gap');
    } finally {
      done();
    }
  });
}

test('3-80: the cub is beaten by nothing (a punch glances off), its calm survives a put-back, and its rounds stay through a lost heart', () => {
  const { e, done } = play(WANT_CUB_TOY, 'normal');
  try {
    const run = e.wants.runs[0];
    const m = e.cast.member(run.body!)!;
    assert.deepEqual(Object.keys(m.def.beatenBy), ['want'], 'laid under its want: its want is its only way');
    assert.equal(e.cast.beat(run.body!, 'punch', 1, 0), false, 'a punch does nothing to it');
    run.s.rounds = 2;
    e.cast.calm(false);
    assert.equal(run.s.rounds, 2, 'rounds kept through a put-back');
    m.s.phase = 'calm';
    e.cast.calm(false);
    assert.equal(m.s.phase, 'calm', 'calm survives a put-back');
  } finally {
    done();
  }
});

test("tellAt (the taught act): only from rest at home, cool; the act comes only after the WHOLE tell (the one door); a HELD body tells and never acts", () => {
  const def = underWant(JAGUAR);
  const s = newPredator(def, { x: 500, y: 300, minX: 500, maxX: 500 });
  const sc = (t: number) => ({ t, dt: 1 / 30, hero: { x: 2000, y: 500, facing: 1 as const, still: false, covered: false }, easy: false });
  s.cool = 1;
  assert.equal(tellAt(def, s, 500, 500), false, 'not while cool');
  s.cool = 0;
  assert.equal(tellAt(def, s, 500, 500), true);
  assert.equal(s.phase, 'tell');
  assert.equal(s.aimY, 500);
  const need = tellOf(def, false);
  let t = 0;
  for (; t < need - 0.05; t += 1 / 30) stepPredator(def, s, sc(t));
  assert.equal(s.phase, 'tell', 'still telling just before the tell is up');
  for (let i = 0; i < 6; i++) stepPredator(def, s, sc((t += 1 / 30)));
  assert.equal(s.phase, 'act', 'its act after the whole tell');
  assert.equal(hurt(def, s), null, 'the taught act hurts nobody (it is there to be seen)');
  for (let i = 0; i < 60 && s.phase === 'act'; i++) stepPredator(def, s, sc((t += 1 / 30)));
  assert.equal(s.taught, false, 'taught once: its next act is its own');
  assert.equal(tellAt(def, s, 500, 500), false, 'not mid-act');
  // a held body: its tell runs, then it stands down, never acting
  const h = newPredator(def, { x: 500, y: 300, minX: 500, maxX: 500 });
  h.held = true;
  tellAt(def, h, 500, 500);
  for (let i = 0; i < 120; i++) {
    stepPredator(def, h, sc(i / 30));
    assert.notEqual(h.phase, 'act', 'held: never its act');
  }
});

for (const setting of ['normal', 'easy'] as const) {
  test(`3-81 ${setting}: the bat's shut gap: no jump from the floor at it, nor off its hook, gets him past its post (real flights)`, () => {
    const { r, e, n, done } = play(WANT_BAT_TOY, setting);
    try {
      const wall = e.wants.runs[0].wall!;
      const p = e.player as unknown as { x: number; y: number; vx: number; vy: number; grounded: boolean; climbing: boolean; hanging: boolean; facing: number };
      const doubleRight = () => {
        r.frame({ press: true, right: true, up: true });
        for (let i = 0; i < 12; i++) r.frame({ jump: true, right: true });
        for (let i = 0; i < 4; i++) r.frame({ right: true });
        r.frame({ press: true, right: true });
        for (let i = 0; i < 12; i++) r.frame({ jump: true, right: true });
        let most = -Infinity;
        for (let i = 0; i < 90; i++) { r.frame({ right: true }); most = Math.max(most, p.x); }
        return most;
      };
      for (const x0 of [wall.x - 200, wall.x - 60]) {
        Object.assign(p, { x: x0, y: BAT_ROW.floor, vx: 0, vy: 0, grounded: true, climbing: false, hanging: false, facing: 1 });
        n(40);
        for (let i = 0; i < 8; i++) r.frame({ right: true });
        const most = doubleRight();
        assert.ok(most < wall.x, `from x ${x0} he reached x ${most.toFixed(0)}, the post is at ${wall.x}`);
      }
      // (off the hook: caught at its right end, then a jump and a double toward the post)
      Object.assign(p, { x: (BAT_ROW.hook[0] + BAT_ROW.hook[1]) / 2, y: BAT_ROW.floor, vx: 0, vy: 0, grounded: true, climbing: false, hanging: false, facing: 1 });
      n(40);
      r.frame({ press: true, jump: true, up: true });
      for (let i = 0; i < 30 && !p.hanging; i++) r.frame({ jump: true, up: true });
      assert.ok(p.hanging, 'he caught the hook');
      for (let i = 0; i < 40; i++) r.frame({ right: true });
      const most = doubleRight();
      assert.ok(most < wall.x, `off the hook he reached x ${most.toFixed(0)}, the post is at ${wall.x}`);
    } finally {
      done();
    }
  });

  test(`3-80 ${setting}: the shut bar is the way's end: no jump off the bough's end, nor from the bridge, gets him past it (real flights)`, () => {
    const { r, e, n, done } = play(WANT_CUB_TOY, setting);
    try {
      const wall = e.wants.runs[0].wall!;
      const fly = (x: number, y: number) => {
        const p = e.player as unknown as { x: number; y: number; vx: number; vy: number; grounded: boolean; climbing: boolean; facing: number };
        Object.assign(p, { x, y, vx: 0, vy: 0, grounded: true, climbing: false, facing: 1 });
        n(5);
        // (a run-up, the flick held, the second jump at the top, steering right all the way down)
        for (let i = 0; i < 8; i++) r.frame({ right: true });
        r.frame({ press: true, right: true });
        for (let i = 0; i < 12; i++) r.frame({ jump: true, right: true });
        for (let i = 0; i < 4; i++) r.frame({ right: true });
        r.frame({ press: true, right: true });
        for (let i = 0; i < 12; i++) r.frame({ jump: true, right: true });
        let most = -Infinity;
        for (let i = 0; i < 90; i++) { r.frame({ right: true }); most = Math.max(most, e.player.x); }
        return most;
      };
      const offBough = fly(CUB_ROW.bough[1] - 60, CUB_ROW.boughY);
      assert.ok(offBough < wall.x, `off the bough's end he reached x ${offBough.toFixed(0)}, the bar is at ${wall.x}`);
      const fromBridge = fly(wall.x - 200, CUB_ROW.floor);
      assert.ok(fromBridge < wall.x, `from the bridge he reached x ${fromBridge.toFixed(0)}`);
      const atIt = fly(wall.x - 40, CUB_ROW.floor);
      assert.ok(atIt < wall.x, `from right at it he reached x ${atIt.toFixed(0)}`);
    } finally {
      done();
    }
  });
}

test("a body that STAYS after its calm (WantDef.calm absent: the pangolin mum's) keeps still where it was calmed, and its wall lifts at once", async () => {
  const { JAGUAR_CUB } = await import('./wants/kinds.ts');
  const was = JAGUAR_CUB.calm;
  (JAGUAR_CUB as { calm?: 'walk' | 'stay' }).calm = undefined;
  const { r, e, n, done } = play(WANT_CUB_TOY, 'normal');
  try {
    const run = e.wants.runs[0];
    const m = e.cast.member(run.body!)!;
    // (calmed on its post: the last round's sit, as the bots earn it; given once its body is back on its post (ENG-BAT job 7: given at
    //  once it was calmed at y 767.7, down at the fruit 207 px under its post, the case a body is now taken home from first))
    for (let i = 0; i < 30 * 10 && Math.abs(m.s.y - m.s.homeY) > 0.5; i++) r.frame();
    assert.ok(Math.abs(m.s.y - m.s.homeY) <= 0.5, `on its post before the last round (y ${m.s.y.toFixed(1)}, its post ${m.s.homeY})`);
    // (and resting through the sit, so the round is won with it there: its next act held off by its own cool-down)
    m.s.cool = 99;
    run.s.rounds = 3;
    run.acts = run.s.acts + 1;
    Object.assign(e.player, { x: (CUB_ROW.seat[0] + CUB_ROW.seat[1]) / 2, y: CUB_ROW.boughY, vx: 0, vy: 0, grounded: true });
    for (let i = 0; i < 60 && run.s.phase !== 'calm'; i++) r.frame();
    assert.equal(run.s.phase, 'calm');
    const at = { x: m.s.x, y: m.s.y };
    n(10);
    assert.equal(run.wall!.broken, true, 'its wall lifted at once');
    n(150);
    assert.deepEqual({ x: m.s.x, y: m.s.y }, at, 'it stayed where it was calmed');
    assert.equal(run.part, 'done');
  } finally {
    (JAGUAR_CUB as { calm?: 'walk' | 'stay' }).calm = was;
    done();
  }
});

// THE WANT'S LINES ON NORMAL (ENG-BAT job 4): engine.ts stepWants sent a want's point and calmed lines BARE (this.guide): engine story
// chatter that Tips, Normal's default, drops (dotGuideHelp.ts helpAllows), so on Normal the bat was calmed and its line never shown
// (DIRECT-39's real-page trace). They are the level's own laid lines now (sayLaid, by Dot), as 3-6's crouch lines (ENG-36K).
// (the toy row has no words: two made-up lines are put on its row here, never a level's)
for (const setting of ['normal', 'easy'] as const) {
  test(`3-81 ${setting}: a want's point and calmed lines are said as the level's laid lines (Dot), and her queue lets them up on Tips and Help`, () => {
    const { r, e, n, go, done } = play(WANT_BAT_TOY, setting);
    try {
      const run = e.wants.runs[0] as unknown as { row: { say?: { point?: string; calmed?: string } }; s: { phase: string } };
      const words = { point: 'Toy point line.', calmed: 'Toy calmed line.' };
      run.row.say = words;
      for (let k = 0; k < 4; k++) {
        for (let i = 0; i < 90; i++) r.frame({ right: true });
        n(30);
      }
      go((BAT_ROW.hook[0] + BAT_ROW.hook[1]) / 2);
      r.frame({ press: true, jump: true, up: true });
      for (let i = 0; i < 30 && !e.player.hanging; i++) r.frame({ jump: true, up: true });
      n(80);
      assert.equal(run.s.phase, 'calm', 'calmed');
      for (const [k, text] of Object.entries(words)) {
        const line = r.said.find((l) => l.text === text);
        assert.ok(line, `${setting}: the ${k} line was said`);
        assert.equal(line!.o?.laid, true, `${setting}: the ${k} line is laid (the level's own words)`);
        assert.equal(line!.o?.who, 'Dot', `${setting}: by Dot`);
        for (const help of ['reminders', 'teach'] as const) assert.ok(r.shows(line!, help), `${setting}: the ${k} line shows on ${help}`);
      }
    } finally {
      done();
    }
  });
}
