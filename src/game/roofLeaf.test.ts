/**
 * THE ROOF LEAF (roofLeaf.ts, pieces/roofLeafPiece.ts; ENG-W6LEAF), on the real engine and its toys (6-81, 6-82):
 *   he hangs         the vine sinks a little and the leaf opens; the gray under it is water to swim in. A light one stays open, back at his flag too
 *   a heavy one      never shuts while he hangs, however long; let go, a beat, then slowly shut (Easy slower), the last of its light at `last`; caught again it opens
 *   a fall           one who lets go and falls in its light, and swims for the way out, is never had by the gray; one who stays is
 *   it keeps him     while the leaf opens a flick does not let him go; one near the end is kept for him
 *   pull together    it sticks, his flicks are tugs, everybody comes in turn, and the whole roof opens, for good
 *   the dark         who sits there is there all along and is seen when the light falls; nobody is a floor
 *   the rows         roofFaults throws on each bad row, in words
 *   the drawing      no gradient, filter or clip in a frame, and few pictures
 *   the bots         reach the door, and cannot with the skill off
 */
import './headlessDom.ts';
import test from 'node:test';
import assert from 'node:assert/strict';
import { RealPlay, withFixtureConfig, type Pad } from './realPlay.ts';
import { DIRECT_LEVELS } from './direct/registry.ts';
import { layDirect, type DirectLayout } from './direct/lay.ts';
import { threadFixtureConfig, threadFixtureFor, threadFixtureLevel } from './threadFixtureStage.ts';
import { LEAF_WORDS, PULL_TOY, pullToyLayout, ROOF_TOY, roofToyLayout } from './direct/roofLeafHarness.ts';
import { catches, goesAt, holdsFor, letGo, PULL, ROOF, ROOF_MOMENTS, shutsIn, type InDark, type RoofLeafRow } from './roofLeaf.ts';
import { paintRoof, pic, ROOF_FRAMES, type RoofFrame } from './roofLeafArt.ts';
import type { RoofLeafPiece } from './pieces/roofLeafPiece.ts';
import type { OpenWaterPiece } from './pieces/openWaterPiece.ts';
import { waysOut } from './openWater.ts';
import type { PieceHost, PieceLayer } from './stagePiece.types.ts';
import { validateStage } from './levelCheck.ts';
import { emptyGuideView, type GuideView } from './dotGuideView.ts';
import { setDifficulty } from './difficulty.ts';
import { castRun } from '../../tools/inspect/castBots.ts';
import { ROOF_SKILL } from '../../tools/inspect/roofLeafSkill.ts';

type Setting = 'normal' | 'easy';
const BOTH = ['normal', 'easy'] as const, TOP = 784, S = 30;
type Eng = { pieces: Array<{ kind: string }>; openW: OpenWaterPiece; moments: string[]; pieceHost: PieceHost; swungOff?: number; vineCooldownTimer: number; pricedFall: (...a: unknown[]) => boolean };
interface Toy { r: RealPlay; e: Eng; q: RoofLeafPiece; lost: { n: number } }
function toy<T>(id: string, s: Setting, fn: (t: Toy) => T, layout = id === ROOF_TOY ? roofToyLayout : pullToyLayout): T {
  setDifficulty(s);
  DIRECT_LEVELS[id] = { id, layouts: [{ normal: layout('normal'), easy: layout('easy') }] };
  try {
    return withFixtureConfig(threadFixtureLevel(id), () => {
      const r = new RealPlay(id, 1), e = r.e as unknown as Eng, lost = { n: 0 }, was = e.pricedFall.bind(e);
      r.safe = false;
      e.pricedFall = (...a) => { lost.n++; return was(...a); };
      return fn({ r, e, q: e.pieces.find((k) => k.kind === 'roofLeaf') as unknown as RoofLeafPiece, lost });
    });
  } finally { delete DIRECT_LEVELS[id]; }
}
const run = (r: RealPlay, secs: number, pad: Pad = {}, each?: () => void) => { for (let i = 0; i < Math.round(secs * S); i++) { r.frame(pad); each?.(); } };
/** him on leaf i's vine, by the engine's own catch */
function hang({ r, e, q }: Toy, i: number): void {
  const L = q.leaves[i];
  Object.assign(r.p, { x: L.vine.x - 20, y: L.vine.foot + 6, vx: 100, vy: 0, grounded: false, isVineSwinging: false, swim: undefined, invincibleTimer: 0 });
  e.swungOff = undefined; e.vineCooldownTimer = 0;
  r.frame({ right: true });
  assert.ok(r.p.isVineSwinging && r.p.swingVineId === L.vineId, `leaf ${i}: caught`);
}
const FLICK: Pad = { press: true, jump: true, right: true }, vineOf = (t: Toy, i: number) => (t.r.stage.vines as Array<{ id: number; topY: number }>).find((v) => v.id === t.q.leaves[i].vineId)!;

test('he hangs, the vine sinks a little and the leaf opens; the gray under it is water to swim in; a light one stays open, back at his flag too', () => {
  for (const s of BOTH) toy(ROOF_TOY, s, (t) => {
    const { r, e, q } = t, L = q.leaves[0];
    r.frame({});
    assert.ok(!e.openW.litAt(L.light.x), `${s}: dark before`);
    hang(t, 0);
    const y = r.p.y;
    let n = 0;
    while (q.now[0].k < 1 && n++ < 90) r.frame({});
    assert.ok(Math.abs(n / S - ROOF.open) < 0.1, `${s}: open in ${n / S} s`);
    assert.ok(Math.abs(vineOf(t, 0).topY - L.vine.top - ROOF.sink) < 1, `${s}: sunk ${vineOf(t, 0).topY - L.vine.top}`);
    r.frame({});
    assert.ok(r.p.y - y > ROOF.sink - 12 && r.p.isVineSwinging, `${s}: and he with it, ${Math.round(r.p.y - y)} px`);
    assert.ok(e.openW.litAt(L.light.x) && e.openW.litAt(L.light.x - L.light.r + 30), `${s}: lit, all of it`);
    r.frame(FLICK);
    run(r, 12, { right: true });
    assert.equal(q.now[0].k, 1, `${s}: open twelve seconds after`);
    q.respawn(e.pieceHost);
    assert.equal(q.now[0].k, 1, `${s}: and back at his flag`);
    assert.ok(e.moments.includes(ROOF_MOMENTS.open));
  });
});

