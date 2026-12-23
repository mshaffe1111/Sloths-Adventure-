/**
 * WATER TO A MARK (tide.ts, pieces/tidePiece.ts; ENG-W6TIDE), on the real engine:
 *   the dug hole   he digs, the sea comes in: nothing of the mud stays, no sand hangs over open water
 *   the puddle     gray while the sea is out, gone once it is in, there again for the next start
 *   the mud        that starts in the middle of a long water comes from there, not from the far end
 *   the rows       tideFaults throws on each bad one, in words
 */
import './headlessDom.ts';
import test from 'node:test';
import assert from 'node:assert/strict';
import { RealPlay, withFixtureConfig, type Pad } from './realPlay.ts';
import { DIRECT_LEVELS } from './direct/registry.ts';
import { layDirect, type DirectLayout, type Floor } from './direct/lay.ts';
import { threadFixtureLevel } from './threadFixtureStage.ts';
import { LOW_TOY } from './direct/tideHarness.ts';
import { MUD_BEHIND, stageAt, tideRests, type TideRow } from './tide.ts';
import { TidePiece, type TideNow } from './pieces/tidePiece.ts';
import type { OpenWaterPiece } from './pieces/openWaterPiece.ts';
import type { Bed } from './openWaterArt.ts';
import type { OpenWaterRow } from './openWater.ts';
import { mudOpen } from './softMud.ts';
import { setDifficulty } from './difficulty.ts';

type Setting = 'normal' | 'easy';
const run = (r: RealPlay, n: number, pad: Pad, each?: () => void) => { for (let i = 0; i < n; i++) { r.frame(pad); each?.(); } };

// ───────────── a sea that is out: a puddle, a rock with mud in its hole, and the last wall, which lets it in
const F = { land: 500, ground: 1100, bed: 1200, mark: 516, puddle: [900, 1060], road: [1520, 1620], sea: [2400, 2500], x0: 300, x1: 2600 } as const;
type Tweak = (t: TideRow, L: DirectLayout) => void;
const flats = (tweak?: Tweak) => (_s: Setting): DirectLayout => {
  const rock = (x: number): Floor => ({ x0: x - 20, x1: x + 120, y: 380, thin: 590 });
  const sea: TideRow = {
    id: 'sea', x0: F.x0, x1: F.x1, bed: F.bed, from: 'dry', fish: 4,
    moves: [{ when: { open: 'sea', at: { x: F.sea[0] - 30, floor: F.ground } }, to: F.mark, gush: { x: F.x1, y: 1000, dir: -1 }, mud: { from: 'right', at: 1300, start: 1300 + MUD_BEHIND }, back: { x: 2750, floor: F.land } }], floats: [{ kind: 'raft', x: 700, w: 140, on: F.ground }],
  };
  const L: DirectLayout = {
    width: 3000, height: 1400, spawn: { x: 400, floor: F.ground }, exit: { x: 150, floor: F.land },
    beats: [{
      name: 'the flats', x0: 0, x1: 3000,
      floors: [{ x0: 0, x1: F.x0, y: F.land }, { x0: F.x0, x1: F.puddle[0], y: F.ground }, { x0: F.puddle[0], x1: F.puddle[1], y: F.bed }, { x0: F.puddle[1], x1: F.x1, y: F.ground }, { x0: F.x1, x1: 3000, y: F.land }, rock(F.road[0]), rock(F.sea[0])],
      water: [{ kind: 'gray', x0: F.puddle[0], x1: F.puddle[1], y: F.ground + 16, bed: F.bed }],
      digs: [{ id: 'road', kind: 'wall', x0: F.road[0], x1: F.road[1], top: 970, floor: F.ground }, { id: 'sea', kind: 'wall', x0: F.sea[0], x1: F.sea[1], top: 970, floor: F.ground }],
      tides: [sea],
    }],
  };
  tweak?.(sea, L);
  return L;
};
function onToy<T>(fn: () => T, layout: (s: Setting) => DirectLayout = flats()): T {
  setDifficulty('normal');
  DIRECT_LEVELS[LOW_TOY] = { id: LOW_TOY, layouts: [{ normal: layout('normal'), easy: layout('easy') }] };
  try { return withFixtureConfig(threadFixtureLevel(LOW_TOY), fn); } finally { delete DIRECT_LEVELS[LOW_TOY]; }
}
const piece = <T>(r: RealPlay, kind: string) => (r.e as unknown as { pieces: Array<{ kind: string }> }).pieces.find((q) => q.kind === kind) as unknown as T;
const moments = (r: RealPlay) => (r.e as unknown as { moments: string[] }).moments;
const tide = (r: RealPlay, id = 'sea'): TideNow => piece<TidePiece>(r, 'tide').tides.find((q) => q.row.id === id)!;
const water = (r: RealPlay) => piece<OpenWaterPiece>(r, 'openWater');
function put(r: RealPlay, x: number, y: number) { r.p.x = x; r.p.y = y; r.p.vx = r.p.vy = 0; r.p.grounded = false; r.p.invincibleTimer = 0; run(r, 8, {}); }
function dig(r: RealPlay, x: number, id: string) {
  put(r, x - 60, F.ground - 2);
  for (let n = 0; n < 120 && !moments(r).includes(mudOpen(id)); n++) r.frame({ right: true });
  assert.ok(moments(r).includes(mudOpen(id)), `'${id}' is dug`);
}
/** every stretch of sand the picture lays: it lies on a floor that is there */
function sandLies(r: RealPlay, when: string) {
  const q = tide(r), row = q.row, solid = r.stage.platforms.filter((p) => p.type === 'solid' && !p.broken && !p.mud);
  const sand = water(r).beds[row.water] as Bed[];
  assert.ok(sand.length, `${when}: there is sand`);
  for (const b of sand) for (const x of [b.w0 + 3, (b.w0 + b.w1) / 2, b.w1 - 3]) assert.ok(solid.some((p) => Math.abs(p.y - b.y) < 1 && x >= p.x - 5 && x <= p.x + p.width + 5), `${when}: sand at x ${Math.round(x)}, y ${b.y} lies on nothing`);
}

