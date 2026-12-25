/**
 * tiptoe — GRANDMOTHER'S FOOTSTEPS WITH A LITTLE ONE ON HIS BACK (8-8; ENG-W6LIGHTS, 12-24; the lead: "in"). The smallest of the seven lies asleep, not in her nest. He walks into her, has her on his back, and
 * carries her up through the tree, a door on every storey, past the ones he has put to bed. Running by a door he is heard: an ear goes up; he stops, and it sinks. Heard too long, one eye opens; he stands, and it
 * shuts. Moving still, and she sits up and looks at him: he freezes, they hold their breath.
 *   - SHE LOOKS AS LONG AS HIS THUMB PUSHES, their cheeks fuller and fuller; it lets go, and she yawns and lies down. So greed costs as long as he is greedy, and shows by itself what helps. After `pats` s the
 *     little one pats his head, "Shh!"; and who holds on for good is let go after `tires` s (the lead, 12-24)
 *   - THREE DOORS: a tayra; two friends in one bed, the second one's ear is late; a bird asleep half out of her door, and he goes under her
 *   - WHO CREEPS PAST gets something for the little one, another thing at each door, and it stays with her into the nest: a leaf to sleep under, a nightcap, a feather. So does he who woke them first, and waits till they sleep again
 *     (DIRECT-64, cold: running is funnier and costs nothing, tiptoeing had no joke of its own; and who had pushed at doors 1 and 2 learned only at the third that quiet gives something)
 * An opened eye is a joke and never a threat (World 8's law); nothing is lost, nothing begins again. No new button and no new move: go, and stop.
 * Pure: px, seconds, no canvas, no stage. pieces/tiptoePiece.ts runs it, tiptoeArt.ts draws it.
 */
export type By2 = Readonly<Record<'normal' | 'easy', number>>;
export const TIP = {
  /** a storey over the next (px); a bough so thick; his head over his feet; a doorway takes him from so near the end */
  storey: 178, thick: 24, tall: 89, mouth: 30,
  /** she hears him so far to each side of her door (px); on the move from this speed (px/s) */
  hears: 270, moves: 45,
  /** so long on the move right by her, and an eye opens (s); at the edge of her hearing it takes so many times as long; coming down from a hop is so much of it at once */
  ear: { normal: 0.32, easy: 0.42 } as By2, far: 1.7, thud: 0.45,
  /** he stands: her ear is down again from all the way up in so long (s); the late one hears everything so much later (s) */
  sinks: { normal: 0.95, easy: 0.75 } as By2, late: 0.5,
  /** the eye is open so long (s); so long he may still take to stop */
  eye: 1.15, grace: { normal: 0.35, easy: 0.5 } as By2, /** he had stood still: a step no longer than this wakes nobody, whatever eye is open (s). (One of 0.2 s, and both sat up: READ-2, 12-24) */ step: { normal: 0.45, easy: 0.6 } as By2,
  /** she looks at him so long at the least; the little one pats his head; she has had enough (s) */
  least: 0.9, pats: 4, tires: 8,
  /** she yawns and lies down (s); and then she sleeps like a stone, so long: he can go on */
  yawns: 0.65, sound: 1.4,
  /** he has the little one as he comes so near (px); the nest has her so near */
  near: 34, nest: 40,
  /** in at the way up, and out a storey higher (s) */
  through: 0.55, /** he stands by her nest so long, and goes on by himself; whatever he does, so long (s) */ looks: 2.8, stays: 14,
  /** a gift is so long on its way to her (s): long enough to be seen (0.7 was not: DIRECT-57, 12-25) */ falls: 1.15,
  /** he stands so near a sleeper whose ear has sunk so far: her thing for who creeps, so long (s); and in any case as he comes so far past her door */
  by: 135, clear: 60, low: 0.45, gift: 2.2,
} as const;
export type TipKind = 'tayra' | 'ocelot' | 'harpy';
export interface TipDoor { /** so far from where he comes in on this storey (px) */ at: number; /** who sleeps there; two: the second hears late */ who: readonly TipKind[]; /** she sleeps half out over the bough, and he goes under her */ over?: true }
/** the way: its two sides, its foot; a door on each storey, from the foot up; he goes right on the first, left on the next, and so on. The little one lies `babe` from where he begins, her nest hangs `nest` before the end of the last */
export interface TipRow { x0: number; x1: number; y: number; doors: readonly TipDoor[]; babe: number; nest: number }
export interface TipHim { x: number; y: number; vx: number; vy: number; grounded: boolean; /** his thumb is on the way */ push: boolean }
export type TipEvent = { what: 'has' | 'eye' | 'shut' | 'up' | 'down' | 'home' | 'pat' | 'gift' | 'through'; who?: number };
export interface Sleeper { door: number; kind: TipKind; late: boolean; /** how far up its ear is, 0 to 1 */ ear: number; /** its eye is open, since (s), or -1 */ eye: number; /** it sits up, since (s), or -1 */ up: number; /** it yawns and lies down, since (s), or -1 */ lies: number; /** how often it has sat up */ times: number; /** sleeps like a stone, so long yet (s) */ sound: number }
/** a leaf over her, a nightcap, a feather in it */
export interface Worn { leaf: boolean; cap: boolean; feather: boolean }
export const tipDir = (k: number): -1 | 1 => (k % 2 ? -1 : 1);
export const tipY = (r: TipRow, k: number): number => r.y - k * TIP.storey;
/** a place so far along the way of storey k */
export const tipX = (r: TipRow, k: number, at: number): number => (tipDir(k) > 0 ? r.x0 + at : r.x1 - at);

