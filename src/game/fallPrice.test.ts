/**
 * WHAT A FALL COSTS on a hand-made level (ENG-W5T; the lead, 12-22; fallPrice.ts, engine.ts pricedFall, direct/lay.ts `fall`). In the REAL
 * engine (its own loseLife), toy direct/fallHarness.ts 5-97, both settings. One test a rule:
 *   1 Normal: a heart, back on the ledge he left, blinking, and a held thumb does not walk him off; the last heart is a life. Easy: nothing lost.
 *   2 the same for water.          3 World 5's levels have it unasked; a level may say 'life'; Worlds 1 to 4's laid levels carry nothing.
 *   4 never on a crumbled piece: the ledge before; every crumbled piece whole again.     5 never on a moving one (the rail trolley's tray).
 *   6 ground that has moved or gone since: the ground before it.      7 nothing under way meets him: the timed pieces to their start, shots
 *   in the air gone, set down clear of a creature and of a prop.      8 a tall level: a fall to a bough below is a landing.
 *   9 'rest': back at the last golden post; its orchid picked, the rest before it; none, the start.
 *  10 every bot, both settings, to the shrine.
 */
import './headlessDom.ts';
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { DIRECT_LEVELS } from './direct/registry.ts';
import { layDirect, type DirectLayout } from './direct/lay.ts';
import { withFixtureConfig, RealPlay } from './realPlay.ts';
import { setDifficulty } from './difficulty.ts';
import { validateStage } from './levelCheck.ts';
import { threadFixtureLevel } from './threadFixtureStage.ts';
import { generateAllLevels } from './worldsData.ts';
import { generateStage } from './stageGenerator.ts';
import { moveOf } from './dotGuide.ts';
import { fallPriceAt, type FallPrices } from './fallPrice.ts';
import { FALL_ROW as R, FALL_TOY, fallToyLayout } from './direct/fallHarness.ts';
import type { Platform } from './types.ts';

const { castRun, CAST_BOTS } = await import('../../tools/inspect/castBots.ts');
type S = 'normal' | 'easy';
type Eng = { lives: number; loseLife?: unknown; platforms: Platform[]; enemies: Array<Record<string, unknown>>; hazards: unknown[]; pieces: Array<{ respawn?: () => void }>; checkpoint: { x: number; y: number }; currentStage: { fallPrice?: FallPrices } };
const E = (sim: RealPlay) => sim.e as unknown as Eng;

function play(s: S, change: (L: DirectLayout) => void = () => {}): RealPlay {
  setDifficulty(s);
  const lay = (k: S) => { const L = structuredClone(fallToyLayout(k)); change(L); return L; };
  DIRECT_LEVELS[FALL_TOY] = { id: FALL_TOY, layouts: [{ normal: lay('normal'), easy: lay('easy') }] };
  try {
    const sim = withFixtureConfig(threadFixtureLevel(FALL_TOY), () => new RealPlay(FALL_TOY, 1));
    sim.safe = false;
    // (the engine's own lost life: the harness stubs it)
    delete E(sim).loseLife;
    return sim;
  } finally {
    delete DIRECT_LEVELS[FALL_TOY];
  }
}
/** he stands at x on the floor at y a moment, then is over the drop at `over` and falls, until he is set down again (or 4 s) */
function standAt(sim: RealPlay, x: number, y: number = R.y) {
  sim.stand(x, y);
  sim.p.invincibleTimer = 0;
  for (let i = 0; i < 6; i++) sim.frame();
  assert.ok(sim.p.grounded, `standing at ${x}`);
}
function fall(sim: RealPlay, over: number, from = R.height - 60) {
  const lives = E(sim).lives;
  Object.assign(sim.p, { x: over, y: from, vx: 0, vy: 300, grounded: false, invincibleTimer: 0 });
  for (let i = 0; i < 120; i++) {
    sim.frame();
    if (sim.p.y < from - 40 || E(sim).lives !== lives) return;
  }
  assert.fail('never set back');
}
const settle = (sim: RealPlay, n = 30) => { for (let i = 0; i < n; i++) sim.frame(); };

