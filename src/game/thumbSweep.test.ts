/** NO HOLE BETWEEN A PRESS AND A SWIPE (the lead, 12-28, after READ-2: a thumb that slipped 16 or 20 px down as it landed, and held, did nothing at all, and he was hit): while one is on its way every slip from 0 to 40 px, in eight directions, answers it. Fingers by the
 *  millisecond through the real recogniser and the real engine, as a browser hands them on: nothing till a finger is 15 px from where it landed */
import './headlessDom.ts';
import test from 'node:test';
import assert from 'node:assert/strict';
import { CLAW_THICK } from './clawRoot.ts';
import { chairToy } from './direct/chairsToy.ts';
import { LEVEL_93, level93Layout, S93 as T } from './direct/level93.ts';
import { LEVEL_94, level94Layout, STANDS_94 } from './direct/level94.ts';
import { BRANCH } from './emberBranch.ts';
import { FIRE, fireSpeed } from './fireLine.ts';
import { THUMB } from './branchThumb.ts';
import type { EmberBranchPiece } from './pieces/emberBranchPiece.ts';
import type { LampRoadPiece } from './pieces/lampRoadPiece.ts';
import { ROAD } from './lampRoad.ts';
import { GlassHand } from '../../tools/difficulty/glassHand.ts';
type Pt = readonly [ms: number, dx: number, dy: number];
const DIRS = [[0, 1], [0.707, 0.707], [1, 0], [0.707, -0.707], [0, -1], [-0.707, -0.707], [-1, 0], [-0.707, 0.707]] as const, SLOP = 15;
/** a landing slip of `px` in 64 ms, and what the page hears of it */
const slip = (dx: number, dy: number, px: number, ms = 64): Pt[] => { const all = Array.from({ length: 8 }, (_, i) => [(ms * (i + 1)) / 8, (dx * px * (i + 1)) / 8, (dy * px * (i + 1)) / 8] as Pt); let out = false; return all.filter(([, x, y]) => (out ||= Math.hypot(x, y) > SLOP)); };

function branch() {
  const r = chairToy(LEVEL_93, level93Layout, 'normal'), e = r.e, B = e.pieces.find((q: { kind: string }) => q.kind === 'emberBranch') as unknown as EmberBranchPiece; r.safe = false; let ids = 10, clock = 0;
  (B.row.embers as unknown[]).length = 0; (B as unknown as { near: unknown[] }).near.length = 0; // (none of the level's own)
  /** pressed `lead` s before it is at him: hit? */
  return (under: boolean, pts: readonly Pt[], up: number, lead: number): boolean => {
    const inp = r.useRealInput(undefined, true), H = new GlassHand(inp, 'quick'), id = ids++; (e as unknown as { claw: null }).claw = null; r.p.hanging = false; r.stand(4900, T.y); B.respawn(); const f = () => { r.frame({}); clock += 1000 / 30; H.step({}, clock, !!r.p.hanging); };
    f(); f(); if (under) { inp.triggerBranch('under'); for (let i = 0; i < 12; i++) f(); assert.ok(r.p.hanging); }
    const host = (e as unknown as { pieceHost: never }).pieceHost, q = B.fires.send({ kind: 'low', side: under ? -1 : 1, y: under ? T.y + CLAW_THICK : T.y, from: r.p.x + FIRE.half + FIRE.r + BRANCH.speed * (lead + 0.3), to: 4600, speed: BRANCH.speed }, host); q.phase = 'fly'; q.t = 0; for (let i = 0; i < 9; i++) f();
    const t0 = clock, hp = r.p.hp, X = 117, Y = 506; H.G.down(id, X, Y, t0); let k = 0, lifted = false;
    for (let i = 0; i < 30; i++) { const now = clock + 1000 / 30; while (k < pts.length && t0 + pts[k][0] <= now) { H.G.move(id, X + pts[k][1], Y + pts[k][2], t0 + pts[k][0]); k++; } if (!lifted && t0 + up <= now) { lifted = true; const [, x, y] = pts.at(-1) ?? [0, 0, 0]; H.G.up(id, X + x, Y + y, t0 + up); } f(); if (r.p.hp < hp || q.hit) break; }
    if (!lifted) H.G.up(id, X, Y, clock); return r.p.hp < hp || q.hit;
  };
}
test('ON A BRANCH, with one on its way: every slip from 0 to 40 px in eight directions, held for a second or lifted after 0.4 s, begun 0.36 to 0.08 s before the touch, over and under, saves him; planted: a press that has slipped is none', () => {
  const go = branch(), holes = () => { const out: string[] = []; for (const under of [false, true]) for (const [dx, dy] of DIRS) for (let px = 0; px <= 40; px += 2) for (const up of [1000, 400]) for (const lead of [0.36, 0.22, 0.08]) if (go(under, slip(dx, dy, px), up, lead)) out.push(`${under ? 'under' : 'on top'}: ${px} px to ${Math.round(dx * 10) / 10}, ${Math.round(dy * 10) / 10}, lifted after ${up} ms, ${lead} s before`); return out; };
  const none = go(false, [], 1e9, 0.2); assert.equal(none, false, 'a still thumb'); assert.deepEqual(holes(), []);
  const K = THUMB as { slips: number }, was = K.slips; K.slips = 10; try { assert.ok(holes().length > 50); } finally { K.slips = was; }
});

