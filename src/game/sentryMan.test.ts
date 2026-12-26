/** THE STONE SENTRY (sentryMan.ts, pieces/sentryPiece.ts; ENG-W7SENTRY), on the real engine at 30 frames and his toy (7-75): SCOUT-W7's list for 7-5, 7-8 and 7-9, ruled by the lead 12-23. */
import './headlessDom.ts';
import test from 'node:test';
import assert from 'node:assert/strict';
import { RealPlay, withFixtureConfig, type Pad } from './realPlay.ts';
import { DIRECT_LEVELS } from './direct/registry.ts';
import { HALL, SENTRY_TOY, sentryToyLayout } from './direct/sentryHarness.ts';
import { threadFixtureLevel } from './threadFixtureStage.ts';
import { setDifficulty } from './difficulty.ts';
import { layDirect } from './direct/lay.ts';
import { BREATH_START } from './faceStone.ts';
import { SENTRY, Sentries, type SentryRow } from './sentryMan.ts';
import type { SentryPiece } from './pieces/sentryPiece.ts';
import type { Platform } from './types.ts';

const BOTH = ['normal', 'easy'] as const, SLEEPER = 0, DUSTY = 1, FIRST = 2, LIGHT = 3, SECOND = 4, THIRD = 5;
function onToy<R>(s: (typeof BOTH)[number], fn: () => R): R { setDifficulty(s); DIRECT_LEVELS[SENTRY_TOY] = { id: SENTRY_TOY, layouts: [{ normal: sentryToyLayout('normal'), easy: sentryToyLayout('easy') }] }; try { return withFixtureConfig(threadFixtureLevel(SENTRY_TOY), fn); } finally { delete DIRECT_LEVELS[SENTRY_TOY]; setDifficulty('normal'); } }
function play() {
  const r = new RealPlay(SENTRY_TOY, 1), k = (r.e as unknown as { pieces: Array<{ kind: string }>; moments: string[] }), piece = k.pieces.find((q) => q.kind === 'sentry') as unknown as SentryPiece; r.safe = false;
  const go = (secs: number, pad: Pad = {}, each?: () => void) => { for (let i = 0; i < Math.round(secs * 30); i++) { r.frame(pad); each?.(); } };
  const put = (x: number, face: 1 | -1 = 1) => { Object.assign(r.p, { x, y: HALL.floor, vx: 0, vy: 0, grounded: true, facing: face, invincibleTimer: 0 }); go(0.1); };
  const q = { r, piece, go, put, man: (i: number) => piece.men.men[i], did: (w: string, who?: number) => piece.log.filter((e) => e.what === w && (who === undefined || e.who === who)).length, had: (m: string) => k.moments.includes(m),
    /** a knock on this one, from 40 px before him */
    knock: (i: number, from: 1 | -1 = -1) => { put(q.man(i).x + from * 40, -from as 1 | -1); r.frame({ punch: true }); go(0.1); },
    /** this one up and about */
    wake: (i: number) => { q.knock(i); go(BREATH_START.easy + SENTRY.eyes + SENTRY.moss + 0.2); assert.equal(q.man(i).phase, 'awake', `sentry ${i} is up`); } };
  return q;
}

test('A KNOCK, A BREATH LATER: the clean one opens his eyes, lifts his moss and is thanked if Pokey is still there; the first knock is the only one he needs', () => {
  for (const s of BOTH) onToy(s, () => {
    const q = play(), hp = q.r.p.hp; q.go(1); assert.ok(q.piece.men.men.every((m) => m.phase === 'asleep' && m.eyes === 0 && m.moss === 0), 'all asleep, eyes shut');
    q.knock(FIRST); assert.equal(q.did('heard', FIRST), 1); let t = 0.1; while (!q.did('opens') && t < 4) { q.r.frame(t > 0.5 && t < 0.6 ? { punch: true } : {}); t += 1 / 30; }
    assert.ok(Math.abs(t - BREATH_START[s]) < 0.12, `${s}: he answers after ${t.toFixed(2)} s, the breath is ${BREATH_START[s]}`); assert.equal(q.man(FIRST).face, -1, 'he turns to him');
    let n = 0; while (!q.did('moss') && n++ < 60) q.r.frame({}); assert.ok(Math.abs(n / 30 - 0.8) < 0.1, `${s}: the moss goes up ${(n / 30).toFixed(2)} s after his eyes open`); let up = 0; q.go(1.2, {}, () => { up = Math.max(up, q.man(FIRST).moss); }); assert.ok(up > 0.95 && q.did('moss', FIRST) === 1 && q.did('thanked', FIRST) === 1, `${s}: the moss went ${up} of the way up`); assert.ok(q.had('sentry:awake:first') && q.had('sentry:thanked:first'));
    // (gone by the time he answers: he lifts it all the same, and nobody is thanked)
    const z = play(); z.knock(FIRST); z.put(HALL.first - 400); z.go(4); assert.ok(z.did('moss', FIRST) === 1 && z.did('thanked') === 0 && !z.had('sentry:thanked:first'), `${s}: nobody there`);
    q.put(HALL.third + 200); assert.equal(q.man(THIRD).face, 1); q.knock(THIRD); q.go(BREATH_START[s] + 0.3); assert.equal(q.man(THIRD).face, -1, 'he looked the other way, and turns to him');
    assert.equal(q.r.p.hp, hp);
  });
});

