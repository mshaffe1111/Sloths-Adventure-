/**
 * THE HANDS THAT GO UP THE TOWER (ENG-W6MUD; twoWays.ts, direct/waysHarness.ts), on the real engine, by the pad. Each looks where Pokey is and what is open, and does the next thing:
 *   sure       no wait, no slip, and he goes on while his friend is still on his way up (the kept knock)
 *   ordinary   0.35 s before each thing, 14 px and 0.06 s off, waits till he has seen it
 *   child      0.9 s before each thing, 26 px and 0.12 s off; one hop in six is only half a hop
 *   wild       any button for a while, then the sure hand takes over: wherever he has left things, the way up must be open
 *   npx tsx tools/difficulty/waysHand.ts [--runs 20] [--easy]
 */
import { pathToFileURL } from 'node:url';
import '../../src/game/headlessDom.ts';
import { DT, RealPlay, withFixtureConfig, type Pad } from '../../src/game/realPlay.ts';
import { threadFixtureLevel } from '../../src/game/threadFixtureStage.ts';
import { DIRECT_LEVELS } from '../../src/game/direct/registry.ts';
import { TOWER, WAYS_TOY, waysToyLayout } from '../../src/game/direct/waysHarness.ts';
import type { WaysPiece } from '../../src/game/pieces/waysPiece.ts';
import { setDifficulty } from '../../src/game/difficulty.ts';

