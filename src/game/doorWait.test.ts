/** A CHILD WHO WAITS DOES NOT STAND STILL (pieces/sentryPiece.ts ABOUT; READ-1 and DIRECT-63 in 7-5, 12-24), on the real engine in 7-5 itself: he forgot his friends, and at the shut door he hops, punches or wanders to
 *  and fro over the floor there. It opens all the same. Before, only his standing counted, and a fall
 *  into the hole behind him began it again: who wandered was held there for good, and there is no way back over the holes. */
import './headlessDom.ts';
import test from 'node:test';
import assert from 'node:assert/strict';
import { DIRECT_LEVELS } from './direct/registry.ts';
import { HALL75_TOY, hall75Layout, MARKS_75 } from './direct/hall75Harness.ts';
import { RealPlay, withFixtureConfig } from './realPlay.ts';
import { threadFixtureLevel } from './threadFixtureStage.ts';
import { setDifficulty } from './difficulty.ts';
import { GameEngine } from './engine.ts';
import { pilot } from '../../tools/engine/d75pilot.mjs';
import type { Pad } from './realPlay.ts';
import type { PieceHost } from './stagePiece.types.ts';
import type { SentryPiece } from './pieces/sentryPiece.ts';

const F = 1000, hop = (t: number, every: number): Pad => ({ jump: t % every < 0.2, press: t % every < 1 / 30 });
/** to and fro between two places, by their distance from the plate */
const pace = (a: number, b: number, jumps: boolean) => { let d = -1; return (t: number, x: number): Pad => { if (x < a) d = 1; else if (x > b) d = -1; return { left: d < 0, right: d > 0, ...(jumps ? hop(t, 1.1) : {}) }; }; };
const WAYS: Record<string, () => (t: number, x: number, y: number) => Pad> = {
  stands: () => () => ({}), 'hops against it': () => (t) => ({ right: true, ...hop(t, 0.9) }), punches: () => (t) => ({ right: true, punch: t % 0.7 < 1 / 30 }),
  'wanders, and hops': () => pace(-90, 30, true), 'walks to and fro': () => pace(-90, 30, false), 'into the hole behind him, twice': () => { const over = pace(-400, 30, false), then = pace(-90, 30, true); let falls = 0, inIt = false; return (t, x, y) => { if (y > F + 60) { if (!inIt) falls++; inIt = true; } else inIt = false; return (falls < 2 ? over : then)(t, x); }; },
  'any thumb': () => { let s = 7, d = 0, n = 0; return (t, x) => { if (n-- <= 0) { s = (s * 48271) % 2147483647; d = s % 3 - 1; n = 6 + (s >> 4) % 20; } return { left: (d < 0 && x > -90) || x > 60, right: x < -100 || (d > 0 && x <= 60), ...hop(t, 0.7 + 0.1 * (s % 5)) }; }; },
};
/** he was put back just now */
const last = new WeakMap<RealPlay, number>(), put = (r: RealPlay): boolean => { const y = last.get(r) ?? F; last.set(r, r.p.y); return y > F + 60 && r.p.y <= F; };
for (const s of ['normal', 'easy'] as const) test(`${s}: whatever he does at each of 7-5's three doors, and whomever he forgot, it opens within fifteen seconds of his coming near, and nobody comes in the picture out of nowhere`, () => {
  const had = DIRECT_LEVELS[HALL75_TOY]; setDifficulty(s); DIRECT_LEVELS[HALL75_TOY] = { id: HALL75_TOY, layouts: [{ normal: hall75Layout('normal'), easy: hall75Layout('easy') }] }; const bad: string[] = []; let most = 0, plays = 0;
  try {
    withFixtureConfig(threadFixtureLevel(HALL75_TOY), () => {
      for (const door of [0, 1, 2]) for (let mask = 1; mask < 1 << (door + 1); mask++) for (const [name, way] of Object.entries(WAYS)) {
        const r = new RealPlay(HALL75_TOY, 1), k = (r.e as unknown as { pieces: Array<{ kind: string }> }).pieces.find((q) => q.kind === 'sentry') as unknown as SentryPiece; r.safe = false; for (const h of k.halls.slice(0, door)) h.staysOpen();
        const open = () => k.halls[door].open, x0 = k.halls[door].row.plate.x0, men = k.men.men.filter((m) => m.row.comes), does = way();
        r.stand(x0 - 90, F); r.frame({}); men.forEach((m, i) => { if (i <= door && !(mask & (1 << i))) { Object.assign(m, { phase: 'awake', eyes: 1 }); k.men.bring(k.men.men.indexOf(m), x0 - 140 - 32 * i); } });
        let t = 0; const was = men.map((m) => ({ x: m.x, wall: m.phase === 'inside' }));
        while (!open() && t < 30) { r.frame(does(t, r.p.x - x0, r.p.y)); t += 1 / 30; const back = put(r); men.forEach((m, i) => { if (Math.abs(m.x - was[i].x) > 40 && m.phase !== 'inside' && !was[i].wall && !back && Math.abs(m.x - r.p.x) < 240) bad.push(`${name}, door ${door + 1}: he is there out of nowhere, ${Math.round(m.x - r.p.x)}`); was[i] = { x: m.x, wall: m.phase === 'inside' }; }); }
        plays++; most = Math.max(most, t); if (t > 15) bad.push(`${name}, door ${door + 1}, forgot ${mask}: ${open() ? t.toFixed(1) : 'NEVER'}`);
      }
    });
  } finally { setDifficulty('normal'); if (had) DIRECT_LEVELS[HALL75_TOY] = had; else delete DIRECT_LEVELS[HALL75_TOY]; }
  assert.equal(plays, 11 * 7); assert.deepEqual(bad, [], `the longest ${most.toFixed(1)} s`); console.log(`# ${s}: the longest ${most.toFixed(1)} s`);
});

