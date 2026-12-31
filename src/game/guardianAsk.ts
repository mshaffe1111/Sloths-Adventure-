/**
 * WHAT IS ASKED OF EVERY GUARDIAN, AND BY WHICH HANDS (ENG-W5H): the ground guardianFair.test.ts and guardianStubborn.test.ts stand on. The real level on the real engine with its own camera; what each cast's sign is and
 * where (SIGNS); the hands that get hurt and the hands that do one thing for ever; one round watched: what was announced, whether it was in the picture, and how long before each heart. For tests alone.
 */
import './headlessDom.ts';
import assert from 'node:assert/strict';
import { setDifficulty } from './difficulty.ts';
import { DIRECT_LEVELS } from './direct/registry.ts';
import { GameEngine } from './engine.ts';
import { GUARDIANS, type Guardian } from './guardian.ts';
import type { GuardianPiece } from './pieces/guardianPiece.ts';
import { type Pad, RealPlay } from './realPlay.ts';
import { THORNBARK_LEVEL } from './secret.ts';
import type { PieceHost } from './stagePiece.types.ts';
import { generateAllLevels } from './worldsData.ts';

export interface Box { x0: number; x1: number; y0: number; y1: number }
/** one thing that is announced now: which one, where it is to be seen, and what else one must see to answer it */
export interface Sign { key: string; at: Box; needs?: Box; /** where it will strike, for the hand that runs into it. Unset: the middle of `at` */ hits?: number; /** false: it is on its way from far out, and need not be in the picture yet. What is seen of it counts */ due?: false; /** it is there all the time (lava, water): true only while it is this that has him, and no other heart may be laid to it (ENG-W6BASKET's find, 12-31: it excused every heart that nothing announced) */ takes?: boolean }
export interface Signs { of(g: Guardian, him: { x: number; y: number }): Sign[]; /** the rounds that cost no heart, whatever he does (0 first) */ costless?: readonly number[] }
// (what the rounds are made of, as far as it is read here; no import: a base without one of them asks the others all the same)
/* eslint-disable @typescript-eslint/no-explicit-any */
export type R = any;
export const about = (x: number, y: number, w: number, h: number): Box => ({ x0: x - w, x1: x + w, y0: y - h, y1: y + h });
export const headOf = (g: Guardian): Box => { const m = GUARDIANS[g.row.cast].mouth(g), h = m.head; return h ? { x0: h.x0, x1: h.x1, y0: h.y - 30, y1: h.y + 30 } : about(m.x, m.y + 30, 40, 30); };
/** 2-10: so far before his middle the wave's crest lifts him most (FERRY.lifts, px) */
export const JAWS = 215;
export const SIGNS: Record<string, Signs> = {
  // 1-10: his head is up and back
  knot: { of: (g) => { const v = (g.round as R).view; return v.head === 'rears' ? [{ key: 'rears', at: headOf(g) }] : []; } },
  // 2-10: the end that will go down, then the slope itself; the breath before the great bite; the wave on its way; his chin before he bows. What one needs: the back he runs up
  ferryman: { of: (g) => { const f = (g.round as R).f, F = f.row, back = { x0: F.x - 150, x1: F.x + 40, y0: F.y - 40, y1: F.y + 20 }; /* (his chin is up, and he bows) */ if (f.bow) return [{ key: 'bow', at: headOf(g), needs: back }]; /* (the wave comes from far out: it has to be in the picture from 1.5 s before it lifts his jaws, at 130 px a second; of it, its foot, 68 px before its crest) */ if (f.wave !== null) return f.wave < JAWS - 60 ? [] : [{ key: 'wave', at: about(F.x + f.wave - 68, F.water - 10, 20, 12), needs: back, hits: F.x + 60, ...(f.wave > JAWS + 195 ? { due: false as const } : {}) }]; return f.mode === 'tell' || f.mode === 'tip' ? [{ key: 'tip', at: headOf(g), needs: back }] : f.mode === 'gape' || f.mode === 'slam' ? [{ key: 'gape', at: headOf(g), needs: back }] : []; } },
  // 3-10: he wiggles; and where he comes down. In round three he leaps at the light alone
  lightCat: { costless: [2], of: (g, him) => { const H = (g.round as R).H; return H.mode === 'wiggles' || H.mode === 'leaps' ? [{ key: 'wiggles', at: about(H.x + H.d * 40, H.R.floor - H.h - 70, 60, 50), hits: H.to, /* (only for whom it can still hit: he runs 300 px in a second) */ ...(Math.abs(H.to - him.x) < 300 ? { needs: about(H.to, H.R.floor - 10, 30, 10) } : {}) }] : []; } },
  // 4-10: her shadow on the floor, each one its own; and she herself, low, before she skims. With the egg nothing costs a heart
  eagle: { costless: [2], of: (g) => { const S = (g.rounds[0] as R).S, m = S.mark; if ((S.mode === 'marks' || S.mode === 'turns' || S.mode === 'dives') && m) return [{ key: `mark ${S.dives} ${S.more}`, at: about(m.x, S.R.floor - 8, 40, 8) }]; return S.mode === 'lows' || S.mode === 'waits' || S.mode === 'skims' ? [{ key: 'low', at: about(S.x, S.R.floor - S.h - 20, 60, 30) }] : []; } },
  // 5-10: every cup on its way. In the last round she sits down with him
  hostess: { costless: [2], of: (g) => ((g.round as R).cups ?? []).filter((c: R) => !c.p.lost && (c.phase === 'slides' || c.phase === 'teeters' || c.phase === 'falls')).map((c: R) => ({ key: `cup ${c.p.table} ${c.way} ${(c.id ??= ++cups)}`, at: about(c.x, c.y - 20, 18, 18) })) },
  // 6-10: the rings on the water, where the spear will come up; what one needs, the nearest fruit still hanging. The gray itself, under him, for who falls in. At noon he himself, from the moment he goes down to leap, and where he will come up; there one needs the jackfruit
  diner: { of: (g, him) => { const r = g.round as R, y = 900 /* (the water's top: POOL.y) */; if (r.fruits) { const hangs = r.fruits.filter((f: R) => f.is === 'hangs').sort((a: R, b: R) => Math.abs(a.x - him.x) - Math.abs(b.x - him.x))[0]; return [{ key: 'gray', at: about(him.x, y + 10, 26, 10), takes: him.y > y - 50 /* (lower than all he can stand on) */ }, ...(r.does === 'pokes' && r.phase !== 'drop' ? [{ key: `rings ${r.pokes} ${r.second}`, at: about(r.px, y, 40, 12), ...(hangs ? { needs: about(hangs.x, y - hangs.up, 18, 18) } : {}) }] : [])]; }
    return r.does === 'looks' || r.does === 'leaps' ? [{ key: `leap ${r.leaps + (r.does === 'looks' ? 1 : 0)}`, at: about(r.x, y - Math.min(r.out, 92) / 2, 40, 40), hits: r.mid + r.to.x }] : []; } },
  // 9-10: the lava's brink, always there; a coal that swells; a stone that is red. The last round costs none
  magmaDrake: { costless: [2], of: (g, him) => {
    if (g.i > 1) return []; const W = g.rounds[0] as R, F = W.row.floor, out: Sign[] = [];
    if (g.i === 0) { out.push({ key: 'lava', at: about(W.row.edge + 30, F + 10, 26, 10), takes: Math.abs(him.x - W.row.edge - 30) < 60 }); if (W.swells > 0) out.push({ key: 'coal', at: about(W.coal.x, F - 20, 20, 20) }); return out; }
    (g.rounds[1] as R).stones.forEach((q: R, i: number) => { if (q.hot > 0) out.push({ key: `stone ${i}`, at: about(q.x, F, 30, 8) }); }); return out;
  } },
  // S-1: the thorns turn red where the arm will come; the light along the floor, and in a pair the second. What one needs then: where his arm comes down
  thornbark: { of: (g) => { const H = (g.rounds[0] as R).H; if (g.i < 2) { const m = g.i ? H.way : H.it; if (m.mood !== 'red' && m.mood !== 'out') return []; const s = m.sweep(); return [{ key: 'red', at: { x0: s.x1 - 60, x1: s.x1, y0: s.y0, y1: s.y1 } }]; } const l = H.lash, at = about((l.row.from + l.at) / 2, l.row.floor - 20, 50, 20), needs = about(l.at, l.row.floor - 30, 30, 30); return l.mood === 'red' || l.mood === 'out' ? [{ key: 'light', at, needs }] : l.two === 'light' ? [{ key: 'second', at, needs }] : []; } },
};
let cups = 0;

