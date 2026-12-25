/**
 * OPEN WATER (openWater.ts, swim.ts SwimFeel, pieces/openWaterPiece.ts; ENG-SWIM), on the real engine and its three toys:
 *   the feel        quick, a long glide, leaps that grow, his speed kept through the splash, the same on both settings
 *   the way out     pushing at a bank always takes him up it, even with the thumb slipped down; under a root with no thumb he comes out
 *   gray and mud    gray costs a heart and the way back to his last root (Easy: only that), clear nothing; a late jump is still one; the mud comes slower than he swims, costs only in full gray, and is clear again after
 *   the fish        they follow him and leap where he leapt
 *   the leaf        never opens over a leap by itself, folded when he is wet
 *   the rows        waterFaults throws on each bad placement; the level check passes each toy, and fails one with its way out taken
 *   the bots        pass by swimming, and cannot with the skill off
 *   the live game   none of the toys opens in it; a pool with no `feel` swims exactly as before
 */
import './headlessDom.ts';
import test from 'node:test';
import assert from 'node:assert/strict';
import { RealPlay, withFixtureConfig, type Pad } from './realPlay.ts';
import { DIRECT_LEVELS } from './direct/registry.ts';
import { layDirect, type DirectLayout } from './direct/lay.ts';
import { threadFixtureConfig, threadFixtureFor, threadFixtureLevel } from './threadFixtureStage.ts';
import { MUD_TOY, SWIM_ROW, SWIM_TOY, SWIM_TOYS, twoRow, TWO_WATERS_TOY } from './direct/swimHarness.ts';
import { aboveGray, GRAY_ANKLE, GRAY_HOLD, GRAY_UNDER, graySwum, MUD, mudStart, mudStep, OPEN_FEEL, poolOf, swimView, type OpenWaterRow } from './openWater.ts';
import { SWIM, swimStep, type CalmPool, type SwimState } from './swim.ts';
import { validateStage } from './levelCheck.ts';
import { drawClearBody, drawClearSteps, openUnder, paintWater, shore, topRuns, WATER_FRAMES, type WaterFrame } from './openWaterArt.ts';
import { setDifficulty } from './difficulty.ts';
import { FORGIVE, PHYS } from './physics.ts';
import { LedgeMemory } from './fallPrice.ts';
import { bedsOf, standsOf, type OpenWaterPiece } from './pieces/openWaterPiece.ts';
import type { Platform } from './types.ts';
import { castRun } from '../../tools/inspect/castBots.ts';
import { SWIM_SKILL } from '../../tools/inspect/swimSkill.ts';

type Setting = 'normal' | 'easy';
const lay = (id: string) => SWIM_TOYS.find(([t]) => t === id)![1];
function onToy<T>(id: string, fn: () => T, layout: (s: Setting) => DirectLayout = lay(id)): T {
  DIRECT_LEVELS[id] = { id, layouts: [{ normal: layout('normal'), easy: layout('easy') }] };
  try { return withFixtureConfig(threadFixtureLevel(id), fn); } finally { delete DIRECT_LEVELS[id]; }
}
const water = (r: RealPlay): OpenWaterPiece => (r.e as unknown as { openW: OpenWaterPiece }).openW;
/** him in the first clear water at x, afloat and still */
function afloat(id: string, x: number, under = 40): RealPlay {
  const r = new RealPlay(id, 1), row = water(r).rows.find((q) => x > q.x0 && x < q.x1)!;
  r.p.x = x; r.p.y = row.y + under; r.p.vx = r.p.vy = 0; r.p.grounded = false;
  for (let i = 0; i < 60; i++) r.frame({});
  assert.ok(r.p.swim?.open, `he swims at x ${x}`);
  return r;
}
const run = (r: RealPlay, n: number, pad: Pad, each?: () => void) => { for (let i = 0; i < n; i++) { r.frame(pad); each?.(); } };
const TOP = 784, OPEN_X = SWIM_ROW.deep[0] + 220;

test('the feel: a run\'s speed in under a second, a glide of two Pokeys, his speed kept through a leap, the same on both settings', () => {
  for (const setting of ['normal', 'easy'] as const) {
    setDifficulty(setting);
    onToy(SWIM_TOY, () => {
      let r = afloat(SWIM_TOY, OPEN_X), n = 0;
      while (r.p.vx < PHYS.maxRun && n < 60) { r.frame({ right: true }); n++; }
      assert.ok(n / 30 < 1, `${setting}: ${n / 30} s to a run's speed`);
      let sum = 0;
      run(r, 44, { right: true }, () => (sum += r.p.vx));
      assert.ok(Math.abs(sum / 44 / PHYS.maxRun - 1) < 0.12, `${setting}: he averages ${sum / 44}`);
      r = afloat(SWIM_TOY, OPEN_X);
      run(r, 30, { right: true });
      const x0 = r.p.x;
      run(r, 75, {});
      assert.ok(r.p.x - x0 >= 2 * 89, `${setting}: glides ${r.p.x - x0} px`);
      assert.ok(r.p.swim!.open!.back > 0.9, 'then he lies on his back');
      // (out of the water and in again, a thumb held on)
      r = afloat(SWIM_TOY, OPEN_X);
      run(r, 30, { right: true });
      r.frame({ right: true, press: true, jump: true });
      const v = r.p.vx;
      n = 0;
      while (!r.p.swim && n++ < 60) r.frame({ right: true });
      assert.ok(r.p.swim && r.p.vx > v * 0.85, `${setting}: leaves at ${v}, swims on at ${r.p.vx}`);
    });
  }
});

