/**
 * HIS TWO HANDS (hands.ts, pieces/handsPiece.ts; ENG-W6LEAF), the rules by themselves and on the real engine and its toy (10-81):
 *   a thumb is a hand   down it holds, up it reaches; it goes where the thumb went; put back where it was, it has its old hold again
 *   BOTH THUMBS DOWN IS ALWAYS SAFE   from anywhere, whatever went before, a thousand times over
 *   both up             a breath, then he slides; a thumb catches him; never past his last ledge, never a heart
 *   the thunder         one hand: shaken down to the last ledge. Two: he holds. Just in time is in time; Easy counts longer
 *   the holds are live  one put in the wall while he hangs is there for a hand on its way; one taken from under a hand leaves him on the other
 *   one thumb alone     never up, never stuck
 *   the stage           he walks to the wall, two fingers take him to the top and the door; his thumbs come back to him there, and whenever he is taken from it
 *   the drawing         no gradient, filter or clip in a frame, and few pictures; no live stage has any of it
 */
import './headlessDom.ts';
import test from 'node:test';
import assert from 'node:assert/strict';
import { HANDS, HandsWall, HandThumbs, wallWays, type HandsWallRow, type HandsGlass, type HandsSay, type Side } from './hands.ts';
import { HANDS_FRAMES, paintHands, type HandsFrame } from './handsArt.ts';
import type { HandsPiece } from './pieces/handsPiece.ts';
import type { PieceHost, PieceLayer } from './stagePiece.types.ts';
import { RealPlay, withFixtureConfig } from './realPlay.ts';
import { DIRECT_LEVELS } from './direct/registry.ts';
import { layDirect } from './direct/lay.ts';
import { CHOOSE_TOY, chooseRow, HANDS_TOUCH_TOY, HANDS_TOY, handsRow, handsToyLayout } from './direct/handsHarness.ts';
import { threadFixtureConfig, threadFixtureFor, threadFixtureLevel } from './threadFixtureStage.ts';
import { generateAllLevels } from './worldsData.ts';
import { setDifficulty } from './difficulty.ts';
import { climb, SCREENS, table, type Who } from '../../tools/difficulty/thumbHand.ts';

const DT = 1 / 30, calm = () => ({ ...handsRow(), strikes: [] });
const run = (w: HandsWall, s: number, each?: () => void): HandsSay[] => { const all: HandsSay[] = []; for (let i = 0; i < Math.round(s / DT); i++) { w.step(DT); all.push(...w.says.splice(0)); each?.(); } return all; };
const at = (w: HandsWall, s: Side) => w.hands[s].hold?.id ?? -1;
/** both down, then hand over hand by the thumbs' own way up, till both hold these */
const upTo = (w: HandsWall, l: number, r: number) => {
  w.press(0, 0, 0); w.press(1, 0, 0); run(w, 0.6);
  for (let k = 0; k < 20 && (at(w, 0) !== l || at(w, 1) !== r); k++) for (const [s, goal] of [[0, l], [1, r]] as const) {
    const me = w.hands[s].hold!, next = w.holds.filter((q) => q.id > me.id && q.id <= goal && (q.id % 2 === s) && w.reaches(s, q))[0];
    if (!next) continue;
    w.lift(s); run(w, 0.1); w.press(s, next.x - me.x, next.y - me.y); run(w, 0.45);
  }
  assert.deepEqual([at(w, 0), at(w, 1)], [l, r], 'he is where the test wants him');
};
const rng = (n: number) => () => (n = (n * 16807) % 2147483647) / 2147483647;

test('a thumb is a hand: one down and it holds, the other down and he hangs; one up and it reaches while he hangs from the other; it goes where the thumb went', () => {
  const w = new HandsWall(calm());
  assert.equal(w.state, 'stands');
  w.press(0, 0, 0); run(w, 0.5);
  assert.deepEqual([at(w, 0), at(w, 1), w.state], [0, -1, 'hangs']);
  w.press(1, 0, 0); run(w, 0.8);
  assert.deepEqual([at(w, 0), at(w, 1)], [0, 1]);
  assert.ok(w.y + HANDS.feet < w.row.foot - 4, 'off his feet');
  const mid = w.x;
  w.lift(0); run(w, 0.5);
  assert.deepEqual([w.hands[0].does, at(w, 1), w.state], ['out', 1, 'hangs']);
  assert.ok(w.x > mid + 15, 'his weight goes under the hand that holds');
  assert.ok(w.hands[0].y < w.holds[0].y - 20, 'and the free one feels its way up');
  w.press(0, -4, -90); run(w, 0.4);
  assert.equal(at(w, 0), 2, 'higher on the glass, higher on the wall');
  // (a child's short slide and a grown-up's long one mean the same hold)
  for (const far of [40, 90, 170]) { const q = new HandsWall(calm()); upTo(q, 2, 1); q.lift(1); q.press(1, 2, -far); run(q, 0.4); assert.equal(at(q, 1), 3, `${far} px up`); }
});

