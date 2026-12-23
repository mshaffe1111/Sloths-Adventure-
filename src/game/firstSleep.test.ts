/** THE FIRST SLEEP AND THE FIRST LETTING GO (8-1's beats 1 to 3; direct/walkHarness.ts firstToyLayout), on the real engine */
import './headlessDom.ts';
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { DT } from './realPlay.ts';
import { chairToy } from './direct/chairsToy.ts';
import { FIRST as K, FIRST_TOY, firstToyLayout } from './direct/walkHarness.ts';
import type { Setting } from './direct/lay.ts';
import { pickLesson, type LessonScene } from './lessons.ts';
import type { SleepPiece } from './pieces/sleepPiece.ts';
import { roadFlies } from './pieces/roadLook.ts';
import { sagAt, WALK } from './sleepWalk.ts';

function toy(s: Setting = 'normal') {
  const sim = chairToy(FIRST_TOY, firstToyLayout, s), e = sim.e as unknown as { pieces: Array<{ kind: string }>; revealUntil: number; input: { touchesDown: number; touchesBegun: number }; pieceHost: { say(t: string, who?: string): void } };
  const piece = e.pieces.find((q) => q.kind === 'sleep') as unknown as SleepPiece, said: string[] = [];
  e.pieceHost.say = (t, who) => { said.push(`${who}: ${t}`); };
  const until = (fn: () => boolean, cap: number, pad: () => object = () => ({})) => { const t0 = sim.t; while (!fn() && sim.t - t0 < cap) sim.frame(pad()); assert.ok(fn(), `not within ${cap} s: x ${Math.round(sim.p.x)}, y ${Math.round(sim.p.y)}, ${piece.runs.map((r) => r.phase)}`); };
  const down = () => { e.input.touchesDown = 1; e.input.touchesBegun++; }, off = () => { e.input.touchesDown = 0; };
  /** runs at the second gap under a thumb until he hangs on the flower */
  const hang = () => { piece.gripped = null; sim.p.grips = undefined; Object.assign(sim.p, { x: K.two - 160, y: 1000, vx: 0, vy: 0, grounded: true }); down(); until(() => !!piece.gripped, 4, () => ({ right: true })); };
  /** … and lets go of it */
  const second = () => { hang(); off(); };
  return { sim, e, piece, said, until, down, off, hang, second };
}

for (const s of ['normal', 'easy'] as const) test(`${s}: nobody touches anything: he sees the evening first, then sleeps, and wakes on the far side`, () => {
  const t = toy(s); let first = -1;
  t.until(() => t.sim.p.x > K.far1 && t.piece.runs[0].phase === 'awake', 18, () => { if (first < 0 && t.piece.runs[0].count > 0) first = t.sim.t; return {}; });
  assert.ok(first >= 2.4 && first < 2.8, `the bloom answers at ${first.toFixed(2)} s: the start card's opening takes the first`);
  assert.ok(t.sim.t < 17 && t.sim.p.grounded && Math.abs(t.sim.p.y - 1000) < 2, t.sim.t.toFixed(1));
  assert.deepEqual(t.said, []);
});

test('no tip may come in over it, from the first moment to the far side', () => {
  const t = toy(); let open = 0;
  t.until(() => t.sim.p.x > K.far1 && t.piece.runs[0].phase === 'awake', 18, () => { if (t.sim.t > 0.1 && t.e.revealUntil < t.sim.t - 2 * DT) open++; return {}; });
  assert.equal(open, 0);
  // (nor while he hangs there under a thumb, however long)
  const u = toy(); u.hang(); for (let i = 0; i < 6; i++) u.sim.frame({ right: true });
  for (let i = 0; i < 90; i++) { u.sim.frame({ right: true }); assert.ok(u.e.revealUntil >= u.sim.t - 2 * DT, `a tip may come at ${i}`); }
});

test('a child who pushes on at once only hangs further out; the moment the thumb goes, he goes over', () => {
  const t = toy(); t.down();
  for (let i = 0; i < 120; i++) { t.sim.frame({ right: true }); assert.ok(t.sim.p.x > K.edge1 + 20 && t.sim.p.y < 1024 && t.piece.runs[0].count === 0); }
  t.off(); t.until(() => t.sim.p.x > K.far1 && t.piece.runs[0].phase === 'awake', 16);
  assert.deepEqual(t.said, []);
});