test('leaping again and again on the spot: each a little higher, up to three', () => {
  setDifficulty('normal');
  onToy(SWIM_TOY, () => {
    const r = afloat(SWIM_TOY, OPEN_X), up: number[] = [];
    for (let k = 0; k < 4; k++) {
      r.frame({ press: true, jump: true });
      for (let i = 0; i < 40 && r.p.leapt === undefined; i++) r.frame({});
      let best = Infinity;
      for (let i = 0; i < 90 && !r.p.swim; i++) { r.frame({}); best = Math.min(best, r.p.y); }
      up.push(TOP - best);
      run(r, 8, {});
    }
    assert.ok(up[0] > 60 && up[1] > up[0] + 12 && up[2] > up[1] + 12 && Math.abs(up[3] - up[2]) < 6, up.join(', '));
  });
});

test('the way out: pushed at a bank from the bed, thumb slipped down, he comes up it and out; under a root with no thumb he slides out', () => {
  setDifficulty('normal');
  onToy(SWIM_TOY, () => {
    const r = afloat(SWIM_TOY, SWIM_ROW.far - 260);
    run(r, 40, { down: true });
    let n = 0;
    while (!r.p.grounded && n++ < 150) r.frame({ right: true, down: true });
    assert.ok(r.p.grounded && r.p.x > SWIM_ROW.far && n / 30 < 3, `out after ${n / 30} s at x ${r.p.x}`);
    const root = SWIM_ROW.roots[0], q = afloat(SWIM_TOY, root.x0 - 200);
    run(q, 24, { down: true });
    q.p.x = (root.x0 + root.x1) / 2 - 20;
    q.p.vx = 0;
    n = 0;
    while ((q.p.x > root.x0 - 20 && q.p.x < root.x1 + 20) && n++ < 240) q.frame({});
    assert.ok(n < 240, `still under the root at x ${q.p.x}`);
  });
});

test('gray he stands in costs a heart as gray he falls in does, after 0.4 s of bubbles with his step held; a leap out in time, or gray no higher than his ankles, costs nothing; and he is never put back into it', () => {
  for (const setting of ['normal', 'easy'] as const) {
    setDifficulty(setting);
    onToy(MUD_TOY, () => {
      const r = new RealPlay(MUD_TOY, 1), e = r.e as unknown as { openW: OpenWaterPiece; lives: number }, w = e.openW, i = w.rows.findIndex((q) => q.mud), row = w.rows[i], x = row.x0 + 420, life = () => r.p.hp + 100 * e.lives;
      const list = () => (w as unknown as { drops: Array<{ at: number; up: boolean; x: number }> }).drops;
      r.safe = false;
      r.stand(row.x0 - 60, 770);
      run(r, 6, {});
      const bank = r.p.x;
      const go = (down: number, gray: boolean, frames: number, pad: (k: number) => Pad = () => ({})) => {
        r.e.platforms = [...r.platforms.filter((q) => q.id !== 99002), { id: 99002, x: x - 200, y: row.y + down, width: 400, height: 24, type: 'solid', bed: true } as Platform];
        r.p.invincibleTimer = 0;
        r.stand(x, row.y + down);
        w.mudAt[i] = gray ? x + 600 : NaN;
        const was = life(), before = new Set(list().map((d) => `${d.at}:${d.x}`)), seen = new Set<string>();
        let cost = -1;
        for (let k = 0; k < frames && cost < 0; k++) {
          r.frame(pad(k));
          for (const d of list()) if (d.up && !before.has(`${d.at}:${d.x}`)) seen.add(`${d.at}:${d.x}`);
          if (Math.abs(r.p.x - x) > 250 && r.p.x < row.x0) cost = (k + 1) / 30;
        }
        return { cost, lost: was - life(), bubbles: seen.size };
      };
      const stood = go(26, true, 90);
      assert.ok(stood.cost >= GRAY_HOLD - 0.05 && stood.cost < GRAY_HOLD + 0.15, `${setting}: it had him after ${stood.cost} s`);
      assert.equal(stood.lost, setting === 'easy' ? 0 : 1, `${setting}: its price`);
      assert.ok(stood.bubbles >= 6, `${setting}: ${stood.bubbles} bubbles first`);
      run(r, 20, {});
      assert.ok(Math.abs(r.p.x - bank) < 200 && !w.grayAt(r.p.x, r.p.y), `${setting}: back on the bank, at ${Math.round(r.p.x)}`);
      for (const [name, got] of [['over his ankles only', go(GRAY_ANKLE - 2, true, 90)], ['clear water', go(26, false, 60)]] as const) assert.ok(got.cost < 0 && got.lost === 0 && got.bubbles === 0, `${setting}, ${name}: ${JSON.stringify(got)}`);
      // (a leap 0.2 s after it is on him)
      const leapt = go(26, true, 12, (k) => (k >= 5 ? { jump: true, press: k === 5 } : {}));
      assert.ok(leapt.cost < 0 && leapt.lost === 0 && r.p.y < row.y, `${setting}: out in time, at ${Math.round(r.p.y - row.y)}`);
      // (the front: a box over it while he can see it, none while it is far)
      const box = (front: number) => { w.mudAt[i] = front; const out: Array<{ x0: number; x1: number }> = []; w.guideWants(out as never); return out.some((q) => q.x0 < front && q.x1 > front && q.x1 - q.x0 === 380); };
      assert.ok(box(r.p.x + 400) && !box(r.p.x + 1200));
    });
  }
  setDifficulty('normal');
});

