/**
 * 4-9's piece 7, ONE WORLD 4 MOVE PER RING ON A TURNING WALL (toy 4-75 direct/spireMovesHarness.ts; ENG-49B):
 *   - the projecting context (spire/spireCtx.ts): the game's own draw code drawn round, each call at its own world point, behind the rock
 *     skipped, a path's point held at the edge; one turn round, the same picture;
 *   - the kind table (spire/spireKinds.ts): the level check refuses a kind laid on a spire that it cannot draw round (the plant: a moving
 *     platform and a creature);
 *   - the bots: every bot, every setting it plays, climbs the toy ring by ring on the game's own InputEngine, making each move (the
 *     crumbling steps, the vine band, the climbs, the gust lane, the frond, the glide ledge), with no rescue.
 */
import test from 'node:test';
import assert from 'node:assert/strict';
import './headlessDom.ts';
import { RealPlay, withFixtureConfig } from './realPlay.ts';
import { DIRECT_LEVELS } from './direct/registry.ts';
import { buildThreadFixtureStage, threadFixtureLevel } from './threadFixtureStage.ts';
import { setDifficulty } from './difficulty.ts';
import { validateStage } from './levelCheck.ts';
import { SpireCtx } from './spire/spireCtx.ts';
import { LEDGE_LOOK, LIP, SPIRE_TILT, stampLedge } from './spire/spireArt.ts';
import { lessonDotLine } from './lessons.ts';
import { dotText } from './dotLines.ts';
import { spireKindFaults } from './spire/spireKinds.ts';
import { circ } from './spire/spire.ts';
import { glideGap, MOVES_ROW, ringStart, ringY, SPIRE_MOVES_TOY, spireMovesLayout, spireMovesSpec } from './direct/spireMovesHarness.ts';
import { firstTimer } from '../../tools/inspect/firsttimer.ts';
import { CAST_BOTS } from '../../tools/inspect/castBots.ts';
import type { GeneratedStage } from './stageGenerator.ts';
import type { Platform } from './types.ts';

type S = 'normal' | 'easy';
const SP = spireMovesSpec(), C = circ(SP);

/** a canvas that only records the transform each placing call was made under */
function recorder() {
  const calls: Array<{ op: string; t: number[]; /** a picture's place under it: x, y, w, h */ at?: number[] }> = [];
  let t = [1, 0, 0, 1, 0, 0];
  const ctx = {
    save() {}, restore() {}, setTransform(a: number, b: number, c: number, d: number, e: number, f: number) { t = [a, b, c, d, e, f]; },
    drawImage(_i: unknown, ...a: number[]) { calls.push({ op: 'drawImage', t, at: a.length === 8 ? a.slice(4) : a }); }, fillRect() { calls.push({ op: 'fillRect', t }); },
    fillText() { calls.push({ op: 'fillText', t }); }, strokeText() { calls.push({ op: 'strokeText', t }); },
    moveTo(x: number, y: number) { calls.push({ op: `moveTo ${x},${y}`, t }); }, lineTo(x: number, y: number) { calls.push({ op: `lineTo ${x},${y}`, t }); },
  } as unknown as CanvasRenderingContext2D;
  return { ctx, calls };
}
/** where a local point lands on the screen (device px) under a recorded transform */
const place = (t: number[], x: number, y: number) => [t[0] * x + t[2] * y + t[4], t[1] * x + t[3] * y + t[5]];

test('the projecting context: each call drawn at its own point round the spire; behind the rock skipped; a path point held at the edge; one turn on, the same', () => {
  const k = 2, axis = 206, camY = 0;
  for (const centre of [5000, 5000 + C]) {
    const { ctx, calls } = recorder();
    const sc = new SpireCtx();
    const w = sc.begin(ctx, SP, { centre, camX: centre - axis, camY, axis, k });
    // an image 40 px wide, its middle half a radian to the right of the front: placed at the axis + R sin(0.5), narrowed by cos(0.5)
    const a = 0.5, x = centre + a * SP.r;
    w.drawImage({ width: 40, height: 20 } as unknown as CanvasImageSource, x - 20, 100, 40, 20);
    const [sx] = place(calls[0].t, x, 110);
    assert.ok(Math.abs(sx - k * (axis + SP.r * Math.sin(a))) < 1e-6, `placed at ${sx}`);
    assert.ok(Math.abs(calls[0].t[0] - k * Math.cos(a)) < 1e-9, 'narrowed by cos');
    // one behind the rock is not drawn
    w.fillRect(centre + 2 * SP.r - 5, 100, 10, 10);
    assert.equal(calls.length, 1);
    assert.equal(sc.behind, 1);
    // a path point behind is held at the edge
    w.translate(centre, 0);
    w.moveTo(3 * SP.r, 50);
    const [ex] = place(calls[1].t, 3 * SP.r, 50);
    assert.ok(Math.abs(ex - k * (axis + SP.r)) < 1e-6, `held at the edge (${ex})`);
    sc.end();
  }
  // (one turn on, the camera one turn on: the same transforms; asserted above by placing in both)
});

