/** 9-5's ROADS OF PLATES (plateRoad.ts, direct/level95.ts; ENG-W5H): their rule, that every hop on them is within his reach, and the whole level played home on the real engine */
import './headlessDom.ts';
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { BOULDER, FLIP, OUT } from './flipStep.ts';
import { PLATE, PlateRoad, roadFaults, type RoadRow } from './plateRoad.ts';
import { LEVEL_95, level95Layout, tower95 } from './direct/level95.ts';
import type { Platform } from './types.ts';
import { RealPlay, withFixtureConfig } from './realPlay.ts';
import { DIRECT_LEVELS } from './direct/registry.ts';
import { threadFixtureLevel } from './threadFixtureStage.ts';
import type { FlipPiece } from './pieces/flipPiece.ts';
import { setDifficulty } from './difficulty.ts';
import { FAR_FROM } from './farView.ts';
import { hand95 } from '../../tools/engine/hand95.ts';
import { play95 } from '../../tools/engine/whole95.ts';

const DT = 1 / 30, Y = 500, SET = ['normal', 'easy'] as const;
/** a road of `n` plates, 250 px apart, between two rocks; and him, set where the test wants him */
const lay = (n: number, o: Partial<RoadRow> = {}, easy = false) => {
  const row: RoadRow = { lava: Y + 200, x0: 0, x1: 3000, plates: [...Array(n)].map((_, i) => ({ x: 500 + 250 * i, y: Y })), ...o };
  const tile = (id: number, x: number, width: number) => ({ id, x, y: Y, width, height: 20 }) as unknown as Platform;
  const tiles = row.plates.map((q, i) => tile(10 + i, q.x - FLIP.w / 2, FLIP.w)), floors = [tile(1, 0, 300), ...tiles], r = new PlateRoad(row, easy), p = { x: 100, y: Y, vy: 0, grounded: true }; let on = 1;
  return { r, p, tiles, stand: (i: number, dx = 0) => { on = i < 0 ? 1 : 10 + i; Object.assign(p, { x: (i < 0 ? 100 : row.plates[i].x) + dx, y: Y, vy: 0, grounded: true }); }, air: (x: number, y: number, vy = 0) => Object.assign(p, { x, y, vy, grounded: false }),
    run: (s: number, until = () => false) => { for (let t = 0; t < s; t += DT) { if (r.step(DT, p, on, tiles, floors)) return 'lost'; if (until()) return 'done'; } return 'time'; } };
};

test('a plate flips at every landing: black holds him, red sinks under him after its time, and comes back', () => {
  for (const easy of [false, true]) {
    const a = lay(2, {}, easy); a.stand(-1); a.run(0.2); assert.equal(a.r.steps[0].red, true);
    a.stand(0); a.run(5); assert.equal(a.r.steps[0].red, false); assert.ok(!a.tiles[0].broken, 'black holds him as long as he likes');
    // (a step's worth of air is no hop: it does not flip under his feet)
    a.air(500, Y - 1); a.run(DT); a.stand(0); a.run(0.1); assert.equal(a.r.steps[0].red, false);
    a.air(500, Y - 60); a.run(0.3); a.stand(0); a.run(0.1); assert.equal(a.r.steps[0].red, true);
    const hold = easy ? FLIP.hold.easy : FLIP.hold.normal; a.run(hold - 0.2); assert.ok(!a.tiles[0].broken); a.run(0.4); assert.ok(a.tiles[0].broken, 'red sinks');
    a.air(500, Y + 60); assert.equal(a.run(9, () => !a.tiles[0].broken), 'done');
  }
});

test('who falls is back on the plate that held him last, it is black and there, and the others stay as he left them', () => {
  const a = lay(3); a.stand(0); a.run(0.2); a.stand(1); a.run(0.2); a.air(1100, Y); a.run(0.2); a.stand(1); a.run(0.1); assert.equal(a.r.steps[1].red, true);
  a.air(1125, Y + 200 + PLATE.under + 1); assert.equal(a.run(1), 'lost'); assert.deepEqual([a.r.back(a.tiles).x, a.r.steps.map((s) => s.red)], [750, [false, false, true]]);
  // (from rock: back on the rock, in from its end)
  const b = lay(1); b.stand(-1, 195); b.run(0.1); b.air(400, Y + 300); assert.equal(b.run(1), 'lost'); assert.equal(b.r.back(b.tiles).x, 300 - PLATE.inside);
});