test('gray 60 px over a floor, a ledge above it: a drop costs one heart, and he stands on the ledge; drowned since he stood there, a ledge is passed over for the one before it (DIRECT-68, 6-8)', () => {
  for (const setting of ['normal', 'easy'] as const) {
    setDifficulty(setting);
    onToy(TWO_WATERS_TOY, () => {
      const r = new RealPlay(TWO_WATERS_TOY, 1), e = r.e as unknown as { openW: OpenWaterPiece; lives: number }, row = e.openW.rows.find((q) => q.kind === 'gray')! as { x0: number; x1: number; y: number }, life = () => r.p.hp + 100 * e.lives;
      const mid = (row.x0 + row.x1) / 2, solid = (id: number, x: number, y: number, width: number) => ({ id, x, y, width, height: 24, type: 'solid', style: 'log' }) as Platform;
      r.safe = false;
      r.e.platforms = [...r.platforms, solid(99010, mid - 150, row.y + 60, 300), solid(99011, row.x0 - 260, row.y - 200, 200), solid(99012, row.x0 - 560, row.y - 320, 200)];
      (r.e as unknown as { ledges: LedgeMemory }).ledges = new LedgeMemory(r.platforms);
      // (the gray lies all over that floor)
      row.x0 = Math.min(row.x0, mid - 150); (row as { x1: number }).x1 = Math.max(row.x1, mid + 150);
      const upper = [99012, 99011].map((id) => r.platforms.find((q) => q.id === id)!);
      for (const q of upper) { r.stand(q.x + 100, q.y); run(r, 6, {}); }
      // (as fast as out of a long fall, and so that one frame ends just under the top and the next on the drowned floor)
      const drop = (high = 1) => { r.p.x = mid; r.p.y = row.y - high; r.p.vx = 0; r.p.vy = 950; r.p.grounded = false; r.p.invincibleTimer = 0; };
      let was = life();
      drop();
      run(r, 90, {});
      assert.equal(was - life(), setting === 'easy' ? 0 : 1, `${setting}: one price`);
      assert.ok(r.p.grounded && Math.abs(r.p.y - upper[1].y) < 2 && Math.abs(r.p.x - upper[1].x - 100) < 110, `${setting}: on the ledge above, at ${Math.round(r.p.x)},${Math.round(r.p.y)}`);
      // (the gray rises over that ledge as he falls again: the higher one)
      const top = row.y, x0 = row.x0;
      was = life();
      drop();
      row.y = upper[1].y - 40; row.x0 = upper[1].x - 40;
      r.p.y = row.y + 20;
      run(r, 90, {});
      assert.equal(was - life(), setting === 'easy' ? 0 : 1, `${setting}: one price again`);
      assert.ok(r.p.grounded && Math.abs(r.p.y - upper[0].y) < 2, `${setting}: on the higher ledge, at ${Math.round(r.p.x)},${Math.round(r.p.y)}`);
      row.y = top; row.x0 = x0;
    });
  }
  setDifficulty('normal');
});

test('no road runs over ground in gray: the level check sees none there deeper than his ankles', () => {
  const row = { kind: 'gray', x0: 500, x1: 900, y: 784, bed: 1050 } as OpenWaterRow, floor = (id: number, x: number, y: number, width: number) => ({ id, x, y, width, height: 24, type: 'solid' }) as Platform;
  const left = (y: number, r = row) => aboveGray({ openWater: [r], platforms: [floor(1, 300, y, 400), floor(2, 600, 1050, 100)] }).platforms.map((p) => [p.id, p.x, p.x + p.width]);
  assert.deepEqual(left(784 + 26), [[1, 300, 500], [2, 600, 700]]);
  assert.deepEqual(left(784 + GRAY_ANKLE), [[1, 300, 700], [2, 600, 700]]);
  assert.deepEqual(left(784 + 26, { ...row, kind: 'clear' }), [[1, 300, 700], [2, 600, 700]]);
});

test('a wall with no way out over it: a thumb held down goes down, to the hole in it; with no thumb down he comes up it as at any bank', () => {
  const w = poolOf({ kind: 'clear', x0: 0, x1: 1200, y: 500, bed: 900 });
  // (it stands 300 px out of the water; a hole under it, 90 px over the bed)
  const wall = [{ id: 1, x: 600, y: 200, width: 60, height: 610, type: 'solid' } as Platform];
  const go = (down: boolean, top = 200) => {
    const b = { x: 500, y: 640, vx: 0, vy: 0, facing: 1 as 1 | -1 }, st: SwimState = { firstLeft: 0, diveT: 0 }, q = [{ ...wall[0], y: top, height: 810 - top }];
    for (let i = 0; i < 240; i++) if (swimStep(b, st, w, { steer: 1, down, jump: false }, 1 / 30, q).kind !== 'swim') return 'out';
    return b.x > 680 ? 'through' : b.y < 580 ? 'up' : 'held';
  };
  assert.equal(go(true), 'through', 'down and on: through the hole');
  assert.equal(go(false), 'up');
  assert.equal(go(true, 470), 'out', 'a bank he can climb: out, though the thumb slipped down');
});

