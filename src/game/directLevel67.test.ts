/**
 * 6-7 "The Old Mill": what must stay true of it, whatever is changed (DIRECT-56). The way in all six orders is the planner's (tideWay.ts), the window is tried by thumb,
 * the gray by every state of the wheels. A red here names the place.
 */
import './headlessDom.ts';
import test from 'node:test';
import assert from 'node:assert/strict';
import { build67, CELLAR, LAND, LINES_67, MILL_LOW, WHEELS_67 } from './direct/level67.ts';
import type { DirectLayout } from './direct/lay.ts';
import { DIRECT_LEVELS } from './direct/registry.ts';
import { generateStage, type GeneratedStage } from './stageGenerator.ts';
import { generateAllLevels } from './worldsData.ts';
import { RealPlay } from './realPlay.ts';
import { DOUBLE_RISE } from './physics.ts';
import { setDifficulty } from './difficulty.ts';
import { GRAY_ANKLE } from './openWater.ts';
import { stageAt } from './tide.ts';
import { busiestScreen, PER_SCREEN } from './petals.ts';
import { stageLine, wayBox } from './wayside.ts';
import { linesSaid } from '../../tools/inspect/linesSaid.ts';
import { TIDE_SKILL } from '../../tools/inspect/tideSkill.ts';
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

test('its words: the question once, by the first wheel; "Oh. It was me." where he has filled the reeds, or by the buckets their wheel runs; Dot says nothing', () => {
  for (const s of SETTINGS) {
    const L = build67(s), says = L.beats.flatMap((b) => b.says ?? []);
    assert.equal(L.dotAway, true);
    assert.ok(says.every((q) => q.story === 'Pokey'));
    assert.equal(says.filter((q) => q.text === LINES_67.start).length, 1);
    assert.deepEqual(says.filter((q) => q.text === LINES_67.me).map((q) => q.on).sort(), ['tide:reeds:0:rest', 'wheel:reed']);
    // (the narrator's place, wayside.ts: the bank by the first raft)
    const box = wayBox(6, 7)!;
    assert.ok(stage(s).platforms.some((p) => p.y === box.y1 - 20 && p.x >= box.x0 - 2 && p.x + p.width <= box.x1), `${s}: a bank to stand on in it`);
  }
});
test('every line is up long enough to be read, in 7 plays of 8 or more (the lead, 12-23; linesSaid.ts), and in every order of the wheels', () => {
  const lines = [LINES_67.start, LINES_67.me, stageLine(6, 7)!.text], whole = new Map(lines.map((l) => [l, 0]));
  const read = (bot: 'kid' | 'adult', s: 'normal' | 'easy', upright: boolean, played: boolean) => { const r = linesSaid('6-7', bot, s, { upright, played }); return lines.filter((l) => [...r.rows, ...r.ways].some((q) => q.text === l && q.seen > 0 && q.seen >= q.takes - 0.05)); };
  for (const bot of ['kid', 'adult'] as const) for (const s of SETTINGS) for (const upright of [true, false]) for (const l of read(bot, s, upright, upright === (s === 'normal'))) whole.set(l, whole.get(l)! + 1);
  for (const [l, n] of whole) assert.ok(n >= 7, `"${l}": read whole in ${n} of 8`);
  const had = TIDE_SKILL.order;
  try { for (const o of ORDERS.slice(1)) { TIDE_SKILL.order = ['first', ...o]; assert.deepEqual(read('kid', 'normal', true, false), lines, o.join(', ')); } } finally { TIDE_SKILL.order = had; }
});