test('the lava has him wherever he goes in: beyond the road\'s ends, and where there is ground under it; he is never set back down there (READ-2 leapt off the far end, and walked along the bottom)', () => {
  for (const x of [-400, 1500, 9000]) { const a = lay(2); a.stand(1); a.run(0.2); a.air(x, Y + 200 + PLATE.under + 1); assert.equal(a.run(0.1), 'lost', `at x ${x}`); }
  const row: RoadRow = { lava: Y + 200, x0: 0, x1: 3000, plates: [{ x: 500, y: Y }] }, r = new PlateRoad(row, false), bed = { id: 7, x: -9000, y: Y + 330, width: 20000, height: 60 } as unknown as Platform, top = { id: 1, x: 0, y: Y, width: 300, height: 60 } as unknown as Platform;
  r.step(DT, { x: 100, y: Y, vy: 0, grounded: true }, 1, [undefined], [top, bed]); assert.equal(r.step(DT, { x: 2900, y: Y + 330, vy: 0, grounded: true }, 7, [undefined], [top, bed]), true); assert.equal(r.back([undefined]).y, Y);
});

test('the boulder: it comes only when he is on its road, hops to him every two beats, goes home when he is off it; its back throws him up and makes it cold, from whatever side he comes at it; it has him only as it lands on the plate he stands on', () => {
  for (const easy of [false, true]) {
    const chase = { by: [2, 1, 0], home: { x: 100, y: Y } }, B = easy ? BOULDER.beat.easy : BOULDER.beat.normal, a = lay(3, { chase }, easy), it = () => a.r.it!;
    a.stand(-1); a.run(6); assert.equal(it().phase, 'away');
    a.stand(0); assert.equal(a.run(3, () => it().phase === 'sits'), 'done'); assert.equal(it().at, 2);
    let t = 0; assert.equal(a.run(4, () => { t += DT; return it().at === 1; }), 'done'); assert.ok(Math.abs(t - BOULDER.every * B) < 0.1, `a hop in ${t} s`);
    a.stand(-1); assert.equal(a.run(6, () => it().at === 2), 'done', 'he is off its road: home it goes');
    a.stand(0); assert.equal(a.run(9, () => it().at === 1), 'done'); assert.equal(a.run(9), 'lost', 'he stood there'); assert.deepEqual(a.r.back(a.tiles), chase.home); assert.equal(it().phase, 'away');
    // (on its back)
    const b = lay(3, { chase }, easy); b.stand(0); b.run(9, () => b.r.it!.at === 1 && b.r.it!.phase === 'sits'); b.air(750, Y - 50, 300); assert.equal(b.run(DT * 2, () => b.r.thrown), 'done'); assert.equal(b.r.it!.phase, 'cold');
    b.air(750, Y - 200); b.run(BOULDER.cold * B - 0.3); assert.equal(b.r.it!.phase, 'cold'); b.run(0.6); assert.notEqual(b.r.it!.phase, 'cold');
    // (HELP: it has had him three times: it comes down and sleeps for good)
    const d = lay(3, { chase }, easy); for (let i = 0; i < PLATE.tires; i++) { d.stand(0); assert.equal(d.run(12), 'lost'); d.r.back(d.tiles); }
    d.stand(0); assert.equal(d.run(12), 'time'); assert.deepEqual([d.r.it!.phase, d.r.it!.at, d.r.steps[2].red], ['cold', 2, false]); d.stand(2); assert.equal(d.run(2), 'time', 'it lets him by');
    // (from the side, low, and on the last few px of its own plate, where one play in 300 stood for good: that is its back too)
    for (const edge of [true, false]) { const c = lay(3, { chase }, easy); c.stand(0); c.run(9, () => c.r.it!.at === 1 && c.r.it!.phase === 'sits'); if (edge) c.stand(1, FLIP.w / 2 + 6); else c.air(750 - BOULDER.r - 15, Y - 8, 250); assert.equal(c.run(1, () => c.r.thrown), 'done'); assert.equal(c.r.it!.phase, 'cold'); }
    // (it is in the picture nine tenths of a second and more before it can have him: from its coming, and from every landing)
    assert.ok(BOULDER.drop + BOULDER.every * B >= 0.9 && BOULDER.every * B >= 0.9);
    // (HELP: each time it has had him it is slower)
    const e = lay(3, { chase }, easy); e.r.had = 2; assert.ok(e.r.beatS >= B * 1.4);
  }
});

