/**
 * EVERY GUARDIAN IS FAIR (ENG-W5H, for the lead, 12-30): what the old fights' own tests promised (bossFair, bossReach) and nothing held any more. Asked of every level with a guardian of the shared frame
 * (guardian.ts), in the REAL level, on the real engine with its own camera, upright and sideways:
 *   1. IN THE PICTURE   what announces a blow, and what one needs to get out of its way, are to be seen;
 *   2. A LATE HAND      0.23 s late, wins, both settings: every round played, none given;
 *   3. THE WARNING      0.6 s or more, SEEN, before each single heart, in every round (or the round says that it costs none, and then it never does);
 *   4. BOTH ENDS        from either end of the room every round can still be won;
 *   5. NEVER FOR EVER   hands that do not play (he stands, he stands at a wall, he runs to and fro, he only taps): never 20 s without a warning, a strike or a word of Dot's (or Pokey's
 *                       own, where he is alone); and on Easy the round is given at last. On Normal it waits, and nobody is punished for standing (the lead, 12-30, after two endless rounds a cold reader found).
 *   6. A STUBBORN HAND  (the lead, 12-31, after ENG-W5G's find in 4-10: all the hands above know the rule, and none did one thing for ever) always to him, always away, to and fro, up held, down held, hop after hop; from
 *                       the first, or after he has played it well for some seconds: he never hangs in the air, is never thrown up again and again, waits no 20 s for a word, each heart is announced; on Easy every round is
 *                       over; on Normal it ends or he loses his hearts, and where neither comes (it waits) a late hand still wins from right there.
 * A level is found by its piece; nobody writes it on a list. But each cast says here (SIGNS) what its sign is, and where: `winds` says only that nothing costs a heart yet, and for some that is nearly always.
 * A red here is the guardian's to cure, never this file's.   npx tsx --test src/game/guardianFair.test.ts   (FAIR=1-10,3-10: these alone; SAY=1: the numbers)
 */
import './headlessDom.ts';
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { setDifficulty } from './difficulty.ts';
import { DIRECT_LEVELS } from './direct/registry.ts';
import { GameEngine } from './engine.ts';
import { GUARDIANS, type Guardian } from './guardian.ts';
import { guardianPlay } from './guardianPlay.ts';
import type { GuardianPiece } from './pieces/guardianPiece.ts';
import { type Pad, RealPlay } from './realPlay.ts';
import { THORNBARK_LEVEL } from './secret.ts';
import type { PieceHost } from './stagePiece.types.ts';
import { generateAllLevels } from './worldsData.ts';

interface Box { x0: number; x1: number; y0: number; y1: number }
/** one thing that is announced now: which one, where it is to be seen, and what else one must see to answer it */
interface Sign { key: string; at: Box; needs?: Box; /** where it will strike, for the hand that runs into it. Unset: the middle of `at` */ hits?: number; /** false: it is on its way from far out, and need not be in the picture yet. What is seen of it counts */ due?: false }
interface Signs { of(g: Guardian, him: { x: number; y: number }): Sign[]; /** the rounds that cost no heart, whatever he does (0 first) */ costless?: readonly number[] }
// (what the rounds are made of, as far as it is read here; no import: a base without one of them asks the others all the same)
/* eslint-disable @typescript-eslint/no-explicit-any */
type R = any;
const about = (x: number, y: number, w: number, h: number): Box => ({ x0: x - w, x1: x + w, y0: y - h, y1: y + h });
const headOf = (g: Guardian): Box => { const m = GUARDIANS[g.row.cast].mouth(g), h = m.head; return h ? { x0: h.x0, x1: h.x1, y0: h.y - 30, y1: h.y + 30 } : about(m.x, m.y + 30, 40, 30); };
/** 2-10: so far before his middle the wave's crest lifts him most (FERRY.lifts, px) */
const JAWS = 215;
const SIGNS: Record<string, Signs> = {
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
  // 9-10: the lava's brink, always there; a coal that swells; a stone that is red. The last round costs none
  magmaDrake: { costless: [2], of: (g) => {
    if (g.i > 1) return []; const W = g.rounds[0] as R, F = W.row.floor, out: Sign[] = [];
    if (g.i === 0) { out.push({ key: 'lava', at: about(W.row.edge + 30, F + 10, 26, 10) }); if (W.swells > 0) out.push({ key: 'coal', at: about(W.coal.x, F - 20, 20, 20) }); return out; }
    (g.rounds[1] as R).stones.forEach((q: R, i: number) => { if (q.hot > 0) out.push({ key: `stone ${i}`, at: about(q.x, F, 30, 8) }); }); return out;
  } },
  // S-1: the thorns turn red where the arm will come; the light along the floor, and in a pair the second. What one needs then: where his arm comes down
  thornbark: { of: (g) => { const H = (g.rounds[0] as R).H; if (g.i < 2) { const m = g.i ? H.way : H.it; if (m.mood !== 'red' && m.mood !== 'out') return []; const s = m.sweep(); return [{ key: 'red', at: { x0: s.x1 - 60, x1: s.x1, y0: s.y0, y1: s.y1 } }]; } const l = H.lash, at = about((l.row.from + l.at) / 2, l.row.floor - 20, 50, 20), needs = about(l.at, l.row.floor - 30, 30, 30); return l.mood === 'red' || l.mood === 'out' ? [{ key: 'light', at, needs }] : l.two === 'light' ? [{ key: 'second', at, needs }] : []; } },
};
let cups = 0;