for (const water of [false, true]) {
  test(`${water ? '2 deadly water' : '1 a drop'}: Normal a heart and back on the ledge he left, the last heart a life; Easy nothing lost; a held thumb does not walk him off`, () => {
    for (const s of ['normal', 'easy'] as const) {
      const sim = play(s, (L) => { if (water) L.waterY = 1100; });
      const from = water ? 1080 : undefined;
      const max = sim.p.maxHp, lives = E(sim).lives;
      sim.p.hp = max;
      const [g0, g1] = R.gaps.one;
      for (let n = 1; n <= 3; n++) {
        standAt(sim, g0 - 34);
        fall(sim, (g0 + g1) / 2, from);
        assert.equal(sim.p.hp, s === 'easy' ? max : max - n, `${s}, fall ${n}: hearts`);
        assert.equal(E(sim).lives, lives, `${s}, fall ${n}: no life`);
        assert.ok(sim.p.x < g0 - 100 && sim.p.x > g0 - 400 && Math.abs(sim.p.y - R.y) < 30, `${s}, fall ${n}: on the ledge he left, in from its edge (${sim.p.x.toFixed(0)}, ${sim.p.y.toFixed(0)})`);
        assert.ok(sim.p.invincibleTimer > 1, `${s}: blinking`);
        // (the thumb still held right as he comes back: half a second later he is still on it)
        for (let i = 0; i < 15; i++) sim.frame({ right: true });
        assert.ok(sim.p.x < g0 && sim.p.grounded, `${s}: a held thumb has not walked him off (${sim.p.x.toFixed(0)})`);
      }
      if (s === 'normal') {
        sim.p.hp = 1;
        standAt(sim, g0 - 34);
        fall(sim, (g0 + g1) / 2, from);
        assert.equal(E(sim).lives, lives - 1, 'the last heart: a life');
        settle(sim, 60);
        assert.equal(sim.p.hp, max, 'back at his flag with all his hearts, as after any lost life');
      }
    }
    setDifficulty('normal');
  });
}

/** the one level of World 5 whose falls cost otherwise than a heart and back to the ledge, named by hand so that a price changed by accident is red: 5-5, where a
 *  fall puts him back at his last flag or golden orchid (that is what its orchids are for; the lead's ruling, 12-23) */
const SAID: Readonly<Record<string, string>> = { '5-5': 'rest' };

test("3 the price: World 5's hand-made levels 'heart' unasked, a level or a beat says its own, a wrong word is refused; Worlds 1 to 4's laid levels carry none", () => {
  const cfg = threadFixtureLevel(FALL_TOY);
  const price = (change: (L: DirectLayout) => void) => { const L = structuredClone(fallToyLayout('normal')); change(L); return (layDirect(cfg, L, 'normal') as unknown as Eng['currentStage']).fallPrice; };
  const p = price(() => {});
  assert.equal(p?.all, 'heart');
  assert.equal(fallPriceAt(p, 1000), 'heart');
  assert.equal(fallPriceAt(p, R.gaps.rest[0] + 50), 'rest', "a beat's own");
  assert.equal(fallPriceAt(price((L) => { L.fall = 'life'; }), 1000), 'life');
  assert.throws(() => price((L) => { L.beats[0].fall = 'hart' as never; }), /beat 'A a drop': a fall costs heart, rest, life, not 'hart'/);
  let laid = 0;
  for (const c of generateAllLevels()) if (DIRECT_LEVELS[c.id]) {
    const f = (generateStage({ ...c, unlocked: true }, 'normal') as unknown as Eng['currentStage']).fallPrice;
    if (c.worldIndex < 5) { laid++; assert.equal(f, undefined, `${c.id}: as it was`); }
    else if (c.worldIndex === 5) assert.equal(f?.all, SAID[c.id] ?? 'heart', `${c.id}`);
  }
  assert.ok(laid >= 10, `${laid} hand-made levels of Worlds 1 to 4 looked at`);
  // (said 'life': a life, at once)
  const sim = play('normal', (L) => { L.fall = 'life'; });
  const lives = E(sim).lives;
  standAt(sim, 700);
  fall(sim, 980);
  assert.equal(E(sim).lives, lives - 1);
});

test('4 off a crumbling run: back on the solid ledge before it, never on a crumbling piece, and every crumbled piece is whole again', () => {
  for (const s of ['normal', 'easy'] as const) {
    const sim = play(s);
    standAt(sim, R.gaps.crumble[0] - 40);
    const shelves = E(sim).platforms.filter((q) => q.type === 'fragile');
    assert.equal(shelves.length, 3);
    // (over the run, a stop on each: it goes under him)
    for (const q of shelves) {
      sim.stand(q.x + 60, q.y);
      for (let i = 0; i < 90 && !q.broken; i++) { sim.p.x = q.x + 60; sim.frame(); }
      assert.ok(q.broken, `${s}: it crumbled`);
    }
    fall(sim, 2180);
    assert.ok(sim.p.x < R.gaps.crumble[0] && sim.p.x > R.gaps.one[1], `${s}: back before the run (${sim.p.x.toFixed(0)})`);
    assert.ok(shelves.every((q) => !q.broken), `${s}: every shelf whole again`);
  }
  setDifficulty('normal');
});