test('every road is sound, and every hop on it, out and home, is one he can make: no gap over 250 px, no rise over a double jump, and one jump from a run is enough for any that is not marked by its height', () => {
  for (const s of SET) {
    const T = tower95(s), roads = T.rows.map((r) => r.road).filter((r) => r !== undefined); assert.equal(T.rows.length, 9); assert.equal(roads.length, 5);
    for (const r of roads) assert.deepEqual(roadFaults(r, T.floors.map((f) => ({ x0: f.x0, x1: f.x1, y: f.y }))), []);
    T.paths.forEach((path, k) => path.slice(1).forEach((b, i) => { const a = path[i], gap = Math.max(0, b.x0 - a.x1, a.x0 - b.x1), up = a.y - b.y; assert.ok(gap <= 252 && up <= 125 && gap + Math.max(0, up) <= 270, `${s} road ${k}, hop ${i}: ${gap} px over, ${up} up`); }));
    // (no short cut: from no stand of the way out does he get up onto the way back, but by the turn's ledges. A double jump is 185 and a little: ENG-W9FIRE's thumb got up 202)
    for (const path of T.paths) { const top = path.reduce((b, q, i) => (i && q.x0 < path[i - 1].x0 && b < 0 ? i : b), -1); if (top < 0) continue; const turn = path.findIndex((q) => q.x1 - q.x0 > 200 && path.indexOf(q) > 0); for (const a of path.slice(0, turn)) for (const b of path.slice(top + 1)) if (Math.max(0, b.x0 - a.x1, a.x0 - b.x1) < 260) assert.ok(a.y - b.y >= 210, `${s}: from ${a.x0}, ${a.y} up onto ${b.x0}, ${b.y}: ${a.y - b.y}`); }
    // (each of the three roads that turn ends at a rock he cannot get onto, from the road or from the turn's ledges: a double jump is 185)
    const ends = T.floors.filter((q) => q.x1 - q.x0 === 300 && T.floors.some((b) => Math.abs(b.x1 - q.x0) < 1 && b.y > q.y + 200)); assert.equal(ends.length, 3);
    for (const q of ends) assert.ok(T.floors.filter((b) => b.x1 <= q.x0 + 1 && b.x1 > q.x0 - 260 && b.y > q.y).every((b) => b.y - q.y > 195), `${s}: up onto the rock at ${q.x0}`);
    // (the lead, 12-26: on Normal a heart at each road's head, where his flag stands; on Easy the walls give theirs)
    assert.deepEqual(T.hearts.length, s === 'normal' ? 4 : 0); for (const h of T.hearts) assert.ok(T.flags.some((f) => f.floor === h.floor && Math.abs(f.x - h.x) < 120));
  }
});

test('the whole level is played home on both settings, by a sure hand and by a child\'s: in two minutes or more, and under six', { timeout: 240_000 }, () => {
  for (const s of SET) for (const who of ['sure', 'child'] as const) for (const seed of [11, 7930, 15849]) { const p = play95(s, who, seed); assert.ok(p.home && p.s >= 120 && p.s < 360, `${s}, ${who}, ${seed}: ${p.home ? 'home' : 'not home'} in ${p.s.toFixed(0)} s, lost ${p.where.join(' ')}`); assert.equal(p.parts.length, 14); }
});

test('the lava of the real level has him at once, on every road and at every place, and sets him back on something over it: a heart on Normal, none on Easy; every petal lies over a floor or a plate, and none in a rock', () => {
  DIRECT_LEVELS[LEVEL_95] = { id: LEVEL_95, layouts: [{ normal: level95Layout('normal'), easy: level95Layout('easy') }] };
  for (const s of SET) { setDifficulty(s); withFixtureConfig(threadFixtureLevel(LEVEL_95), () => {
    const r = new RealPlay(LEVEL_95, 1), e = r.e as unknown as { pieces: Array<{ kind: string }>; currentStage: { platforms: Platform[]; collectibles: Array<{ type: string; x: number; y: number }> } }, f = e.pieces.find((q) => q.kind === 'flip') as unknown as FlipPiece, p = r.p, st = e.currentStage, wide = Math.max(...st.platforms.map((q) => q.x + q.width)); let drops = 0;
    const run = (secs: number, until: () => boolean) => { for (let t = 0; t < secs; t += DT) { r.frame({}); if (until()) return true; } return false; };
    for (const q of st.collectibles.filter((c) => c.type === 'flower')) {
      // (or over a step of a wall that stands where it is laid)
      assert.ok(tower95(s).rows.some((w) => w.road && w.steps.some((b, i) => !w.far?.includes(i) && Math.abs(b.x - q.x) < 30 && b.y > q.y && b.y < q.y + 130)) || st.platforms.some((b) => q.x > b.x - 30 && q.x < b.x + b.width + 30 && b.y > q.y && b.y < q.y + 130), `${s}: a petal over nothing at ${q.x}, ${q.y}`);
      assert.ok(!st.platforms.some((b) => b.height > 60 && q.x > b.x - 14 && q.x < b.x + b.width + 14 && q.y > b.y + 4 && q.y < b.y + b.height), `${s}: a petal in the rock at ${q.x}, ${q.y}`);
    }
    run(1, () => false);
    for (let g = 0; g < 9; g++) {
      if (!f.on) {
        const k = f.walk ? f.k + 1 : f.k, road = f.roads[k]!, lava = road.row.lava, end = road.row.lift ?? { x: f.rows[k].foot.x, floor: f.rows[k].foot.y };
        if (road.row.plates.length) for (let x = 10; x < wide - 10; x += 45) {
          // (he has stood on the road; then he goes in here)
          const q = road.row.plates[0]; road.steps[0].red = false; Object.assign(p, { x: q.x, y: q.y - 1, vx: 0, vy: 0 }); assert.ok(run(1, () => road.on === 0), `${s}, road ${g}`);
          const fell = road.fell; Object.assign(p, { x, y: lava - 6, vx: 0, vy: 300, grounded: false });
          assert.ok(run(0.4, () => road.fell > fell), `${s}, wall ${k + 1}'s road, x ${x}: the lava does not have him`);
          assert.ok(run(2, () => p.grounded && p.y < lava), `${s}, wall ${k + 1}'s road, x ${x}: not back over it, he is at ${p.x}, ${p.y}`); drops++;
        }
        Object.assign(p, { x: end.x + (road.row.lift ? 100 : 0), y: end.floor - 1, vx: 0, vy: 0 }); run(0.5, () => false); Object.assign(p, { x: end.x, y: end.floor - 1, vx: 0, vy: 0 });
      }
      assert.ok(run(6, () => f.on && f.wall.still && !(f as unknown as { lift: unknown }).lift), `${s}, wall ${g + 1}`); if (f.k === 8) break;
      const was = f.k; f.wall.steps.forEach((q) => { q.red = false; }); (f.wall as unknown as { beat: number }).beat = 0; assert.ok(run(8, () => (f.k > was || f.walk) && !(f as unknown as { lift: unknown }).lift), `${s}: up from wall ${was + 1}`);
    }
    assert.ok(f.k === 8 && drops > 4 * 140, `${s}: ${drops} drops, wall ${f.k + 1}`);
  }); }
});

