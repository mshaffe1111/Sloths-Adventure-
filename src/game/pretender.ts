/**
 * THE ONE WHO ONLY PRETENDS (8-8, the middle tree; ENG-W6LIGHTS; the lead's yes 12-25): everybody is in bed, and one of them has an eye open. Behind his back she tiptoes out again; he turns to her, and she
 * stands there `asleep`, a paw in the air. He walks at her, looking at her, and step by step she goes backwards into bed, and this time the leaf goes over her ears. It hands over to the three doors, where it is he who may not be seen.
 *   He was quick about it: once more her eye opens, and out she comes under her leaf. He looks, and there lies a leaf on the bough, and it snores; he walks at it, and backwards goes the leaf. Whoever needed long is spared that.
 *   She goes only while he looks away, never fast, and never to the edge of her own bough. Facing her and walking are one press. SHE GOES ONLY BY HIS DOING (the lead, 12-25,
 * after DIRECT-57's cold play: she had gone to bed twice while they stood thinking, once 13 s without a touch). After two tries that go wrong, or so long, she is tired: she gets no further from her bed than half
 * the way, and a step at her sends her twice as far. It costs him nothing.
 *   HE WALKS AT HER on her own bough; and once Dot has said so, from whichever bough he stands on: he looks at her and walks, and that is that (a cold player did just this from the one below, and she only stood there). Before,
 *   one shuffled step for every time he comes at her, so that something answers: more, and he had her in bed by the way, and did not know that it was he.
 */
