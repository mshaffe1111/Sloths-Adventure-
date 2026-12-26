/**
 * WHO PLAYS "WHOEVER WAKES COMES ALONG" (ENG-W7SENTRY; toy 7-95), on the real engine at 30 frames: npx tsx tools/inspect/alongPlay.ts [--seeds 5]
 *   sure   knocks on both clean ones, hops every tile, and with both of them behind him stops on the firm step and past the row till they are over
 *   runs   the same, and never stops: they run after him, two on a tile, down they go
 *   treads runs, and over the tiles as if they were floor
 *   past   wakes the first, runs past the third and straight to the door, and touches nothing (SCOUT-W7's case)
 *   child  knocks on everybody, sometimes hops and sometimes not, sometimes stops and sometimes not, goes back for a friend who is not at the door
 */
import '../../src/game/headlessDom.ts';
import { RealPlay, withFixtureConfig, type Pad } from '../../src/game/realPlay.ts';
import { DIRECT_LEVELS } from '../../src/game/direct/registry.ts';
import { ALONG, ALONG_TOY, alongRoomsLayout, alongToyLayout } from '../../src/game/direct/alongHarness.ts';
import { threadFixtureLevel } from '../../src/game/threadFixtureStage.ts';
import { setDifficulty } from '../../src/game/difficulty.ts';
import type { SentryPiece } from '../../src/game/pieces/sentryPiece.ts';

export type Goer = 'sure' | 'runs' | 'treads' | 'past' | 'child';
/** where he stands at the door */
export const AT = ALONG.door - 30;
export interface Went { out: boolean; t: number; sinks: number; still: number; stillAt: number; hurt: number; log: SentryPiece['log'] }
export function onAlong<R>(s: 'normal' | 'easy', fn: () => R, rooms = false): R {
  const lay = rooms ? alongRoomsLayout : alongToyLayout; setDifficulty(s); DIRECT_LEVELS[ALONG_TOY] = { id: ALONG_TOY, layouts: [{ normal: lay('normal'), easy: lay('easy') }] };
  try { return withFixtureConfig(threadFixtureLevel(ALONG_TOY), fn); } finally { delete DIRECT_LEVELS[ALONG_TOY]; setDifficulty('normal'); }
}
/** him in the hall, and a thumb for him; `each` after every frame */
export function goer(each?: () => void, cracks: ReadonlyArray<readonly [number, number]> = ALONG.cracks) {
  const r = new RealPlay(ALONG_TOY, 1), k = (r.e as unknown as { pieces: Array<{ kind: string }> }).pieces.find((q) => q.kind === 'sentry') as unknown as SentryPiece; r.safe = false;
  // (no picture here: what a sideways phone shows at the most. A piece that can speak starts the camera, realPlay.ts)
  (r.e as unknown as { updateCamera: () => void }).updateCamera = () => { /* none */ };
  const q = { r, k, t: 0, still: 0, most: 0, at: 0,
    frame(pad: Pad = {}) { r.frame(pad); q.t += 1 / 30; if (Math.abs(r.p.vx) < 8 && r.p.grounded && !k.hall!.through) { q.still += 1 / 30; if (q.still > q.most) { q.most = q.still; q.at = r.p.x; } } else q.still = 0; each?.(); },
    wait(f: () => boolean, most = 12) { let n = 0; while (!f() && n++ < most * 30) q.frame(); return f(); },
    /** to x; `hop(i)`: whether he hops tile i; out of a hole he always hops */
    to(x: number, hop: (i: number) => boolean = () => true, most = 25) {
      let j = 0, n = 0; while (Math.abs(r.p.x - x) > 10 && n++ < most * 30) {
        const d = r.p.x < x ? 1 : -1, i = cracks.findIndex(([a, b]) => { const lip = d > 0 ? a - r.p.x : r.p.x - b; return lip < 28 && lip > -4; }), deep = r.p.grounded && r.p.y > ALONG.floor + 20, up = r.p.grounded && ((i >= 0 && hop(i)) || deep);
        if (up) j = deep ? 20 : 12; q.frame({ right: d > 0, left: d < 0, press: up || (deep && j === 8), jump: j-- > 0 });
      }
    },
    knock(i: number, hop?: (i: number) => boolean) { q.to(k.men.men[i].x - 40, hop); q.frame({ right: true }); q.frame({ punch: true }); q.wait(() => k.men.men[i].phase === (k.men.men[i].dust ? 'shivers' : 'awake'), 7); } };
  return q;
}
export function along(who: Goer, s: 'normal' | 'easy', seed = 1): Went {
  let z = seed * 7919; const rnd = () => (z = (z * 16807) % 2147483647) / 2147483647;
  return onAlong(s, () => {
    const q = goer(), hp = q.r.p.hp, { k } = q, h = k.hall!; q.wait(() => q.r.p.grounded, 1); q.knock(0);
    if (who === 'child') { q.knock(1); q.wait(() => k.men.men[1].phase === 'asleep', 2); }
    const hop = () => who !== 'treads' && (who !== 'child' || rnd() < 0.7), over = (x: number) => () => k.men.men.every((m) => !m.row.comes || m.phase === 'asleep' || m.x > x), stops = () => who === 'sure' || (who === 'child' && rnd() < 0.5), C = ALONG.cracks;
    if (who !== 'past') q.knock(2, hop);
    for (const i of [3, 4, 5]) if (stops()) { q.to(C[i][1] + 95, hop); q.wait(over(C[i][1]), 6); }
    q.to(AT, hop);
    for (let tries = 0; tries < 6 && !h.open; tries++) { if (q.wait(() => h.open, 7)) break; const last = k.men.men.filter((m) => m.row.comes && !m.stands).sort((a, b) => a.x - b.x)[0]; if (last?.phase === 'asleep') q.knock(k.men.men.indexOf(last)); else if (last) q.to(last.x + 60); q.to(AT); }
    q.to(ALONG.door + 80, () => false, 4); const t = q.t; q.wait(() => k.log.some((e) => e.what === 'goodbye'), 6);
    return { out: h.through && k.log.some((e) => e.what === 'goodbye'), t, sinks: k.log.filter((e) => e.what === 'sinks').length, still: q.most, stillAt: q.at, hurt: hp - q.r.p.hp, log: k.log };
  });
}
if (process.argv[1]?.endsWith('alongPlay.ts')) {
  const i = process.argv.indexOf('--seeds'), n = i > 0 ? Number(process.argv[i + 1]) : 3;
  for (const s of ['normal', 'easy'] as const) for (const who of ['sure', 'runs', 'treads', 'past', 'child'] as const) for (let seed = 1; seed <= (who === 'child' ? n : 1); seed++) { const q = along(who, s, seed); console.log(`${s} ${who} ${seed}: ${q.out ? 'out' : 'NOT OUT'} in ${q.t.toFixed(1)} s, down in the sand ${q.sinks}, longest still ${q.still.toFixed(1)} s at x ${Math.round(q.stillAt)}, hurt ${q.hurt}`); if (process.argv.includes('--say')) console.log('   ' + q.log.map((e) => `${e.t.toFixed(1)}:${e.what}${e.who}`).join(' ')); }
}