test('who walks off the board over the first raft is one hop under it and under the channel, and gets back up to either; there he stood 270 down between two walls for good (DIRECT-64)', () => {
  for (const s of SETTINGS) {
    setDifficulty(s);
    try {
      const sim = new RealPlay('6-7', 1), at = sim.platforms.find((q) => q.y === MILL_LOW && q.width === 30 && q.height > 200)!;
      for (const back of [true, false]) {
        sim.stand(at.x - 110, MILL_LOW);
        for (let i = 0; i < 60; i++) sim.frame({ right: i < 14 });
        assert.ok(sim.p.grounded && Math.abs(sim.p.y - MILL_LOW - 90) < 3, `${s}: he is at ${Math.round(sim.p.x)}, ${Math.round(sim.p.y)}`);
        for (let i = 0; i < 70 && !(back && i > 8 && sim.p.grounded); i++) sim.frame({ press: i === 0, jump: true, left: back && i > 6, right: !back && i > 6 });
        assert.ok(back ? sim.p.grounded && sim.p.x < at.x - 40 && sim.p.y <= MILL_LOW + 2 : sim.p.x > at.x + 60, `${s}, ${back ? 'back' : 'on'}: he is at ${Math.round(sim.p.x)}, ${Math.round(sim.p.y)}`);
      }
      // (and by any thumbs at all: 24 times a minute of wild play from down there. Before, one in twenty-four came out on Normal, under a wall in the frame he landed)
      for (let run = 0; run < 24; run++) {
        let n = 11 + run * 977, d = 1, out = false;
        const chance = () => (n = (n * 1103515245 + 12345) % 2147483648) / 2147483648;
        sim.stand(at.x - 35, MILL_LOW + 90);
        for (let f = 0; f < 1800 && !out;) {
          if (chance() < 0.3) d = -d;
          const long = 8 + Math.floor(chance() * 45), u = chance(), flicks = u < 0.25 ? [] : [0, 6 + Math.floor(chance() * 12)], z = chance();
          for (let k = 0; k < long && !out; k++, f++) { sim.frame({ left: d < 0, right: d > 0, up: z < 0.2, down: z > 0.2 && z < 0.4, jump: flicks.length > 0, press: flicks.includes(k) }); out = sim.p.x < at.x - 90 || sim.p.x > at.x + 60; }
        }
        assert.ok(out, `${s}, wild play ${run + 1}: still down there at ${Math.round(sim.p.x)}, ${Math.round(sim.p.y)}`);
      }
    } finally { setDifficulty('normal'); }
  }
});

