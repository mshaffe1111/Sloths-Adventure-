/**
 * emberBranch — BRANCHES OVER THE FIRE (ENG-W9FIRE; World 9, 9-3). He runs on a marked branch (clawRoot.ts, `tap`: a tap flips him over or under) and hot embers come along it, on top or along its
 * underside (fireLine.ts): he has to be on the other side. First the leaves along the branch bend, then the ember comes. WHERE AN EMBER HAS ROLLED ON TOP THE BARK IS BLACK: it holds him for a moment,
 * ticking, and then that piece of bark falls off under him; he drops, and his claws have the branch from below (nothing lost but the way on top). At the end hangs a small flame that drips: he stands
 * still under it and holds up the pot, and it goes hiss. Pure rules (no canvas, no engine, no stage): run by pieces/emberBranchPiece.ts, laid by direct/lay.ts Beat.emberBranch.
 */
import type { ClawRoot } from './clawRoot.ts';
import { fireFaults, type FireRow } from './fireLine.ts';

export interface EmberRow {
  /** the lava's top under it all (world y) */
  lava: number;
  /** each ember: which of the level's marked branches, which side, where it comes out and ends, how near he is when it does */
  embers: Array<{ branch: number; side: 1 | -1; from: number; to: number; ahead: number; /** it glows so much longer before it comes (s): the second of two out of one place */ wait?: number; /** he may step back from it, and it does not set off again as he comes on: once, till he is put back */ once?: true; /** it asks till he has let it by: as often as it has him it comes again, from as far ahead */ again?: true; /** ... always out of its own place, and as long as it glows there he does not go past it on its side: he stops before it by himself (Easy: nobody runs by with his thumb down) */ sits?: true }>;
  /** three in a row have had him: Dot says this, once */
  tells?: string;
  /** this piece of a branch's top falls off by itself, with nobody on it, once it is black and he is so near (px): he has seen it before it can be his */
  falls?: { branch: number; piece: number; near: number };
  /** the flame that drips, high over this place on this floor; and how high */
  flame?: { x: number; floor: number; up: number; /** the ground ends here: he stops at the brink by himself while there is no way on, and the pot comes out wherever he stands from a little before the flame to there; the flame leans over to him */ edge?: number };
}
export const BRANCH = {
  /** upright the picture holds so much behind him and so much before him (px) */
  view: { behind: 50, ahead: 400 },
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
  /** the pot is this high over his feet (px) */
  pot: 122,
} as const;

/** THE LAST PIECE, where the branch grows into what holds it, is thick wood: it never turns black. Else who comes to the end after it has fallen comes up on nothing, and hangs there for ever (found by a bot, 12-27) */
export const thickEnd = (bark: readonly Bark[], b: Bark): boolean => b === bark[bark.length - 1];
/** a piece of its top: `black` since an ember rolled there; `stood`: how long he has stood on it since; `gone` */
export interface Bark { id: number; x0: number; x1: number; black: boolean; stood: number; gone: boolean }
export const barkOf = (r: Pick<ClawRoot, 'tops'>): Bark[] => (r.tops ?? []).map((t) => ({ id: t.id, x0: t.x0, x1: t.x1, black: false, stood: 0, gone: false }));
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

export interface Drip { t: number; y: number; falls: boolean; still: number; pot: number; done: boolean }
export const newDrip = (): Drip => ({ t: 0, y: 0, falls: false, still: 0, pot: 0, done: false });
/** the flame and the pot. `y` is how far the drop has fallen (px) */
export function stepDrip(d: Drip, f: NonNullable<EmberRow['flame']>, dt: number, him: { x: number; y: number; vx: number; grounded: boolean }): 'drips' | 'hiss' | 'floor' | null {
  if (d.done) return null;
  const near = him.grounded && (f.edge ? him.x > f.x - BRANCH.reach && him.x < f.edge : Math.abs(him.x - f.x) < BRANCH.under) && Math.abs(him.y - f.floor) < 8;
  d.still = near && Math.abs(him.vx) < 30 ? d.still + dt : 0;
  d.pot = Math.max(0, Math.min(1, d.pot + (d.still > BRANCH.still ? dt : -dt) * 6));
  d.t += dt;
  if (!d.falls) { if (d.t < (d.pot >= 1 ? BRANCH.soon : BRANCH.drip) || Math.abs(him.x - f.x) > 500) return null; d.falls = true; d.t = 0; d.y = 0; return 'drips'; }
  d.y = 0.5 * BRANCH.drop * d.t * d.t;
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
