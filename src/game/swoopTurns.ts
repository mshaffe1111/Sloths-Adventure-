/**
 * swoopTurns — SHE TURNS OVER, 8-6's second new idea (ENG-SWIM; the level page; the lead, 12-24: "a third sleeper joke must be better than both"). A big soft one sleeps across a crown, and there is room for
 * him on the side she is not on. She sighs, and turns over: now it is the other side.
 *   THE JOKE: whoever has lain in bed beside somebody heavy knows it. He comes down beside her like a feather, she sighs, flops over, and up he goes, higher than any leap: she is the bough.
 *   Nobody waits: his feet beside her are what makes her stir, and his thumb down is what tips her over. Whose thumb is up is tossed all the same, comes down on her belly, and she sighs again.
 *   DEEPER: her flop runs on through the leaves to the next crown, and the small ones there roll over one after the other: the free place runs along the row while he is in the air.
 */
import { SKETCH } from './swoopArt.ts';
import { SHE, type Crest } from './swoop.ts';
import { drawCover } from './swoopEnds.ts';
import { peekAt } from './swoopSleepers.ts';
import { dozerReady, paintDozer, paintDust, paintPuff } from './swoopDozer.ts';

export const TURN = {
  /** she lies so far to each side of her middle, and is so high (px) */
  half: SHE,
  high: 84,
  /** left alone she lies so long, sighs so long, goes over so long, and comes down at this share of that (s) */
  lies: 2.1,
  /** and once she has thrown him, so long: she has found her place */
  deep: 5,
  sighs: 0.95,
  rolls: 0.52,
  flop: 0.62,
  /** he stands beside her: so soon she sighs; and with his thumb down she goes over so long into the sigh (s) */
  feels: 0.2,
  eager: 0.12,
  /** her flop runs through the leaves this fast (px/s); the small ones go over so long after one another, and each takes so long (s) */
  runs: 1000,
  each: 0.13,
  over: 0.34,
} as const;

export class Turner {
  /** the side she lies on, or is going to: -1 the near one, 1 the far one */
  side: -1 | 1 = 1;
  what: 'sleeps' | 'sighs' | 'rolls' = 'sleeps';
  /** since that began (s); since she last came down (s) */
  t = 0;
  down = 9;
  private from: number;
  private stood = 0;
  private long = false;
  /** one eye open, since when (game time): a bump */
  peeks = NaN;
  /** him on her belly, eyes open (game time) */
  sat = NaN;
  woke = NaN;
  /** he has been on her belly for the third time and more: she smiles in her sleep, since when (game time) */
  smiles = NaN;
  throws = 0;
  constructor(readonly c: Crest, readonly i: number) { this.from = this.at(1); }
  /** her middle, lying on that side */
  at(side: -1 | 1): number { return side > 0 ? this.c.x + this.c.flat[1] - TURN.half : this.c.x - this.c.flat[0] + TURN.half; }
  /** how far over she is (0 to 1): up on her edge first, then down all at once */
  get over(): number { return this.what === 'rolls' ? Math.min(1, this.t / (TURN.rolls * TURN.flop)) ** 2.6 : 1; }
  /** how far she is in her sigh, 0 to 1; 0 when she does not sigh. His thumb tips her over before it is out: then it goes from wherever it was straight to 0, and `over` begins */
  get sigh(): number { return this.what === 'sighs' ? Math.min(1, this.t / TURN.sighs) : 0; }
  get x(): number { return this.what === 'rolls' ? this.from + (this.at(this.side) - this.from) * this.over : this.at(this.side); }
  /** the place beside her, where it is or will be in a moment: from, to (px) */
  free(): [number, number] { const c = this.c; return this.side > 0 ? [c.x - c.flat[0], this.x - TURN.half] : [this.x + TURN.half, c.x + c.flat[1]]; }
  /** is that her he stands on */
  under(x: number): boolean { return Math.abs(x - this.x) < TURN.half + 8; }
  /** `stands`: he is down beside her; `thumb`: and it is down */
  step(dt: number, stands: boolean, thumb: boolean): 'sighs' | 'flops' | null {
    this.t += dt; this.down += dt; this.stood = stands ? this.stood + dt : 0;
    const T = TURN, go = (w: Turner['what']) => { this.what = w; this.t = 0; };
    if (this.what === 'sleeps' && (this.stood >= T.feels || (!stands && this.t >= (this.long ? T.deep : T.lies)))) { go('sighs'); return 'sighs'; }
    if (this.what === 'sighs' && (this.t >= T.sighs || (stands && thumb && this.t >= T.eager))) { this.from = this.at(this.side); this.side = this.side > 0 ? -1 : 1; go('rolls'); return null; }
    if (this.what === 'rolls') {
      const was = this.t - dt, flop = T.rolls * T.flop;
      if (was < flop && this.t >= flop) { this.down = 0; this.long = stands; return 'flops'; }
      if (this.t >= T.rolls) go('sleeps');
    }
    return null;
  }
}

