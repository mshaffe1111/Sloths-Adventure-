/** 8-2 "Night Blooms" IN ITS PLACE IN THE GAME (direct/world8.ts; DIRECT-65, 12-25). How it plays is dream.test.ts; here: it is the painted level under its own name, nothing is asked that is not laid, what ends it, what its third star is for */
import './headlessDom.ts';
import test from 'node:test';
import assert from 'node:assert/strict';
import { LEVEL_82, WALK_AT } from './direct/level82.ts';
import { DIRECT_LEVELS } from './direct/registry.ts';
import { setDifficulty } from './difficulty.ts';
import type { DreamPiece } from './pieces/dreamPiece.ts';
import { RealPlay } from './realPlay.ts';
import { stageSpec } from './stagePlan.ts';
import type { Collectible } from './types.ts';

const play = <T>(easy: boolean, fn: (sim: RealPlay, d: DreamPiece) => T): T => { setDifficulty(easy ? 'easy' : 'normal'); try { const sim = new RealPlay('8-2', 0); return fn(sim, (sim.e as unknown as { pieces: Array<{ kind: string }> }).pieces.find((q) => q.kind === 'dream') as unknown as DreamPiece); } finally { setDifficulty('normal'); } };
const things = (sim: RealPlay) => (sim.e as unknown as { collectibles: Collectible[] }).collectibles;

test('the game plays this level under its own name, in paint, and draws nothing of the world under it or over it', () => {
  assert.equal(DIRECT_LEVELS['8-2'], LEVEL_82);
  for (const easy of [false, true]) play(easy, (sim, d) => { const st = sim.stage as unknown as { ownLight?: true; gray?: unknown; quietDoor?: true }; assert.ok(d); assert.equal(st.ownLight, true); assert.equal(st.gray, undefined); assert.equal(st.quietDoor, true); });
});
test('nothing is counted, so the door is never locked for something he has not got; and there are twenty-two petals and one pink bell in it', () => {
  const spec = stageSpec(8, 2)!; assert.equal(spec.type, 'sprint'); assert.equal(spec.untimed, true); assert.ok(spec.end);
  for (const easy of [false, true]) play(easy, (sim) => { assert.equal(things(sim).filter((q) => q.type === 'flower').length, 22); assert.equal(things(sim).filter((q) => q.type === 'find').length, 1); assert.equal((sim.e as unknown as { enemies: unknown[] }).enemies.length, 0); });
});
test('the bar at the top goes with him though his door is away while he dreams', () => play(false, (sim, d) => {
  d.hangs = null; sim.stand(180, 4128); sim.wait(0.2); const a = d.far(); sim.stand(WALK_AT[1] + 55, 3198); sim.wait(0.2); const b = d.far(); assert.ok(a < 0.05 && b > 0.5 && b < 0.65, `${a} ${b}`);
}));
test('the third star is for looking about, never for a run: three in four of the petals, and nothing else', () => play(false, (sim, d) => {
  const P = things(sim).filter((q) => q.type === 'flower'); assert.equal(d.star, false);
  P.slice(0, 16).forEach((q) => { q.collected = true; }); assert.equal(d.star, false); P[16].collected = true; assert.equal(d.star, true);
  P.forEach((q) => { q.collected = false; }); d.found.add(0); assert.equal(d.star, false, 'the firefly is a gift without a price');
}));

/** EVERY FALL ENDS, AND COSTS NOTHING (levels.test.ts asks each level without water for its proof; ENG-W6MUD, 12-26). In the real engine, unprotected: in `world` he stands at the end of every floor and is let go past it, a step out, and in
 *  every gap of the way (no floor over that x at any height) at its near end, its middle and its far end. Within 12 s he must stand on ground that is there, and have been no lower than the mist lets him; his hearts and lives whole */
function falls(easy: boolean, world: 'awake' | 'dream', spoil?: (d: DreamPiece) => void): { drops: number; caught: number; bad: string[] } {
  return play(easy, (sim, d) => {
    const e = sim.e as unknown as { lives: number; statHeartsLost: number }, D = d as unknown as { set(host: unknown, w: string): void; met: boolean; stood: unknown; spent: number }, bad: string[] = [], F = [...d.row.both, ...d.row[world]].sort((a, b) => a[0] - b[0]), low = Math.max(...F.map((q) => q[1])) + 700;
    sim.safe = false; D.met = true; spoil?.(d); const lives = e.lives, hurt = e.statHeartsLost, at: Array<[number, readonly [number, number, number, number?]]> = [];
    for (const q of F) at.push([q[0] - 34, q], [q[0] + q[2] + 34, q]);
    let end = F[0][0] + F[0][2], last = F[0]; for (const q of F) { if (q[0] - end > 60) for (const x of [end + 30, (end + q[0]) / 2, q[0] - 30]) at.push([x, last]); if (q[0] + q[2] > end) { end = q[0] + q[2]; last = q; } }
    let caught = 0;
    for (const [x, q] of at) {
      if (x < 20 || F.some((o) => x > o[0] - 4 && x < o[0] + o[2] + 4 && o[1] < q[1] && (o[3] ?? 24) + o[1] > q[1] - 70)) continue; // (in the rock beside it)
      d.hangs = null; d.doors = 5; Object.assign(d.tapir!, { x: 200, y: 400 }); D.set(sim.e, world); D.stood = null; const n = d.falls;
      sim.stand(x < q[0] ? q[0] + 20 : q[0] + q[2] - 20, q[1]); for (let k = 0; k < 6; k++) sim.frame({}); Object.assign(sim.p, { x, y: q[1] - 20, vx: 0, vy: 60, grounded: false });
      let deep = 0, ok = 0; for (let k = 0; k < 360 && ok < 5; k++) { sim.frame({}); deep = Math.max(deep, sim.p.y); ok = sim.p.grounded && !d.hangs ? ok + 1 : 0; }
      if (d.falls > n) caught++;
      const w = `${world}, x ${Math.round(x)} off the floor at y ${q[1]}`; if (!ok) bad.push(`${w}: after 12 s he stands nowhere (${Math.round(sim.p.x)}, ${Math.round(sim.p.y)})`); else if (deep > low) bad.push(`${w}: he fell to y ${Math.round(deep)}`);
      if (e.lives !== lives || e.statHeartsLost !== hurt) { bad.push(`${w}: it cost a heart or a life`); break; }
    }
    return { drops: at.length, caught, bad };
  });
}
for (const easy of [false, true]) for (const world of ['awake', 'dream'] as const) test(`every fall ends on ground and costs nothing: ${world}, ${easy ? 'Easy' : 'Normal'}, off both ends of every floor and in every gap of the way`, () => {
  const r = falls(easy, world); assert.deepEqual(r.bad, []); assert.ok(r.drops > 60 && r.caught > 15, `${r.drops} drops, the mist had him ${r.caught} times`);
});
test('and this sees a gap where the mist does not catch him (planted, in each world)', () => {
  for (const world of ['awake', 'dream'] as const) assert.ok(falls(false, world, (d) => { Object.assign(d.row, { mist: 1e9, deep: undefined }); }).bad.some((q) => /he stands nowhere|he fell to y|a heart or a life/.test(q)), world);
});
