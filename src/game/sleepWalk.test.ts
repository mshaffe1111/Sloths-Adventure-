import test from 'node:test';
import assert from 'node:assert/strict';
import './headlessDom.ts';
import { DT, type RealPlay } from './realPlay.ts';
import { chairToy } from './direct/chairsToy.ts';
import { TREE as T, WALK_TOY, walkToyLayout } from './direct/walkHarness.ts';
import { layDirect, type Setting } from './direct/lay.ts';
import { DIRECT_LEVELS } from './direct/registry.ts';
import { SLEEP_TOY, sleepToyLayout } from './direct/sleepHarness.ts';
import { threadFixtureLevel } from './threadFixtureStage.ts';
import { generateAllLevels } from './worldsData.ts';
import type { SleepPiece } from './pieces/sleepPiece.ts';
import { play } from '../../tools/difficulty/walkHand.ts';
import { layRoad, newWalk, onRoad, stepWalk, WALK, walkFaults, type WalkRow } from './sleepWalk.ts';
import { HUD_BAND } from './cameraFollow.ts';
import { frameWide, GIANT_FRAME } from './bossCamera.ts';

/** the engine's own foot line (FRAME_FOOT) */
const FOOT = 0.9;
interface Hands { touchesDown: number; touchesBegun: number; moves: number; breaks: number }
function toy(s: Setting = 'normal') {
  const sim: RealPlay = chairToy(WALK_TOY, walkToyLayout, s), piece = (sim.e as unknown as { pieces: Array<{ kind: string }> }).pieces.find((q) => q.kind === 'sleep') as unknown as SleepPiece;
  const hands = (sim.e as unknown as { input: Hands }).input, road = piece.rows[0].road!;
  const go = (secs: number) => { for (let i = 0; i < Math.round(secs / DT); i++) sim.frame({}); };
  const tap = () => { hands.touchesBegun++; };
  const until = (fn: () => boolean, cap: number, each?: () => void) => { const t0 = sim.t; while (!fn() && sim.t - t0 < cap) { each?.(); sim.frame({}); } assert.ok(fn(), `not within ${cap} s: ${piece.runs[0].phase} ${JSON.stringify(piece.walks[0])} at ${Math.round(sim.p.x)},${Math.round(sim.p.y)}`); return sim.t - t0; };
  Object.assign(sim.p, { x: T.bloom - 50, y: 1000, vx: 0, vy: 0 });
  return { sim, piece, hands, road, go, tap, until, walking: () => until(() => piece.walks[0]?.phase === 'walk', 8), said: () => piece.walkLog.map((q) => q.what).filter((q) => q !== 'step') };
}
type Toy = ReturnType<typeof toy>;
/** a thumb that hops each hole `before` px before its edge */
const hopper = (t: Toy, before = 30, skip = -1) => () => { const w = t.piece.walks[0]; if (!w || w.phase !== 'walk' || w.air >= 0) return; const i = t.road.holes.findIndex((h) => w.s < h.b - WALK.foot); if (i >= 0 && i !== skip && w.s >= t.road.holes[i].a - before) t.tap(); };

test('the road: storeys joined by a curl, one length, holes where they are laid; one with a fault says so', () => {
  const r = layRoad({ storeys: [{ x0: 0, x1: 300, y: 500, holes: [{ x: 150, w: 60 }] }, { x0: 300, x1: 0, y: 400, holes: [{ x: 200, w: 60 }, { x: 80, w: 60 }] }], soft: 700 });
  assert.deepEqual(onRoad(r, 0), { x: 0, y: 500, dir: 1 });
  assert.deepEqual(r.holes[0], { a: 120, b: 180 });
  for (const [k, x] of [[1, 200], [2, 80]] as const) assert.ok(Math.abs(onRoad(r, (r.holes[k].a + r.holes[k].b) / 2).x - x) < 1);
  for (let s = 0; s < r.len - 1; s++) { const a = onRoad(r, s), b = onRoad(r, s + 1); assert.ok(Math.hypot(a.x - b.x, a.y - b.y) <= 1.01, `no jump at ${s}`); }
  const bad: WalkRow = { storeys: [{ x0: 0, x1: 300, y: 500, holes: [{ x: 20, w: 60 }, { x: 150, w: 140 }] }, { x0: 500, x1: 0, y: 690 }], soft: 700 };
  assert.match(walkFaults(bad, 'x').join('; '), /at its end.*140 wide.*200 px from.*under its own soft floor/);
  for (const s of ['normal', 'easy'] as const) assert.deepEqual(walkFaults(walkToyLayout(s).beats[0].nightBlooms![0].walk!, 'the tree'), []);
});

