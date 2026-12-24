/** pieces/greatDoorPiece — THE FIRST DOOR on the piece hook (greatDoor.ts has the rule; direct/lay.ts Beat.greatDoor lays it). It names no stage and never hurts him. */
import type { PieceHost, PieceKind, PieceLayer, StagePiece } from '../stagePiece.types.ts';
import type { Platform } from '../types.ts';
import { sound } from '../audio.ts';
import { breathNow } from '../faceStone.ts';
import { DOOR, greatDoorLook, newGreatDoorRun, stepGreatDoor, type GreatDoorEvent, type GreatDoorLaid, type GreatDoorRun } from '../greatDoor.ts';
import { loadAsks } from '../askStone.ts';
import { drawGreatDoor } from '../greatDoorArt.ts';

export class GreatDoorPiece implements StagePiece {
  readonly kind = 'greatDoor';
  readonly layers: readonly PieceLayer[] = ['world'];
  readonly runs: GreatDoorRun[];
  readonly log: Array<{ t: number; row: number; what: Exclude<GreatDoorEvent, null> }> = [];
  constructor(readonly rows: readonly GreatDoorLaid[]) { loadAsks(); this.runs = rows.map(newGreatDoorRun); }
  private jaw(host: PieceHost, l: GreatDoorLaid): Platform | undefined { return host.platforms.find((q) => q.id === l.jaw); }
  step(dt: number, host: PieceHost) {
    const p = host.player;
    this.rows.forEach((l, i) => {
      const r = this.runs[i], by = Math.abs(p.x - l.x) < DOOR.by, ev = stepGreatDoor(r, dt, p.grounded && Math.abs(p.x - l.toe) <= l.toeW / 2 && Math.abs(p.y - l.floor) < 6, breathNow(host.easy), by);
      if (r.phase === 'yawn' || ev === 'open') {
        // (its jaw goes down into the floor, to a lip he steps over)
        const j = this.jaw(host, l);
        if (j) { j.y = l.floor - DOOR.mouth + (DOOR.mouth - DOOR.lip) * greatDoorLook(r).mouth; j.height = DOOR.mouth; }
      }
      // (the view holds him and its whole face, though he looks the other way: from the first, so that treading on the toe moves nothing at all, and until he is through)
      if (p.x > l.x + DOOR.w / 2) r.through = true;
      if (by && !r.through) host.frame({ x0: Math.min(p.x - 50, l.x - DOOR.w / 2, l.back && r.phase !== 'awake' ? l.toe - l.back : Infinity), x1: Math.max(p.x + 50, l.x + DOOR.w / 2 + 10), y0: l.floor - DOOR.h - 10, y1: Math.max(p.y, l.floor) + 20 });
      if (!ev) return;
      this.log.push({ t: host.t, row: i, what: ev });
      if (ev === 'trod') sound.playPuzzle('press');
      else if (ev === 'eye') sound.playStoneHears();
      else if (ev === 'yawn') sound.playCrumble();
      else if (ev === 'open') { sound.playKnock(); host.shake(0.2); }
    });
  }
  /** it has heard him once: it stays awake */
  respawn() {}
  draw(ctx: CanvasRenderingContext2D, _layer: PieceLayer, host: PieceHost) {
    const v = host.view;
    this.rows.forEach((l, i) => {
      if (l.x + DOOR.w > v.x && l.toe - l.toeW < v.x + v.w) drawGreatDoor(ctx, l, greatDoorLook(this.runs[i]), { x: host.player.x, y: host.player.y - 50 }, host.t, this.runs[i].phase === 'asleep' || this.runs[i].phase === 'breath');
    });
  }
}
export const GREAT_DOOR_PIECE: PieceKind = { id: 'greatDoor', start: (stage) => (stage.greatDoors?.length ? new GreatDoorPiece(stage.greatDoors) : null) };