type Two = { readonly normal: number; readonly easy: number };
export const SLY = {
  /** everybody in bed so long; then her eye opens, and it is open so long at the least before she stirs (s) */ waits: 0.6, eye: 1.5,
  /** he looks at her so long and does not turn round: he yawns, his own eyes shut so long (s) */ stares: 2.4, shut: 1.3,
  /** on tiptoe (px/s); so far from her door she goes, and no nearer to her bough's edge than this (px) */ tip: { normal: 70, easy: 55 } as Two, far: 190, edge: 50,
  /** he walks at her from so near (px): a step back, so far (px), each so long (s) */ near: 116, step: { normal: 30, easy: 38 } as Two, each: 0.36,
  /** and he comes no nearer to her than this (px): her face is to be seen; and stands he nearer, up through the gap beside her, she makes room, so fast (px/s) */ wall: 60, room: 300,
  /** from the side of her bed: she is past his feet, so fast (px/s) */ past: 420,
  /** walked back, and nobody looks: out again so far, that try is lost (px) */ lost: 56, /** so often walked at and out again, or so long out of bed (s): she is tired. So much further a step back, so much slower out, and no further than this (px) */ tries: 2, tires: 14, gives: 2.2, slow: 0.5, half: 110, /** all of the night longer than `long` as her eye opens (s): tired from the first, for who needed so long has done enough */ long: { normal: 130, easy: 118 } as Two, /** and her eye is open only so long then (s) */ blink: 1, /** in bed sooner than this, and all of the night no longer yet than `quick`: she tries it once more, under her leaf (s) */ again: 9, quick: 100,
  /** he has done nothing with her for so long (s): Dot says it, and says it once more; a page that shows her line shows it so long (s) */ asks: [6, 16], says: 7,
  /** from below, before Dot has said it: a shuffled step, so much of a whole one, and never nearer to her door than this (px) */ shuffle: 0.5, stays: 44,
  /** in at her door, from here (px) */ door: 20,
} as const;
/** sleeps: all are in bed; eye: hers is open; out: on her feet; in: in bed for good */
export type SlyPhase = 'sleeps' | 'eye' | 'out' | 'in';
export type SlyEvent = 'peeps' | 'slips' | 'freezes' | 'backs' | 'nods' | 'asks' | 'shuts' | 'tucked';
export interface SlyHim { x: number; y: number; vx: number; grounded: boolean; steer: number; d?: number }
export class Pretender {
  phase: SlyPhase = 'sleeps';
  /** in this phase (s) */ t = 0;
  x: number; /** where she looks */ d: -1 | 1;
  /** he has his eyes on her; how long now she has stood still under them (s) */ seen = false; still = 0;
  /** this step back: how far through it (0 to 1), or -1; her feet, on tiptoe */ back = -1; feet = 0;
  /** his eyes are shut yet (s) */ private shut = 0; private looks = 0; private tried = 0; private walked = false; /** this step is a shuffled one; he has had it, since he last looked away */ private small = false; private shuffled = false; private crept = 0; private from = 0; private passes = 0; private idle = 0; /** how often Dot has said it */ asked = 0; private said = 0;
  /** `door`: the way in to her bed, at which end `end`; `y` her bough; `room`: how far that goes, from the door to its open edge (px) */
  constructor(readonly door: number, readonly y: number, readonly end: -1 | 1, readonly room: number, private readonly set: 'normal' | 'easy') { this.x = door - end * SLY.door; this.d = -end as -1 | 1; }
  /** he has done nothing about her for a while, and she is out */
  get told(): boolean { return this.phase === 'out' && (this.asked > 1 || (this.asked > 0 && this.said < SLY.says)); }
  get out(): boolean { return this.phase === 'out'; }
  /** she has been up too long */ get tired(): boolean { return this.tried >= SLY.tries || this.t > SLY.tires || this.night > SLY.long[this.set]; }
  /** which time it is, 0 or 1: the second time she has the leaf over her */ round = 0;
  /** how far from her door (px) */ private get gone(): number { return (this.door - this.x) * this.end; }
  private get far(): number { return Math.max(60, Math.min(this.tired ? SLY.half : SLY.far, this.room - SLY.edge)); }
  /** he is on her bough, or in the air over it */ private by(him: SlyHim): boolean { return him.y < this.y + 6 && him.y > this.y - 130; }
  /** does he look her way: on whichever bough he stands, all of the tree is before his eyes */
  private sees(him: SlyHim): boolean { const d = this.x - him.x; return this.shut <= 0 && (Math.abs(d) < 8 || (him.d ?? him.steer) * d > 0); }
  /** his head at the bough by her: that is a step or two back too, and she comes down asleep */
  knock(out: SlyEvent[]) { if (this.phase !== 'out') return; this.small = false; this.from = this.x; this.back = 0; this.idle = 0; out.push('backs'); }
  /** he walks into her: no nearer than this may he come, or null; who is nearer already stays where he `was` */
  wall(him: { x: number; y: number }, was: number): number | null { return this.phase === 'out' && this.passes === 0 && him.y > this.y - 34 && him.y < this.y + 6 && (this.x - him.x) * this.end > 0 && (this.x - him.x) * this.end < SLY.wall ? (this.end > 0 ? Math.max(Math.min(was, him.x), this.x - SLY.wall) : Math.min(Math.max(was, him.x), this.x + SLY.wall)) : null; }
  /** in at her door */
  private home(out: SlyEvent[]) { this.back = -1; this.passes = 0; this.still = 0; this.walked = false; if (this.round === 0 && this.phase === 'out' && this.t < SLY.again && this.night < SLY.quick) { this.round = 1; this.phase = 'sleeps'; this.t = 0; this.looks = 0; this.tried = 0; this.x = this.door - this.end * SLY.door; out.push('shuts'); return; } this.phase = 'in'; this.t = 0; out.push('tucked'); }
  private night = 0;
  /** `night`: so long it has been (s) */
  step(dt: number, him: SlyHim, night = 0): SlyEvent[] {
    if (this.phase === 'sleeps') this.night = night; const tired = this.tired;
    const out: SlyEvent[] = []; this.t += dt; this.shut = Math.max(0, this.shut - dt); const to = (p: SlyPhase) => { this.phase = p; this.t = 0; };
    if (this.phase === 'sleeps') { if (this.t >= SLY.waits) { to('eye'); out.push('peeps'); } return out; }
    if (this.phase === 'in') return out;
    this.seen = this.sees(him);
    if (this.phase === 'eye') {
      if (this.t < (this.night > SLY.long[this.set] ? SLY.blink : SLY.eye)) return out;
      if (!this.seen) { to('out'); this.x = this.door - this.end * SLY.door; out.push('slips'); } else if ((this.looks += dt) > SLY.stares - SLY.eye) { this.looks = 0; this.shut = SLY.shut; out.push('nods'); }
      return out;
    }
    const mine = this.by(him), told = this.asked > 0, side = (this.x - him.x) * this.end, near = Math.abs(side) < SLY.near, walks = him.steer || (Math.abs(him.vx) > 40 ? Math.sign(him.vx) : 0);
    this.said += dt; if (this.asked < SLY.asks.length && (this.idle += dt) > SLY.asks[this.asked]) { this.asked++; this.said = 0; out.push('asks'); }
    // (past his feet, to the side of her bed)
    if (this.passes > 0) { this.x += this.end * SLY.past * dt; this.passes -= dt; if ((this.x - him.x) * this.end > SLY.wall || this.gone <= SLY.door) this.passes = 0; this.x = this.end > 0 ? Math.min(this.x, this.door - SLY.door) : Math.max(this.x, this.door + SLY.door); return out; }
    if (this.back >= 0) {
      this.back += dt / SLY.each; const u = Math.min(1, this.back / 0.7), e = u * u * (3 - 2 * u); this.x = this.from + this.end * (this.small ? Math.min(SLY.step[this.set] * SLY.shuffle, Math.max(0, (this.door - this.from) * this.end - SLY.stays)) : SLY.step[this.set] * (tired ? SLY.gives : 1)) * e;
      if (this.gone <= SLY.door && !this.small) { this.home(out); return out; } if (this.back >= 1) { this.back = -1; this.small = false; }
      return out;
    }
    if (this.seen) {
      if (this.still <= 0) out.push('freezes'); this.still += dt; if (Math.abs(him.x - this.x) > 4) this.d = him.x < this.x ? -1 : 1;
      if (mine && side > 0 && side < SLY.wall - 2) { this.x += this.end * Math.min(SLY.room * dt, SLY.wall - side, Math.max(0, this.gone - SLY.door)); } // (as far as her door, and not in: that is his to do)
      // (from another bough nobody stands in her way, and he does not know at which end her bed is: toward her is toward her, from either side)
      const at = mine ? walks === this.end && side > 0 : walks !== 0 && (told || !this.shuffled) && (Math.abs(side) < 24 || walks === Math.sign(this.x - him.x));
      if (at && near) { if (!mine && !told) this.small = this.shuffled = true; else this.idle = 0; this.from = this.x; this.back = 0; this.walked = true; out.push('backs'); }
      else if (mine && him.grounded && walks === -this.end && side < 0 && side > -60) { this.passes = 0.6; out.push('slips'); }
      return out;
    }
    // (a try has gone wrong when she is well out again. Each turn of his on his way up to her had counted: thumbs 0.3 s late won 22 of 48)
    if (this.still > 0) { this.still = 0; this.crept = 0; this.shuffled = false; }
    this.crept += SLY.tip[this.set] * dt; if (this.walked && this.crept > SLY.lost) { this.walked = false; this.tried++; }
    // (nobody looks: out she goes)
    this.d = -this.end as -1 | 1; if (this.gone < this.far) { const go = SLY.tip[this.set] * (tired ? SLY.slow : 1) * dt; this.x -= this.end * go; this.feet += go / 26; }
    return out;
  }
}
