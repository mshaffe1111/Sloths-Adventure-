/**
 * pieces/greatBirdPiece — THE GREAT STONE BIRD on the piece hook (ENG-W6LEAF; greatBird.ts has the ending, greatStoneBirdArt.ts draws her; direct/lay.ts Beat.greatBird lays it):
 * a played ending as 4-7's last lip is (edgeExitPiece.ts): from the exit's moment on it carries him, he hanging from its bar, holds the card, and ends at a tap. Names no stage.
 */
import type { PieceHost, PieceKind, PieceLayer, StagePiece } from '../stagePiece.types.ts';
import { sound } from '../audio.ts';
import { breathNow } from '../faceStone.ts';
import { loadStonePaint } from '../stonePaint.ts';
import { GREAT, asleepAt, birdUpAt, birdUpTime, birdWay, barY, type BirdUp, type GreatBirdRow, type Way } from '../greatBird.ts';
import { drawGreatGate, drawGreatStoneBird, warmGreatStoneBird } from '../greatStoneBirdArt.ts';

/** in the ending the picture holds her wings thrown out, and her beak in a dive (px to each side; the frame puts 44 px of air round it) */
const HALF = GREAT.span - 30;
/** and lies this much further to the side she looks to: her beak reaches out there, the tips of her tail do not reach so far (px) */
const AHEAD = 22;
const BOX = { x0: 0, x1: 0, y0: 0, y1: 0 };
export class GreatBirdPiece implements StagePiece {
  readonly kind = 'greatBird';
  readonly layers: readonly PieceLayer[] = ['world'];
  now: BirdUp;
  readonly way: Way;
  /** the ending began (game time; NaN before), and where he was; `ended`: it holds the card no more */
  private t0 = NaN;
  private x0 = 0;
  private y0 = 0;
  private ended = false;
  private skipped = 0;
  private breath = 2;
  constructor(readonly row: GreatBirdRow, /** the level's size */ private readonly world: { w: number; h: number }) { this.now = asleepAt(row); this.way = birdWay(row); loadStonePaint(); }
  /** (under the title card, her picture in) */
  settle() { warmGreatStoneBird(); }
  step(_dt: number, host: PieceHost) {
    const n = this.now, p = host.player, r = this.row, off = !Number.isNaN(this.t0);
    if (off) host.show();
    // (the view opens till it holds the whole bird: as he comes up to it asleep, and all the way. Where it then lies is `layView`'s, below)
    else if (!p.grounded || Math.abs(p.y - r.floor) > 60 || Math.abs(p.x - r.x) > 330) return;
    const half = off ? HALF : 150;
    BOX.x0 = Math.min(n.x - half, p.x - 40); BOX.x1 = Math.max(n.x + half, p.x + 40); BOX.y0 = n.y - (off ? GREAT.tips : GREAT.tall); BOX.y1 = Math.max(p.y, n.hy) + 24;
    host.frame(BOX);
  }
  /** where the picture lies in the ending: on the two of them, at any speed (a view that eases after him lost the bird's head on the way up) */
  /** how far the ending has taken the view (0..1) */
  private taken(host: PieceHost): number { const u = Math.min(1, Math.max(host.t - this.t0, this.skipped) / GREAT.view); return Number.isNaN(this.t0) ? 0 : u * u * (3 - 2 * u); }
  backdropLow(host: PieceHost): number { return this.taken(host); }
  layView(host: PieceHost, cam: { x: number; y: number }) {
    const n = this.now, v = host.view, k = this.taken(host);
    const tall = GREAT.tips + 110, band = (v.h > v.w ? 118 : 58) / v.zoom, x = n.x + AHEAD * n.dir * Math.max(0, n.side * 2 - 1) - v.w / 2, y = n.y - GREAT.tips - band - Math.max(0, v.h - band - tall) * 0.42;
    cam.x += (Math.max(0, Math.min(this.world.w - v.w, x)) - cam.x) * k;
    cam.y += (Math.min(this.world.h - v.h, y) - cam.y) * k;
  }
  exit(host: PieceHost) {
    this.t0 = host.t; this.x0 = host.player.x; this.y0 = host.player.y; this.ended = false; this.skipped = 0; this.breath = breathNow(host.easy);
  }
  exitHolds(): boolean { return !Number.isNaN(this.t0) && !this.ended; }
  /** a tap: at once at its end */
  skip() { if (!Number.isNaN(this.t0) && !this.ended) { this.ended = true; this.skipped = birdUpTime(this.way, this.breath) + 0.01; } }
  /** it places him from the first step to the last, and goes on holding him under the card: let go, he would fall behind it */
  carry(host: PieceHost): boolean {
    if (Number.isNaN(this.t0)) return false;
    const e = Math.max(host.t - this.t0, this.skipped), p = host.player, was = this.now.phase, n = (this.now = birdUpAt(this.row, this.way, this.x0, this.y0, e, this.breath));
    if (n.phase === 'breath' && was !== 'breath') sound.playStoneHears();
    if (n.phase === 'fly' && was !== 'fly') { sound.playWhoosh(); host.shake(0.18); }
    p.vx = 0; p.vy = 0; p.x = n.hx; p.y = n.hy; p.grounded = false; p.hanging = n.hangs;
    if (n.phase === 'top') this.ended = true;
    return true;
  }
  respawn() { this.t0 = NaN; this.now = asleepAt(this.row); }
  draw(ctx: CanvasRenderingContext2D, _layer: PieceLayer, host: PieceHost) {
    // (asked on every frame, seen or not: a world entered lets every picture go, this one's too, and the title card waits only for what its first frame asks for)
    loadStonePaint();
    const v = host.view, n = this.now, r = this.row, seen = (x: number, y0: number, y1: number, w: number) => x + w > v.x && x - w < v.x + v.w && y1 > v.y && y0 < v.y + v.h;
    if (seen(r.x, barY(r) - 20, r.floor + 10, 130)) drawGreatGate(ctx, r.x, r.floor);
    if (seen(n.x, n.y - GREAT.tips - 60, n.y + 90, GREAT.span + 90)) drawGreatStoneBird(ctx, n.x, n.y, n, host.t, n.dir, n.side);
  }
}
export const GREAT_BIRD_PIECE: PieceKind = { id: 'greatBird', start: (stage) => (stage.greatBird ? new GreatBirdPiece(stage.greatBird, { w: stage.config.levelWidth, h: stage.config.levelHeight }) : null) };
