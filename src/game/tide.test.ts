/**
 * WATER TO A MARK (tide.ts, pieces/tidePiece.ts; ENG-W6TIDE), on the real engine:
 *   the dug hole   he digs, the sea comes in: nothing of the mud stays, no sand hangs over open water
 *   the puddle     gray while the sea is out, gone once it is in, there again for the next start
 *   the mud        that starts in the middle of a long water comes from there, not from the far end
 *   no moves       a tide that has nothing to do changes no way: the bots go theirs, step for step
 *   the mast       lies, a floor; stands as the water comes, its nest a floor
 *   the tank       a raft goes up because he is on it, down because he is off it, its gate shut between (tank.ts)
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
import { MAST, mastUp, MUD_BEHIND, stageAt, TIDE, tideFaults, tideRests, type MastRow, type TideLaid, type TideRow } from './tide.ts';
import type { TankRow } from './tank.ts';
import type { TankPiece } from './pieces/tankPiece.ts';
import { TidePiece, type TideNow } from './pieces/tidePiece.ts';
import type { OpenWaterPiece } from './pieces/openWaterPiece.ts';
import { topRuns, type Bed, type Stand } from './openWaterArt.ts';
import { standsOf } from './pieces/openWaterPiece.ts';
import { bankOpen, groundBanks, soilOutline } from './protoArt.ts';
import { setSkyHour } from './skyHours.ts';
import type { Platform } from './types.ts';
import { swimView, type OpenWaterRow } from './openWater.ts';
import { mudOpen } from './softMud.ts';
import { validateStage } from './levelCheck.ts';
import { setDifficulty } from './difficulty.ts';
import { castRun } from '../../tools/inspect/castBots.ts';
import { TIDE_SKILL } from '../../tools/inspect/tideSkill.ts';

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
function onToy<T>(fn: () => T, layout: (s: Setting) => DirectLayout = flats(), setting: Setting = 'normal'): T {
  setDifficulty(setting);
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
      const bed = (water(r).beds[tide(r).row.water] as Bed[]).find((q) => q.y > F.mark + 200 && x >= q.w0 && x < q.w1)!;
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

test('the pour that carries him: a second, away from the hole, whatever his thumb does; then he is his own; without the word it is a picture', () => {
  // (6-4, READ-2 12-23: a child who does not turn round hung in the hole he had dug and saw only earth)
  const far = 600, to = F.x1 - far;
  for (const held of [{}, { right: true }] as Pad[]) onToy(() => {
    const r = new RealPlay(LOW_TOY, 1);
    dig(r, F.sea[0], 'sea');
    const xs: number[] = [];
    run(r, 40, held, () => xs.push(r.p.x));
    assert.ok(Math.min(...xs) < to + 12, `carried to ${Math.round(Math.min(...xs))}, not ${to}`);
    assert.ok(xs.slice(0, 30).every((x, i) => i === 0 || x <= xs[i - 1] + 0.5), 'one way, never back and forth');
    const at = r.p.x;
    run(r, 30, { right: true });
    assert.ok(r.p.x > at + 60, 'then his thumb is his own');
  }, flats((t) => { t.moves[0].gush!.carries = far; }));
  onToy(() => {
    const r = new RealPlay(LOW_TOY, 1);
    dig(r, F.sea[0], 'sea');
    const at = r.p.x;
    run(r, 30, {});
    assert.ok(Math.abs(r.p.x - at) < 60, 'no word, no carrying');
  });
  onToy(() => {
    const r = new RealPlay(LOW_TOY, 1);
    dig(r, F.sea[0], 'sea');
    const wall = r.p.x - 220;
    r.e.platforms.push({ id: 99010, x: wall - 40, y: r.p.y - 400, width: 40, height: 460, type: 'solid' } as Platform);
    let least = r.p.x;
    run(r, 40, {}, () => { least = Math.min(least, r.p.x); });
    assert.ok(least > wall && least < wall + 60, `a wall at ${Math.round(wall)}: he comes to ${Math.round(least)}, at it and never into it`);
  }, flats((t) => { t.moves[0].gush!.carries = far; }));
  assert.throws(() => onToy(() => new RealPlay(LOW_TOY, 1), flats((t) => { t.moves[0].gush!.carries = 5000; })), /its pour carries him to x/);
});

test('as the sea comes in no floor is ever without its sand: the water\'s own, or, until it is over it, the wet sand of low tide', () => {
  // (6-4, 12-23: the first low floor wet, every higher one lost its sand till the water was there: the whole floor blinked brown, a step stood bare for a second)
  onToy(() => {
    const r = new RealPlay(LOW_TOY, 1);
    dig(r, F.sea[0], 'sea');
    const p = piece<TidePiece>(r, 'tide'), q = tide(r), seen = new Set<string>();
    (water(r) as unknown as { fitted: boolean }).fitted = true; // (the page fits the sand to the banks as it first draws)
    run(r, 200, {}, () => {
      const bare = p.bareSand(q);
      for (const b of q.all) {
        if (b.y > F.ground + 20 && q.puddles.some((u) => u.row.y === u.y)) continue; // (the puddle's own floor, while it lies there)
        const water = !!q.sand?.includes(b), dry = bare.includes(b);
        assert.ok(water || dry, `the floor at x ${Math.round(b.w0)}, y ${Math.round(b.y)} has no sand with the sea at ${Math.round(q.y)}`);
        assert.ok(!(water && dry && q.move), `the floor at x ${Math.round(b.w0)} has it twice`);
        seen.add(water ? 'water' : 'dry');
      }
    });
    assert.ok(seen.has('water') && seen.has('dry'), 'both were seen');
  }, flats((_t, L) => { L.beats[0].floors!.push({ x0: 1700, x1: 1900, y: 1000 }); }));
});

test('under a rock that hangs in it the water goes on: a floor of its own there, and its tint with no gap', () => {
  onToy(() => {
    const r = new RealPlay(LOW_TOY, 1), beds = water(r).beds[tide(r).row.water] as Bed[], rock = [1700, 1900];
    for (let x = rock[0] + 5; x < rock[1]; x += 10) assert.ok(beds.some((b) => x >= b.w0 && x < b.w1 && b.y === F.ground && b.top === 700 + 8), `water under the rock at x ${x}`);
    assert.ok(beds.filter((b) => b.top !== undefined).every((b) => b.y > b.top! && b.w0 >= rock[0] - 6 && b.w1 <= rock[1] + 6 && !b.bare), 'and only there: wide enough for sand of its own');
    run(r, 2, {});
    sandLies(r, 'the sea out');
  }, flats((_t, L) => { L.beats[0].floors!.push({ x0: 1700, x1: 1900, y: 700, thin: 150 }); }));
});

test('under several things that hang on one another the floor still has its sand, from side to side', () => {
  // (a deck, a post on its top, a post under it, and one against its side: a wreck's bow)
  const stack = [{ x0: 1700, x1: 2000, y: 700, thin: 140 }, { x0: 1700, x1: 1750, y: 580, thin: 120 }, { x0: 1700, x1: 1810, y: 810, thin: 90 }, { x0: 1905, x1: 2000, y: 600, thin: 100 }, { x0: 2000, x1: 2100, y: 510, thin: 330 }];
  onToy(() => {
    const r = new RealPlay(LOW_TOY, 1), beds = water(r).beds[tide(r).row.water] as Bed[];
    run(r, 2, {});
    for (let x = 1690; x < 2110; x += 5) assert.ok(beds.some((b) => b.y === F.ground && !b.bare && x >= b.x0 - 5 && x < b.x1 + 5), `sand on the floor at x ${x}`);
    sandLies(r, 'the sea out');
  }, flats((_t, L) => { L.beats[0].floors!.push(...stack); }));
});

test('the sea\'s top is never seen inside the earth: none over a floor it has not reached, none across what stands out of it', () => {
  const bed = (w0: number, w1: number, y: number, top?: number): Bed => ({ x0: w0, x1: w1, w0, w1, y, ...(top !== undefined ? { top } : {}) });
  // (a low floor, a higher one, a rock over the higher one's far end that stands out of the full sea and is one with the bank there)
  const beds = [bed(0, 500, 1000), bed(500, 800, 800), bed(800, 900, 400), bed(800, 900, 800, 408)], rock: Stand[] = [{ x0: 800, x1: 900, top: 350, foot: 640 }];
  const at = (y: number) => topRuns({ kind: 'clear', x0: 0, x1: 900, y, bed: 1000 }, beds, rock.filter((s) => s.top < y - 4 && s.foot > y + 4), 0, 900);
  assert.deepEqual(at(900), [[0, 500]], 'under the higher floor yet: over the low one alone');
  assert.deepEqual(at(700), [[0, 900]], 'over both, and on in under the rock');
  assert.deepEqual(at(400), [[0, 800]], 'full: it goes behind the rock');
});

test('a wall under what hangs on it is broken earth, no ruler line; its hanging piece is found whole', () => {
  onToy(() => {
    const r = new RealPlay(LOW_TOY, 1), row = water(r).rows[tide(r).row.water], all = (r.e as unknown as { platforms: Platform[] }).platforms, stands = standsOf(row, all);
    assert.ok(stands.some((s) => s.x0 === F.x0 && s.x1 === F.x0 + 160 && s.top === F.land && s.foot === F.land + 300), JSON.stringify(stands));
    const line = (hour: string | null) => {
      setSkyHour(hour);
      try {
        const banks = groundBanks(all.map((p) => ({ ...p }))), wall = banks.find((p) => Math.abs(p.x + p.width - F.x0) < 2 && p.y === F.land)!;
        return soilOutline(6, wall, bankOpen(wall, banks)!.open, 2400).pts.filter((q) => q[0] > F.x0 - 60 && q[1] > F.land + 330 && q[1] < F.ground - 40).map((q) => Math.round(q[0]));
      } finally { setSkyHour(null); }
    };
    const xs = line('w6copper');
    assert.ok(new Set(xs).size > 6 && Math.max(...xs) <= F.x0 + 1 && Math.min(...xs) >= F.x0 - 25, `its line: ${xs.join(' ')}`);
    assert.equal(line(null).length, 0, 'and a stage with no hour of its own keeps its straight side');
  }, flats((_t, L) => { L.beats[0].floors!.push({ x0: F.x0, x1: F.x0 + 160, y: F.land, thin: 300 }); L.spawn = { x: 560, floor: F.ground }; }));
});

test('a high bank\'s left side over a yard far below is torn earth in World 6, as its right side is; elsewhere it keeps its wall', () => {
  const b = (x: number, y: number, width: number): Platform => ({ id: x, type: 'solid', x, y, width, height: 1200 - y, style: 'moss_stone' }) as Platform;
  const banks = (): Platform[] => [b(0, 900, 500), b(500, 680, 400), b(900, 900, 500)], how = (hour: string | null) => { setSkyHour(hour); try { const q = banks(); return bankOpen(q[1], q)!; } finally { setSkyHour(null); } };
  const six = how('w6copper'), other = how(null);
  assert.deepEqual([six.isWall, six.open.left, six.open.right, six.open.leftStep, six.open.rightStep], [false, true, true, 900, 900]);
  assert.deepEqual([other.isWall, other.open.left], [true, false]);
});

test('a hung ledge held only at its top corner is an open end below it, and the sand beside a drop is worn off, never cut', () => {
  // (a ledge over the floor, 90 deep, another touching its end from 60 over it to 10 under its top: 80 px of that end hang free)
  onToy(() => {
    const r = new RealPlay(LOW_TOY, 1), all = (r.e as unknown as { platforms: Platform[] }).platforms.map((p) => ({ ...p }));
    setSkyHour('w6copper');
    try {
      const banks = groundBanks(all), low = banks.find((p) => p.x === 1300 && p.y === 760)!, o = bankOpen(low, banks)!.open;
      assert.ok(!o.left && o.underside, 'it is joined there, and it hangs');
      const line = soilOutline(6, low, o, 2400).pts.filter((q) => q[0] < 1300 + 60 && q[1] > 760 + 30 && q[1] < 760 + 80).map((q) => q[0]);
      assert.ok(line.length > 6 && Math.min(...line) > 1301 && Math.max(...line) > 1316, `leaning back under what holds it: ${line.map(Math.round).join(' ')}`);
    } finally { setSkyHour(null); }
  }, flats((_t, L) => { L.beats[0].floors!.push({ x0: 1300, x1: 1480, y: 760, thin: 90 }, { x0: 1150, x1: 1300, y: 700, thin: 70 + 20 }); }));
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

/** a perch at the full sea's top with a flag on it, over the sea floor */
const flagged = (swim?: true) => flats((_t, L) => { L.beats[0].floors!.push({ x0: 1700, x1: 1800, y: 490, thin: 30 }); L.beats[0].flags = [...(L.beats[0].flags ?? []), { x: 1750, floor: 490, ...(swim ? { swim } : {}) }]; });
const flagAt = (r: RealPlay) => r.stage.checkpoints!.find((c) => c.x === 1750)!;
/** the sea come in and at rest */
const seaIn = (r: RealPlay) => { r.safe = true; dig(r, F.sea[0], 'sea'); for (let i = 0; i < 60 * 30 && !moments(r).includes(tideRests('sea', 0)); i++) r.frame({}); assert.ok(moments(r).includes(tideRests('sea', 0)), 'the sea is in'); };