test('no dead ends: from every stand of every road, its plates of any color, the late hand is on the next stand within 15 s, and at the last wall too; nothing he has done can leave him where no way goes on', () => {
  DIRECT_LEVELS[LEVEL_95] = { id: LEVEL_95, layouts: [{ normal: level95Layout('normal'), easy: level95Layout('easy') }] }; let seed = 7, starts = 0; const rnd = () => ((seed = (seed * 16807) % 2147483647) / 2147483647);
  for (const s of SET) { setDifficulty(s); withFixtureConfig(threadFixtureLevel(LEVEL_95), () => {
    const T = tower95(s), r = new RealPlay(LEVEL_95, 1), f = (r.e as unknown as { pieces: Array<{ kind: string }> }).pieces.find((q) => q.kind === 'flip') as unknown as FlipPiece, p = r.p, on = () => f.on && f.wall.still && !(f as unknown as { lift: unknown }).lift;
    const run = (secs: number, until: () => boolean) => { for (let t = 0; t < secs; t += DT) { r.frame({}); if (until()) return true; } return false; };
    run(1, () => false);
    for (let g = 0; g < 9; g++) {
      if (!f.on) {
        const k = f.walk ? f.k + 1 : f.k, road = f.roads[k]!, path = T.paths[f.roads.slice(0, k).filter((q) => q).length], end = road.row.lift ?? { x: f.rows[k].foot.x, floor: f.rows[k].foot.y };
        for (let i = 0; i < path.length - 1; i++) for (let n = 0; n < 2; n++) {
          road.steps.forEach((q) => { q.red = rnd() < 0.5; q.gone = NaN; q.heat = 0; }); road.last = null; Object.assign(p, { x: (path[i].x0 + path[i].x1) / 2 + (rnd() - 0.5) * 60, y: path[i].y - 1, vx: 0, vy: 0 });
          const hand = hand95(r.e as unknown as Parameters<typeof hand95>[0], f, T, 'late', rnd); let t = 0, there = false;
          for (; t < 15 && !there; t += DT) { r.frame(hand.next(t).pad ?? {}); there = p.grounded && path.slice(i + 1).some((q) => p.x > q.x0 - 22 && p.x < q.x1 + 22 && Math.abs(p.y - q.y) < 4) && !(p.x > path[i].x0 - 22 && p.x < path[i].x1 + 22 && Math.abs(p.y - path[i].y) < 4) || f.on || !!(f as unknown as { lift: unknown }).lift; }
          assert.ok(there, `${s}, wall ${k + 1}'s road, stand ${i}: after 15 s he is at ${p.x.toFixed(0)}, ${p.y.toFixed(0)}`); starts++;
        }
        Object.assign(p, { x: end.x + (road.row.lift ? 100 : 0), y: end.floor - 1, vx: 0, vy: 0 }); run(0.5, () => false); Object.assign(p, { x: end.x, y: end.floor - 1, vx: 0, vy: 0 });
      }
      assert.ok(run(6, on), `${s}, wall ${g + 1}`); if (f.k === 8) break;
      const was = f.k; f.wall.steps.forEach((q) => { q.red = false; }); (f.wall as unknown as { beat: number }).beat = 0; assert.ok(run(8, () => (f.k > was || f.walk) && !(f as unknown as { lift: unknown }).lift));
    }
  }); }
  assert.ok(starts > 140, `${starts} starts`);
});

