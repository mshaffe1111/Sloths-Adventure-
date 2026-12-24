/**
 * HOP PROPS (ENG-W5B; w5Kit.ts HOP_PROP, lay.ts Beat.props + propFaults, w5Play.ts draws them; toy direct/propsHarness.ts, 5-85).
 * The lead's design (12-21): small solid things on the path he hops over or lands on: a fallen orchid pot (about 62x50), a rolled rug
 * (92x40), a teacup on its side (44x34); one kind, laid by a row with the prop's name; the pot and the cup are HARD, the rolled rug is
 * SOFT (the one rule); refused where a prop would block the path higher than his plain hop, stand in a gap, or sit inside another piece.
 * Proved here: the sizes and the one rule; each prop solid from the side (walking into it stops him, both settings); standing on the pot
 * or the cup as long as he likes never sits him, stopping on the rug does (and the wiggle frees him); every bot (the first-timer kid and
 * adult, the child, middle and expert tiers), both settings, seeds 1 and 2, hops them all to the shrine unrescued, never sat (no skill
 * needed: they hop any block on the way, read on this toy); the maker refuses each fault; the toy passes the level check.
 * And a cup that rocks (ENG-W5T): once, as he lands; the drawing's alone.
 * Planted: a prop laid as a lone block its own height (not down to the bed): he walks straight through it (RED).
 */
import './headlessDom.ts';
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { DIRECT_LEVELS } from './direct/registry.ts';
import { layDirect, propFaults } from './direct/lay.ts';
import { withFixtureConfig, RealPlay } from './realPlay.ts';
import { setDifficulty } from './difficulty.ts';
import { validateStage } from './levelCheck.ts';
import { threadFixtureLevel } from './threadFixtureStage.ts';
import { JUMP_RISE, WALL_H } from './physics.ts';
import { CUP_ROCK, HOP_PROP, HOP_PROP_MAX, propSpan, SOFT_SINK, TROLLEY, type W5Extras } from './w5Kit.ts';
import { W5B_FRAMES } from './w5Props2Data.ts';
import { PROPS_ROW as R, PROPS_TOY, propsToyLayout } from './direct/propsHarness.ts';
import type { Platform } from './types.ts';

const { castRun, CAST_BOTS } = await import('../../tools/inspect/castBots.ts');
const { firstTimer } = await import('../../tools/inspect/firsttimer.ts');

function register() {
  DIRECT_LEVELS[PROPS_TOY] = { id: PROPS_TOY, layouts: [{ normal: propsToyLayout('normal'), easy: propsToyLayout('easy') }] };
}
function toy(setting: 'easy' | 'normal'): RealPlay {
  setDifficulty(setting);
  register();
  try {
    return withFixtureConfig(threadFixtureLevel(PROPS_TOY), () => new RealPlay(PROPS_TOY, 1));
  } finally {
    delete DIRECT_LEVELS[PROPS_TOY];
  }
}
const w5Of = (sim: RealPlay) => (sim.stage as unknown as { proto: { w5: W5Extras } }).proto.w5;
const held = (sim: RealPlay) => (sim.e as unknown as { w5: { held: boolean } }).w5.held;
const plats = (sim: RealPlay) => (sim.e as unknown as { platforms: Platform[] }).platforms;

test("the props' sizes, the one rule (pot and cup hard, the rug soft), and every one under a plain hop", () => {
  // (the art sets the sizes, ART-W5PROPS: the pot 62x35.7 and the cup 41.3x34 drawn 1 px into the ground, the rolled rug 92x39.9 drawn 3;
  //  each top where his feet read on the painting at his middle, measured (w5Props2Data.ts standTop, ENG-W5B 12-21: the pot 2 under its
  //  frame's top, the cup 3.5, the rug's takes 7 and 5): the old tops (35.7, 34, 36.9) were the frames' tops, and he stood over the paint)
  assert.deepEqual(HOP_PROP, { pot: { w: 62, h: 32.7, soft: false }, rug: { w: 92, h: 30.9, soft: true }, cup: { w: 41.3, h: 29.5, soft: false } });
  assert.ok(HOP_PROP_MAX < JUMP_RISE - 30, 'a plain hop clears the tallest a prop may be, with room');
  for (const d of Object.values(HOP_PROP)) assert.ok(d.h <= HOP_PROP_MAX);
});

