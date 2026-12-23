/**
 * THE GOLEM'S FIRST RING, PLAYED (golemFight.ts, pieces/golemPiece.ts; DIRECT-65): the real engine, hands that know more and less.
 *   npx tsx tools/inspect/golemRing.ts [plays a hand] [--trace <hand> <normal|easy> <seed>]
 * What it holds: nothing is lost before two copies have landed and one wave has gone by; nobody who does right is hurt; whoever stands and knocks never wins, and whoever never knocks is never hurt.
 */
import '../../src/game/headlessDom.ts';
import { chairToy } from '../../src/game/direct/chairsToy.ts';
import { GOLEM_RING_TOY, RING_ROW, golemRingLayout } from '../../src/game/direct/golemRingHarness.ts';
import type { GolemPiece } from '../../src/game/pieces/golemPiece.ts';
import type { Pad } from '../../src/game/realPlay.ts';

const DT = 1 / 30;
/** `react`: how long after he sees it he does something (s); `stays`: how long he looks at the rune he has knocked on (s); `off`: how far he then goes; `plays`: what he tries first; `slab`: he uses it */
interface Hand { react: number; stays: number; off: number; plays: number; slab: boolean; learns?: boolean; never?: 'knocks' | 'leaves' }
export const HANDS: Record<string, Hand> = {
  'knows it': { react: 0.15, stays: 0.1, off: 230, plays: 2, slab: true },
  ordinary: { react: 0.3, stays: 0.8, off: 150, plays: 4, slab: false },
  child: { react: 0.5, stays: 1.4, off: 110, plays: 6, slab: false },
  'child who watches': { react: 0.5, stays: 2.6, off: 120, plays: 6, slab: false, learns: true },
  'straight to the rune': { react: 0.3, stays: 0.8, off: 130, plays: 0, slab: false },
  'never knocks on it': { react: 0.3, stays: 0, off: 0, plays: 9999, slab: false, never: 'knocks' },
  'stands and knocks': { react: 0.3, stays: 99, off: 0, plays: 0, slab: false, never: 'leaves' },
};
export interface RingPlay { home: boolean; t: number; /** when the game was over */ game: number; hearts: number; free: number; oofs: number; lives: number; /** copies landed and waves gone by before the first heart */ before: { copies: number; waves: number } | null; told: string }
const dice = (seed: number) => { let s = (seed * 2654435761) >>> 0; return () => { s = (s + 0x6d2b79f5) >>> 0; let t = Math.imul(s ^ (s >>> 15), 1 | s); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; };

/** the room, and a Pokey who can be hurt: RealPlay's own cannot (`safe`), and then no wave ever touches him and every hand looks better than it is */
function mortal(setting: 'normal' | 'easy') { const r = chairToy(GOLEM_RING_TOY, golemRingLayout, setting); r.safe = false; r.p.invincibleTimer = 0; return r; }

export function ringPlay(name: string, setting: 'normal' | 'easy', seed: number, most = 150): RingPlay {
  const h = HANDS[name], d = dice(seed), r = mortal(setting), p = r.p, R = RING_ROW, G = (r.e as unknown as { pieces: Array<{ kind: string }> }).pieces.find((q) => q.kind === 'copyHand') as GolemPiece, f = G.fight, it = G.it;
  const rune = R.x0 + 34, jit = (v: number) => v * (0.75 + 0.5 * d());
  let mode: 'play' | 'go' | 'look' | 'leave' | 'wait' = h.plays ? 'play' : 'go', left = jit(1), did = 0, stays = h.stays, seen = NaN, waves = 0, wasWaves = 0, before: RingPlay['before'] = null, game = 0, to = 0, lives = 0, hp = p.hp, air = 0;
  let t = 0;
  for (; t < most && f.part !== 'broken'; t += DT) {
    const pad: Pad = {}, far = (x: number) => { const m = x - p.x; if (Math.abs(m) > 10) pad[m > 0 ? 'right' : 'left'] = true; return Math.abs(m) <= 10; };
    left -= DT;
    const w = f.waves[0], comes = w && (p.x - w.x) * w.d > 0 && Math.abs(p.x - w.x) < 200;
    if (comes && Number.isNaN(seen)) seen = t; if (!w) seen = NaN;
    const onSlab = f.slab !== 'gone' && p.x > f.row.slab.x0 + 26 && p.x < f.row.slab.x1 - 26;
    if (!G.limp) {
      if (air > 0) { air -= DT; pad.jump = true; pad[p.x < 590 ? 'right' : 'left'] = air > 0.1 ? true : undefined; }
      // (a wave: he hops it as it is about to reach him, if he has had the time to see it)
      else if (comes && !onSlab && Math.abs(p.x - w.x) < 52 + 20 * d() && t - seen > h.react) { pad.jump = pad.press = true; air = 0.3; }
      else if (mode === 'play') { if (left <= 0) { if (did++ >= h.plays && h.never !== 'knocks') { mode = 'go'; left = 0; } else { const k = d(); if (k < 0.4) { pad.jump = pad.press = true; air = 0.2; } else if (k < 0.7) pad.punch = true; to = R.x0 + 60 + d() * 330; left = jit(1.3); } } else if (left < 0.9 && to && h.never !== 'knocks') far(to); else if (left < 0.9 && to) far(Math.max(R.x0 + 130, to)); }
      else if (mode === 'go') { if (far(rune + 8)) { if (p.facing < 0) { pad.punch = true; mode = 'look'; left = jit(stays); } else pad.left = true; } }
      else if (mode === 'look') { if (h.never === 'leaves') { if (!it.todo.length) mode = 'go'; } else if (left <= 0) { mode = 'leave'; to = rune + jit(h.off); if (h.slab && f.slab !== 'gone') to = R.slab.x; } }
      else if (mode === 'leave') { if (far(to)) { mode = 'wait'; left = h.react; } }
      // (and stays away till it has landed and the wave has gone; what he owes for a hop lands where he hopped: off he goes)
      else { const q = it.todo.find((k) => Math.abs(k.x - p.x) < 70); if (q && q.at - it.t < 1.4) far(q.x < 600 ? q.x + 95 : q.x - 95); else if (!it.todo.length && !f.waves.length && left <= 0) mode = 'go'; }
    } else if (mode === 'look' && !h.never) { if (h.learns) stays = Math.max(0.5, stays * 0.6); mode = 'leave'; to = rune + h.off; }
    const wasH = f.count.hearts, copies = it.count.copied;
    r.frame(pad);
    if (f.waves.length < wasWaves) waves++;
    wasWaves = f.waves.length;
    if (!game && f.part === 'one') game = t;
    if (f.count.hearts > wasH && !before) before = { copies, waves };
    if (p.hp > hp + 1) lives++; hp = p.hp;
  }
  return { home: f.part === 'broken', t, game, hearts: f.count.hearts, free: f.count.free, oofs: it.count.oofs, lives, before, told: G.told.map((q) => `${q.t.toFixed(1)} ${q.what}`).join(', ') };
}
/** RING TWO, from the moment ring one is off the wall. `plan`: above the floor, one more hole of his own before he goes down; `dark`: how often he knocks where no light falls; `over`: how
 *  often he makes his hole right over a place; `stays`: how long he looks at what he has done (s) */
export const HANDS2: Record<string, { react: number; stays: number; plan: boolean; dark: number; over: number; never?: true }> = {
  'knows it': { react: 0.15, stays: 0.1, plan: true, dark: 0, over: 0 },
  ordinary: { react: 0.3, stays: 0.5, plan: false, dark: 0.4, over: 0.3 },
  child: { react: 0.5, stays: 1.2, plan: false, dark: 0.8, over: 0.7 },
  'looks on': { react: 0.5, stays: 2.4, plan: false, dark: 1, over: 0.7 },
  'does nothing': { react: 0, stays: 0, plan: false, dark: 0, over: 0, never: true },
};
export function holesPlay(name: string, setting: 'normal' | 'easy', seed: number, most = 120): RingPlay & { holes: number; tocks: number } {
  const h = HANDS2[name], d = dice(seed), r = mortal(setting), p = r.p, F = RING_ROW.floor, G = (r.e as unknown as { pieces: Array<{ kind: string }> }).pieces.find((q) => q.kind === 'copyHand') as GolemPiece, f = G.fight, it = G.it, H = G.holes!;
  f.awake = true; f.part = 'broken' as typeof f.part;
  for (let i = 0; i < 400 && f.part !== 'two'; i++) r.frame({});
  const t0 = it.t, from = it.count.copied;
  let left = h.react, over = 0, rest = 0, tock = -1, pick = -1, planned = false, before: RingPlay['before'] = null, lives = 0, hp = p.hp, x0 = p.x, stuck = 0;
  while (it.t - t0 < most && f.part !== 'after') {
    const pad: Pad = {}, far = (x: number) => { const m = x - p.x; if (Math.abs(m) > 9) pad[m > 0 ? 'right' : 'left'] = true; return Math.abs(m) <= 9; }, hop = () => { pad.jump = pad.press = true; rest = h.stays * (0.7 + 0.6 * d()) + 0.5; };
    left -= DT; rest -= DT;
    const down = p.y > F + 60, due = it.todo.find((q) => Math.abs(q.x - p.x) < 64 && (down === q.y > F + 60 || (q.k === 'hop' && down))), landed = p.grounded && rest <= 0;
    if (!G.limp && !h.never && left <= 0) {
      if (!H.open && !it.todo.length && p.x > 700) { pad.left = true; if (p.grounded) { hop(); over = 0.5; } else pad.jump = over > 0.2; over -= DT; }
      else if (!p.grounded) { if (p.x > 690) pad.left = true; }
      else if (due && due.at - it.t < 2 - h.stays) { const i = H.at(due.x), to = [i - 1, i + 1].filter((k) => k >= 0 && k < 5 && (down || H.whole[k])).sort((a, b) => Math.abs(H.mid(a) - p.x) - Math.abs(H.mid(b) - p.x))[0] ?? 2; far(H.mid(to) + (to < i ? -14 : 14)); }
      else if (!landed) { /* he looks */ }
      else if (!down) {
        if (h.plan && !planned) { const to = H.whole[3] ? (H.at(it.todo[0]?.x ?? p.x) >= 3 ? 1 : 3) : 1; if (far(H.mid(to))) { planned = true; hop(); } }
        else if (H.open) { const i = [0, 1, 2, 3, 4].filter((k) => !H.whole[k]).sort((a, b) => Math.abs(H.mid(a) - p.x) - Math.abs(H.mid(b) - p.x))[0]; far(H.mid(i)); }
      } else {
        const want = H.places.filter((i) => !H.broken[i] && !it.todo.some((q) => q.k === 'punch' && H.at(q.x) === i)), near = (a: readonly number[]) => [...a].sort((x, y) => Math.abs(H.mid(x) - p.x) - Math.abs(H.mid(y) - p.x))[0], lit = near(want.filter((i) => H.lit(i))), dark = near(want.filter((i) => !H.lit(i)));
        if (lit !== undefined) { if (far(H.mid(lit))) { pad.punch = true; rest = h.stays * (0.7 + 0.6 * d()); } }
        else if (dark !== undefined && !it.todo.length && !H.falling.length) {
          if (tock < 0) tock = d() < h.dark ? 1 : 0;
          if (tock === 1) { if (far(H.mid(dark))) { pad.punch = true; tock = 0; rest = h.stays * (0.7 + 0.6 * d()); } }
          else { if (pick < 0 || !H.whole[pick]) pick = d() < h.over ? dark : [dark - 1, dark + 1].filter((k) => k >= 0 && k < 5)[0]; if (far(H.mid(pick))) { hop(); tock = -1; pick = -1; } }
        }
      }
      stuck = Math.abs(p.x - x0) < 1 && !it.todo.length ? stuck + DT : 0; x0 = p.x;
      if (stuck > 6) { pad.left = d() < 0.5; pad.right = !pad.left; }
    }
    const was = H.count.hearts;
    r.frame(pad);
    if (H.count.hearts > was && !before) before = { copies: it.count.copied - from, waves: 1 };
    if (p.hp > hp + 1) lives++; hp = p.hp;
  }
  return { home: f.part === 'after', t: it.t - t0, game: 0, hearts: H.count.hearts, free: H.count.free, oofs: it.count.oofs, lives, before, holes: H.whole.filter((q) => !q).length, tocks: H.count.tocks, told: G.told.map((q) => `${(q.t - t0).toFixed(1)} ${q.what}`).join(', ') };
}
if (process.argv[1]?.endsWith('golemRing.ts')) {
  const a = process.argv.slice(2);
  if (a[0] === '--trace') console.log(ringPlay(a[1], a[2] as 'normal', Number(a[3])));
  else if (a[0] === '--trace2') console.log(holesPlay(a[1], a[2] as 'normal', Number(a[3])));
  else if (a[0] === '--two') for (const s of ['normal', 'easy'] as const) for (const name of Object.keys(HANDS2)) {
    const N = Number(a[1] ?? 30), P = Array.from({ length: N }, (_, k) => holesPlay(name, s, k + 1, HANDS2[name].never ? 20 : 120)), T = P.filter((q) => q.home).map((q) => q.t).sort((x, y) => x - y), m = (g: (q: (typeof P)[0]) => number) => (P.reduce((x, q) => x + g(q), 0) / N).toFixed(1), B = P.filter((q) => q.before);
    console.log('ring two', s.padEnd(7), name.padEnd(13), `home ${T.length}/${N} | s ${T.length ? `${T[T.length >> 1].toFixed(0)}, the slowest ${T.at(-1)!.toFixed(0)}` : '-'} | hearts ${m((q) => q.hearts)}, for nothing ${m((q) => q.free)}, lives ${m((q) => q.lives)}, holes ${m((q) => q.holes)}, knocks in the dark ${m((q) => q.tocks)} | copies before the first heart, at least ${B.length ? Math.min(...B.map((q) => q.before!.copies)) : '-'}`);
  }
  else for (const s of ['normal', 'easy'] as const) for (const name of Object.keys(HANDS)) {
    const N = Number(a[0] ?? 30), P = Array.from({ length: N }, (_, k) => ringPlay(name, s, k + 1, HANDS[name].never ? 60 : 150)), H = P.filter((q) => q.home), mid = (v: number[]) => (v.length ? [...v].sort((x, y) => x - y)[v.length >> 1].toFixed(0) : '-'), m = (g: (q: RingPlay) => number) => (P.reduce((x, q) => x + g(q), 0) / N).toFixed(1), B = P.filter((q) => q.before);
    console.log(s.padEnd(7), name.padEnd(22), `home ${H.length}/${N} | s ${mid(H.map((q) => q.t))}, the game ${mid(H.map((q) => q.game))} | hearts ${m((q) => q.hearts)}, rolled for nothing ${m((q) => q.free)}, lives ${m((q) => q.lives)} | before the first heart, at least: ${B.length ? `${Math.min(...B.map((q) => q.before!.copies))} copies, ${Math.min(...B.map((q) => q.before!.waves))} waves` : '-'}`);
  }
}