test('he digs, the sea comes in: nothing of the mud stays in the hole, and no sand hangs over open water', () => {
  onToy(() => {
    const r = new RealPlay(LOW_TOY, 1);
    r.safe = false;
    run(r, 2, {});
    // (as in the page once the ground's art is in: the beds are fitted)
    (water(r) as unknown as { fitted: boolean }).fitted = true;
    dig(r, F.road[0], 'road');
    dig(r, F.sea[0], 'sea');
    for (let n = 0; n < 240 && !moments(r).includes(tideRests('sea', 0)); n++) r.frame({});
    assert.ok(moments(r).includes(tideRests('sea', 0)), 'the sea is in');
    assert.equal(tide(r).y, F.mark);
    sandLies(r, 'the sea in');
    for (const [a, b] of [F.road, F.sea]) for (let x = a + 5; x < b; x += 10) {
      const bed = (water(r).beds[tide(r).row.water] as Bed[]).find((q) => x >= q.w0 && x < q.w1)!;
      assert.equal(bed.y, F.ground, `the hole at x ${x} is open down to its floor`);
      assert.ok(!r.stage.platforms.some((p) => !p.broken && p.type === 'solid' && x > p.x && x < p.x + p.width && p.y > 970 && p.y < F.ground), `nothing stands in the hole at x ${x}`);
    }
    assert.ok(r.stage.platforms.filter((p) => p.mud).every((p) => !p.bed && !p.tide), 'mud is no floor of the sea');
    // (and he swims through it)
    put(r, F.road[1] + 90, 1040);
    run(r, 90, { left: true, down: true });
    assert.ok(r.p.x < F.road[0] - 20, `through his own hole: x ${Math.round(r.p.x)}`);
  }, flats((t) => { delete (t.moves[0] as { mud?: unknown }).mud; }));
});