test('gray costs one heart and puts him back on the last root he stood on; on Easy nothing is lost; his last heart is a life; clear never costs', () => {
  for (const setting of ['normal', 'easy'] as const) {
    setDifficulty(setting);
    onToy(TWO_WATERS_TOY, () => {
      const T = twoRow(setting), r = new RealPlay(TWO_WATERS_TOY, 1), e = r.e as unknown as { lives: number };
      // (he stands on the root past the first gray, far past the flag he would come back to with a life lost)
      const root = T.rootB;
      r.p.x = root[1] - 60; r.p.y = 770 - 1; r.p.grounded = false; r.p.vx = r.p.vy = 0;
      run(r, 10, {});
      assert.ok(r.p.grounded, `${setting}: he stands on the root`);
      const hp = r.p.hp, lives = e.lives, sink = () => {
        r.p.x = (T.grayA[0] + T.grayA[1]) / 2; r.p.y = TOP - 30; r.p.vx = r.p.vy = 0; r.p.grounded = false;
        let deepest = 0, n = 0;
        while (r.p.y > TOP - 40 && n++ < 40) { deepest = Math.max(deepest, r.p.y - TOP); r.frame({}); if (r.p.grounded || r.died) break; }
        return deepest;
      };
      const deepest = sink();
      assert.ok(deepest > 0 && deepest <= GRAY_UNDER + 32, `${setting}: it had him ${deepest} px under`);
      assert.ok(!r.died && e.lives === lives, `${setting}: no life`);
      assert.equal(r.p.hp, setting === 'easy' ? hp : hp - 1, `${setting}: its price`);
      run(r, 6, {});
      assert.ok(r.p.grounded && r.p.x > root[0] && r.p.x < root[1] && Math.abs(r.p.y - 770) < 2, `${setting}: back on the root, at ${Math.round(r.p.x)},${Math.round(r.p.y)}`);
      if (setting === 'normal') { r.p.hp = 1; sink(); assert.ok(r.died, 'his last heart is a life'); }
      const c = afloat(TWO_WATERS_TOY, T.first[0] + 300), was = c.p.hp;
      run(c, 120, { down: true });
      run(c, 60, {});
      assert.ok(!c.died && c.p.hp === was, 'the bed of a clear water costs nothing');
    });
  }
});

test('the mud costs only in full gray, the same price; he is back on the last root he stood on, never on a shelf under water, and it is clear again', () => {
  setDifficulty('normal');
  onToy(MUD_TOY, () => {
    const r = afloat(MUD_TOY, 900), w = water(r), hp = r.p.hp;
    assert.equal(w.front(0), undefined, 'clear before its point');
    run(r, 20, { right: true });
    assert.ok(w.front(0) !== undefined, 'it starts as he passes it');
    // (he floats: the soft edge washes over him first, then full gray, and only that costs)
    let washed = false, n = 0, x = 0, front = 0;
    while (r.p.hp === hp && !r.died && n++ < 600) { x = r.p.x; front = w.front(0)!; r.frame({}); if (r.p.hp === hp && front + MUD.edge > r.p.x + 30) washed = true; }
    assert.ok(washed && r.p.hp === hp - 1 && !r.died, 'the edge first, then the gray, one heart');
    assert.ok(x < front - MUD.grace + 6, 'well inside the full gray');
    assert.equal(w.front(0), undefined, 'clear again');
    assert.ok(r.p.y < TOP, `on dry wood, at ${Math.round(r.p.x)},${Math.round(r.p.y)}`);
  });
  // (put back on a deck past its point, where it would start at once: he may stand there as long as he likes, and it comes only when he has moved. It came on under him, and his next leap
  //  cost him another heart: 6-4, READ-2)
  onToy(MUD_TOY, () => {
    const r = new RealPlay(MUD_TOY, 1), w = water(r), row = w.rows.find((q) => q.mud)!, x = row.x0 + 420, hp = r.p.hp;
    (row.mud as { at: number }).at = row.mud!.from === 'left' ? x - 200 : x + 200;
    r.e.platforms = [...r.platforms, { id: 99002, x: x - 200, y: row.y - 30, width: 400, height: 24, type: 'solid' } as Platform];
    r.stand(x, row.y - 30);
    w.respawn((r.e as unknown as { pieceHost: never }).pieceHost);
    run(r, 600, {});
    assert.ok(w.front(w.rows.indexOf(row)) === undefined && r.p.hp === hp, 'twenty seconds where he was put back, and no gray');
    run(r, 12, { right: true });
    assert.ok(w.front(w.rows.indexOf(row)) !== undefined, 'he has moved: it comes');
  });
  // (a shelf he waded on under the water, and no other ground since: his last rest, not the shelf)
  const st = layDirect(threadFixtureLevel(SWIM_TOY), lay(SWIM_TOY)('normal'), 'normal'), shelf = st.platforms.find((p) => p.bed)!;
  const mem = new LedgeMemory(st.platforms);
  mem.stand(shelf, shelf.x + 80);
  assert.equal(mem.back(st.platforms, [], shelf.x + 200), null);
});

