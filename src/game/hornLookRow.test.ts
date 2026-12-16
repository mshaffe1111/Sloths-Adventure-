/**
 * THE HORN LOOKOUT (ENG-48A P5; direct/hornLookHarness.ts, toy 4-64; World 4's mix, 4-8 floor V). On the real engine, both settings:
 *   - a level row lays it with its horn and look clock, and the veils as falls he hides in; Easy's bristle twice and its rock's shadow longer;
 *   - turned away, it sees nothing: he crosses open floor unseen;
 *   - watching, it sees him in the open: it bristles, then blows the horn, and one rock is dropped where he is heading, its shadow first,
 *     never inside a veil; standing on, he is hit; stepping back, he is not;
 *   - hidden in a veil while it watches, it never bristles and no rock comes;
 *   - reaching the top, it fumbles the horn: the horn falls over the lip into the mist and is gone, and it never blows again;
 *   - the lay refuses a stretch with no veil, a walk between covers longer than its turn-away, a shelf over the stretch, a narrow veil.
 */
import test from 'node:test';
import assert from 'node:assert/strict';
import './headlessDom.ts';
import { RealPlay, withFixtureConfig, DT } from './realPlay.ts';
import { CAP, HORN, awayLeft, looking } from './capuchin.ts';
import { rockAt } from './rockfall.ts';
import { fumbledHorn, hornRock } from './w4Play.ts';
import { threadFixtureLevel, buildThreadFixtureStage } from './threadFixtureStage.ts';
import { validateStage } from './levelCheck.ts';
import { HORN_LOOK_ROW, HORN_LOOK_TOY, hornLookToyLayout } from './direct/hornLookHarness.ts';
import { DIRECT_LEVELS } from './direct/registry.ts';
import { layDirect, type DirectLayout } from './direct/lay.ts';
import { setDifficulty } from './difficulty.ts';

const T = HORN_LOOK_ROW;
/** World 4's falling rocks' warning (s): protoStage.ts 4-1/4-6 rows, w4LongDrop.ts, direct/clawHarness.ts */
const W4_ROCK_WARN = 1.4;
type W4 = Record<string, any>;
const SETTINGS = ['normal', 'easy'] as const;
function play<R>(setting: 'normal' | 'easy', fn: (sim: RealPlay) => R): R {
  setDifficulty(setting);
  DIRECT_LEVELS[HORN_LOOK_TOY] = { id: HORN_LOOK_TOY, layouts: [{ normal: hornLookToyLayout('normal'), easy: hornLookToyLayout('easy') }] };
  try {
    return withFixtureConfig(threadFixtureLevel(HORN_LOOK_TOY), () => fn(new RealPlay(HORN_LOOK_TOY, 1)));
  } finally {
    delete DIRECT_LEVELS[HORN_LOOK_TOY];
    setDifficulty('normal');
  }
}
const hornOf = (sim: RealPlay) => ({ m: (sim.w4!.w4 as W4).monkeys[0], s: () => sim.w4!.monkeys[0], w4: sim.w4! as unknown as W4 });
/** run until the lookout is in the phase asked (watching or turned away) with at least `left` s of it to go */
function until(sim: RealPlay, watching: boolean, left = 1.5) {
  const { m } = hornOf(sim);
  for (let f = 0; f < 30 * 20; f++) {
    const lk = looking(m, sim.t);
    const rest = lk ? m.horn.look - (((sim.t + m.horn.offset) % (m.horn.look + m.horn.away))) : awayLeft(m, sim.t);
    if (lk === watching && rest >= left) return;
    sim.frame();
  }
  assert.fail('the look clock never came round');
}

test('the row lays the horn lookout with its look clock and horn, and the veils as falls; Easy bristles twice as long and its rock warns longer, never under World 4\'s other rocks\' warning', () => {
  const got: W4[] = [];
  for (const s of SETTINGS) play(s, () => {
    const st = buildThreadFixtureStage(threadFixtureLevel(HORN_LOOK_TOY), s) as unknown as { proto: { w4: W4 } };
    const m = st.proto.w4.monkeys[0];
    assert.ok(m.job === 'lookout' && m.horn && m.collar && m.horn.fumble === T.fumble && m.horn.ground === T.floor, s);
    assert.deepEqual(st.proto.w4.falls.map((f: W4) => [f.x, !!f.veil]), T.veils.map((x) => [x, true]), s);
    got.push(m);
    const v = validateStage(st as never);
    assert.ok(v.ok, `${s}: ${v.errors.join('; ')}`);
  });
  assert.deepEqual([got[0].stare, got[1].stare], [CAP.stare, 2 * CAP.stare]);
  assert.ok(got[1].horn.warn > got[0].horn.warn && got[0].horn.warn === HORN.warn);
  // (the lead's ruling, 12-15: its shadow shows at least as long as World 4's other falling rocks' warning, 1.4 s: protoStage.ts's 4-1
  // and 4-6 rocks, w4LongDrop.ts's, the claw toy's)
  assert.ok(got[0].horn.warn >= W4_ROCK_WARN && got[1].horn.warn >= W4_ROCK_WARN, `its shadow ${got[0].horn.warn} s, under World 4's ${W4_ROCK_WARN} s`);
});