for (const s of ['normal', 'easy'] as const) test(`${s}: asleep he goes by himself to the top, a thumb only hops him, and the night stays`, () => {
  const t = toy(s);
  assert.equal(t.piece.dreams(), false);
  t.walking();
  assert.ok(t.piece.dreams(), 'the other picture');
  const from = t.sim.t;
  let wild = 0;
  t.until(() => t.piece.night, 40, () => { hopper(t)(); const p = t.sim.p; if (t.piece.walks[0]) { const w = t.piece.walks[0], q = onRoad(t.road, w.s); wild = Math.max(wild, Math.abs(p.x - q.x) + Math.abs(p.y - (q.y - w.up))); } });
  assert.ok(wild < 14, `he is on the road, ${wild.toFixed(1)} px off at most`);
  assert.deepEqual(t.said(), ['go', ...(s === 'easy' ? Array(5).fill(['hop', 'land']).flat() : Array(5).fill(['hop', 'land']).flat()), 'end']);
  assert.ok(t.sim.t - from > 11 && t.sim.t - from < 18, `${(t.sim.t - from).toFixed(1)} s`);
  t.go(0.5);
  assert.ok(t.sim.p.grounded && Math.abs(t.sim.p.y - (1000 - 3 * T.rise)) < 2, 'on the limb at the top');
  assert.ok(t.piece.dreams() && !t.piece.holdsHim(), 'the picture stays, and his thumbs are his');
  const x = t.sim.p.x; for (let i = 0; i < 10; i++) t.sim.frame({ left: true });
  assert.ok(t.sim.p.x < x - 10);
});

test('the first hole on Normal, every hole on Easy: he marks time as long as it takes', () => {
  const t = toy(); t.walking(); t.until(() => !!t.piece.walks[0]?.marks, 5); const at = t.piece.walks[0]!.s; t.go(20);
  assert.equal(t.piece.walks[0]!.s, at);
  t.tap(); t.until(() => t.piece.walkLog.some((q) => q.what === 'miss'), 10);
  assert.ok(t.piece.walkLog.find((q) => q.what === 'miss')!.s > t.road.holes[1].a, 'at the second he does not wait');
  const e = toy('easy'); e.walking();
  for (let k = 0; k < 5; k++) { e.until(() => !!e.piece.walks[0]?.marks, 8); e.go(3); assert.equal(e.piece.walks[0]!.over, k); e.tap(); e.go(0.1); }
  e.until(() => e.piece.night, 8);
});

