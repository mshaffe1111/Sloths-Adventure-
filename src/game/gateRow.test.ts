/**
 * THE WINCH-GATE (ENG-48A P3; pieces/gatePiece.ts on 4-4's horn clock, direct/gateHarness.ts toy 4-62; World 4's mix, 4-8 floor III: "a
 * winch-gate worked from above lifts after the horn; go under"). On the real engine, both settings:
 *   - a level row lays it: a solid across the floor, taller than his highest jump, drawn by its piece; Easy's horn and open spell doubled;
 *   - shut, he cannot get by it, walking or jumping;
 *   - the horn sounds once a cycle near it and Dot looks up; then it rises and he walks under it and on;
 *   - it never comes down on him: standing under it past its open spell, it holds, and comes down once he has gone;
 *   - the lay refuses an open spell too short to get under, no shut spell, or a ledge in its way up.
 */
import test from 'node:test';
import assert from 'node:assert/strict';
import './headlessDom.ts';
import { RealPlay, withFixtureConfig } from './realPlay.ts';
import { maxRise } from './protoCheck.ts';
import { GATE, gateUp } from './pieces/gatePiece.ts';
import { winchPhase } from './pieces/winchPiece.ts';
import { threadFixtureLevel, buildThreadFixtureStage } from './threadFixtureStage.ts';
import { validateStage } from './levelCheck.ts';
import { GATE_ROW, GATE_TOY, gateToyLayout } from './direct/gateHarness.ts';
import { DIRECT_LEVELS } from './direct/registry.ts';
import { layDirect, type DirectLayout } from './direct/lay.ts';
import { setDifficulty } from './difficulty.ts';
import { sound } from './audio.ts';
import type { GeneratedStage } from './stageGenerator.ts';

const T = GATE_ROW;
const SETTINGS = ['normal', 'easy'] as const;
type Piece = { kind: string; up: number[]; sounded: number[][]; dotLight?(h: unknown, o: { on: boolean; held: boolean; x: number; y: number }): void };
function play<R>(setting: 'normal' | 'easy', fn: (sim: RealPlay) => R): R {
  setDifficulty(setting);
  DIRECT_LEVELS[GATE_TOY] = { id: GATE_TOY, layouts: [{ normal: gateToyLayout('normal'), easy: gateToyLayout('easy') }] };
  try {
    return withFixtureConfig(threadFixtureLevel(GATE_TOY), () => fn(new RealPlay(GATE_TOY, 1)));
  } finally {
    delete DIRECT_LEVELS[GATE_TOY];
    setDifficulty('normal');
  }
}
const gateOf = (sim: RealPlay) => {
  const g = sim.stage.winchGates![0];
  const pl = sim.platforms.find((q) => q.id === g.platform)!;
  const piece = (sim.e as unknown as { pieces: Piece[] }).pieces.find((q) => q.kind === 'gate')!;
  return { g, pl, piece };
};
/** run until the gate's clock is in this phase, at least `into` s in */
function until(sim: RealPlay, phase: 'warn' | 'jerk' | 'calm', into = 0, pad = {}) {
  const { g } = gateOf(sim);
  for (let f = 0; f < 30 * 15; f++) {
    const w = winchPhase({ ...g.clock, rope: 0 }, sim.t);
    if (w.phase === phase && w.since >= into) return;
    sim.frame(pad);
  }
  assert.fail(`the gate's clock never came to ${phase}`);
}

test('the row lays a solid gate across the floor, taller than his highest jump, on its horn clock; Easy doubles the horn and the open spell', () => {
  const clocks: Array<{ warn: number; jerk: number }> = [];
  for (const s of SETTINGS) play(s, () => {
    const st = buildThreadFixtureStage(threadFixtureLevel(GATE_TOY), s) as unknown as GeneratedStage;
    const g = st.winchGates![0];
    const pl = st.platforms.find((q) => q.id === g.platform)!;
    assert.ok(pl.type === 'solid' && pl.art === 'hidden' && Math.abs(pl.x + pl.width / 2 - T.gate) < 1 && pl.y + pl.height === T.floor, `${s}: the gate's platform`);
    assert.ok(pl.height > maxRise() + 15, `${s}: ${pl.height} px, not over his highest jump (${maxRise().toFixed(0)})`);
    clocks.push(g.clock);
    const v = validateStage(st as never);
    assert.ok(v.ok, `${s}: ${v.errors.join('; ')}`);
  });
  assert.deepEqual([clocks[1].warn, clocks[1].jerk], [clocks[0].warn * 2, clocks[0].jerk * 2]);
});