test('turned away, it sees nothing: he crosses the open floor between veils unseen (both settings)', () => {
  for (const s of SETTINGS) play(s, (sim) => {
    const { s: st } = hornOf(sim);
    sim.stand(T.stretch[0] + 20, T.floor);
    until(sim, false, 3);
    let seen = false;
    for (let f = 0; f < 30 * 1.5; f++) { sim.frame({ right: true }); seen ||= st().mode === 'stare' || st().mode === 'screech'; }
    assert.ok(!seen && sim.p.x > T.stretch[0] + 200, `${s}: seen while it looked away (x ${Math.round(sim.p.x)})`);
  });
});

test('watching, it sees him standing in the open: it bristles for its stare, then blows and drops one rock on him, shadow first; stood on, it hits; stepped back, it does not', () => {
  for (const s of SETTINGS) for (const dodge of [false, true]) play(s, (sim) => {
    const { m, s: st, w4 } = hornOf(sim);
    sim.stand(1180, T.floor);
    until(sim, true, 2.5);
    sim.safe = false;
    sim.p.invincibleTimer = 0;
    const hp = sim.p.hp;
    let stare = 0;
    for (let f = 0; f < 30 * 4 && st().mode !== 'screech'; f++) { sim.frame(); if (st().mode === 'stare') stare += DT; }
    assert.equal(st().mode, 'screech', `${s}: it never blew`);
    assert.ok(Math.abs(stare - m.stare) < 0.1, `${s}: bristled ${stare.toFixed(2)} s, not ${m.stare}`);
    assert.equal(w4.hornRocks.length, 1, `${s}: one rock called down`);
    const r = w4.hornRocks[0];
    assert.equal(rockAt(r, sim.t + 0.01).phase, 'warn', `${s}: its shadow first`);
    assert.ok(Math.abs(r.x - sim.p.x) < 2, `${s}: standing still, the rock is his (rock ${Math.round(r.x)}, him ${Math.round(sim.p.x)})`);
    // (stood under it, he is hit; stepping back from its shadow into the veil behind him, he is not)
    // (its shadow, Easy's longer, then its fall: all over within 4 s)
    for (let f = 0; f < 30 * 4; f++) sim.frame(dodge ? { left: true } : {});
    assert.equal(sim.p.hp < hp, !dodge, `${s} ${dodge ? 'stepped back' : 'stood under it'}: hp ${hp} -> ${sim.p.hp}`);
  });
});

test('the rock is aimed where he is heading (his speed over its shadow and fall, at most HORN.lead ahead), inside the stretch, and never inside a veil', () => {
  const m = { job: 'lookout' as const, x: 2450, y: T.top, x0: T.stretch[0], x1: T.stretch[1], horn: { look: 3, away: 4, offset: 0, ground: T.floor, warn: HORN.warn, fumble: T.fumble } };
  const veils = T.veils.map((x, i) => ({ id: i, x, width: T.veilW, top: T.veilTop, bottom: T.floor, veil: true }));
  const r = (px: number, vx: number) => hornRock(m, px, vx, 10, veils).x;
  assert.equal(r(1300, 0), 1300, 'standing: on him');
  assert.ok(r(1200, 100) > 1200 && r(1200, 100) - 1200 <= HORN.lead, 'walking right: ahead, at most lead');
  assert.ok(r(1400, -100) < 1400, 'walking left: ahead the other way');
  // (900 -> 1080 and 1700 -> 1520 would land in the veils at 1000 and 1500; 1200 -> 1380, 1300 -> 1840 clear of both)
  for (const [px, vx] of [[900, 100], [1700, -100], [1200, 100], [1300, 300], [800, 0], [1750, -60]]) {
    const x = r(px, vx);
    assert.ok(veils.every((w) => x <= w.x - 20 || x >= w.x + w.width + 20), `aimed into a veil (${px}, ${vx} -> ${x})`);
    assert.ok(x >= T.stretch[0] && x <= T.stretch[1], `off its stretch (${x})`);
  }
  assert.equal(rockAt(hornRock(m, 1300, 0, 10, veils), 10.001).phase, 'warn', 'its one cycle starts with the shadow at the horn');
});