test('DUST ON HIS FEET: he shivers, a present drops and rolls off along the floor to be picked up, and he sleeps on; once, not every time', () => {
  for (const s of BOTH) onToy(s, () => {
    const q = play(); q.knock(SLEEPER); q.go(BREATH_START[s] - 0.25); assert.equal(q.did('shivers'), 0, 'not before the breath is out'); q.go(3);
    const m = q.man(SLEEPER), g = m.gift!; assert.ok(q.did('shivers', SLEEPER) === 1 && q.did('gift', SLEEPER) === 1 && m.phase === 'asleep' && m.eyes === 0 && m.moss === 0, `${s}: ${m.phase}`);
    const far = Math.abs(g.x - m.x); assert.ok(far >= 100 && far <= 200 && Math.abs(g.y - (HALL.floor - 9)) < 1 && !g.got, `${s}: it lies ${far.toFixed(0)} px off at y ${g.y.toFixed(0)}`);
    q.knock(SLEEPER); q.go(4); assert.ok(q.did('gift') === 1 && q.did('shivers') === 2, 'he shivers again, with nothing in his arm'); q.put(g.x - 60); q.go(0.7, { right: true }); assert.ok(g.got && q.did('got') === 1 && q.had('sentry:gift:sleeper'));
    // (after a put-back he has it still, and there is no other)
    q.piece.respawn(); q.knock(SLEEPER); q.go(4); assert.ok(!q.man(SLEEPER).gift && q.did('gift') === 1, 'one present each');
    // (dust and no present: only a shiver)
    q.knock(LIGHT, 1); q.go(4); assert.ok(q.did('shivers', LIGHT) === 1 && !q.man(LIGHT).gift && q.man(LIGHT).phase === 'asleep');
  });
});

test('A knock is for the nearest he faces: not for one behind him, nor one over 95 px off', () => {
  onToy('normal', () => {
    const at = (x: number, face: 1 | -1) => { const q = play(); q.put(x, face); q.r.frame({ punch: true }); q.go(0.2); return q.piece.log.filter((e) => e.what === 'heard').map((e) => e.who); };
assert.deepEqual([at(HALL.dusty + 45, -1), at(HALL.dusty + 65, 1), at(HALL.dusty + 21, 1), at(HALL.first - 90, -1), at(HALL.second - 88, 1), at(HALL.second - 105, 1)], [[DUSTY], [FIRST], [FIRST], [DUSTY], [SECOND], []]);
    // (two before him: the nearer, whichever was laid first)
    for (const xs of [[100, 160], [160, 100]]) assert.equal(xs[new Sentries(xs.map((x) => ({ x, floor: 800 })), false).near(92, 800, 1)], 100);
  });
});