test('shut, he cannot get by it, walking or jumping (both settings)', () => {
  for (const s of SETTINGS) play(s, (sim) => {
    const { pl } = gateOf(sim);
    until(sim, 'calm', GATE.move + 0.1);
    sim.stand(T.gate - 200, T.floor);
    for (let f = 0; f < 60; f++) {
      sim.frame({ right: true, ...(f % 15 === 0 ? { press: true, jump: true } : f % 15 < 8 ? { jump: true } : {}) });
      assert.ok(sim.p.x < pl.x + 4, `${s}: he got by the shut gate (x ${Math.round(sim.p.x)})`);
    }
  });
});

test('the horn sounds once a cycle near it and Dot looks up; then it rises, and he walks under it and on (both settings)', () => {
  for (const s of SETTINGS) play(s, (sim) => {
    const { pl, piece } = gateOf(sim);
    // (the horn itself: audio.ts playHorn, counted)
    let horns = 0;
    const was = sound.playHorn;
    sound.playHorn = () => { horns++; };
    try {
    sim.stand(T.gate - 150, T.floor);
    until(sim, 'warn', 0.2);
    assert.equal(horns, 1, `${s}: the horn was played ${horns} times`);
    const light = { on: false, held: false, x: 0, y: 0 };
    piece.dotLight?.(null, light);
    assert.ok(light.on && light.held, `${s}: Dot does not look up at the horn`);
    assert.equal(piece.sounded[0].length, 1, `${s}: the horn sounded ${piece.sounded[0].length} times`);
    until(sim, 'jerk', GATE.move + 0.05);
    assert.ok(pl.y + pl.height <= T.floor - GATE.lift + 1, `${s}: not up (foot at ${pl.y + pl.height})`);
    for (let f = 0; f < 60 && sim.p.x < T.gate + 80; f++) sim.frame({ right: true });
    assert.ok(sim.p.x >= T.gate + 80, `${s}: did not get under it (x ${Math.round(sim.p.x)})`);
    until(sim, 'warn', 0.2);
    assert.equal(piece.sounded[0].length, 2, `${s}: the next cycle's horn`);
    assert.equal(horns, 2, `${s}: the next cycle's horn played`);
    } finally {
      sound.playHorn = was;
    }
  });
});

test('it never comes down on him: under it past its open spell it holds, no hurt, and comes down once he has gone', () => {
  for (const s of SETTINGS) play(s, (sim) => {
    const { g, pl, piece } = gateOf(sim);
    until(sim, 'jerk', GATE.move + 0.05);
    sim.safe = false;
    sim.p.invincibleTimer = 0;
    const hp = sim.p.hp;
    sim.stand(T.gate, T.floor);
    // (past the open spell and its whole way down: it would be shut; with him under it, it holds up)
    for (let f = 0; f < 30 * (g.clock.jerk + GATE.move + 0.5); f++) sim.frame();
    assert.ok(piece.up[0] >= 0.99 && gateUp(g.clock, sim.t) < 0.01, `${s}: it came down on him (up ${piece.up[0]})`);
    assert.ok(Math.abs(sim.p.y - T.floor) < 2 && sim.p.hp === hp, `${s}: squashed or hurt (y ${sim.p.y}, hp ${sim.p.hp})`);
    for (let f = 0; f < 40; f++) sim.frame({ right: true });
    for (let f = 0; f < 30 * (GATE.move + 0.2); f++) sim.frame();
    assert.ok(piece.up[0] < 0.01 && pl.y + pl.height === T.floor, `${s}: it stayed up after he had gone (up ${piece.up[0]})`);
  });
});

test('the lay refuses an open spell too short to get under, no shut spell, or a ledge in the way of it rising', () => {
  const cfg = threadFixtureLevel(GATE_TOY);
  const lay = (edit: (L: DirectLayout) => void, s: 'normal' | 'easy' = 'normal') => () => {
    const L = gateToyLayout(s);
    edit(L);
    return layDirect(cfg, L, s);
  };
  const row = (L: DirectLayout) => L.beats[0].winchGates![0];
  assert.doesNotThrow(lay(() => {}));
  assert.doesNotThrow(lay(() => {}, 'easy'));
  assert.throws(lay((L) => { row(L).open = 0.8; }), /open 0.8 s, under/);
  assert.throws(lay((L) => { row(L).period = 4.5; }), /no shut spell/);
  assert.throws(lay((L) => { row(L).period = 8; }, 'easy'), /no shut spell/);
  assert.throws(lay((L) => { L.beats[0].floors!.push({ x0: T.gate - 60, x1: T.gate + 60, y: T.floor - GATE.h - 90, thin: 30 }); }), /in the way of the gate rising/);
});