for (let hole = 1; hole < 5; hole++) test(`a miss at hole ${hole + 1}: set down asleep on the soft floor, slowly, no heart; then he is awake, and must lay a thumb before he can sleep again`, () => {
  const t = toy(), hp = t.sim.p.hp;
  t.walking(); t.until(() => t.piece.walks[0]?.phase === 'sink', 30, hopper(t, 30, hole));
  let fast = 0, y = t.sim.p.y;
  t.until(() => !t.piece.walks[0], 5, () => { fast = Math.max(fast, (t.sim.p.y - y) / DT); y = t.sim.p.y; assert.ok(t.piece.dreams(), 'the picture holds all the way down'); });
  assert.ok(fast > 100 && fast < 260, `${fast.toFixed(0)} px/s`);
  t.go(0.6);
  assert.equal(t.piece.dreams(), false, 'his eyes are open');
  assert.ok(t.sim.p.grounded && Math.abs(t.sim.p.y - 1000 - T.soft) < 2 || Math.abs(t.sim.p.y - 1000) < 80, `down at ${t.sim.p.y}`);
  assert.equal(t.sim.p.hp, hp);
  // (the way back is never searched for: the bloom stands lit from the moment his eyes open, and three lights lead there within 2 s)
  assert.ok(t.piece.beacon(0) > 0.3, 'the bloom is lit');
  if (t.sim.p.y > 1040) { t.go(1.6); assert.equal(t.piece.guides?.at.length, 3, 'and lights go with him'); }
  Object.assign(t.sim.p, { x: T.bloom - 50, y: 1000, vx: 0, vy: 0 });
  t.go(4); assert.equal(t.piece.runs[0].phase, 'awake', 'not by himself');
  assert.equal(t.piece.beacon(0), 0, 'and only till he is by it');
  t.hands.touchesDown = 1; t.tap(); t.go(0.2); t.hands.touchesDown = 0;
  t.walking();
});

test('how kind the hop is: at every hole a tap anywhere in half a second or more is in time, and one a little early in the air is kept', () => {
  const t = toy(), r = t.road;
  for (const h of r.holes) {
    let ok = 0;
    for (let s0 = h.a - 200; s0 < h.a + 30; s0 += 1) { const w = Object.assign(newWalk(), { phase: 'walk' as const, s: s0 }); let hit = false; for (let i = 0; i < 90 && w.phase === 'walk' && w.s < h.b + 5; i++) stepWalk(w, r, DT, i === 0, 0); hit = w.phase === 'walk'; if (hit) ok++; }
    assert.ok(ok / WALK.speed >= 0.5, `${(ok / WALK.speed).toFixed(2)} s at ${Math.round(h.a)}`);
  }
  const w = Object.assign(newWalk(), { phase: 'walk' as const, s: 20 });
  stepWalk(w, r, DT, true, 0); while (w.air < WALK.hop.secs - 0.12) stepWalk(w, r, DT, false, 0);
  stepWalk(w, r, DT, true, 0); let hops = 0; for (let i = 0; i < 12; i++) hops += stepWalk(w, r, DT, false, 0).filter((q) => q === 'hop').length;
  assert.equal(hops, 1);
});

test('between two holes there is time to land and hop again', () => {
  const t = toy();
  t.road.holes.forEach((h, i) => { const n = t.road.holes[i + 1]; if (n) assert.ok(n.a + WALK.foot - (h.a + WALK.foot + WALK.hop.px) >= 24, `holes ${i + 1} and ${i + 2}: ${Math.round(n.a - h.a - WALK.hop.px)} px`); });
});

test('the whole road fits an upright picture and a sideways one', () => {
  const t = toy(), xs = t.road.pts.map((q) => q.x), ys = t.road.pts.map((q) => q.y), talk = t.piece.rows[0].walk!.talk!.x, box = { x0: Math.min(...xs) - 34, x1: Math.max(...xs, talk + 24) + 34, y0: Math.min(...ys) - 100, y1: Math.max(...ys) + 40 };
  // (and he is still a good size in it: never wider than half as much again as the usual view)
  const up = frameWide(440, 952, HUD_BAND.port, FOOT, box), side = frameWide(1168, 540, HUD_BAND.land, FOOT, box);
  assert.ok(Math.max(up, side) < Math.min(1.5, GIANT_FRAME.max), `upright ${up.toFixed(2)}, sideways ${side.toFixed(2)}`);
});

