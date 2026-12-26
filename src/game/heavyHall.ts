/**
 * heavyHall — WHOEVER WAKES COMES ALONG, and he is heavy (7-5's first idea as a toy; SCOUT-W7's plan, the lead's order of 12-23, and his ONE AT A TIME). A cracked tile Pokey treads
 * on goes 1.1 s later, as everywhere in World 7. It bears ONE stone man walking over it, and settles behind him; under TWO it goes at once. Gone, it lets whoever stands on it down into soft sand, and he walks out by the ramp on its left
 * and comes along again. A plate wants two of them; the door is a face, and it opens one eye for each. Pokey alone is too light. The rule alone, plain and pure: pieces/sentryPiece.ts
 * runs it beside the sentries, heavyHallArt.ts draws it, direct/lay.ts Beat.heavy lays it. It names no stage and no x.
 */
import { SENTRY, type Sentries } from './sentryMan.ts';
import type { Platform } from './types.ts';

export const HEAVY = {
  /** a tile holds so long from the first foot (s: World 7's one number), and is whole again so long after the last one is out of its hole (s) */
  holds: 1.1, whole: 2.5,
  /** two of them on it: so soon it goes (s); whole again so soon when one of them stands at its edge waiting (s) */
  two: 0.2, waited: 1,
  /** half the width of his feet (px); Pokey's middle has to be over it: a hop off its very edge, a toe on it, is a hop (seen in a play by touch); a tile is so thick; the sand is this deep under the floor */
  foot: 14, hero: 0, thick: 26, deep: 90,
  /** spare on a tile for his heel, one of them alone (s) */
  spare: 0.12,
  /** the plate's dents, from its left end (px); the door's width and height; so far past it he stops and looks back */
  dent: { first: 34, on: 46, alone: 29, room: 24 }, door: { wide: 40, high: 420 }, past: 70,
} as const;

export interface HeavyRow {
  cracks: Array<{ x0: number; x1: number; floor: number }>;
  plate: { x0: number; x1: number; floor: number };
  /** the face's left side (px) */
  door: number;
  /** how many of them the plate wants, and as many eyes has the face (unset: 2) */
  wants?: 1 | 2 | 3;
  /** a breath after Pokey is through they leave the plate and come along; unset, they stay and hold it */
  goOn?: true;
  /** with `goOn`, the last door: once he is through, they walk on to this x by themselves, and stand before it side by side; the goodbye is there */
  sill?: number;
  /** with `sill`: they say goodbye as soon as they all stand there and he and they are in one picture, whichever way he looks and whatever he does, once; and they set out for it at his heels (7-5: who ran on never saw it; the lead, 12-24). Unset: when he stands and looks back at them */
  onSight?: true;
  /** what is said: at the first moss; when he has stood at the door three seconds with too few */
  words?: { moss: string; two: string };
}
export interface HeavyLaid extends HeavyRow { /** the tiles' platforms, and the door's */ ids: number[]; doorId: number }
/** the dents in a plate for so many of them, from its left end (px), and how long it must be */
export const dentsOf = (wants: number): number[] => (wants === 1 ? [HEAVY.dent.alone] : Array.from({ length: wants }, (_, i) => HEAVY.dent.first + i * HEAVY.dent.on));
export const plateRoom = (wants: number): number => (wants === 1 ? 2 * HEAVY.dent.alone : dentsOf(wants)[wants - 1] + HEAVY.dent.room);
export type HeavyWhat = 'cracks' | 'settles' | 'breaks' | 'whole' | 'one eye' | 'both' | 'opens' | 'through';
export interface Tile { x0: number; x1: number; floor: number; plat: Platform; /** since the first foot (s; NaN: nobody yet) */ t: number; gone: boolean; since: number; /** it was Pokey's foot: it goes, whoever is on it; two of them on it now (s) */ his: boolean; two: number }

