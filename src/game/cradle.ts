/**
 * cradle — THE BABIES' NEST ON ITS LIANA, AND HE ROCKS IT (8-8's crown; ENG-W6LIGHTS, 12-24; nightTree.ts holds one, nightTreeArt.ts draws it). It hangs in the gap of a storey; he shoves it as he passes, by his
 * ordinary run or hop, and it swings, and dies down. Whoever hunts on that storey looks at it: left, right, left, slower. Rocked long enough she sits, yawns, and rolls over by herself. All level long noise
 * wakes them; this one thing is soft. It never shakes, nothing falls, nobody in it wakes; rocked too hard, one of them says "Again!".
 * Pure: angles, seconds, px.
 */
export const NEST = {
  /** the liana: from so high over the bough, so long: the nest's middle; half as wide, half as high as this (px) */
  over: 372, long: 270, wide: 40, tall: 24,
  /** so much over the topmost bough is in the picture where a nest hangs (px): all of it, and some of its liana. (Sideways only its foot was: the lead, 12-24) */
  view: 225,
  /** one swing there and back (s); it dies down to a third in so long (s); no further than so (rad) */
  beat: 1.9, dies: 1.45, most: 0.5,
  /** his shove as he passes: the least, and by his speed (rad/s at 285 px/s); not again for so long (s) */
  least: 0.85, shove: 1.75, again: 0.45,
  /** it rocks while its swing is wider than this (rad); she sees it from so far (px) */
  rocks: 0.075, sees: 235,
  /** she has looked so long (s): over she goes; what she has looked wears off at half that pace when it hangs still; lulled she lies so much longer (s) */
  lulls: { normal: 3.3, easy: 2.2 }, longer: 3, /** her yawn before it (s) */ yawns: 0.8,
  /** till he has shoved it once: he comes so near (px), and it stirs a little by itself (rad/s), every so often (s): enough for her eyes to go with it, and for his */
  near: 210, stirs: 0.42, each: 4,
  /** by itself, for her to look (rad/s); and kept going so long as she sits tired, the first time, the second, the third (s) */
  nod: 0.75, sways: [1, 2, 6],
  /** a bump that sent her up (rad/s) */
  answers: 1.5, enough: 3, /** that last one: down again she looks up, yawns wide, and is over in so long (s) */ soon: 1.5,
  /** shoved so often in quick succession (one is forgotten after `cools` s): "Again!", so long to be read (s) */
  wild: 1.7, cools: 1.6, says: 1.3,
} as const;
export interface NestRow { /** its middle, and the storey it hangs at */ x: number; up: number }
export class Cradle {
  th = 0; om = 0; private rest = 0; private hot = 0; private quiet: number = NEST.each; /** "Again!": left to be read (s) */ says = 0; /** who says it */ who = 3; /** shoves so far */ shoves = 0;
  constructor(/** the liana's upper end */ readonly x: number, readonly y: number) {}
  /** a light in it, from the first bump by its harpy till she lies (0 to 1) */ lit = 0; private lights = false; /** what it goes toward */ get shines(): boolean { return this.lights; }
  /** its harpy has looked at it once */ shown = false; private sways = 0;
  /** it swings by itself: a little (0, before he has touched anything), and as she sits tired, for the first time, the second, and from the third till she is over */
  nods(k: number) { this.om = (this.th < 0 ? -1 : 1) * NEST.nod; this.quiet = 0; this.sways = k > 0 ? NEST.sways[Math.min(k, NEST.sways.length) - 1] : 0; if (k >= NEST.sways.length) this.long = true; }
  /** a bump sent its harpy up: it swings, wide, there, look. (A little stir nobody saw: W8-PITCH-1 bumped her 20 times and never thought of the nest) */
  stir() { this.lights = true; if (this.swing < NEST.most * 0.6) this.om = (this.om < 0 ? -1 : 1) * NEST.answers; this.quiet = 0; if (++this.bumps >= NEST.enough) this.nods(NEST.sways.length); }
  private bumps = 0;
  /** has it swung enough, by him or by itself as she sat tired, to get her? A bump's own swing does not; after `enough` of them it swings on by itself */
  get gets(): boolean { return this.shoves > 0 || this.long; }
  private long = false;
  get at(): { x: number; y: number } { return { x: this.x + Math.sin(this.th) * NEST.long, y: this.y + Math.cos(this.th) * NEST.long }; }
  /** how wide it swings now (rad): what it would reach from here */
  get swing(): number { return Math.hypot(this.th, this.om / (2 * Math.PI / NEST.beat)); }
  /** a step; `him` his feet, or null. True: he has just shoved it */
  step(dt: number, him: { x: number; y: number; vx: number; vy: number } | null): boolean {
    const w = 2 * Math.PI / NEST.beat;
    this.om += (-w * w * this.th - (2 / NEST.dies) * this.om) * dt; this.th += this.om * dt;
    if (Math.abs(this.th) > NEST.most) { this.th = Math.sign(this.th) * NEST.most; this.om *= 0.4; }
    if (this.swing < 0.008) this.th = this.om = 0;
    this.rest = Math.max(0, this.rest - dt); this.says = Math.max(0, this.says - dt); this.hot = Math.max(0, this.hot - dt / NEST.cools);
    this.quiet += dt; if (this.lights) this.lit = Math.min(1, this.lit + dt * 5);
    if (this.sways > 0) { this.sways -= dt; if (this.swing < 0.13 && Math.abs(this.th) < 0.03) this.om = (this.om < 0 ? -1 : 1) * NEST.nod; }
    if (him && !this.shoves && this.quiet > NEST.each && this.swing < NEST.rocks && Math.abs(him.x - this.x) < NEST.near && Math.abs(him.y - this.y - NEST.over) < 170) { this.om = NEST.stirs; this.quiet = 0; }
    if (!him || this.rest > 0 || Math.hypot(him.vx, him.vy) < 40) return false;
    const n = this.at;
    if (Math.abs(him.x - n.x) > NEST.wide + 24 || him.y - 89 > n.y + NEST.tall || him.y < n.y - NEST.tall) return false;
    // (the way he runs; hopping straight up at it, away from him)
    const d = Math.abs(him.vx) > 40 ? Math.sign(him.vx) : Math.sign(n.x - him.x) || 1;
    if (d * this.om > w * 0.4) return false; // (it goes that way already, quicker than a shove)
    this.om = d * Math.max(NEST.least, NEST.shove * Math.min(1, Math.abs(him.vx) / 285)); this.rest = NEST.again; this.shoves++;
    if (++this.hot > NEST.wild && !this.says) { this.hot = 0; this.says = NEST.says; this.who = (this.who * 3 + 1) % 7; }
    return true;
  }
}