const play = (id: string) => (id === THORNBARK_LEVEL.id ? new RealPlay(id, 1, THORNBARK_LEVEL) : new RealPlay(id, 1));
const ONLY = process.env.FAIR?.split(',');
const IDS = [...generateAllLevels(), THORNBARK_LEVEL].filter((l) => (l === THORNBARK_LEVEL || DIRECT_LEVELS[l.id]) && (play(l.id).e as R).pieces?.some((k: R) => k.kind === 'guardian')).map((l) => l.id).filter((id) => !ONLY || ONLY.includes(id));
const VIEWS = { upright: [390, 844], sideways: [844, 390] } as const;
type View = keyof typeof VIEWS;
/** the real level at the start of a round, with the game's own camera on a phone held so */
function real(id: string, round = 0, view: View = 'sideways') {
  const sim = play(id), e = sim.e as R, q = e.pieces.find((k: R) => k.kind === 'guardian') as GuardianPiece; sim.safe = false; sim.p.invincibleTimer = 0;
  e.updateCamera = (GameEngine.prototype as R).updateCamera.bind(e); Object.assign(e, { viewCssW: VIEWS[view][0], viewCssH: VIEWS[view][1], introT: 99 }); e.applyZoom();
  if (round) q.resume(e.pieceHost as PieceHost, [round]);
  return { sim, q, glass: (on: boolean) => { e.input.touchesDown = on ? 1 : 0; } };
}
type Game = ReturnType<typeof real>;
type Set2 = 'normal' | 'easy';
/** `fn` on this setting. (setDifficulty: the engine asks the player's choice as it is made. withSetting alone turns the swing's dial, and the level stays on Normal: this test said "both settings" of Normal twice, 12-30) */
const on = (set: Set2, id: string, fn: () => void) => { setDifficulty(set); try { assert.equal(real(id).q.g.easy, set === 'easy', `${id}: it is not played on ${set}`); fn(); } finally { setDifficulty('normal'); } };
const seenIn = (sim: RealPlay, b: Box) => { const c = (sim.e as R).camera, w = Math.min(b.x1, c.x + c.viewportWidth) - Math.max(b.x0, c.x), h = Math.min(b.y1, c.y + c.viewportHeight) - Math.max(b.y0, c.y); return w >= 0.75 * (b.x1 - b.x0) && h >= 0.75 * (b.y1 - b.y0); };