test('a jump a moment late is still a jump over gray: the latest one the game allows, from the lowest bank it may have, on both settings', () => {
  for (const setting of ['normal', 'easy'] as const) {
    setDifficulty(setting);
    onToy(TWO_WATERS_TOY, () => {
      const T = twoRow(setting), r = new RealPlay(TWO_WATERS_TOY, 1), hp = r.p.hp, last = Math.floor(FORGIVE[setting].coyote * 30);
      r.p.x = T.rootD[1] - 150; r.p.y = 769; r.p.vx = r.p.vy = 0; r.p.grounded = false;
      run(r, 8, {});
      let off = 0;
      for (let i = 0; i < 90 && off <= last; i++) { if (!r.p.grounded) off++; if (off < last) r.frame({ right: true }); else { r.frame({ right: true, press: true, jump: true }); break; } }
      run(r, 8, { right: true, jump: true });
      run(r, 30, { right: true });
      assert.ok(r.p.hp === hp && r.p.x > T.grayC[1] - 20, `${setting}: pressed ${last} frames after the lip: hp ${r.p.hp} of ${hp}, at ${Math.round(r.p.x)}, the far root from ${T.grayC[1]}`);
    });
  }
});

test('6-61, a child who watches crosses it: the first-timers never once put back; the first gray is crossed by only running on', () => {
  onToy(TWO_WATERS_TOY, () => {
    for (const bot of ['kid', 'adult'] as const) for (const s of ['normal', 'easy'] as const) for (const seed of [1, 2, 3]) {
      const c = castRun(bot, s, TWO_WATERS_TOY, seed, 'touch');
      assert.ok(c.pass && !c.lives && !c.putBacks?.length, `${bot} ${s} ${seed}: ${c.end}, put back at ${c.putBacks}`);
    }
    for (const s of ['normal', 'easy'] as const) {
      setDifficulty(s);
      const T = twoRow(s), r = new RealPlay(TWO_WATERS_TOY, 1), hp = r.p.hp;
      r.p.x = T.rootA[0] + 60; r.p.y = 729; r.p.vx = r.p.vy = 0; r.p.grounded = false;
      for (let i = 0; i < 90 && r.p.x < T.rootB[0] + 60; i++) r.frame({ right: true });
      assert.ok(r.p.grounded && r.p.x >= T.rootB[0] + 60 && r.p.hp === hp, `${s}: at ${Math.round(r.p.x)}, hp ${r.p.hp}`);
    }
  });
});

test('the mud: always slower than he swims once near him, quick only while far off, slower on Easy', () => {
  const row: OpenWaterRow = { kind: 'clear', x0: 0, x1: 4000, y: 0, bed: 300, mud: { from: 'left', at: 500 } };
  const near = mudStep(row, 1000, 1000 + MUD.edge + 100, 1, false) - 1000, far = mudStep(row, 0, 2000, 1, false), easy = mudStep(row, 1000, 1000 + MUD.edge + 100, 1, true) - 1000;
  assert.ok(near <= OPEN_FEEL.base * 0.4 && easy < near && far > near);
  assert.ok(mudStart(row) + MUD.edge <= row.x0, 'none of it in the water as it starts');
  assert.ok(!graySwum(row, 900, 900) && graySwum(row, 900, 900 + MUD.grace + 1) && !graySwum(row, 900, undefined));
  // and from the right, the same the other way
  const back: OpenWaterRow = { ...row, mud: { from: 'right', at: 3500 } };
  assert.equal(Math.round(3000 - mudStep(back, 3000, 3000 - MUD.edge - 100, 1, false)), Math.round(near));
  assert.ok(graySwum(back, 3000 + MUD.grace + 1, 3000) && !graySwum(back, 3000, 3000));
});

test('the fish school up behind him, and leap where he leapt; when the mud comes they go', () => {
  setDifficulty('normal');
  onToy(SWIM_TOY, () => {
    const r = afloat(SWIM_TOY, OPEN_X), w = water(r);
    run(r, 60, { right: true });
    const n = w.schooling().join;
    assert.ok(n >= 2, `${n} follow`);
    r.frame({ right: true, press: true, jump: true });
    let air = 0;
    run(r, 60, { right: true }, () => (air = Math.max(air, w.schooling().air)));
    assert.ok(air >= 1, 'none leapt after him');
  });
  onToy(MUD_TOY, () => {
    const r = afloat(MUD_TOY, 900), w = water(r);
    run(r, 200, { right: true });
    assert.equal(w.schooling().join, 0);
    assert.ok(w.fish.every((f) => f.x > r.p.x), 'gone on ahead of him');
  });
});

test('the leaf: a thumb left up on the glass never opens it over a leap; a second flick may; in the water it is folded', () => {
  setDifficulty('normal');
  onToy(SWIM_TOY, () => {
    const r = afloat(SWIM_TOY, OPEN_X), g = (r.e as unknown as { glide: { on: boolean } }).glide;
    r.frame({ right: true, press: true, jump: true });
    run(r, 40, { right: true, jump: true }, () => assert.ok(!g.on, 'open over the leap'));
    for (let i = 0; i < 20 && !r.p.swim; i++) r.frame({ right: true });
    r.frame({ right: true, press: true, jump: true });
    run(r, 10, { right: true });
    r.frame({ right: true, press: true, jump: true });
    let opened = false;
    for (let i = 0; i < 60 && !r.p.swim; i++) { r.frame({ right: true, jump: true }); opened ||= g.on; }
    assert.ok(opened, 'his second flick, held, opens it');
    run(r, 3, { right: true, jump: true });
    assert.ok(r.p.swim && !g.on, 'folded in the water');
  });
});

