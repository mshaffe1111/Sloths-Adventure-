/**
 * The bots at 5-5's pieces (ENG-W5F; tools/inspect/dareBot.ts DARE_SKILL; toys direct/dareHarness.ts): every tier on both settings through
 * 5-79 (all of it) with no orchid taken and with every one, planting on an even seed and walking by on an odd; and each skill planted off.
 * (The full bar, seeds 1-12 on every toy and 1-40 for the accidents: tools/engine/w5fbar.ts; the report has its counts.)
 */
import './headlessDom.ts';
import test from 'node:test';
import assert from 'node:assert/strict';
import { DIRECT_LEVELS } from './direct/registry.ts';
import { BASKET_TOY, BREATH_TOY, DARE_TOY, DARE_TOYS, STEAM_TOY } from './direct/dareHarness.ts';
import type { DirectLayout } from './direct/lay.ts';
import { steamPeriod } from './w5Dare.ts';
import { withFixtureConfig, type RealPlay } from './realPlay.ts';
import { RealReach } from './realReach.ts';
import { setDifficulty } from './difficulty.ts';
import { threadFixtureLevel } from './threadFixtureStage.ts';

const { CAST_BOTS } = await import('../../tools/inspect/castBots.ts');
const { firstTimer } = await import('../../tools/inspect/firsttimer.ts');
const { DARE_SKILL, dareOf } = await import('../../tools/inspect/dareBot.ts');
type S = 'normal' | 'easy';

function on<T>(id: string, f: () => T, lay: (s: S) => DirectLayout = DARE_TOYS[id]): T {
  DIRECT_LEVELS[id] = { id, layouts: [{ normal: lay('normal'), easy: lay('easy') }] };
  try { return withFixtureConfig(threadFixtureLevel(id), f); } finally { delete DIRECT_LEVELS[id]; }
}
function go(id: string, bot: string, s: S, seed: number, cap = 400, lay?: (s: S) => DirectLayout, each?: (q: RealPlay) => void) {
  setDifficulty(s);
  let sim: RealPlay | null = null;
  const r = on(id, () => firstTimer(id, seed, CAST_BOTS[bot][s]!, { cap, dotSetting: true, onFrame: (q: RealPlay) => { sim = q; each?.(q); } }), lay);
  return { pass: r.end === 'shrine' && r.rescues === 0, end: r.end, rescues: r.rescues, ...dareOf(sim!)!.count };
}
const tiers = Object.keys(CAST_BOTS).flatMap((b) => (Object.keys(CAST_BOTS[b]) as S[]).map((s) => [b, s] as const));

test('every tier ends 5-79 with no orchid, and none is ever taken by accident', () => {
  DARE_SKILL.take = 'none';
  for (const [b, s] of tiers) { const r = go(DARE_TOY, b, s, 3); assert.ok(r.pass && r.picked === 0, `${b} ${s}: ${JSON.stringify(r)}`); }
});
test('every tier ends 5-79 with every orchid taken: an even seed plants one, an odd one walks by with both', () => {
  DARE_SKILL.take = 'all';
  try {
    for (const [b, s] of tiers) for (const seed of [2, 3]) {
      const r = go(DARE_TOY, b, s, seed);
      assert.ok(r.pass && r.picked === r.of && r.carries === (seed % 2 ? r.of : r.of - 1), `${b} ${s} ${seed}: ${JSON.stringify(r)}`);
    }
  } finally { DARE_SKILL.take = 'seed'; }
});
test('planted: with the steam skill off no kid gets up the ledge over the steady pot unhelped (on: all of them)', () => {
  const passes = () => [1, 2, 3].filter((seed) => go(STEAM_TOY, 'kid', 'normal', seed, 120).pass).length;
  assert.equal(passes(), 3);
  DARE_SKILL.ride = false;
  try { assert.equal(passes(), 0); } finally { DARE_SKILL.ride = true; }
});
/** a pot at the bottom of a wide, deep hollow shut by a wall: the way on is far over him, and only its steam goes there */
const deepPot = (): DirectLayout => ({
  width: 2400, height: 1700, spawn: { x: 160, floor: 1300 }, exit: { x: 2100, floor: 700 },
  beats: [
    { name: 'A the deep bark', x0: 0, x1: 1400, floors: [{ x0: 0, x1: 1400, y: 1300, style: 'moss_stone' }], steam: [{ x: 1260, floor: 1300, top: 480, breath: { rest: 6, offset: 7 } }] },
    { name: 'B the ledge', x0: 1400, x1: 2400, floors: [{ x0: 1400, x1: 2400, y: 700, style: 'moss_stone' }] },
  ],
});
test('in a wide hollow shut by a wall every tier makes for the pot and rides out, unhelped', () => {
  for (const [b, s] of tiers) for (const seed of [1, 2]) {
    const r = go(STEAM_TOY, b, s, seed, 200, deepPot);
    assert.ok(r.pass, `${b} ${s} ${seed}: ${JSON.stringify(r)}`);
  }
});