test('put back where it was, it takes its old hold again, and nothing is lost; so does one pointed where there is nothing', () => {
  const w = new HandsWall(calm());
  upTo(w, 2, 3);
  // (the last: far off to the right, where the wall is bare)
  for (const [dx, dy] of [[0, 0], [9, -14], [-20, 6], [160, 10]]) { w.lift(1); run(w, 0.3); w.press(1, dx, dy); run(w, 0.5); assert.equal(at(w, 1), 3, `${dx}, ${dy}: his old hold`); assert.equal(w.state, 'hangs'); }
});

test('pulled down, he pulls himself up, and reaches further for it; slid aside, he leans', () => {
  const w = new HandsWall(calm());
  upTo(w, 2, 3); run(w, 1);
  const y = w.y, x = w.x;
  w.slide(0, 0, 60); w.slide(1, 0, 60); run(w, 1);
  assert.ok(w.y < y - 40, `${y - w.y} px up`);
  w.slide(0, 24, 0); w.slide(1, 24, 0); run(w, 1);
  assert.ok(w.x > x + 12);
});

test('both up: a breath, then he slides, a thumb catches him; else he is down on his last ledge, and never past it', () => {
  for (const easy of [false, true]) {
    const w = new HandsWall(calm(), easy);
    upTo(w, 10, 11);
    w.lift(0); w.lift(1);
    const is: () => string = () => w.state;
    const free = easy ? HANDS.easyBreath : HANDS.breath;
    run(w, free - 0.08); assert.equal(is(), 'hangs', 'a breath');
    const says = run(w, 0.3); assert.ok(says.includes('slide') && is() === 'slides');
    w.press(0, 0, 0); assert.ok(run(w, 0.4).includes('caught'));
    assert.ok(w.hands[0].hold && is() === 'hangs', 'one thumb is enough');
    w.lift(0); run(w, 4);
    assert.equal(is(), 'stands');
    assert.equal(w.ledge, w.row.ledges![0], 'the ledge on the way, once he has been over it');
    assert.ok(Math.abs(w.y + HANDS.feet - w.ledge) < 1);
  }
});

test('BOTH THUMBS DOWN IS ALWAYS SAFE: whatever his thumbs did before, both down and both his hands have hold, and no thunder moves him', () => {
  for (let seed = 1; seed <= 400; seed++) {
    const r = rng(seed * 7717), w = new HandsWall(handsRow(), seed % 2 === 0), down = [false, false];
    for (let t = 0; t < 3 + r() * 14; t += DT) {
      for (const s of [0, 1] as const) if (r() < 0.09) { if (down[s]) w.lift(s); else w.press(s, (r() - 0.5) * 160, -r() * 190 + 40); down[s] = !down[s]; } else if (down[s] && r() < 0.2) w.slide(s, (r() - 0.5) * 80, (r() - 0.4) * 90);
      w.step(DT); w.says.length = 0;
      assert.ok([w.x, w.y, ...w.hands.flatMap((h) => [h.x, h.y])].every(Number.isFinite), `seed ${seed}: a number is lost`);
      assert.ok(w.y + HANDS.feet <= w.ledge + 1, `seed ${seed}: under his ledge`);
    }
    if (w.state === 'climbs' || w.state === 'over') continue;
    for (const s of [0, 1] as const) if (!down[s]) w.press(s, 0, 0);
    run(w, 1.8);
    if ((w.state as string) === 'climbs' || (w.state as string) === 'over') continue;
    assert.ok(w.safe && w.hands.every((h) => h.hold), `seed ${seed}: both down, and ${w.hands.map((h) => h.does)} (${w.state})`);
    const shakes = w.shakes, y = w.y;
    run(w, 5);
    assert.ok(w.safe && w.shakes === shakes && Math.abs(w.y - y) < 60, `seed ${seed}: and it stays so`);
  }
});