export const play = (id: string) => (id === THORNBARK_LEVEL.id ? new RealPlay(id, 1, THORNBARK_LEVEL) : new RealPlay(id, 1));
export const ONLY = process.env.FAIR?.split(',');
export const IDS = [...generateAllLevels(), THORNBARK_LEVEL].filter((l) => (l === THORNBARK_LEVEL || DIRECT_LEVELS[l.id]) && (play(l.id).e as R).pieces?.some((k: R) => k.kind === 'guardian')).map((l) => l.id).filter((id) => !ONLY || ONLY.includes(id));
export const VIEWS = { upright: [390, 844], sideways: [844, 390] } as const;
export type View = keyof typeof VIEWS;
/** the real level at the start of a round, with the game's own camera on a phone held so */
export function real(id: string, round = 0, view: View = 'sideways') {
  const sim = play(id), e = sim.e as R, q = e.pieces.find((k: R) => k.kind === 'guardian') as GuardianPiece; sim.safe = false; sim.p.invincibleTimer = 0;
  e.updateCamera = (GameEngine.prototype as R).updateCamera.bind(e); Object.assign(e, { viewCssW: VIEWS[view][0], viewCssH: VIEWS[view][1], introT: 99 }); e.applyZoom();
  if (round) q.resume(e.pieceHost as PieceHost, [round]);
  return { sim, q, glass: (on: boolean) => { e.input.touchesDown = on ? 1 : 0; } };
}
export type Game = ReturnType<typeof real>;
export type Set2 = 'normal' | 'easy';
/** `fn` on this setting. (setDifficulty: the engine asks the player's choice as it is made. withSetting alone turns the swing's dial, and the level stays on Normal: this test said "both settings" of Normal twice, 12-30) */
export const on = (set: Set2, id: string, fn: () => void) => { setDifficulty(set); try { assert.equal(real(id).q.g.easy, set === 'easy', `${id}: it is not played on ${set}`); fn(); } finally { setDifficulty('normal'); } };
export const seenIn = (sim: RealPlay, b: Box) => { const c = (sim.e as R).camera, w = Math.min(b.x1, c.x + c.viewportWidth) - Math.max(b.x0, c.x), h = Math.min(b.y1, c.y + c.viewportHeight) - Math.max(b.y0, c.y); return w >= 0.75 * (b.x1 - b.x0) && h >= 0.75 * (b.y1 - b.y0); };

