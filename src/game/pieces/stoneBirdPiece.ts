/**
 * pieces/stoneBirdPiece — THE SMALL STONE BIRD on the piece hook (ENG-W6LEAF; stoneBird.ts has the rule, stoneBirdArt.ts is ART-W6's drawing; direct/lay.ts Beat.birds lays
 * it): wakes it, flies it, and moves its petal with it, which is a petal of the stage like any other: he takes it by touching it, in the air too. It never moves or hurts him, and
 * names no stage. `log`: what each did and when, for the tests.
 */
import type { Collectible, Platform } from '../types.ts';
import { drawPost, postsOf, type Post } from '../postStone.ts';
import type { PieceHost, PieceKind, PieceLayer, StagePiece } from '../stagePiece.types.ts';
import { sound } from '../audio.ts';
import { breathNow } from '../faceStone.ts';
import { drawPickup } from '../pickupSprites.ts';
import { drawAura } from '../readable.ts';
import { stageLooks } from '../stagePlan.ts';
import { drawStoneBird, STONE_BIRD, warmStoneBird } from '../stoneBirdArt.ts';
import { hasPetal, newBirdRun, petalAt, stepBird, type BirdEvent, type BirdLaid, type BirdRun } from '../stoneBird.ts';

export class StoneBirdPiece implements StagePiece {
  readonly kind = 'stoneBird';
  readonly layers: readonly PieceLayer[];
  /** the small sills in the open air that they sleep on stand on old posts (postStone.ts, ART-W6): a picture only, behind his way under them */
  private readonly posts: readonly Post[];
  runs: BirdRun[];
  readonly log: Array<{ t: number; bird: number; what: Exclude<BirdEvent, null> }> = [];
  private readonly petals: Array<Collectible | undefined>;
  private readonly petal: (ctx: CanvasRenderingContext2D) => void;
  constructor(readonly rows: readonly BirdLaid[], collectibles: readonly Collectible[], private readonly at: { worldIndex: number; miniIndex: number }, platforms: readonly Platform[] = []) {
    this.posts = postsOf(rows.map((b) => b.on), platforms); this.layers = this.posts.length ? ['back', 'world'] : ['world'];
    this.runs = rows.map(newBirdRun);
    this.petals = rows.map((b) => collectibles.find((c) => c.id === b.petal));
    const look = stageLooks(at.worldIndex, at.miniIndex).petal ?? 'petal';
    // (its long way down, as it hangs from the feet; the drawing lays it flat under a sleeper)
    this.petal = (ctx) => { drawPickup(ctx, look, 38, 0); };
    warmStoneBird();
  }
  step(dt: number, host: PieceHost) {
    const p = host.player, breath = breathNow(host.easy);
    this.rows.forEach((b, i) => {
      const r = this.runs[i], c = this.petals[i];
      if (r.phase === 'gone' || (r.phase === 'asleep' && Math.abs(p.y - b.on.y) > 900)) return;
      const ev = stepBird(b, r, dt, p, !!c?.collected, breath);
      if (ev) this.log.push({ t: host.t, bird: i, what: ev });
      if (ev === 'wakes') sound.playStoneHears(); else if (ev === 'flies') sound.playWhoosh();
      if (c && !c.collected) { const q = petalAt(r); c.x = q.x; c.y = q.y; if (hasPetal(r)) delete c.held; else c.held = true; }
    });
  }
  respawn() {
    this.rows.forEach((b, i) => {
      const c = this.petals[i], had = !!c?.collected, was = this.runs[i];
      // (it has nothing to sleep on once he has its petal: it stays as it was)
      if (had) { was.took = true; return; }
      const r = (this.runs[i] = newBirdRun(b));
      if (c) { const q = petalAt(r); c.x = q.x; c.y = q.y; delete c.held; }
    });
  }
  guideWants(out: Array<{ x0: number; y0: number; x1: number; y1: number }>) { for (const r of this.runs) if (r.phase === 'wakes') out.push({ x0: r.x - 50, y0: r.y - 70, x1: r.x + 50, y1: r.y + 10 }); }
  draw(ctx: CanvasRenderingContext2D, layer: PieceLayer, host: PieceHost) {
    const v = host.view;
    if (layer === 'back') { this.posts.forEach((q, i) => drawPost(ctx, q, i, v)); return; }
    for (const r of this.runs) {
      if (r.phase === 'gone' || r.x + 70 < v.x || r.x - 70 > v.x + v.w || r.y + 50 < v.y || r.y - 90 > v.y + v.h) continue;
      const has = hasPetal(r);
      // (the gold rim everything wears that he can take: readable.ts)
      if (has) { const q = petalAt(r); ctx.save(); ctx.translate(q.x, q.y); drawAura(ctx, 'take', this.at.worldIndex, 24, 20, host.t, r.x, 1, false); ctx.restore(); }
      drawStoneBird(ctx, r.x, r.y, r.phase === 'wakes' && r.t > STONE_BIRD.wake + 0.1 && r.took ? 'sits' : r.phase, r.t, r.dir, has ? this.petal : undefined);
    }
  }
}
export const STONE_BIRD_PIECE: PieceKind = { id: 'stoneBird', start: (stage) => (stage.birds?.length ? new StoneBirdPiece(stage.birds, stage.collectibles, stage.config, stage.platforms) : null) };
