/**
 * 6-7 "The Old Mill": what must stay true of it, whatever is changed (DIRECT-56). The way in all six orders is the planner's (tideWay.ts), the window is tried by thumb,
 * the gray by every state of the wheels. A red here names the place.
 */
import './headlessDom.ts';
import test from 'node:test';
import assert from 'node:assert/strict';
import { build67, CELLAR, LAND, LINES_67, WHEELS_67 } from './direct/level67.ts';
import type { DirectLayout } from './direct/lay.ts';
import { DIRECT_LEVELS } from './direct/registry.ts';
import { generateStage, type GeneratedStage } from './stageGenerator.ts';
import { generateAllLevels } from './worldsData.ts';
import { RealPlay } from './realPlay.ts';
import { DOUBLE_RISE } from './physics.ts';
import { GRAY_ANKLE } from './openWater.ts';
import { stageAt } from './tide.ts';
import { tideWay } from '../../tools/inspect/tideWay.ts';

const LEVEL = { ...generateAllLevels().find((l) => l.id === '6-7')!, unlocked: true }, SETTINGS = ['normal', 'easy'] as const;
const stage = (s: (typeof SETTINGS)[number]): GeneratedStage => generateStage(LEVEL, s);
const ORDERS = [['high', 'cellar', 'reed'], ['cellar', 'reed', 'high'], ['reed', 'high', 'cellar'], ['high', 'reed', 'cellar'], ['cellar', 'high', 'reed'], ['reed', 'cellar', 'high']];

test('a way from the start over the three wheels to the door, in all six orders, on both settings', () => {
  for (const s of SETTINGS) for (const o of ORDERS) assert.deepEqual(tideWay(stage(s), ['first', ...o]).bad, [], `${s}: ${o.join(', ')}`);
});

/** thumbs of many kinds from the opening's two sides, out of the fall and off its floor, always ending to the left: how many come to stand by the cellar's wheel, dry */
function dryIn(): { tries: number; inside: number } {
  let tries = 0, inside = 0;
  for (const [x, y] of [[CELLAR.opening[0] - 40, LAND], [CELLAR.opening[1] + 60, LAND + 128], [CELLAR.opening[0], CELLAR.upper], [CELLAR.sill[1] + 30, CELLAR.upper]]) for (const first of [-1, 1]) for (const turn of [0, 16, 32]) for (const j of [0, 14, 24]) for (const gap of [6, 12, 20, 32]) {
    const sim = new RealPlay('6-7', 1);
    sim.stand(x, y - 2); tries++;
    for (let i = 0; i < 110; i++) {
      const d = i < turn ? first : -1;
      sim.frame({ left: d < 0, right: d > 0, press: i === j || i === j + gap || i === j + gap + 34, jump: i >= j });
      if (sim.p.grounded && sim.p.x < CELLAR.sill[1] + 2 && sim.p.x > CELLAR.x0 && Math.abs(sim.p.y - CELLAR.ledge) < 6) { inside++; break; }
    }
  }
  return { tries, inside };
}
test('the window by the cellar\'s wheel is a swimmer\'s only: dry, no thumb brings him in, and nothing under it is within his highest leap', () => {
  const [w0, w1] = [CELLAR.sill[1], CELLAR.opening[1]];
  for (const s of SETTINGS) for (const f of stage(s).platforms) if (f.x < w1 && f.x + f.width > w0 && f.y > CELLAR.ledge && f.y < CELLAR.bed) assert.ok(f.y - CELLAR.ledge > DOUBLE_RISE + 60, `${s}: a floor at x ${f.x}, y ${f.y}: ${f.y - CELLAR.ledge} px under the sill`);
  const r = dryIn();
  assert.ok(r.tries > 250);
  assert.equal(r.inside, 0);
});
test('planted: with a foot under the window (as it stood for an hour on 12-23) the same thumbs get in', () => {
  const had = DIRECT_LEVELS['6-7'], put = (L: DirectLayout): DirectLayout => ({ ...L, beats: L.beats.map((b) => (b.tides?.some((t) => t.id === 'cellar') ? { ...b, floors: [...b.floors!.map((f) => (f.thin === 290 ? { ...f, thin: 224 } : f)), { x0: 2000, x1: 2114, y: 1794, thin: 186 }] } : b)) });
  DIRECT_LEVELS['6-7'] = { ...had, layouts: [{ normal: put(build67('normal')), easy: put(build67('easy')) }] };
  try { assert.ok(dryIn().inside > 0); } finally { DIRECT_LEVELS['6-7'] = had; }
});

