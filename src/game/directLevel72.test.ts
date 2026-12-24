/** 7-2 "Brown Vines" (DIRECT-52; direct/level72.ts): it lays on both settings; both ways up every storey; each hop is one he can do; the crux cannot be skipped; and Easy asks no more than Normal */
import test from 'node:test';
import assert from 'node:assert/strict';
import './headlessDom.ts';
import { chairToy } from './direct/chairsToy.ts';
import { off72, stonePlaces } from '../../tools/difficulty/off72.ts';
import type { ClimbStonesPiece } from './pieces/climbStonesPiece.ts';
import { FIRST_SET_72, FIRST_WALL, FLAG_72, flight72, GROUND_72, layout72, places72, SECOND_SET_72, SECOND_WALL, SILLS_72, STARTS_72, WALL_72, WALL_TOY_72, WORDS_72, type Storey, type WallAt } from './direct/level72.ts';
import { STONE } from './climbStones.ts';
import { CLIMB_CLEAR } from './vineTop.ts';
import { climbLook } from './climbStone.ts';
import { wallRoots } from './w7FaceArt.ts';
import { climb } from '../../tools/difficulty/climb72.ts';
import { NOSE } from './sneeze.ts';
import { endFace } from './groundPaint.ts';
import { layDirect } from './direct/lay.ts';
import { buildThreadFixtureStage, threadFixtureLevel } from './threadFixtureStage.ts';

/** what a tapped hop clears with room to spare (px; he rises 97); how far a hop with a flick to the side carries him while he rises 82, let go of (measured by touch, 12-23); how far he may
 *  stand from a stone's middle; half his body where a wall stops him */
const EASY_HOP = 85, GLIDE = 132, TOE = 11, BODY = 19;
const walls = (s: 'normal' | 'easy'): Array<[string, readonly Storey[], WallAt]> => { const P = places72(s); return [['first', FIRST_WALL, P.A], ['second', SECOND_WALL, P.B]]; };
const BOTH = ['normal', 'easy'] as const;

test('it lays on both settings, from every start: every place of every stone, three noses, nothing refused', () => {
  const places = [...FIRST_WALL, ...SECOND_WALL].reduce((a, q) => a + q.stones.length, 0);
  for (const s of BOTH) {
    const st = buildThreadFixtureStage(threadFixtureLevel(WALL_TOY_72), s);
    assert.equal(st.climbStones!.flatMap((c) => c.stones).filter((q) => !q.home).reduce((a, q) => a + q.places.length, 0), places); // (without the forks' cross ones)
    assert.equal(st.noses!.length, 3);
    for (const from of STARTS_72) layDirect(threadFixtureLevel(WALL_TOY_72), layout72(s, from), s);
  }
});

test('the stair: a foothold half way up every rise beside the open end of the beam over it, every step one easy hop, and out at the plank by the next door', () => {
  for (const [name, storeys, W] of walls('normal')) storeys.forEach((s, k) => {
    if (!s.beams) return;
    const at = `${name} wall, storey ${k + 1}`, beams = W.beams.filter((b) => b.k === k), pegs = W.pegs.filter((q) => q.k === k);
    assert.equal(s.beams % 2, 1, `${at}: an odd number of beams, or the stair ends at the far side`);
    [...beams.map((b) => b.y), W.ys[k + 1]].forEach((y, i) => {
      const from = i ? beams[i - 1].y : W.ys[k], q = pegs[i], over = beams[i];
      assert.ok(from - q.y <= EASY_HOP && q.y - y <= EASY_HOP, `${at}, rise ${i + 1}: ${from - q.y} and ${q.y - y}`);
      if (over) assert.ok(q.x + WALL_72.peg / 2 <= over.x0 || q.x - WALL_72.peg / 2 >= over.x1, `${at}, rise ${i + 1}: the beam lies over its foothold`);
    });
  });
});

test('the stones: from each to the next one hop up, and a plain flick from its middle comes down on it: he glides on in the air, so in the middle of the shaft they stand a real hop apart', () => {
  for (const [name, storeys, W] of walls('normal')) storeys.forEach((s, k) => {
    if (!s.stones.length || s.nose) return;
    const hs = [0, ...s.stones.map((q) => q[1]), s.h];
    for (let i = 1; i < hs.length; i++) assert.ok(hs[i] - hs[i - 1] <= EASY_HOP && hs[i] > hs[i - 1], `${name} wall, storey ${k + 1}, hop ${i}: ${hs[i] - hs[i - 1]} px`);
    for (let i = 1; i < s.stones.length; i++) {
      const [a] = s.stones[i - 1], [b] = s.stones[i], d = Math.sign(b - a), lands = Math.max(BODY, Math.min(WALL_72.shaft - BODY, a + d * GLIDE));
      assert.ok(Math.abs(lands - b) <= STONE.w / 2 + TOE, `${name} wall, storey ${k + 1}, stone ${i} to ${i + 1}: a flick from ${a} comes down at ${lands}, the stone is at ${b}`);
    }
    assert.ok(W.x1 - W.x0 === WALL_72.shaft);
  });
});

