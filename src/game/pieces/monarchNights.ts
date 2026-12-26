/**
 * pieces/monarchNights — FROM ROUND TO ROUND (8-10; direct/level810.ts; DIRECT-62): three woods side by side, and in each the one round that is played there (monarchPiece.ts). A round won is not the level won: she has
 * carried him off, or gone off without him, and he is in the next wood, where his last flag is now. His hearts go with him. The last one won is the level. Everything else asked of it is asked of the round he is in.
 */
import { introCardUp } from '../introCard.ts';
import { roomOf, type MonarchRow } from '../monarch.ts';
import type { GeneratedStage } from '../stageGenerator.ts';
import type { PageCount, PieceHost, PieceHurt, PieceKind, PieceLayer, StagePiece } from '../stagePiece.types.ts';
import { MonarchPiece } from './monarchPiece.ts';

export class MonarchNights implements StagePiece {
  readonly kind = 'monarch';
  readonly layers: readonly PieceLayer[] = ['world', 'front', 'glow'];
  readonly ownDark = true as const;
  readonly neverOnEasy = true as const;
  /** which round, and the round itself */
  round = 0; now: MonarchPiece;
  /** at most so long (s): the card is up 6 s at the longest */
  private waits = 9;
  private won = false; private glowing = 0; private opens = 0;
  /** the host as it is, but that a round won is told here first */
  private told!: PieceHost;
  constructor(private readonly rows: readonly MonarchRow[], host: PieceHost, private readonly room: (r: NonNullable<GeneratedStage['room']>) => void) { this.now = this.begins(0, host); }
  private begins(i: number, host: PieceHost): MonarchPiece {
    this.round = i; this.won = false; this.room(roomOf(this.rows[i]));
    this.told = Object.create(host, { wins: { value: (n?: number) => { if (i < this.rows.length - 1) this.won = true; else host.wins?.(n); } } }) as PieceHost;
    return (this.now = new MonarchPiece(this.rows[i], this.told));
  }
  private goes(i: number, host: PieceHost) {
    const R = this.rows[i], p = host.player;
    host.dreamer?.()?.respawn(host); p.noShadow = undefined;
    if (this.now.dims > 0) this.opens = 1; this.begins(i, host); host.setDown?.(R.start, R.floor, 1); host.keep?.(R.start, R.floor, [i]);
  }
  get m() { return this.now.m; }
  get log() { return this.now.log; }
  get lids() { return this.now.lids; }
  step(dt: number, host: PieceHost) { host.clear?.(); this.opens = Math.max(0, this.opens - dt / 0.45); 
    // (nothing begins while the level's own card is up: Dot's first words stood behind it. A touch sends it away, as everywhere. 12-26)
    if (this.waits > 0 && this.round === 0 && introCardUp()) { this.waits -= dt; dt = 0; } else if (!introCardUp()) this.waits = 0;
    this.now.step(dt, this.told); this.glowing = this.now.glows(host); if (this.won) this.goes(this.round + 1, host); }
  respawn(_host: PieceHost) { this.now.respawn(); }
  resume(host: PieceHost, held: readonly number[]): boolean { const i = held[0]; if (!(i > 0 && i < this.rows.length)) return false; this.goes(i, host); return true; }
  hurts(): PieceHurt | null { return this.now.hurts(); }
  places(host: PieceHost) { return this.now.places(host); }
  holdsHim() { return this.now.holdsHim(); }
  takesTap() { this.now.takesTap(); }
  drawHero(c: CanvasRenderingContext2D, host: PieceHost) { return this.now.drawHero(c, host); }
  draw(c: CanvasRenderingContext2D, layer: PieceLayer, host: PieceHost) {
    this.now.draw(c, layer, host);
    // (from the second wood to the third she carries nobody: the picture goes dark a moment, lights and all, and it is another place)
    const a = layer === 'glow' ? Math.max(this.now.dims, this.opens) : 0; if (a > 0) { c.fillStyle = `rgba(20, 20, 36, ${a.toFixed(3)})`; c.fillRect(-40, -40, host.view.w + 80, host.view.h + 80); }
  }
  /** her nine pages, at the top of the picture: read, and those he would have for letting go this moment */
  private readonly count: PageCount = { rounds: 0, round: 0, need: 0, read: 0, glows: 0 };
  windows() { const m = this.now.m; return Object.assign(this.count, { rounds: this.rows.length, round: this.round, need: m.need, read: m.pages, glows: this.glowing }); }
  /** nine pages, three a round (Easy: two) */
  far() { return (this.round + this.now.far()) / this.rows.length; }
  /** Dot sits on his head, facing backward, and says her own few words there: no second one by him, and nobody else's card over the wood */
  dotOut() { return true; }
  hushes() { return true; }
}
export const MONARCH_PIECE: PieceKind = {
  id: 'monarch',
  start(stage, host) {
    const R = stage.monarch; if (!R?.length) return null;
    return R.length === 1 ? new MonarchPiece(R[0], host) : new MonarchNights(R, host, (r) => { stage.room = r; });
  },
};