test('one who flicks himself off it falls soft, is led back, catches it again and goes over; no word is said at the first', () => {
  const t = toy(); t.down(); t.sim.frame({}); t.sim.frame({ jump: true, press: true });
  t.until(() => t.sim.p.y > 1200 && t.sim.p.grounded, 6, () => ({ right: true }));
  t.until(() => !!t.piece.guides, 5);
  // (back up the three steps, a jump each)
  t.until(() => t.sim.p.y < 1002 && t.sim.p.grounded && t.sim.p.x < K.one - 70, 14, () => ({ left: true, press: t.sim.p.grounded && Math.abs(t.sim.p.vx) < 20, jump: true }));
  t.until(() => !!t.piece.gripped, 3, () => ({ right: true }));
  t.off(); t.until(() => t.sim.p.x > K.far1 && t.piece.runs[0].phase === 'awake', 18);
  assert.deepEqual(t.said, []);
});

test('at the second Dot tells whoever jumped at it, once, and none for one who missed a hole on its road', () => {
  const t = toy(), into = () => { t.piece.gripped = null; t.sim.p.grips = undefined; Object.assign(t.sim.p, { x: K.edge2 + 500, y: 1100, vx: 0, vy: 0, grounded: false }); t.until(() => t.sim.p.grounded && t.sim.p.y > 1200, 3); for (let i = 0; i < 6; i++) t.sim.frame({}); };
  t.down(); into(); into();
  for (let i = 0; i < 300; i++) t.sim.frame({});
  assert.deepEqual(t.said, ["Dot: They only sit on you when you're still.", "Dot: You're the only person I know who can walk and be still."], 'the one law of the fireflies (w8-journey.md, ruled 12-23, 4:16 PM)');
  const u = toy(); u.second(); u.until(() => u.piece.walks[1]?.marks === true, 16); u.e.input.touchesBegun++;
  u.until(() => u.piece.walkLog.some((q) => q.what === 'down'), 12); for (let i = 0; i < 60; i++) u.sim.frame({});
  assert.deepEqual(u.said, []);
});

test('a miss: he looks back the way he has to go; and on the same road again he waits at every hole up to the one he missed, no further', () => {
  const t = toy(), road = t.piece.rows[1].road!, walk = () => t.piece.walks[1];
  t.second(); t.until(() => walk()?.marks === true, 16); t.e.input.touchesBegun++;
  t.until(() => t.piece.walkLog.some((q) => q.what === 'miss'), 6);
  assert.ok(t.piece.walkLog.find((q) => q.what === 'miss')!.s < road.holes[1].b, 'he waits at the first only');
  t.until(() => !walk(), 6); assert.equal(t.sim.p.facing, -1);
  t.second(); t.until(() => walk()?.marks === true, 16); t.e.input.touchesBegun++; t.sim.frame({});
  t.until(() => walk()?.marks === true, 6); assert.ok(Math.abs(walk()!.s - road.holes[1].a) < 8, 'now at the second');
  t.e.input.touchesBegun++; t.sim.frame({});
  t.until(() => t.piece.walkLog.filter((q) => q.what === 'miss').length === 2, 6); assert.ok(t.piece.walkLog.at(-1)!.s > road.holes[2].a - 1, 'not at the third');
});

test('the flower at the brink: he hangs out over the drop for as long as a thumb is on the glass, and his hands open when it goes; a thumb back in time and he has it again', () => {
  const t = toy(); t.hang(); const over = () => t.sim.p.x > K.edge2 + 20 && Math.abs(t.sim.p.y - 1000) < 24;
  for (let i = 0; i < 150; i++) { t.sim.frame({ right: true }); assert.ok(over() && t.piece.runs[1].count === 0 && t.sim.p.grips !== undefined, `held at ${i}`); }
  t.off(); t.until(() => t.piece.runs[1].count > 1.5, 3); assert.ok(over());
  t.down(); for (let i = 0; i < 20; i++) t.sim.frame({}); assert.ok(t.piece.gripped && t.piece.runs[1].count === 0 && t.piece.runs[1].dark === 0);
  t.off(); let low = 0; t.until(() => t.piece.walks[1]?.phase === 'walk', 9, () => { low = Math.max(low, t.sim.p.y); return {}; });
  assert.ok(low < 1024, `the lights have him before he can fall: ${low}`); assert.equal(t.sim.p.grips, undefined);
});