test('WHO COMES ALONG goes where he WAS, at 190 px/s and never faster, one behind the other 32 px apart; he stops at an edge, never hops and never falls, and the sleepers stay', () => {
  for (const s of BOTH) onToy(s, () => {
    const q = play(), hp = q.r.p.hp; for (const i of [FIRST, SECOND, THIRD]) q.wake(i); q.go(1);
    const three = [FIRST, SECOND, THIRD].map(q.man); let was = three.map((m) => m.x), fast = 0, near = 1e9; const look = () => { three.forEach((m, i) => { fast = Math.max(fast, Math.abs(m.x - was[i]) * 30); assert.equal(m.y, HALL.floor, `${s}: his feet left the floor`); assert.ok(m.x <= HALL.sill - SENTRY.edge + 0.01, `${s}: over the edge, x ${m.x}`); }); was = three.map((m) => m.x); for (const [a, b] of [[0, 1], [0, 2], [1, 2]]) near = Math.min(near, Math.abs(three[a].x - three[b].x)); };
    // (he runs off: they set off late; then he waits, and they stand behind him in a row)
    near = 1e9; const n0 = q.did('sets off'); let t = 0; while (q.did('sets off') === n0 && t < 3) { q.r.frame({ right: true }); look(); t += 1 / 30; } assert.ok(t >= 0.4 && t < 1, `${s}: they set off after ${t.toFixed(2)} s`);
    let k = 0; while (q.r.p.x < 2150 && k++ < 200) { q.r.frame({ right: true }); look(); } q.go(5, {}, look);
    assert.ok(Math.abs(fast - 190) < 1, `${s}: ${fast.toFixed(0)} px/s at the most`); const gaps = [q.r.p.x, ...three.map((m) => m.x).sort((a, b) => b - a)]; for (let i = 1; i < 4; i++) assert.ok(Math.abs(gaps[i - 1] - gaps[i] - SENTRY.gap) < 5, `${s}: ${gaps.map((v) => v.toFixed(0))}`);
    // (over the gap: there they stand, at the edge)
    q.put(HALL.over + 40); q.go(4, {}, look); const front = Math.max(...three.map((m) => m.x)); assert.ok(front > HALL.sill - SENTRY.edge - 6, `${s}: the first of them stops at ${front.toFixed(0)}, the edge is ${HALL.sill}`); assert.ok(three.every((m) => m.phase === 'awake' && !m.goes)); assert.ok(near >= SENTRY.tight, `${s}: ${near.toFixed(0)} px between two of them`);
    assert.ok([SLEEPER, DUSTY, LIGHT].every((i) => q.man(i).x === q.man(i).row.x)); assert.equal(q.r.p.hp, hp, 'they hurt nobody');
  });
});

test('THE GOODBYE: a breath after he has crossed the sill their mosses go up to him who looks back at them, the one with the flower first; never at his back; once', () => {
  for (const s of BOTH) onToy(s, () => {
    const all = [FIRST, SECOND, THIRD], q = play(); for (const i of all) q.wake(i); q.put(HALL.sill - 60); q.go(8);
    q.put(HALL.over + 40, 1); q.go(6); assert.ok(q.did('goodbye') === 0 && !q.had('sentry:goodbye'), 'never at his back'); q.put(HALL.over + 40, -1); q.go(0.2); assert.equal(q.did('goodbye'), 1, 'and at once as he turns round so late');
    const up: number[] = []; q.go(2, {}, () => { for (const i of all) if (q.man(i).moss > 0.3 && !up.includes(i)) up.push(i); }); assert.equal(up.length, 3); assert.equal(up[0], FIRST, 'the flower first'); q.go(6); assert.equal(q.did('goodbye'), 1, 'one goodbye');
    // (he looks back at once: a breath from the sill)
    q.put(HALL.sill - 60); q.go(4); q.put(HALL.over + 40, -1); let t = 0.1; while (q.did('goodbye') < 2 && t < 5) { q.r.frame({}); t += 1 / 30; } assert.ok(Math.abs(t - BREATH_START[s]) < 0.25, `${s}: ${t.toFixed(2)} s`);
  });
  // (from the stairs over them, 240 px up)
  const m = up([{ x: 500, floor: 800 }]), P = [floor(1, 0, 600, 800)]; run(m, 1, { x: 560, y: 800 }, P); assert.equal(m.left({ x: 700, y: 560 }).length, 1); assert.equal(m.left({ x: 700, y: 440 }).length, 0);
});

const floor = (id: number, x0: number, x1: number, y: number) => ({ id, x: x0, y, width: x1 - x0, height: 60, type: 'solid' }) as Platform;
const up = (rows: SentryRow[], easy = false) => new Sentries(rows.map((r) => ({ awake: true as const, comes: true as const, ...r })), easy);
const run = (m: Sentries, secs: number, him: { x: number; y: number }, P: Platform[], piece?: readonly [number, number], each?: () => void) => { for (let i = 0; i < Math.round(secs * 30); i++) { m.step(1 / 30, him, P, piece); each?.(); } };

