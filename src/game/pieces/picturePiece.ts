/**
 * pieces/picturePiece — A CARVED WALL HE CAN GO INTO (ENG-W7DIG; pictures/pictureRun.ts, direct/lay.ts Beat.pictures): it hangs in the
 * stage with its picture on it as he left it. He puts his paw on it (walks up and stands still a moment: no button) and is in it. When
 * the picture is done, the row's real stone does what his did: it wobbles for a breath, falls, and is a step from then on. It names no stage.
 */
import type { PieceHost, PieceKind, PieceLayer, StagePiece } from '../stagePiece.types.ts';
import type { Platform } from '../types.ts';
import { PICTURE_KINDS } from '../pictures/kinds.ts';
import { PictureRun, type Rect } from '../pictures/pictureRun.ts';
import type { PictureGame, PictureKind, Shape } from '../pictures/picture.ts';
import { sound } from '../audio.ts';

export const WALL = {
  /** standing within this far of its middle (px), this still (px/s), this long (s) puts his paw on it; he must have been this far off since */
  near: 90, still: 12, paw: 0.5, away: 150,
  /** the picture on the wall: its longer side (px), and its middle over the floor */
  long: 250, up: 165,
  /** the real stone: its size (px), its wobble (s) and its fall (px/s²) */
  stone: 120, wobble: 1.2, g: 1800,
} as const;
export interface PictureRow { x: number; floor: number; /** pictures/kinds.ts */ kind: string; seed?: number; /** the real stone: its middle, the floor it lands on, how high over it its foot hangs */ stone: { x: number; floor: number; up: number } }
export interface PictureLaid extends PictureRow { plat: number }

export function layPicture(r: PictureRow, put: (p: { x: number; y: number; width: number; height: number; type: 'solid'; art: 'kit' }) => { id: number }): PictureLaid {
  if (!PICTURE_KINDS[r.kind]) throw new Error(`no picture '${r.kind}' (${Object.keys(PICTURE_KINDS).join(', ')})`);
  const s = WALL.stone;
  return { ...r, plat: put({ x: r.stone.x - s / 2, y: r.stone.floor - r.stone.up - s, width: s, height: s, type: 'solid', art: 'kit' }).id };
}

interface Wall { row: PictureLaid; kind: PictureKind; game: PictureGame; kept: unknown; done: boolean; paw: number; armed: boolean; stone: 'up' | 'wobble' | 'fall' | 'down'; t: number; vy: number }

export class PicturePiece implements StagePiece {
  readonly kind = 'picture';
  readonly layers: readonly PieceLayer[] = ['world'];
  readonly walls: Wall[];
  /** the picture that is open, and every one there has been (the play log) */
  run: PictureRun | null = null;
  readonly runs: Array<{ wall: number; run: PictureRun }> = [];

  constructor(rows: readonly PictureLaid[]) {
    this.walls = rows.map((row) => { const kind = PICTURE_KINDS[row.kind]; return { row, kind, game: kind.make('tall', row.seed ?? 1), kept: undefined, done: false, paw: 0, armed: true, stone: 'up', t: 0, vy: 0 }; });
  }

  /** the picture's place on its wall (world px) */
  static rect(w: Pick<Wall, 'row' | 'game'>): Rect {
    const c = WALL.long / Math.max(w.game.cols, w.game.rows), ww = c * w.game.cols, h = c * w.game.rows;
    return { x: w.row.x - ww / 2, y: w.row.floor - WALL.up - h / 2, w: ww, h };
  }

