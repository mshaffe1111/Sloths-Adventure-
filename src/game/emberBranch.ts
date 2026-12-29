/**
 * emberBranch — BRANCHES OVER THE FIRE (ENG-W9FIRE; World 9, 9-3). He runs on a marked branch (clawRoot.ts, `tap`: a tap flips him over or under) and hot embers come along it, on top or along its
 * underside (fireLine.ts): he has to be on the other side. First the leaves along the branch bend, then the ember comes. WHERE AN EMBER HAS ROLLED ON TOP THE BARK IS BLACK: it holds him for a moment,
 * ticking, and then that piece of bark falls off under him; he drops, and his claws have the branch from below (nothing lost but the way on top). At the end hangs a small flame that drips: he stands
 * still under it and holds up the pot, and it goes hiss. Pure rules (no canvas, no engine, no stage): run by pieces/emberBranchPiece.ts, laid by direct/lay.ts Beat.emberBranch.
 */
import { CLAW, type ClawRoot } from './clawRoot.ts';
import { PHYS } from './physics.ts';
import { HAND_REACH } from './rope.ts';
import { fireFaults, type FireRow } from './fireLine.ts';

export interface EmberRow {
  /** the lava's top under it all (world y) */
  lava: number;
  /** each ember: which of the level's marked branches, which side, where it comes out and ends, how near he is when it does */
  embers: Array<{ branch: number; side: 1 | -1; from: number; to: number; ahead: number; /** it glows so much longer before it comes (s): the second of two out of one place */ wait?: number; /** he may step back from it, and it does not set off again as he comes on: once, till he is put back */ once?: true; /** it asks till he has let it by: as often as it has him it comes again, from as far ahead */ again?: true; /** ... always out of its own place, and as long as it glows there he does not go past it on its side: he stops before it by himself (Easy: nobody runs by with his thumb down) */ sits?: true }>;
  /** TWO ROADS ARE A CHOICE ONLY IF HE SEES THEM (the lead, 12-28): while he is between `from` and `to` on his way there the picture holds both, and what lies on them, as far as x1; so high and so low (world y) */
  looks?: { from: number; to: number; x1: number; y0: number; y1: number };
  /** three in a row have had him: Dot says this, once */
  tells?: string;
  /** this piece of a branch's top falls off by itself, with nobody on it, once it is black and he is so near (px): he has seen it before it can be his */
  falls?: { branch: number; piece: number; near: number };
  /** the flame that drips, high over this place on this floor; and how high */
  flame?: { x: number; floor: number; up: number; /** the ground ends here: he stops at the brink by himself while there is no way on, and the pot comes out wherever he stands from a little before the flame to there; the flame leans over to him */ edge?: number };
}
export const BRANCH = {
  /** upright the picture holds so much behind him and so much before him (px) */
  view: { behind: 50, ahead: 400, /** ... and where two roads lie before him it opens so wide for them, upright and sideways (times the usual), so fast (1/s) */ looks: [2, 1.4], rate: 5 },
  /** an ember's pace (px/s) */
  speed: 235,
  /** its top is laid in pieces about so wide (px): what turns black and falls off, one at a time */
  slice: 92,
  /** black bark holds him so long in all (s), and ticks so often */
  holds: { normal: 0.7, easy: 1 }, ticks: 0.18,
  /** the flame drips every so often (s), a drop falls so fast (px/s/s); he stands so near under it (px), still for so long, and the pot is up (s) */
  /** two in a row have had him: the next one glows so much longer (s). With so few hearts left: on Normal each one glows so much longer (s), and none ever stays away (the lead, 12-27: nothing plays itself); on Easy none comes at all, and after three in a row the next one stays away */
  /** ONE MISTAKE COSTS ONE HEART (the lead, 12-27): when one has had him, no other touches him for so long, and the black bark under him holds (s) */ calm: 1.5, /** he stops so far before one that sits (px): it sets off, and he has half a second and more to be out of its way */ stops: 150,
  kind: 2, wait: 0.6, lets: 3, spares: 2, few: 0.5,
  drip: 1.7, /** ... and once his pot is up, so long after the last one at the most: he stood there up to 2.4 s for it */ soon: 0.5, drop: 900, under: 34, still: 0.22, /** with a brink beyond it: the pot comes out from so far before the flame (px); he stops so far before the brink (px) */ reach: 150, brink: 22,
  /** fallen into the lava he goes down so fast (px/s), and is gone after so long (s) */
  sinks: { speed: 130, s: 0.6 },
  /** NOBODY WALKS INTO THE FIRE (READ-1, 12-28: the low road's end was the only one that let him): he stops so far before an end that leads nowhere (px); a way on is level with it across so narrow a gap, or so far under it at the most (px) */
  brinks: { /** (his paces, shares of a run) */ paces: [0.4, 0.5, 0.6, 0.7, 0.8, 0.9, 1], stops: 14, gap: 24, level: 30, falls: 260 },
  /** at such an end a step up so near and no higher than this (px) is what a tap means */
  hops: { near: 40, across: 64, up: 110 },
  /** the pot is this high over his feet (px) */
  pot: 122,
} as const;