for (const s of ['normal', 'easy'] as const) test(`${s}: his three friends stand at the last sill: wherever he stops on the slab right over them, looking left or right, they say goodbye, once (DIRECT-63: looking left, from no spot of it)`, () => {
  const had = DIRECT_LEVELS[HALL75_TOY]; setDifficulty(s); DIRECT_LEVELS[HALL75_TOY] = { id: HALL75_TOY, layouts: [{ normal: hall75Layout('normal'), easy: hall75Layout('easy') }] }; const Z = MARKS_75[s].sill, no: string[] = []; let tried = 0;
  try {
    withFixtureConfig(threadFixtureLevel(HALL75_TOY), () => {
      for (const face of [1, -1] as const) for (let x = -290; x <= -100; x += 38) {
        const r = new RealPlay(HALL75_TOY, 1), k = (r.e as unknown as { pieces: Array<{ kind: string }> }).pieces.find((q) => q.kind === 'sentry') as unknown as SentryPiece, men = k.men.men.filter((m) => m.row.comes), byes = () => k.log.filter((e) => e.what === 'goodbye').length; r.safe = false;
        for (const h of k.halls) h.staysOpen(); men.forEach((m, i) => Object.assign(m, { phase: 'awake', eyes: 1, x: Z - 60 - 80 * i, y: F }));
        const put = (at: number, up: number, facing: 1 | -1) => { r.stand(Z + at, F - up); r.p.facing = facing; };
        // (he is on ahead, out of their sight, till they stand there)
        for (let i = 0; i < 240; i++) { put(520, 580, 1); r.frame({}); } assert.ok(men.every((m) => !m.goes && m.x < Z), men.map((m) => Math.round(m.x - Z)).join()); assert.equal(byes(), 0, 'not before he is there');
        put(x, 215, face); for (let i = 0; i < 150; i++) { r.frame({}); r.p.facing = face; } tried++; if (byes() !== 1) no.push(`${x} ${face > 0 ? 'right' : 'left'}: ${byes()}`);
      }
    });
  } finally { setDifficulty('normal'); if (had) DIRECT_LEVELS[HALL75_TOY] = had; else delete DIRECT_LEVELS[HALL75_TOY]; }
  assert.equal(tried, 12); assert.deepEqual(no, []);
});