test('a flag marked `swim`: whoever passes in the water under it has it, near its top, deep, or on the sea floor; dry, only from beside it', () => {
  for (const [what, y] of [['near the top', 640], ['deep', 900], ['on the sea floor', F.ground - 2]] as const) onToy(() => {
    const r = new RealPlay(LOW_TOY, 1), f = flagAt(r);
    put(r, 1750, F.ground - 2); run(r, 30, {});
    assert.ok(!f.reached, 'not from the dry floor under it, the sea out');
    seaIn(r);
    assert.ok(!f.reached);
    put(r, 1750, y);
    assert.ok(f.reached, `${what}: it is his`);
    assert.equal((r.e as unknown as { checkpoint: { x: number } }).checkpoint.x, 1750, 'and he comes back there');
  }, flagged(true));
  onToy(() => {
    const r = new RealPlay(LOW_TOY, 1), f = flagAt(r);
    seaIn(r);
    for (const y of [700, 900, F.ground - 2]) put(r, 1750, y);
    assert.ok(!f.reached, 'not marked: as ever, only from beside it');
    const dry = new RealPlay(LOW_TOY, 1);
    put(dry, 1750, 486);
    assert.ok(flagAt(dry).reached, 'and from beside it');
  }, flagged());
  onToy(() => { const r = new RealPlay(LOW_TOY, 1), f = flagAt(r); put(r, 1750, 486); assert.ok(f.reached, 'marked, over dry ground: from beside it, as ever'); }, flagged(true));
});