test('THE NET: not there on the way out; it comes up as he first stands on the way back; who misses a hop there lands on it, loses nothing, and is on the next plate within a few seconds; after two misses the boulder lets him stand first, never for ever, after three it sleeps', () => {
  for (const s of SET) { const R = tower95(s).rows.find((q) => q.road?.net)!.road!, N = R.net!; assert.equal(N.plates.length, N.on.length - 1); assert.deepEqual(roadFaults(R, tower95(s).floors), []);
    // (one hop under the lower of its two plates, clear of both, and his head clear of what lies under it)
    N.plates.forEach((k, i) => { const q = R.plates[k], a = R.plates[N.on[i]], b = R.plates[N.on[i + 1]]; assert.ok(q.y - Math.max(a.y, b.y) <= 84 && q.y - Math.max(a.y, b.y) > 60 && Math.min(...[a, b].map((z) => Math.abs(z.x - q.x) - FLIP.w)) >= 4 && Math.abs(a.x - b.x) - FLIP.w >= 100 /* (room for him between the two) */, `${s}, stone ${i}`); }); }
  // (on the real engine: a late hand that stands on each stone is up on the way again within 8 s, having lost nothing)
  DIRECT_LEVELS[LEVEL_95] = { id: LEVEL_95, layouts: [{ normal: level95Layout('normal'), easy: level95Layout('easy') }] };
  for (const s of SET) { setDifficulty(s); withFixtureConfig(threadFixtureLevel(LEVEL_95), () => {
    const T = tower95(s), to = T.rows.findIndex((q) => q.road?.net), R = T.rows[to].road!, r = new RealPlay(LEVEL_95, 1), f = (r.e as unknown as { pieces: Array<{ kind: string }> }).pieces.find((q) => q.kind === 'flip') as unknown as FlipPiece, host = (r.e as unknown as { pieceHost: Parameters<FlipPiece['restored']>[0] }).pieceHost, road = f.roads[to]!; let seed = 3; const rnd = () => ((seed = (seed * 16807) % 2147483647) / 2147483647);
    f.restored(host, [to]); const put = (k: number) => { Object.assign(road.steps[k], { gone: NaN, red: true, heat: 0 }); r.frame({}); Object.assign(r.p, { x: R.plates[k].x, y: R.plates[k].y - 1, vx: 0, vy: 0 }); for (let i = 0; i < 5; i++) r.frame({}); }; put(R.net!.on[4]); for (let i = 0; i < 30; i++) r.frame({});
    R.net!.plates.forEach((k, i) => { for (let n = 0; n < 4; n++) { put(k); assert.equal(road.on, k, `${s}, stone ${i}: he stands on it`); const fell = road.fell, hand = hand95(r.e as unknown as Parameters<typeof hand95>[0], f, T, 'late', rnd), up = R.plates[R.net!.on[i + 1]]; let t = 0, there = false; for (; t < 8 && !there; t += DT) { r.frame(hand.next(t).pad ?? {}); there = r.p.grounded && r.p.y <= up.y + 24 && r.p.x < up.x + 60; } assert.ok(there && road.fell === fell, `${s}, stone ${i}: after ${t.toFixed(1)} s at ${r.p.x.toFixed(0)}, ${r.p.y.toFixed(0)}`); } });
  }); }
  const row: Partial<RoadRow> = { net: { plates: [5, 6, 7, 8], on: [0, 1, 2, 3, 4] }, chase: { by: [0, 1, 2], home: { x: 100, y: Y } } }, A = lay(9, row), hid = (i: number) => A.tiles[i].broken === true;
  A.stand(-1); A.run(0.2); assert.ok([5, 6, 7, 8].every(hid) && ![0, 1, 2, 3, 4].some(hid), 'down'); assert.equal(A.r.risen(5), 0); assert.equal(A.r.risen(0), 1);
  A.stand(0); A.run(0.2); assert.ok(![5, 6, 7, 8].some(hid), 'up'); A.run(1); assert.equal(A.r.risen(8), 1);
  A.stand(1); A.run(0.1); A.air(600, Y); A.run(0.2); A.stand(5); assert.equal(A.run(0.2), 'time'); assert.equal(A.r.missed, 1); assert.equal(A.r.steps[5].red, false, 'black under him: it holds'); assert.equal(A.r.fell, 0);
  A.stand(6); A.run(0.2); assert.equal(A.r.missed, 1, 'from stone to stone is no new miss'); A.stand(1); A.run(0.1); A.stand(5); A.run(0.1); assert.equal(A.r.missed, 2); assert.ok(A.r.beatS > BOULDER.beat.normal);
  // (it sits beside him and wants to leap: not while he hops on the spot, but not for ever; and at once when he has stood)
  const waits = (hops: boolean) => { const B = lay(9, row); B.stand(2); B.run(0.2); B.r.missed = 2; const it = B.r.it!; Object.assign(it, { phase: 'sits', at: 1, t: 0 }); (B.r as unknown as { place: number }).place = 1; let t = 0; for (; t < 20 && it.phase === 'sits'; t += DT) { if (hops && Math.floor(t / 0.5) % 2) B.air(B.p.x, Y - 60); else B.stand(2); B.run(DT); } return t; };
  assert.ok(waits(true) > waits(false) + 2 && waits(true) < waits(false) + PLATE.waits + 1, `${waits(true)} ${waits(false)}`);
  const C = lay(9, row); C.stand(2); C.run(0.2); C.r.missed = 3; Object.assign(C.r.it!, { phase: 'sits', at: 1, t: 0 }); C.run(20); assert.deepEqual([C.r.it!.phase, C.r.it!.at, C.r.steps[1].red], ['cold', 1, false], 'it sleeps where it is, on black');
  A.r.again(A.tiles); A.stand(-1); A.run(0.2); assert.ok([5, 6, 7, 8].every(hid), 'a life lost: down again');
});