/** the hands that get hurt, each in its own way: what they push now */
type Hand = (T: Game, i: number) => Pad;
/** what the round asks of him now, as a pad */
const knows = ({ sim, q }: Game, i: number): Pad => { const p = sim.p, d = GUARDIANS[q.g.row.cast].knows!(q.g, { x: p.x, y: p.y, vx: p.vx, vy: p.vy, grounded: p.grounded, facing: p.facing, thumb: true, pushes: 0 }); return { ...(d.goes ? (d.goes > 0 ? { right: true } : { left: true }) : {}), ...(d.jump && p.grounded ? { press: true, jump: true, up: true } : d.jump || d.holds ? { jump: true } : {}), ...(d.punch && i % 16 === 0 ? { punch: true } : {}), ...(d.pull && i % 12 === 0 ? { down: true } : {}) }; };
const signsOf = ({ sim, q }: Game) => SIGNS[q.g.row.cast].of(q.g, sim.p);
const HANDS: Record<string, Hand> = {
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
interface Told { hand: string; t: number; round: number; /** s it had been seen; -1: nothing had announced it */ seen: number; key: string }
interface Read { /** steps with a sign up, and of those with it in the picture; the same for what one needs */ signs: number; shown: number; needs: number; needsShown: number; him: number; steps: number; hearts: Told[]; reached: boolean }
/** one round, so long (s), by one hand: what was announced, whether it was in the picture, and how long before each heart */
function watch(id: string, round: number, view: View, hand: string, secs = 45, spoil?: (T: Game) => void, /** (the plant: so much of each sign's beginning counts as not seen, s) */ hides = 0): Read {
  const T = real(id, round, view), { sim, q } = T, g = q.g, S = SIGNS[g.row.cast], out: Read = { signs: 0, shown: 0, needs: 0, needsShown: 0, him: 0, steps: 0, hearts: [], reached: false }; spoil?.(T); const own = HANDS[hand] ?? STUBBORN[hand]();
  const up = new Map<string, { from: number; seen: number; last: number; x: number }>(); let n = 0, heard = q.log.length;
  for (let i = 0; i < 30 * (secs + 60) && n < 30 * secs && g.i === round && g.part !== 'end' && g.part !== 'over'; i++) {
    T.glass(true); sim.frame(g.part === 'walks' || g.part === 'waits' ? { right: true } : own(T, n)); if (sim.p.hp < 3) sim.p.hp = 5; if (g.part !== 'plays' || g.i !== round) { heard = q.log.length; continue; } n++; out.reached = true;
    const now = n / 30, signs = S.of(g, sim.p); out.steps++; if (seenIn(sim, about(sim.p.x, sim.p.y - 25, 12, 25))) out.him++;
    // (each heart by itself: the sign that stood nearest to where it came from, and is not long gone)
    for (const l of q.log.slice(heard)) if (l.e.what === 'miss' && l.e.cost === 'heart') { const x = l.e.x, was = [...up].filter(([, u]) => now - u.last < 1).sort((a, b) => Math.abs(a[1].x - x) - Math.abs(b[1].x - x))[0]; out.hearts.push({ hand, t: now, round, seen: was ? was[1].seen : -1, key: was?.[0] ?? 'nothing' }); }
    heard = q.log.length;
    for (const s of signs) { const ok = seenIn(sim, s.at), u = up.get(s.key), k = u && now - u.last < 0.1 ? u : { from: now, seen: 0, last: now, x: 0 }; if (ok && now - k.from >= hides) k.seen += 1 / 30; k.last = now; k.x = (s.at.x0 + s.at.x1) / 2; up.set(s.key, k); if (s.due !== false || ok) { out.signs++; if (ok) out.shown++; } if (s.needs) { out.needs++; if (seenIn(sim, s.needs)) out.needsShown++; } }
  }
  return out;
}
const SAY = (s: string) => { if (process.env.SAY) console.log(`# ${s}`); };
const share = (a: number, b: number) => (b ? a / b : 1);
const SHOWN = 0.9, WARNED = 0.6, LATE = 0.23;

/** what is wrong with the pictures and the warnings of one round, in plain words */
function faultsOf(id: string, round: number, view: View, cast: string, reads: ReadonlyArray<readonly [string, Read]>): string[] {
  const out: string[] = [], where = `${id} round ${round + 1} ${view}`, sum = (k: 'signs' | 'shown' | 'needs' | 'needsShown' | 'him' | 'steps') => reads.reduce((a, [, r]) => a + r[k], 0), hearts = reads.flatMap(([, r]) => r.hearts), none = !!SIGNS[cast].costless?.includes(round);
  if (!reads.some(([, r]) => r.reached)) return [`${where}: nobody ever got to play it`];
  if (!none && !sum('signs')) out.push(`${where}: nothing was ever announced`);
  if (share(sum('shown'), sum('signs')) < SHOWN) out.push(`${where}: what announces it is in the picture for ${(100 * share(sum('shown'), sum('signs'))).toFixed(0)} % of its time (${reads.filter(([, r]) => r.signs && r.shown < r.signs).map(([h, r]) => `${h} ${(100 * share(r.shown, r.signs)).toFixed(0)} %`).join(', ')})`);
  if (share(sum('needsShown'), sum('needs')) < SHOWN) out.push(`${where}: what one needs to get out of it is in the picture for ${(100 * share(sum('needsShown'), sum('needs'))).toFixed(0)} %`);
  if (share(sum('him'), sum('steps')) < SHOWN) out.push(`${where}: Pokey himself is in the picture for ${(100 * share(sum('him'), sum('steps'))).toFixed(0)} %`);
  if (none && hearts.length) out.push(`${where}: it says that it costs none, and it cost ${hearts.length}`); if (!none && !hearts.length) out.push(`${where}: no hand ever lost a heart there, so nothing is known of its warning: it says \`costless\`, or it needs a hand that is hurt`);
  for (const h of hearts) if (h.seen < WARNED) out.push(`${where}, ${h.hand}, at ${h.t.toFixed(1)} s: a heart ${h.seen < 0 ? 'that nothing announced' : `after ${h.seen.toFixed(2)} s of warning (${h.key})`}`);
  SAY(`${where}: sign ${(100 * share(sum('shown'), sum('signs'))).toFixed(0)} % of ${(sum('signs') / 30).toFixed(0)} s, needs ${(100 * share(sum('needsShown'), sum('needs'))).toFixed(0)} %, hearts ${hearts.length}${hearts.length ? `, the shortest warning ${Math.min(...hearts.map((h) => h.seen)).toFixed(2)} s` : ''}`);
  return out;
}

test('there is at least one, and each cast says here what its sign is (SIGNS)', () => {
  assert.ok(ONLY || IDS.length > 0, 'no level with a guardian on the base'); for (const id of IDS) { const c = real(id).q.g.row.cast; assert.ok(SIGNS[c], `${id}: SIGNS has no '${c}': say what announces his blow, and where it is to be seen`); }
});
for (const id of IDS) {
  const cast = real(id).q.g.row.cast; if (!SIGNS[cast]) continue;
  for (const view of ['upright', 'sideways'] as const) test(`${id} ${view}: IN THE PICTURE, and THE WARNING: his sign and what one needs are seen, and 0.6 s of it before each single heart, in every round`, () => {
    assert.deepEqual([0, 1, 2].flatMap((round) => faultsOf(id, round, view, cast, Object.keys(HANDS).map((h) => [h, watch(id, round, view, h)] as const))), []);
  });
  for (const set of ['normal', 'easy'] as const) test(`${id} ${set}: A LATE HAND wins the real level: 0.23 s late, three rounds played and none given`, () => on(set, id, () => {
    for (const seed of [1, 2, 3]) { const r = guardianPlay(id, null as never, set, { late: LATE, wobble: 0.04, seed }, { most: 300, on: real(id) }); SAY(`${id} ${set} ${seed}: ${r.won} in ${r.t.toFixed(0)} s, hearts ${r.rounds.map((c) => c.hearts).join(' ')}`); assert.ok(r.won && !r.sim.died, `seed ${seed}: round ${r.q.g.i + 1}, ${r.q.g.part}, ${r.q.g.have} of ${r.q.g.need}, after ${r.t.toFixed(0)} s, at x ${Math.round(r.sim.p.x)}${r.sim.died ? ', a life lost' : ''}`); assert.ok(r.rounds.every((c) => !c.given), `seed ${seed}: given: ${r.rounds.map((c) => c.given)}`); }
  }));
  test(`${id}: BOTH ENDS of the room are fair: who has walked to either end still wins the round from there, in every round`, () => { assert.deepEqual([0, 1, 2].flatMap((round) => (['left', 'right'] as const).map((end) => fromEnd(id, round, end))).filter(Boolean), []); });
}
/** he walks to that end of it and stands there a second; then the late hand plays on. What is wrong with that, or nothing */
function fromEnd(id: string, round: number, end: 'left' | 'right', spoil?: (T: Game) => void): string | null {
  const T = real(id, round), { sim, q } = T, g = q.g, where = `${id} round ${round + 1}, from the ${end} end`; for (let i = 0; i < 30 * 60 && g.part !== 'plays'; i++) { T.glass(true); sim.frame(g.part === 'walks' || g.part === 'waits' ? { right: true } : {}); } if (g.part !== 'plays') return `${where}: it never began (${g.part})`;
  // (as far as he gets: till he has stood still for half a second, or something has thrown him back)
  let still = 0, x = sim.p.x; for (let i = 0; i < 30 * 8 && still < 15 && g.i === round && g.part === 'plays'; i++) { T.glass(true); sim.frame({ [end]: true }); still = Math.abs(sim.p.x - x) < 0.5 ? still + 1 : 0; x = sim.p.x; if (sim.p.hp < 3) sim.p.hp = 5; }
  const at = Math.round(sim.p.x); for (let i = 0; i < 30; i++) { T.glass(false); sim.frame({}); } spoil?.(T); if (g.i !== round || g.part !== 'plays') return null; sim.p.hp = 5; sim.died = false; const was = { ...g.count[round] };
  const r = guardianPlay(id, null as never, 'normal', { late: LATE, wobble: 0.04, seed: 1 }, { from: round, one: true, most: 120, on: T }); SAY(`${where} (x ${at}): ${r.won} in ${r.t.toFixed(0)} s, ${g.count[round].hearts - was.hearts} hearts`);
  return r.won && !sim.died && !g.count[round].given ? null : `${where} (x ${at}): ${sim.died ? 'a life lost' : `not won in ${r.t.toFixed(0)} s, ${g.have} of ${g.need}, at x ${Math.round(sim.p.x)}`}`;
}

/** the hands that do not play. `thumb`: is it on the glass */
interface Idle { pad(T: Game, i: number): Pad; thumb(i: number): boolean }
const wall = (way: 'left' | 'right'): Idle => { let x = NaN, still = 0; const walks = (T: Game) => { const p = T.sim.p; still = Math.abs(p.x - x) < 0.5 ? still + 1 : 0; x = p.x; return still < 8; }; let on = true; return { pad: (T, i) => { if (!i) { x = NaN; still = 0; } on = walks(T); /* (thrown off, he goes back to it) */ return on ? { [way]: true } : {}; }, thumb: () => on }; };
const IDLES: Record<string, () => Idle> = {
  'stands, no thumb': () => ({ pad: () => ({}), thumb: () => false }),
  'stands, a thumb resting': () => ({ pad: () => ({}), thumb: () => true }),
  'stands at the left wall': () => wall('left'), 'stands at the right wall': () => wall('right'),
  'runs to and fro': () => ({ pad: (_T, i) => (i % 120 < 60 ? { right: true } : { left: true }), thumb: () => true }),
  'only taps': () => ({ pad: (_T, i) => (i % 24 === 0 ? { punch: true } : {}), thumb: (i) => i % 24 < 4 }),
};
const EMPTY = 20, ENDS = 240;
interface Left { /** the longest time in which nothing came, and when it began (s) */ empty: number; from: number; /** how it ended; null: it had not, after ENDS s */ end: 'won' | 'given' | 'hearts' | null; t: number; have: number }
/** one round, by a hand that does not play, till it is over one way or the other */
function idles(id: string, round: number, view: View, hand: string, spoil?: (T: Game) => void): Left {
  const T = real(id, round, view), { sim, q } = T, g = q.g, S = SIGNS[g.row.cast], H = IDLES[hand](), out: Left = { empty: 0, from: 0, end: null, t: 0, have: 0 }; spoil?.(T); let n = 0, last = 0, heard = 0; let up = new Set<string>();
  for (let i = 0; i < 30 * (ENDS + 60) && n < 30 * ENDS; i++) {
    const plays = g.part === 'plays'; T.glass(plays ? H.thumb(n) : true); sim.frame(plays ? H.pad(T, n) : g.part === 'walks' || g.part === 'waits' ? { right: true } : {}); if (g.i !== round || g.part === 'seam' || g.part === 'end' || g.part === 'over') { out.end = g.count[round].given ? 'given' : 'won'; break; } if (sim.died || sim.p.hp <= 0 || g.count[round].lives) { out.end = 'hearts'; break; } if (!plays) { heard = q.log.length; last = n / 30; continue; } n++;
    const now = n / 30, signs = new Set(S.of(g, sim.p).map((s) => s.key)); let came = [...signs].some((k) => !up.has(k)); up = signs;
    for (const l of q.log.slice(heard)) came ||= l.e.what === 'miss' || l.e.what === 'got' || l.e.what === 'begins' || (l.e.what === 'word' && (l.e.word.who ?? 'guardian') !== 'guardian'); heard = q.log.length; if (now - last > out.empty) { out.empty = now - last; out.from = last; } if (came) last = now;
  }
  out.t = n / 30; out.have = g.have; return out;
}
/** what is wrong with one round for who does not play */
function endless(id: string, round: number, view: View, set: Set2, spoil?: (T: Game) => void): string[] {
  return Object.keys(IDLES).flatMap((h) => { const q = idles(id, round, view, h, spoil), where = `${id} ${set} round ${round + 1} ${view}, ${h}`; SAY(`${where}: ${q.end ?? 'NEVER OVER'} after ${q.t.toFixed(0)} s, longest empty ${q.empty.toFixed(1)} s`);
    return [...(q.empty > EMPTY ? [`${where}: ${q.empty.toFixed(0)} s, from ${q.from.toFixed(0)} s in, without a warning, a strike or a word of Dot's`] : []), ...(q.end === null && set === 'easy' ? [`${where}: not over after ${ENDS} s, and never will be`] : []), ...(q.end === 'given' && set === 'normal' ? [`${where}: given, on Normal`] : [])]; });
}
for (const id of IDS) if (SIGNS[real(id).q.g.row.cast]) for (const set of ['normal', 'easy'] as const) test(`${id} ${set}: NEVER FOR EVER: who does not play is told, warned or struck every 20 s, and on Easy every round is over at last`, () => on(set, id, () => {
  assert.deepEqual([0, 1, 2].flatMap((round) => (['upright', 'sideways'] as const).flatMap((view) => endless(id, round, view, set))), []);
}));

/** one thing, and never another */
const toHim = (T: Game): Pad => { const m = T.q.mouth, x = m.head ? (m.head.x0 + m.head.x1) / 2 : m.x; return x >= T.sim.p.x ? { right: true } : { left: true }; }, away = (T: Game): Pad => (toHim(T).right ? { left: true } : { right: true });
const upHeld = (i: number): Pad => ({ up: true, jump: true, ...(i ? {} : { press: true }) }), hops = (i: number): Pad => (i % 14 ? (i % 14 < 5 ? { jump: true, up: true } : {}) : { press: true, jump: true, up: true });
const STUBBORN: Record<string, () => Hand> = {
  'always to him': () => toHim, 'always away': () => away,
  'to and fro, fast': () => (_T, i) => (i % 24 < 12 ? { right: true } : { left: true }), 'to and fro, wide': () => (_T, i) => (i % 180 < 90 ? { right: true } : { left: true }),
  'up held': () => (_T, i) => upHeld(i), 'up held, to him': () => (T, i) => ({ ...toHim(T), ...upHeld(i) }), 'up held, away': () => (T, i) => ({ ...away(T), ...upHeld(i) }),
  'down held': () => () => ({ down: true }), 'down held, to him': () => (T) => ({ ...toHim(T), down: true }),
  'hop after hop': () => (_T, i) => hops(i), 'hop after hop, to him': () => (T, i) => ({ ...toHim(T), ...hops(i) }), 'hop after hop, away': () => (T, i) => ({ ...away(T), ...hops(i) }),
};
/** `flies`: so long without a floor or a bounce he hangs (s; measured on all seven: 5.8 at the most, on 4-10's winds). `throws`: so often thrown up in 10 s, by no press of his, it is a loop (9 at the most, in 2-10's jaws; 4-10's loop 28) */
const DULL = { after: [0, 3, 7], flies: 8, throws: 14, turn: 20, /** (an end that is played, 9-10's: it waits for him, and then goes on by itself) */ scene: 60, normal: 60 };
/** what is wrong with a round, and with the turn after it, for who does one thing for ever, having played it well for `after` s */
function stubborn(id: string, round: number, hand: string, after: number, set: Set2, spoil?: (T: Game, i: number) => void): string[] {
  const T = real(id, round), { sim, q } = T, g = q.g, p = sim.p, S = SIGNS[g.row.cast], H = STUBBORN[hand](), where = `${id} ${set} round ${round + 1}, ${hand}${after ? `, after ${after} s well played` : ''}`, out: string[] = [], thrown: number[] = [];
  let k = 0, plays = 0, press = -99, fly = 0, flew = 0, last = 0, empty = 0, heard = 0, part = '', since = 0, end = '', n = 0, ends = 0; let up = new Set<string>();
  for (; n < 30 * (ENDS + 60) && plays < 30 * (set === 'easy' ? ENDS : DULL.normal); n++) {
    if (g.part !== part) { part = g.part; since = n; } const on = g.part === 'plays', goes = g.part === 'walks' || g.part === 'waits', well = plays < after * 30; if (on) plays++;
    const pad: Pad = goes ? { right: true } : well ? (on ? knows(T, plays) : {}) : H(T, k++), was = p.vy, y = p.y; if (pad.press) press = n; T.glass(true); sim.frame(pad); spoil?.(T, n);
    if (!Number.isFinite(p.x + p.y)) return [`${where}: he is nowhere after ${(n / 30).toFixed(1)} s`];
    // (a floor, a bounce, or he stands on something that does not say so)
    fly = p.grounded || (was >= 0 && p.vy < 0) || (Math.abs(p.y - y) < 0.01 && Math.abs(was) > 1) ? 0 : fly + 1; if (on && !well) { flew = Math.max(flew, fly); if (p.vy < -50 && p.vy - was < -120 && n - press > 8) thrown.push(n / 30); }
    const signs = new Set(S.of(g, p).map((s) => s.key)); let came = !on || [...signs].some((s) => !up.has(s)); up = signs; for (const l of q.log.slice(heard)) came ||= l.e.what === 'miss' || l.e.what === 'got' || l.e.what === 'begins' || (l.e.what === 'word' && (l.e.word.who ?? 'guardian') !== 'guardian'); heard = q.log.length; if (came) last = n; else empty = Math.max(empty, n - last);
    if (!on && !goes && g.part !== 'over' && (n - since) / 30 > (g.part === 'end' && g.rounds[g.i].scene ? DULL.scene : DULL.turn)) return [`${where}: '${g.part}' has not gone on for ${((n - since) / 30).toFixed(0)} s`]; if (g.part === 'end') ends = (n - since) / 30;
    if (sim.died || p.hp <= 0 || g.count[round].lives) { end = 'hearts'; break; } if (g.part === 'over' || (g.i > round && (on || goes))) { end = g.count[round].given ? 'given' : 'won'; break; }
  }
  const most = Math.max(0, ...thrown.map((a) => thrown.filter((b) => b >= a && b < a + 10).length)); let then = '';
  if (flew / 30 > DULL.flies) out.push(`${where}: he hangs in the air, ${(flew / 30).toFixed(0)} s without a floor`); if (most > DULL.throws) out.push(`${where}: thrown up ${most} times in 10 s, from ${thrown[0].toFixed(0)} s in`); if (empty / 30 > EMPTY) out.push(`${where}: ${(empty / 30).toFixed(0)} s without a warning, a strike or a word of Dot's`);
  if (!end && set === 'easy') out.push(`${where}: not over after ${ENDS} s, and never will be`); if (end === 'given' && set === 'normal') out.push(`${where}: given, on Normal`);
  if (!end && set === 'normal') { p.hp = 5; for (let i = 0; i < 30; i++) { T.glass(false); sim.frame({}); spoil?.(T, n + i); } p.hp = 5; const had = g.count[round].given, f = sim.frame.bind(sim); if (spoil) sim.frame = ((a: Pad) => { f(a); spoil(T, n++); }) as typeof sim.frame; if (g.i === round && g.part === 'plays') { const r = guardianPlay(id, null as never, 'normal', { late: LATE, wobble: 0.04, seed: 1 }, { from: round, one: true, most: 120, on: T }); then = `, then won in ${r.t.toFixed(0)} s`; if (!r.won || sim.died || had) out.push(`${where}: and then a late hand cannot win it any more: ${sim.died ? 'a life lost' : `${g.have} of ${g.need} after ${r.t.toFixed(0)} s, at x ${Math.round(p.x)}`}`); } }
  SAY(`${where}: ${end || 'waits'} after ${(n / 30).toFixed(0)} s${then}; in the air ${(flew / 30).toFixed(1)} s, thrown ${most} times in 10 s, empty ${(empty / 30).toFixed(0)} s${ends ? `, the end ${ends.toFixed(0)} s` : ''}`); return out;
}
for (const id of IDS) if (SIGNS[real(id).q.g.row.cast]) for (const set of ['normal', 'easy'] as const) test(`${id} ${set}: A STUBBORN HAND never hangs, never loops, and the round ends, is lost by hearts that were announced, or can still be won`, () => on(set, id, () => {
  const all = [0, 1, 2].flatMap((round) => Object.keys(STUBBORN).flatMap((hand) => DULL.after.flatMap((after) => stubborn(id, round, hand, after, set))));
  // (the setting has no hand in what is announced: asked once)
  if (set === 'normal') for (const round of [0, 1, 2]) for (const view of ['upright', 'sideways'] as const) for (const hand of Object.keys(STUBBORN)) for (const h of watch(id, round, view, hand).hearts) if (h.seen < WARNED) all.push(`${id} round ${round + 1} ${view}, ${hand}, at ${h.t.toFixed(1)} s: a heart ${h.seen < 0 ? 'that nothing announced' : `after ${h.seen.toFixed(2)} s of warning (${h.key})`}`);
  assert.deepEqual(all, []);
}));

// ── PLANTS: each question, asked of a guardian with that very fault, is red (the first one on the base) ──
const [ONE] = IDS;
test('PLANT 1: a picture that wanders off from him is found, by his sign and by Pokey', () => {
  const away = (G: Game) => { const e = G.sim.e as R, own = e.updateCamera; e.updateCamera = (dt: number) => { own(dt); e.camera.x += 1500; }; };
  const r = faultsOf(ONE, 0, 'upright', real(ONE).q.g.row.cast, Object.keys(HANDS).map((h) => [h, watch(ONE, 0, 'upright', h, 20, away)] as const)); for (const what of [/what announces it is in the picture for 0 %/, /Pokey himself is in the picture for 0 %/]) assert.ok(r.some((f) => what.test(f)), r.join('\n') || 'nothing was found');
});
test('PLANT 2: a level that holds him fast is not won by the late hand', () => {
  const T = real(ONE), f = T.sim.frame.bind(T.sim), p = T.sim.p, x = p.x; T.sim.frame = ((q: Pad) => { f(q); p.x = x; }) as typeof T.sim.frame; assert.ok(!guardianPlay(ONE, null as never, 'normal', { late: LATE }, { most: 60, on: T }).won);
});
test('PLANT 3: a heart that nothing announced, and one announced for 0.3 s alone, are each named', () => {
  const cast = real(ONE).q.g.row.cast, S = SIGNS[cast], of = S.of, reads = (n: number, spoil?: (G: Game) => void, hides = 0) => Object.keys(HANDS).map((h) => [h, watch(ONE, n, 'sideways', h, 40, spoil, hides)] as const), sum = (n: number) => reads(n).flatMap(([, q]) => q.hearts).length, round = [0, 1, 2].filter((n) => !S.costless?.includes(n)).sort((a, b) => sum(b) - sum(a))[0], all = (spoil?: (G: Game) => void, hides = 0) => faultsOf(ONE, round, 'sideways', cast, reads(round, spoil, hides));
  assert.ok(all((G) => { const f = G.sim.frame.bind(G.sim); let k = 0; G.sim.frame = ((q: Pad) => { f(q); if (++k === 240) { (G.q.log as R).push({ t: 0, e: { what: 'miss', x: G.sim.p.x, cost: 'heart' } }); S.of = () => []; } }) as typeof G.sim.frame; S.of = of; }).some((r) => /a heart that nothing announced/.test(r))); S.of = of;
  // (the same plays; of each sign so much is not seen that 0.3 s are left of the shortest)
  const least = Math.min(...reads(round).flatMap(([, q]) => q.hearts.map((l) => l.seen))); assert.ok(least >= WARNED && least < 60, `${least}`);
  const r = all(undefined, least - 0.3); assert.ok(r.some((f) => /a heart after 0\.[0-5]\d s of warning/.test(f)), r.join('\n') || 'nothing was found');
});
test('PLANT 4: who cannot get away from an end of the room is named, with the end', () => {
  const r = fromEnd(ONE, 0, 'right', (T) => { const f = T.sim.frame.bind(T.sim), p = T.sim.p, x = p.x; T.sim.frame = (() => { f({}); p.x = x; }) as typeof T.sim.frame; }); assert.match(String(r), /round 1, from the right end/);
});
test('PLANT 5: a round in which nothing happens and nobody helps is named twice: nothing for 20 s, and on Easy never over', () => on('easy', ONE, () => {
  const r = endless(ONE, 0, 'sideways', 'easy', (G) => { (G.q.g.rounds[0] as R).step = () => {}; const g = G.q.g as R; g.helped = () => {}; Object.defineProperty(g, 'stuck', { get: () => 0, set: () => {} }); }); assert.ok(r.some((f) => /, stands, no thumb: 2\d\d s, from \d+ s in, without a warning/.test(f)) && r.some((f) => /not over after 240 s/.test(f)), r.join('\n') || 'nothing was found');
}));
test('PLANT 6: who is thrown up without end, who hangs in the air, and who is held fast where no late hand can win it, are each named', () => {
  const ask = (hand: string, spoil: (T: Game, i: number) => void) => on('normal', ONE, () => { said = stubborn(ONE, 0, hand, 0, 'normal', spoil); }); let said: string[] = [], x = NaN, y = NaN;
  ask('always away', ({ sim }, i) => { sim.p.hp = 5; if (i % 11 === 0) { sim.p.vy = -300; sim.p.grounded = false; } }); assert.ok(said.some((f) => /thrown up \d\d times in 10 s/.test(f)), said.join('\n') || 'nothing was found');
  ask('down held', ({ sim, q }) => { if (q.g.part !== 'plays') return; sim.p.hp = 5; if (Number.isNaN(y)) y = sim.p.y - 60; sim.p.y = y; sim.p.vy = 0; sim.p.grounded = false; }); assert.ok(said.some((f) => /he hangs in the air/.test(f)), said.join('\n') || 'nothing was found');
  ask('down held', ({ sim }) => { sim.p.hp = 5; if (Number.isNaN(x)) x = sim.p.x; sim.p.x = x; }); assert.ok(said.some((f) => /a late hand cannot win it any more/.test(f)), said.join('\n') || 'nothing was found');
});