test('what lives in a puddle the sea has covered is gone: no ring, no bite; it looks up once, and at the next start it is there again', () => {
  onToy(() => {
    const r = new RealPlay(LOW_TOY, 1), rings = () => piece<{ now: Array<{ phase: string; top: number; look: number }>; hurts(h: unknown): unknown }>(r, 'rings'), mid = (F.puddle[0] + F.puddle[1]) / 2;
    const phases = (n: number, each?: () => void) => { const seen = new Set<string>(); for (let i = 0; i < n; i++) { r.frame({}); seen.add(rings().now[0].phase); each?.(); } return seen; };
    r.safe = true;
    put(r, F.puddle[0] - 90, F.ground - 2);
    assert.ok(phases(400).has('hang'), 'the sea out: rings, then up');
    assert.ok(Number.isNaN(rings().now[0].look));
    seaIn(r);
    r.safe = false;
    const before = r.p.hp;
    let top = 0, look = 0;
    const seen = phases(600, () => { r.p.x = mid; r.p.y = F.ground + 6; r.p.vx = r.p.vy = 0; top = Math.max(top, rings().now[0].top); look = Math.max(look, rings().now[0].look || 0); });
    assert.deepEqual([...seen], ['quiet'], 'nothing stirs');
    assert.equal(top, 0);
    assert.equal(r.p.hp, before, 'and nothing bites');
    assert.ok(look > 5, 'it looked up, once: its look has run out and does not come again');
    const again = new RealPlay(LOW_TOY, 1), now = piece<{ now: Array<{ phase: string }> }>(again, 'rings').now[0], seen2 = new Set<string>();
    again.safe = true;
    put(again, F.puddle[0] - 90, F.ground - 2);
    for (let i = 0; i < 400; i++) { again.frame({}); seen2.add(now.phase); }
    assert.ok(seen2.has('hang'), 'at the next start it lives there again');
  }, flats((t, L) => { delete (t.moves[0] as { mud?: unknown }).mud; L.beats[0].rings = [{ at: (F.puddle[0] + F.puddle[1]) / 2, up: 'piranha' }]; }));
});