test('the level check passes the props toy, both settings; each prop is laid as a block to the bed (solid from the side at any height)', () => {
  for (const s of ['normal', 'easy'] as const) {
    setDifficulty(s);
    const st = layDirect(threadFixtureLevel(PROPS_TOY), propsToyLayout(s), s);
    const v = validateStage(st);
    assert.ok(v.ok, `${s}: ${v.errors.join('; ')}`);
    const props = (st as unknown as { proto: { w5: W5Extras } }).proto.w5.props!;
    assert.equal(props.length, R.props.length);
    for (const p of props) {
      const d = HOP_PROP[p.kind];
      // (solid over its measured span only: propSpan, ENG-W5B 12-21: past it the painting falls away)
      const sp = propSpan(p);
      const q = st.platforms.find((r) => r.art === 'kit' && Math.abs(r.x - sp.x0) < 1 && Math.abs(r.x + r.width - sp.x1) < 1 && Math.abs(r.y - (p.y - d.h)) < 1)!;
      assert.ok(q && q.height >= WALL_H && !!q.soft === d.soft, `the ${p.kind} at ${p.x}: a block ${q?.height} tall, soft ${!!q?.soft}`);
    }
  }
  setDifficulty('normal');
});

test("each prop's solid is its measured span (w5Props2Data.ts stand): inside its picture, mirrored when flipped, wide enough to land on", () => {
  for (const kind of ['pot', 'cup', 'rug'] as const) {
    for (const x of [500, 597]) {
      const f = W5B_FRAMES[kind === 'rug' ? (Math.round(x / 97) % 2 ? 'rugB' : 'rugA') : kind];
      const a = propSpan({ kind, x }), b = propSpan({ kind, x, flip: true });
      assert.ok(a.x0 >= x - f.drawW / 2 - 0.01 && a.x1 <= x + f.drawW / 2 + 0.01, `${kind} at ${x}: inside its picture`);
      assert.ok(Math.abs(a.x0 - x - (x - b.x1)) < 0.01 && Math.abs(a.x1 - x - (x - b.x0)) < 0.01, `${kind} at ${x}: flipped, mirrored`);
      assert.ok(a.x1 - a.x0 >= 2 * TROLLEY.half * 0.7, `${kind} at ${x}: ${(a.x1 - a.x0).toFixed(1)} wide, most of his body (38) has footing`);
    }
  }
});

/** walk into a prop from its left for 2 s: how far past its solid's near side his middle got */
function walkInto(sim: RealPlay, i: number): number {
  const p = w5Of(sim).props![i];
  const near = propSpan(p).x0;
  sim.stand(near - 150, p.y);
  for (let k = 0; k < 60; k++) sim.frame({ right: true });
  return sim.p.x - near;
}

for (const setting of ['normal', 'easy'] as const) {
  test(`5-85 (${setting}): each prop is solid from the side: walking into it stops him short of it`, () => {
    const sim = toy(setting);
    for (let i = 0; i < R.props.length; i++) {
      const past = walkInto(sim, i);
      assert.ok(past <= 0 && Math.abs(sim.p.y - w5Of(sim).props![i].y) < 1, `prop ${i} (${R.props[i].kind}): stopped ${(-past).toFixed(0)} px short, on the floor`);
    }
  });

  test(`5-85 (${setting}): standing on the pot or the cup never sits him; stopping on the rug does, and the wiggle frees him`, () => {
    const sim = toy(setting);
    for (const [i, p] of w5Of(sim).props!.entries()) {
      const d = HOP_PROP[p.kind];
      const sp = propSpan(p);
      sim.stand((sp.x0 + sp.x1) / 2 - 10, p.y - d.h);
      sim.frame({ right: true });
      let sat = false;
      for (let k = 0; k < 30 * 3; k++) {
        sim.frame();
        sat ||= held(sim);
      }
      assert.equal(sat, d.soft, `the ${p.kind} (${i}): ${d.soft ? 'soft: he sat' : 'hard: he stood'}`);
      if (sat) {
        for (let k = 0; k < 30 * 4 && held(sim); k++) sim.frame(Math.floor(k / 4) % 2 ? { right: true } : { left: true });
        assert.ok(!held(sim), 'wiggled free');
        for (let k = 0; k < 20; k++) sim.frame();
        assert.ok(sim.p.grounded && Math.abs(sim.p.y - p.y) < 1, 'set down on the bark past the rug');
      }
    }
  });
}

