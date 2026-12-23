/**
 * pieces/backdropPiece — a direct level's painted BACKDROPS (direct/lay.ts `backdrops` rows; GeneratedStage.backdrops): a tall painted
 * scene stood in the world behind everything he touches: the GROTTO (humArtData.ts: grotto-shaft, drawn 1670 x 3000 world px), the fall
 * home's shaft, its walls at both sides, the open dark middle he falls down and a pool at its foot on the floor line; and 3-7's ROOT KNOT
 * (rootArt.ts), the hub's landmark, its foot on the floor line.
 *
 * In the WORLD, not the far layer: it stands where the level puts it and moves with the ground, so as he falls the walls pass him at his
 * own speed and the pool is under him when he lands (a far layer's parallax would slide the pool off his landing). Drawn on 'under':
 * behind the ground's earth and every platform, so every floor, thread and creature is in front of it. One picture a frame, drawn bigger
 * than painted (never shrunk), no shape, no tint. Nothing here names a stage.
 */
import type { GeneratedStage } from '../stageGenerator.ts';
import type { PieceHost, PieceKind, PieceLayer, StagePiece } from '../stagePiece.types.ts';
import { grottoPic, humArtReady } from '../humArt.ts';
import { backdropBox, type Backdrop } from '../backdrop.ts';
import { rootArt, warmRootArt } from '../rootArt.ts';
import { drawShaftArt, warmBeadRoomArt } from '../beadRoomArt.ts';
import { drawTreeArt, warmTreeArt } from '../greatTreeArt.ts'; // ENG-W5C
import { LimbSet, warmLimbArt } from '../limbArt.ts'; // DIRECT-57
import { lightByOf, moodAt, passOver, type LightRows } from '../w5LightRow.ts';
import type { WoodLight } from '../w5NightWood.ts';
import { StillTiles, type StillPaint, type TileBox } from '../stillTiles.ts';

/** (ENG-LIGHT) the light a tree stands in: its place's own; where the light goes by height, each stop's at its own height up the tree, passing
 *  as he sees it pass; null with no light row */
export function woodLight(w: LightRows | undefined, b: Backdrop): WoodLight | null {
  const row = w?.light;
  if (!row?.length) return null;
  if (w!.lightFoot === undefined) return [{ at: 0, mood: moodAt(row, b.x) }];
  const box = backdropBox(b), at = (climbed: number) => Math.min(1, Math.max(0, (w!.lightFoot! - climbed - box.y) / box.h)), out: Array<WoodLight[number]> = [];
  for (let i = row.length - 1; i >= 0; i--) {
    out.push({ at: at(row[i].x), mood: row[i].mood });
    if (i) out.push({ at: at(row[i].x - passOver(row, i, lightByOf(w!))), mood: row[i - 1].mood });
  }
  return out;
}

class BackdropPiece implements StagePiece {
  readonly kind = 'backdrop';
  readonly layers: readonly PieceLayer[] = ['under'];
  /** a great tree and its limbs, all of it still: kept in squares of the screen's own pixels (stillTiles.ts, REL-51) */
  private readonly tiles: StillTiles | null;
  constructor(private readonly rows: readonly Backdrop[], private readonly limbs: LimbSet | null) {
    const still: StillPaint = {
      has: (v) => rows.some((b) => { const q = backdropBox(b); return q.x < v.x1 && q.x + q.w > v.x0 && q.y < v.y1 && q.y + q.h > v.y0; }) || !!limbs?.has(v),
      paint: (c, v) => this.paint(c, v),
    };
    this.tiles = limbs || rows.some((b) => b.kind === 'greatTree' || b.kind === 'treeArch') ? new StillTiles(still) : null;
  }

  step() {}

  draw(ctx: CanvasRenderingContext2D, _layer: PieceLayer, host: PieceHost) {
    const v = host.view, at = { x0: v.x, x1: v.x + v.w / v.zoom, y0: v.y, y1: v.y + v.h / v.zoom };
    this.limbs?.tend(at);
    if (this.tiles) this.tiles.draw(ctx, at);
    else this.paint(ctx, at);
  }

  /** what stands in this box of the world; false: a picture of the great tree or its limbs is not in yet */
  private paint(ctx: CanvasRenderingContext2D, { x0, x1, y0, y1 }: TileBox): boolean {
    let all = true;
    for (const b of this.rows) {
      const box = backdropBox(b);
      if (box.x + box.w < x0 || box.x > x1 || box.y + box.h < y0 || box.y > y1) continue;
      // (3-8's shaft, ENG-38B: the lead's painted rock wall, baked once, beadRoomArt.ts)
      if (b.kind === 'shaft') { drawShaftArt(ctx, box.x, box.y, box.w, box.h); continue; }
      if (b.kind === 'greatTree' || b.kind === 'treeArch') { all = drawTreeArt(ctx, b.kind, box, { x0, x1, y0, y1 }) && all; continue; } // ENG-W5C
      const pic = b.kind === 'rootKnot' ? rootArt('knot') : grottoPic();
      if (!pic) continue;
      ctx.drawImage(pic, box.x, box.y, box.w, box.h);
    }
    // (over the trunk they grow from, under everything that stands on them)
    if (this.limbs) all = this.limbs.draw(ctx, { x0, x1, y0, y1 }) && all;
    return all;
  }
}

export const BACKDROP_PIECE: PieceKind = {
  id: 'backdrop',
  start(stage: GeneratedStage) {
    if (!stage.backdrops?.length) return null;
    if (stage.backdrops.some((b) => b.kind === 'grotto')) humArtReady(['grotto']);
    if (stage.backdrops.some((b) => b.kind === 'rootKnot')) warmRootArt();
    if (stage.backdrops.some((b) => b.kind === 'shaft')) warmBeadRoomArt();
    for (const b of stage.backdrops) if (b.kind === 'greatTree' || b.kind === 'treeArch') warmTreeArt(b.kind, woodLight((stage as { proto?: { w5?: LightRows } }).proto?.w5, b)); // ENG-W5C, in the level's light (ENG-LIGHT)
    const tree = stage.backdrops.find((b) => b.kind === 'greatTree');
    if (stage.limbs?.length) warmLimbArt();
    const box = tree && backdropBox(tree);
    return new BackdropPiece(stage.backdrops, stage.limbs?.length ? new LimbSet(stage.limbs, tree ? woodLight((stage as { proto?: { w5?: LightRows } }).proto?.w5, tree) : null, box ? { y: box.y, h: box.h } : { y: 0, h: 1 }) : null);
  },
};