test('the level check and the bots see the same: a puddle is water that costs, then nothing', () => {
  onToy(() => {
    const stage = new RealPlay(LOW_TOY, 1).stage, grays = (had: string[]) => (stageAt(stage, (n) => had.includes(n)).openWater ?? []).filter((w) => w.kind === 'gray').length;
    assert.equal(grays([]), 1);
    assert.equal(grays([mudOpen('sea')]), 0);
    assert.ok(!stageAt(stage, () => false).platforms.some((p) => p.y === F.bed), 'its floor is nowhere to stand');
  });
});

test('the level check reads each state from where the one before left him: a start far under the risen water shuts nothing off', () => {
  // (he climbs from a low start; at the top the gray comes up under him and goes clear, and only then can he swim to the far bank)
  const tall = (o: Partial<TideRow['moves'][0]> = {}) => (_s: Setting): DirectLayout => ({
    width: 2600, height: 2200, spawn: { x: 200, floor: 1750 }, exit: { x: 2400, floor: 900 },
    beats: [{
      name: 'up, then over', x0: 0, x1: 2600,
      floors: [{ x0: 0, x1: 600, y: 1750 }, { x0: 600, x1: 2200, y: 1960 }, { x0: 2200, x1: 2600, y: 900 }, ...Array.from({ length: 10 }, (_, k) => ({ x0: k % 2 ? 420 : 180, x1: k % 2 ? 600 : 360, y: 1750 - 85 * (k + 1), thin: 30 }))],
      tides: [{ id: 'gray', x0: 0, x1: 2200, bed: 1960, from: 1860, gray: true, moves: [{ when: { above: 900, x0: 0, x1: 700 }, to: 940, clear: 'bed', back: { x: 510, floor: 900 }, ...o }] }],
    }],
  });
  onToy(() => { const v = validateStage(new RealPlay(LOW_TOY, 1).stage); assert.ok(!v.errors.some((e) => /exit|totem|reach|door/i.test(e)), v.errors.join(' | ')); }, tall());
  // (and it still sees a far bank he cannot get to: the water stays under the climb)
  onToy(() => { const v = validateStage(new RealPlay(LOW_TOY, 1).stage); assert.ok(v.errors.some((e) => /exit|totem|reach|door/i.test(e)), 'shut off, and said'); }, tall({ to: 1500 }));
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

test('a tide with no moves leaves the bots their own way: the same run, step for step, with the skill for it and without', () => {
  const still = (_s: Setting): DirectLayout => ({
    width: 2400, height: 1300, spawn: { x: 150, floor: 600 }, exit: { x: 2250, floor: 380 },
    beats: [{
      name: 'a bridge over it, and a climb', x0: 0, x1: 2400, floors: [{ x0: 0, x1: 900, y: 600 }, { x0: 900, x1: 1200, y: 1100 }, { x0: 900, x1: 1200, y: 600, thin: 48 }, { x0: 1200, x1: 1700, y: 600 }, { x0: 1700, x1: 2400, y: 380 }],
      climbs: [{ x: 1665, top: 250, bottom: 580 }], // (a vine: a way the tide's own planner does not know)
      tides: [{ id: 'low', x0: 900, x1: 1200, bed: 1100, from: 1000, gray: true, follows: { gap: 300, top: 900 }, moves: [] }],
    }],
  });
  onToy(() => {
    try {
      for (const bot of ['adult', 'child']) {
        const [a, b] = [true, false].map((on) => { TIDE_SKILL.on = on; return castRun(bot, 'normal', LOW_TOY, 1, 'touch', false, true); });
        assert.ok(a.pass, `${bot} reaches the door: ${JSON.stringify(a).slice(0, 700)}`);
        assert.equal(JSON.stringify(a), JSON.stringify(b), `${bot}: the same run`);
      }
    } finally { TIDE_SKILL.on = true; }
  }, still);
});

test('gray that has followed him up and then moves: the move is measured from where the climb left it, in the check and in the running', () => {
  const tall = (to: number) => (_s: Setting): DirectLayout => ({
    width: 1400, height: 3000, spawn: { x: 250, floor: 2600 }, exit: { x: 1250, floor: 500 },
    beats: [{
      name: 'the climb', x0: 0, x1: 1400,
      floors: [{ x0: 0, x1: 200, y: 500 }, { x0: 200, x1: 300, y: 2600 }, { x0: 300, x1: 1000, y: 2900 }, { x0: 1000, x1: 1400, y: 500 }, ...Array.from({ length: 24 }, (_, i) => ({ x0: i % 2 ? 560 : 300, x1: i % 2 ? 780 : 520, y: 2600 - 84 * (i + 1), thin: 30 }))],
      flags: [{ x: 670, floor: 2600 - 84 * 24 }],
      tides: [{ id: 'sky', x0: 200, x1: 1000, bed: 2900, from: 2760, gray: true, follows: { gap: 300, top: 900 }, moves: [{ when: { above: 700, x0: 300, x1: 780 }, to, clear: 'bed', back: { x: 1100, floor: 500 } }] }],
    }],
  });
  onToy(() => {
    assert.doesNotThrow(() => layDirect(threadFixtureLevel(LOW_TOY), tall(516)('normal'), 'normal'), '384 px from where it is, 2244 from where it began');
    const r = new RealPlay(LOW_TOY, 1);
    r.safe = false;
    run(r, 2, {});
    const q = tide(r, 'sky');
    q.y = 900; // (as the climb left it)
    put(r, 670, 2600 - 84 * 24 - 2);
    let n = 0;
    while (!moments(r).includes(tideRests('sky', 0)) && n++ < 400) r.frame({});
    assert.equal(q.y, 516);
    assert.ok(n / 30 < 5.5, `it is there in ${(n / 30).toFixed(1)} s`);
  }, tall(516));
});

/** a stair of small steps up a well, gray that follows him, no move; the right half of the well is open air */
const well = (_s: Setting): DirectLayout => ({
  width: 1400, height: 3000, spawn: { x: 100, floor: 500 }, exit: { x: 1250, floor: 500 },
  beats: [{
    name: 'the climb', x0: 0, x1: 1400,
    floors: [{ x0: 0, x1: 200, y: 500 }, { x0: 200, x1: 300, y: 2600 }, { x0: 300, x1: 1000, y: 2900 }, { x0: 1000, x1: 1400, y: 500 }, ...Array.from({ length: 24 }, (_, i) => ({ x0: i % 2 ? 560 : 300, x1: i % 2 ? 780 : 520, y: 2600 - 84 * (i + 1), thin: 30 }))],
    tides: [{ id: 'sky', x0: 200, x1: 1000, bed: 2900, from: 2760, gray: true, follows: { gap: 300, top: 900 }, moves: [] }],
  }],
});
const stepAt = (i: number) => ({ x: i % 2 ? 670 : 410, y: 2600 - 84 * (i + 1) });

for (const setting of ['normal', 'easy'] as const) test(`gray that followed him up goes down with him when he is lower again, and only while he stands (${setting})`, () => {
  onToy(() => {
    const r = new RealPlay(LOW_TOY, 1), gap = 300 + (setting === 'easy' ? TIDE.easyGap : 0);
    r.safe = false;
    run(r, 2, {});
    const q = tide(r, 'sky');
    // he stands high; the gray lies its gap under him
    q.y = q.water.y = stepAt(19).y + gap; q.best = stepAt(19).y;
    put(r, stepAt(19).x, stepAt(19).y - 2);
    run(r, 30, {});
    const high = q.y;
    assert.equal(high, stepAt(19).y + gap, 'it rests under him');
    // a step or two down: it does not stir
    put(r, stepAt(18).x, stepAt(18).y - 2);
    run(r, 20, {});
    assert.equal(q.y, high, 'one step down moves nothing');
    // he falls, past everything, right down to it: it waits for him where it is
    put(r, 900, high - 240);
    let n = 0;
    while (r.p.y < high - 12 && n++ < 60) { r.frame({}); if (r.p.y < high - 12) assert.equal(q.y, high, 'it does not get out of the way of a fall'); }
    assert.ok(n > 3 && n < 60, 'he fell');
    // he stands low, it close under his feet: down with him, no jump in the picture, to its gap
    q.y = q.water.y = high; q.best = stepAt(19).y;
    const low = [...Array(24).keys()].find((i) => stepAt(i).y < high - 40)!; // (the steps go up: the first that is dry)
    put(r, stepAt(low).x, stepAt(low).y - 2);
    let was = q.y;
    for (let i = 0; i < 90; i++) { r.frame({}); assert.ok(q.y >= was && q.y - was <= TIDE.sinks / 30 + 0.5, `a smooth way down: ${q.y - was} px in a frame`); was = q.y; }
    assert.equal(q.y, stepAt(low).y + gap, 'its whole gap under him');
    // and up again with him, from where it is
    put(r, stepAt(low + 3).x, stepAt(low + 3).y - 2);
    was = q.y;
    for (let i = 0; i < 240; i++) { r.frame({}); assert.ok(q.y <= was && was - q.y <= TIDE.follow / 30 + 0.5, 'a smooth way up'); was = q.y; }
    assert.ok(Math.abs(q.y - stepAt(low + 3).y - gap) < 2, `its gap under him again: ${q.y - stepAt(low + 3).y}`);
    // never lower than it began
    q.y = q.water.y = 2720; q.best = 2420;
    put(r, 250, 2598);
    run(r, 60, {});
    assert.equal(q.y, 2760, 'at the foot it lies where it lay as he came');
    // put back: it is down before he can take a step
    q.y = q.water.y = stepAt(15).y + 110; q.best = 1000;
    put(r, stepAt(15).x, stepAt(15).y - 2);
    (r as unknown as { e: { pieces: Array<{ kind: string; respawn?: (h: unknown) => void }>; pieceHost: unknown } }).e.pieces.find((p) => p.kind === 'tide')!.respawn!((r as unknown as { e: { pieceHost: unknown } }).e.pieceHost);
    assert.equal(q.y, r.p.y + gap, 'at once');
  }, well, setting);
});

test('a channel in the air: its bed is the floor it stands on; what lies below is a floor like any other', () => {
  const air = (_s: Setting): DirectLayout => ({
    width: 2000, height: 1300, spawn: { x: 100, floor: 1000 }, exit: { x: 1850, floor: 1000 },
    beats: [{
      name: 'under it', x0: 0, x1: 2000,
      floors: [{ x0: 0, x1: 2000, y: 1000 }, { x0: 600, x1: 1200, y: 640, thin: 90 }, { x0: 540, x1: 600, y: 540, thin: 160 }, { x0: 1200, x1: 1260, y: 540, thin: 160 }],
      water: [{ kind: 'clear', x0: 600, x1: 1200, y: 556, bed: 640, fish: 0 }],
    }],
  });
  onToy(() => {
    const r = new RealPlay(LOW_TOY, 1), floor = r.stage.platforms.find((p) => p.y === 1000)!;
    r.safe = false;
    assert.ok(!floor.bed, 'the landing under it is no bed');
    assert.ok(r.stage.platforms.find((p) => p.y === 640)!.bed, 'its own floor is');
    assert.ok(swimView(r.stage).platforms.some((p) => p.y === 1000), 'the landing is on the map');
    // (nor is it when it is the bed of another water, lower down)
    assert.ok(swimView({ ...r.stage, platforms: r.stage.platforms.map((p) => (p.y === 1000 ? { ...p, bed: true } : p)) }).platforms.some((p) => p.y === 1000), 'another water\'s bed is not this one\'s');
    put(r, 640, 998);
    run(r, 60, { right: true });
    assert.ok(r.p.grounded && !r.p.swim && Math.abs(r.p.y - 1000) < 2 && r.p.x > 900, `he walks under it, dry: x ${Math.round(r.p.x)}, y ${Math.round(r.p.y)}`);
    put(r, 900, 590);
    run(r, 20, {});
    assert.ok(r.p.swim, 'and swims in it');
    const bot = castRun('adult', 'normal', LOW_TOY, 1, 'touch', false, true);
    assert.ok(bot.pass, `the bots walk on under it: ${JSON.stringify(bot).slice(0, 300)}`);
  }, air);
});

/** a mast by the puddle, the sea out: it lies over it, from 860 to the left end of the stretch between the two rocks */
const MASTED: MastRow = { x: 1180, floor: F.ground, long: 480, lies: -1, w: 110 }, LOW_MARK = 720;
const mast = (m: Partial<MastRow> = {}): Tweak => (t, L) => {
  t.masts = [{ ...MASTED, ...m }];
  t.moves = [{ ...t.moves[0], to: LOW_MARK, mud: undefined }];
  t.floats = [];
  // (a stair at its left end to get out by at that mark, a shelf beside the nest)
  L.beats[0].floors!.push({ x0: 1270, x1: 1370, y: LOW_MARK - 20, thin: 48 }, { x0: F.x0, x1: F.x0 + 90, y: LOW_MARK - 16, thin: 48 });
};

test('a mast lies over the puddle, a floor to cross it on; the sea in, it stands and its nest is a floor; at the next start it lies again', () => {
  onToy(() => {
    const r = new RealPlay(LOW_TOY, 1), q = () => tide(r).masts[0], hp = () => r.p.hp;
    r.safe = false;
    r.p.swim = undefined;
    put(r, 1150, F.ground - MAST.thick - 2);
    const h = hp();
    run(r, 90, { left: true });
    assert.ok(r.p.x < F.puddle[0] - 20 && hp() === h, `over the puddle on it, dry: x ${Math.round(r.p.x)}, ${h} to ${hp()}`);
    assert.ok(!q().lying.broken && q().nest.broken, 'lying: no nest to stand on');
    dig(r, F.road[0], 'road');
    dig(r, F.sea[0], 'sea');
    let half = 0;
    for (let n = 0; n < 240 && !moments(r).includes(tideRests('sea', 0)); n++) { r.frame({}); if (q().up > 0 && q().up < 1) { half++; assert.ok(q().lying.broken && q().nest.broken, 'on its way up it is no floor'); } }
    assert.ok(half > 5, 'it takes its time');
    assert.ok(q().up === 1 && q().lying.broken && !q().nest.broken, 'it stands');
    r.p.swim = undefined;
    put(r, MASTED.x, F.ground - MASTED.long - 6);
    run(r, 20, {});
    assert.ok(r.p.grounded && Math.abs(r.p.y - (F.ground - MASTED.long)) < 2, `he stands in the nest: y ${Math.round(r.p.y)}`);
    r.p.swim = undefined;
    put(r, 1320, LOW_MARK - 24);
    for (let n = 0; n < 60 && !(r.p.grounded && r.p.y < F.ground - MASTED.long + 2); n++) r.frame({ left: true, jump: true, press: n === 8 });
    assert.ok(r.p.grounded && Math.abs(r.p.y - (F.ground - MASTED.long)) < 2, `a hop from the shelf beside it: x ${Math.round(r.p.x)}, y ${Math.round(r.p.y)}`);
    const again = new RealPlay(LOW_TOY, 1), m = tide(again).masts[0];
    run(again, 2, {});
    assert.ok(m.up === 0 && !m.lying.broken && m.nest.broken, 'the next start: it lies');
  }, flats(mast()));
  assert.deepEqual([LOW_MARK, F.ground - MAST.from, F.ground - MAST.from - MAST.swing].map((y) => mastUp(MASTED, y)), [1, 0, 1]);
  assert.equal(mastUp(MASTED, 100000), 0);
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
  const masts: Array<[string, Partial<MastRow>, RegExp]> = [
    ['too short', { long: 150 }, /the mast at x 1180 is 150 px long: 160 to 520/],
    ['no foot', { x: 1000 }, /the mast at x 1000 has no floor under its foot/],
    ['through the rock', { x: 1500, long: 420 }, /stands up through what is at x 1500/],
    ['a nest out of reach', { long: 515 }, /its nest stands 135 px over the mark 720, over 130, and nothing beside it is a hop away/],
    ['a nest in the water', { long: 390 }, /its nest stands 10 px over the mark 720/],
    ['a nest too narrow', { w: 80 }, /its nest is 80 px wide/],
    ['out of its water', { x: 700 }, /the mast at x 700 leaves its water/],
  ];
  for (const [what, m, says] of masts) cases.push([what, mast(m), says]);
  cases.push(['a shelf he swims under', (t, L) => { mast()(t, L); for (const f of L.beats[0].floors!) if (f.thin === 48) f.thin = 30; }, /under 16 he swims under it/]);
  cases.push(['lights on it', (t) => { (t as unknown as { lights: unknown }).lights = []; }, /has `lights`: a gray that moves/]);
  cases.push(['half up', (t, L) => { mast()(t, L); (t.moves[0] as { to: number }).to = F.ground - 90; }, /stands half up at the mark 1010/]);
  // (a barrel in the puddle, under it: 42 px clear of it dry. It wakes in time, or it is refused)
  const barrel = (wakes?: number): Tweak => (t, L) => { mast(wakes === undefined ? {} : { wakes })(t, L); t.floats = [{ kind: 'barrel', x: 940, w: 80, on: F.bed }]; };
  cases.push(['a float under it, on the same floor', (t, L) => { mast()(t, L); t.floats = [{ kind: 'raft', x: 740, w: 140, on: F.ground }]; }, /lies over the raft at x 740, which comes up into it/]);
  cases.push(['a float that comes up into it', barrel(), /lies over the barrel at x 940, which comes up into it as the water stands at 11\d\d/]);
  cases.push(['one that wakes too late', barrel(900), /wakes at 900, later than of itself \(1076\)/]);
  onToy(() => {
    for (const s of ['normal', 'easy'] as const) {
      assert.doesNotThrow(() => layDirect(threadFixtureLevel(LOW_TOY), flats(mast())(s), s), `the row with a mast, ${s}`);
      assert.doesNotThrow(() => layDirect(threadFixtureLevel(LOW_TOY), flats(barrel(1180))(s), s), `a barrel under it, and it wakes in time, ${s}`);
      assert.doesNotThrow(() => layDirect(threadFixtureLevel(LOW_TOY), flats()(s), s), `the row itself, ${s}`);
      for (const [what, tweak, says] of cases) assert.throws(() => layDirect(threadFixtureLevel(LOW_TOY), flats(tweak)(s), s), says, `${what}, ${s}`);
    }
  });
});

test('a tide with a light on its own water is refused: its baked pictures would be made again every frame it moves', () => {
  const row: TideLaid = { id: 'sea', x0: 0, x1: 900, bed: 1200, from: 1000, moves: [], follows: { gap: 120, top: 900 }, water: 0, floatIds: [] };
  const say = (lights?: unknown) => tideFaults([row], [], [], [], false, [{ kind: 'gray', x0: 0, x1: 900, y: 900, bed: 1200, ...(lights ? { lights } : {}) } as never]).filter((q) => /has lights on its own water/.test(q)).length;
  assert.equal(say([{ x: 300, r: 120 }]), 1);
  assert.equal(say(), 0);
});

test('a floor 50 to 89 px thick is refused: it was drawn as a dark box down to the foot of the picture', () => {
  const thick = (thin: number) => flats((_t, L) => { L.beats[0].floors!.push({ x0: 1700, x1: 1900, y: 700, thin }); });
  onToy(() => {
    for (const thin of [49, 90]) assert.doesNotThrow(() => layDirect(threadFixtureLevel(LOW_TOY), thick(thin)('normal'), 'normal'), `${thin}`);
    for (const thin of [50, 89]) assert.throws(() => layDirect(threadFixtureLevel(LOW_TOY), thick(thin)('normal'), 'normal'), /drawn as a dark box down to the foot of the picture/, `${thin}`);
  });
});

test('the raft in its tank: up because he stands on it, the gate shut behind him; down once he is off; nobody walks in under it', () => {
  const lock = (tweak?: (t: TankRow) => void) => (_s: Setting): DirectLayout => {
    const t: TankRow = { id: 'lock', x0: 626, x1: 816, low: 1000, high: 460, door: -1 };
    tweak?.(t);
    return {
      width: 1800, height: 1400, spawn: { x: 100, floor: 1000 }, exit: { x: 1650, floor: 460 },
      beats: [{ name: 'the lock', x0: 0, x1: 1800, floors: [{ x0: 0, x1: 600, y: 1000 }, { x0: 600, x1: 842, y: 1100 }, { x0: 842, x1: 1800, y: 460 }], tanks: [t] }],
    };
  };
  onToy(() => {
    const r = new RealPlay(LOW_TOY, 1), q = piece<TankPiece>(r, 'tank').tanks[0], deck = (): number => q.y;
    r.safe = false;
    run(r, 90, {});
    assert.ok(q.y === 1000 && q.gate.broken, 'nobody on it: it lies there, its gate open');
    put(r, 560, 998);
    while (r.p.x < 721) r.frame({ right: true });
    let secs = 0, off = 0;
    while (deck() > 460 && secs < 9) { r.frame({}); secs += 1 / 30; if (q.y < 990) assert.ok(!q.gate.broken, 'shut while it is not at its foot'); off = Math.max(off, Math.abs(r.p.y - q.y)); }
    assert.ok(deck() === 460 && r.p.grounded && Math.abs(r.p.y - 460) < 2, `up, and he on it: ${q.y}, ${Math.round(r.p.y)}`);
    assert.ok(off < 0.5, `his feet on its deck in every frame, never dragged up after it: ${off.toFixed(1)} px off`);
    assert.ok(secs < 5.2, `in ${secs.toFixed(1)} s`);
    run(r, 40, {});
    assert.equal(q.y, 460, 'it waits while he stands there');
    run(r, 40, { right: true });
    assert.ok(r.p.grounded && r.p.x > 860 && Math.abs(r.p.y - 460) < 2, 'he walks off at the rim');
    run(r, 30, {});
    assert.ok(q.y > 480 && q.y < 1000, 'off it: it sinks');
    put(r, 540, 998);
    q.y = 700; q.v = 0;
    for (let i = 0; i < 20; i++) { r.frame({ right: true }); assert.ok(q.y > 999 || r.p.x < 610, `not in under it: x ${Math.round(r.p.x)}, the raft at ${Math.round(q.y)}`); }
    run(r, 150, {});
    assert.ok(q.y === 1000 && q.gate.broken, 'down again, and open');
  }, lock());
  onToy(() => {
    const cases: Array<[string, (t: TankRow) => void, RegExp]> = [
      ['narrow', (t) => { t.x1 = 760; }, /is 134 px wide inside: 150 to 280/],
      ['too high', (t) => { t.high = 60; }, /rises 940 px: 180 to 900/],
      ['no landing at its door', (t) => { t.door = 1; }, /has no landing at y 1000 at its door, on its right/],
      ['no floor at its rim', (t) => { t.high = 500; }, /has no floor level with its rim \(y 500\)/],
      ['a wheel that is not there', (t) => { t.wheel = 'none'; }, /waits on wheel 'none', which this level does not lay/],
      ['through the floor', (t) => { t.x0 = 560; }, /has something in it/],
    ];
    for (const s of ['normal', 'easy'] as const) {
      assert.doesNotThrow(() => layDirect(threadFixtureLevel(LOW_TOY), lock()(s), s));
      for (const [what, tweak, says] of cases) assert.throws(() => layDirect(threadFixtureLevel(LOW_TOY), lock(tweak)(s), s), says, `${what}, ${s}`);
    }
  });
});