function road() {
  const r = chairToy(LEVEL_94, level94Layout, 'normal'), e = r.e, R = e.pieces.find((q: { kind: string }) => q.kind === 'lampRoad') as unknown as LampRoadPiece; r.safe = false; let ids = 10, clock = 0; const X0 = STANDS_94[0].x0 + 120, F0 = STANDS_94[0].floor;
  /** a coal of `kind` (null: none) at him `lead` s after the finger lands: hit? and is he down, when it has gone by */
  return (kind: 'high' | 'low' | null, pts: readonly Pt[], up: number, lead = 0.3, /** it lands so long after a frame (ms) */ late = 0): { hit: boolean; down: boolean } => {
    const inp = r.useRealInput(undefined, true), H = new GlassHand(inp, 'quick'), id = ids++; r.stand(X0, F0); r.p.hp = 5; R.fires.clear(); R.runs[0].next = 1e9; R.runs[0].since = 0; const f = () => { r.frame({}); clock += 1000 / 30; H.step({}, clock, false); };
    const host = (e as unknown as { pieceHost: never }).pieceHost, v = fireSpeed({ speed: ROAD.speed }, false); f(); f(); const q = kind ? R.fires.send({ kind, side: 1, y: F0, from: X0 + FIRE.half + FIRE.r + v * (lead + 0.3), to: X0 - 400, speed: ROAD.speed }, host) : null; if (q) { q.phase = 'fly'; q.t = 0; } for (let i = 0; i < 9; i++) f();
    const t0 = clock + late, X = 292, Y = 506; H.G.down(id, X, Y, t0); let k = 0, lifted = false, hit = false, down = false; const end = pts.at(-1) ?? [0, 0, 0];
    for (let i = 0; i < 26; i++) { const now = clock + 1000 / 30; while (k < pts.length && t0 + pts[k][0] <= now) { H.G.move(id, X + pts[k][1], Y + pts[k][2], t0 + pts[k][0]); k++; } if (!lifted && t0 + up <= now) { lifted = true; H.G.up(id, X + end[1], Y + end[2], t0 + up); } f(); down ||= r.p.ducking; if (q?.hit) hit = true; }
    if (!lifted) H.G.up(id, X + end[1], Y + end[2], clock); f(); return { hit, down };
  };
}
test('ON A LAMP ROAD, with a high one on its way: every slip or pull of 16 px and more down, straight or leaning, held or lifted, ducks him in time; with none coming a landing slip of less than 24 px ducks nobody; and a flick up of 22 px and more hops a low one from any moment, 0.36 to 0.08 s before; planted', () => {
  const go = road(), hold = [1000, 120];
  const ducks = (): string[] => { const out: string[] = []; for (const [dx, dy] of [[0, 1], [0.4, 0.92], [-0.4, 0.92]]) for (let px = 16; px <= 40; px += 2) for (const up of hold) for (const lead of [0.36, 0.22, 0.12]) if (go('high', slip(dx, dy, px), up, lead).hit) out.push(`${px} px, ${dx}, lifted after ${up}, ${lead} s before`); return out; };
  const calm = (): string[] => { const out: string[] = []; for (const [dx, dy] of DIRS) for (let px = 0; px <= 22; px += 2) if (go(null, slip(dx, dy, px), 1000).down) out.push(`${px} px to ${dx}, ${dy}`); return out; };
  const hops = (): string[] => { const out: string[] = []; for (const px of [24, 26, 30, 40, 60]) for (const late of [0, 8, 16, 25]) for (let lead = 0.36; lead > 0.079; lead -= 0.007) if (go('low', slip(0, -1, px, 120), 130, lead, late).hit) out.push(`${px} px up, ${lead.toFixed(3)} s before, ${late} ms after a frame`); return out; };
  assert.equal(go('high', [], 40, 0.3).hit, true, 'no answer'); assert.deepEqual(ducks(), []); assert.deepEqual(calm(), []); assert.deepEqual(hops(), []);
  const L = FIRE.late as { normal: number }, was = L.normal; L.normal = 0; try { assert.ok(hops().length > 0, 'planted: nothing waits for a thumb'); } finally { L.normal = was; }
});