export class HeavyHall {
  readonly tiles: Tile[];
  readonly door: Platform;
  /** its eyes, 0 shut to 1 open; the mouth */
  readonly wants: number; readonly eyes: number[]; mouth = 0; count = 0; open = false; through = false;
  /** since the first of them stepped on the plate (s): the face takes its breath from then on */
  private first = 0;
  constructor(readonly row: HeavyLaid, platforms: readonly Platform[], readonly breath: number) {
    this.wants = row.wants ?? 2; this.eyes = Array.from({ length: this.wants }, () => 0);
    this.tiles = row.cracks.map((c, i) => { const plat = platforms.find((p) => p.id === row.ids[i])!; plat.broken = false; return { ...c, plat, t: NaN, gone: false, since: 0, his: false, two: 0 }; });
    this.door = platforms.find((p) => p.id === row.doorId)!; this.door.broken = false;
  }
  /** he is through it already, and was put back: it stands open */
  staysOpen() { this.open = this.through = this.door.broken = true; this.mouth = 1; this.count = this.wants; this.eyes.fill(1); }
  /** he and they, one step; `him.down`: his feet are on something */
  step(dt: number, him: { x: number; y: number; down: boolean }, men: Sentries, /** this is the door he is at now, or comes to next */ now = true): Array<{ what: HeavyWhat; at: number }> {
    const out: Array<{ what: HeavyWhat; at: number }> = [];
    for (const [i, c] of this.tiles.entries()) {
      const on = (x: number, y: number, half: number) => Math.abs(y - c.floor) < 5 && x + half > c.x0 && x - half < c.x1;
      if (!c.gone) {
        const his = him.down && on(him.x, him.y, HEAVY.hero), theirs = men.men.filter((m) => m.pit === undefined && on(m.x, m.y, HEAVY.foot)).length;
        if (his && !c.his) { c.his = true; c.t = Number.isNaN(c.t) ? NaN : 0; }
        if (Number.isNaN(c.t)) { if (his || theirs) { c.t = 0; out.push({ what: 'cracks', at: i }); } } else c.t += dt;
        c.two = theirs > 1 ? c.two + dt : 0;
        // (one of them alone is over it, and it settles behind him; and it bears them all while they are waited for at the door)
        if (!c.his && c.t > 0 && !theirs) { c.t = NaN; out.push({ what: 'settles', at: i }); }
        if (((c.his && c.t >= HEAVY.holds) || c.two >= HEAVY.two) && !men.haste) { c.gone = true; c.since = 0; c.plat.broken = true; out.push({ what: 'breaks', at: i }); men.men.forEach((m, k) => { if (Math.abs(m.y - c.floor) < 5 && m.x > c.x0 && m.x < c.x1) men.sink(k, { x0: c.x0, floor: c.floor, deep: HEAVY.deep }); }); }
      } else {
        const down = (x: number, y: number) => x > c.x0 - 6 && x < c.x1 + 6 && y > c.floor + 5;
        c.since = down(him.x, him.y) || men.men.some((m) => m.pit?.x0 === c.x0) ? 0 : c.since + dt;
        const waits = men.men.some((m) => m.phase === 'awake' && Math.abs(m.y - c.floor) < 5 && m.x > c.x0 - 44 && m.x < c.x1 + 44);
        if (c.since >= (men.haste ? 0.1 : waits ? HEAVY.waited : HEAVY.whole)) { c.gone = false; c.t = NaN; c.his = false; c.two = 0; c.plat.broken = false; out.push({ what: 'whole', at: i }); }
      }
    }
    const n = now ? men.men.filter((m) => m.stands && m.holds === undefined).length : this.count;
    if (n !== this.count) { if (n > this.count) out.push({ what: n >= this.wants ? 'both' : 'one eye', at: n }); this.count = n; }
    this.first = n > 0 ? this.first + dt : 0;
    if (!this.open && n >= this.wants && this.first >= this.breath) { this.open = true; this.door.broken = true; out.push({ what: 'opens', at: 0 }); }
    for (const e of this.eyes.keys()) this.eyes[e] += ((this.open || n > e ? 1 : 0) - this.eyes[e]) * Math.min(1, dt * 7);
    this.mouth += ((this.open ? 1 : 0) - this.mouth) * Math.min(1, dt * 6);
    if (this.open && !this.through && him.down && him.x > this.row.door + HEAVY.past) { this.through = true; out.push({ what: 'through', at: 0 }); }
    return out;
  }
}
/** how long one of them needs over a tile, from his toe to his heel (s) */
export const heavyOver = (wide: number): number => (wide + 2 * HEAVY.foot) / SENTRY.walk;

