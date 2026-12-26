/**
 * WHAT TEMPTS HIM IN WORLD 5, AND WHETHER HE SAID NO (the lead, 12-22: the medals count the new pieces). World 5's old cakes, trays and closing orchids are laid
 * nowhere since its nine stages were made by hand, so Cake Dodger and Orchid Catcher could not be won and Not One Crumb could not be lost. What tempts him now:
 *   a cake he may lean in and sniff (w5Feast.ts `sniffs`), a butler's cup held out (w5Rude.ts `cuppers`), a dining seat and a stretch of polite chairs
 *   (w5Chairs.ts `dining`, `followers`).
 * He said NO to one he came right by and never took: read off the level's own rows, so a level laid tomorrow counts by itself. Going round one far off, or
 * never coming to it, is no "no": no medal is won by doing nothing. Taking one is a sniff, a sip or a sit, and it stays taken for that run.
 */
import type { Cupper, CupperState } from './w5Rude.ts';
import type { SniffCake } from './w5Feast.ts';
import type { ChairStretch, DiningPiece } from './w5Chairs.ts';
import { SHY, type ShyOrchid } from './w5Kit.ts';

export interface TemptRows {
  feast?: { sniffs?: readonly SniffCake[] };
  rude?: { cuppers?: readonly Cupper[] };
  dining?: readonly DiningPiece[];
  followers?: readonly ChairStretch[];
}
/** `treat`: something to eat or drink, which the medal for the Queen reads; a seat is not */
export interface Tempt { kind: 'cake' | 'cup' | 'seat' | 'chairs'; /** its place in its own list */ i: number; x0: number; x1: number; y: number; treat: boolean }
/** how near counts as by it (px): past its ends, over its floor and under it */
export const NEAR = { side: 70, over: 170, under: 40 } as const;

export function temptsOf(w: TemptRows): Tempt[] {
  return [
    ...(w.feast?.sniffs ?? []).map((c, i): Tempt => ({ kind: 'cake', i, x0: c.x, x1: c.x, y: c.y, treat: true })),
    ...(w.rude?.cuppers ?? []).map((b, i): Tempt => ({ kind: 'cup', i, x0: b.x, x1: b.x, y: b.y, treat: true })),
    ...(w.dining ?? []).flatMap((d, i): Tempt[] => (d.kind === 'seat' ? [{ kind: 'seat', i, x0: d.x0, x1: d.x1, y: d.y, treat: false }] : [])),
    ...(w.followers ?? []).map((s, i): Tempt => ({ kind: 'chairs', i, x0: s.x0, x1: s.x1, y: s.y, treat: false })),
  ];
}
/** what the pieces say this frame: which cakes he has sniffed, how each cup went, and the soft span he has just sat on (none: null) */
export interface TemptNow { sniffed?: readonly boolean[]; cups?: readonly Pick<CupperState, 'how'>[]; sat: { x0: number; x1: number; y: number } | null }

export class TemptWatch {
  readonly all: readonly Tempt[];
  private readonly by: boolean[];
  private readonly took: boolean[];
  constructor(w: TemptRows) {
    this.all = temptsOf(w);
    this.by = this.all.map(() => false);
    this.took = this.all.map(() => false);
  }
  /** one frame: he at (`x` his middle, `y` his feet). True when he has just taken a treat (a sniff or a sip) */
  step(x: number, y: number, now: TemptNow): boolean {
    let treat = false;
    this.all.forEach((q, k) => {
      if (!this.by[k] && x > q.x0 - NEAR.side && x < q.x1 + NEAR.side && y > q.y - NEAR.over && y < q.y + NEAR.under) this.by[k] = true;
      if (this.took[k]) return;
      const s = now.sat;
      const took = q.kind === 'cake' ? !!now.sniffed?.[q.i] : q.kind === 'cup' ? now.cups?.[q.i]?.how === 'drank'
        : !!s && s.x1 > q.x0 && s.x0 < q.x1 && s.y < q.y + NEAR.under && s.y > q.y - NEAR.over;
      if (!took) return;
      this.took[k] = true;
      treat ||= q.treat;
    });
    return treat;
  }
  /** how many he came by and left alone */
  get refused(): number { return this.all.filter((_, k) => this.by[k] && !this.took[k]).length; }
  /** he sniffed or sipped something on this run */
  get tookTreat(): boolean { return this.all.some((q, k) => q.treat && this.took[k]); }
}

/** a flower standing in a shy orchid's bloom */
export const inShy = (all: readonly ShyOrchid[] | undefined, c: { x: number; y: number }): boolean => (all ?? []).some((o) => Math.abs(c.x - o.x) <= o.w / 2 + 30 && c.y <= o.y + 10 && c.y >= o.y - SHY.h - 40);
