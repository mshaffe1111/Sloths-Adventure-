/**
 * pieces/sneezePiece — THE NOSE THAT SNEEZES on the piece hook (ENG-W6LEAF; sneeze.ts has the rule; direct/lay.ts Beat.noses lays it): hears his foot, and
 * throws him up as it sneezes (PieceHost.toss: a launch, never cut short as a tapped jump is), with no second jump on the way. `log`: what each did and when,
 * for the tests. It never hurts him, and names no stage.
 */
import { drawCollectible } from '../vectorArt.ts';
import type { Collectible } from '../types.ts';
import type { PieceHost, PieceKind, PieceLayer, StagePiece } from '../stagePiece.types.ts';
import { sound } from '../audio.ts';
import { breathNow } from '../faceStone.ts';
import { PHYS } from '../physics.ts';
import { NOSE, newNoseRun, speedFor, stepNose, type NoseEvent, type NoseLaid, type NoseRun } from '../sneeze.ts';
import { askNose, drawNose, drawSneeze, warmNose } from '../sneezeArt.ts';

const BOX = { x0: 0, x1: 0, y0: 0, y1: 0 };
export class SneezePiece implements StagePiece {
  readonly kind = 'sneeze';
  readonly layers: readonly PieceLayer[] = ['world'];
  runs: NoseRun[];
  readonly log: Array<{ t: number; row: number; what: Exclude<NoseEvent, null> }> = [];
  private readonly his = { x: 0, y: 0 };
  /** the petals that lie on each face: the engine paints them before it, and it hid every one, the one that says "this is ground" too (the lead, 12-23); so they are drawn again over it */
  readonly petals: ReadonlyArray<readonly Collectible[]>;
  constructor(readonly rows: readonly NoseLaid[], petals: readonly Collectible[] = [], private readonly at = { worldIndex: 7, miniIndex: 1 }) {
    this.runs = rows.map(newNoseRun); askNose();
    this.petals = rows.map((l) => petals.filter((q) => q.type === 'flower' && !q.arc && Math.abs(q.x - l.x) < (NOSE.face.w / 2) * (l.small ?? 1) && q.y > l.y - NOSE.face.top && q.y < l.y - NOSE.face.top + NOSE.face.h));
  }

  /** (under the title card, its picture in) */
  settle() { warmNose(); }

  /** he is on his way up or down from a sneeze */
  private flies = false;

  step(dt: number, host: PieceHost) {
    const p = host.player;
    // (the flight is long: let go of, his drift stops, or one short lean carried him all the way to the wall, past the ledge he meant. The game's own air keeps it)
    if (this.flies && (p.grounded || p.climbing || p.hanging)) this.flies = false;
    if (this.flies && !host.steer) p.vx = Math.sign(p.vx) * Math.max(0, Math.abs(p.vx) - PHYS.airStop * dt);
    this.rows.forEach((l, i) => {
      const r = this.runs[i], on = p.grounded && host.standingOnId === l.id, ev = stepNose(r, dt, on, breathNow(host.easy));
      // (while it breathes in the view holds the whole face, him, and where he is going)
      if (r.phase === 'breath' && on) { const half = (NOSE.face.w / 2) * (l.small ?? 1) - 34; BOX.x0 = l.x - half; BOX.x1 = l.x + half; BOX.y0 = l.y - Math.min(l.rise, 360) - 20; BOX.y1 = p.y + 50; host.frame(BOX); host.focus(BOX); }
      if (!ev) return;
      this.log.push({ t: host.t, row: i, what: ev });
      if (ev === 'heard') { sound.playStoneHears(); return; }
      sound.playWhoosh(); sound.playSplash(2); host.shake(ev === 'throws' ? 0.22 : 0.12);
      if (ev === 'throws') { host.toss?.(speedFor(l.rise, PHYS.gravUp, dt)); p.jumpsLeft = 0; this.flies = true; }
    });
  }
  respawn() { this.flies = false; this.runs = this.rows.map(newNoseRun); }
  guideWants(out: Array<{ x0: number; y0: number; x1: number; y1: number }>) { this.rows.forEach((l, i) => { if (this.runs[i].phase !== 'rest') out.push({ x0: l.x - 150, y0: l.y - 160, x1: l.x + 150, y1: l.y + 50 }); }); }
  draw(ctx: CanvasRenderingContext2D, _layer: PieceLayer, host: PieceHost) {
    // (asked on every frame, seen or not: a world entered lets every picture go, this one's too, and the title card waits only for what its first frame asks for)
    askNose();
    const v = host.view, his = this.his;
    his.x = host.player.x; his.y = host.player.y - 50;
    this.rows.forEach((l, i) => {
      if (l.x + 200 < v.x || l.x - 200 > v.x + v.w || l.y + 90 < v.y || l.y - Math.max(l.rise, NOSE.face.top) > v.y + v.h) return;
      drawNose(ctx, l, this.runs[i], his);
      for (const q of this.petals[i]) drawCollectible(ctx, q, host.t, this.at.worldIndex, this.at.miniIndex);
      drawSneeze(ctx, l, this.runs[i]);
    });
  }
}
export const SNEEZE_PIECE: PieceKind = { id: 'sneeze', start: (stage) => (stage.noses?.length ? new SneezePiece(stage.noses, stage.collectibles, stage.config) : null) };
