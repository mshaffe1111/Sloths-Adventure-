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
  view: 280,
  /** one swing there and back (s); it dies down to a third in so long (s); no further than so (rad) */
  beat: 1.9, dies: 1.45, most: 0.5,
  /** his shove as he passes: the least, and by his speed (rad/s at 285 px/s); not again for so long (s) */
  least: 0.85, shove: 1.75, again: 0.45,
  /** it rocks while its swing is wider than this (rad); she sees it from so far (px) */
  rocks: 0.075, sees: 235,
  /** she has looked so long (s): over she goes; what she has looked wears off at half that pace when it hangs still; lulled she lies so much longer (s) */
  lulls: { normal: 3.3, easy: 2.2 }, /** the harpy whose nest it is: one good push, wherever she is on her boughs */ /* SHE ANSWERS AT ONCE: his push, and she yawns and goes over. It was 2 s, and he took it for her own doing (READ-2, 12-24) */ hers: { normal: 1.5, easy: 1.2 }, longer: 3, /** her yawn before it (s) */ yawns: 0.8,
  /** IT ANSWERS ONLY HIS PUSH (READ-1, cold, 12-24: it swung by itself, she slept, and whoever waited never found the best joke). Nobody has pushed it for so long, she alone being up (s), and the little ones want to swing: eyes open, all
   *  of them lean to and fro together, so long (s), and it does not go; again after so long (s) */
  asks: 20, leans: 3.2, again1: 9, /** she looks at it already as he bumps her again: over in so long (s) */ soon: 0.5, /** the light in it has asked him so long before she may doze off for lack of him, however late it is (s) */ asked: 8,
  /** shoved so often in quick succession (one is forgotten after `cools` s): "Again!", so long to be read (s) */
  wild: 1.7, cools: 1.6, says: 1.3,
} as const;
export interface NestRow { /** its middle, and the storey it hangs at */ x: number; up: number }
export class Cradle {
  th = 0; om = 0; private rest = 0; private hot = 0; /** "Again!": left to be read (s) */ says = 0; /** who says it */ who = 3; /** shoves so far */ shoves = 0;
  constructor(/** the liana's upper end */ readonly x: number, readonly y: number) {}
  /** a light in it, from the first bump by its harpy, or from when they ask, till she lies (0 to 1) */ lit = 0; private lights = false; /** what it goes toward */ get shines(): boolean { return this.lights; }
  /** the little ones want to swing: since (s), or -1; she is up, all the others in bed, and he has pushed nothing: so long yet (s) */
  asks = -1; private idle = 0;
  /** bumps by its harpy so far */ bumps = 0;
  /** a bump by its harpy: it lights up, and one look of theirs. It does not swing */
  /** the light has been in it so long (s) */ shone = 0;
  /** its harpy is up: the light is on */
  wakes() { this.lights = true; }
  stir() { this.lights = true; this.bumps++; this.idle = 0; if (!this.gets && this.asks < 0) this.asks = 0; }
  /** he waits, and nothing has been tried (dt s more of it) */
  waits(dt: number) { if (this.gets) { this.idle = 0; return; } if ((this.idle += dt) >= NEST.asks) { this.idle = NEST.asks - NEST.again1; this.lights = true; this.asks = 0; } }
  /** how far they lean now, all together (-1 to 1) */
  get leans(): number { return this.asks < 0 ? 0 : Math.sin(this.asks * 5.2) * Math.min(1, this.asks * 2.5, (NEST.leans - this.asks) * 2.5); }
  /** it swings, by his push (nothing else moves it): it is getting her */
  get gets(): boolean { return this.swing >= NEST.rocks; }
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
    if (this.lights) { /* (it swings: the light sinks with it) */ const to = this.gets ? 0.18 : 1; this.lit += Math.max(-dt * 2.4, Math.min(dt * 5, to - this.lit)); if (this.bumps) this.shone += dt; } if (this.asks >= 0 && (this.asks += dt) > NEST.leans) this.asks = -1;
    if (!him || this.rest > 0 || Math.hypot(him.vx, him.vy) < 40) return false;
    const n = this.at;
    if (Math.abs(him.x - n.x) > NEST.wide + 24 || him.y - 89 > n.y + NEST.tall || him.y < n.y - NEST.tall) return false;
    // (the way he runs; hopping straight up at it, away from him)
    const d = Math.abs(him.vx) > 40 ? Math.sign(him.vx) : Math.sign(n.x - him.x) || 1;
    if (d * this.om > w * 0.4) return false; // (it goes that way already, quicker than a shove)
    this.om = d * Math.max(NEST.least, NEST.shove * Math.min(1, Math.abs(him.vx) / 285)); this.rest = NEST.again; this.shoves++; this.asks = -1;
    if (++this.hot > NEST.wild && !this.says) { this.hot = 0; this.says = NEST.says; this.who = (this.who * 3 + 1) % 7; }
    return true;
  }
}