test('no nose repeats itself: sneezed up with no thumb at all he comes down on ground over it, and from there a hop or a stone that follows him leads on', () => {
  for (const [name, storeys, W] of walls('normal')) storeys.forEach((s, k) => {
    if (!s.nose) return;
    const at = `${name} wall, storey ${k + 1}`, grounds: Array<readonly [number, number, number]> = [[0, WALL_72.shaft, s.h], ...(s.shelf ? [s.shelf] : [])], half = (NOSE.w * (s.nose.small ?? 1)) / 2;
    const over = grounds.filter(([a, b, h]) => h > s.nose!.over + 200 && h <= s.nose!.up - 40 && a <= s.nose!.x - half && b >= s.nose!.x + half);
    assert.ok(over.length, `${at}: thrown to ${s.nose.up} he comes down on the nose again`);
    // (what waits over that ground: the floor itself, or the lowest place of a stone over it, one hop up. A stone goes to its own lowest place over his feet by itself: climbStones.ts own)
    const g = Math.max(...over.map((q) => q[2])), next = Math.min(s.h, ...s.stones.map((q) => q[1]).filter((h) => h > g));
    assert.ok(g === s.h || next - g <= EASY_HOP, `${at}: from ${g} the next hold is at ${next}`);
  });
});

test('the crux: the stone he treads on below is the one that waits over the shelf, three places on; and neither a double hop nor the sneeze leads past the shelf', () => {
  const s = SECOND_WALL[SECOND_WALL.length - 2], asked = 0, caught = s.stones.findIndex((q) => q[1] > s.shelf![2] && q[1] - s.shelf![2] <= EASY_HOP);
  assert.equal(caught - asked, 3);
  assert.ok(s.shelf![2] - s.stones[asked][1] > 200, 'no double hop from the stone to the shelf: the nose is the way');
  assert.ok(s.nose!.up < s.stones[caught][1], 'the sneeze does not carry him past the shelf');
});

test('outside: six sills; Easy has them wider and nearer; under them the garden, and the way back up at its end', () => {
  assert.ok(SILLS_72.easy.w > SILLS_72.normal.w && SILLS_72.easy.gap < SILLS_72.normal.gap);
  for (const s of BOTH) {
    const P = places72(s), L = layout72(s), out = L.beats.find((b) => b.name === 'outside')!;
    assert.equal(P.sills.length, 6);
    assert.ok(out.floors!.some((f) => f.x0 === P.out - 40 && f.x1 === P.inB && f.y === P.yA + GROUND_72.garden && f.thin === undefined), 'the garden lies under all of it');
    assert.ok(out.climbs!.some((c) => c.x === P.inB - CLIMB_CLEAR && c.top === P.yA && c.bottom >= P.yA + GROUND_72.garden - 60), 'a vine up to the second wall, clear in front of its very corner: on the face he climbs inside the wood');
  }
});

test('what a miss costs: nothing on the first wall; from the second on one heart, on every storey of it (missFloors)', () => {
  for (const s of BOTH) {
    const P = places72(s), rows = layout72(s).beats.flatMap((b) => (b.missFloors ?? []).map((m) => ({ ...m, beat: b.name })));
    assert.deepEqual(rows.map((m) => m.y), P.B.ys.slice(0, -1));
    assert.ok(rows.every((m) => m.beat === 'the second wall' && m.x0 === P.B.x0 && m.x1 === P.B.x1));
  }
});

test('the last picture: nine seconds at most, up past both noses and the great water slowly enough to know them again', () => {
  for (const s of BOTH) {
    const P = places72(s), way = flight72(P), up = way.slice(-3), [low, high] = up;
    assert.ok(way[way.length - 1].t <= 9, `${way[way.length - 1].t} s`);
    for (const n of layout72(s).beats.flatMap((b) => b.noses ?? []).filter((q) => q.x > P.B.x0)) assert.ok(n.y < low.y && n.y > high.y && Math.abs(n.x - low.x) < 180, `the nose at ${n.y}: passed on the way up`);
    assert.ok((low.y - high.y) / (high.t - low.t) < 1500, `${Math.round((low.y - high.y) / (high.t - low.t))} px a second`);
  }
});