test("PETALS (Matt's rule; the lead, 12-29): never more than six on one screen, upright or sideways, wherever he stands; and none behind a plate, a stone of the net or a ledge", () => {
  for (const s of SET) { const T = tower95(s), P = T.petals.map((q) => ({ x: q.x, y: q.floor - 34 })), plates = [...T.rows.flatMap((r) => r.road?.plates ?? []), ...T.floors.filter((q) => q.thin === 24).map((q) => ({ x: (q.x0 + q.x1) / 2, y: q.y, w: q.x1 - q.x0 }))] as Array<{ x: number; y: number; w?: number }>; assert.ok(P.length >= 25, `${P.length}`);
    for (const [w, h] of [[1260, 582], [585, 1260]]) for (const q of T.paths.flat()) { const x = (q.x0 + q.x1) / 2, n = P.filter((p) => Math.abs(p.x - x) < w / 2 && p.y > q.y - h * 0.6 && p.y < q.y + h * 0.4).length; assert.ok(n <= 6, `${s}, ${w} wide, at ${x}, ${q.y}: ${n}`); }
    for (const p of P) for (const q of plates) assert.ok(Math.abs(p.x - q.x) > (q.w ?? FLIP.w) / 2 + 12 || p.y < q.y - 14 || p.y > q.y + 40 + 12, `${s}: the petal at ${p.x}, ${p.y} lies behind the plate at ${q.x}, ${q.y}`); }
});