test("5 off a moving piece: the rail trolley's tray is never where he is put back, the bark before it is", () => {
  const sim = play('normal');
  standAt(sim, 2650);
  const w5 = (sim.e as unknown as { w5: { trolleyView: Array<{ tr: { body: number }; st: { x: number; phase: string } }> } }).w5;
  const body = E(sim).platforms.find((q) => q.id === w5.trolleyView[0].tr.body)!;
  let rode = 0;
  for (let i = 0; i < 30 * 30 && !(rode > 30 && body.x > R.gaps.rail[0] + 40 && body.x < R.gaps.rail[1] - 140); i++) {
    if (!body.broken && !sim.p.grounded === false && sim.standingOn !== body.id && i > 60) Object.assign(sim.p, { x: body.x + body.width / 2, y: body.y, vy: 0, grounded: true });
    sim.frame();
    if (sim.standingOn === body.id) rode++;
  }
  assert.ok(rode > 30, `he rode its tray (${rode} frames, at ${body.x.toFixed(0)})`);
  fall(sim, 3200);
  settle(sim, 6);
  assert.ok(sim.p.x < R.gaps.rail[0] && sim.p.x > R.gaps.crumble[1] && Math.abs(sim.p.y - R.y) < 3 && sim.standingOn !== body.id, `on the bark before the rail (${sim.p.x.toFixed(0)}, ${sim.p.y.toFixed(0)})`);
});

test('6 the ledge he left has moved or gone since: the ground before it', () => {
  for (const how of ['gone', 'moved'] as const) {
    const sim = play('normal');
    standAt(sim, 600);
    standAt(sim, 1300);
    const q = E(sim).platforms.find((g) => g.x === R.gaps.one[1])!;
    if (how === 'gone') q.broken = true;
    else q.y += 200;
    fall(sim, 2000);
    assert.ok(sim.p.x < R.gaps.one[0], `${how}: the ground before it (${sim.p.x.toFixed(0)})`);
  }
});

test('7 nothing under way meets him: the timed pieces are put back to their start, what flies is gone, and he is set down clear of a creature and never inside a prop', () => {
  const sim = play('normal');
  let back = 0;
  E(sim).pieces.push({ kind: 'spy', step() {}, draw() {}, respawn: () => { back++; } } as never);
  standAt(sim, 1500 + 90);
  E(sim).hazards.push({ x: 1500, y: 860, vx: 0, vy: 0, radius: 10, type: 'rock', life: 9 } as never);
  // (the pot stands where a fall to the right would set him down: 150 px in from the edge)
  fall(sim, 2000);
  assert.equal(back, 1, 'the pieces put back, once');
  assert.equal(E(sim).hazards.length, 0, 'nothing in the air');
  const solids = E(sim).platforms.filter((q) => !q.broken && q.y < R.y - 1 && q.y + q.height > R.y - 80);
  const inside = () => solids.some((q) => sim.p.x + 19 > q.x + 2 && sim.p.x - 19 < q.x + q.width - 2 && sim.p.y > q.y + 2);
  assert.ok(!inside(), `not inside the pot (${sim.p.x.toFixed(0)})`);
  settle(sim, 20);
  assert.ok(sim.p.grounded && Math.abs(sim.p.y - R.y) < 2, 'on the bark');
  // (a creature where he would come back)
  const s2 = play('normal');
  standAt(s2, R.gaps.one[0] - 40);
  const want = R.gaps.one[0] - 150;
  E(s2).enemies.push({ id: 991, x: want, y: R.y, vx: 0, vy: 0, type: 'spider', width: 40, height: 40, hp: 1, maxHp: 1, defeated: false, patrolMinX: want, patrolMaxX: want, facing: 1, alertT: 3, animTimer: 0 });
  fall(s2, 980);
  assert.ok(Math.abs(s2.p.x - want) >= 110 && s2.p.x < R.gaps.one[0], `clear of it (${s2.p.x.toFixed(0)}, it is at ${want})`);
});

test('8 a tall level: a fall to a bough below is a landing, nothing lost; off that bough, back on the bough', () => {
  const sim = play('normal', (L) => {
    L.height = 4000;
    L.beats[0].floors!.push({ x0: R.gaps.one[0] - 1, x1: R.gaps.one[0] + 131, y: 1700, thin: 24, style: 'branch' });
  });
  const hp = sim.p.hp;
  standAt(sim, 800);
  Object.assign(sim.p, { x: 960, y: 920, vx: 0, vy: 0, grounded: false });
  for (let i = 0; i < 90 && !sim.p.grounded; i++) sim.frame();
  assert.ok(sim.p.grounded && Math.abs(sim.p.y - 1700) < 2, `landed on the bough (${sim.p.y.toFixed(0)})`);
  assert.equal(sim.p.hp, hp, 'a landing');
  settle(sim, 4);
  fall(sim, 1045, 3900);
  settle(sim, 6);
  assert.equal(sim.p.hp, hp - 1);
  assert.ok(Math.abs(sim.p.y - 1700) < 2 && sim.p.x > 900 && sim.p.x < 1040, `back on the bough he left (${sim.p.x.toFixed(0)}, ${sim.p.y.toFixed(0)})`);
});