test('the plank closes the whole of that place, wall to wall: from the board, the plank and the raft, walking, dropping, one flick or two, either way and along, he is never under it', () => {
  for (const s of SETTINGS) {
    setDifficulty(s);
    try {
      const sim = new RealPlay('6-7', 1), at = sim.platforms.find((q) => q.y === MILL_LOW && q.width === 30 && q.height > 200)!, plank = sim.platforms.find((q) => q.y === MILL_LOW + 90 && q.x + q.width === at.x)!;
      const left = sim.platforms.find((q) => q.type === 'solid' && q.height >= 200 && q.x + q.width === plank.x && q.y === MILL_LOW)!;
      assert.ok(left && plank.width === at.x - left.x - left.width, `${s}: it touches the wall on both sides`);
      let far = 0;
      for (const [y, x0, x1] of [[MILL_LOW, left.x - 60, plank.x + 80], [MILL_LOW + 90, plank.x + 24, at.x - 24]] as const) for (let x = x0; x <= x1; x += 6) for (const go of [-1, 1, 0]) for (const flicks of [[], [0], [0, 9], [10], [10, 19]]) for (const turn of [999, 14]) {
        sim.stand(x, y);
        for (let f = 0; f < 60; f++) { const d = f < turn ? go : -go; sim.frame({ left: d < 0, right: d > 0, jump: flicks.length > 0, press: flicks.includes(f) }); if (sim.p.x > left.x + left.width && sim.p.x < at.x) far = Math.max(far, sim.p.y); }
      }
      assert.ok(far > MILL_LOW + 80 && far <= MILL_LOW + 91, `${s}: he got down to y ${Math.round(far)}`);
    } finally { setDifficulty('normal'); }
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

test('petals: never over 6 on a screen; the two under the bank over the cellar are a swimmer\'s (the high wheel turned), the two on the bucket ropes a bucket\'s: dry, no leap from any floor under them comes near', () => {
  for (const s of SETTINGS) {
    const st = stage(s), all = st.collectibles.filter((c) => c.type === 'flower');
    assert.ok(all.length >= 40, `${s}: ${all.length}`);
    assert.ok(busiestScreen(all).n <= PER_SCREEN, JSON.stringify(busiestScreen(all)));
    const mine = all.filter((c) => (c.x > 2400 && c.x < 2800 && c.y > CELLAR.mark && c.y < 1760) || ((c.x === 1642 || c.x === 1842) && c.y < LAND - 200));
    assert.equal(mine.length, 4);
    for (const c of mine) for (const f of st.platforms) if (f.type === 'solid' && !st.buckets?.some((q) => q.ids.includes(f.id)) && f.y > c.y && f.x < c.x + 34 && f.x + f.width > c.x - 34 && f.y - c.y < 600) {
      if (!st.clawRoots?.some((r) => r.stumps?.some((q) => Math.abs(q.x0 - f.x) < 6 && f.y < r.y - 20))) assert.ok(f.y - DOUBLE_RISE - 20 - c.y > 34, `${s}: the petal at ${c.x}, ${c.y} from the floor at y ${f.y}`);
    }
  }
});
test('and with the cellar full he swims to those two: down the opening, under, and up', () => {
  const sim = new RealPlay('6-7', 1), w = stage('normal').wheels!.find((q) => q.id === 'high')!;
  sim.stand(w.x + 60, w.floor);
  for (let i = 0; i < 60; i++) sim.frame({ left: true });
  for (let i = 0; i < 260; i++) sim.frame({});
  assert.ok(sim.e.moments.includes('wheel:high'));
  const two = sim.e.collectibles.filter((c: { x: number; y: number; type: string }) => c.type === 'flower' && c.x > 2400 && c.x < 2800 && c.y > CELLAR.mark && c.y < 1760);
  assert.equal(two.length, 2);
  sim.stand(CELLAR.opening[0] + 60, CELLAR.mark + 40);
  // (a thumb held down to go under, then only to the right; and never thrown back, as he was with air under the bank, 200 px in a frame)
  let was = sim.p.x;
  for (let i = 0; i < 500; i++) { const p = sim.p, u = p.x < 2420; sim.frame({ down: u && p.y < 1935, right: p.x < 2700 && (p.y > 1900 || !u) }); assert.ok(Math.abs(sim.p.x - was) < 40, `thrown from x ${Math.round(was)} to ${Math.round(sim.p.x)}`); was = sim.p.x; }
  assert.ok(two.every((c: { collected: boolean }) => c.collected), `he is at ${Math.round(sim.p.x)}, ${Math.round(sim.p.y)}, with ${two.filter((c: { collected: boolean }) => c.collected).length}`);
});

test('Normal: the two places where he lets go of a blunt root onto a lower one are no luck: his thumb may go to the side three frames after he lets go, at both. Easy asks neither', () => {
  const m = stage('normal').clawRoots!, blunt = m.filter((r) => r.x0 > 8000 && r.stumps?.some((q) => q.x0 - r.x0 > 200));
  assert.equal(blunt.length, 2);
  assert.equal(stage('easy').clawRoots!.filter((r) => r.x0 > 8000 && r.stumps?.some((q) => q.x0 - r.x0 > 200)).length, 0);
  for (const r of blunt) {
    const low = m.find((q) => q.x0 === r.x1)!;
    assert.ok(low, `under the end of the root at x ${r.x0} another begins`);
    for (const late of [0, 1, 2, 3]) {
      const sim = new RealPlay('6-7', 1);
      sim.stand(r.x0 + 190, r.y - 2);
      for (let i = 0; i < 32; i++) sim.frame({ down: i >= 8 });
      for (let i = 0; i < 90 && sim.p.x < r.x1 - 18; i++) sim.frame({ right: true });
      for (let i = 0; i < 5; i++) sim.frame({});
      assert.ok(sim.p.hanging, `he hangs under the end of the root at x ${r.x0}`);
      for (let i = 0; i < 3; i++) sim.frame({ down: true });
      let on = false;
      for (let i = 0; i < 45 && !on; i++) { sim.frame({ right: i >= late }); on = sim.p.grounded && Math.abs(sim.p.y - low.y) < 6; }
      assert.ok(on, `the root at x ${r.x0}, ${late} frames late: he falls past`);
    }
  }
});
test('flags: under 2,300 px apart, the first counted from x 0, the last under 2,000 from the door (levels.test.ts says it of every level)', () => {
  for (const s of SETTINGS) {
    const st = stage(s), at = [0, ...(st.checkpoints ?? []).map((c) => c.x).sort((a, b) => a - b)];
    at.slice(1).forEach((x, i) => assert.ok(x - at[i] < 2300, `${s}: ${at[i]} to ${x}`));
    assert.ok(st.exitTotemX - at.at(-1)! < 2000);
  }
});
test('the last bucket: a whole bucket\'s length of rope and more runs on under the board he hops from, so who misses one comes down in the next', () => {
  for (const s of SETTINGS) {
    const st = stage(s), b = st.buckets!.find((q) => q.id === 'last')!, left = b.x - (b.w ?? 96) / 2;
    const board = st.platforms.filter((p) => p.type === 'solid' && p.height < 50 && p.x + p.width <= left && left - p.x - p.width < 60 && p.y < b.bottom && p.y > b.top).sort((p, q) => q.x - p.x)[0];
    assert.ok(board, `${s}: a board beside it`);
    assert.ok(b.bottom - board.y >= (s === 'normal' ? b.every! : 200), `${s}: ${b.bottom - board.y} px of rope under the board`);
  }
});