  step(dt: number, host: PieceHost) {
    const p = host.player, shape: Shape = host.view.h > host.view.w ? 'tall' : 'wide';
    this.walls.forEach((w, i) => {
      if (!this.run && w.game.cols > w.game.rows !== (shape === 'wide')) w.game = w.kind.make(shape, w.row.seed ?? 1, w.game.keep());
      const off = Math.abs(p.x - w.row.x), at = !w.done && p.grounded && Math.abs(p.y - w.row.floor) < 4 && off < WALL.near && Math.abs(p.vx) < WALL.still;
      if (off > WALL.away) w.armed = true;
      w.paw = at && w.armed ? w.paw + dt : 0;
      if (w.paw >= WALL.paw && host.openPicture) {
        w.paw = 0;
        w.armed = false;
        const run = new PictureRun(w.kind, w.row.seed ?? 1, shape, w.kept, (done, kept) => {
          w.done = done; w.kept = kept; w.game = run.game;
          if (done) { w.stone = 'wobble'; w.t = 0; sound.playRockWarn(); }
          this.run = null;
        });
        this.run = run;
        this.runs.push({ wall: i, run });
        sound.playStoneHears();
        host.openPicture(run, () => PicturePiece.rect({ row: w.row, game: run.game }));
      }
      this.fall(w, dt, host);
    });
  }

  private fall(w: Wall, dt: number, host: PieceHost) {
    if (w.stone === 'up' || w.stone === 'down') return;
    const q = host.platforms.find((k) => k.id === w.row.plat), s = w.row.stone, p = host.player;
    if (!q) return;
    w.t += dt;
    if (w.stone === 'wobble') {
      // (never while he is under it)
      if (w.t >= WALL.wobble && Math.abs(p.x - s.x) > WALL.stone / 2 + 24) { w.stone = 'fall'; w.vy = 0; }
      return;
    }
    w.vy += WALL.g * dt;
    q.y = Math.min(s.floor - WALL.stone, q.y + w.vy * dt);
    if (p.x + 19 > q.x && p.x - 19 < q.x + q.width && p.y > q.y + 6) p.x = p.x < s.x ? q.x - 19 : q.x + q.width + 19;
    if (q.y >= s.floor - WALL.stone) { w.stone = 'down'; host.shake(0.4); sound.playRock(); }
  }

  draw(ctx: CanvasRenderingContext2D, _layer: PieceLayer, host: PieceHost) {
    for (const w of this.walls) {
      const r = PicturePiece.rect(w), m = 14;
      ctx.fillStyle = '#4c4c54';
      ctx.fillRect(r.x - m, r.y - m, r.w + 2 * m, r.h + 2 * m);
      ctx.fillStyle = w.done ? '#fffbe8' : '#9a9aa2';
      ctx.fillRect(r.x - m + 4, r.y - m + 4, r.w + 2 * m - 8, r.h + 2 * m - 8);
      // (his paw on it: light runs up its frame)
      if (w.paw > 0) { const u = w.paw / WALL.paw; ctx.fillStyle = '#fffbe8'; ctx.fillRect(r.x - m + 4, r.y + r.h + m - 4 - (r.h + 2 * m - 8) * u, r.w + 2 * m - 8, (r.h + 2 * m - 8) * u); }
      ctx.save();
      ctx.translate(r.x, r.y);
      w.game.draw(ctx, r.w / w.game.cols);
      ctx.restore();
      const q = host.platforms.find((k) => k.id === w.row.plat);
      if (!q) continue;
      const R = WALL.stone / 2, shake = w.stone === 'wobble' ? Math.sin(w.t * 34) : 0;
      if (w.stone === 'up' || w.stone === 'wobble') { ctx.fillStyle = '#55555c'; ctx.fillRect(q.x - 12, w.row.stone.floor - w.row.stone.up, 26, 14); ctx.fillRect(q.x + q.width - 14, w.row.stone.floor - w.row.stone.up, 26, 14); }
      ctx.save();
      ctx.translate(q.x + R + shake * 4, q.y + R);
      ctx.rotate(shake * 0.05);
      ctx.fillStyle = '#3a3a41'; ctx.beginPath(); ctx.arc(0, 0, R, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#b9b9c1'; ctx.beginPath(); ctx.arc(0, 0, R - 5, 0, Math.PI * 2); ctx.fill();
      ctx.strokeStyle = '#5f5f68'; ctx.lineWidth = 9; ctx.beginPath(); ctx.arc(0, 0, R * 0.52, 0.4, 5.2); ctx.stroke();
      ctx.restore();
    }
  }
}

export const PICTURE_PIECE: PieceKind = {
  id: 'picture',
  start(stage) { return stage.pictures?.length ? new PicturePiece(stage.pictures) : null; },
};
