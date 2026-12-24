/**
 * pieces/picturePiece — A CARVED WALL HE CAN GO INTO (ENG-W7DIG; pictures/pictureRun.ts, direct/lay.ts Beat.pictures): it hangs in the
 * stage with its picture on it as he left it. He puts his paw on it (walks up and stands still a moment: no button) and is in it. When
 * the picture is done, the row's real stone does what his did: it wobbles for a breath, falls, and is a step from then on. It names no stage.
 */
import { drawCarvedFrame, drawOnWall, loadCross, type OnWall } from '../pictures/crossPaint.ts'; // [ENG-W6MUD]
import { DIG_SHEET } from '../pictures/digPaint.ts'; // [ENG-W6MUD]
import { breathNow } from '../faceStone.ts';
import type { PieceHost, PieceKind, PieceLayer, StagePiece } from '../stagePiece.types.ts';
import type { Platform } from '../types.ts';
import { MATERIALS, type MaterialId } from '../pictures/materials.ts';
import { PICTURE_KINDS } from '../pictures/kinds.ts';
import { PictureRun, type Rect } from '../pictures/pictureRun.ts';
import type { PictureGame, Stand } from '../pictures/picture.ts';
import { sound } from '../audio.ts';

export const WALL = {
  /** standing within this far of its middle (px), this still (px/s), this long (s) puts his paw on it; come out, he must have gone this far from where he stood first */
  near: 134, still: 12, paw: 0.5, away: 40,
  /** the picture on the wall: its longer side (px), and its middle over the floor */
  long: 216, up: 128,
  /** the real stone: its size (px), its wobble (s) and its fall (px/s²) */
  stone: 120, wobble: 1.2, g: 1800,
  /** the line he hears before it (PictureRow.hears) has been up this long before it opens (s, and s a word): nothing lies over an open picture, and a rule cut off in the middle is no rule */
  hears: 0.9, word: 0.24,
} as const;
/** so long a line has to stand before a carving that waits for it opens (s) */
export const heardAfter = (text: string): number => WALL.hears + WALL.word * text.split(/\s+/).length;
/** he is in the i-th carving of the level: the moment a line may go by */
export const pictureOpens = (i: number): string => `picture:open:${i + 1}`;
export interface PictureRow { /** a line of the level's own (Say.text) that has to be read first (WALL.hears) */ hears?: string; /** [ENG-W6LIGHTS] its name: a wall of chairs asks for his order by it (chairWall.ts) */ id?: string; /** done, it goes back into its wall, and he sees it there */ keeps?: true; x: number; floor: number; /** its rule and layout (pictures/kinds.ts) */ kind: string; /** what it is made of (pictures/materials.ts); stone when unset */ material?: MaterialId; seed?: number; /** what stands on each bay of the hall it is a picture of (the same list as the hall's own): it is on the picture's top line */ stands?: readonly Stand[]; /** what answers him outside. The real stone: its middle, the floor it lands on, how high over it its foot hangs; unset, whatever takes his squares does (PieceHost.handOut) */ stone?: { x: number; floor: number; up: number } }
export interface PictureLaid extends PictureRow { /** the stone's block, -1: none */ plat: number }

export function layPicture(r: PictureRow, put: (p: { x: number; y: number; width: number; height: number; type: 'solid'; art: 'kit' }) => { id: number }): PictureLaid {
  if (!PICTURE_KINDS[r.kind]) throw new Error(`no picture '${r.kind}' (${Object.keys(PICTURE_KINDS).join(', ')})`);
  if (!r.stone) return { ...r, plat: -1 };
  const s = WALL.stone;
  return { ...r, plat: put({ x: r.stone.x - s / 2, y: r.stone.floor - r.stone.up - s, width: s, height: s, type: 'solid', art: 'kit' }).id };
}

interface Wall { row: PictureLaid; game: PictureGame; done: boolean; paw: number; /** where he stood as he went in, until he has moved from there */ stood: number | null; stone: 'up' | 'wobble' | 'fall' | 'down'; t: number; vy: number; /** [ENG-W6MUD] its picture as it hangs there */ hung?: OnWall }

export class PicturePiece implements StagePiece {
  readonly kind = 'picture';
  readonly layers: readonly PieceLayer[] = ['world'];
  readonly walls: Wall[];
  /** the picture that is open, and every one there has been (the play log) */
  run: PictureRun | null = null;
  readonly runs: Array<{ wall: number; run: PictureRun }> = [];

  constructor(rows: readonly PictureLaid[]) {
    if (rows.some((r) => /^(cross|dig)/.test(r.kind))) { loadCross(); if (rows.some((r) => r.kind.startsWith('dig'))) DIG_SHEET.load(); } // [ENG-W6MUD]
    this.walls = rows.map((row) => ({ row, game: PICTURE_KINDS[row.kind].make(row.seed ?? 1, row.stands), done: false, paw: 0, stood: null, stone: 'up', t: 0, vy: 0 }));
  }