/** the hands that get hurt, each in its own way: what they push now */
export type Hand = (T: Game, i: number) => Pad;
/** what the round asks of him now, as a pad */
export const knows = ({ sim, q }: Game, i: number): Pad => { const p = sim.p, d = GUARDIANS[q.g.row.cast].knows!(q.g, { x: p.x, y: p.y, vx: p.vx, vy: p.vy, grounded: p.grounded, facing: p.facing, thumb: true, pushes: 0 }); return { ...(d.goes ? (d.goes > 0 ? { right: true } : { left: true }) : {}), ...(d.jump && p.grounded ? { press: true, jump: true, up: true } : d.jump || d.holds ? { jump: true } : {}), ...(d.punch && i % 16 === 0 ? { punch: true } : {}), ...(d.pull && i % 12 === 0 ? { down: true } : {}) }; };
export const signsOf = ({ sim, q }: Game) => SIGNS[q.g.row.cast].of(q.g, sim.p);
export const HANDS: Record<string, Hand> = {
  'stands': () => ({}),
  'goes to him': ({ sim, q }) => { const m = q.mouth, x = m.head ? (m.head.x0 + m.head.x1) / 2 : m.x, d = x - sim.p.x; return Math.abs(d) < 24 ? {} : d > 0 ? { right: true } : { left: true }; },
  'to and fro': (_T, i) => (i % 150 < 60 ? { right: true } : i % 150 < 75 ? {} : i % 150 < 135 ? { left: true } : {}),
  'taps and pushes': (_T, i) => ({ ...(i % 90 < 45 ? { right: true } : { left: true }), ...(i % 20 === 0 ? { punch: true } : {}) }),
  'holds right': () => ({ right: true }), 'holds left': () => ({ left: true }),
  // (these play it well, but for one thing: never a tap; he stands as the sign comes; he runs to where it will strike)
  'keeps what he has': (T, i) => ({ ...knows(T, i), punch: false }),
  'does not see it': (T, i) => (signsOf(T).length ? {} : knows(T, i)),
  'runs into it': (T, i) => { const [s] = signsOf(T); if (!s) return knows(T, i); const d = (s.hits ?? (s.at.x0 + s.at.x1) / 2) - T.sim.p.x; return Math.abs(d) < 12 ? {} : d > 0 ? { right: true } : { left: true }; },
};
export interface Told { hand: string; t: number; round: number; /** s it had been seen; -1: nothing had announced it */ seen: number; key: string }
export interface Read { /** steps with a sign up, and of those with it in the picture; the same for what one needs */ signs: number; shown: number; needs: number; needsShown: number; him: number; steps: number; hearts: Told[]; reached: boolean }
/** one round, so long (s), by one hand: what was announced, whether it was in the picture, and how long before each heart */
export function watch(id: string, round: number, view: View, hand: string, secs = 45, spoil?: (T: Game) => void, /** (the plant: so much of each sign's beginning counts as not seen, s) */ hides = 0): Read {
  const T = real(id, round, view), { sim, q } = T, g = q.g, S = SIGNS[g.row.cast], out: Read = { signs: 0, shown: 0, needs: 0, needsShown: 0, him: 0, steps: 0, hearts: [], reached: false }; spoil?.(T); const own = HANDS[hand] ?? STUBBORN[hand]();
  const up = new Map<string, { from: number; seen: number; last: number; x: number; takes?: boolean }>(); let n = 0, heard = q.log.length;
  for (let i = 0; i < 30 * (secs + 60) && n < 30 * secs && g.i === round && g.part !== 'end' && g.part !== 'over'; i++) {
    T.glass(true); sim.frame(g.part === 'walks' || g.part === 'waits' ? { right: true } : own(T, n)); if (sim.p.hp < 3) sim.p.hp = 5; if (g.part !== 'plays' || g.i !== round) { heard = q.log.length; continue; } n++; out.reached = true;
    const now = n / 30, signs = S.of(g, sim.p); out.steps++; if (seenIn(sim, about(sim.p.x, sim.p.y - 25, 12, 25))) out.him++;
    // (each heart by itself: the sign that stood nearest to where it came from, and is not long gone)
    for (const l of q.log.slice(heard)) if (l.e.what === 'miss' && l.e.cost === 'heart') { const x = l.e.x, was = [...up].filter(([key, u]) => now - u.last < 1 && (signs.find((s) => s.key === key)?.takes ?? u.takes) !== false).sort((a, b) => Math.abs(a[1].x - x) - Math.abs(b[1].x - x))[0]; out.hearts.push({ hand, t: now, round, seen: was ? was[1].seen : -1, key: was?.[0] ?? 'nothing' }); }
    heard = q.log.length;
    for (const s of signs) { const ok = seenIn(sim, s.at), u = up.get(s.key), k = u && now - u.last < 0.1 ? u : { from: now, seen: 0, last: now, x: 0 }; if (ok && now - k.from >= hides) k.seen += 1 / 30; k.last = now; k.x = (s.at.x0 + s.at.x1) / 2; k.takes = s.takes; up.set(s.key, k); if (s.due !== false || ok) { out.signs++; if (ok) out.shown++; } if (s.needs) { out.needs++; if (seenIn(sim, s.needs)) out.needsShown++; } }
  }
  return out;
}
export const SAY = (s: string) => { if (process.env.SAY) console.log(`# ${s}`); };
export const share = (a: number, b: number) => (b ? a / b : 1);
export const SHOWN = 0.9, WARNED = 0.6, LATE = 0.23;
/** so long without a warning, a strike or a word is too long; a round that Easy has not ended by then never ends (s) */
export const EMPTY = 20, ENDS = 240;