test('the thunder: a flash, a count, the boom. One hand, and he is shaken down to his last ledge; two, and he holds; just in time is in time; Easy counts longer', () => {
  const flashed = (easy = false) => { const w = new HandsWall(handsRow(), easy); upTo(w, 4, 5); assert.ok(!Number.isNaN(w.flash), 'the first flash, as he is over the ledge'); return w; };
  const after = handsRow().strikes![0].after;
  { const w = flashed(); const left = w.boom - w.flash; const says = run(w, left + HANDS.roll + 0.2); assert.ok(says.includes('boom') && says.includes('held') && !says.includes('shaken')); assert.equal(w.shakes, 0); }
  { const w = flashed(); w.lift(0); const says = run(w, w.boom - w.flash + 0.4); assert.ok(says.includes('shaken')); assert.equal(w.state, 'falls'); assert.ok(run(w, 1).includes('ledge')); assert.equal(w.ledge, w.row.foot, 'he had not been up on the ledge yet'); run(w, 1); assert.equal(at(w, 1), 1, 'the thumb that stayed down has hold again'); }
  // (his thumb a moment after the boom: he is still in time)
  { const w = flashed(); w.lift(0); run(w, w.boom - w.flash + 0.1); assert.ok(w.rolls); w.press(0, 0, 0); const says = run(w, HANDS.roll + 0.2); assert.ok(says.includes('held') && !says.includes('shaken'), says.join(' ')); }
  // (it rolls: a hand let go before it is over is let go too soon)
  { const w = flashed(); run(w, w.boom - w.flash + 0.3); assert.ok(w.rolls); w.lift(0); assert.ok(run(w, 0.3).includes('shaken')); }
  assert.ok(Math.abs(flashed(true).boom - after * HANDS.easy) < 1e-9);
  // (each count is shorter than the one before; under a second is no time for a child's thumbs)
  const counts = handsRow().strikes!.map((q) => q.after);
  assert.ok(counts.every((c, i) => c >= 1 && (!i || c < counts[i - 1])));
});

test('the holds are a live list: one put in the wall while he hangs is there for a hand on its way; one gone from under a hand leaves him on the other; a hand out says where it is going', () => {
  const w = new HandsWall(calm());
  upTo(w, 2, 3);
  assert.equal(w.aimOf(1), null, 'a hand that holds is going nowhere');
  w.lift(1); run(w, 0.5);
  const aim = w.aimOf(1)!;
  assert.ok(aim.out > 0.4 && aim.y < w.holds[3].y - 40);
  // (nothing there, his thumb down on it; and as his hand is on its way, there it is)
  w.press(1, 70, -46); w.step(DT);
  const fork = w.add({ x: w.holds[3].x + 60, y: w.holds[3].y - 40 });
  run(w, 0.5);
  assert.equal(at(w, 1), fork.id, 'it looks as it gets there');
  // (out from under him)
  w.drop(fork.id); w.step(DT);
  assert.ok(w.says.includes('gone')); w.says.length = 0;
  run(w, 0.5);
  assert.equal(w.state, 'hangs'); assert.equal(at(w, 0), 2);
  assert.ok(w.hands[1].hold, 'his thumb is still down: that hand finds the nearest');
  // (good for one breath)
  const pin = w.add({ x: w.row.x + 40, y: w.holds[2].y - 70, life: 0.8 });
  w.lift(1); w.pressAt(1, pin.x, pin.y); run(w, 0.5); assert.equal(at(w, 1), pin.id);
  run(w, 1); assert.ok(!w.holds.some((h) => h.id === pin.id)); assert.equal(w.state, 'hangs');
});

test('one thumb alone never gets him up, and never leaves him stuck: every time he is back on his feet, and there he may walk away', () => {
  for (let i = 0; i < 12; i++) for (const [, sw, sh] of SCREENS) { const o = climb('one', 'rest', sw, sh, i * 31 + 7, false); assert.equal(o.up, false); }
  const w = new HandsWall(calm()), g: HandsGlass = { w: 390, h: 844, zoom: 0.89, x: 0, y: 0 }, th = new HandThumbs(w, () => g);
  th.down(1, 90, 680); run(w, 0.5); th.up(1); run(w, 2);
  assert.equal(w.state, 'stands');
  th.down(1, 90, 680); th.move(1, 160, 684);
  assert.equal(th.leave, 1, 'slid along the ground: he walks off');
});