test('a gray puddle in the sea\'s stretch: it has him while the sea is out, is gone once it is in, and lies there again at the next start', () => {
  onToy(() => {
    const r = new RealPlay(LOW_TOY, 1), mid = (F.puddle[0] + F.puddle[1]) / 2;
    r.safe = false;
    run(r, 2, {});
    (water(r) as unknown as { fitted: boolean }).fitted = true;
    assert.ok(water(r).costs(mid, F.ground + 60), 'the sea out: gray has him');
    const beds = (water(r).beds[tide(r).row.water] as Bed[]);
    (piece<TidePiece>(r, 'tide') as unknown as { wet(q: TideNow): void }).wet(tide(r));
    assert.ok(!beds.some((b) => b.y > F.ground + 16 && b.w0 < mid && b.w1 > mid), 'no bare sand over the puddle');
    const hp = r.p.hp;
    put(r, mid, F.ground + 40);
    run(r, 20, {});
    assert.ok(r.p.hp < hp && Math.abs(r.p.y - F.ground) < 60, `a heart, and back on dry ground: ${hp} to ${r.p.hp}, y ${Math.round(r.p.y)}`);
    dig(r, F.road[0], 'road');
    dig(r, F.sea[0], 'sea');
    run(r, 200, {});
    assert.equal(tide(r).y, F.mark);
    assert.equal(water(r).costs(mid, F.ground + 60), undefined, 'the sea in: no gray there');
    assert.ok(water(r).pool(mid), 'clear water, to swim in');
    const h2 = r.p.hp;
    put(r, mid, F.ground + 30);
    run(r, 40, {});
    assert.ok(r.p.swim && r.p.hp === h2, 'he swims where it lay');
    const again = new RealPlay(LOW_TOY, 1);
    run(again, 2, {});
    assert.ok(water(again).costs(mid, F.ground + 60), 'and it lies there again at the next start');
  });
});

test('the level check and the bots see the same: a puddle is water that costs, then nothing', () => {
  onToy(() => {
    const stage = new RealPlay(LOW_TOY, 1).stage, grays = (had: string[]) => (stageAt(stage, (n) => had.includes(n)).openWater ?? []).filter((w) => w.kind === 'gray').length;
    assert.equal(grays([]), 1);
    assert.equal(grays([mudOpen('sea')]), 0);
    assert.ok(!stageAt(stage, () => false).platforms.some((p) => p.y === F.bed), 'its floor is nowhere to stand');
  });
});

test('mud that starts in the middle of a long water comes from there', () => {
  onToy(() => {
    const r = new RealPlay(LOW_TOY, 1);
    r.safe = false;
    dig(r, F.road[0], 'road');
    dig(r, F.sea[0], 'sea');
    for (let n = 0; n < 240 && !moments(r).includes(tideRests('sea', 0)); n++) r.frame({});
    put(r, 1420, 700);
    assert.equal(water(r).front(tide(r).row.water), undefined, 'it sleeps till he passes its point');
    let first: number | undefined;
    run(r, 40, { left: true }, () => { first ??= water(r).front(tide(r).row.water); });
    assert.ok(first !== undefined && Math.abs(first - (1300 + MUD_BEHIND)) < 20, `it starts at ${first}`);
    assert.ok(water(r).costs(first! + 200, 900), 'gray behind its front');
    assert.equal(water(r).costs(1250, 900), undefined, 'clear where he is');
  });
});

test('a bad row is refused, in words', () => {
  const gray = (x0: number, x1: number, y: number): OpenWaterRow => ({ kind: 'gray', x0, x1, y, bed: F.bed });
  const cases: Array<[string, Tweak, RegExp]> = [
    ['a water half in its stretch', (_t, L) => { L.beats[0].water = [gray(200, 420, F.ground + 16)]; }, /meets the water at x 200-420/],
    ['clear water in it', (_t, L) => { L.beats[0].water = [{ ...gray(900, 1060, F.ground + 16), kind: 'clear' }]; }, /meets the water at x 900-1060/],
    ['a mark at a puddle\'s top', (t) => { (t.moves[0] as { to: number }).to = F.ground; }, /px from the top of the puddle at x 900-1060/],
    ['a gray tide with a puddle in it', (t) => { t.gray = true; t.from = 1160; }, /is gray and has a puddle of gray in it/],
    ['mud from nowhere', (t) => { (t.moves[0].mud as { start: number }).start = 1300 + MUD_BEHIND - 40; }, /its mud starts 520 px behind its point/],
    ['mud from outside', (t) => { (t.moves[0].mud as { start: number }).start = 2700; }, /its mud starts at x 2700, which is not in it/],
  ];
  onToy(() => {
    for (const s of ['normal', 'easy'] as const) {
      assert.doesNotThrow(() => layDirect(threadFixtureLevel(LOW_TOY), flats()(s), s), `the row itself, ${s}`);
      for (const [what, tweak, says] of cases) assert.throws(() => layDirect(threadFixtureLevel(LOW_TOY), flats(tweak)(s), s), says, `${what}, ${s}`);
    }
  });
});
