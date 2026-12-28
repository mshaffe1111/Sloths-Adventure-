/**
 * pieces/oneMothPiece — ONE MOTH ALL THROUGH (8-5; ENG-W5F, the lead 12-24: "'I'm sorry.' must be to somebody"). The parts of the level, each a piece of its own (mothPiece.ts for a gap, alongPiece.ts where
 * he brings her along, mothLightPiece.ts where she goes to a light), and one moth who goes from part to part: only the part he is in has her, and as he comes into the next she flies ahead of him, a little crosser each time. He goes back: she goes back.
 * No stage id, world number or x of its own.
 */
import { mothPaint } from '../mothArt.ts';
import type { PieceHost, PieceKind, PieceLayer, StagePiece } from '../stagePiece.types.ts';
import type { GreatMoth, Moth, MothRow } from '../moth.ts';
import { AlongPiece, near } from './alongPiece.ts';
import { MothPiece } from './mothPiece.ts';
import { MothLightPiece } from './mothLightPiece.ts';
import { MothFlyPiece } from './mothFlyPiece.ts';
import { MothMeetPiece, warmWood } from './mothMeetPiece.ts';
import { MothQuietPiece } from './mothQuietPiece.ts';

/** how cross she already is as each part begins (0..1): a little more each time, and a little less for having carried him */
const MOOD = [0, 0.2, 0.35, 0.4, 0.45, 0.6, 0.7] as const;
/** her back to him on the cliff's top so long (s), before she flies on */
const AWAY = 0.8;

type Leg = MothPiece | AlongPiece | MothLightPiece | MothMeetPiece | MothQuietPiece | MothFlyPiece;
export class OneMothPiece implements StagePiece {
  readonly kind = 'moth';
  readonly layers: readonly PieceLayer[] = ['wall', 'world', 'front'];
  readonly legs: ReadonlyArray<Leg>;
  at = 0;
  /** for the hands and the tests: how often she has changed the part */
  readonly went: Array<{ t: number; to: number }> = [];
  constructor(host: PieceHost, private readonly rows: readonly MothRow[], great?: GreatMoth) {
    this.legs = rows.map((r, i) => (r.along ? new AlongPiece(host, r) : r.lamps ? new MothLightPiece(host, r) : r.meets ? new MothMeetPiece(host, r) : r.quiet ? new MothQuietPiece(host, r) : r.fly ? new MothFlyPiece(host, r) : new MothPiece(host, [r], i === rows.length - 1 ? great : undefined)));
    // (as he first meets her, and where she is quiet, her face is that part's own)
    { const q = this.legs[0]; if (q instanceof MothFlyPiece) q.comes(rows[0].x, rows[0].y); } // (a trial that begins there)
    let k = 0; this.legs.forEach((q, i) => { q.quiet = i !== 0; if (q instanceof MothMeetPiece || q instanceof MothQuietPiece || q instanceof MothFlyPiece) return; const mood = MOOD[Math.min(k++, MOOD.length - 1)]; if (q instanceof MothLightPiece) q.mood = mood; this.her(i).mood = mood; });
  }
  get leg(): Leg { return this.legs[this.at]; }
  her(i = this.at): Moth { const q = this.legs[i]; return q instanceof MothPiece ? q.moths[0] : q.m; }
  // (what the hands read)
  get along(): AlongPiece | null { return this.leg instanceof AlongPiece ? this.leg : null; }
  get light(): MothLightPiece | null { return this.leg instanceof MothLightPiece ? this.leg : null; }
  get flight(): MothFlyPiece | null { return this.leg instanceof MothFlyPiece ? this.leg : null; }
  get moths(): Moth[] { return this.legs.map((_, i) => this.her(i)); }
  get on(): Moth | null { return this.leg instanceof MothPiece ? this.leg.on : null; }
  get stand() { return this.leg instanceof MothPiece ? this.leg.stand : null; }
  get moon() { const q = this.legs[this.legs.length - 1]; return q instanceof MothPiece ? q.moon : null; }
  get got(): readonly number[][] { return this.legs.map((q) => (q instanceof MothPiece ? q.got[0] : q.got)); }
  get log() { return this.legs.flatMap((q) => q.log as ReadonlyArray<{ t: number; what: string; x: number; y: number }>).sort((a, b) => a.t - b.t); }