export const HANDS = { sure: { wait: 0.05, x: 0, t: 0, half: 0, ahead: true }, ordinary: { wait: 0.35, x: 14, t: 0.06, half: 0.03, ahead: false }, child: { wait: 0.9, x: 26, t: 0.12, half: 0.16, ahead: false } } as const;
export type Hand = keyof typeof HANDS;
export interface Climb { done: boolean; time: number; falls: number; onTile: number; leftFace: number; kept: number; still: number; stillAt: string; fell: string[]; hurt: number; ends: string; log: string[] }
const rnd = (seed: number) => { let a = seed * 2654435761 >>> 0; return () => { a = (a + 0x6d2b79f5) >>> 0; let t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; };

export function onTower<T>(easy: boolean, fn: () => T): T {
  const had = DIRECT_LEVELS[WAYS_TOY];
  DIRECT_LEVELS[WAYS_TOY] = { id: WAYS_TOY, layouts: [{ normal: waysToyLayout('normal'), easy: waysToyLayout('easy') }] };
  // (the engine reads the player's own setting: withSetting only turns the generator's dials, and Easy was Normal)
  setDifficulty(easy ? 'easy' : 'normal');
  try { return withFixtureConfig(threadFixtureLevel(WAYS_TOY), fn); } finally { setDifficulty('normal'); if (had) DIRECT_LEVELS[WAYS_TOY] = had; else delete DIRECT_LEVELS[WAYS_TOY]; }
}
export const pieceOf = (sim: RealPlay): WaysPiece => (sim.e as unknown as { pieces: Array<{ kind: string }> }).pieces.find((q) => q.kind === 'ways') as unknown as WaysPiece;

/** one climb. `wild`: so many seconds of nonsense first. `stops`: he lets go of the thumb as he lands on the tile, and thinks before he knocks */
export function climbTower(hand: Hand, seed: number, easy = false, wild = 0, cap = 240, stops = false): Climb {
  return onTower(easy, () => {
    const sim = new RealPlay(WAYS_TOY, 1), p = sim.p, w = pieceOf(sim), H = HANDS[hand], r = rnd(seed), off = (n: number) => (r() * 2 - 1) * n;
    sim.safe = false;
    let worstAt = '', act = '';
    const fell: string[] = [], lives = sim.e.lives;
    let t = 0, still = 0, worst = 0, high = 0, falls = 0;
    const X = () => p.x - TOWER.x0, h = () => TOWER.foot - p.y, s = () => w.runs[0], over = () => s().ended || t > cap + wild;
    const f = (pad: Pad) => { sim.frame(pad); t += DT; const none = !Object.keys(pad).length; still = none ? still + DT : 0; if (t > wild && still > worst) { worst = still; worstAt = `h${Math.round(h())} ${act}: ${w.log.at(-1)?.what} ${w.log.at(-1)?.id}, he ${s().at} ${s().doing}`; } if (p.grounded) { if (h() < high - 100) { falls++; fell.push(act); } high = h(); } };
    const pause = (n: number) => { for (let k = 0; k < n / DT && !over(); k++) f({}); };
    const go = (x: number, near = 7) => { x += off(H.x * 0.5); for (let k = 0; k < 150 && !over() && Math.abs(X() - x) > near && p.grounded; k++) f(X() < x ? { right: true } : { left: true }); f({}); f({}); };
    const hop = (x: number) => { const half = r() < H.half, second = 11 + Math.round(off(H.t) / DT), aim = x + off(H.x); for (let k = 0; k < 90 && !over(); k++) { const d = aim - X(); f({ ...(Math.abs(d) > 6 ? (d > 0 ? { right: true } : { left: true }) : {}), press: k === 0 || (!half && k === second), jump: k < 9 || (!half && k >= second && k < second + 11) }); if (p.grounded && k > 6) break; } };
    const push = (d: 1 | -1) => { for (let k = 0; k < 14 && !over() && p.grounded; k++) f(d > 0 ? { right: true } : { left: true }); };
    for (; t < wild; ) { const n = 1 + Math.floor(r() * 18), a = r(), b = r(); for (let k = 0; k < n && t < wild; k++) f({ ...(a < 0.42 ? { right: true } : a < 0.84 ? { left: true } : {}), press: k === 0 && b < 0.5, jump: b < 0.5 && k < 9, punch: k === 0 && b > 0.85 }); }
    const out = (i: number) => s().stones[i].out >= 1 && (s().stones[i].good || s().stones[i].stay < 3), called = (i: number) => s().stones[i].heard >= 0 || s().push === i || s().stones[i].pushed, done = (i: number) => s().treads[i].done, met = (i: number, at: string) => (H.ahead ? done(i) || s().treads[i].heard > 0 : s().at === at || w.rows[0].stands.findIndex((q) => q.id === s().at) > w.rows[0].stands.findIndex((q) => q.id === at));
    while (!over()) {
      if (!p.grounded) { f({}); continue; }
      const x = X(), y = h(), was = act;
      const on = (a: number, b: number, q: number) => x > a - 16 && x < b + 16 && Math.abs(y - q) < 14;
      const outside = x < 300;
      // [what he does here, how]
      const next = (): [string, () => void] => {
        if (y > 940) return x > 460 ? (done(3) || s().treads[3].heard > 0 ? (s().at === 'out4' && s().doing === 'waits' ? ['over to him', () => { go(500); hop(300); }] : ['waits', () => pause(0.1)]) : ['the last face', () => go(595)]) : ['beside him', () => { go(314); pause(0.2); }];
        if (outside) {
          if (y < 14) return out(0) ? ['up on A', () => { go(170); hop(240); }] : called(0) ? ['waits', () => { if (Math.abs(x - 170) > 20) go(170); else pause(0.1); }] : ['knocks A', () => { go(268); push(1); }];
          if (on(200, 300, 125)) return ['the first ledge', () => hop(110)];
          if (on(0, 150, 240)) return !done(0) && !(s().treads[0].heard > 0) ? ['the first face', () => go(45)] : !met(0, 'in1') ? ['waits', () => { if (x > 72) go(45); else pause(0.1); }] : out(1) ? ['up on B', () => { go(130); hop(245); }] : called(1) ? ['waits', () => { if (x > 72) go(40); else pause(0.1); }] : ['over to the tile', () => { go(130); hop(262); if (!stops) push(1); }];
          if (on(212, 300, 240)) return !called(1) && !out(1) ? ['knocks B', () => { go(272); push(1); }] : ['back from the tile', () => hop(60)];
          if (on(200, 300, 365)) return ['the second ledge', () => hop(105)];
          if (on(0, 150, 480)) return !done(1) ? (x > 106 ? ['stays', () => f({})] : ['against the wind', () => { for (let k = 0; k < 9 && X() < 122; k++) f({ right: true }); f({}); }]) : ['the window', () => { go(135); hop(262); }];
          if (on(225, 340, 480)) return done(1) ? ['in', () => go(480)] : ['back to the face', () => hop(110)];
        } else {
          if (Math.abs(y - 480) < 14) return !done(1) ? ['out again', () => { go(262); hop(110); }] : out(2) ? ['up on C', () => { go(470); hop(395); }] : called(2) ? ['waits', () => { if (Math.abs(x - 475) > 20) go(475); else pause(0.1); }] : s().shut[0] >= 1 ? ['knocks C', () => { go(369); push(-1); }] : ['waits', () => { if (x < 420) go(440); else pause(0.1); }];
          if (on(340, 440, 605)) return ['the third ledge', () => hop(530)];
          if (on(500, 640, 720)) return !done(2) && !(s().treads[2].heard > 0) ? ['the third face', () => go(595)] : !met(2, 'out3') ? ['waits', () => pause(0.1)] : out(3) ? ['up on D', () => { go(518); hop(395); }] : called(3) ? ['waits', () => pause(0.1)] : ['over to the last spot', () => { go(515); hop(368); }];
          if (on(340, 390, 720)) return !called(3) && !out(3) ? ['knocks D', () => { go(368); push(-1); }] : ['back', () => hop(530)];
          if (on(340, 440, 845)) return ['the last ledge', () => hop(520)];
          if (y < 460) return ['down here', () => { go(x < 500 ? 380 : 600); hop(x < 500 ? 380 : 600); }];
        }
        return ['lost', () => { go(x + (r() < 0.5 ? -40 : 40)); }];
      };
      const [name, how] = next();
      act = name;
      if (name !== was && name !== 'waits' && name !== 'stays') pause(Math.max(0.03, H.wait * (0.6 + 0.8 * r())));
      if (!over() && p.grounded) how();
    }
    const n = (what: string) => w.log.filter((q) => q.what === what).length;
    return { done: s().ended, time: +(t - wild).toFixed(1), falls, onTile: n('gone'), leftFace: n('left it'), kept: n('kept'), still: +worst.toFixed(1), stillAt: worstAt, fell, hurt: lives - sim.e.lives, ends: `${Math.round(X())},h${Math.round(h())} ${act}; he ${s().at} ${s().doing}`, log: w.log.map((q) => `${q.t.toFixed(1)} ${q.what} ${q.id}`) };
  });
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  const arg = (k: string, d: string) => { const i = process.argv.indexOf(k); return i > 0 ? process.argv[i + 1] : d; }, runs = Number(arg('--runs', '10')), easy = process.argv.includes('--easy');
  const show = (name: string, list: Climb[]) => { const ok = list.filter((q) => q.done), t = ok.map((q) => q.time).sort((a, b) => a - b), sum = (k: 'falls' | 'onTile' | 'leftFace' | 'kept') => (list.reduce((a, q) => a + q[k], 0) / list.length).toFixed(1); console.log(`${easy ? 'Easy  ' : 'Normal'} ${name.padEnd(9)} up ${ok.length} of ${list.length}; ${t[0]} to ${t.at(-1)} s, middle ${t[t.length >> 1]}; a run: falls ${sum('falls')}, tile gone ${sum('onTile')}, off the face ${sum('leftFace')}, kept ${sum('kept')}; still at most ${Math.max(...list.map((q) => q.still))} s`); for (const q of list.filter((z) => !z.done).slice(0, 3)) console.log('   NOT UP:', q.ends, '|', q.log.slice(-5).join(' | ')); };
  for (const who of ['sure', 'ordinary', 'child'] as const) show(who, Array.from({ length: runs }, (_, k) => climbTower(who, k + 1, easy)));
  show('child !', Array.from({ length: runs }, (_, k) => climbTower('child', k + 1, easy, 0, 240, true)));
  show('wild', Array.from({ length: runs }, (_, k) => climbTower('sure', k + 101, easy, 15 + (k % 4) * 15)));
}