test('he who jumps a blink before the lid blows waits in the air for the pour and rides it out: he never steers off a pot that has not yet lifted him (DIRECT-55: 30 s lost at one pot)', () => {
  // (a human eye counts a pot a little early or late, timingEye.ts. Here: the moment he leaves the bark by the pot, its lid has a tenth of a second yet to rattle)
  for (const [b, s] of tiers) for (const seed of [1, 2]) {
    let up = false, back = 0, early = 0;
    const r = go(STEAM_TOY, b, s, seed, 200, deepPot, (q) => {
      if (q.p.x < 1100) return;
      const d = dareOf(q)!, pot = d.laid.steams[0], c = pot.breath!;
      if (q.p.grounded) { if (up && q.p.y > 1290) back++; up = false; return; }
      if (up) return;
      up = true;
      if (!early++) d.steams[0] = { ...d.steams[0], t: c.rest + c.rattle - 0.1 - c.offset + steamPeriod(pot) };
    });
    assert.ok(early > 0 && r.pass && back === 0, `${b} ${s} ${seed}: back down on the bark ${back} times, ${JSON.stringify(r)}`);
  }
});

/** a pit with its pot 420 px under the banks, its rest long (DIRECT-55's last crossing) */
const deepPit = (): DirectLayout => ({
  width: 2600, height: 1700, spawn: { x: 160, floor: 900 }, exit: { x: 2300, floor: 900 },
  beats: [
    { name: 'A the bank', x0: 0, x1: 900, floors: [{ x0: 0, x1: 900, y: 900, style: 'moss_stone' }], flags: [{ x: 420, floor: 900 }] },
    { name: 'B the pit', x0: 900, x1: 1380, floors: [{ x0: 995, x1: 1285, y: 1320, style: 'moss_stone' }], steam: [{ x: 1140, floor: 1320, top: 700, breath: { rest: 6 } }] },
    { name: 'C home', x0: 1380, x1: 2600, floors: [{ x0: 1380, x1: 2600, y: 900, style: 'moss_stone' }] },
  ],
});
test('dropped onto a pot\'s own bark far under the way, his wait for the next pour is a wait, never a fall back (DIRECT-55: helped on after 1.5 s)', () => {
  for (const [b, s] of tiers) for (const seed of [1, 2]) {
    let down = false;
    // (let go over the pot as it starts to rest: set on its bark, once)
    const r = go(STEAM_TOY, b, s, seed, 200, deepPit, (q) => {
      const d = dareOf(q)!;
      if (down || q.p.x < 800) return;
      down = true;
      d.steams[0] = { ...d.steams[0], t: 0 };
      q.stand(1140, 1320);
    });
    assert.ok(down && r.pass, `${b} ${s} ${seed}: ${JSON.stringify(r)}`);
  }
});

test('the real-flight search gets to every exit there is, and strands him nowhere', () => {
  for (const s of ['normal', 'easy'] as const) for (const id of [STEAM_TOY, BREATH_TOY, BASKET_TOY]) {
    setDifficulty(s);
    const r = on(id, () => new RealReach(id, 1).search());
    assert.ok(r.exitReached, `${id} ${s}: ${JSON.stringify(r.notes)}`);
    assert.deepEqual(r.traps.map((a) => a.key), [], `${id} ${s}`);
  }
});