test('a cup that rocks (ENG-W5T, DIRECT-51): it leans once under him as he lands, to the side he landed on, back past the middle and still; his footing, the block and where he can stand never change by a pixel; any other cup never leans; only a cup may', () => {
  const run = (rocks: boolean, dx: number) => {
    const row = R.props.map((p) => ({ ...p })) as Array<{ kind: string; x: number; rocks?: boolean }>;
    const was = DIRECT_LEVELS[PROPS_TOY];
    const L = propsToyLayout('normal');
    if (!rocks) for (const b of L.beats) for (const p of b.props ?? []) delete p.rocks;
    DIRECT_LEVELS[PROPS_TOY] = { id: PROPS_TOY, layouts: [{ normal: L, easy: L }] };
    let sim: RealPlay;
    try { sim = withFixtureConfig(threadFixtureLevel(PROPS_TOY), () => new RealPlay(PROPS_TOY, 1)); } finally { if (was) DIRECT_LEVELS[PROPS_TOY] = was; else delete DIRECT_LEVELS[PROPS_TOY]; }
    const x = row.find((p) => p.rocks)!.x;
    const w5 = (sim.e as unknown as { w5: { cupLean(p: unknown, t: number): number } }).w5;
    const props = (sim.stage as unknown as { proto: { w5: W5Extras } }).proto.w5.props!, cup = props.find((p) => p.x === x)!;
    const sp = propSpan(cup), block = (sim.e as unknown as { platforms: Platform[] }).platforms.find((q) => q.x === sp.x0)!;
    const box = { ...block };
    sim.fly((sp.x0 + sp.x1) / 2 + dx, cup.y - HOP_PROP.cup.h - 40);
    const lean: number[] = [], him: number[] = [];
    for (let i = 0; i < 60; i++) {
      sim.frame();
      lean.push(w5.cupLean(cup, sim.t));
      him.push(sim.p.x, sim.p.y);
      assert.deepEqual({ ...block }, box, 'its block');
      if (sim.p.grounded) assert.equal(sim.p.y, cup.y - HOP_PROP.cup.h, 'his feet');
    }
    assert.ok(sim.p.grounded, 'he stands on it');
    // (he stands on: no second rock. A new landing: one more)
    const again = () => { let n = 0, was2 = 0; for (let i = 0; i < 45; i++) { sim.frame(); const l = w5.cupLean(cup, sim.t); if (l && !was2) n++; was2 = l; } return n; };
    assert.equal(again(), 0, 'standing on: still');
    sim.fly((sp.x0 + sp.x1) / 2 + dx, cup.y - HOP_PROP.cup.h - 40);
    assert.equal(again() > 0, rocks);
    return { lean, him };
  };
  const right = run(true, 6), left = run(true, -6), plain = run(false, 6);
  assert.deepEqual(right.him, plain.him, 'he moves the same, frame by frame, rocking or not');
  assert.ok(plain.lean.every((l) => l === 0), 'a cup without the word never leans');
  for (const [r, side] of [[right, 1], [left, -1]] as const) {
    const over = Math.max(...r.lean.map((l) => l * side)), back = Math.min(...r.lean.map((l) => l * side));
    assert.ok(over > 0.06 && over <= CUP_ROCK.tip + 0.001, `over to his side (${over.toFixed(3)})`);
    assert.ok(back < -0.01 && -back < over * 0.6, `back past the middle, less (${back.toFixed(3)})`);
    assert.equal(r.lean.at(-1), 0, 'and still');
  }
  const L = propsToyLayout('normal');
  L.beats[0].props![0].rocks = true;
  assert.throws(() => layDirect(threadFixtureLevel(PROPS_TOY), L, 'normal'), /props: the pot at 520: only a cup rocks/);
});

test('the maker refuses a prop too high, in a gap, over an edge, inside another piece, on a stump, or in a trolley\'s stretch', () => {
  const floor = (x0: number, x1: number, y = 900): Platform => ({ id: x0 + 1, x: x0, y, width: x1 - x0, height: 300, type: 'solid' } as Platform);
  const prop = (kind: 'pot' | 'rug' | 'cup', x: number, id = 99) => ({ kind, x, y: 900, id });
  const blockOf = (p: ReturnType<typeof prop>) => ({ id: p.id, x: p.x - HOP_PROP[p.kind].w / 2, y: 900 - HOP_PROP[p.kind].h, width: HOP_PROP[p.kind].w, height: 400, type: 'solid' } as Platform);
  const ok = [floor(0, 2000)];
  const f = (ps: Array<ReturnType<typeof prop>>, plats: Platform[], stumps: Array<{ x: number; y: number; petalId: number }> = [], trs: Array<{ x0: number; x1: number; y: number; home: -1 | 1 }> = []) => propFaults(ps, [...plats, ...ps.map(blockOf)], stumps, trs).join(' | ');
  assert.equal(f([prop('pot', 500)], ok), '');
  const was = HOP_PROP.cup.h;
  HOP_PROP.cup.h = 90;
  try {
    assert.match(f([prop('cup', 500)], ok), /over a plain hop/);
  } finally {
    HOP_PROP.cup.h = was;
  }
  assert.match(f([prop('pot', 500)], [floor(0, 480), floor(560, 2000)]), /no floor under all of it/);
  assert.match(f([prop('rug', 1980)], ok), /no floor under all of it/);
  assert.match(f([prop('cup', 500)], [...ok, { id: 7, x: 480, y: 850, width: 60, height: 30, type: 'solid' } as Platform]), /inside another piece/);
  assert.match(f([prop('cup', 500), prop('pot', 530, 98)], ok), /inside the pot/);
  assert.match(f([prop('cup', 500)], ok, [{ x: 530, y: 900, petalId: 1 }]), /stump/);
  assert.match(f([prop('cup', 500)], ok, [], [{ x0: 300, x1: 900, y: 900, home: 1 }]), /trolley/);
  // (and through the maker: a prop over the step's edge throws)
  const L = propsToyLayout('normal');
  const bad = structuredClone(L);
  bad.beats[0].props!.push({ kind: 'pot', x: R.step - 10, floor: R.low });
  assert.throws(() => layDirect(threadFixtureLevel(PROPS_TOY), bad, 'normal'), /props: .*(no floor|inside)/);
});

