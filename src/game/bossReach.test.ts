/**
 * Openings measured from the WORST place a hero can realistically be, not from beside the spot (2026-10-26, QA gate: in 1-10 the dazed
 * head lay by the far tree while Steph had dodged on the right; in 3-10 the tail was out of reach for a hero who had jumped the dash;
 * a double jump on the spot was hit by the pounce). Real engine, real physics, a 0.8 s reaction: each opening must stay open for the
 * reach + 0.8 s + 0.6 s, upright and sideways.
 */
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { BossPlay } from './bossPlay.ts';
import { BossBot, prowlerTactic, seeded, type Tactic } from './bossBot.ts';
import { POUNCE } from './bossDefs.ts';

const LAND = { w: 844, h: 390 };
const PORT = { w: 390, h: 844 };
const VIEWS = [['sideways', LAND], ['upright', PORT]] as const;

function checkOpenings(sim: BossPlay, what: string, only?: string) {
  const list = sim.openings.filter((o) => !only || o.move === only);
  assert.ok(list.length > 0, `${what}: no openings`);
  for (const o of list) {
    if (o.cut && o.reach < 0) continue;
    assert.ok(o.reach >= 0, `${what} ${o.move}: closed before he got there (${Math.round(Math.abs(o.px - o.spot.x - o.spot.w / 2))} px away)`);
    assert.ok(o.full >= o.reach + 1.4, `${what} ${o.move}: open ${o.full.toFixed(2)} s < reach ${o.reach.toFixed(2)} + 1.4`);
  }
}

function run(id: string, screen: { w: number; h: number }, tactic: Tactic, seed: number, setup?: (sim: BossPlay) => void, seconds = 120) {
  const rand = Math.random;
  Math.random = seeded(seed * 7 + 1);
  try {
    const sim = new BossPlay(id, false, screen);
    sim.skipEntrance();
    setup?.(sim);
    const bot = new BossBot(sim, tactic, { rnd: seeded(seed), reactOpen: 0.8, jitter: 0 });
    const r = bot.play(seconds);
    return { sim, r };
  } finally {
    Math.random = rand;
  }
}

for (const [view, screen] of VIEWS) {
  test(`3-10 ${view}: after the dash he turns his tail to the hero, even one who jumped it and stands at his head`, () => {
    const jumper: Tactic = (bot) => {
      const b = bot.sim.boss;
      const br = b.ai!;
      const p = bot.p;
      if (br.move === 'streak' && (br.state === 'tell' || br.state === 'act')) {
        const close = Math.abs(b.x - p.x) < 330 && Math.sign(p.x - b.x) === b.facing;
        if (br.state === 'act' && close && p.grounded) return { kind: 'hop', dbl: true };
        return { kind: 'stand', x: p.x, ledge: null };
      }
      if (br.move === 'streak' && br.state === 'rec') assert.ok(Math.sign(p.x - b.x) !== b.facing, 'he faces the hero in the opening');
      return prowlerTactic(bot);
    };
    for (const seed of [1, 3]) {
      let keep: Record<string, unknown> = {};
      let moves: Record<string, unknown> = {};
      try {
        const { sim } = run('3-10', screen, jumper, seed, (s) => {
          // the dash only: phase 2 on, and nothing else to pick (the def is shared: put the moves back after)
          s.boss.hp = Math.floor(s.boss.maxHp * 0.6);
          moves = s.def.moves as Record<string, unknown>;
          keep = { ...moves };
          for (const k of ['shadowStep', 'clawCombo', 'pounce']) delete moves[k];
        }, 60);
        checkOpenings(sim, `3-10 ${view} seed ${seed}`, 'streak');
      } finally {
        Object.assign(moves, keep);
      }
    }
  });
}

test("3-10: the pounce lands on the ring marked as he crouches: standing still is hit, running out after a 0.8 s reaction is not", () => {
  const go = (runAfter: number | null) => {
    const sim = new BossPlay('3-10');
    sim.skipEntrance();
    const b = sim.boss;
    const a = sim.arena;
    const br = b.ai!;
    for (let i = 0; i < 20; i++) sim.frame();
    const moves = { ...sim.def.moves };
    for (const k of Object.keys(sim.def.moves)) if (k !== 'pounce') delete (sim.def.moves as Record<string, unknown>)[k];
    try {
      sim.p.x = a.left + 500;
      b.x = a.left + 800;
      br.state = 'idle';
      br.idle = 0.05;
      br.recent = ['streak'];
      // (read through a function: the state changes inside the engine)
      const state = (): string => br.state;
      const hp0 = sim.p.hp;
      let aim: number | undefined;
      let px0 = 0;
      for (let i = 0; i < 90; i++) {
        const sinceTell = state() === 'tell' ? br.t : state() === 'act' ? br.t + POUNCE.tell : -1;
        if (state() === 'tell' && aim === undefined) {
          aim = br.d.aim;
          px0 = sim.p.x;
        }
        sim.frame(runAfter !== null && sinceTell >= runAfter ? { left: true } : {});
        if (state() === 'rec') break;
      }
      assert.ok(aim !== undefined && Math.abs(aim - px0) < 2, 'the ring is where he stood as the crouch began');
      return sim.p.hp < hp0;
    } finally {
      Object.assign(sim.def.moves, moves);
    }
  };
  assert.equal(go(null), true, 'standing in the ring is hit');
  assert.equal(go(0.9), false, 'running out 0.9 s after the crouch began gets clear');
  assert.ok(POUNCE.tell >= 0.6);
});