/** one thing, and never another */
export const toHim = (T: Game): Pad => { const m = T.q.mouth, x = m.head ? (m.head.x0 + m.head.x1) / 2 : m.x; return x >= T.sim.p.x ? { right: true } : { left: true }; }, away = (T: Game): Pad => (toHim(T).right ? { left: true } : { right: true });
export const upHeld = (i: number): Pad => ({ up: true, jump: true, ...(i ? {} : { press: true }) }), hops = (i: number): Pad => (i % 14 ? (i % 14 < 5 ? { jump: true, up: true } : {}) : { press: true, jump: true, up: true });
export const STUBBORN: Record<string, () => Hand> = {
  'always to him': () => toHim, 'always away': () => away,
  'to and fro, fast': () => (_T, i) => (i % 24 < 12 ? { right: true } : { left: true }), 'to and fro, wide': () => (_T, i) => (i % 180 < 90 ? { right: true } : { left: true }),
  'up held': () => (_T, i) => upHeld(i), 'up held, to him': () => (T, i) => ({ ...toHim(T), ...upHeld(i) }), 'up held, away': () => (T, i) => ({ ...away(T), ...upHeld(i) }),
  'down held': () => () => ({ down: true }), 'down held, to him': () => (T) => ({ ...toHim(T), down: true }),
  'hop after hop': () => (_T, i) => hops(i), 'hop after hop, to him': () => (T, i) => ({ ...toHim(T), ...hops(i) }), 'hop after hop, away': () => (T, i) => ({ ...away(T), ...hops(i) }),
};