/** how far a foot drawn through the ledge pass is from the ledge's drawn top under it, in every device px it covers (+ = into the ledge's top
 *  band, - = over it, floating): a picture `w` px wide standing at x (its foot at `floor`), as its slices land (spireCtx.ts round; one placed
 *  whole is one slice), against the ledge's own slices as they land (spireArt.ts stampLedge), and how wide it is drawn */
function footGaps(sc: SpireCtx, x: number, w: number, floor: number, k: number, axis: number, centre: number, camY: number): { gaps: number[]; x0: number; x1: number } {
  const foot = recorder(), ledge = recorder();
  const p = sc.begin(foot.ctx, SP, { centre, camX: centre - axis, camY, axis, k, out: SP.depth });
  p.drawImage({ width: w, height: 100 } as unknown as CanvasImageSource, x - w / 2, floor - 100, w, 100);
  sc.end();
  // (the ledge all the way round under it, its walking line LIP.top under its picture's top)
  stampLedge(ledge.ctx, SP, { centre, camY, axis, vw: 2 * axis, vh: 952, k }, { width: 576, height: 92 } as unknown as ImageBitmap, { x: centre - 2 * C, y: floor, width: 4 * C }, false, 0, 0, 0, 0);
  const lands = (c: { t: number[]; at?: number[] }, row: number) => ({ x0: c.t[4] + c.t[0] * c.at![0], x1: c.t[4] + c.t[0] * (c.at![0] + c.at![2]), y: (X: number) => c.t[5] + (c.t[1] * (X - c.t[4])) / c.t[0] + c.t[3] * row });
  const feet = foot.calls.map((c) => lands(c, c.at![1] + c.at![3])), tops = ledge.calls.map((c) => lands(c, LIP.top * k)), gaps: number[] = [];
  for (const f of feet) for (let q = Math.floor(f.x0); q < Math.ceil(f.x1); q++) {
    // (a px past the ledge's drawn edge stands on nothing drawn: not judged)
    const X = q + 0.5, top = tops.find((l) => X >= l.x0 && X <= l.x1);
    if (top) gaps.push(f.y(X) - top.y(X));
  }
  return { gaps, x0: Math.min(...feet.map((f) => f.x0)), x1: Math.max(...feet.map((f) => f.x1)) };
}

test('what stands on a ledge has its foot on the ledge\'s drawn top at its own point of the round: at the front, half way and at the rim (the exit\'s gate, 120 px wide)', () => {
  const k = 2, axis = 206, camY = 0, centre = 5000, floor = 400, sc = new SpireCtx();
  for (const [where, a] of [['the front', 0], ['half way', Math.PI / 4], ['the rim', 1.25]] as const) {
    const { gaps, x0, x1 } = footGaps(sc, centre + a * SP.r, 120, floor, k, axis, centre, camY);
    assert.ok(gaps.length >= 60, `${where}: judged in ${gaps.length} px`);
    // (and it is as wide as the arc it stands on, seen from where he is; past the spire's edge it is cut off there)
    const R = SP.r + SP.depth, X = (q: number) => k * (axis + R * Math.sin(Math.min(Math.PI / 2, q))), half = 60 / SP.r;
    assert.ok(Math.abs(x0 - X(a - half)) <= 1 && Math.abs(x1 - X(a + half)) <= 1, `${where}: drawn ${x0}..${x1}, its arc ${X(a - half)}..${X(a + half)}`);
    // (never over the top; into its top band (LEDGE_FACE.top, 9 world px) at most: the round's own bow under a wide foot)
    for (const g of gaps) assert.ok(g >= -1 && g <= 9 * k, `${where}: the foot ${g.toFixed(1)} px from the ledge's top in one px of ${gaps.length} (${Math.min(...gaps).toFixed(2)} to ${Math.max(...gaps).toFixed(2)})`);
    console.log(`# ${where}: ${Math.min(...gaps).toFixed(2)} to ${Math.max(...gaps).toFixed(2)} px over ${gaps.length} px`);
  }
});