test('the glass: the half it comes down on says which hand; a second finger there is the other hand; a pause lets nobody fall', () => {
  const w = new HandsWall(calm()), g: HandsGlass = { w: 390, h: 844, zoom: 0.89, x: 0, y: 0 }, th = new HandThumbs(w, () => g);
  th.down(7, 60, 700); th.down(9, 150, 700); run(w, 0.6);
  assert.deepEqual([at(w, 0), at(w, 1)], [0, 1], 'both thumbs on the left half are still two hands');
  th.reset(); run(w, 3);
  assert.ok(w.safe, 'every input dropped: his hands hold on till a thumb comes back');
  th.down(11, 70, 690); th.down(12, 300, 690); run(w, 0.3); assert.ok(w.safe);
  th.up(12); run(w, 0.2); assert.equal(w.hands[1].does, 'out');
});

test('made-up thumbs, on four screens: at rest under him they climb it, a child\'s too, and never lie over his face; a thumb on the hold itself asks more of a small hand', () => {
  const rows = table(40, ['rest'], false, handsRow(), ['ordinary', 'child', 'late', 'slips']);
  for (const q of rows) { assert.equal(q.up, 100, `${q.screen} ${q.who}`); assert.ok((q.overFace as number) <= 3, `${q.screen} ${q.who}: ${q.overFace} in a hundred over his face`); }
  const child = (way: 'rest' | 'touch') => table(40, [way], false, handsRow(), ['child']).reduce((a, q) => a + (q.right as number), 0) / 4;
  assert.ok(child('rest') > child('touch') + 20, `the hold he meant: at rest ${child('rest')}, on the hold ${child('touch')} in a hundred`);
});

const bare = (...holds: HandsWallRow['holds']): HandsWallRow => ({ x: 500, foot: 2000, top: 1500, holds });
test('a wet hold is good for one breath, then that hand slips off it and he hangs from the other; Easy longer; his thumb still down, it finds a dry one', () => {
  for (const easy of [false, true]) {
    const w = new HandsWall(bare({ x: 450, y: 1848 }, { x: 550, y: 1848 }, { x: 450, y: 1740, wet: 1 }), easy);
    w.press(0, 0, 0); w.press(1, 0, 0); run(w, 0.6); w.lift(0); run(w, 0.1); w.press(0, 0, -100); run(w, 0.3);
    assert.equal(at(w, 0), 2);
    run(w, (easy ? HANDS.easyWet : 1) - 0.4); assert.equal(at(w, 0), 2, 'its breath');
    const says = run(w, 0.5); assert.ok(says.includes('slip')); assert.equal(w.state, 'hangs'); assert.equal(at(w, 1), 1);
    run(w, 0.3); assert.equal(at(w, 0), 0, 'back on the dry one');
    // (and it can be had again)
    run(w, HANDS.slick); w.lift(0); w.press(0, 0, -100); run(w, 0.3); assert.equal(at(w, 0), 2);
  }
});
test('no arm goes across the other: a hold past his other hand is only for that one; and one too far is in reach as he pulls himself up', () => {
  const w = new HandsWall(bare({ x: 450, y: 1848 }, { x: 550, y: 1848 }, { x: 620, y: 1760 }, { x: 470, y: 1628 }));
  w.press(0, 0, 0); w.press(1, 0, 0); run(w, 0.8);
  assert.ok(!w.reaches(0, w.holds[2]) && w.reaches(1, w.holds[2]));
  assert.ok(!w.reaches(0, w.holds[3]), 'too far');
  w.slide(1, 0, HANDS.pull); run(w, 0.4); w.lift(0); run(w, 0.2); w.press(0, 10, -200); run(w, 0.4);
  assert.equal(at(w, 0), 3);
});
test('a wall is right when he can get up it, and never has to have both hands on wet holds; each way it can be wrong is said in words, and a level with such a wall is not laid', () => {
  for (const row of [handsRow(), chooseRow()]) assert.deepEqual(wallWays(row).faults, []);
  assert.deepEqual(wallWays(handsRow(), false).faults, [], 'the first wall never needs the pull');
  assert.ok(wallWays(chooseRow(), false).faults.length, 'the second does');
  const bad: Array<[RegExp, HandsWallRow]> = [
    [/nobody gets from its foot to its lip/, { ...handsRow(), holds: handsRow().holds.filter((_, i) => i < 5 || i > 8) }],
    [/both his hands on wet holds at once/, { ...chooseRow(), holds: chooseRow().holds.map((h) => (h.y < chooseRow().foot - 1300 && h.y > chooseRow().foot - 2000 ? { ...h, wet: 1.4 } : h)) }],
    [/is good for 0\.3 s: 0\.8 to 2/, { ...chooseRow(), holds: chooseRow().holds.map((h) => (h.wet ? { ...h, wet: 0.3 } : h)) }],
    [/under 60 px apart/, { ...handsRow(), holds: [...handsRow().holds, { x: handsRow().x + 70, y: handsRow().foot - 420 }] }],
  ];
  for (const [words, row] of bad) assert.match(wallWays(row).faults.join('; '), words);
  setDifficulty('normal');
  assert.throws(() => layDirect(threadFixtureLevel(CHOOSE_TOY), handsToyLayout('normal', 'rest', bad[0][1]), 'normal'), /nobody gets from its foot/);
});
test('THE SECOND WALL IS FOR CHOOSING: a child\'s thumbs get up it on every screen, in about half a minute; left, right, left, right never does, though it gets up the first', () => {
  const on = (row: HandsWallRow, who: Who) => SCREENS.flatMap(([, w, h]) => Array.from({ length: 12 }, (_, i) => climb(who, 'rest', w, h, i * 7919 + 13, false, row)));
  const child = on(chooseRow(), 'child');
  assert.ok(child.every((o) => o.up), `${child.filter((o) => o.up).length} of ${child.length}`);
  const secs = child.map((o) => o.time).sort((a, b) => a - b)[child.length >> 1];
  assert.ok(secs > 20 && secs < 40, `${secs} s`);
  assert.ok(on(handsRow(), 'taps').every((o) => o.up), 'the first wall: tapping is enough');
  assert.equal(on(chooseRow(), 'taps').filter((o) => o.up).length, 0);
  const pulls = on(chooseRow(), 'tapsPulling').filter((o) => o.up).length;
  assert.ok(pulls <= 7, `and one who pulls every time but never looks: ${pulls} of 48`);
});