/**
 * The slowest first hit measured BY TOUCH (tools/qa/bossReach.cjs: Steph's thumbs upright, Jen's sideways, a 0.8 s pause before going,
 * getting down the tree or off a shelf included; 2026-10-26), in seconds from the opening. Each window must leave 0.6 s after it.
 */
const TOUCH_WORST: Array<[string, string, number]> = [
  ['3-10', 'shadowStep', 2.56],
  ['3-10', 'shadowStep:stun', 2.3],
  ['3-10', 'clawCombo', 2.43],
  // (from just outside the ring after dodging left, so he landed with his back to Pokey: the jump onto his back)
  ['3-10', 'pounce', 2.94],
];
test('every window covers the slowest first hit measured by touch, plus 0.6 s to hit', () => {
  for (const [id, mv, worst] of TOUCH_WORST) {
    const sim = new BossPlay(id);
    const [name, stun] = mv.split(':');
    const m = sim.def.moves[name];
    const win = stun ? m.stunAfter!(sim.boss) : m.rec;
    assert.ok(win >= worst + 0.6, `${id} ${mv}: open ${win} s < ${worst} + 0.6`);
  }
});

test('3-10: a ring never comes down where a hero at the fence cannot get out of it, and he lands with his back to a hero who dodged either way', () => {
  for (const [side, screen] of [[-1, { w: 640, h: 320 }], [1, { w: 390, h: 844 }]] as const) {
    const sim = new BossPlay('3-10', false, screen);
    sim.skipEntrance();
    const b = sim.boss;
    const a = sim.arena;
    const br = b.ai!;
    for (let i = 0; i < 20; i++) sim.frame();
    const moves = { ...sim.def.moves };
    for (const k of Object.keys(sim.def.moves)) if (k !== 'pounce') delete (sim.def.moves as Record<string, unknown>)[k];
    try {
      // the hero at a fence, the boss across the arena
      sim.p.x = side < 0 ? a.left + 14 : a.right - 14;
      b.x = side < 0 ? a.right - 300 : a.left + 300;
      br.state = 'idle';
      br.idle = 0.05;
      br.recent = ['streak'];
      const state = (): string => br.state;
      const hp0 = sim.p.hp;
      for (let i = 0; i < 150 && state() !== 'rec'; i++) sim.frame();
      assert.ok(Math.abs(br.d.aim - sim.p.x) > POUNCE.ring + 13, `the ring's middle is ${Math.round(Math.abs(br.d.aim - sim.p.x))} px from a hero at the fence`);
      assert.equal(sim.p.hp, hp0, 'a hero standing at the fence was hit');
      assert.ok(Math.sign(sim.p.x - b.x) !== b.facing, 'he landed facing the hero');
    } finally {
      Object.assign(sim.def.moves, moves);
    }
  }
});

test('3-10: the dash is taught, its path glows, and a double jump as he comes clears it (standing still does not)', () => {
  const tries = (kind: 'stand' | 'double', after: number) => {
    const sim = new BossPlay('3-10');
    sim.skipEntrance();
    const b = sim.boss;
    const a = sim.arena;
    const br = b.ai!;
    for (let i = 0; i < 10; i++) sim.frame();
    const moves = { ...sim.def.moves };
    for (const k of Object.keys(sim.def.moves)) if (k !== 'streak') delete (sim.def.moves as Record<string, unknown>)[k];
    try {
      b.hp = Math.floor(b.maxHp * 0.6);
      for (let i = 0; i < 45; i++) sim.frame();
      sim.p.x = a.left + 700;
      b.x = a.right - 250;
      br.state = 'idle';
      br.idle = 0.05;
      br.recent = ['pounce'];
      const state = (): string => br.state;
      const hp0 = sim.p.hp;
      let tellAt = -1;
      let step = 0;
      let t2 = 0;
      for (let i = 0; i < 120 && state() !== 'rec'; i++) {
        if (state() === 'tell' && tellAt < 0) tellAt = sim.t;
        let pad = {};
        // (the first dash, which Dot names, winds up longer: count from where a later one's wind-up would have begun)
        const extra = ((br.d.firstMul ?? 1) - 1) * sim.def.moves.streak.tell;
        if (kind === 'double' && tellAt >= 0 && sim.t - tellAt >= after + extra) {
          if (step === 0) {
            pad = { press: true };
            step = 1;
            t2 = sim.t;
          } else if (step === 1 && sim.p.vy > -140 && sim.t - t2 > 0.1) step = 2;
          else if (step === 2) {
            pad = { press: true };
            step = 3;
          } else pad = { jump: true };
        }
        sim.frame(pad);
      }
      return sim.p.hp < hp0;
    } finally {
      Object.assign(sim.def.moves, moves);
    }
  };
  assert.equal(tries('stand', 0), true, 'standing in his path is hit');
  // a window of at least 0.3 s to time the double jump in, as he comes 550 px away
  const ok = [0.8, 0.9, 1.0, 1.1].filter((t) => !tries('double', t));
  assert.ok(ok.length >= 3, `the double jump clears it only when pressed at ${ok.join(', ')} s into the wind-up`);
  const sim = new BossPlay('3-10');
  assert.match(sim.def.moves.streak.guide ?? '', /double jump/i);
  assert.ok(sim.def.moves.streak.tell >= 0.6);
});