test('planted: a cup laid as a lone block its own height (not to the bed): he walks straight through it (RED)', () => {
  const sim = toy('normal');
  const p = w5Of(sim).props![1];
  const sp = propSpan(p);
  const q = plats(sim).find((r) => r.art === 'kit' && Math.abs(r.x - sp.x0) < 1)!;
  q.height = HOP_PROP.cup.h;
  const past = walkInto(sim, 1);
  assert.ok(past > (sp.x1 - sp.x0) / 2, `planted: he walked ${past.toFixed(0)} px into the cup`);
  setDifficulty('normal');
});

for (const bot of Object.keys(CAST_BOTS)) {
  for (const s of Object.keys(CAST_BOTS[bot]) as Array<'normal' | 'easy'>) {
    test(`${bot} ${s}: hops every prop to the shrine, unrescued, never sat (seeds 1 and 2)`, () => {
      setDifficulty(s);
      register();
      try {
        withFixtureConfig(threadFixtureLevel(PROPS_TOY), () => {
          for (const seed of [1, 2]) {
            let sits = 0, was = false;
            firstTimer(PROPS_TOY, seed, CAST_BOTS[bot][s]!, { cap: 900, dotSetting: true, onFrame: (sim: RealPlay) => {
              const h = held(sim);
              if (h && !was) sits++;
              was = h;
            } });
            const r = castRun(bot, s, PROPS_TOY, seed);
            assert.ok(r.pass && r.end === 'shrine', `seed ${seed}: ${r.end}, rescues ${r.rescues}`);
            assert.equal(sits, 0, `seed ${seed}: never sat`);
          }
        });
      } finally {
        delete DIRECT_LEVELS[PROPS_TOY];
        setDifficulty('normal');
      }
    });
  }
}

test('the soft beds (painted bolster and moss bed): laid at the art\'s size as soft blocks, his feet where the art says; stopping on one sits him', () => {
  const sim = (() => { setDifficulty('normal'); register(); try { return withFixtureConfig(threadFixtureLevel(PROPS_TOY), () => new RealPlay(PROPS_TOY, 1)); } finally { delete DIRECT_LEVELS[PROPS_TOY]; } })();
  const beds = w5Of(sim).beds!;
  assert.deepEqual(beds.map((d) => [d.piece, d.x]), [['mossBedB', R.beds.moss], ['bolsterA', R.beds.bolster]]);
  for (const d of beds) {
    const f = W5B_FRAMES[d.piece as 'mossBedB' | 'bolsterA'];
    assert.equal(d.up, Math.round((f.drawH - SOFT_SINK - f.walkTopY) * 10) / 10, `${d.piece}: his feet at the art's walkTopY`);
    const q = plats(sim).find((r) => r.soft && Math.abs(r.x + r.width / 2 - d.x) < 1)!;
    assert.ok(q && Math.abs(q.width - f.drawW) < 0.01 && Math.abs(q.y - (d.y - d.up)) < 0.01 && q.height >= WALL_H, `${d.piece}: a soft block ${q?.width} wide`);
    sim.stand(d.x, d.y - d.up);
    sim.frame({ right: true });
    let sat = false;
    for (let k = 0; k < 30 * 2 && !sat; k++) {
      sim.frame();
      sat = held(sim);
    }
    assert.ok(sat, `${d.piece}: stopped on it, he sat`);
    for (let k = 0; k < 30 * 4 && held(sim); k++) sim.frame(Math.floor(k / 4) % 2 ? { right: true } : { left: true });
    assert.ok(!held(sim), 'wiggled free');
    for (let k = 0; k < 20; k++) sim.frame();
  }
});