/** THE LAST PIECE, where the branch grows into what holds it, is thick wood: it never turns black. Else who comes to the end after it has fallen comes up on nothing, and hangs there for ever (found by a bot, 12-27) */
export const thickEnd = (bark: readonly Bark[], b: Bark): boolean => b === bark[bark.length - 1];
/** a piece of its top: `black` since an ember rolled there; `stood`: how long he has stood on it since; `gone` */
export interface Bark { id: number; x0: number; x1: number; black: boolean; stood: number; gone: boolean }
export const barkOf = (r: Pick<ClawRoot, 'tops'>): Bark[] => (r.tops ?? []).map((t) => ({ id: t.id, x0: t.x0, x1: t.x1, black: false, stood: 0, gone: false }));
type Floorish = { x: number; y: number; width: number; broken?: boolean; roof?: boolean; type?: string };
/** HE WALKS OFF THIS END (at `edge`, y, to side `way`): how fast must he go at the least (px/s) to come to stand or hang on something? Level across a small gap, or something under him however he comes: 0; Infinity: nothing is there. Under him where he comes down; or a branch his claws have as he goes by */
export function wayOn(edge: number, way: 1 | -1, y: number, floors: readonly Floorish[], roots: ReadonlyArray<Pick<ClawRoot, 'x0' | 'x1' | 'y' | 'thick'> & { catch?: true; off?: boolean }> = []): number {
  const B = BRANCH.brinks, solid = floors.filter((q) => !q.broken && !q.roof && q.type !== 'bouncy'), a = Math.min(edge + way * 2, edge + way * (B.gap + 6)), b = Math.max(edge + way * 2, edge + way * (B.gap + 6));
  if (solid.some((q) => Math.abs(q.y - y) < B.level && q.x < b && q.x + q.width > a)) return 0;
  const at = (h: number, v: number) => edge + way * v * Math.sqrt((2 * h) / PHYS.gravDown), lands = (v: number) => solid.some((q) => { const h = q.y - y, x = at(h, v); return h >= B.level && h < B.falls && x > q.x + 6 && x < q.x + q.width - 6; }) || roots.some((q) => { const h = q.y + q.thick + HAND_REACH - y, x = at(Math.max(0, h), v); return !!q.catch && !q.off && h > -CLAW.over && h < B.falls && (way > 0 ? x > q.x0 - CLAW.past && x < q.x1 : x < q.x1 + CLAW.past && x > q.x0); });
  const slow = BRANCH.brinks.paces.find((_, i, all) => all.slice(i).every((k) => lands(k * PHYS.maxRun))); return slow === undefined ? Infinity : slow === BRANCH.brinks.paces[0] ? 0 : slow * PHYS.maxRun;
}
/** he stands on this piece for `dt`: does it tick, does it fall */
export function stepBark(b: Bark, dt: number, on: boolean, easy: boolean): 'tick' | 'falls' | null {
  if (!on || !b.black || b.gone) return null;
  const was = Math.floor(b.stood / BRANCH.ticks);
  b.stood += dt;
  if (b.stood >= (easy ? BRANCH.holds.easy : BRANCH.holds.normal)) { b.gone = true; return 'falls'; }
  return Math.floor(b.stood / BRANCH.ticks) > was || b.stood === dt ? 'tick' : null;
}
/** the ember as fire along a line */
export const emberFire = (q: EmberRow['embers'][number], r: Pick<ClawRoot, 'y' | 'thick'>): FireRow => ({ kind: 'low', side: q.side, y: q.side > 0 ? r.y : r.y + r.thick, from: q.from, to: q.to, speed: BRANCH.speed, ahead: q.ahead });