test('words stay level round the spire: "Touch the door!" is placed at its turned point but drawn with no slope, where a picture beside it slopes; toward the rim, where what they speak of has turned away, they are not drawn', () => {
  const k = 2, axis = 206, camY = 0, centre = 5000;
  for (const a of [Math.PI / 4, 1.25]) {
    const { ctx, calls } = recorder();
    const sc = new SpireCtx();
    const w = sc.begin(ctx, SP, { centre, camX: centre - axis, camY, axis, k, out: SP.depth });
    const x = centre + a * SP.r;
    w.drawImage({ width: 120, height: 100 } as unknown as CanvasImageSource, x - 60, 300, 120, 100);
    w.strokeText('Touch the door!', x, 250);
    w.fillText('Touch the door!', x, 250);
    sc.end();
    // (the picture is laid round in slices: the one its middle column is in)
    const mid = k * (axis + (SP.r + SP.depth) * Math.sin(a)), pics = calls.filter((c) => c.op === 'drawImage'), [st, ft] = calls.filter((c) => c.op !== 'drawImage');
    // (at the rim the words are gone, so none leans there: ENG-SPIREFOOT 2, "Touch the door!" hung in the sky beside the tower)
    if (a > 1) { assert.equal(st, undefined, `a = ${a.toFixed(2)}: words drawn where their thing has turned away`); assert.ok(pics.length > 0); continue; }
    const img = pics.find((c) => place(c.t, c.at![0], 0)[0] <= mid + 0.5 && place(c.t, c.at![0] + c.at![2], 0)[0] >= mid - 0.5)!;
    const slope = img.t[1] / img.t[0];
    assert.ok(Math.abs(slope) > 0.1, `a = ${a.toFixed(2)}: the picture slopes (${slope.toFixed(3)})`);
    for (const c of [st, ft]) {
      assert.equal(c.t[1], 0, `a = ${a.toFixed(2)}: ${c.op} drawn with no slope (b ${c.t[1].toFixed(3)}: ${(Math.atan2(c.t[1], c.t[0]) * 180 / Math.PI).toFixed(1)} degrees)`);
      assert.equal(c.t[3], k, `${c.op}: its height unchanged`);
      // (placed at its turned point: the same place as the picture's middle column, at its own height)
      const [sx] = place(c.t, x, 250);
      assert.ok(Math.abs(sx - mid) < 1e-6, `${c.op}: at the turned point (${sx.toFixed(2)} vs ${mid.toFixed(2)})`);
    }
  }
});

for (const s of ['normal', 'easy'] as const) {
  test(`${s}: the moves toy passes the level check, every thing on it is a kind the spire draws round`, () => {
    setDifficulty(s);
    const st = buildThreadFixtureStage(threadFixtureLevel(SPIRE_MOVES_TOY), s);
    assert.ok(st.spire, 'the stage carries its spire (laid by its layout)');
    assert.deepEqual(spireKindFaults(st), []);
    assert.deepEqual(validateStage(st).errors, []);
    setDifficulty('normal');
  });
}

test('PLANT: a moving platform and a creature laid on the spire: the kind table names both, and the level check refuses the stage', () => {
  setDifficulty('normal');
  const st = buildThreadFixtureStage(threadFixtureLevel(SPIRE_MOVES_TOY), 'normal');
  const mover = { ...st.platforms[1], id: 99001, type: 'moving' } as Platform;
  const planted = { ...st, platforms: [...st.platforms, mover], enemies: [...st.enemies, { ...(st.enemies[0] ?? {}), id: 99002, type: 'snake', x: 1500, y: 1200, width: 40, height: 20 }] } as GeneratedStage;
  const faults = spireKindFaults(planted);
  assert.equal(faults.length, 2, faults.join(' | '));
  assert.ok(faults[0].includes('moving') && faults[1].includes('snake'), faults.join(' | '));
  const errs = validateStage(planted).errors.filter((e) => e.startsWith('on the turning spire'));
  assert.equal(errs.length, 2, errs.join(' | '));
  console.log(`# planted: "${errs[0]}" / "${errs[1]}"`);
});