test("9 'rest': a heart on Normal and back at the golden post; its orchid picked, the rest before it; none reached, the start; Easy nothing lost", () => {
  for (const s of ['normal', 'easy'] as const) {
    const sim = play(s);
    const over = (R.gaps.rest[0] + R.gaps.rest[1]) / 2, lives = E(sim).lives;
    const cost = s === 'normal' ? 1 : 0;
    sim.p.hp = sim.p.maxHp - 1;
    // (none reached: the start)
    standAt(sim, 4300);
    let hp = sim.p.hp;
    fall(sim, over);
    assert.ok(Math.abs(sim.p.x - R.spawn) < 40, `${s}: no rest yet, the start (${sim.p.x.toFixed(0)})`);
    assert.equal(sim.p.hp, hp - cost, `${s}: hearts`);
    // (a flag, then the post)
    standAt(sim, R.flag);
    standAt(sim, R.post);
    settle(sim, 20);
    standAt(sim, 4400);
    hp = sim.p.hp;
    fall(sim, over);
    assert.ok(Math.abs(sim.p.x - R.post) < 60, `${s}: at the golden post (${sim.p.x.toFixed(0)})`);
    assert.equal(sim.p.hp, hp - cost);
    // (its orchid picked: a crouch held at it. Normal: it saves him no more; Easy: its bud, once more)
    settle(sim, 10);
    sim.stand(R.post, R.y);
    settle(sim, 20);
    for (let i = 0; i < 60; i++) sim.frame({ down: true });
    settle(sim, 10);
    for (let n = 0; n < (s === 'easy' ? 2 : 1); n++) {
      standAt(sim, 4400);
      hp = sim.p.hp;
      fall(sim, over);
      assert.equal(sim.p.hp, hp - cost);
      if (s === 'easy' && n === 0) assert.ok(Math.abs(sim.p.x - R.post) < 60, "easy: the post's bud, once more");
    }
    assert.ok(Math.abs(sim.p.x - R.flag) < 60, `${s}: picked, the rest before it (${sim.p.x.toFixed(0)})`);
    assert.equal(E(sim).lives, lives, `${s}: no life`);
  }
  setDifficulty('normal');
});

test('the level check passes the toy, both settings', () => {
  for (const s of ['normal', 'easy'] as const) {
    setDifficulty(s);
    const v = validateStage(layDirect(threadFixtureLevel(FALL_TOY), fallToyLayout(s), s));
    assert.ok(v.ok, `${s}: ${v.errors.join('; ')}`);
  }
  setDifficulty('normal');
});

test('10 the toy says what its drops ask (the double): its bots never lean on what another level happens to teach', () => {
  for (const s of ['normal', 'easy'] as const) {
    const moves = ((layDirect(threadFixtureLevel(FALL_TOY), fallToyLayout(s), s) as { proto?: { hints?: Array<{ x: number; text: string }> } }).proto?.hints ?? []).filter((h) => h.x < R.gaps.one[0]).map((h) => moveOf(h.text)?.move);
    assert.ok(moves.includes('double'), `${s}: ${moves}`);
  }
});

for (const bot of Object.keys(CAST_BOTS)) for (const s of Object.keys(CAST_BOTS[bot]) as S[]) {
  test(`10 ${bot} ${s}: over the drops to the shrine`, (t) => {
    DIRECT_LEVELS[FALL_TOY] = { id: FALL_TOY, layouts: [{ normal: fallToyLayout('normal'), easy: fallToyLayout('easy') }] };
    try {
      withFixtureConfig(threadFixtureLevel(FALL_TOY), () => {
        for (const seed of [1, 2, 3]) {
          const r = castRun(bot, s, FALL_TOY, seed);
          t.diagnostic(`${bot} ${s} ${seed}: ${r.end} ${r.time.toFixed(0)} s, rescues ${r.rescues}, lives ${r.lives}, hits ${r.hits}`);
          assert.ok(r.end === 'shrine' && r.rescues === 0, `seed ${seed}: ${r.end}, rescues ${r.rescues}`);
        }
      });
    } finally {
      delete DIRECT_LEVELS[FALL_TOY];
      setDifficulty('normal');
    }
  });
}