test('hidden in a veil while it watches, it never bristles and no rock comes (both settings)', () => {
  for (const s of SETTINGS) play(s, (sim) => {
    const { s: st, w4 } = hornOf(sim);
    sim.stand(T.veils[1] + T.veilW / 2, T.floor);
    until(sim, true, 2.9);
    let seen = false;
    for (let f = 0; f < 30 * 2.8; f++) { sim.frame(); seen ||= st().mode === 'stare' || st().mode === 'screech'; }
    assert.ok(!seen && w4.hornRocks.length === 0, `${s}: seen behind the falling water`);
  });
});

test('reaching the top, it fumbles the horn: the horn falls over the lip into the mist and is gone, and it never blows again', () => {
  for (const s of SETTINGS) play(s, (sim) => {
    const { m, s: st, w4 } = hornOf(sim);
    sim.stand(T.fumble, T.top);
    sim.frame();
    assert.equal(st().mode, 'fumble', `${s}: no fumble at the top`);
    assert.ok(st().fumbled, s);
    const f = w4.fumbles.get(0);
    assert.ok(f, `${s}: the fall of the horn`);
    const end = fumbledHorn(f, HORN.fumble - 0.05)!;
    assert.ok(end.x > T.ledge1 && end.y > T.top + 200, `${s}: the horn ends over the lip and below it (${Math.round(end.x)}, ${Math.round(end.y)})`);
    assert.equal(fumbledHorn(f, HORN.fumble + 0.01), null, `${s}: the horn is gone`);
    // (then, out in the open on its stretch while it would watch, nothing)
    sim.wait(HORN.fumble + 0.2);
    sim.stand(1150, T.floor);
    until(sim, true, 2.5);
    let seen = false;
    for (let f2 = 0; f2 < 30 * 2.4; f2++) { sim.frame(); seen ||= st().mode === 'stare' || st().mode === 'screech'; }
    assert.ok(!seen && w4.hornRocks.length === 0, `${s}: it blew again after its horn was gone`);
    assert.ok(m.horn, 'its data keeps the horn (the fumble is this visit\'s)');
  });
});

test('the lay refuses a horn lookout\'s stretch with no veil, a walk between covers over its turn-away, a shelf over it, a narrow veil, or a fumble too far from it to frame both upright', () => {
  const cfg = threadFixtureLevel(HORN_LOOK_TOY);
  const lay = (edit: (L: DirectLayout) => void) => () => {
    const L = hornLookToyLayout('normal');
    edit(L);
    return layDirect(cfg, L, 'normal');
  };
  assert.doesNotThrow(lay(() => {}));
  assert.throws(lay((L) => { L.beats[0].veils = []; }), /no falling veil/);
  assert.throws(lay((L) => { L.beats[0].veils!.splice(1, 2); }), /in the open, over its/);
  assert.throws(lay((L) => { L.beats[0].floors!.push({ x0: 1100, x1: 1200, y: T.floor - 300, thin: 30 }); }), /shelf/);
  assert.throws(lay((L) => { L.beats[0].veils![0].width = 60; }), /wide/);
  assert.throws(lay((L) => { (L.beats[0].monkeys![0] as { fumble: number }).fumble = T.ledge0 + 60; }), /do not fit an upright phone/);
});

test('watching his floor from off the screen, its edge glows: faint while it watches, pulsing while it bristles; nothing while it looks away, when it is on the screen, or once it has fumbled', () => {
  play('normal', (sim) => {
    const { m, s: st, w4 } = hornOf(sim);
    const view = 800;
    // (he on its stretch, hidden in a veil, the view round him: the lookout far to the right, off the screen)
    sim.stand(T.veils[0] + T.veilW / 2, T.floor);
    const edge = () => w4.lookEdge(sim.p.x, sim.p.x - view / 2, view, sim.t);
    until(sim, false, 1);
    assert.equal(edge(), null, 'a glow while it looks away');
    until(sim, true, 2.5);
    const watch = edge();
    assert.ok(watch && !watch.fromLeft && watch.k > 0.2 && watch.k < 0.4, `watching: ${JSON.stringify(watch)}`);
    // (out into the open: it bristles)
    sim.stand(1180, T.floor);
    for (let f = 0; f < 30 && st().mode !== 'stare'; f++) sim.frame();
    let most = 0;
    for (let f = 0; f < 12 && st().mode === 'stare'; f++) { sim.frame(); most = Math.max(most, edge()?.k ?? 0); }
    assert.ok(most > 0.6, `bristling: the glow pulses (${most.toFixed(2)})`);
    assert.equal(w4.lookEdge(sim.p.x, m.x - 100, view, sim.t), null, 'a glow while it is on the screen');
    sim.stand(T.fumble, T.top);
    sim.frame();
    sim.stand(1180, T.floor);
    assert.equal(edge(), null, 'a glow after the fumble');
  });
});
