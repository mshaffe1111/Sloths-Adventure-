/**
 * THE LEVEL CHECK ON HER ROUNDS (8-10; dreamCheck.ts, roundFalls.ts; ENG-W6MUD, 12-26): nobody walks from wood to wood, she carries him. So each is walked from where he begins in it, and from every floor in it there is a way
 * to a place beside her; in the last that is the end. And in place of a road's walk-under slots (the lead, 12-26, 5:45 PM): off EVERY floor's end no heart, and in 6 s of an ordinary hand he is on the floor he left again, or
 * where he can be beside her.
 *
 * THE FOUR PLACES the rule for roads had called, played in the real engine by the hand below, which stops a moment after the fall and on every step (12-26). From his feet on the ground to his feet on the floor he left:
 *   round one, the left stair's top (x 484, y 1723), 177 px down on to the wood's floor     4.7 s
 *   round one, the right stair's top (x 2476)                                                4.7 s
 *   round two, asleep, the short road's end by the third tree (x 5690, y 1430), 310 px down  3.4 s
 *   round three, the stair's top (x 7726, y 1723), 177 px down                               4.6 s
 */
import './headlessDom.ts';
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { validateStage, walkUnderSlotsAll, type CheckGraph } from './levelCheck.ts';
import { setDifficulty } from './difficulty.ts';
import { chairToy } from './direct/chairsToy.ts';
import { layout810 } from './direct/level810.ts';
import type { DreamPiece } from './pieces/dreamPiece.ts';
import type { MonarchNights } from './pieces/monarchNights.ts';
import { RealPlay, type Pad } from './realPlay.ts';
import { fallFault, HAND, roundFalls } from './roundFalls.ts';
import type { GeneratedStage } from './stageGenerator.ts';

const stage = (): GeneratedStage => new RealPlay('8-10', 1).stage as unknown as GeneratedStage;
const wrong = (st: GeneratedStage): string[] => validateStage(st).errors;
test('8-10: all three woods are walked, on both settings, and from every floor there is a way to her', () => {
  for (const s of ['normal', 'easy'] as const) { setDifficulty(s); const st = stage(); const met = new Set<string>(); validateStage(st, { inspect: (g) => { for (const k of g.seen) met.add(k); } }); assert.deepEqual(wrong(st), [], s);
    for (const R of st.monarch!) { const own = st.platforms.filter((p) => met.has(`p${p.id}`) && p.x < R.x1 && p.x + p.width > R.x0); assert.ok(own.length >= 5, `${s}: ${own.length} floors of the wood at ${R.x0} walked`); } }
  setDifficulty('normal');
});
test('planted: the flowers of round two out of reach, no floor where round three begins, a floor she cannot be reached from: each is RED', () => {
  setDifficulty('normal');
  const rows = stage().monarch!, plant = (f: (st: GeneratedStage) => GeneratedStage) => wrong(f(stage()));
  const high = plant((st) => ({ ...st, dream: { ...st.dream!, blooms: st.dream!.blooms.map((q) => ({ ...q, y: q.y - 400 })) } })); assert.ok(high.length > 0, 'the flowers');
  const gone = plant((st) => ({ ...st, platforms: st.platforms.filter((p) => !(p.x <= rows[2].start && p.x + p.width >= rows[2].start && Math.abs(p.y - rows[2].floor) < 4)) })); assert.ok(gone.some((e) => /round 3/.test(e)), gone.join('; ').slice(0, 300));
  // (her places in the last wood so high that he is beside her from no floor of it)
  const far = plant((st) => ({ ...st, monarch: st.monarch!.map((R, i) => (i === 2 ? { ...R, perches: R.perches.map((q) => ({ ...q, y: q.y - 700 })) } : R)) })); assert.ok(far.some((e) => /not reachable|no way on/.test(e)), far.join('; ').slice(0, 300));
});