/** THE PICTURE'S HEIGHT IS HELD on the branch he is on (READ-2 and the lead, 12-29: it went after each of his turns, and the next ember was not where the eye had left it). Where he stands on rock the view has the ground there too: `up` px under its top sideways, `at` of it down upright; so it moves not at all as he comes onto one, and turns, hops and hangs in a picture that stands. `off`: a planted fault */
export const HELD = { up: 298, at: 0.55, over: 230, under: 214, off: false };
/** the line he is on: where he stands; the branch he hangs from; while he turns or is in the air, the last one, till he is well away from it */
export function lineOf(was: number | null, p: { x: number; y: number; grounded: boolean; hanging?: unknown }, roots: ReadonlyArray<Pick<ClawRoot, 'x0' | 'x1' | 'y' | 'thick'>>): number | null {
  if (p.grounded) return p.y;
  if (p.hanging) { const r = roots.filter((q) => p.x > q.x0 - 40 && p.x < q.x1 + 40 && p.y > q.y && p.y < q.y + HELD.under).sort((a, b) => b.y - a.y)[0]; if (r) return r.y; }
  return was !== null && p.y > was - HELD.over && p.y < was + HELD.under ? was : null;
}
/** the line for PieceHost.frame: a branch at y, in this view, with all down to `foot` in it (upright, where there is less room) */
export const heldLine = (y: number, v: { w: number; h: number }, foot: number): { line?: { y: number; at: number } } => (HELD.off ? {} : { line: { y, at: v.h > v.w ? Math.min(HELD.at, 0.9 - (foot - y) / v.h) : HELD.up / v.h } });

export interface Drip { t: number; y: number; falls: boolean; still: number; pot: number; done: boolean; /** a drop falls and his pot is up under it: that is the one, whatever he does now */ sure?: true }
export const newDrip = (): Drip => ({ t: 0, y: 0, falls: false, still: 0, pot: 0, done: false });
/** the flame and the pot. `y` is how far the drop has fallen (px) */
export function stepDrip(d: Drip, f: NonNullable<EmberRow['flame']>, dt: number, him: { x: number; y: number; vx: number; grounded: boolean }): 'drips' | 'hiss' | 'floor' | null {
  if (d.done) return null;
  const near = him.grounded && (f.edge ? him.x > f.x - BRANCH.reach && him.x < f.edge : Math.abs(him.x - f.x) < BRANCH.under) && Math.abs(him.y - f.floor) < 8;
  d.still = near && Math.abs(him.vx) < 30 ? d.still + dt : 0;
  d.pot = Math.max(0, Math.min(1, d.pot + (d.still > BRANCH.still || d.sure ? dt : -dt) * 6));
  d.t += dt;
  if (!d.falls) { if (d.t < (d.pot >= 1 ? BRANCH.soon : BRANCH.drip) || Math.abs(him.x - f.x) > 500) return null; d.falls = true; d.t = 0; d.y = 0; return 'drips'; }
  d.y = 0.5 * BRANCH.drop * d.t * d.t; if (d.pot >= 1) d.sure = true;
  if (d.pot >= 1 && d.y >= f.up - BRANCH.pot) { d.done = true; return 'hiss'; }
  if (d.y >= f.up) { d.falls = false; d.t = 0; return 'floor'; }
  return null;
}

/** what is wrong with a row, in words */
export function emberFaults(w: EmberRow, roots: ReadonlyArray<Pick<ClawRoot, 'x0' | 'x1' | 'y' | 'thick'> & { tap?: true; roll?: true; catch?: true; slice?: number }>): string[] {
  return w.embers.flatMap((q, i) => {
    const r = roots[q.branch], at = `the ember branch, ember ${i + 1} from x ${Math.round(q.from)}: `;
    if (!r) return [`${at}no marked branch number ${q.branch}`];
    return [...(!r.tap || !r.roll || !r.catch || !r.slice ? [`${at}its branch wants \`tap\`, \`roll\`, \`catch\` and \`slice\`: he must get out of its way, and fall into his claws`] : []), ...(q.to >= q.from ? [`${at}it comes at him, right to left`] : []),
      ...fireFaults(emberFire(q, r)).map((m) => at + m)];
  });
}