  /** the picture's place on its wall (world px) */
  static rect(w: Pick<Wall, 'row' | 'game'>): Rect {
    const c = WALL.long / Math.max(w.game.cols, w.game.rows), ww = c * w.game.cols, h = c * w.game.rows;
    // (its foot where a whole one's is, on the ground: a lower one hung by its middle, 56 px up in the air. SCOUT-W6's eye, 12-24)
    return { x: w.row.x - ww / 2, y: w.row.floor - WALL.up + WALL.long / 2 - h, w: ww, h };
  }

  step(dt: number, host: PieceHost) {
    const p = host.player;
    this.walls.forEach((w, i) => {
      const off = Math.abs(p.x - w.row.x), at = !w.done && p.grounded && Math.abs(p.y - w.row.floor) < 4 && off < WALL.near && Math.abs(p.vx) < WALL.still;
      if (w.stood !== null && Math.abs(p.x - w.stood) > WALL.away) w.stood = null;
      w.paw = at && w.stood === null ? w.paw + dt : 0;
      if (w.paw >= WALL.paw && host.openPicture && !(w.row.hears !== undefined && (host.sinceSaid?.(w.row.hears) ?? Infinity) < heardAfter(w.row.hears))) {
        w.paw = 0;
        host.moment?.(pictureOpens(i));
        w.stood = p.x;
        const calm = breathNow(host.easy);
        const run = new PictureRun(w.game, MATERIALS[w.row.material ?? 'stone'], () => {
          this.run = null;
          // (put out of it, he need not step away: one breath of standing still and it opens again. READ-1 stood 7 s before a shut picture; the lead, 12-23. Whoever went out himself has to come back to it)
          if (!w.game.done && run.log.slice(-6).some((q) => q.what === 'put-out')) { w.stood = null; w.paw = WALL.paw - calm; }
          for (const m of w.game.moments ?? []) host.moment?.(m);
          // (put out of it, he need not step away: one breath of standing still and it opens again. READ-1 stood 7 s before a shut picture; the lead, 12-23. Whoever went out himself has to come back to it)
          if (!w.game.done && run.log.slice(-6).some((q) => q.what === 'put-out')) { w.stood = null; w.paw = WALL.paw - calm; }
          if (!(w.done = w.game.done)) return;
          host.handOut?.(w.game.squares, run.look(), i);
          if (w.row.stone) { w.stone = 'wobble'; w.t = 0; sound.playRockWarn(); }
        }, !w.row.stone && !w.row.keeps);
        this.run = run;
        this.runs.push({ wall: i, run });
        sound.playStoneHears();
        host.openPicture(run, () => PicturePiece.rect(w));
      }
      this.fall(w, dt, host);
    });
  }

  private fall(w: Wall, dt: number, host: PieceHost) {
    if (w.stone === 'up' || w.stone === 'down') return;
    const q = host.platforms.find((k) => k.id === w.row.plat), s = w.row.stone, p = host.player;
    if (!q || !s) return;
    w.t += dt;
    if (w.stone === 'wobble') {
      // (never while he is under it)
      if (w.t >= WALL.wobble && Math.abs(p.x - s.x) > WALL.stone / 2 + 24) { w.stone = 'fall'; w.vy = 0; }
      return;
    }
    w.vy += WALL.g * dt;
    q.y = Math.min(s.floor - WALL.stone, q.y + w.vy * dt);
    if (p.x + 19 > q.x && p.x - 19 < q.x + q.width && p.y > q.y + 6) p.x = p.x < s.x ? q.x - 19 : q.x + q.width + 19;
    if (q.y >= s.floor - WALL.stone) { w.stone = 'down'; host.shake(0.4); sound.playRockFalls(); }
  }

  draw(ctx: CanvasRenderingContext2D, _layer: PieceLayer, host: PieceHost) {
    for (const w of this.walls) {
      const r = PicturePiece.rect(w), m = 14;
      if (drawCarvedFrame(ctx, w.row.kind, r, w.done ? 1 : w.paw / WALL.paw)) { // [ENG-W6MUD]
        w.hung = drawOnWall(ctx, w.hung, r, !!this.run && this.run.game === w.game, (g, wide) => w.game.draw(g, wide / w.game.cols, MATERIALS[w.row.material ?? 'stone']));
        if (!w.row.stone) continue;
      } else {
      ctx.fillStyle = '#4c4c54';
      ctx.fillRect(r.x - m, r.y - m, r.w + 2 * m, r.h + 2 * m);
      ctx.fillStyle = w.done ? '#fffbe8' : '#9a9aa2';
      ctx.fillRect(r.x - m + 4, r.y - m + 4, r.w + 2 * m - 8, r.h + 2 * m - 8);
      // (his paw on it: light runs up its frame)
      if (w.paw > 0) { const u = w.paw / WALL.paw; ctx.fillStyle = '#fffbe8'; ctx.fillRect(r.x - m + 4, r.y + r.h + m - 4 - (r.h + 2 * m - 8) * u, r.w + 2 * m - 8, (r.h + 2 * m - 8) * u); }
      ctx.save();
      ctx.translate(r.x, r.y);
      w.game.draw(ctx, r.w / w.game.cols, MATERIALS[w.row.material ?? 'stone']);
      ctx.restore();
      }
      const q = host.platforms.find((k) => k.id === w.row.plat);
      if (!q || !w.row.stone) continue;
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