/** the toy on the real engine with the game's own callbacks heard, played to its card: by itself, or (planted `door`) the same row with a door at its top */
function played(door: boolean) {
  const lay = (s: Setting) => { const L = walkToyLayout(s); if (door) { delete L.endsSelf; const w = L.beats[0].nightBlooms![0].walk!; delete w.stays; delete w.closing; } return L; };
  const sim = chairToy(WALK_TOY, lay, 'normal'), piece = (sim.e as unknown as { pieces: Array<{ kind: string }> }).pieces.find((q) => q.kind === 'sleep') as unknown as SleepPiece, road = piece.rows[0].road!;
  const e = sim.e as unknown as { callbacks: Record<string, unknown>; input: Hands; isGameOver: boolean; exitTotemReached: boolean };
  const heard: string[] = [], got: { win?: [number, number, number]; stats?: Record<string, unknown> } = {}, said: string[] = [];
  Object.assign(e.callbacks, { onVictory: (...a: [number, number, number]) => { heard.push('victory'); got.win = a; }, onStageStats: (s: Record<string, unknown>) => { heard.push('stats'); got.stats = s; }, onDefeat: () => heard.push('defeat') });
  (sim.e as unknown as { pieceHost: { say(s: string, who?: string): void } }).pieceHost.say = (s, who) => { said.push(`${who}: ${s} @${sim.t.toFixed(1)}`); };
  (sim.e as unknown as { pieceHost: { passTip(s: string): void } }).pieceHost.passTip = (s) => { said.push(`gone: ${s}`); };
  Object.assign(sim.p, { x: T.bloom - 50, y: 1000, vx: 0, vy: 0 });
  const t = { sim, piece, road, tap: () => { e.input.touchesBegun++; } } as unknown as Toy;
  const hop = hopper(t);
  let top = -1;
  for (let i = 0; i < 30 * 60 && !e.isGameOver; i++) { hop(); if (top < 0 && piece.walkLog.some((q) => q.what === 'end')) top = sim.t; sim.frame(door && top >= 0 && sim.t - top > 0.6 ? { left: true } : {}); }
  return { e, heard, got, said, top, end: sim.t, sim, piece };
}
test('the end without a door counts for all a door counts: the same report, the same stars, the record\'s time without the closing', () => {
  const own = played(false), door = played(true);
  for (const q of [own, door]) { assert.ok(q.e.isGameOver && q.e.exitTotemReached); assert.deepEqual(q.heard, ['stats', 'victory'], 'the app hears the same two calls, once, in the same order'); }
  assert.deepEqual(Object.keys(own.got.stats!).sort(), Object.keys(door.got.stats!).sort());
  for (const k of ['win', 'stars', 'livesLost', 'heartsLost', 'floraTotal', 'floraCollected'] as const) assert.deepEqual(own.got.stats![k], door.got.stats![k], k);
  assert.equal(own.got.win![0], door.got.win![0]);
  assert.ok(Math.abs(own.got.win![1] - own.top) < 1.5, `his time is when he woke (${own.top.toFixed(1)} s), not when the last light was up: ${own.got.win![1]}`);
  assert.ok(own.end - own.top > 8 && own.end - own.top < 14, `the card comes ${(own.end - own.top).toFixed(1)} s after`);
  const at = own.said.filter((q) => q.includes(' @')).map((q) => Number(q.split(' @')[1]));
  assert.deepEqual(own.said.map((q) => q.split(' @')[0]), ['Dot: Have you been standing here long?', 'gone: Have you been standing here long?', 'Pokey: I walked.'], 'the answer is his, and her card is gone by itself');
  assert.ok(at[1] - at[0] >= 4 && own.end - at[1] >= 4, `each is up long enough to read: ${at.map((q) => q.toFixed(1))}, the end ${own.end.toFixed(1)}`);
});