test('a heavy leaf never shuts while he hangs; let go, a beat, then slowly, Easy slower; the last of the light lies where it is told; caught again it opens', () => {
  for (const s of BOTH) toy(ROOF_TOY, s, (t) => {
    const { r, e, q } = t, L = q.leaves[4], easy = s === 'easy';
    hang(t, 4);
    run(r, 60);
    assert.ok(q.now[4].k === 1 && r.p.isVineSwinging, `${s}: a minute on it, and it is open`);
    r.frame(FLICK);
    let at = 0, first = 0;
    const near: number[] = [];
    for (let k = 1; k < 12 * S && !at; k++) {
      Object.assign(r.p, { x: L.vine.x - 200, y: 700, vx: 0, vy: 0, swim: undefined, isVineSwinging: false });
      r.frame({});
      if (!first && q.now[4].k < 1) first = k / S;
      if (q.now[4].k <= 0) at = k / S;
      if (q.now[4].k > 0.12 && k > 1) { assert.ok(e.openW.litAt(L.last - 8), `${s}: ${k / S} s, the last of it is still lit`); let x = L.light.x - L.light.r; while (x < L.last && !e.openW.litAt(x)) x += 5; near.push(x); }
    }
    assert.ok(Math.abs(first - holdsFor(easy)) < 0.12, `${s}: a beat of ${first} s`);
    assert.ok(Math.abs(at - holdsFor(easy) - shutsIn(L, easy)) < 0.15, `${s}: shut after ${at} s`);
    assert.ok(near.every((x, i) => !i || x >= near[i - 1]) && near[near.length - 1] - near[0] > 300, `${s}: its near edge comes after him, ${near[0]} to ${near[near.length - 1]}`);
    assert.ok(e.moments.includes(ROOF_MOMENTS.shut) && !e.openW.litAt(L.last - 8), `${s}: and dark`);
    hang(t, 4);
    run(r, 1.2);
    assert.equal(q.now[4].k, 1, `${s}: caught again, open again`);
    q.respawn(e.pieceHost);
    assert.equal(q.now[4].k, 0, `${s}: shut at his flag`);
  });
  assert.ok(shutsIn({}, true) > shutsIn({}, false) && holdsFor(true) >= holdsFor(false), 'Easy is never quicker');
});

test('a fall off a heavy leaf\'s vine is a swim: whoever goes for the way out is never had by the gray, wherever he lets go; one who stays in it is', () => {
  for (const s of BOTH) for (const [id, i] of [[ROOF_TOY, 4], [PULL_TOY, 0], [PULL_TOY, 1], [PULL_TOY, 2], [PULL_TOY, 3]] as const) toy(id, s, (t) => {
    const { r, q, lost } = t, L = q.leaves[i];
    // (straight down; a flick with the thumb off; steered back)
    for (const [name, steer] of [['drops', {}], ['a short flick', { right: true }], ['turns back', { left: true }]] as Array<[string, Pad]>) {
      q.respawn(t.e.pieceHost);
      hang(t, i);
      run(r, 1.1);
      r.frame(name === 'drops' ? { down: true, press: true, jump: true } : FLICK);
      // (his thumb toward the wood the light draws in on; still deep by its side, he lets go and comes up first)
      const outs = waysOut(r.stage.openWater!.find((w) => L.light.x > w.x0 && L.light.x < w.x1)!, r.platforms), off = (o: { x: number; width: number }) => Math.max(0, o.x - L.last, L.last - o.x - o.width);
      const out = [...outs].sort((a, b) => off(a) - off(b))[0];
      let wet = false, way: Pad = { right: true };
      for (let k = 0; k < 12 * S && !(k > 2 && r.p.grounded) && !(k > 2 && r.p.isVineSwinging); k++) {
        if (r.p.swim) wet = true;
        if (r.p.x < out.x) way = { right: true }; else if (r.p.x > out.x + out.width) way = { left: true };
        const by = Math.max(out.x - r.p.x, r.p.x - out.x - out.width);
        r.frame(!wet ? steer : by > 0 && by < 90 && r.p.y > TOP + 52 ? {} : way);
      }
      assert.equal(lost.n, 0, `${s} ${id} leaf ${i}, ${name}: the gray had him at x ${Math.round(r.p.x)}`);
    }
    Object.assign(r.p, { isVineSwinging: false });
    q.respawn(t.e.pieceHost);
    hang(t, i);
    run(r, 1.1);
    r.frame({ down: true, press: true, jump: true });
    Object.assign(r.p, { x: L.light.x + 60, y: TOP - 30 });
    for (let k = 0; k < 12 * S && !lost.n; k++) { r.frame({}); if (r.p.swim) r.p.x = L.light.x + 60; }
    assert.equal(lost.n, 1, `${s} ${id} leaf ${i}: he stayed, and paid`);
  });
});

test('while the leaf opens its vine keeps him: an early flick does nothing, a late one goes when it is open; open, he goes at once', () => {
  toy(ROOF_TOY, 'normal', (t) => {
    const { r, q } = t;
    hang(t, 4);
    run(r, 0.3);
    r.frame(FLICK);
    run(r, 2);
    assert.ok(r.p.isVineSwinging && q.now[4].k === 1, 'an eager second flick: he is still there');
    r.frame(FLICK);
    run(r, 0.1);
    assert.ok(!r.p.isVineSwinging, 'open: he goes');
    q.respawn(t.e.pieceHost);
    hang(t, 4);
    while (q.now[4].k < ROOF.keeps + 0.05) r.frame({});
    r.frame(FLICK);
    assert.ok(r.p.isVineSwinging, 'kept');
    run(r, 0.5, { right: true, jump: true });
    assert.ok(!r.p.isVineSwinging && q.now[4].k > 0.9, 'and gone as it opened');
  });
});

