/**
 * THE GOLEM'S FIRST RING, PLAYED (golemFight.ts, pieces/golemPiece.ts; DIRECT-65): the real engine, hands that know more and less.
 *   npx tsx tools/inspect/golemRing.ts [plays a hand] [--trace <hand> <normal|easy> <seed>]
 * What it holds: nothing is lost before two copies have landed and one wave has gone by; nobody who does right is hurt; whoever stands and knocks never wins, and whoever never knocks is never hurt.
 */
import '../../src/game/headlessDom.ts';
import { chairToy } from '../../src/game/direct/chairsToy.ts';
import { GOLEM_RING_TOY, RING_ROW, golemRingLayout } from '../../src/game/direct/golemRingHarness.ts';
import type { GolemPiece } from '../../src/game/pieces/golemPiece.ts';
import type { Pad, RealPlay } from '../../src/game/realPlay.ts';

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

export function ringPlay(name: string, setting: 'normal' | 'easy', seed: number, most = 150, /** the whole fight's own room, at this round already */ own?: RealPlay): RingPlay {
  const h = HANDS[name], d = dice(seed), r = own ?? mortal(setting), p = r.p, R = RING_ROW, G = (r.e as unknown as { pieces: Array<{ kind: string }> }).pieces.find((q) => q.kind === 'copyHand') as GolemPiece, f = G.fight, it = G.it;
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
export function holesPlay(name: string, setting: 'normal' | 'easy', seed: number, most = 120, own?: RealPlay): RingPlay & { holes: number; tocks: number } {
  const h = HANDS2[name], d = dice(seed), r = own ?? mortal(setting), p = r.p, F = RING_ROW.floor, G = (r.e as unknown as { pieces: Array<{ kind: string }> }).pieces.find((q) => q.kind === 'copyHand') as GolemPiece, f = G.fight, it = G.it, H = G.holes!;
  if (!own) { f.awake = true; f.part = 'broken' as typeof f.part; }
  for (let i = 0; i < 400 && f.part !== 'two'; i++) r.frame({});
  const t0 = it.t, from = it.count.copied;
  let left = h.react, over = 0, rest = 0, tock = -1, pick = -1, planned = false, before: RingPlay['before'] = null, lives = 0, hp = p.hp, x0 = p.x, stuck = 0;
  while (it.t - t0 < most && f.part !== 'after') {
    const pad: Pad = {}, far = (x: number) => { const m = x - p.x; if (Math.abs(m) > 9) pad[m > 0 ? 'right' : 'left'] = true; return Math.abs(m) <= 9; }, hop = () => { pad.jump = pad.press = true; rest = h.stays * (0.7 + 0.6 * d()) + 0.5; };
    left -= DT; rest -= DT;
    const down = p.y > F + 60, /* (he keeps off the RING on the floor, not off where he stood) */ due = it.todo.find((q) => Math.abs(it.comesAt(q) - p.x) < 64 && (down === q.y > F + 60 || (q.k === 'hop' && down))), landed = p.grounded && rest <= 0;
    if (!G.limp && !h.never && left <= 0) {
      if (!H.open && !it.todo.length && p.x > 700) { pad.left = true; if (p.grounded) { hop(); over = 0.5; } else pad.jump = over > 0.2; over -= DT; }
      else if (!p.grounded) { if (p.x > 690) pad.left = true; }
      else if (due && due.at - it.t < 2 - h.stays) { const i = H.at(it.comesAt(due)), to = [i - 1, i + 1].filter((k) => k >= 0 && k < 5 && (down || H.whole[k])).sort((a, b) => Math.abs(H.mid(a) - p.x) - Math.abs(H.mid(b) - p.x))[0] ?? 2; far(H.mid(to) + (to < i ? -14 : 14)); }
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
/** he makes the first hole where the wave set him down, goes down, and then only ever knocks from `spot`, facing `f`; between knocks he steps aside */
export function stubbornPlay(setting: 'normal' | 'easy', spot: (d: () => number) => [number, 1 | -1], seed: number, hopAt = 610) {
  const d = dice(seed), r = mortal(setting), p = r.p, G = (r.e as unknown as { pieces: Array<{ kind: string }> }).pieces.find((q) => q.kind === 'copyHand') as GolemPiece, f = G.fight, it = G.it, H = G.holes!; f.awake = true; f.part = 'broken' as typeof f.part;
  for (let i = 0; i < 400 && f.part !== 'two'; i++) r.frame({});
  const t0 = it.t; let hopped = false, aim: [number, 1 | -1] | null = null, wait = 0, turned = 0, knocks = 0;
  while (it.t - t0 < 150 && f.part !== 'after') {
    const pad: Pad = {}, go = (x: number) => { const m = x - p.x; if (Math.abs(m) > 7) pad[m > 0 ? 'right' : 'left'] = true; return Math.abs(m) <= 7; }; wait -= DT;
    const down = p.y > RING_ROW.floor + 60;
    if (G.limp) { /* on his back */ }
    else if (!down) { if (!hopped) { if (go(hopAt) && p.grounded) { pad.jump = pad.press = true; hopped = true; wait = 0.6; } } else if (H.open) { const i = [0, 1, 2, 3, 4].filter((k) => !H.whole[k])[0]; go(H.mid(i)); } else if (wait < 0 && !it.todo.length) hopped = false; }
    else if (it.todo.length) { const q = it.todo[0], c = it.comesAt(q); if (Math.abs(c - p.x) < 70) go(c < 560 ? c + 90 : c - 90); aim = null; }
    else if (!H.falling.length) { aim ??= spot(d); if (turned > 0) { turned -= 1; if (!turned) { pad.punch = true; knocks++; aim = null; } } else if (go(aim[0]) && p.grounded) { if (p.facing !== aim[1]) pad[aim[1] > 0 ? 'right' : 'left'] = true; else turned = 2; } }
    r.frame(pad);
  }
  return { t: f.part === 'after' ? it.t - t0 : NaN, knocks, hearts: H.count.hearts };
}
/** RING THREE, from the moment he is set down in the middle. `order`: does he know the road goes over the top; `stone`: does he stand on the plain stone while the giant speaks (each learned
 *  after so many lost sentences, 99 never); `still`: how long he can stand still before his thumb moves again (s) */
export const HANDS3: Record<string, { react: number; order: number; stone: number; still: number; thinks?: number; never?: 'knocks' | 'stops' }> = {
  'knows it': { react: 0.12, order: 0, stone: 0, still: 9 },
  ordinary: { react: 0.3, order: 1, stone: 1, still: 9 },
  child: { react: 0.5, order: 2, stone: 1, still: 5 },
  /** he thinks five seconds, still, between two knocks; after the last he goes where he will stand */
  thinks: { react: 0.3, order: 1, stone: 1, still: 9, thinks: 5 },
  'never learns': { react: 0.5, order: 99, stone: 99, still: 5 },
  'never knocks': { react: 0.3, order: 0, stone: 0, still: 9, never: 'knocks' },
  'never stops': { react: 0.3, order: 0, stone: 0, still: 0, never: 'stops' },
};
export function saidPlay(name: string, setting: 'normal' | 'easy', seed: number, most = 150, own?: RealPlay): RingPlay & { tries: number[]; hops: number } {
  const h = HANDS3[name], d = dice(seed), r = own ?? mortal(setting), p = r.p, R = RING_ROW, F = R.floor, G = (r.e as unknown as { pieces: Array<{ kind: string }> }).pieces.find((q) => q.kind === 'copyHand') as GolemPiece, f = G.fight, it = G.it, S = G.said!;
  if (!own) {
    f.awake = true; f.part = 'broken' as typeof f.part;
    for (let i = 0; i < 400 && f.part !== 'two'; i++) r.frame({});
    // (down through a hole, and all three places done)
    G.holes!.done = true; f.part = 'after' as typeof f.part;
  }
  for (let i = 0; i < 400 && f.part !== 'three'; i++) r.frame({});
  const t0 = it.t, X = (x: number) => R.x0 + x;
  let order: number[] = [], /** what he has knocked on in this order */ laid: number[] = [], side = 1, rest = h.react, lost = 0, stand = 220, stood = 0, hops = 0, lives = 0, hp = p.hp, set = -1, air = 0;
  const again = () => { const over = lost >= h.order, on = lost >= h.stone; const s = [...S.asks]; if (s.length === 3) order = over ? (d() < 0.5 ? [0, 1, 2] : [2, 1, 0]) : s.sort(() => d() - 0.5); else order = over ? s.sort((a, b) => b - a) : s.sort(() => d() - 0.5); laid = S.knocks.map((k) => k.q).join() === order.join() ? [...order] : []; side = order[0] === 0 ? -1 : 1; stand = on ? 220 : [220, 60, 380, 150, 290][Math.floor(d() * 5)]; stood = 0; };
  while (it.t - t0 < most && f.part === 'three') {
    if (S.set !== set) { set = S.set; again(); }
    const pad: Pad = {}, x = p.x - R.x0, up = F - p.y, far = (to: number, near = 9) => { const m = to - x; if (Math.abs(m) > near) pad[m > 0 ? 'right' : 'left'] = true; return Math.abs(m) <= near; }, lostWas = S.count.hearts + S.count.free + S.count.walked, saidWas = S.count.said;
    rest -= DT; air -= DT;
    const thinks = () => (order.filter((q) => !laid.includes(q)).length > 1 ? h.thinks ?? h.react : h.react);
    if (!G.limp && rest <= 0) {
      const next = order.find((q) => !laid.includes(q));
      if (h.never === 'knocks') { far(110 + 100 * Math.sin(it.t), 4); }
      else if (!p.grounded || air > 0) { if (air > 0) pad.jump = true; if (Math.abs(p.vx) > 60 && air <= 0) pad[p.vx > 0 ? 'left' : 'right'] = true; }
      else if (next === undefined) { if (up > 60) far(side * (S.knocks.at(-1)!.q === 1 ? 1 : 1) < 0 ? 430 : 10, 4); else if (h.never === 'stops') far(220 + 60 * Math.sin(it.t * 3), 4); else if (far(stand)) { stood += DT; if (stood > h.still && S.mode === 'says') { pad.left = true; stood = 0; } } }
      else if (next === 1) {
        // (up the stairs on the side he is on: to where the next one is over his head, stop, hop)
        const s = x < 220 ? -1 : 1, m = (v: number) => (s > 0 ? v : 440 - v), at = up < 50 ? 354 : up < 130 ? 337 : up < 220 ? 298 : 0;
        if (!at) { if (far(220)) { pad.punch = true; rest = thinks(); } } else if (far(m(at), 6) && Math.abs(p.vx) < 20) { pad.jump = pad.press = true; air = 0.3; hops++; }
      } else if (up > 60) far(next === 0 ? 10 : 430, 4);
      else if (far(next === 0 ? 30 : 410, 12)) { if (p.facing === (next === 0 ? -1 : 1)) { pad.punch = true; rest = thinks(); } else pad[next === 0 ? 'left' : 'right'] = true; }
    }
    const was = G.told.length;
    r.frame(pad);
    for (const q of G.told.slice(was)) if (q.what.startsWith('knock ')) laid.push(['left', 'high', 'right'].indexOf(q.what.slice(6)));
    if (S.count.hearts + S.count.free + S.count.walked > lostWas || (S.count.said > saidWas && S.set === set)) { lost++; again(); rest = h.react * 2; }
    if (p.hp > hp + 1) lives++; hp = p.hp;
  }
  return { home: f.part === 'end', t: it.t - t0, game: 0, hearts: S.count.hearts, free: S.count.free, oofs: it.count.oofs, lives, before: null, tries: [...S.tries], hops, told: G.told.filter((q) => q.t >= t0).map((q) => `${(q.t - t0).toFixed(1)} ${q.what}`).join(', ') };
}
/** ALL THREE ROUNDS IN ONE GO, from the sleeping giant to the end (ENG-BOTS2, for the pace test): the hand of each round goes on from where the last one left him */
export function fightPlay(name: 'knows it' | 'ordinary' | 'child', setting: 'normal' | 'easy', seed: number, /** the level, begun already (the draw check's page) */ own?: RealPlay): { home: boolean; at: string } {
  const r = own ?? mortal(setting), G = (r.e as unknown as { pieces: Array<{ kind: string }> }).pieces.find((q) => q.kind === 'copyHand') as GolemPiece, end = (at: string, home = false) => ({ home, at: `${at} (x ${Math.round(r.p.x)}, y ${Math.round(r.p.y)}, ${G.fight.part})` });
  if (!ringPlay(name, setting, seed, 150, r).home) return end('round one');
  if (!holesPlay(name, setting, seed, 120, r).home) return end('round two');
  if (!saidPlay(name, setting, seed, 150, r).home) return end('round three');
  return end('the end', true);
}

if (typeof process !== 'undefined' && process.argv[1]?.endsWith('golemRing.ts')) { // (the draw check's page loads this file too, bossHands.ts)
  const a = process.argv.slice(2);
  if (a[0] === '--trace') console.log(ringPlay(a[1], a[2] as 'normal', Number(a[3])));
  else if (a[0] === '--trace2') console.log(holesPlay(a[1], a[2] as 'normal', Number(a[3])));
  else if (a[0] === '--trace3') console.log(saidPlay(a[1], a[2] as 'normal', Number(a[3])));
  else if (a[0] === '--three') for (const s of ['normal', 'easy'] as const) for (const name of Object.keys(HANDS3)) {
    const N = Number(a[1] ?? 30), P = Array.from({ length: N }, (_, k) => saidPlay(name, s, k + 1, HANDS3[name].never ? 25 : 200)), T = P.filter((q) => q.home).map((q) => q.t).sort((x, y) => x - y), m = (g: (q: (typeof P)[0]) => number) => (P.reduce((x, q) => x + g(q), 0) / N).toFixed(1);
    console.log('ring three', s.padEnd(7), name.padEnd(13), `home ${T.length}/${N} | s ${T.length ? `${T[T.length >> 1].toFixed(0)}, the slowest ${T.at(-1)!.toFixed(0)}` : '-'} | sentences ${[0, 1, 2].map((i) => m((q) => q.tries[i])).join(' + ')} | hearts ${m((q) => q.hearts)}, hops ${m((q) => q.hops)}`);
  }
  else if (a[0] === '--two') for (const s of ['normal', 'easy'] as const) for (const name of Object.keys(HANDS2)) {
    const N = Number(a[1] ?? 30), P = Array.from({ length: N }, (_, k) => holesPlay(name, s, k + 1, HANDS2[name].never ? 20 : 120)), T = P.filter((q) => q.home).map((q) => q.t).sort((x, y) => x - y), m = (g: (q: (typeof P)[0]) => number) => (P.reduce((x, q) => x + g(q), 0) / N).toFixed(1), B = P.filter((q) => q.before);
    console.log('ring two', s.padEnd(7), name.padEnd(13), `home ${T.length}/${N} | s ${T.length ? `${T[T.length >> 1].toFixed(0)}, the slowest ${T.at(-1)!.toFixed(0)}` : '-'} | hearts ${m((q) => q.hearts)}, for nothing ${m((q) => q.free)}, lives ${m((q) => q.lives)}, holes ${m((q) => q.holes)}, knocks in the dark ${m((q) => q.tocks)} | copies before the first heart, at least ${B.length ? Math.min(...B.map((q) => q.before!.copies)) : '-'}`);
  }
  else for (const s of ['normal', 'easy'] as const) for (const name of Object.keys(HANDS)) {
    const N = Number(a[0] ?? 30), P = Array.from({ length: N }, (_, k) => ringPlay(name, s, k + 1, HANDS[name].never ? 60 : 150)), H = P.filter((q) => q.home), mid = (v: number[]) => (v.length ? [...v].sort((x, y) => x - y)[v.length >> 1].toFixed(0) : '-'), m = (g: (q: RingPlay) => number) => (P.reduce((x, q) => x + g(q), 0) / N).toFixed(1), B = P.filter((q) => q.before);
    console.log(s.padEnd(7), name.padEnd(22), `home ${H.length}/${N} | s ${mid(H.map((q) => q.t))}, the game ${mid(H.map((q) => q.game))} | hearts ${m((q) => q.hearts)}, rolled for nothing ${m((q) => q.free)}, lives ${m((q) => q.lives)} | before the first heart, at least: ${B.length ? `${Math.min(...B.map((q) => q.before!.copies))} copies, ${Math.min(...B.map((q) => q.before!.waves))} waves` : '-'}`);
  }
}