test('as he wakes at the top the box the camera is asked for holds him and the whole tree, crown and foot, and is no wider than an upright phone can show', () => {
  const t = toy(); t.walking(); t.until(() => t.piece.night, 40, hopper(t));
  const host = (t.sim.e as unknown as { pieceHost: { frame(b: { x0: number; x1: number; y0: number; y1: number }): void } }).pieceHost, boxes: Array<{ x0: number; x1: number; y0: number; y1: number }> = [], was = host.frame;
  host.frame = (b) => { boxes.push(b); was(b); };
  t.go(1);
  const b = boxes[boxes.length - 1], tree = t.piece.rows[0].walk!.round!;
  assert.ok(b.x0 <= t.sim.p.x - 40 && b.y1 >= 1000 + T.soft && b.y0 <= tree.top - 270, JSON.stringify(b));
  // (the crown is 330 to each side; the view keeps GIANT_FRAME.padX of air round the box, and upright it is 440 wide, opened at most GIANT_FRAME.max)
  assert.ok(b.x0 - GIANT_FRAME.padX <= tree.x - 330 && b.x1 + GIANT_FRAME.padX >= tree.x + 330);
  assert.ok(b.x1 - b.x0 + 2 * GIANT_FRAME.padX <= 440 * GIANT_FRAME.max, `${b.x1 - b.x0} wide`);
  // (and the engine shows that box and no more: the limb he rests on, added to it, pulled the view off the crown)
  const cam = t.sim.e as unknown as { camFrame: { x0: number; x1: number; foot?: number } };
  assert.ok(cam.camFrame.foot && cam.camFrame.x0 === b.x0 && cam.camFrame.x1 === b.x1);
});

test('a tap of the thumb that hopped him does not cut the end short; a later one does', () => {
  const t = toy(); t.walking(); t.until(() => t.piece.night, 40, hopper(t)); const e = t.sim.e as unknown as { isGameOver: boolean };
  t.go(1); t.sim.frame({ press: true, jump: true }); t.go(2); assert.ok(!e.isGameOver);
  t.go(2); t.sim.frame({ press: true, jump: true }); t.go(0.5); assert.ok(e.isGameOver);
});

test('no level but one that says so can end by itself, and one that says so must have the road that ends it', () => {
  const lay = (f: (L: ReturnType<typeof walkToyLayout>) => void) => { const L = walkToyLayout('normal'); f(L); return layDirect(threadFixtureLevel(WALK_TOY), L, 'normal'); };
  assert.throws(() => lay((L) => { delete L.beats[0].nightBlooms![0].walk!.stays; }), /ends by itself, and no road in it does/);
  assert.throws(() => lay((L) => { delete L.endsSelf; }), /a closing, in a level with a door/);
  assert.equal(lay(() => {}).endsSelf, true);
  // (a level with a door whose piece says it is over: the engine does not listen)
  const sim = chairToy(SLEEP_TOY, sleepToyLayout, 'normal'), e = sim.e as unknown as { pieces: Array<{ kind: string; ends?: () => boolean }>; exitTotemReached: boolean };
  e.pieces.find((q) => q.kind === 'sleep')!.ends = () => true;
  for (let i = 0; i < 30; i++) sim.frame({});
  assert.equal(e.exitTotemReached, false);
  for (const l of generateAllLevels()) assert.ok(!DIRECT_LEVELS[l.id] || DIRECT_LEVELS[l.id].layouts.every((q) => !q.normal.endsSelf && !q.easy.endsSelf), `${l.id} has its door`);
});

test('late hands get to the top on both settings, and a child\'s does not miss more than once a play on the whole (tools/difficulty/walkHand.ts)', () => {
  for (const s of ['normal', 'easy'] as const) for (const who of ['sure', 'child'] as const) {
    const q = Array.from({ length: 12 }, (_, k) => play(s, who, k + 1));
    assert.ok(q.every((z) => z.done), `${s} ${who}`);
    assert.ok(q.reduce((x, z) => x + z.misses, 0) / 12 <= (s === 'easy' ? 0 : 1), `${s} ${who}: ${q.map((z) => z.misses).join(' ')}`);
  }
});