interface Eng { pieces: Array<{ kind: string }>; pieceHost: PieceHost; camera: { x: number; y: number; viewportWidth: number; viewportHeight: number }; zoom: number; stop(): void }
const stage = <T>(fn: (r: RealPlay, e: Eng, q: HandsPiece) => T): T => {
  setDifficulty('normal');
  DIRECT_LEVELS[HANDS_TOY] = { id: HANDS_TOY, layouts: [{ normal: handsToyLayout('normal'), easy: handsToyLayout('easy') }] };
  try { return withFixtureConfig(threadFixtureLevel(HANDS_TOY), () => { const r = new RealPlay(HANDS_TOY, 1), e = r.e as unknown as Eng; Object.assign(e.camera, { viewportWidth: 438, viewportHeight: 948 }); e.zoom = 0.89; return fn(r, e, e.pieces.find((k) => k.kind === 'hands') as unknown as HandsPiece); }); } finally { delete DIRECT_LEVELS[HANDS_TOY]; }
};
const thumbsOf = (r: RealPlay) => (r.input as unknown as { thumbs: HandThumbs | null }).thumbs;
const walkTo = (r: RealPlay, q: HandsPiece) => { for (let i = 0; i < 240 && !q.on; i++) r.frame({ right: true }); assert.ok(q.on && thumbsOf(r) === q.thumbs, 'at the wall his thumbs are his hands'); };
/** two fingers up the wall: each lifted, put down as much higher as its next hold is */
const fingers = (r: RealPlay, q: HandsPiece, most = 60) => {
  const th = q.thumbs, w = q.wall, pos = [{ x: 90, y: 680 }, { x: 300, y: 680 }];
  th.down(1, pos[0].x, pos[0].y); th.down(2, pos[1].x, pos[1].y);
  for (let i = 0; i < 20; i++) r.frame({});
  for (let k = 0; k < most && q.on && w.state !== 'climbs'; k++) {
    if (!Number.isNaN(w.flash) || w.rolls) { for (let i = 0; i < 10; i++) r.frame({}); continue; }
    const s: Side = w.hands[0].y >= w.hands[1].y ? 0 : 1, me = w.hands[s].hold;
    if (!me) { r.frame({}); continue; }
    th.up(s + 1); r.frame({}); const next = w.offers(s)[0]; r.frame({});
    if (next) { pos[s].x += ((next.x - me.x) * 0.89) / 2.1; pos[s].y += ((next.y - me.y) * 0.89) / 2.1; }
    th.down(s + 1, pos[s].x, pos[s].y);
    for (let i = 0; i < 12; i++) r.frame({});
    for (let i = 0; i < 4; i++) { pos[s].x += ((s ? 300 : 90) - pos[s].x) * 0.6; pos[s].y += (680 - pos[s].y) * 0.6; th.move(s + 1, pos[s].x, pos[s].y); r.frame({}); }
  }
};
test('the stage: he walks to the wall, two fingers take him up it, his thumbs come back to him on top, and he walks to the door', () => {
  stage((r, _e, q) => {
    walkTo(r, q); fingers(r, q);
    for (let i = 0; i < 60 && q.on; i++) r.frame({});
    assert.ok(!q.on && q.wall.state === 'over' && thumbsOf(r) === null, `${q.wall.state}`);
    assert.ok(Math.abs(r.p.y - q.row.top) < 4 && !r.died);
    for (let i = 0; i < 300 && r.p.x < r.stage.exitTotemX - 20; i++) r.frame({ right: true });
    assert.ok(r.p.x >= r.stage.exitTotemX - 40, 'at the door');
  });
});
test('his thumbs always come back: as he slides one off along the ground, as he is put back, and as the stage is left', () => {
  stage((r, _e, q) => {
    walkTo(r, q); q.thumbs.down(1, 200, 600); q.thumbs.move(1, 100, 604); r.frame({});
    assert.ok(!q.on && thumbsOf(r) === null);
    for (let i = 0; i < 40; i++) r.frame({ left: true });
    walkTo(r, q); q.respawn((r.e as unknown as Eng).pieceHost); assert.ok(!q.on && thumbsOf(r) === null);
  });
  stage((r, e, q) => { walkTo(r, q); e.stop(); assert.equal(thumbsOf(r), null); });
});
test('it draws with no gradient, filter or clip in a frame, and few pictures; every picture paints; no live stage and no player\'s link has any of it', () => {
  const real = document.createElement, never = new Set(['createLinearGradient', 'createRadialGradient', 'createPattern', 'clip', 'getImageData', 'putImageData', 'fill', 'stroke']);
  const canvas = (): HTMLCanvasElement => { const c = { width: 0, height: 0 } as Record<string, unknown>, g: object = new Proxy({}, { get: (_t, k) => (k === 'createImageData' ? (w: number, h: number) => ({ data: new Uint8ClampedArray(w * h * 4) }) : () => ({ addColorStop: () => {} })), set: () => true }); c.getContext = () => g; return c as unknown as HTMLCanvasElement; };
  (document as { createElement: unknown }).createElement = canvas;
  try {
    for (const n of Object.keys(HANDS_FRAMES) as HandsFrame[]) for (let i = 0; i < HANDS_FRAMES[n].n; i++) assert.doesNotThrow(() => paintHands(n, i, canvas().getContext('2d')!), n);
    stage((r, e, q) => {
      walkTo(r, q);
      let images = 0, most = 0;
      const ctx = new Proxy({ globalAlpha: 1 } as Record<string, unknown>, {
        get: (o, k) => (k in o ? o[k as string] : (...a: unknown[]) => { if (never.has(String(k))) throw new Error(`${String(k)} in a frame`); a.forEach((v) => { if (typeof v === 'number' && !Number.isFinite(v)) throw new TypeError(`${String(k)}(${a.join(', ')})`); }); if (k === 'drawImage') images++; return {}; }),
        set: (o, k, v) => { if (k === 'filter' || k === 'shadowBlur') throw new Error(`${String(k)} in a frame`); o[k as string] = v; return true; },
      }) as unknown as CanvasRenderingContext2D;
      const frame = r.frame.bind(r);
      r.frame = (pad) => { frame(pad); images = 0; for (const l of q.layers as PieceLayer[]) q.draw(ctx, l, e.pieceHost); q.drawHero(ctx, e.pieceHost); most = Math.max(most, images); };
      fingers(r, q);
      assert.ok(most > 8 && most <= 60, `${most} pictures in a frame at the most`);
    });
  } finally { (document as { createElement: unknown }).createElement = real; }
  assert.ok(!generateAllLevels().some((c) => c.id === HANDS_TOY || c.id === HANDS_TOUCH_TOY));
  for (const [word, id] of [['hands', HANDS_TOY], ['handstouch', HANDS_TOUCH_TOY], ['handschoose', CHOOSE_TOY]] as const) { assert.equal(threadFixtureConfig(word), null); assert.equal(threadFixtureFor(id), null); }
});