export class Tiptoe {
  readonly sleepers: Sleeper[]; readonly set: 'normal' | 'easy';
  /** the little one: where she lies, on his back, or in her nest; since then (s) */
  babe: 'lies' | 'back' | 'nest' = 'lies'; since = 0;
  /** the storey he is on; in the way up, so long yet (s) */
  at = 0; via = 0;
  /** he is seen: at which door, since (s) */
  stare: { door: number; t: number } | null = null;
  /** what each door gave the little one: since (s), or -1. It stays with her */
  readonly gifts: number[];
  /** she looked at him, and he has not moved since */
  private waits = false;
  t = 0; /** on the move without a stop so long (s) */ private going = 0; private air = false; private heard: boolean[] = [];
  /** he is through, and on his way to the next tree */
  done = false;
  constructor(readonly row: TipRow, easy = false, /** behind her nest the way goes on */ readonly on = false) {
    this.set = easy ? 'easy' : 'normal'; this.gifts = row.doors.map(() => -1);
    this.sleepers = row.doors.flatMap((d, door) => d.who.map((kind, i) => ({ door, kind, late: i > 0, ear: 0, eye: -1, up: -1, lies: -1, times: 0, sound: 0 })));
  }
  get held(): boolean { return !!this.stare || this.via > 0; }
  doorX(k: number): number { return tipX(this.row, k, this.row.doors[k].at); }
  get nestX(): number { const k = this.row.doors.length - 1; return tipX(this.row, k, this.row.x1 - this.row.x0 - this.row.nest); }
  /** the way up is open on this storey: she is on his back, and there is one over it */
  open(k: number): boolean { return k < this.row.doors.length - 1 ? this.babe === 'back' : this.on && this.babe === 'nest'; }
  /** what she wears by now: what the doors gave her */
  get worn(): Worn { const has = (want: (d: TipDoor) => boolean) => this.row.doors.some((d, k) => want(d) && this.gifts[k] >= TIP.falls); return { leaf: has((d) => !d.over && d.who.length < 2), cap: has((d) => d.who.length > 1), feather: has((d) => !!d.over) }; }
  /** how loud a step of his is to who sleeps on his storey: 1 right by the door, less further off, 0 out of hearing */
  loud(x: number): number { const d = Math.abs(x - this.doorX(this.at)); return d >= TIP.hears ? 0 : 1 / (1 + (TIP.far - 1) * d / TIP.hears); }
  /** a step; `to`: he is set down there now, out of the way up */
  step(dt: number, him: TipHim): { out: TipEvent[]; to: { x: number; y: number; d: -1 | 1 } | null } {
    const out: TipEvent[] = [], r = this.row, S = this.set; this.t += dt; this.since += dt;
    this.gifts.forEach((g, k) => { if (g >= 0) this.gifts[k] = g + dt; });
    if (this.via > 0) { if ((this.via -= dt) > 0) return { out, to: null }; this.via = 0; if (this.at === this.row.doors.length - 1) { this.done = true; return { out, to: null }; } this.at++; this.air = false; return { out, to: { x: tipX(r, this.at, 24), y: tipY(r, this.at), d: tipDir(this.at) } }; }
    if (this.babe === 'lies' && him.grounded && Math.abs(him.x - tipX(r, 0, r.babe)) < TIP.near) { this.babe = 'back'; this.since = 0; out.push({ what: 'has' }); }
    const end = tipX(r, this.at, r.x1 - r.x0), D = tipDir(this.at), last = this.at === r.doors.length - 1;
    // (what is on its way to the little one gets there first: the owl's feather had set off, and she was in the nest without it. DIRECT-57, 12-25)
    const flies = this.babe === 'back' && this.gifts[this.at] >= 0 && this.gifts[this.at] < TIP.falls;
    if (this.babe === 'back' && last && !flies && !this.stare && Math.abs(him.x - this.nestX) < TIP.nest) { this.babe = 'nest'; this.since = 0; out.push({ what: 'home' }); }
    if (this.open(this.at) && !flies && !this.stare && him.grounded && (end - him.x) * D < TIP.mouth && him.vx * D > 20) { this.via = TIP.through; out.push({ what: 'through' }); return { out, to: null }; }
    // (she is in bed, and no thumb: he goes on by himself)
    if (this.on && this.babe === 'nest' && ((!him.push && this.since > TIP.looks) || this.since > TIP.stays)) { this.via = TIP.through; out.push({ what: 'through' }); return { out, to: null }; }
    const thud = this.air && him.grounded, moving = !this.stare && him.grounded && Math.abs(him.vx) > TIP.moves; this.air = !him.grounded; this.going = moving ? this.going + dt : him.grounded ? 0 : this.going;
    const loud = this.babe === 'back' ? this.loud(him.x) : 0, noise = loud > 0 && !(flies && (him.x - this.doorX(this.at)) * D > TIP.clear) && (moving || thud); // (past her door, and her gift on its way: she sleeps on)
    this.heard.push(noise); const n = Math.round(TIP.late / dt), before = this.heard.length > n ? this.heard[this.heard.length - 1 - n] : false; if (this.heard.length > n + 2) this.heard.shift();
    if (this.stare) {
      const a = this.stare; a.t += dt; if (a.t >= TIP.pats && a.t - dt < TIP.pats) out.push({ what: 'pat' });
      if ((!him.push && a.t >= TIP.least) || a.t >= TIP.tires) { this.stare = null; for (const s of this.sleepers) if (s.up >= 0) { s.up = -1; s.lies = 0; } this.waits = true; }
    }
    this.sleepers.forEach((s, i) => {
      const here = s.door === this.at, hears = here && (s.late ? before : noise); s.sound = Math.max(0, s.sound - dt);
      if (s.lies >= 0) { if ((s.lies += dt) >= TIP.yawns) { s.lies = -1; s.ear = 0; s.sound = TIP.sound; out.push({ what: 'down', who: i }); } return; }
      if (s.up >= 0) { s.up += dt; return; }
      if (s.eye >= 0) {
        s.eye += dt;
        if (here && loud && moving && s.eye > TIP.grace[S] && this.going > TIP.step[S]) { this.stare = { door: s.door, t: 0 }; out.push({ what: 'up', who: i }); for (const q of this.sleepers) if (q.door === s.door) Object.assign(q, { eye: -1, up: 0, lies: -1, times: q.times + 1 }); return; }
        if (s.eye > TIP.eye) { s.eye = -1; s.ear = 0.3; out.push({ what: 'shut', who: i }); }
        return;
      }
      if (s.sound > 0) return;
      if (hears) s.ear += loud * (thud && !s.late ? TIP.thud : dt / TIP.ear[S]); else if (him.grounded || !loud) s.ear = Math.max(0, s.ear - dt / TIP.sinks[S]);
      if (s.ear >= 1) { s.ear = 1; s.eye = 0; out.push({ what: 'eye', who: i }); }
    });
    this.give(him, moving, out);
    return { out, to: null };
  }
  /** he stands by a door with its ear sinking; under the bird: as he comes out from under her. Has she looked at him there: when he has waited, where he stood, till she slept again */
  private give(him: TipHim, moving: boolean, out: TipEvent[]) {
    if (moving) this.waits = false; const k = this.at, d = this.row.doors[k], own = this.sleepers.filter((s) => s.door === k);
    // WHO WAKES NOBODY GETS ALL THREE, however he goes by: standing or not, right before her door, or with one eye of hers open (it shuts again over it). On Easy a gentle one had brought the little one home with a cap only (DIRECT-57, 12-25)
    if (this.babe === 'back' && !this.stare && this.gifts[k] < 0 && !d.over && him.grounded && own.every((s) => s.times === 0) && (him.x - this.doorX(k)) * tipDir(k) > TIP.clear) { for (const s of own) if (s.eye >= 0) { s.eye = -1; s.ear = 0.3; } this.gifts[k] = 0; out.push({ what: 'gift', who: k }); return; }
    if (this.babe !== 'back' || this.stare || this.gifts[k] >= 0 || own.some((s) => s.eye >= 0 || s.lies >= 0 || (!d.over && s.ear > TIP.low))) return;
    const past = (him.x - this.doorX(k)) * tipDir(k), woke = own.some((s) => s.times > 0);
    if (woke ? this.waits : d.over ? past > -14 && past < 130 : !moving && him.grounded && Math.abs(past) < TIP.by) { this.gifts[k] = 0; out.push({ what: 'gift', who: k }); }
  }
}
export function tipFaults(r: TipRow): string[] {
  const bad: string[] = [], at = `tiptoe at x ${r.x0}`, w = r.x1 - r.x0;
  if (!r.doors.length || r.doors.some((d) => !d.who.length || d.who.length > 2)) bad.push(`${at}: a door on every storey, one or two asleep in it`);
  r.doors.forEach((d, k) => { const from = k ? 24 : r.babe - TIP.near, on = k === r.doors.length - 1 ? w - r.nest - TIP.nest : w - TIP.mouth; if (d.at - from < 220 || on - d.at < 60) bad.push(`${at}: the door on storey ${k + 1}: he needs 220 px before it to hear and to stop, and 60 after it`); });
  if (r.babe < 60 || r.nest < 50) bad.push(`${at}: the little one ${r.babe} from the start, her nest ${r.nest} from the end: too near the side`);
  return bad;
}