test('ON A PIECE that sinks and comes up he goes with it and stays on it; a step up of 14 px or less he walks, a higher one stops him', () => {
  const lift = floor(2, 300, 520, 800), P = [floor(1, 0, 300, 800), lift], m = up([{ x: 460, floor: 800 }]); run(m, 0.2, { x: 480, y: 800 }, P);
  for (const v of [2, -2, 25, -25]) for (let i = 0; i < 20; i++) { lift.y += v; m.step(1 / 30, { x: 480, y: lift.y }, P); assert.ok(Math.abs(m.men[0].y - lift.y) < 0.01 && m.men[0].x > 420, `the piece at ${lift.y}, he at ${m.men[0].y}`); }
  // (Pokey steps off it as it is down: he does not climb out after him)
  for (let i = 0; i < 60; i++) { lift.y += 2; m.step(1 / 30, { x: 480, y: lift.y }, P); } run(m, 3, { x: 100, y: 800 }, P); assert.ok(m.men[0].x >= 300 && m.men[0].y === lift.y);
  for (const [h, over] of [[12, true], [20, false]] as const) { const S = [floor(1, 0, 300, 800), floor(2, 300, 700, 800 - h)], q = up([{ x: 100, floor: 800 }]); run(q, 5, { x: 600, y: 800 - h }, S); assert.equal(q.men[0].x > 320, over, `a step of ${h}: he is at ${q.men[0].x}`); if (over) assert.equal(q.men[0].y, 800 - h); }
});

test('Pokey in the air is still somebody to walk after: a hop, however high, does not stop them; a floor over them does', () => {
  const P = [floor(1, 0, 900, 800)], m = up([{ x: 100, floor: 800 }]); run(m, 0.2, { x: 200, y: 800 }, P); const x = m.men[0].x; for (let i = 0; i < 45; i++) m.step(1 / 30, { x: 600, y: 640, grounded: false }, P); assert.ok(m.men[0].x > x + 150, `he has come ${(m.men[0].x - x).toFixed(0)} px`);
  const n = up([{ x: 100, floor: 800 }]); for (let i = 0; i < 60; i++) n.step(1 / 30, { x: 600, y: 640, grounded: true }, P); assert.equal(n.men[0].x, 100);
});

test('A TILE IS NO PLACE TO STAND: Pokey stops so near past it that his friend\'s place would be on it: on it already he walks on over; before it, he stays before it as long as Pokey may be walking on; has he stood there a second, he comes over', () => {
  const P = [floor(1, 0, 900, 800)], tiles = [{ x0: 300, x1: 410, floor: 800, gone: false }];
  for (const [x, ends] of [[340, 428], [250, 282]] as const) { const m = up([{ x, floor: 800 }]); m.tiles = tiles; run(m, SENTRY.patient - 0.05, { x: 425, y: 800 }, P); assert.ok(Math.abs(m.men[0].x - ends) < 7, `from ${x} he stands at ${m.men[0].x.toFixed(0)}, not ${ends}`); }
});

test('NOBODY IS LEFT BEHIND A TILE: wherever behind it Pokey stands and waits, one, two or three friends all come over it, one at a time, and stand on sound floor, none in another; both ways round; with a hole, another tile or a doorway right after it too (DIRECT-63, the lead 12-24)', () => {
  const tile = { x0: 300, x1: 410, floor: 800, gone: false }, bad: string[] = [];
  for (const dir of [1, -1] as const) for (const [what, room, more] of [['open floor', 500, []], ['its floor ends', 90, []], ['another tile', 500, [{ x0: 500, x1: 600, floor: 800, gone: false }]]] as const) for (const n of [1, 2, 3]) for (let off = 0; off <= 150; off += 5) {
    if (off > room - 12 || (more.length && off > 88)) continue; const at = (x: number) => (dir > 0 ? x : 710 - x), flip = (t: { x0: number; x1: number; floor: number; gone: boolean }) => (dir > 0 ? { ...t } : { ...t, x0: 710 - t.x1, x1: 710 - t.x0 });
    const P = [dir > 0 ? floor(1, -400, 410 + room, 800) : floor(1, 300 - room, 1110, 800)], m = up(Array.from({ length: n }, (_, i) => ({ x: at(250 - 32 * i), floor: 800 }))); m.tiles = [tile, ...more].map(flip); const T = m.tiles[0], X = at(410 + off); let most = 0;
    for (let i = 0; i < 30 * 12; i++) { run(m, 1 / 30, { x: X, y: 800 }, P); most = Math.max(most, m.men.filter((q) => q.x > T.x0 - 5 && q.x < T.x1 + 5).length); }
    const x = m.men.map((q) => q.x), over = x.every((q) => (q - at(410)) * dir > 12), sound = x.every((q) => !m.tiles!.some((t) => q > t.x0 - 10 && q < t.x1 + 10) && (q - at(410 + room)) * dir < 0), s = [...x].sort((a, b) => a - b), apart = s.every((q, i) => !i || q - s[i - 1] > 15), was = [...x]; run(m, 2, { x: X, y: 800 }, P);
    if (!over || !sound || !apart || most > 1 || m.men.some((q, i) => Math.abs(q.x - was[i]) > 1)) bad.push(`${what}, ${dir}, ${n} friends, he is ${off} px behind it: ${x.map((q) => ((q - at(410)) * dir).toFixed(0))}, ${most} on it at once`);
  }
  assert.deepEqual(bad, []);
});