test('the last leaf sticks half way; he hangs, his flicks are tugs, everybody comes in turn, and the whole roof opens, for good', () => {
  for (const s of BOTH) toy(PULL_TOY, s, (t) => {
    const { r, e, q } = t, i = 4, L = q.leaves[i], n = L.pull!.length;
    const play = (every: number) => {
      hang(t, i);
      let secs = 0;
      for (let k = 0; !q.now[i].done && k < 20 * S; k++) {
        r.frame(every && k % Math.round(every * S) === 3 ? FLICK : {});
        assert.ok(r.p.isVineSwinging, `${s}: he hangs all the while, ${k / S} s`);
        if (q.now[i].pullT < goesAt(n) && k > S) assert.ok(q.now[i].k <= ROOF.half + 0.001, `${s}: stuck till she pulls`);
        secs = k / S;
      }
      return secs;
    };
    const quiet = play(0);
    assert.ok(quiet > goesAt(n) && quiet < 8, `${s}: ${quiet} s with no flick`);
    assert.ok(e.moments.includes(ROOF_MOMENTS.stuck) && e.moments.includes(ROOF_MOMENTS.noon));
    r.frame({});
    for (let x = 2760; x < L.last + 700 && x < (r.stage.openWater![1].x1 - 20); x += 40) assert.ok(e.openW.litAt(x), `${s}: lit at ${x}`);
    q.respawn(e.pieceHost);
    assert.equal(q.now[i].k, 1, `${s}: open for good`);
    Object.assign(q.now[i], { k: 0, pullT: NaN, done: false, touched: false });
    const eager = play(0.5);
    assert.ok(eager < quiet - 0.8 && eager > 3, `${s}: tugs bring them sooner, ${eager} against ${quiet} s`);
    run(r, 0.3);
    r.frame(FLICK);
    run(r, 0.1);
    assert.ok(!r.p.isVineSwinging, `${s}: and then he may go`);
  });
  assert.ok(PULL.each <= 1 && PULL.first <= 1, 'never a second of nothing');
});

test('who sits in the dark is there all along, seen when the light falls on them, and is no floor; the dark thins under an open leaf and is gone at noon', () => {
  toy(ROOF_TOY, 'normal', (t) => {
    const { r, e, q } = t, veil = () => q.veil(e.pieceHost, []);
    assert.ok(q.sits.length >= 4 && q.lit.every((k) => k === 0), 'nobody seen');
    const deep = veil();
    hang(t, 0);
    run(r, 2);
    assert.deepEqual([...q.lit].slice(0, 3), [1, 1, 0], 'two seen');
    assert.ok(veil() < deep * 0.8, 'and it is lighter there');
  });
  const strip = (s: Setting) => { const L = roofToyLayout(s); return { ...L, beats: L.beats.map(({ roofLeaves: _a, inDark: _b, ...b }) => ({ ...b, says: [], water: b.water?.map((w) => ({ ...w, petals: undefined })) })) }; };
  const boxes = (L: DirectLayout, s: Setting) => JSON.stringify(layDirect(threadFixtureLevel(ROOF_TOY), L, s).platforms.map((p) => [p.x, p.y, p.width, p.height, p.type]));
  for (const s of BOTH) assert.equal(boxes(roofToyLayout(s), s), boxes(strip(s) as DirectLayout, s), `${s}: the same floors`);
  toy(PULL_TOY, 'normal', (t) => { hang(t, 4); run(t.r, 11); assert.ok(t.q.veil(t.e.pieceHost, []) < 0.1, 'noon'); });
});

test('from one leaf to the next: what the rows credit is what he can do; with the thumb kept up, and never without where only the leaf reaches', () => {
  for (const s of BOTH) toy(PULL_TOY, s, (t) => {
    for (const i of [0, 1, 2]) {
      const a = t.q.leaves[i], b = t.q.leaves[i + 1];
      assert.ok(catches(a, b, true), `${s}: ${i} to ${i + 1} is credited`);
      t.q.respawn(t.e.pieceHost);
      hang(t, i);
      run(t.r, 1.1);
      t.r.frame(FLICK);
      run(t.r, 2, { right: true, jump: true }, () => { if (t.r.p.isVineSwinging && t.r.p.swingVineId === b.vineId) t.r.p.vx = 0; });
      assert.equal(t.r.p.swingVineId, b.vineId, `${s}: and he has it`);
    }
  });
  // (the flight the rows are judged by is the game's own, to a few px, all the way down)
  for (const leaf of [true, false]) toy(ROOF_TOY, 'normal', (t) => {
    hang(t, 4);
    run(t.r, 1.3);
    const { r } = t, x0 = r.p.x, y0 = r.p.y, way = letGo(leaf);
    r.frame({ ...FLICK, ...(leaf ? {} : { jump: false }) });
    for (let k = 1; k < 45 && !r.p.swim && !r.p.grounded && r.p.y < TOP; k++) {
      const x = r.p.x - x0, q = way.find((w) => w.x >= x);
      // (with the thumb off he flies a little higher than the rows think, a flick being held a moment: never lower)
      if (q && k > 4) assert.ok(q.y - (r.p.y - y0) < (leaf ? 12 : 45) && q.y - (r.p.y - y0) > -8, `leaf ${leaf}: ${Math.round(x)} px out he is ${Math.round(r.p.y - y0)} down, the rows think ${Math.round(q.y)}`);
      r.frame({ right: true, ...(leaf ? { jump: true } : {}) });
    }
  });
  // (the cliff the hand found, tools/difficulty/leafHand.ts --sweep: 60 px lower, 440 px apart is his and 480 is not. The rows keep a step inside it)
  const pair = (gap: number) => catches({ vine: { x: 0, top: 300, foot: 600 }, light: { x: 0, r: 200 }, kind: 'heavy' }, { vine: { x: gap, top: 360, foot: 660 }, light: { x: 0, r: 200 }, kind: 'heavy' }, true);
  setDifficulty('normal');
  assert.ok(pair(395) && !pair(440) && !pair(480), '395 yes, 440 no');
  const far = letGo(true).find((q) => q.y > 60)!, near = letGo(false).find((q) => q.y > 60)!;
  assert.ok(far.x > near.x + 80, `the leaf carries him ${Math.round(far.x)} px where the fall is ${Math.round(near.x)}`);
});