test('out of the dry cellar again: from the ledge by the wheel a board, and from the board up through the bank, a plain hop each; straight up is past his best leap, so nobody tries it and goes out by the window', () => {
  for (const s of SETTINGS) {
    const at = stage(s).platforms.filter((p) => p.type === 'solid' && p.x >= CELLAR.x0 - 2 && p.x + p.width <= CELLAR.sill[0] + 2 && p.height < 50);
    const board = at.find((p) => p.y < CELLAR.ledge && p.y > LAND), deck = at.find((p) => p.y === LAND);
    assert.ok(board && deck, `${s}: a board over the ledge, and a bank he can come up through`);
    assert.ok(CELLAR.ledge - board.y <= 98 && board.y - LAND <= 98, `${s}: ${CELLAR.ledge - board.y} and ${board.y - LAND} up`);
    assert.ok(CELLAR.ledge - LAND > DOUBLE_RISE);
  }
});

test('the gray: whichever wheels are turned, there is no floor to stand on over his ankles in it', () => {
  const wheels = ['first', ...WHEELS_67];
  for (const s of SETTINGS) for (let m = 0; m < 1 << wheels.length; m++) {
    const on = new Set(wheels.filter((_, i) => (m >> i) & 1).map((w) => `wheel:${w}`)), v = stageAt(stage(s) as never, (n: string) => on.has(n)) as GeneratedStage;
    for (const r of v.openWater ?? []) if (r.kind === 'gray') for (const p of v.platforms) {
      const wide = Math.min(p.x + p.width, r.x1) - Math.max(p.x, r.x0), deep = p.y - r.y;
      if (p.type === 'solid' && wide >= 20 && p.y <= r.bed - 20) assert.ok(deep <= GRAY_ANKLE, `${s}, ${[...on].join(' ')}: x ${p.x}, ${deep} px under`);
    }
  }
});

test('Easy is never the harder one: every board and plank as wide or wider, every gap over the gray as short or shorter', () => {
  const [n, e] = SETTINGS.map((s) => build67(s).beats.at(-1)!.floors!.filter((f) => (f.boards || f.planks) && f.y < LAND - 200).sort((a, b) => a.x0 - b.x0));
  assert.equal(n.length, e.length);
  n.forEach((f, i) => assert.ok(e[i].x1 - e[i].x0 >= f.x1 - f.x0, `board ${i}: ${e[i].x1 - e[i].x0} on Easy, ${f.x1 - f.x0} on Normal`));
  const gaps = (r: typeof n) => r.filter((f) => f.planks).map((f, i, q) => (i ? f.x0 - q[i - 1].x1 : 0));
  gaps(n).forEach((g, i) => assert.ok(gaps(e)[i] <= g));
});

test('its words: the question once, by the first wheel and never after it; "Oh. It was me." once at the most; Dot says nothing', () => {
  for (const s of SETTINGS) {
    const L = build67(s), says = L.beats.flatMap((b) => b.says ?? []);
    assert.equal(L.dotAway, true);
    assert.ok(says.every((q) => q.story === 'Pokey'));
    const start = says.filter((q) => q.text === LINES_67.start);
    assert.deepEqual(start.map((q) => q.unless), ['wheel:first']);
    const me = says.filter((q) => q.text === LINES_67.me);
    assert.equal(me.length, 2);
    assert.ok(me.every((q) => me.some((o) => o !== q && q.unless === o.on)), 'each waits on its own water and is silent once the other has come');
  }
});

test('the letter lies at the bottom of the pool: with every wheel turned by hand he dives to it and has it; with two of the three he cannot have it', () => {
  const have = (turn: readonly string[]): boolean => {
    const sim = new RealPlay('6-7', 1), at = stage('normal').wheels!;
    for (const id of turn) {
      const w = at.find((q) => q.id === id)!;
      sim.stand(w.x + 90, w.floor);
      for (let i = 0; i < 60; i++) sim.frame({ left: true });
      for (let i = 0; i < 190; i++) sim.frame({});
      assert.ok(sim.e.moments.includes(`wheel:${id}`), `${id} is turned`);
    }
    const c = sim.e.collectibles.find((q: { findId?: string }) => q.findId === 'w6_note')!;
    assert.ok(c, 'the letter is laid');
    sim.stand(c.x, LAND + 40);
    for (let i = 0; i < 300 && !c.collected; i++) sim.frame({ down: true });
    return !!c.collected;
  };
  assert.equal(have(WHEELS_67), true);
  assert.equal(have(['high', 'cellar']), false);
});