test('the rows: every bad placement throws, in words', () => {
  const base = (): { L: DirectLayout; w: { -readonly [K in keyof OpenWaterRow]: OpenWaterRow[K] } } => {
    const w = { kind: 'clear' as const, x0: 400, x1: 1600, y: 784, bed: 1050 };
    return { w, L: { width: 2400, height: 1300, spawn: { x: 100, floor: 770 }, exit: { x: 2200, floor: 770 }, beats: [{ name: 'a', x0: 0, x1: 2400, floors: [{ x0: 0, x1: 400, y: 770 }, { x0: 400, x1: 1600, y: 1050 }, { x0: 1600, x1: 2400, y: 770 }], water: [w] }] } };
  };
  const build = (f: (q: ReturnType<typeof base>) => void) => { const q = base(); f(q); return () => layDirect(threadFixtureLevel(SWIM_TOY), q.L, 'normal'); };
  assert.doesNotThrow(build(() => {}));
  const bad: Array<[RegExp, (q: ReturnType<typeof base>) => void]> = [
    [/has no bank at its right end/, ({ L }) => (L.beats[0].floors![2].x0 = 1700)],
    [/right bank is too high/, ({ L }) => (L.beats[0].floors![2].y = 600)],
    [/left bank is too high/, ({ L }) => (L.beats[0].floors![0].y = 600)],
    [/a wade, not a swim/, ({ L, w }) => { L.beats[0].floors![1].y = 824; w.bed = 824; }],
    [/has no bed at x/, ({ L }) => (L.beats[0].floors![1].x1 = 1200)],
    [/under 480 px wide/, ({ L, w }) => { w.x1 = 800; L.beats[0].floors![1].x1 = 800; L.beats[0].floors![2].x0 = 800; }],
    [/bank stands 8 px over it, under 14/, ({ L }) => { L.beats[0].floors![2] = { x0: 1600, x1: 1900, y: 770 }; L.beats[0].floors!.push({ x0: 2000, x1: 2400, y: 776 }); L.beats[0].water!.push({ kind: 'gray', x0: 1900, x1: 2000, y: 784, bed: 1050 }); }],
    [/overlaps the water/, ({ L }) => L.beats[0].water!.push({ kind: 'gray', x0: 1500, x1: 1580, y: 784, bed: 1050 })],
    // (gray may meet clear where he can swim in both, waterLight.ts: with a bed, and level)
    [/gray water at x 1500-1600 has no bed at x/, ({ L, w }) => { w.x1 = 1500; L.beats[0].floors![1].x1 = 1500; L.beats[0].water!.push({ kind: 'gray', x0: 1500, x1: 1600, y: 784, bed: 1050 }); }],
    [/cannot climb out onto it/, ({ w }) => (w.roots = [{ x0: 900, x1: 1100, up: 90 }])],
    [/under 90 px wide/, ({ w }) => (w.roots = [{ x0: 900, x1: 960, up: 20 }])],
    [/its mud comes at 200/, ({ w }) => (w.mud = { from: 'left', at: 800, speed: 200 })],
    [/its mud starts within/, ({ w }) => (w.mud = { from: 'left', at: 500 })],
    [/next way out ahead of the mud/, ({ w }) => (w.mud = { from: 'left', at: 700 })],
    [/left standing on it/, ({ w }) => { w.mud = { from: 'left', at: 700 }; w.roots = [{ x0: 900, x1: 1020, up: 20 }]; }],
    [/a petal under gray water/, ({ L }) => { L.beats[0].floors!.push({ x0: 1660, x1: 1661, y: 1290 }); L.beats[0].floors![2].x0 = 1700; L.beats[0].floors!.push({ x0: 1600, x1: 1620, y: 770 }); L.beats[0].water!.push({ kind: 'gray', x0: 1620, x1: 1700, y: 784, bed: 1050, petals: [[1660, 900]] }); }],
  ];
  for (const [words, f] of bad) assert.throws(build(f), words);
});

test('the level check: each toy is right on both settings; a way across that is only gray is not', () => {
  for (const [id, L] of SWIM_TOYS) for (const s of ['normal', 'easy'] as const) {
    setDifficulty(s);
    const st = layDirect(threadFixtureLevel(id), L(s), s);
    assert.deepEqual(validateStage(st).errors, [], `${id} ${s}`);
    assert.equal(swimView({ ...st, openWater: undefined }).platforms, st.platforms, 'a stage with no open water is read as it is');
  }
  setDifficulty('normal');
  const st = layDirect(threadFixtureLevel(SWIM_TOY), lay(SWIM_TOY)('normal'), 'normal');
  st.openWater = st.openWater!.map((r) => ({ ...r, kind: 'gray' as const }));
  assert.ok(validateStage({ ...st, platforms: st.platforms.filter((p) => !p.bed) }).errors.some((e) => /exit .* not reachable/.test(e)), 'gray all the way is no way');
});

