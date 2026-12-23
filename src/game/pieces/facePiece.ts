/**
 * pieces/facePiece — STONES WITH A FACE on the piece hook (faceStone.ts has the rule; direct/lay.ts Beat.faces lays them): steps each
 * row, moves its answering stone and whoever stands on it, sounds it and draws it. `log` is what each stone did and when (game time),
 * for the tests and the toy's play log. It never hurts him, and names no stage.
 */
import type { PieceHost, PieceKind, PieceLayer, StagePiece } from '../stagePiece.types.ts';
import type { Platform } from '../types.ts';
import { sound } from '../audio.ts';
import { FACE, breathNow, faceLook, newFaceRun, stepFace, type FaceEvent, type FaceLaid, type FaceRun } from '../faceStone.ts';
import { drawDust, drawFaceStone, drawGroove, drawOwnGroove } from '../faceArt.ts';
import { liftOver } from '../puzzlePlay.ts';

/** half his body, as the walls hold him (engine.ts): a stone coming up beside him moves him aside, never through him */
const HALF = 19;

export class FacePiece implements StagePiece {
  readonly kind = 'face';
  readonly layers: readonly PieceLayer[] = ['world'];
  readonly runs: FaceRun[];
  readonly log: Array<{ t: number; row: number; what: Exclude<FaceEvent, null> }> = [];
  private ask: Array<Platform | undefined> = [];
  private stone: Array<Platform | undefined> = [];

  constructor(readonly rows: readonly FaceLaid[]) {
    this.runs = rows.map(newFaceRun);
  }

  private find(host: PieceHost) {
    if (this.stone.length && this.stone.every((q) => q && host.platforms.includes(q))) return;
    const by = (id: number) => host.platforms.find((q) => q.id === id);
    this.ask = this.rows.map((l) => by(l.ask));
    this.stone = this.rows.map((l) => by(l.stone));
  }

  step(dt: number, host: PieceHost) {
    this.find(host);
    const p = host.player;
    this.rows.forEach((l, i) => {
      const r = this.runs[i], s = this.stone[i];
      if (!s) return;
      const rides = p.grounded && host.standingOnId === l.stone;
      const held = !rides && r.phase === 'back' && liftOver(s, l.baseY, p.x, p.y) && p.x + HALF > s.x + 1 && p.x - HALF < s.x + s.width - 1;
      const ev = stepFace(l, r, dt, p.grounded && host.standingOnId === l.ask, held, breathNow(host.easy));
      const y = l.baseY - r.up, dy = y - s.y;
      if (dy) this.move(s, l, y, dy, rides, host);
      if (ev) {
        this.log.push({ t: host.t, row: i, what: ev });
        if (ev === 'heard') sound.playStoneHears();
        else if (ev === 'move' || ev === 'back') sound.playPuzzle('lift');
        else if (ev === 'top' || ev === 'shut') sound.playRock();
      }
    });
  }

  /** the stone's top to `y`, its body down to the ground it stands in, and him with it, or out of its way */
  private move(s: Platform, l: FaceLaid, y: number, dy: number, rides: boolean, host: PieceHost) {
    const p = host.player;
    s.y = y;
    s.height = FACE.h + (l.baseY - y);
    if (rides) p.y += dy;
    else if (dy < 0 && p.y > y + 2 && p.y <= l.baseY + 2 && p.x + HALF > s.x && p.x - HALF < s.x + s.width) {
      // (a foot over its edge as it comes up: eased off to the side his middle is on)
      const left = p.x < s.x + s.width / 2, to = left ? s.x - HALF : s.x + s.width + HALF;
      p.x += Math.sign(to - p.x) * Math.min(8, Math.abs(to - p.x));
    }
  }

  respawn(host: PieceHost) {
    this.find(host);
    this.rows.forEach((l, i) => {
      this.runs[i] = newFaceRun();
      const s = this.stone[i];
      if (s) { s.y = l.baseY; s.height = FACE.h; }
    });
  }

  draw(ctx: CanvasRenderingContext2D, _layer: PieceLayer, host: PieceHost) {
    this.find(host);
    const v = host.view, x0 = v.x - 200, x1 = v.x + v.w / v.zoom + 200;
    this.rows.forEach((l, i) => {
      const a = this.ask[i], s = this.stone[i], r = this.runs[i];
      if (!a || !s || Math.max(a.x + a.width, s.x + s.width) < x0 || Math.min(a.x, s.x) > x1) return;
      const look = faceLook(r);
      drawGroove(ctx, l.groove, look.light);
      if (r.phase === 'move' || (r.phase === 'back' && r.up < l.rise)) drawDust(ctx, s.x, s.width, l.baseY, r.t);
      if (a !== s) drawFaceStone(ctx, a.x, a.y, a.width, a.y + FACE.h, look);
      drawFaceStone(ctx, s.x, s.y, s.width, l.baseY + FACE.h, look);
      if (a === s) drawOwnGroove(ctx, s.x, s.y, s.width, look.light);
    });
  }
}

export const FACE_PIECE: PieceKind = {
  id: 'face',
  start(stage) {
    return stage.faces?.length ? new FacePiece(stage.faces) : null;
  },
};
