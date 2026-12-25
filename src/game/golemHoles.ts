/**
 * golemHoles — HE CAN'T GET DOWN HERE, SO I HAVE TO MAKE HIM A HOLE (7-10, the Golem's second ring; the idea SCOUT-W7's, the rule and its numbers DIRECT-54's: qa-reports/DIRECT-710/round2;
 * laid for the engine by DIRECT-65). Five slabs are the floor. Where Pokey hops, the hand hops, and that slab goes: it falls straight down and lies there, low enough to walk over. Below are
 * three places to knock on (Easy two), under every other slab. THROUGH A HOLE HE REACHES THAT COLUMN AND ONE TO EACH SIDE, where the light falls; in the dark he only knocks on the slab from
 * above, politely. What falls on a place bursts and lies to its sides: a place is never covered, and one knock of the hand lights it (the lead, 12-23, after READ-1). A knock on a slab answers:
 * it gives a little, dust and light fall through, and the giant's FOOT shows on it: heavier! The first hole is free and cannot be missed. Pure of drawing and of the engine.
 */
import { RUNE } from './golemFight.ts';

export const HOLES = {
  n: 5, places: { normal: [0, 2, 4], easy: [0, 4] },
  /** his FIST lights a place its picture touches: its middle no farther than this off the place's (px: the fist is 42 to each side, the place 30), measured from where the fist is seen and not from
   *  where Pokey stood (READ-1, 12-23). It was 46, and from the wall it came down 46 off: over the rune's edge, and for nothing (the lead, 12-24: 90 s of it) */
  reach: 72,
  /** so many times running he may come down for nothing; the next time the giant helps: his fist goes to a place he can reach, or, where he only knocks from above, the slab gives way */
  help: { normal: 4, easy: 2 },
  /** a slab falls so long (s) */
  fall: 0.42,
} as const;
export interface HolesRow { /** the first slab's left end, and how wide each is */ x: number; w: number }
export interface HoleLanded { k: 'hop' | 'punch'; x: number; /** where the hand itself comes down: a fist is before him (unset: x) */ at2?: number; hit: boolean; /** he did it down there */ down: boolean; did: number; at: number }
export type HoleEvent = { what: 'slab' | 'lies' | 'bursts' | 'place' | 'bits' | 'gives'; i: number } | { what: 'tock' | 'done' } | { what: 'hurt'; x: number; free: boolean; by: 'hand' | 'slab' };

export class GolemHoles {
  readonly whole: boolean[] = Array(HOLES.n).fill(true);
  readonly lying: boolean[] = Array(HOLES.n).fill(false);
  readonly broken: boolean[] = Array(HOLES.n).fill(false);
  /** the slabs in the air: which, how long yet, and whether it is the free one */
  falling: Array<{ i: number; t: number; free: boolean }> = [];
  readonly places: readonly number[];
  /** the first hole is there: hearts can be lost */
  open = false;
  done = false;
  /** a slab has come down on him once: that one was for nothing, as everything is the first time it comes */
  private met = false;
  private last = { x: NaN, n: 0 };
  /** when a fist last came down on each place (s) */
  private fist: number[] = Array(HOLES.n).fill(-Infinity);
  readonly count = { hearts: 0, free: 0, tocks: 0 };
  /** knocks running that lit nothing and opened nothing (two quick ones are one), and when the last of them came down */
  private empty = { n: 0, at: -Infinity };
  private readonly help: number;
  constructor(readonly row: HolesRow, easy: boolean) { this.places = HOLES.places[easy ? 'easy' : 'normal']; this.help = HOLES.help[easy ? 'easy' : 'normal']; }
  /** the next knock is helped */
  get helps() { return this.empty.n >= this.help; }
  /** where his fist will come down for a knock made down there at x (his fist's own middle): there; or, helped and in the light, on the nearest place he gets in to (in the dark the slab over it goes instead: lands) */
  aim(x: number) { return this.helps && this.lit(this.at(x)) ? this.places.filter((i) => !this.broken[i] && this.lit(i)).map((i) => this.mid(i)).sort((a, b) => Math.abs(a - x) - Math.abs(b - x))[0] ?? x : x; }
  at(x: number) { return Math.max(0, Math.min(HOLES.n - 1, Math.floor((x - this.row.x) / this.row.w))); }
  mid(i: number) { return this.row.x + (i + 0.5) * this.row.w; }
  /** he gets in to this column: through its own hole or the one beside it */
  lit(i: number) { return [i - 1, i, i + 1].some((k) => k >= 0 && k < HOLES.n && !this.whole[k]); }
  /** the place he knocks on at x, or -1: of two that his fist touches the one he gets in to, then the nearer */
  placeAt(x: number) { return this.places.filter((i) => !this.broken[i] && Math.abs(x - this.mid(i)) < HOLES.reach).sort((a, b) => Number(this.lit(b)) - Number(this.lit(a)) || Math.abs(x - this.mid(a)) - Math.abs(x - this.mid(b)))[0] ?? -1; }
  /** does what he did at x down there come down on the slab over it, and not on the floor? */
  fromAbove(k: 'hop' | 'punch', x: number) { const on = k === 'punch' ? this.placeAt(x) : -1, i = on >= 0 ? on : this.at(x); return k === 'hop' ? this.whole[i] : !this.lit(i); }