/** what is wrong with one, in words */
export function heavyFaults(h: HeavyRow, floors: ReadonlyArray<{ x0: number; x1: number; y: number }>, comes: readonly number[]): string[] {
  const bad: string[] = [], on = (x: number, y: number) => floors.some((q) => Math.abs(q.y - y) < 1 && q.x0 <= x && q.x1 >= x), C = [...h.cracks].sort((a, b) => a.x0 - b.x0);
  C.forEach((c, i) => {
    const name = `the cracked tile at x ${c.x0}`;
    if (heavyOver(c.x1 - c.x0) > HEAVY.holds - HEAVY.spare) bad.push(`${name}: ${c.x1 - c.x0} px wide: one of them needs ${heavyOver(c.x1 - c.x0).toFixed(2)} s over it, and it holds ${HEAVY.holds}`);
    if (on((c.x0 + c.x1) / 2, c.floor)) bad.push(`${name}: there is a floor in its place`);
    if (!on(c.x0 + 10, c.floor + HEAVY.deep) || !on(c.x1 - 10, c.floor + HEAVY.deep)) bad.push(`${name}: no sand ${HEAVY.deep} px under it`);
    if (!on(c.x0 - 90, c.floor) || !on(c.x1 + 90, c.floor)) bad.push(`${name}: under 90 px of floor beside it: he has to stand past it, and they before it`);
    if (C[i + 1] && C[i + 1].x0 - c.x1 < 110) bad.push(`${name}: the next one is ${C[i + 1].x0 - c.x1} px on: 110 or more, to come down on and hop again`);
  });
  const p = h.plate, last = C[C.length - 1], wants = h.wants ?? 2;
  if (p.x1 - p.x0 < plateRoom(wants) || !on(p.x0, p.floor) || !on(p.x1, p.floor)) bad.push(`the plate at x ${p.x0}: ${p.x1 - p.x0} px, on the floor: ${plateRoom(wants)} or more`);
  if (last && p.x0 - last.x1 < 90) bad.push(`the plate at x ${p.x0}: ${p.x0 - last.x1} px past the last tile: 90 or more`);
  if (!(h.door - p.x1 >= 0 && h.door - p.x1 <= 60)) bad.push(`the door at x ${h.door}: right beside the plate, 0 to 60 px`);
  if (!on(h.door + HEAVY.past + 60, p.floor)) bad.push(`the door at x ${h.door}: no floor past it`);
  if (h.sill !== undefined) { const n = comes.filter((x) => x < p.x0).length, back = h.sill - SENTRY.sill - (n - 1) * SENTRY.apart; if (!h.goOn) bad.push(`the door at x ${h.door}: a sill, and they stay at the door: goOn`); if (back < h.door + HEAVY.past) bad.push(`the sill at x ${h.sill}: ${n} of them stand before it, back to x ${back}: ${HEAVY.past} px or more past the door at ${h.door}`); for (let x = h.door; x < h.sill - 4; x += 20) if (!on(x, p.floor)) { bad.push(`the sill at x ${h.sill}: no floor on their way to it at x ${x}, y ${p.floor}`); break; } }
  if (h.onSight && h.sill === undefined) bad.push(`the door at x ${h.door}: a goodbye on sight is said at a sill, and it has none`);
  if (comes.filter((x) => x < p.x0).length < wants) bad.push(`the plate at x ${p.x0} wants ${wants === 1 ? 'one who comes' : `${wants === 2 ? 'two' : 'three'} who come`} along, and there are ${comes.filter((x) => x < p.x0).length} before it`);
  return bad;
}