test('A LOST LIFE, and all of them: he is at the wall he was at, never at the first step; and a run the phone cut off goes on at the last flag, those walls done, and is played home from there', { timeout: 240_000 }, () => {
  DIRECT_LEVELS[LEVEL_95] = { id: LEVEL_95, layouts: [{ normal: level95Layout('normal'), easy: level95Layout('easy') }] };
  setDifficulty('normal'); withFixtureConfig(threadFixtureLevel(LEVEL_95), () => {
    const T = tower95('normal'), of = (r: RealPlay) => (r.e as unknown as { pieces: Array<{ kind: string }> }).pieces.find((q) => q.kind === 'flip') as unknown as FlipPiece;
    const home = (r: RealPlay, secs: number) => { const f = of(r); let seed = 5; const rnd = () => ((seed = (seed * 16807) % 2147483647) / 2147483647), hand = hand95(r.e as unknown as Parameters<typeof hand95>[0], f, T, 'sure', rnd); for (let t = 0; t < secs && !f.ends(); t += DT) { const m = hand.next(t); if (f.on) { r.frame({}); if (f.on && m.flick) f.wall.flick(...m.flick); } else r.frame(m.pad ?? {}); } return f.ends(); };
    // (each road that begins with a flag)
    for (const to of T.rows.map((q, i) => (q.road?.from ? i : -1)).filter((i) => i > 0)) {
      const r = new RealPlay(LEVEL_95, 1), f = of(r), e = r.e as unknown as { pieceHost: Parameters<FlipPiece['restored']>[0] }, a = T.rows[to].road!.from!; Object.assign(r.p, { x: a.x + 95, y: a.floor - 1, vx: 0, vy: 0 });
      f.restored(e.pieceHost, [to]); for (let i = 0; i < 10; i++) r.frame({});
      assert.deepEqual([f.k, f.walk, f.on, f.walls.length, f.walls.every((w) => w.whole && !w.reds)], [to - 1, true, false, to, true], `wall ${to + 1}`); assert.deepEqual(f.forFlag(), [to, 0]); assert.ok(r.p.grounded);
      assert.ok(home(r, 420), `from the flag before wall ${to + 1}: not home, at wall ${f.k + 1}`);
    }
    // (THE FLAG AT THE LONG ROAD'S TURN: the way out as he left it, all of it there; the lizard is at home, not back at its start where he would wait for it for ever; and he gets home from there, though he comes down on the way out)
    { const to = T.rows.findIndex((q) => q.road?.chase), R = T.rows[to].road!, C = R.chase!.home, turn = T.flags.find((q) => Math.abs(q.x - C.x) < 260 && q.floor > C.y)!; assert.ok(turn, 'a flag at the turn');
      for (const cut of [false, true]) {
        const r = new RealPlay(LEVEL_95, 1), f = of(r), e = r.e as unknown as { pieceHost: Parameters<FlipPiece['restored']>[0]; checkpoint: { x: number }; respawnAtCheckpoint(a: string, b: boolean, c: boolean, d: string): void }, go = (x: number, y: number) => { Object.assign(r.p, { x, y: y - 1, vx: 0, vy: 0 }); for (let i = 0; i < 10; i++) r.frame({}); };
        if (cut) { go(turn.x, turn.floor); f.restored(e.pieceHost, [to, 1]); r.frame({}); }
        else {
          go(R.from!.x, R.from!.floor); f.restored(e.pieceHost, [to]); for (const k of R.lizard!.takes) f.roads[to]!.steps[k].red = true; go(turn.x, turn.floor); assert.ok(Math.abs(e.checkpoint.x - turn.x) < 2); assert.deepEqual(f.forFlag(), [to, 1]); go(R.plates[R.net!.on[1]].x, R.plates[R.net!.on[1]].y);
          e.respawnAtCheckpoint('hurt', true, true, 'loss'); for (let i = 0; i < 30; i++) r.frame({}); assert.ok(Math.abs(r.p.x - turn.x) < 60 && Math.abs(r.p.y - turn.floor) < 2, 'he is at the turn');
        }
        const road = f.roads[to]!; assert.deepEqual([road.lizard!.x, road.lizard!.y, road.it!.phase, road.hidden(R.net!.plates[0])], [R.lizard!.home.x, R.lizard!.home.y, 'away', true]); assert.ok(road.steps.every((s) => s.there)); if (!cut) assert.ok(R.lizard!.takes.every((k) => road.steps[k].red), 'the plates it took stay as they were');
        const low = R.plates[R.lizard!.takes[6]]; go(low.x, low.y); assert.ok(home(r, 420), `${cut ? 'cut off' : 'a life lost'}: not home, at ${r.p.x.toFixed(0)}, ${r.p.y.toFixed(0)}`);
      } }
    // (the flag, then three hearts at the eighth wall: he is at the eighth wall)
    const r = new RealPlay(LEVEL_95, 1), f = of(r), e = r.e as unknown as { pieceHost: Parameters<FlipPiece['restored']>[0]; checkpoint: { x: number; y: number }; lives: number; respawnAtCheckpoint(a: string, b: boolean, c: boolean, d: string): void }, to = 7, a = T.rows[to].road!.from!;
    Object.assign(r.p, { x: a.x + 95, y: a.floor - 1, vx: 0, vy: 0 }); f.restored(e.pieceHost, [to]); for (let i = 0; i < 10; i++) r.frame({}); assert.ok(Math.abs(e.checkpoint.x - (a.x + 95)) < 2 && Math.abs(e.checkpoint.y - a.floor) < 90, 'the last flag is that before the eighth wall');
    const l = T.rows[to].road!.lift!; Object.assign(r.p, { x: l.x, y: l.floor - 1 }); for (let i = 0; i < 90; i++) r.frame({}); assert.ok(f.on && f.k === to && !(f as unknown as { lift: unknown }).lift);
    f.wall.flick(0.66, -0.75); for (let i = 0; i < 12; i++) r.frame({}); const at = f.wall.at; assert.notEqual(at, f.wall.row.start);
    e.respawnAtCheckpoint('hurt', true, true, 'loss'); for (let i = 0; i < 30; i++) r.frame({});
    assert.deepEqual([f.k, f.on, f.wall.at], [to, true, f.wall.row.start]); assert.ok(Math.abs(r.p.y - f.wall.y) < 2 && Math.abs(r.p.x - f.wall.x) < 2, 'and he stands there');
  });
});