test('hanging, the vine he goes to next is asked into the picture; as he first flies, the lines that led up to it are taken down, and no line further on', () => {
  toy(PULL_TOY, 'normal', (t) => {
    const { r, e, q } = t, eng = e as unknown as { camFrame: { x0: number; x1: number } | null; callbacks: { onGuide?: (s: string, n: number, over?: boolean) => void } }, gone: string[] = [], was = eng.callbacks.onGuide;
    eng.callbacks.onGuide = (s, n, over) => { if (over) gone.push(s); was?.(s, n, over); };
    hang(t, 0);
    let seen = 0;
    run(r, 1.2, {}, () => { if (eng.camFrame && eng.camFrame.x0 < r.p.x && eng.camFrame.x1 > q.leaves[1].vine.x + 30) seen++; });
    assert.ok(seen > 25, `${seen} frames of 36`);
    assert.deepEqual(gone, [], 'he hangs: the line stays');
    r.frame(FLICK);
    run(r, 0.2, { right: true });
    assert.ok(gone.length && gone.every((s) => s === LEAF_WORDS.low), `he flies: it goes, and no other: ${gone}`);
    assert.ok(e.moments.includes(ROOF_MOMENTS.flew));
  });
});

test('the rows: every bad one throws, in words; the toys are right on both settings', () => {
  type R = { vine: { x: number; top: number; foot: number }; light: { x: number; r: number; last?: number }; kind: RoofLeafRow['kind']; id?: string; fresh?: true; shuts?: number; pull?: RoofLeafRow['pull'] };
  const build = (f: (r: R, L: DirectLayout, d: InDark[]) => void, s: Setting = 'normal') => {
    const r: R = { vine: { x: 560, top: 400, foot: 680 }, light: { x: 860, r: 240 }, kind: 'heavy' }, d: InDark[] = [];
    const L: DirectLayout = { width: 3000, height: 1300, spawn: { x: 100, floor: 770 }, exit: { x: 2800, floor: 770 }, beats: [{ name: 'a', x0: 0, x1: 3000, floors: [{ x0: 0, x1: 640, y: 770 }, { x0: 640, x1: 1240, y: 1050 }, { x0: 1240, x1: 3000, y: 770 }], water: [{ kind: 'gray', x0: 640, x1: 1240, y: 784, bed: 1050 }], roofLeaves: [r], inDark: d }] };
    f(r, L, d);
    return () => layDirect(threadFixtureLevel(ROOF_TOY), L, s);
  };
  for (const s of BOTH) assert.doesNotThrow(build(() => {}, s));
  // (and the other way about: the light on his left)
  for (const s of BOTH) assert.doesNotThrow(build((r) => { r.vine.x = 1320; r.light.x = 1020; }, s), s);
  const wide = (L: DirectLayout) => { const b = L.beats[0]; b.floors![1].x1 = b.floors![2].x0 = 2200; (b.water![0] as { x1: number }).x1 = 2200; };
  const bad: Array<[RegExp, (r: R, L: DirectLayout, d: InDark[]) => void]> = [
    [/a leaf is light, heavy, stuck or shut, not 'big'/, (r) => (r.kind = 'big' as never)],
    [/its vine is 100 px long, under 140/, (r) => (r.vine.top = 580)],
    [/no gray water where its light falls/, (r) => (r.light.x = 300)],
    [/is 80 px a side: under 100/, (r) => (r.light.r = 80)],
    [/the last of its light \(x 1300\) is outside it/, (r) => (r.light.last = 1300)],
    [/its foot is \d+ px past the water's top/, (r) => { r.vine.x = 700; r.vine.foot = 760; }],
    [/his feet come within 10 px of the floor under it/, (r) => (r.vine.foot = 714)],
    [/he can take its vine from no floor and from no other leaf's vine/, (r) => { r.vine.foot = 560; r.vine.top = 300; }],
    [/shuts in 1 s: 2\.4 to 6/, (r) => (r.shuts = 1)],
    [/shuts in 9 s: 2\.4 to 6/, (r) => (r.shuts = 9)],
    [/only a heavy one shuts/, (r) => { r.kind = 'light'; r.shuts = 3; }],
    [/only a leaf that sticks has anybody to pull it/, (r) => (r.pull = ['heron', 'turtle'])],
    [/a leaf that sticks needs 2 to 6 to pull it/, (r) => { r.kind = 'stuck'; r.pull = ['heron']; }],
    [/nobody is called 'whale'/, (r) => { r.kind = 'stuck'; r.pull = ['heron', 'whale' as never]; }],
    [/nobody is called 'otter' who pulls/, (r) => { r.kind = 'stuck'; r.pull = ['heron', 'otter']; }],
    [/they who pull have nowhere to stand: a root or a bank behind its vine, from x 540 to 704/, (r) => { r.kind = 'stuck'; r.vine.x = 760; r.vine.foot = 690; r.pull = ['heron', 'turtle']; }],
    [/cannot swim out of the gray in time/, (r, L) => { wide(L); r.vine.x = 700; r.light.x = 760; r.light.r = 700; r.light.last = 1400; }],
    [/he cannot fly to its vine from the one before it, at x 700: 500 px apart and its foot 10 px lower/, (r, L) => { wide(L); L.beats[0].water![0] = { ...L.beats[0].water![0], roots: [{ x0: 1130, x1: 1290, up: 22 }] }; r.vine.x = 700; r.light = { x: 900, r: 260, last: 1160 }; L.beats[0].roofLeaves!.push({ kind: 'light', vine: { x: 1200, top: 400, foot: 690 }, light: { x: 1250, r: 200 } }); }],
    [/their vines are under 150 px apart/, (r, L) => L.beats[0].roofLeaves!.push({ ...r, vine: { ...r.vine, x: 640 } })],
    [/two roof leaves are called 'a'/, (r, L) => { r.id = 'a'; L.beats[0].roofLeaves!.push({ ...r, vine: { ...r.vine, x: 300 } }); }],
    [/it is not said once 'roof:flew:b' has come/, (r, L) => { r.id = 'a'; L.beats[0].says = [{ x: 100, text: 'Flick!', unless: 'roof:flew:b' }]; }],
    [/two leaves that stick/, (r, L) => { r.kind = 'stuck'; r.pull = ['heron', 'turtle']; L.beats[0].roofLeaves!.push({ ...r, vine: { ...r.vine, x: 300 }, light: { x: 860, r: 240 } }); }],
    [/a leaf that stays shut when all the others open needs one that sticks/, (r, L) => L.beats[0].roofLeaves!.push({ kind: 'shut', vine: { x: 1000, top: 200, foot: 480 }, light: { x: 1100, r: 150 } })],
    [/only a leaf that sticks has anybody to pull it/, (r) => { r.kind = 'shut'; r.pull = ['heron', 'turtle']; }],
    [/no light ever falls there, so nobody ever sees it/, (_r, _L, d) => d.push({ who: 'turtle', x: 300, y: 770 })],
    [/somebody in the dark at x 860: nobody is called 'whale'/, (_r, _L, d) => d.push({ who: 'whale' as never, x: 860, y: 770 })],
  ];
  for (const [words, f] of bad) assert.throws(build(f), words);
  // (the same two, the far one taken from its own root: the level says so, and it is laid)
  assert.doesNotThrow(build((r, L) => { wide(L); L.beats[0].water![0] = { ...L.beats[0].water![0], roots: [{ x0: 1130, x1: 1290, up: 22 }] }; r.vine.x = 700; r.light = { x: 900, r: 260, last: 1160 }; L.beats[0].roofLeaves!.push({ kind: 'light', fresh: true, vine: { x: 1200, top: 400, foot: 690 }, light: { x: 1250, r: 200 } }); }));
  for (const [id, lay] of [[ROOF_TOY, roofToyLayout], [PULL_TOY, pullToyLayout]] as const) for (const s of BOTH) { setDifficulty(s); assert.deepEqual(validateStage(layDirect(threadFixtureLevel(id), lay(s), s)).errors, [], `${id} ${s}`); }
  assert.ok(Object.values(LEAF_WORDS).length);
});

/** a page's canvas that says what it is asked to draw: each picture's box as it lands, through every move, turn and stretch */
type Mat = [number, number, number, number, number, number];
interface Drawn { of: unknown; x0: number; x1: number; y0: number; y1: number; /** where its foot's two corners land, left and right */ foot: [[number, number], [number, number]] }
const pencil = (into: Drawn[]): CanvasRenderingContext2D => {
  let m: Mat = [1, 0, 0, 1, 0, 0];
  const kept: Mat[] = [], mul = (n: Mat): Mat => [m[0] * n[0] + m[2] * n[1], m[1] * n[0] + m[3] * n[1], m[0] * n[2] + m[2] * n[3], m[1] * n[2] + m[3] * n[3], m[0] * n[4] + m[2] * n[5] + m[4], m[1] * n[4] + m[3] * n[5] + m[5]];
  const does: Record<string, (...a: number[]) => void> = {
    save: () => kept.push(m), restore: () => { m = kept.pop() ?? m; }, translate: (x, y) => { m = mul([1, 0, 0, 1, x, y]); }, scale: (x, y) => { m = mul([x, 0, 0, y, 0, 0]); },
    rotate: (a) => { m = mul([Math.cos(a), Math.sin(a), -Math.sin(a), Math.cos(a), 0, 0]); }, transform: (...n) => { m = mul(n as Mat); },
    drawImage: (of, ...n) => { const [x, y, w, h] = n.slice(-4), at = [[x, y], [x + w, y], [x, y + h], [x + w, y + h]].map(([p, q]) => [m[0] * p + m[2] * q + m[4], m[1] * p + m[3] * q + m[5]]); into.push({ of, x0: Math.min(...at.map((q) => q[0])), x1: Math.max(...at.map((q) => q[0])), y0: Math.min(...at.map((q) => q[1])), y1: Math.max(...at.map((q) => q[1])), foot: [at[2], at[3]] as Drawn['foot'] }); },
  };
  return new Proxy({ globalAlpha: 1 } as Record<string, unknown>, { get: (o, k) => does[k as string] ?? o[k as string] ?? (() => ({})), set: (o, k, v) => { o[k as string] = v; return true; } }) as unknown as CanvasRenderingContext2D;
};
/** with canvases that can be told apart, for as long as `run` */
const withCanvas = (run: () => void) => {
  const real = document.createElement;
  (document as { createElement: unknown }).createElement = () => { const c = { width: 0, height: 0 } as Record<string, unknown>, g: object = new Proxy({}, { get: (_t, k) => (k === 'createImageData' ? (w: number, h: number) => ({ data: new Uint8ClampedArray(w * h * 4) }) : () => ({ addColorStop: () => {} })), set: () => true }); c.getContext = () => g; return c; };
  try { run(); } finally { (document as { createElement: unknown }).createElement = real; }
};
test('A VINE IS ATTACHED: no roof vine\'s top is ever seen, on either way of holding the phone, however wide the view, shut, open, sinking or at noon; and its leaf\'s stalk is wound round it', () => {
  withCanvas(() => {
    for (const s of BOTH) for (const id of [ROOF_TOY, PULL_TOY]) toy(id, s, (t) => {
      const { r, e, q } = t;
      const vine = pic('vine'), tie = pic('tie');
      let seen = 0;
      const look = (at: string) => q.leaves.forEach((L, i) => {
        const v = r.stage.vines.find((o) => o.id === L.vineId)!;
        for (const [w, h] of [[390, 844], [844, 390], [360, 640], [932, 430]]) for (const zoom of [1.1, 0.89, 0.68, 0.45]) for (const up of [0.3, 0.6, 0.9]) {
          const view = { /* (as the engine gives it: engine.ts PieceHost.view, world px) */ x: L.vine.x - w / zoom / 2, y: v.bottomY - (h / zoom) * up, w: w / zoom, h: h / zoom, zoom }, into: Drawn[] = [], here = `${id} ${s} ${at}, leaf ${i}, ${w}x${h} at ${zoom}`;
          q.draw(pencil(into), 'world', { ...e.pieceHost, player: r.p, view } as unknown as PieceHost);
          const cuts = into.filter((c) => c.of === vine && c.x0 < L.vine.x && c.x1 > L.vine.x).sort((a, b) => a.y0 - b.y0);
          assert.ok(cuts.length > 0, `${here}: its vine is drawn`);
          assert.ok(cuts[0].y0 <= view.y, `${here}: the vine's top is a cut end, ${Math.round(cuts[0].y0 - view.y)} px inside the picture`);
          for (let k = 1; k < cuts.length; k++) assert.ok(cuts[k].y0 <= cuts[k - 1].y1 + 0.01, `${here}: a gap in the vine at ${cuts[k - 1].y1}`);
          assert.ok(cuts[cuts.length - 1].y1 >= v.bottomY, `${here}: it reaches down to his hands`);
          const knot = into.find((c) => c.of === tie && c.x0 < L.vine.x && c.x1 > L.vine.x);
          if (q.now[i].done === false && L.vine.top > view.y + 60 && L.vine.top + 90 < view.y + h / zoom) { seen++; assert.ok(knot && knot.y0 < v.topY + 30 && knot.y1 > v.topY - 30, `${here}: the leaf's stalk is not wound round its vine`); }
        }
      });
      look('shut');
      for (const i of q.leaves.keys()) if (q.leaves[i].kind !== 'shut') { hang(t, i); run(r, 0.4); look('sinking'); run(r, 1.2); look('open'); }
      run(r, 9);
      look('at the end');
      assert.ok(seen > 40, `${id} ${s}: the knot was looked for ${seen} times`);
    });
  });
});

test('ALL BUT ONE: when everybody pulls the whole roof opens, every leaf in it, for good; one never: it shakes when he is by it, and holds, the gray and the dark still under it, whatever he does', () => {
  for (const s of BOTH) toy(PULL_TOY, s, (t) => {
    const { r, e, q } = t, one = q.leaves.findIndex((L) => L.kind === 'shut'), L = q.leaves[one], big = q.leaves.findIndex((o) => o.kind === 'stuck');
    assert.ok(one >= 0 && L.id === 'one');
    const under = () => { for (let x = L.light.x - L.light.r; x <= L.light.x + L.light.r; x += 30) assert.ok(!e.openW.litAt(x), `${s}: gray at ${x}`); };
    // (before: he hangs on it, and it holds)
    under();
    hang(t, one);
    run(r, 4, {}, () => assert.equal(q.now[one].k, 0));
    under();
    r.frame(FLICK);
    run(r, 0.1);
    assert.ok(!r.p.isVineSwinging, `${s}: it does not keep him: a flick, and he is off`);
    assert.ok(!e.moments.includes(ROOF_MOMENTS.stays), 'nothing to say of it yet');
    hang(t, big);
    run(r, 9);
    assert.ok(q.now[big].done);
    q.leaves.forEach((o, i) => { assert.equal(q.now[i].k, i === one ? 0 : 1, `${s}: leaf ${i} (${o.kind})`); if (i !== one) assert.ok(e.openW.litAt(o.light.x), `${s}: noon under leaf ${i}`); });
    run(r, 8);
    q.leaves.forEach((_, i) => assert.equal(q.now[i].k, i === one ? 0 : 1, `${s}: and for good`));
    under();
    assert.ok(!e.moments.includes(ROOF_MOMENTS.stays), `${s}: he is not there to see it`);
    Object.assign(r.p, { x: L.vine.x - 420, y: L.waterY - 14, vx: 0, vy: 0, isVineSwinging: false, grounded: true });
    run(r, 0.5);
    assert.ok(e.moments.includes(ROOF_MOMENTS.stays) && e.moments.includes(`${ROOF_MOMENTS.stays}:one`), `${s}: it shakes as he comes to it`);
    hang(t, one);
    run(r, 5, {}, () => assert.equal(q.now[one].k, 0));
    under();
    q.respawn(e.pieceHost);
    assert.equal(q.now[one].k, 0);
    under();
  });
});

test('the lunch bell after noon: everybody who pulled takes one step back, away from the vine, once; before it, and with no bell, nobody does', () => {
  withCanvas(() => toy(PULL_TOY, 'normal', (t) => {
    const { r, e, q } = t, big = q.leaves.findIndex((o) => o.kind === 'stuck'), L = q.leaves[big], who = ['heron', 'turtle', 'calf', 'manatee'] as const;
    const at = () => { const into: Drawn[] = [], view = { x: L.vine.x - 600, y: L.vine.top - 100, w: 1300, h: 800, zoom: 1 }; q.draw(pencil(into), 'front', { ...e.pieceHost, player: r.p, view } as unknown as PieceHost); return who.map((n) => { const c = into.find((o) => o.of === pic(n) || (n === 'calf' && o.of === pic(n, 1))); assert.ok(c, `${n} is drawn`); return (c.x0 + c.x1) / 2; }); };
    hang(t, big);
    run(r, 12);
    const was = at();
    run(r, 3);
    at().forEach((x, i) => assert.ok(Math.abs(x - was[i]) < 1, `${who[i]} waits`));
    e.moments.push('bell');
    run(r, 1);
    const now = at();
    now.forEach((x, i) => assert.ok(Math.abs(x - L.vine.x) - Math.abs(was[i] - L.vine.x) > 12, `${who[i]} steps back: ${Math.round(x - was[i])} px`));
    run(r, 3);
    at().forEach((x, i) => assert.ok(Math.abs(x - now[i]) < 1, `${who[i]}: one step`));
  }));
});

test('the dark under the shut roof is the leaves\' to set, never the full dark: a wide gap in it needs no light of its own; in any other dark one still does', () => {
  setDifficulty('normal');
  const L = roofToyLayout('normal'), dug = (leaves: boolean): DirectLayout => ({ ...L, beats: L.beats.map((b) => ({ ...b, floors: b.floors!.map((f) => ({ ...f })), ...(leaves ? {} : { roofLeaves: undefined, inDark: undefined, says: undefined, water: b.water!.map((w) => ({ ...w, petals: undefined })) }) })) });
  const gap = (M: DirectLayout) => { const f = M.beats[0].floors![0], g = { ...f }; f.x1 = f.x0 + 300; g.x0 = f.x1 + 150; M.beats[0].floors!.splice(1, 0, g); return M; };
  const said = (M: DirectLayout) => validateStage(layDirect(threadFixtureLevel(ROOF_TOY), M, 'normal')).errors.filter((e) => /no light on it/.test(e));
  assert.deepEqual(said(gap(dug(true))), []);
  assert.ok(said(gap(dug(false))).length > 0, 'the rule itself stands');
});

test('a line laid on the moment it sticks has its time on the screen: the pull is no show till then, for a show takes every card down; and then it is one', () => {
  toy(PULL_TOY, 'normal', (t) => {
    const { r, e, q } = t, i = q.leaves.findIndex((o) => o.kind === 'stuck'), until = () => (e as unknown as { revealUntil: number }).revealUntil;
    hang(t, i);
    let stuck = NaN, shown = NaN;
    for (let k = 0; k < 10 * S; k++) { r.frame({}); if (Number.isNaN(stuck) && e.moments.includes(ROOF_MOMENTS.stuck)) stuck = r.t; if (Number.isNaN(shown) && until() > r.t) shown = r.t; }
    // (she needs about a second to be there, and "I'm helping." four to be read)
    assert.ok(stuck > 0 && shown - stuck >= 5, `the show begins ${(shown - stuck).toFixed(1)} s after it stuck`);
    assert.ok(q.now[i].done);
  });
});
test('on his feet is on his feet: standing, and not on a vine, in the air or at ease in open water, where the guide counts him grounded', () => {
  toy(ROOF_TOY, 'normal', (t) => {
    const { r, e } = t, v = emptyGuideView(), see = () => { (e as unknown as { guideView(v: GuideView): void }).guideView(v); return v; };
    run(r, 0.5); assert.equal(see().onFeet, true);
    hang(t, 0); assert.equal(see().onFeet, false);
    run(r, 1.5); r.frame(FLICK); run(r, 0.15, { right: true }); assert.equal(see().onFeet, false, 'in the air');
    for (let i = 0; i < 90 && !r.p.swim; i++) r.frame({ right: true });
    assert.ok(r.p.swim); run(r, 0.6);
    assert.ok(see().grounded && !v.onFeet, 'in the water');
  });
});
test('only the lights in the picture, or by it, are told to the dark, however many leaves stand open: it draws six fireflies in each', () => {
  toy(PULL_TOY, 'normal', (t) => {
    const { e, q } = t, told = (x: number) => { const out: Array<{ x: number; r: number }> = []; q.veil({ ...e.pieceHost, view: { x, y: 200, w: 438, h: 948, zoom: 0.89 } } as unknown as PieceHost, out as never); return out; };
    q.now.forEach((s) => { s.k = 1; s.touched = true; });
    for (const L of q.leaves) { const at = L.light.x - 219, on = told(at); assert.ok(on.some((l) => Math.abs(l.x - L.light.x) < 2), 'its own light'); assert.ok(on.every((l) => l.x + l.r > at - 700 && l.x - l.r < at + 438 + 700)); assert.ok(on.length <= 13, `${on.length} at the most`); }
    assert.equal(told(9e5).length, 0);
  });
});
test('noon lies on the ground too, warm, and only on the ground: under his feet, never on open water, and not before noon', () => {
  withCanvas(() => toy(PULL_TOY, 'normal', (t) => {
    const { r, e, q } = t, L = q.leaves[4], look = () => { const into: Drawn[] = [], view = { x: L.vine.x - 700, y: L.vine.top - 100, w: 1500, h: 900, zoom: 1 }; q.draw(pencil(into), 'back', { ...e.pieceHost, player: r.p, view, platforms: r.platforms } as unknown as PieceHost); return into.filter((c) => c.of === pic('earth')); };
    assert.equal(look().length, 0);
    hang(t, 4); run(r, 12);
    const on = look(), water = r.stage.openWater![1];
    assert.ok(on.some((c) => c.x0 < water.x0 && c.y0 < water.y + 4), 'the bank');
    assert.ok(on.every((c) => c.y0 > water.y + 20 || c.x1 <= water.x0 + 1 || c.x0 >= water.x1 - 1 || c.x1 - c.x0 < 1), 'none of it over the water');
  }));
});

test('it draws with no gradient, filter or clip in a frame, and few pictures; every picture paints; the live game has none of it', () => {
  const real = document.createElement, never = new Set(['createLinearGradient', 'createRadialGradient', 'createPattern', 'clip', 'getImageData', 'putImageData']);
  const canvas = (): HTMLCanvasElement => { const c = { width: 0, height: 0 } as Record<string, unknown>; const g: object = new Proxy({}, { get: (_t, k) => (k === 'createImageData' ? (w: number, h: number) => ({ data: new Uint8ClampedArray(w * h * 4) }) : () => ({ addColorStop: () => {} })), set: () => true }); c.getContext = () => g; return c as unknown as HTMLCanvasElement; };
  (document as { createElement: unknown }).createElement = canvas;
  try {
    for (const n of Object.keys(ROOF_FRAMES) as RoofFrame[]) for (let i = 0; i < ROOF_FRAMES[n].n; i++) assert.doesNotThrow(() => paintRoof(n, i, canvas().getContext('2d')!), n);
    toy(PULL_TOY, 'normal', (t) => {
      let images = 0, most = 0;
      const ctx = new Proxy({ globalAlpha: 1 } as Record<string, unknown>, {
        get: (o, k) => (k in o ? o[k as string] : (...a: unknown[]) => {
          if (never.has(String(k)) || String(k) === 'fill' || String(k) === 'stroke') throw new Error(`${String(k)} in a frame`);
          a.forEach((q) => { if (typeof q === 'number' && !Number.isFinite(q)) throw new TypeError(`${String(k)}(${a.join(', ')})`); });
          if (k === 'drawImage') images++;
          return {};
        }),
        set: (o, k, v) => { if (k === 'filter' || k === 'shadowBlur') throw new Error(`${String(k)} in a frame`); o[k as string] = v; return true; },
      }) as unknown as CanvasRenderingContext2D;
      const look = () => { const p = t.r.p; images = 0; for (const layer of t.q.layers as PieceLayer[]) t.q.draw(ctx, layer, { player: p, t: t.r.t, easy: false, view: { x: p.x - 420, y: p.y - 300, w: 1055, h: 520, zoom: 1 } } as unknown as PieceHost); most = Math.max(most, images); assert.ok(images > 0, 'something is drawn'); };
      for (const i of [1, 4]) { hang(t, i); run(t.r, i === 4 ? 10 : 1.2, {}, look); t.r.frame(FLICK); run(t.r, 2, { right: true }, look); }
      assert.ok(most <= 45, `${most} pictures in a frame at the most`);
    });
  } finally { (document as { createElement: unknown }).createElement = real; }
  for (const [word, id] of [['roofleaf', ROOF_TOY], ['pulltogether', PULL_TOY]] as const) { assert.equal(threadFixtureConfig(word), null); assert.equal(threadFixtureFor(id), null); }
});

test('the bots reach the door by the leaves, on both settings; with the skill off none does', () => {
  for (const id of [ROOF_TOY, PULL_TOY]) toy(id, 'normal', () => {
    for (const [bot, s] of [['child', 'normal'], ['adult', 'easy']] as const) { const c = castRun(bot, s, id, 1, 'touch'); assert.ok(c.pass, `${id} ${bot} ${s}: ${c.end}, rescues ${c.rescues}, put back at ${c.putBacks}`); }
    ROOF_SKILL.on = false;
    try { assert.ok(!castRun('expert', 'normal', id, 1, 'touch').pass, `${id}: crossed with no eye for the leaf`); } finally { ROOF_SKILL.on = true; }
  });
});

test('between two leaves the roof slopes from the one height to the other: its underside goes on with no gap and no step, however high they hang (a straight cut down through the leaves was seen beside a light, 6-9)', () => {
  withCanvas(() => toy(ROOF_TOY, 'normal', (t) => {
    const { r, e, q } = t, roof = (q as unknown as { roof: Array<{ a: number; b: number; y: number }> }).roof, canopy = pic('canopy');
    // (set by hand, wide enough apart: a high one, a low one, nearly the same, and high again)
    const heights = [400, 586, 578, 420];
    roof.splice(0, roof.length, ...heights.map((y, i) => ({ a: i ? i * 700 : -1e5, b: i < 3 ? (i + 1) * 700 : 1e6, y })));
    for (let x = 300; x < 2500; x += 90) {
      const view = { x, y: 100, w: 440, h: 950, zoom: 0.89 }, into: Drawn[] = [];
      q.draw(pencil(into), 'world', { ...e.pieceHost, player: r.p, view } as unknown as PieceHost);
      const l = into.filter((c) => c.of === canopy).map((c) => c.foot).sort((a, b) => a[0][0] - b[0][0]);
      assert.ok(l.length && l[0][0][0] <= x && l[l.length - 1][1][0] >= x + 440, `at ${x}: roof from side to side`);
      for (let i = 1; i < l.length; i++) {
        const [, end] = l[i - 1], [from] = l[i];
        assert.ok(from[0] <= end[0] + 0.01, `at ${x}: a gap at ${end[0]}`);
        assert.ok(Math.abs(from[1] - end[1]) < 5, `at ${x}: a step of ${from[1] - end[1]} px at ${end[0]}`);
      }
      assert.ok(q.coversTo({ ...e.pieceHost, view } as unknown as PieceHost)! + 94 <= Math.min(...l.flat().filter(([u]) => u > x - 25 && u < x + 465).map(([, y]) => y - 34)) + 2 /* (ROOF_SOLID keeps two to spare) */, `at ${x}: the backdrop is left out where the roof does not reach`);
    }
  }));
});

test('the shut roof hides what is behind it down to where its underside begins, and the backdrop is told so; not once noon lifts it (ENG-LIGHT)', () => {
  toy(PULL_TOY, 'normal', (t) => {
    const { q, e } = t, v = e.pieceHost.view, y = q.coversTo(e.pieceHost)!;
    assert.ok(Number.isFinite(y));
    // (its picture stands 420 high, its foot 34 under the line; its solid part ends 126 over its foot)
    const line = Math.min(...(q as unknown as { roof: Array<{ a: number; b: number; y: number }> }).roof.filter((r) => r.b > v.x && r.a < v.x + v.w).map((r) => r.y));
    assert.equal(ROOF_FRAMES.canopy.h, 420);
    assert.ok(y <= line + 34 - 126, `${y} by ${line}`);
    (q as unknown as { warm: number }).warm = 0.2;
    assert.equal(q.coversTo(e.pieceHost), undefined);
  });
});