test('the walls: the rock of both faces is wide enough to be drawn at all; what stands in the old wall stands clear of every stone, and no storey has what the one below it has', () => {
  for (const s of ['normal', 'easy'] as const) {
    const P = places72(s), L = layout72(s), floors = L.beats.flatMap((b) => b.floors ?? []);
    // (a bank open on both sides is painted between its two broken edges: 140 wide they crossed, and nothing was painted on five storeys, 12-24)
    const faces = floors.filter((f) => f.thin && f.thin > 900 && f.x1 === P.A.far || f.thin && f.thin > 900 && f.x1 === P.B.far);
    assert.equal(faces.length, 3, 'the first wall in two pieces, the second in one');
    for (const f of faces) {
      const l = endFace(7, f.x0, f.y, f.y + f.thin!, false, f.x1), r = endFace(7, f.x1, f.y, f.y + f.thin!, true, f.x0);
      for (const [x, y] of l) if (y > f.y + 30) { const q = r.reduce((a, b) => (Math.abs(b[1] - y) < Math.abs(a[1] - y) ? b : a)); assert.ok(q[0] - x > 25, `${s}: the rock at x ${f.x0} is ${Math.round(q[0] - x)} px wide at y ${Math.round(y)}`); }
    }
    for (const [name, l, W, sets] of [['first', FIRST_WALL, P.A, FIRST_SET_72], ['second', SECOND_WALL, P.B, SECOND_SET_72]] as const) {
      for (const [k, n, look, x, up, w] of sets) {
        assert.ok(x - w / 2 >= 0 && x + w / 2 <= WALL_72.shaft, `${name} ${k}: the ${n} is out of the shaft`);
const tall = w * { guardian: 1.86, urn: 1.75, arch: 1.12, bowl: 1.61, column: 0.52, roots: 0.88 }[n], low = n === 'roots' ? up - tall / 2 : up, high = low + tall;
        const f = l[k].fork, cross: Array<readonly [number, number]> = f ? [[f.x, l[k].stones[f.at][1]]] : [];
        for (const [sx, h] of [...l[k].stones, ...cross]) assert.ok(Math.abs(sx - x) >= w / 2 + 40 || h - 38 > high || h < low, `${name} ${k}: the ${n} stands behind the stone at ${sx}, ${h}`);
        assert.ok(!sets.some((q) => q[0] === k + 1 && q[1] === n && q[2] === look), `${name}: the same ${n} on two storeys, one over the other`);
        assert.ok(W.ys[k + 1] !== undefined);
      }
    }
  }
});

test('the forks (the lead, 12-23): as high as the right stone, across the water from it, a hop away; from the wrong one nothing leads on and nobody falls far enough to lose a heart; taught off the floor on nine; Easy has two', () => {
  const at = (s: 'normal' | 'easy') => layout72(s).beats.flatMap((b) => b.climbStones ?? []).map((r) => r.stones.filter((q) => q.home).length);
  assert.deepEqual(at('normal'), [0, 5]); assert.deepEqual(at('easy'), [0, 2]);
  assert.ok(FIRST_WALL.every((s) => !s.fork), 'none on the first wall');
  const forks = SECOND_WALL.map((s, k) => [k + 7, s] as const).filter(([, s]) => s.fork);
  assert.deepEqual(forks.map(([k]) => k), [9, 11, 13, 14, 16]);
  assert.ok(forks.every(([, s]) => s.fork!.at === 0), 'off the floor: a wrong one costs the hop down');
  assert.deepEqual(forks.filter(([, s]) => s.fork!.easy).map(([k]) => k), [11, 16]);
  assert.deepEqual(forks.filter(([, s]) => s.fork!.sly).map(([k]) => k), [14, 16], 'three that frown, before one that hides it');
  for (const [k, s] of forks) {
    const { at: i, x } = s.fork!, [rx, h] = s.stones[i], from = s.stones[i - 1]?.[0], on = s.stones[i + 1];
    assert.ok(h <= 200, `storey ${k}: ${h} px over its floor: a fall from there costs a heart`);
    assert.ok(Math.sign(rx - 210) === -Math.sign(x - 210), `storey ${k}: both on one side of the water`);
    if (from !== undefined) assert.ok(Math.abs(Math.max(BODY, Math.min(WALL_72.shaft - BODY, from + Math.sign(x - from) * GLIDE)) - x) <= STONE.w / 2 + TOE, `storey ${k}: the wrong one is no hop from ${from}`);
    assert.ok(Math.abs(on[0] - x) > GLIDE + STONE.w / 2 + 25, `storey ${k}: from the wrong one the next stone is a hop away`);
  }
  // (and each rival is the very place it names: counted on what is laid)
  for (const s of ['normal', 'easy'] as const) for (const r of layout72(s).beats.flatMap((b) => b.climbStones ?? [])) for (const q of r.stones) if (q.rival) assert.equal(r.stones[q.rival.stone].places[q.rival.place].y, q.places[0].y);
});