test('THREE ON ONE PIECE with him: shoved up closer when the last lacks a little, never nearer than 22 px', () => {
  const P = [floor(1, 0, 900, 800)], him = { x: 780, y: 800 }, rows = [{ x: 200, floor: 800 }, { x: 300, floor: 800 }, { x: 400, floor: 800 }], last = (m: Sentries) => Math.min(...m.men.map((q) => q.x));
  const a = up(rows); run(a, 6, him, P); assert.ok(Math.abs(last(a) - (780 - 96)) < 13, `${last(a)}`); const edge = 780 - 13 - 72; run(a, 2, him, P, [edge, 900]); assert.ok(last(a) >= edge + 12, `the last at ${last(a).toFixed(0)}, the piece from ${edge}`);
  const xs = a.men.map((q) => q.x).sort((p, q) => q - p); for (let i = 1; i < 3; i++) assert.ok(xs[i - 1] - xs[i] >= SENTRY.tight - 1, `${xs.map((v) => v.toFixed(0))}`);
});

test('They look down, look up, and lift their mosses for a piece that found no hand; one nods off standing, and a knock wakes him again', () => {
  const P = [floor(1, 0, 900, 800)], m = up([{ x: 200, floor: 800 }, { x: 300, floor: 800, flower: true }]), him = { x: 340, y: 800 }; run(m, 2, him, P);
  m.lookDown(true); run(m, 0.6, him, P); assert.ok(m.men.every((q) => q.down > 0.9)); m.lookDown(false); run(m, 0.6, him, P); assert.ok(m.men.every((q) => q.down < 0.1));
  m.hats(); const first: number[] = []; run(m, 2, him, P, undefined, () => m.men.forEach((q, i) => { if (q.moss > 0.3 && !first.includes(i)) first.push(i); })); assert.deepEqual(first, [1, 0]);
  m.nodOff(0); run(m, 1.2, { x: 700, y: 800 }, P); assert.ok(m.men[0].phase === 'asleep' && m.men[0].eyes === 0 && Math.abs(m.men[0].x - 276) < 12, `${m.men[0].phase} at ${m.men[0].x}`); const x = m.men[0].x; run(m, 2, { x: 700, y: 800 }, P); assert.ok(m.men[0].x === x && m.men[1].x > 600, 'the other goes on');
  assert.ok(m.knock(0)); run(m, 4, { x: 700, y: 800 }, P); assert.equal(m.men[0].phase, 'awake');
});

test('a bad row throws, in words', () => {
  const bad = (f: (r: SentryRow[]) => void, say: RegExp) => { const L = structuredClone(sentryToyLayout('normal')); f(L.beats[0].sentries!); assert.throws(() => layDirect(threadFixtureLevel(SENTRY_TOY), L, 'normal'), say); };
  for (const s of BOTH) assert.doesNotThrow(() => layDirect(threadFixtureLevel(SENTRY_TOY), sentryToyLayout(s), s));
  onToy('normal', () => { const L = sentryToyLayout('normal'); L.beats[0].sentries![0].rolls = 50; const m = new Sentries(L.beats[0].sentries!, false); m.knock(0); for (let i = 0; i < 150; i++) m.step(1 / 30, { x: 100, y: 800 }, []); assert.equal(Math.round(m.men[0].gift!.x - m.men[0].x), 50, 'one step beside him'); });
  bad((r) => { r[0].rolls = 300; }, /his present rolls 300 px: 40 to 200/);
  bad((r) => { r[0].floor -= 30; }, /no floor under both his feet/); bad((r) => { r[2].dust = 1; }, /he wakes: who wakes has none/); bad((r) => { r[4].gift = 1; }, /a present, and no dust/); bad((r) => { r[0].x = 2200; }, /rolls 140 px and off the floor/);
  bad((r) => { r[1].x = r[2].x - 40; }, /under 60 px from him/); bad((r) => { r[4].id = 'first'; }, /two of them are called/); bad((r) => { r[4].flower = true; }, /two sentries with a flower/);
});