const RUNS: ReadonlyArray<readonly [number, number]> = [[390, 844], [844, 390], [360, 640], [640, 360], [820, 1180], [1180, 820]];
for (const s of ['normal', 'easy'] as const) test(`${s}: who runs on through the last door and up the steps and never stops sees his three friends say goodbye all the same, once, all of them in his picture, for most of a second; on six screens, a sure thumb and a slow one (the lead, 12-24: 0 of 24 did)`, () => {
  const had = DIRECT_LEVELS[HALL75_TOY]; setDifficulty(s); DIRECT_LEVELS[HALL75_TOY] = { id: HALL75_TOY, layouts: [{ normal: hall75Layout('normal'), easy: hall75Layout('easy') }] }; const M = MARKS_75[s], bad: string[] = []; let plays = 0, least = 9;
  try {
    withFixtureConfig(threadFixtureLevel(HALL75_TOY), () => {
      for (const [w, h] of RUNS) for (const sloppy of [0, 0.6]) {
        const r = new RealPlay(HALL75_TOY, 1), e = r.e as unknown as { pieces: Array<{ kind: string }>; updateCamera(): void; viewCssW: number; viewCssH: number; introT: number; applyZoom(): void; camera: { x: number; y: number; viewportWidth: number; viewportHeight: number } }, k = e.pieces.find((q) => q.kind === 'sentry') as unknown as SentryPiece; r.safe = false;
        // (the page's own camera, as it is on that phone)
        e.updateCamera = (GameEngine.prototype as unknown as { updateCamera(): void }).updateCamera.bind(e); e.viewCssW = w; e.viewCssH = h; e.introT = 99; e.applyZoom();
        for (const q of k.halls.slice(0, 2)) q.staysOpen(); const men = k.men.men.filter((m) => m.row.comes), x0 = k.halls[2].row.plate.x0; r.stand(x0 - 40, F); r.frame({}); men.forEach((m, i) => { Object.assign(m, { phase: 'awake', eyes: 1 }); k.men.bring(k.men.men.indexOf(m), x0 - 140 - 32 * i); });
        let z = 11, t = 0, seen = 0, out = false; const go = pilot(M, { sloppy, rnd: () => (z = (z * 48271) % 2147483647) / 2147483647 }) as (q: unknown) => Pad, sees = () => { const c = e.camera; return men.every((m) => m.x > c.x + 20 && m.x < c.x + c.viewportWidth - 20 && m.y - 110 > c.y && m.y < c.y + c.viewportHeight); };
        while (t < 60 && !out) {
          r.frame(go({ x: r.p.x, y: r.p.y, vy: r.p.vy, g: r.p.grounded, heavy: true, doors: k.halls, men: k.men.men.map((m) => ({ x: m.x, id: m.row.id, dust: m.row.dust, comes: !!m.row.comes, phase: m.phase, moss: m.moss, given: m.given })) })); t += 1 / 30;
          if (men.some((m) => m.phase === 'moss' && m.moss > 0.2) && sees()) seen += 1 / 30; out = Math.abs(r.p.x - M.exit.x) < 60 && Math.abs(r.p.y - M.exit.floor) < 8;
        }
        const byes = () => k.log.filter((q) => q.what === 'goodbye').length; plays++; const n = byes(); least = Math.min(least, seen); if (!out || n !== 1 || seen < 0.6) bad.push(`${w} x ${h}, ${sloppy}: out ${out}, ${n} goodbyes, seen for ${seen.toFixed(1)} s`);
        // (put back at the flag before the door, he comes by again and sees it once more, and once)
        if (!sloppy && w === 390) { r.stand(x0 - 40, F); k.respawn((e as unknown as { pieceHost: PieceHost }).pieceHost); for (let i = 0; i < 400; i++) { r.stand(M.sill + (i < 300 ? 80 : -60), F - (i < 300 ? 60 : 180)); r.frame({}); } if (byes() !== n + 1) bad.push(`put back: ${byes() - n} more`); }
      }
    });
  } finally { setDifficulty('normal'); if (had) DIRECT_LEVELS[HALL75_TOY] = had; else delete DIRECT_LEVELS[HALL75_TOY]; }
  assert.equal(plays, 12); assert.deepEqual(bad, []); console.log(`# ${s}: seen for ${least.toFixed(1)} s at the least`);
});