test("at the wall's first flag he says whose stone that is: as the very one he came up from comes out again over his head, while he only stands there; once, on both settings, and nowhere else", () => {
  for (const s of ['normal', 'easy'] as const) {
    const sim = chairToy(WALL_TOY_72, (q) => layout72(q), s), P = places72(s), W = P.A, k = FLAG_72, e = sim.e as unknown as { sayLaid: (text: string, ...a: unknown[]) => void; pieces: Array<{ kind: string }> };
    const said: string[] = [], was = e.sayLaid.bind(e); e.sayLaid = (text, ...a) => { said.push(text); was(text, ...a); };
    const piece = e.pieces.find((q) => q.kind === 'climbStones') as unknown as ClimbStonesPiece, run = piece.runs[0], places = piece.rows[0].stones.flatMap((q, i) => q.places.map((p, at) => ({ ...p, i, at }))).filter((p) => p.y < W.ys[k - 1] && p.y > W.ys[k]).sort((a, b) => b.y - a.y);
    const wait = (secs: number, ok: () => boolean) => { for (let t = 0; t < secs && !ok(); t += 1 / 30) sim.frame({}); assert.ok(ok(), `${s}: not within ${secs} s`); };
    sim.stand(W.x0 + 120, W.ys[k - 1]); sim.wait(4);
    // (up the storey under the flag, stone by stone)
    for (const p of places) { wait(6, () => run[p.i].at === p.at && run[p.i].phase === 'rest'); sim.fly(p.x, p.y - 24); wait(1, () => run[p.i].trod); }
    const last = places[places.length - 1];
    assert.deepEqual(said, [], 'nothing on the way');
    sim.stand(last.x, W.ys[k]);
    wait(5, () => said.length > 0);
    assert.deepEqual(said, [WORDS_72.again]); assert.ok(sim.p.grounded && Math.abs(sim.p.y - W.ys[k]) < 1, 'he has not stirred');
    assert.ok(run[last.i].at === last.at + 1 && piece.rows[0].stones[last.i].places[last.at + 1].y < W.ys[k], 'the very same stone, over him');
    sim.wait(6); assert.equal(said.length, 1, 'once');
  }
  assert.throws(() => { const L = layout72('normal'); L.beats[1].says![0].on = 'stones:again:1'; layDirect(threadFixtureLevel(WALL_TOY_72), L, 'normal'); }, /no moment this level/);
});

test('off a stone where the next lies close beside it (the level check took six such places for traps, 12-24): he falls, and a hold is out within one hop over him again; on Easy it costs nothing', () => {
  let pairs = 0;
  for (const s of ['normal', 'easy'] as const) {
    const all = stonePlaces(s, 1);
    for (const q of all) for (const d of [-1, 1] as const) {
      if (!all.some((o) => o !== q && q.y - o.y > 14 && q.y - o.y <= 117 && Math.abs((d > 0 ? o.x - q.x : q.x - o.x) - STONE.w) <= 6)) continue;
      pairs++;
      const o = off72(s, 1, q, d);
      assert.ok(!o.held && o.hold <= 6, `${s}: off ${q.x}, ${q.y}: ${o.down} px down, a hold after ${o.hold} s`); if (s === 'easy') assert.equal(o.hearts, 0);
    }
  }
  assert.ok(pairs >= 12, `${pairs} such places`);
});

test('EASY WAITS FOR HIM: who thinks 3.5 s before every single hop is at the top of both walls, and loses no heart (the lead, 12-24)', () => {
  for (const row of [0, 1] as const) for (const seed of [1, 2]) {
    const c = climb('easy', 'ordinary', seed, row, seed === 2, 600, 0, 3.5);
    assert.ok(c.done && c.hearts.every((h) => h === 0), `wall ${row + 1}, climb ${seed}: ${c.done ? 'up' : 'not up'} after ${c.seconds.toFixed(0)} s, ${c.where.join(' ')}`);
  }
});

test('what he can climb is green and leafy, and no brown root hangs within 200 px of it', () => {
  for (const s of BOTH) {
    const st = buildThreadFixtureStage(threadFixtureLevel(WALL_TOY_72), s), roots = wallRoots(st.wallWater ?? []);
    assert.equal(st.vines.length, 1); assert.ok(roots.length >= 4, 'the old walls have their roots');
    for (const v of st.vines) {
      assert.equal(climbLook(v, 7), 'column');
      for (const r of roots) assert.ok(r.x0 - v.x > 200 || v.x - r.x1 > 200 || r.top - v.bottomY > 200 || v.topY - r.bottom > 200, `the roots at ${r.x0}, ${r.top} hang beside the way up at ${v.x}`);
    }
  }
});