test('the bots pass by swimming: a child, a kid and an expert do; with the skill off none crosses the gift', () => {
  onToy(SWIM_TOY, () => {
    for (const [bot, setting] of [['child', 'normal'], ['kid', 'easy'], ['expert', 'normal']] as const) {
      const r = castRun(bot, setting, SWIM_TOY, 1);
      assert.ok(r.pass && r.lives === 0, `${bot} ${setting}: ${r.end}, lives ${r.lives}`);
    }
    SWIM_SKILL.on = false;
    try { assert.ok(!castRun('expert', 'normal', SWIM_TOY, 1).pass, 'passed with no swimming'); } finally { SWIM_SKILL.on = true; }
  });
});

test('the bots swim on ahead of the mud after a full leap has come down in it (it hung there steering for the leap\'s end: the join, 6-62)', () => {
  onToy(MUD_TOY, () => {
    for (const [bot, seed] of [['kid', 1], ['kid', 2], ['expert', 1]] as const) {
      const r = castRun(bot, 'normal', MUD_TOY, seed);
      assert.ok(r.pass && !r.lives && !r.hits && !r.putBacks?.length, `${bot} ${seed}: ${r.end}, rescues ${r.rescues}, put back at ${r.putBacks}`);
    }
  });
});

test('every picture of the water paints: no number in it is not a number (one that throws keeps the stage from starting)', () => {
  const real = document.createElement;
  const canvas = () => {
    const c = { width: 0, height: 0 } as Record<string, unknown>;
    const g: object = new Proxy({}, {
      get: (_t, k) => (k === 'createImageData' ? (w: number, h: number) => ({ data: new Uint8ClampedArray(w * h * 4) }) : (...a: unknown[]) => {
        a.forEach((v) => { if (typeof v === 'number' && !Number.isFinite(v)) throw new TypeError(`${String(k)}(${a.join(', ')})`); });
        return { addColorStop: (o: number) => { if (!(o >= 0 && o <= 1)) throw new TypeError(`a colour stop at ${o}`); } };
      }),
      set: () => true,
    });
    c.getContext = () => g;
    return c as unknown as HTMLCanvasElement;
  };
  (document as { createElement: unknown }).createElement = canvas;
  try {
    for (const n of Object.keys(WATER_FRAMES) as WaterFrame[]) for (let i = 0; i < WATER_FRAMES[n].n; i++) {
      const c = canvas();
      c.width = WATER_FRAMES[n].w * 2; c.height = WATER_FRAMES[n].h * 2;
      assert.doesNotThrow(() => paintWater(n, i, c.getContext('2d')!, c), n);
    }
  } finally { (document as { createElement: unknown }).createElement = real; }
});

test('the live game has none of it: no toy opens there, and a pool with no `feel` swims as it always has', () => {
  for (const w of ['swim', 'clear-gray', 'mud']) assert.equal(threadFixtureConfig(w), null);
  for (const [id] of SWIM_TOYS) assert.equal(threadFixtureFor(id), null);
  const w: CalmPool = { x0: 0, x1: 900, surfaceY: 100, bottomY: 300 };
  const b = { x: 200, y: 146, vx: 0, vy: 0, facing: 1 as const }, st: SwimState = { diveT: 0, firstLeft: 0 };
  for (let i = 0; i < 30; i++) swimStep(b, st, w, { steer: 1, down: false, jump: false }, 1 / 30, []);
  assert.equal(b.vx, SWIM.speed);
  assert.deepEqual(Object.keys(st), ['diveT', 'firstLeft']);
});

test('soft mud is no bed: no sand is laid on it, dug or not', () => {
  const row: OpenWaterRow = { kind: 'clear', x0: 0, x1: 400, y: 0, bed: 300 };
  const floor = { x: 0, y: 300, width: 400, height: 200, type: 'solid' }, heap = { x: 150, y: 120, width: 90, height: 180, type: 'solid' };
  assert.equal(bedsOf(row, [floor, heap] as never).length, 3, 'a rock is a bed of its own');
  assert.equal(bedsOf(row, [floor, { ...heap, mud: { push: 1 } }] as never).length, 1);
});

test('a shore bank hung over the water\'s end is land: the veil and the white top stop at its face and go on only under its foot; a pillar out in the water stays in it (6-4\'s sea)', () => {
  const r: OpenWaterRow = { kind: 'clear', x0: 360, x1: 16060, y: 820, bed: 1560 }, p = (x: number, y: number, width: number, height: number) => ({ type: 'solid', x, y, width, height });
  const land = [p(0, 530, 360, 1170), p(16060, 780, 300, 920)], hung = p(15880, 780, 180, 450), pillar = p(2890, 450, 240, 730);
  const at = (more: object[], y = 820, on = land) => shore(y, standsOf(r, [...on, ...more] as never)).map((s) => [s.x0, s.x1, s.foot]).sort((a, b) => a[0] - b[0]);
  const top = (more: object[], y = 820) => topRuns({ ...r, y }, [{ x0: 360, x1: 16060, w0: 360, w1: 16060, y: 1560 }], shore(y, standsOf(r, [...land, ...more] as never)), 360, 16060);
  assert.deepEqual(at([pillar]), [], 'banks at its ends: the row as it is, and the pillar in it');
  assert.deepEqual(top([pillar]), [[360, 16060]]);
  assert.deepEqual(at([pillar, hung]), [[15880, 16060, 1230]]);
  assert.deepEqual(top([pillar, hung]), [[360, 15880]]);
  // (two, one against the next, and the other shore)
  const two = [hung, p(15700, 700, 180, 300), p(360, 600, 100, 400)];
  assert.deepEqual(at(two), [[360, 460, 1000], [15700, 15880, 1000], [15880, 16060, 1230]]);
  assert.deepEqual(top(two), [[460, 15700]]);
  // (under the water's top it is a rock in it; and with no land at the end nothing is a shore)
  assert.deepEqual(at([p(15880, 900, 180, 400)]), []);
  assert.deepEqual(at([hung], 820, []), []);
  // (a tide moves the row's top: under the bank's foot it runs on to the land)
  assert.deepEqual(top([hung], 1300), [[360, 16060]]);
  assert.deepEqual(top([hung], 1000), [[360, 15880]]);
});

