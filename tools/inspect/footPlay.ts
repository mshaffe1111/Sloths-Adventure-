/**
 * THE TOWER'S STOREY 400 HIGH (direct/footHarness.ts), on the bare engine: hands that knock, climb and hop on to the stone, and hands that do anything but knock: does anybody get up without it?
 *   npx tsx tools/inspect/footPlay.ts [--runs 40] [--cheats 400]
 */
import '../../src/game/headlessDom.ts';
import { pathToFileURL } from 'node:url';
import { RealPlay, withFixtureConfig, type Pad } from '../../src/game/realPlay.ts';
import { DIRECT_LEVELS } from '../../src/game/direct/registry.ts';
import { FOOT, FOOT_TOY, footLayout } from '../../src/game/direct/footHarness.ts';
import { threadFixtureLevel } from '../../src/game/threadFixtureStage.ts';
import { setDifficulty } from '../../src/game/difficulty.ts';
import type { WaysPiece } from '../../src/game/pieces/waysPiece.ts';

export type Setting = 'normal' | 'easy';
export function onFoot<T>(s: Setting, fn: () => T): T {
  setDifficulty(s); const had = DIRECT_LEVELS[FOOT_TOY]; DIRECT_LEVELS[FOOT_TOY] = { id: FOOT_TOY, layouts: [{ normal: footLayout('normal'), easy: footLayout('easy') }] };
  try { return withFixtureConfig(threadFixtureLevel(FOOT_TOY), fn); } finally { setDifficulty('normal'); if (had) DIRECT_LEVELS[FOOT_TOY] = had; else delete DIRECT_LEVELS[FOOT_TOY]; }
}
const rnd = (seed: number) => { let z = (seed * 48271) % 2147483647; return () => (z = (z * 16807) % 2147483647) / 2147483647; };
export type Held = 'upright' | 'sideways';
export function climber(held: Held = 'upright') {
  const r = new RealPlay(FOOT_TOY, 1), p = r.p, k = (r.e as unknown as { pieces: Array<{ kind: string }> }).pieces.find((q) => q.kind === 'ways') as unknown as WaysPiece; r.safe = false; let t = 0;
  // (no picture is drawn here: what the tower's piece asks for, held upright, or sideways)
  const host = (r.e as unknown as { pieceHost: object }).pieceHost, up = held === 'upright'; Object.defineProperty(host, 'view', { configurable: true, get: () => ({ x: FOOT.x0 - (up ? 0 : 300), y: p.y - (up ? 330 : 200), w: up ? 652 : 1250, h: up ? 1410 : 578, zoom: 1 }) });
  const frame = (pad: Pad = {}) => { r.frame(pad); t += 1 / 30; };
  return { r, p, k, frame, X: () => p.x - FOOT.x0, h: () => FOOT.foot - p.y, s: () => k.runs[0], get t() { return t; } };
}
export const HANDS = { sure: { wait: 0.05, off: 0 }, ordinary: { wait: 0.35, off: 14 }, child: { wait: 0.9, off: 26 } } as const;
/** one climb: `late`: he stays at the foot and watches till the stone is out */
export function climbs(who: keyof typeof HANDS, s: Setting, seed: number, late = false, held: Held = 'upright'): { up: boolean; t: number; still: number; falls: number; knocks: number; waited: number } {
  return onFoot(s, () => {
    const q = climber(held), rand = rnd(seed), H = HANDS[who], off = () => (rand() * 2 - 1) * H.off; let still = 0, worst = 0, falls = 0, high = 0, waited = 0;
    const f = (pad: Pad = {}) => { q.frame(pad); still = Object.keys(pad).length ? 0 : still + 1 / 30; worst = Math.max(worst, still); if (q.p.grounded) { if (q.h() < high - 40) falls++; high = q.h(); } };
    const pause = (n: number) => { for (let i = 0; i < n * 30; i++) f(); }, think = () => pause(H.wait * (0.6 + 0.8 * rand())), over = () => q.h() > FOOT.storey - 4 && q.p.grounded, end = () => over() || q.t > 90;
    const go = (x: number) => { x += off() / 2; for (let i = 0; i < 120 && Math.abs(q.X() - x) > 7 && q.p.grounded && !end(); i++) f(q.X() < x ? { right: true } : { left: true }); f(); f(); };
    const hop = (x: number, one = false) => { const aim = x + off(), second = 11 + Math.round((off() / 26) * 3.6); for (let i = 0; i < 80 && !end(); i++) { const d = aim - q.X(); f({ ...(Math.abs(d) > 6 ? (d > 0 ? { right: true } : { left: true }) : {}), press: i === 0 || (!one && i === second), jump: true }); if (i > 5 && q.p.grounded) break; } f(); };
    pause(0.5); let last = '';
    while (!end()) {
      if (!q.p.grounded) { f(); continue; } const h = q.h(), S = q.s().stones[0], out = S.out >= 1 && (S.good || S.stay < 3), called = S.heard >= 0 || S.pushed || q.s().push === 0, L = [FOOT.low, FOOT.mid, FOOT.stone].findIndex(([, , y]) => Math.abs(h - y) < 6), now = `${L}${out}${called}${q.s().doing === 'sleeps'}${q.s().treads[0].heard > 0}`; if (now !== last) { last = now; think(); if (end() || !q.p.grounded) continue; }
      if (L < 0) { if (q.s().doing === 'sleeps') { if (Number.isNaN(q.s().woken)) { go(FOOT.friend - 62); f({ right: true }); f({ punch: true }); } f(); } else if (Number.isNaN(q.s().treads[0].heard) && !q.s().treads[0].done) go(50); else if (!called && !out) { go(268); for (let i = 0; i < 14 && q.s().stones[0].heard !== 0; i++) f({ right: true }); if (late) while (q.s().stones[0].out < 1 && !end()) f(); } else { go(228); hop(158, true); } }
      else if (L === 0) hop(48, true); else if (L === 1) { if (out) { go(78); hop(246); } else if (called) { waited += 1 / 30; f(); } else hop(160 + 60); } else hop(110);
    }
    return { up: over(), t: q.t, still: worst, falls, knocks: q.k.log.filter((e) => e.what === 'knock').length, waited };
  });
}
/** any thumb there is, that never gets a stone (the slot is held shut): the highest he ever stands (px over the foot) */
export function cheat(s: Setting, seed: number, secs = 40): { stood: number; x: number; /** the furthest right he ever is, under the upper floor */ right: number } {
  return onFoot(s, () => {
    const q = climber(), rand = rnd(seed), best = { stood: 0, x: 0, right: 0 }; let d = 0, j = 0;
    for (let i = 0; i < secs * 30; i++) {
      Object.assign(q.s().stones[0], { out: 0, heard: NaN, pushed: false, kept: false });
      // (from time to time he stands on the highest ledge, so that all his tries are not at the foot)
      if (i % 90 === 0) { const L = [FOOT.low, FOOT.mid][Math.floor(rand() * 2)]; Object.assign(q.p, { x: FOOT.x(L[0] + rand() * (L[1] - L[0])), y: FOOT.y(L[2]), vx: 0, vy: 0, grounded: true }); }
      if (i % 7 === 0) d = rand() < 0.45 ? 1 : rand() < 0.8 ? -1 : 0; const press = rand() < 0.14; if (press) j = 4 + Math.floor(rand() * 14); q.frame({ right: d > 0, left: d < 0, up: rand() < 0.2, press, jump: j-- > 0, punch: rand() < 0.05 });
      if (q.h() < FOOT.storey - 20) best.right = Math.max(best.right, q.X()); if (q.p.grounded && q.h() > best.stood) { best.stood = q.h(); best.x = q.X(); }
    }
    return best;
  });
}
if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  const arg = (k: string, d: string) => { const i = process.argv.indexOf(k); return i > 0 ? process.argv[i + 1] : d; }, N = Number(arg('--runs', '40')), C = Number(arg('--cheats', '400')), mid = (L: number[]) => [...L].sort((a, b) => a - b)[L.length >> 1];
  for (const s of ['normal', 'easy'] as const) {
    for (const held of ['upright', 'sideways'] as const) for (const who of ['sure', 'ordinary', 'child'] as const) for (const late of [false, true]) { const R = Array.from({ length: N }, (_, i) => climbs(who, s, i + 1, late, held)); console.log(`${s}, ${held}, ${who}${late ? ', watches from the foot' : ''}: up ${R.filter((r) => r.up).length} of ${N}, middle ${mid(R.map((r) => r.t)).toFixed(1)} s, falls ${(R.reduce((a, r) => a + r.falls, 0) / N).toFixed(1)}, knocks ${(R.reduce((a, r) => a + r.knocks, 0) / N).toFixed(1)}, stands for the stone ${mid(R.map((r) => r.waited)).toFixed(1)} s, thumb still at most ${Math.max(...R.map((r) => r.still)).toFixed(1)} s`); }
    const B = Array.from({ length: C }, (_, i) => cheat(s, i + 1)).sort((a, b) => b.stood - a.stood); console.log(`${s}, never a stone, ${C} hands of 40 s: the highest anybody stood ${B[0].stood.toFixed(0)} (at x ${B[0].x.toFixed(0)}); the floor is at ${FOOT.storey}`);
  }
}