test('THE LOOK BACK at the end: from his last hop to the last picture he and the lump beside him are whole in it, every step, upright and sideways, and never behind the progress card; and its foot is the whole way he came', () => {
  DIRECT_LEVELS[LEVEL_95] = { id: LEVEL_95, layouts: [{ normal: level95Layout('normal'), easy: level95Layout('easy') }] };
  for (const [w, h] of [[390, 844], [844, 390]]) withFixtureConfig(threadFixtureLevel(LEVEL_95), () => {
    const r = new RealPlay(LEVEL_95, 1), e = r.e as unknown as { pieces: Array<{ kind: string }>; pieceHost: Parameters<FlipPiece['restored']>[0]; canvas: { getBoundingClientRect: () => object }; resizeCanvas(): void; camera: { x: number; y: number; viewportWidth: number; viewportHeight: number } }, f = e.pieces.find((q) => q.kind === 'flip') as unknown as FlipPiece, T = tower95('normal'); e.canvas.getBoundingClientRect = () => ({ width: w, height: h, left: 0, top: 0 }); e.resizeCanvas();
    f.restored(e.pieceHost, [8]); const l = T.rows[8].road!.lift!; Object.assign(r.p, { x: l.x + 120, y: l.floor - 1, vx: 0, vy: 0 }); for (let i = 0; i < 20; i++) r.frame({}); Object.assign(r.p, { x: l.x, y: l.floor - 1 }); for (let i = 0; i < 150; i++) r.frame({}); assert.ok(f.on && f.k === 8);
    const q = f.wall, o = q.row.out!; Object.assign(q, { at: OUT, x: o.x, y: o.y }); Object.assign(q.it!, { phase: 'cold', at: 1, t: 0, x: q.row.steps[1].x, y: q.row.steps[1].y }); for (const s of q.steps) s.red = false;
    let n = 0, least = Infinity; for (; n < 900 && !f.ends(); n++) { r.frame({}); const c = e.camera; if (f.over < 1.9) continue; const z = w / c.viewportWidth, sx = (o.x - c.x) * z;
      least = Math.min(least, (c.y + c.viewportHeight - o.y - 40) * z, sx - 50 * z, w - sx - 76 * z, (o.y - 70 - c.y) * z - (w < h ? 116 : sx + 76 * z > 335 && sx - 50 * z < 510 ? 66 : 0)); }
    assert.ok(f.ends() && n > 200, `${n}`); assert.ok(least >= 0, `${w} wide: ${least.toFixed(0)} px out of the picture or behind the card`); assert.ok(e.camera.y + e.camera.viewportHeight > T.rows[0].foot.y, 'down to the first step');
  });
});

test('on a wall he is pressed as he lands and stands at his full height after; on its ground too (he stood a tenth shorter there for good, ART-W6)', () => {
  DIRECT_LEVELS[LEVEL_95] = { id: LEVEL_95, layouts: [{ normal: level95Layout('normal'), easy: level95Layout('easy') }] };
  withFixtureConfig(threadFixtureLevel(LEVEL_95), () => {
    const r = new RealPlay(LEVEL_95, 1), f = (r.e as unknown as { pieces: Array<{ kind: string }> }).pieces.find((q) => q.kind === 'flip') as unknown as FlipPiece, p = r.p as unknown as { x: number; y: number; squashX: number; squashY: number }, foot = f.rows[0].foot;
    for (let i = 0; i < 20; i++) r.frame({}); Object.assign(p, { x: foot.x, y: foot.y - 1 }); for (let i = 0; i < 40; i++) r.frame({});
    assert.ok(f.on); assert.ok(Math.abs(p.squashX - 1) < 0.01 && Math.abs(p.squashY - 1) < 0.01, `${p.squashX}`);
    f.wall.flick(0.66, -0.75); let most = 0, least = 9; for (let i = 0; i < 40; i++) { r.frame({}); most = Math.max(most, p.squashX); least = Math.min(least, p.squashX); } assert.ok(most > 1.05 && least < 0.97, `as he lands: ${most}`); assert.ok(Math.abs(p.squashX - 1) < 0.01);
  });
});

test('the view from far off is the last picture\'s alone: only the end of 9-5 asks for it, and the engine never goes there unasked', () => {
  const dir = new URL('./pieces/', import.meta.url), far = fs.readdirSync(dir).filter((f) => f.endsWith('.ts') && !f.endsWith('.test.ts') && /\bfar(:|( =)) true\b/.test(fs.readFileSync(new URL(f, dir), 'utf8')) && /host\.frame/.test(fs.readFileSync(new URL(f, dir), 'utf8')));
  assert.deepEqual(far, ['flipPiece.ts']); assert.ok(FAR_FROM > 3);
  assert.match(fs.readFileSync(new URL('./engine.ts', import.meta.url), 'utf8'), /farView\.on = was > FAR_FROM && !!this\.camFrame\?\.far;/);
});