  hasTheWord(x?: number): boolean { return !!this.leg.hasTheWord() || (x !== undefined && Math.abs(this.her().x - x) < 190); }
  carries(): boolean { return this.leg.carries(); }
  holdsHim(): boolean { return this.leg.holdsHim(); }
  stops(): boolean { return this.leg instanceof MothPiece && this.leg.stops(); }
  ends(): boolean { return this.leg instanceof MothPiece && this.leg.ends(); }
  ending(): boolean { return this.leg instanceof MothPiece && this.leg.ending(); }
  /** he has every petal there is: at the end she is not cross (mothPiece.ts FRIEND) */
  get star(): boolean { return this.all; }
  /** (all of them: how many hang there, the level says) */
  get all(): boolean { const g = this.got.flat(); return g.length > 0 && g.every((z) => z > 0); }
  step(dt: number, host: PieceHost) {
    { const q = this.legs[this.legs.length - 1]; if (q instanceof MothPiece) { q.friend = this.all; const g = this.got.flat(); q.petals = g.filter((z) => z > 0).length; q.petalsInAll = g.length; } }
    this.leg.step(dt, host);
    this.legs.forEach((q, i) => { if (i !== this.at && !(q instanceof AlongPiece)) q.idle(dt); });
    const p = host.player, m = this.her();
    if (!p.grounded || this.leg.busy()) return;
    let to = this.rows.findIndex((r) => p.x <= r.x1 + 60);
    if (to < 0) to = this.rows.length - 1;
    if (to === this.at || (this.leg instanceof MothPiece && m.mode === 'away' && m.t < AWAY)) return;
    // (she flies there from where she is)
    const from = { x: m.x, y: m.y };
    const before = this.leg; before.quiet = true; before.leaves(); this.at = to; this.leg.quiet = false;
    { const r = this.rows[to], q = near(from.x, from.y, r.x, r.y); this.leg.comes(q.x, q.y); }
    // (from flight to flight it is the same firefly)
    if (before instanceof MothFlyPiece) { before.passed = this.leg instanceof MothFlyPiece && to > this.legs.indexOf(before); if (before.passed) (this.leg as MothFlyPiece).takesUp(before.fly); } if (this.leg instanceof MothFlyPiece) this.leg.passed = false;
    this.went.push({ t: host.t, to });
  }
  places(host: PieceHost): boolean { return this.leg.places(host); }
  respawn() { this.leg.respawn(); }
  /** a card never lies on her, nor on the light he is to push her on to: the flowers near her, the lamp she makes for (the game itself, 12-26: "Push her onto the light" lay on the light) */
  guideWants(out: Array<{ x0: number; y0: number; x1: number; y1: number }>) {
    const m = this.her(), r = this.rows[this.at], box = (x: number, y: number, w: number, up: number, down: number) => out.push({ x0: x - w, x1: x + w, y0: y - up, y1: y + down });
    if (m.mode === 'gone') return;
    box(m.x, m.y, 84, 62, 56);
    r.buds.forEach((b, i) => { if (!m.spent[i] && b.x > m.x - 60 && b.x < m.x + 330) box(b.x, b.y, 48, 44, 40); });
    for (const L of r.lamps ?? []) if (Math.abs(L.x - m.x) < 330) { box(L.x, L.y, 26, 34, 34); if (L.flower) box(L.flower.x, L.flower.y, 48, 44, 40); }
  }
  drawHero(ctx: CanvasRenderingContext2D, host: PieceHost): boolean { return this.leg.drawHero(ctx, host); }
  draw(ctx: CanvasRenderingContext2D, layer: PieceLayer, host: PieceHost) {
    // (the part he is in last: she flies in front of the others' buds)
    this.legs.forEach((q, i) => { if (i !== this.at && q.layers.includes(layer)) q.draw(ctx, layer, host); });
    if (this.leg.layers.includes(layer)) this.leg.draw(ctx, layer, host);
  }
}

export const ONE_MOTH_PIECE: PieceKind = { id: 'moth', start: (stage, host) => ((mothPaint.on = !stage.gray), stage.moths && stage.moths.length > 1 && stage.moths.some((r) => r.along || r.fly) ? (mothPaint.on && warmWood(), new OneMothPiece(host, stage.moths, stage.greatMoth)) : null) };