  step(dt: number, landed: readonly HoleLanded[], him: { x: number; down: boolean; safe: boolean }): HoleEvent[] {
    const out: HoleEvent[] = [];
    if (this.done) return out;
    for (const q of landed) if (!this.done) this.lands(q, out);
    for (const q of this.falling) {
      q.t -= dt;
      if (q.t > 0) continue;
      const on = this.places.includes(q.i);
      this.lying[q.i] = !on;
      out.push({ what: on ? 'bursts' : 'lies', i: q.i });
      if (him.down && !him.safe && Math.abs(him.x - this.mid(q.i)) < this.row.w / 2 + 4) { this.hurts(this.mid(q.i), q.free || !this.met, 'slab', out); this.met = true; }
    }
    this.falling = this.falling.filter((q) => q.t > 0);
    return out;
  }
  private lands(q: HoleLanded, out: HoleEvent[]) {
    // (what the eye sees is what counts: the hand's own middle; a place its fist is on, before the column it is in)
    const hand = q.at2 ?? q.x, on = q.k === 'punch' ? this.placeAt(hand) : -1, i = on >= 0 ? on : this.at(hand), first = !this.open;
    // (hit twice running in one place, the third time he stops short for nothing, as at the first ring)
    if (q.hit) {
      this.last = Math.abs(q.x - this.last.x) < RUNE.same ? { x: q.x, n: this.last.n + 1 } : { x: q.x, n: 1 };
      const spare = !first && this.last.n > RUNE.mercy;
      if (spare) this.last = { x: NaN, n: 0 };
      this.hurts(q.x, first || spare, 'hand', out);
    }
    // (HELPED: the slab he has only ever knocked on goes; or, where no place is in reach at all, his blow shakes the nearest one loose that opens the way to one. For nothing, whoever it comes down on)
    const h = q.k === 'punch' && this.helps ? this.loose(i, q.down) : -1, i2 = h >= 0 ? h : i;
    if (q.k === 'hop' || h >= 0) {
      if (!this.whole[i2]) return;
      this.empty.n = 0;
      this.whole[i2] = false;
      this.open = true;
      this.falling.push({ i: i2, t: HOLES.fall, free: first || h >= 0 });
      out.push({ what: 'slab', i: i2 });
      return;
    }
    // (counted as for nothing till it lights a place)
    if (q.did >= this.empty.at) { this.empty.n++; this.empty.at = q.at; }
    if (!q.down) { if (this.whole[i] && !q.hit) out.push({ what: 'gives', i }); return; }
    if (!this.lit(i)) { this.count.tocks++; out.push({ what: 'tock' }, { what: 'gives', i }); return; }
    // (one knock at a time on each place, as at the first ring; and something soft in the way does not count)
    const p = on, late = p >= 0 && q.did < this.fist[p];
    if (p >= 0) this.fist[p] = q.at;
    if (q.hit || late) return;
    if (p < 0) { if (this.lying[i]) { this.lying[i] = false; out.push({ what: 'bits', i }); } return; }
    this.broken[p] = true;
    this.empty.n = 0;
    out.push({ what: 'place', i: p });
    if (this.places.every((k) => this.broken[k])) { this.done = true; out.push({ what: 'done' }); }
  }
  /** the slab that a helped knock over or under column i brings down, or -1 */
  private loose(i: number, down: boolean) {
    if (this.whole[i] && (!down || !this.lit(i))) return i;
    const wants = this.places.filter((k) => !this.broken[k]);
    if (wants.some((k) => this.lit(k))) return -1;
    return [0, 1, 2, 3, 4].filter((k) => this.whole[k] && wants.some((w) => Math.abs(w - k) <= 1)).sort((a, b) => Math.abs(a - i) - Math.abs(b - i))[0] ?? -1;
  }
  private hurts(x: number, free: boolean, by: 'hand' | 'slab', out: HoleEvent[]) { if (free) this.count.free++; else this.count.hearts++; out.push({ what: 'hurt', x, free, by }); }
  /** the round from its beginning: the floor whole, the places too, the first hole free again */
  again() { if (this.done) return; this.whole.fill(true); this.lying.fill(false); this.broken.fill(false); this.fist.fill(-Infinity); this.falling = []; this.open = false; }
}