/** he walks off this floor's end in that round, and goes back up by these steps (x, y): seconds from the ground to the floor he left, and the hearts it took. She is held still: only the fall is asked */
function fall(round: number, x: number, y: number, way: 1 | -1, up: ReadonlyArray<readonly [number, number]>) {
  const sim = chairToy('8-79', layout810, 'normal'), p = sim.p, e = sim.e as unknown as { pieces: Array<{ kind: string }> }, q = e.pieces.find((k) => k.kind === 'monarch') as unknown as MonarchNights, D = e.pieces.find((k) => k.kind === 'dream') as unknown as DreamPiece;
  for (let r = 0; r < round; r++) { q.m.mode = 'won'; q.m.perch ??= q.m.row.perches[0]; for (let i = 0; i < 600 && q.round === r; i++) sim.frame({}); }
  for (let i = 0; i < 40; i++) sim.frame({});
  if (round === 1) { for (let i = 0; i < 300 && D.world !== 'dream'; i++) sim.frame({}); assert.equal(D.world, 'dream'); }
  assert.equal(q.round, round); q.now.step = () => {}; sim.safe = false; p.invincibleTimer = 0;
  p.x = x; p.y = y; p.vx = p.vy = 0; for (let i = 0; i < 6; i++) sim.frame({});
  assert.ok(p.grounded && Math.abs(p.y - y) < 3, `he stands at ${x}, ${y}`); const hp = p.hp, lives = (sim.e as unknown as { lives: number }).lives;
  let i = 0; for (; i < 90 && !(p.grounded && p.y > y + 30); i++) sim.frame(way > 0 ? { right: true } : { left: true });
  assert.ok(p.grounded && p.y > y + THIN, 'he fell further than one hop back'); const at = Math.round(p.y);
  let wait = 8, k = 0, held = 99, t = 0;
  for (; t < 30 * 20 && k < up.length; t++) {
    if (wait > 0) { wait--; sim.frame({}); continue; }
    const [tx, ty] = up[k], dx = tx - p.x; if (p.grounded && Math.abs(p.y - ty) < 3) { k++; wait = 5; continue; }
    const pad: Pad = Math.abs(dx) > 14 ? (dx > 0 ? { right: true } : { left: true }) : {}; if (p.grounded && Math.abs(dx) < 90) { pad.press = pad.jump = true; held = 0; } else if (!p.grounded) pad.jump = ++held < 9;
    sim.frame(pad);
  }
  return { at, back: k === up.length ? t / 30 : Infinity, hearts: hp - p.hp + (lives - (sim.e as unknown as { lives: number }).lives) * 99 };
}
const THIN = 111;
test('planted: a pit with no way up; a landing over 15 s from where he was; a drop with nothing under it: each is RED, and says where', () => {
  setDifficulty('normal');
  const bed = { id: 1, type: 'solid', style: 'moss_stone' }, floor = (id: number, x: number, y: number, width: number, height = 24) => ({ ...bed, id, x, y, width, height }) as never;
  const falls = (P: never[], adj: ReadonlyArray<readonly [number, number]>, goals: string[], mist?: number) => { const m = new Map<string, Set<string>>(); for (const [a, b] of adj) (m.get(`p${a}`) ?? m.set(`p${a}`, new Set()).get(`p${a}`)!).add(`p${b}`);
    return roundFalls({ plats: P, adj: m, key: (p) => `p${p.id}`, seen: new Set(['p1']) }, new Set(goals), mist).map((f) => fallFault(f, 'awake')).filter((e): e is string => !!e); };
  // (one bough, a floor 180 under it; the way up from there is the stair, floor 3)
  const top = floor(1, 1000, 500, 120), low = floor(2, 0, 680, 6000), near = floor(3, 800, 580, 180), off = floor(3, 4200, 580, 200);
  assert.deepEqual(falls([top, low, near], [[2, 3], [3, 1]], []), [], 'a stair close by is no fault');
  const pit = falls([top, low], [], []); assert.equal(pit.length, 2); assert.match(pit[0], /no way back up, nor to her/);
  const long = falls([top, low, off], [[2, 3], [3, 1]], []); assert.equal(long.length, 2); for (const e of long) assert.ok(Number(/is ([\d.]+) s from/.exec(e)![1]) > 15, e);
  assert.deepEqual(falls([top, low, off], [[2, 3], [3, 1]], ['p2']), [], 'but he can be beside her down there');
  assert.match(falls([top], [], [])[0], /nothing under him/); assert.deepEqual(falls([top], [], [], 900), [], 'the mist sets him back');
  // (and in the level itself: round two without the stairs under its flowers)
  const D = (st: GeneratedStage) => st.dream!.ids.dream, stairs = wrong((() => { const st = stage(), gone = new Set(D(st)); return { ...st, platforms: st.platforms.filter((p) => !(gone.has(p.id) && p.width === 124)) }; })());
  assert.ok(stairs.some((e) => /^asleep: off the .* no way back up, nor to her/.test(e)), stairs.join('; ').slice(0, 400));
});
test('the four places, played: no heart, and back on the floor he left in under 5 s; and what the check says of each is no less than what the hand took', () => {
  const st = stage(); let g: CheckGraph | null = null;
  // (the rule for roads would call these, and no others: awake two in the first wood and one in the third; the fourth is in the dream)
  assert.deepEqual(walkUnderSlotsAll(st), []); assert.deepEqual(walkUnderSlotsAll({ ...st, monarch: undefined }).map((q) => /x=(\d+)/.exec(q.text)![1]), ['480', '2480', '7720']); validateStage(st, { inspect: (x) => { g = x; } });
  // (as if he could be beside her from nowhere: only the way back to the floor he left)
  const bare = (k: string) => k.replace(/~\d+$/, ''), G = g! as CheckGraph; // (a floor between two trunks goes by a piece's name in there)
  const adj = new Map<string, Set<string>>(); for (const [k, to] of G.adj) for (const q of to) (adj.get(bare(k)) ?? adj.set(bare(k), new Set()).get(bare(k))!).add(bare(q));
  const said = roundFalls({ key: G.key, adj, seen: new Set([...G.seen].map(bare)), plats: G.plats.map((q) => ({ ...q, broken: false })) }, new Set(), st.dream!.mist);
  for (const [what, r, x, y, way, up, down, most] of [
    ['one, left', 0, 560, 1723, -1, [[930, 1841], [800, 1782], [600, 1723]], 1900, 4.8], ['one, right', 0, 2400, 1723, 1, [[2030, 1841], [2160, 1782], [2360, 1723]], 1900, 4.8],
    ['two', 1, 5760, 1430, -1, [[5756, 1662], [5850, 1584], [5756, 1508], [5760, 1430]], 1740, 3.5], ['three', 2, 7800, 1723, -1, [[8160, 1841], [8060, 1782], [7860, 1723]], 1900, 4.8],
  ] as const) {
    const f = fall(r, x, y, way, up), s = said.find((q) => q.way === way && Math.abs(q.from.y - y) < 2 && x >= q.from.x && x <= q.from.x + q.from.width);
    assert.equal(f.at, down, what); assert.equal(f.hearts, 0, what); assert.ok(f.back <= most, `${what}: ${f.back.toFixed(1)} s`); assert.ok(s && s.seconds >= f.back && s.seconds <= HAND.most, `${what}: the hand took ${f.back}, the check says ${s?.seconds}`);
  }
});