test('a tree that stands in the water is no bed, however tall: the floor under it is one sand from bank to bank, and none lies on the tree (6-8, DIRECT-68)', () => {
  const P = (id: number, x: number, y: number, width: number, height: number, more: Partial<Platform> = {}): Platform => ({ id, x, y, width, height, type: 'solid', ...more });
  const pool = { kind: 'clear' as const, x0: 0, x1: 2300, y: 4700, bed: 5110 }, floor = P(1, 0, 5110, 2300, 400, { bed: true });
  const stump = (more: Partial<Platform>) => bedsOf(pool, [floor, P(2, 890, 4900, 80, 210, more)]).map((b) => [b.w0, b.w1, b.y]);
  assert.deepEqual(stump({ art: 'claw' }), [[0, 2300, 5110]]);
  assert.ok(stump({}).length > 1, 'a rock of the same size has its own sand');
});

test('the veil goes on in under a bank\'s lip inside a water, from the higher floor down to the lower, and nowhere else (6-4, READ-2: dark boxes with ruled sides)', () => {
  const at: number[][] = [], ctx = { fillStyle: '', fillRect: (...q: number[]) => { at.push(q); } } as unknown as CanvasRenderingContext2D;
  const bed = (w0: number, w1: number, y: number) => ({ x0: w0, x1: w1, w0, w1, y }), v = { x0: 0, x1: 2000, y0: 600, y1: 1200 };
  drawClearSteps(ctx, { kind: 'clear', x0: 0, x1: 2000, y: 700, bed: 1100 }, [bed(0, 500, 800), bed(500, 900, 1100), bed(900, 1400, 850), bed(1400, 2000, 840)], v);
  assert.deepEqual(at, [[430, 808, 70, 300], [900, 858, 70, 250]]);
});

test('under a wreck that hangs in the water there is no bank: no second veil at its end (6-4, SCOUT-W6: a pale box round the hull\'s post)', () => {
  const at: number[][] = [], ctx = { fillStyle: '', fillRect: (...q: number[]) => { at.push(q); } } as unknown as CanvasRenderingContext2D;
  const bed = (w0: number, w1: number, y: number, more: { top?: number } = {}) => ({ x0: w0, x1: w1, w0, w1, y, ...more }), v = { x0: 0, x1: 2000, y0: 600, y1: 1500 };
  const beds = [bed(0, 700, 1310), bed(700, 1500, 970), bed(1500, 2000, 1390)], under = bed(700, 1500, 1400, { top: 978 });
  drawClearSteps(ctx, { kind: 'clear', x0: 0, x1: 2000, y: 820, bed: 1560 }, beds, v);
  assert.equal(at.length, 2, 'a floor that stands on the ground: its two lips');
  at.length = 0;
  drawClearSteps(ctx, { kind: 'clear', x0: 0, x1: 2000, y: 820, bed: 1560 }, [...beds, under], v);
  assert.deepEqual(at, [], 'the same deck with water under it');
});

test('a water\'s picture runs on under its bank only down to where the bank\'s earth ends (6-7, SCOUT-W6: a flat blue block in the open cellar beside the ditch)', () => {
  const P = (x: number, y: number, width: number, height: number) => ({ x, y, width, height, type: 'solid' as const }), ditch = { x0: 300, x1: 700, bed: 1760 };
  const beds = [P(300, 1590, 100, 1300), P(400, 1760, 300, 1200)], right = P(700, 1500, 400, 1400);
  assert.equal(openUnder(ditch, 1516, [...beds, right, P(0, 1500, 300, 1400)]), undefined, 'whole earth at both ends: as ever');
  assert.equal(openUnder(ditch, 1516, [...beds, right, P(0, 1500, 150, 1400), P(150, 1500, 150, 1400)]), undefined, 'two floors side by side are whole');
  const thin = openUnder(ditch, 1516, [...beds, right, P(256, 1500, 44, 1400), P(0, 1500, 256, 190)]);
  assert.ok(thin?.l !== undefined && thin.l > 1650 && thin.l < 1690 && thin.r === undefined, `a cellar under the left one from 1690 on: ${JSON.stringify(thin)}`);
  const at: number[][] = [], ctx = { drawImage: (...q: number[]) => { at.push(q.slice(-4)); }, fillRect: () => {} } as unknown as CanvasRenderingContext2D;
  drawClearBody(ctx, { kind: 'clear', ...ditch, y: 1516, past: thin }, { x0: 0, x1: 1200, y0: 1300, y1: 2000 });
  assert.ok(at.length > 1);
  for (const [x, y, , h] of at) assert.ok(x >= 299 || y + h <= 1690, `drawn from x ${x} down to ${y + h}`);
});