test('nobody is put to sleep there who has not taken hold: stopping beside it, or a thumb lifted on the way', () => {
  const t = toy(); t.piece.gripped = null; t.sim.p.grips = undefined; Object.assign(t.sim.p, { x: K.two - 50, y: 1000, vx: 0, vy: 0, grounded: true }); t.down(); t.sim.frame({}); t.off();
  for (let i = 0; i < 300; i++) { t.sim.frame({}); assert.ok(t.piece.runs[1].phase === 'awake' && t.piece.runs[1].count === 0); }
});

test('off it again: a push back sets him on the ledge, a flick throws him off over the drop, and he can take hold again', () => {
  const t = toy(); t.hang(); t.sim.frame({ left: true }); t.until(() => !t.piece.gripped, 1, () => ({ left: true }));
  assert.ok(t.sim.p.x < K.edge2 && t.sim.p.grounded && t.sim.p.grips === undefined);
  // (a step back and on again: he has it again, and does not walk off the edge past it)
  for (let i = 0; i < 4; i++) t.sim.frame({ left: true });
  t.until(() => !!t.piece.gripped, 2, () => ({ right: true })); for (let i = 0; i < 30; i++) t.sim.frame({ right: true }); assert.ok(t.piece.gripped && Math.abs(t.sim.p.y - 1000) < 24);
  const u = toy(); u.hang(); u.sim.frame({ jump: true, press: true }); u.until(() => !u.piece.gripped, 1, () => ({ jump: true, right: true }));
  assert.ok(u.sim.p.vy < -100 && u.sim.p.grips === undefined); u.until(() => u.sim.p.y > 1200 && u.sim.p.grounded, 6, () => ({ right: true }));
  for (let i = 0; i < 6; i++) u.sim.frame({}); assert.equal(u.said.length, 1);
});

test('the lesson for a gap ("Flick up to hop up or over.") is never taught at one crossed asleep, and is at any other', () => {
  const t = toy(), stage = (t.sim.e as unknown as { currentStage: { nightBlooms: LessonScene['blooms'] } }).currentStage;
  const scene = (px: number, blooms: LessonScene['blooms']): LessonScene => ({ px, py: 1000, view: { x0: px - 300, x1: px + 600, y0: 500, y1: 1300 }, enemies: [], collectibles: [], vines: [], ropes: [], rivers: [], checkpoints: [], platforms: (t.sim.e as unknown as { platforms: LessonScene['platforms'] }).platforms, ...(blooms ? { blooms } : {}) });
  for (const x of [K.one - 20, K.two - 20]) {
    assert.equal(pickLesson(scene(x, undefined), new Set()), 'gap', `the toy's gap at ${x} would have it`);
    assert.equal(pickLesson(scene(x, stage.nightBlooms), new Set()), null);
  }
});

test('no shadow lies on the lights, nor under him over the drop; he has it again on the far side', () => {
  const t = toy(); let off = 0;
  t.until(() => t.sim.p.x > K.far1 && t.piece.runs[0].phase === 'awake', 18, () => { if (t.sim.t > 0.1 && !t.sim.p.noShadow) off++; return {}; });
  assert.equal(off, 0); for (let i = 0; i < 3; i++) t.sim.frame({}); assert.equal(t.sim.p.noShadow, undefined);
});

test('the road: a light at each end of each stretch, on its line; never two far enough apart to pass for a hole, and none in one', () => {
  for (const r of toy().piece.rows.map((l) => l.road!)) {
    const row = roadFlies(r).filter((f) => f.dy < 9).map((f) => f.s).sort((a, b) => a - b), cuts = [0, ...r.holes.flatMap((h) => [h.a, h.b]), r.len];
    assert.ok(row.every((s) => !r.holes.some((h) => s > h.a && s < h.b)));
    for (let i = 0; i + 1 < cuts.length; i += 2) for (const [end, side] of [[cuts[i], 1], [cuts[i + 1], -1]] as const) assert.ok(roadFlies(r).some((f) => f.end && f.dy === 0 && Math.abs(f.s - end - side * 3) < 1), `an end at ${end}`);
    for (let i = 1; i < row.length; i++) if (!r.holes.some((h) => row[i - 1] <= h.a && row[i] >= h.b)) assert.ok(row[i] - row[i - 1] < 30, `${(row[i] - row[i - 1]).toFixed(0)} px dark at ${row[i].toFixed(0)}`);
    for (const h of r.holes) { assert.equal(sagAt(r, h.a), 0); assert.equal(sagAt(r, h.b), 0); }
    assert.ok(Math.max(...Array.from({ length: 200 }, (_, k) => sagAt(r, (r.len * k) / 200))) <= WALK.sag + 0.01);
  }
});
