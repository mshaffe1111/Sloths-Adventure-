/**
 * THE LAST STAIR SIDE BY SIDE (direct/stairHarness.ts), on the bare engine: a hand that goes in at the window, knocks, climbs, treads on the face and climbs the stair to its friend and the last door.
 *   npx tsx tools/inspect/stairPlay.ts [--runs 100]
 */
import '../../src/game/headlessDom.ts';
import { pathToFileURL } from 'node:url';
import { RealPlay, withFixtureConfig, type Pad } from '../../src/game/realPlay.ts';
import { DIRECT_LEVELS } from '../../src/game/direct/registry.ts';
import { STAIR, STAIR_TOY, stairLayout } from '../../src/game/direct/stairHarness.ts';
import { threadFixtureLevel } from '../../src/game/threadFixtureStage.ts';
import { setDifficulty } from '../../src/game/difficulty.ts';
import type { WaysPiece } from '../../src/game/pieces/waysPiece.ts';
import { HANDS, type Setting } from './footPlay.ts';

export function onStair<T>(s: Setting, fn: () => T): T {
  setDifficulty(s); const had = DIRECT_LEVELS[STAIR_TOY]; DIRECT_LEVELS[STAIR_TOY] = { id: STAIR_TOY, layouts: [{ normal: stairLayout('normal'), easy: stairLayout('easy') }] };
  try { return withFixtureConfig(threadFixtureLevel(STAIR_TOY), fn); } finally { setDifficulty('normal'); if (had) DIRECT_LEVELS[STAIR_TOY] = had; else delete DIRECT_LEVELS[STAIR_TOY]; }
}
export function onStep() {
  const r = new RealPlay(STAIR_TOY, 1), p = r.p, k = (r.e as unknown as { pieces: Array<{ kind: string }> }).pieces.find((q) => q.kind === 'ways') as unknown as WaysPiece; r.safe = false; let t = 0;
  const e = r.e as unknown as { pieceHost: Parameters<WaysPiece['respawn']>[0]; exitTotemReached: boolean };
  return { r, p, k, e, frame: (pad: Pad = {}) => { r.frame(pad); t += 1 / 30; }, X: () => p.x - STAIR.x0, h: () => STAIR.foot - p.y, s: () => k.runs[0], get t() { return t; } };
}
export interface Climb { done: boolean; t: number; /** he was taken up behind the window so long after they changed (s) */ taken: number; /** on the stair: how far his friend was over the highest place Pokey had stood on, at most, and how far under Pokey's feet as he stood, at most and in the middle (px) */ over: number; under: number; middle: number;
  /** Pokey at the top, how long till his friend was (s) */ waited: number }
export function climbStair(who: keyof typeof HANDS, s: Setting, seed: number): Climb {
  return onStair(s, () => {
    let z = (seed * 48271) % 2147483647; const rand = () => (z = (z * 16807) % 2147483647) / 2147483647, q = onStep(), H = HANDS[who], end = () => q.e.exitTotemReached || q.t > 150, step = [STAIR.low, STAIR.mid, STAIR.stone, STAIR.floor, ...STAIR.steps, [340, 490, STAIR.top]] as ReadonlyArray<readonly [number, number, number]>;
    let stood = Infinity, over = -Infinity, up = NaN; const under: number[] = [];
    const f = (pad: Pad = {}) => { q.frame(pad); const w = q.s(); if (w.at === 'out1' && w.doing === 'rides') { if (q.p.grounded) { stood = Math.min(stood, q.p.y); under.push(w.y - q.p.y); } if (stood < Infinity) over = Math.max(over, stood - w.y); } if (Number.isNaN(up) && q.p.grounded && q.h() > STAIR.top - 4) up = q.t; };
    const pause = (n: number) => { for (let i = 0; i < n * 30 && !end(); i++) f(); }, think = () => pause(H.wait * (0.6 + 0.8 * rand())), off = () => (rand() * 2 - 1) * H.off;
    const go = (x: number) => { for (let i = 0; i < 200 && Math.abs(q.X() - x) > 7 && q.p.grounded && !end(); i++) f(q.X() < x ? { right: true } : { left: true }); f(); };
    const hop = (x: number) => { const aim = x + off() / 2; for (let i = 0; i < 80 && !end(); i++) { const d = aim - q.X(); f({ ...(Math.abs(d) > 6 ? (d > 0 ? { right: true } : { left: true }) : {}), press: i === 0 || i === 11, jump: true }); if (i > 5 && q.p.grounded) break; } f(); };
    pause(0.5); go(STAIR.spot + 60); let last = -9;
    while (!end()) {
      if (!q.p.grounded) { f(); continue; } const h = q.h(), S = q.s().stones[0], n = step.findIndex((k) => Math.abs(h - k[2]) < 6); if (n !== last) { last = n; think(); if (!q.p.grounded) continue; }
      if (n < 0) { if (!q.s().shut[0]) { f(); continue; } if (!(S.heard >= 0) && !S.pushed && !S.good) { go(STAIR.spot + 4); for (let i = 0; i < 12; i++) f({ left: true }); } go(420); hop(485); }
      else if (n === 1 && S.out < 1) { if (S.heard >= 0 || S.pushed) f(); else hop(485); }
      else if (n === 1) { go(560); hop(395); }
      else if (n === 2) hop(540);
      else if (n === 3) { go(595); hop(430); }
      else if (n === step.length - 1) { if (q.s().at === 'out2') { if (q.X() > 330) hop(300); else if (q.s().ended) f({ left: true }); else f(); } else f(); }
      else { const k = step[n + 1]; hop((k[0] + k[1]) / 2); }
    }
    const L = q.k.log, at = (w: string, id?: string) => L.find((e) => e.what === w && (!id || e.id === id))?.t ?? NaN; under.sort((a, b) => a - b);
    return { done: q.e.exitTotemReached, t: q.t, taken: at('there', 'out1') - at('there', 'out0'), over, under: under.at(-1) ?? NaN, middle: under[under.length >> 1] ?? NaN, waited: at('there', 'out2') - up };
  });
}
if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  const N = Number(process.argv[process.argv.indexOf('--runs') + 1]) || 100;
  for (const s of ['normal', 'easy'] as const) for (const who of ['sure', 'ordinary', 'child'] as const) { const R = Array.from({ length: N }, (_, i) => climbStair(who, s, i + 1)), mx = (k: keyof Climb) => Math.max(...R.map((r) => Number(r[k]))).toFixed(1); console.log(`${s}, ${who}: through the last door ${R.filter((r) => r.done).length} of ${N}; behind the window up in ${mx('taken')} s; over Pokey at most ${mx('over')} px; under his feet at most ${mx('under')}, in the middle ${mx('middle')}; Pokey waits for him at the top at most ${mx('waited')} s`); }
}