// THE BOTS: every bot climbs the toy, ring by ring, making each move
for (const [name, by] of Object.entries(CAST_BOTS)) for (const [setting, who] of Object.entries(by)) {
  test(`the bots: ${name} ${setting} climbs the moves toy ring by ring, making each move, with no rescue`, () => {
    setDifficulty(setting as S);
    DIRECT_LEVELS[SPIRE_MOVES_TOY] = { id: SPIRE_MOVES_TOY, layouts: [{ normal: spireMovesLayout('normal'), easy: spireMovesLayout('easy') }] };
    try {
      const did = { crumble: false, rope: false, climb: 0, gust: false, frond: false, glide: false };
      const g = glideGap(setting as S), S2 = ringStart(2);
      let lastClimb = false;
      const r = withFixtureConfig(threadFixtureLevel(SPIRE_MOVES_TOY), () => firstTimer(SPIRE_MOVES_TOY, 1, who!, {
        cap: 240, realInput: true,
        onFrame: (sim: RealPlay) => {
          const p = sim.p, e = sim.e as unknown as { platforms: Platform[]; glide: { on: boolean }; ropes: unknown[]; w4?: { frondDone?: (i: number) => boolean } };
          if (p.grounded && e.platforms.some((q) => q.type === 'fragile' && Math.abs(q.y - p.y) < 2 && p.x >= q.x - 4 && p.x <= q.x + q.width + 4)) did.crumble = true;
          if (p.hanging) did.rope = true;
          if (p.climbing && !lastClimb) did.climb++;
          lastClimb = !!p.climbing;
          if (Math.abs(p.y - ringY(2)) < 2 && p.x > S2 + MOVES_ROW.gust.x0 && p.x < S2 + MOVES_ROW.gust.x1) did.gust = true;
          if (p.grounded && Math.abs(p.y - ringY(3)) < 2 && p.x > ringStart(3) + MOVES_ROW.frond.edge + 20 && p.x < ringStart(3) + MOVES_ROW.frond.edge + MOVES_ROW.frond.gap - 20) did.frond = true;
          if (e.glide.on && p.x > g.x0 && p.x < g.x1 && p.y < g.y + 80) did.glide = true;
        },
      }));
      assert.equal(r.end, 'shrine', `${name} ${setting}: ended ${r.end} at ${r.time} s (${JSON.stringify(did)}; stuck ${JSON.stringify(r.stuck).slice(0, 400)})`);
      assert.deepEqual(r.stuck.filter((q) => (q as { rescued?: boolean }).rescued), [], `${name} ${setting}: rescued`);
      assert.deepEqual(did, { crumble: true, rope: true, climb: did.climb, gust: true, frond: true, glide: true }, `${name} ${setting}: the moves made`);
      assert.ok(did.climb >= 3, `${name} ${setting}: ${did.climb} climbs`);
      console.log(`# ${name} ${setting}: the exit at ${r.time} s; every move made (${did.climb} climbs)`);
    } finally {
      delete DIRECT_LEVELS[SPIRE_MOVES_TOY];
      setDifficulty('normal');
    }
  });
}

// THE WORDS (the lead's, 12-19): a crumbling ledge in the spire's stone look says its look's own tip; a stage drawn in any other look keeps
// the crumble lesson's own words (the branch's)
test('the crumble tip follows the look: on the spire\'s stone, "Cracked ledges fall. Keep moving!"; on a branch stage, the lesson\'s own', () => {
  inMoves('normal', (make) => {
    make();
    assert.equal(lessonDotLine('crumble', 'screen')?.text, 'Cracked ledges fall. Keep moving!');
    assert.equal(dotText(LEDGE_LOOK.crumbleTip), 'Cracked ledges fall. Keep moving!');
  });
  // (and the way up is a ladder there, with what the lesson says next after it; the lead's words, 12-22)
  inMoves('normal', (make) => {
    make();
    const l = lessonDotLine('climb', 'screen')!;
    assert.deepEqual([l.text, l.next?.text], ['Flick up by the ladder to grab on.', 'Slide your thumb up to climb.']);
    assert.equal(lessonDotLine('climb', 'pad')?.text, 'Jump at the ladder, hold Pad up.');
  });
  // (a stage of the game with crumbling branches, no spire: the engine puts the lesson's own words back as it starts)
  new RealPlay('1-5', 1);
  assert.equal(lessonDotLine('crumble', 'screen')?.text, "Shaky branches drop. Don't stop on them!");
  assert.equal(lessonDotLine('climb', 'screen')?.text, 'Flick up into the trunk to grab it.');
  assert.equal(lessonDotLine('climb', 'pad')?.text, 'Jump at the trunk, hold Pad up.');
});

function inMoves<R>(s: S, fn: (make: () => RealPlay) => R): R {
  setDifficulty(s);
  DIRECT_LEVELS[SPIRE_MOVES_TOY] = { id: SPIRE_MOVES_TOY, layouts: [{ normal: spireMovesLayout('normal'), easy: spireMovesLayout('easy') }] };
  try {
    return withFixtureConfig(threadFixtureLevel(SPIRE_MOVES_TOY), () => fn(() => new RealPlay(SPIRE_MOVES_TOY, 1)));
  } finally {
    delete DIRECT_LEVELS[SPIRE_MOVES_TOY];
    setDifficulty('normal');
  }
}