/** her, in gray: the small ones' mother, three of them wide. `on` 0 to 1: him on her belly */
export function drawTurner(ctx: CanvasRenderingContext2D, q: Turner, t: number, on: number, flat = true): void {
  const T = TURN, y = q.c.y, awake = t - q.woke < 2.2, sigh = q.sigh, breath = awake ? 0 : Math.sin(t * 1.5) * 0.03;
  // (the sigh: in, high and long, then out all at once)
  const full = sigh < 0.7 ? Math.sin((sigh / 0.7) * Math.PI * 0.5) : Math.cos(((sigh - 0.7) / 0.3) * Math.PI * 0.5), u = q.over, roll = q.what === 'rolls' && u < 1 ? u : 0, soft = q.down < 0.9 ? Math.exp(-6 * q.down) * Math.cos(20 * q.down) * 0.24 : 0;
  if (!flat && dozerReady()) { paintPuff(ctx, q, t); { const pk = peekAt(t - q.peeks); paintDozer(ctx, q, t, on, full * (sigh ? 1 : 0), roll, soft, t - q.smiles < 2.2, awake ? 2 : pk > 0.04 ? 1 : 0, awake ? 1 : pk); } paintDust(ctx, q, sigh); return; }
  ctx.save(); ctx.translate(q.x, y + 8 - Math.sin(roll * Math.PI) * 24);
  ctx.scale(1 - 0.05 * full + soft + 0.08 * on - 0.16 * Math.sin(roll * Math.PI), 1 + 0.2 * full + breath - soft - 0.26 * on + 0.2 * Math.sin(roll * Math.PI));
  ctx.translate(0, -T.high / 2); ctx.rotate(roll * Math.PI * 2 * q.side); ctx.translate(0, T.high / 2);
  ctx.strokeStyle = '#2b353e'; ctx.lineWidth = 4; ctx.fillStyle = '#8c98a3';
  for (const s of [-1, 1]) { ctx.beginPath(); ctx.arc(s * 38, -T.high + 9, 14, 0, 7); ctx.fill(); ctx.stroke(); }
  ctx.beginPath(); ctx.ellipse(0, -T.high / 2, T.half - 4, T.high / 2, 0, 0, 7); ctx.fill(); ctx.stroke();
  ctx.fillStyle = '#c3ccd4'; ctx.beginPath(); ctx.ellipse(0, -T.high / 2 + 9, 47, 27, 0, 0, 7); ctx.fill();
  ctx.lineWidth = 4;
  for (const s of [-1, 1]) {
    if (awake || (s > 0 && t - q.peeks < 1.3)) { ctx.fillStyle = '#fff6c9'; ctx.beginPath(); ctx.arc(s * 20, -54, 11, 0, 7); ctx.fill(); ctx.stroke(); ctx.fillStyle = '#151b20'; ctx.beginPath(); ctx.arc(s * 20, -54, 4.5, 0, 7); ctx.fill(); }
    else { ctx.beginPath(); ctx.arc(s * 20, -57, 8.5, 0.25, Math.PI - 0.25); ctx.stroke(); }
  }
  ctx.fillStyle = '#2b353e'; ctx.beginPath(); ctx.ellipse(0, -43, 6, 4.4, 0, 0, 7); ctx.fill();
  // (her mouth: a line; round as she sighs)
  if (sigh) { ctx.beginPath(); ctx.ellipse(0, -31, 3.5 + 3.5 * full, 3 + 5 * full, 0, 0, 7); ctx.fill(); } else if (t - q.smiles < 2.2) { ctx.beginPath(); ctx.arc(0, -40, 15, 0.45, Math.PI - 0.45); ctx.stroke(); } else { ctx.beginPath(); ctx.moveTo(-7, -33); ctx.quadraticCurveTo(0, -28, 7, -33); ctx.stroke(); }
  // (her own leaf, as everybody's: it goes round with her)
  if (!awake) { ctx.translate(0, 2); ctx.scale(2.45, 1.25); drawCover(ctx, 0, -6, t); }
  ctx.restore();
  // (and it comes out of her: three soft rings, up and away)
  if (sigh > 0.6) { const k = (sigh - 0.6) / 0.4; ctx.save(); ctx.strokeStyle = SKETCH.rim; ctx.lineWidth = 3; ctx.globalAlpha *= 0.8 * (1 - k); for (const n of [0, 1, 2]) { ctx.beginPath(); ctx.arc(q.x - q.side * (30 + 26 * n) * k, y - 60 - (40 + 22 * n) * k, 6 + 5 * n, 0, 7); ctx.stroke(); } ctx.restore(); }
}
