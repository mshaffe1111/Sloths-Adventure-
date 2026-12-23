/**
 * pieces/crackPiece — CRACKED TILES on the piece hook (crackTile.ts has the rule; direct/lay.ts Beat.cracks lays them). The engine's own crumbling floor holds him
 * and lets go; from there on the tile is this piece's: it falls whole, lies where it lands, and goes home. `log`: what each did and when. It never hurts him.
 */
import type { PieceHost, PieceKind, PieceLayer, StagePiece } from '../stagePiece.types.ts';
import type { Platform } from '../types.ts';
import { sound } from '../audio.ts';
import { CRACK, newCrackRun, stepCrack, type CrackEvent, type CrackLaid, type CrackRun } from '../crackTile.ts';
import { drawCrack, drawCrackDust } from '../crackArt.ts';

const HALF = 19;

export class CrackPiece implements StagePiece {
  readonly kind = 'crack';
  readonly layers: readonly PieceLayer[] = ['world'];
  readonly runs: CrackRun[];
  readonly log: Array<{ t: number; row: number; what: Exclude<CrackEvent, null> | 'trod' }> = [];
  private readonly trod: boolean[];
  private tiles: Array<Platform | undefined> = [];
  private slabs: Array<Platform | undefined> = [];

  constructor(readonly rows: readonly CrackLaid[]) {
    this.runs = rows.map(newCrackRun);
    this.trod = rows.map(() => false);
  }
  private find(host: PieceHost) {
    if (this.tiles.length && this.tiles.every((q) => q && host.platforms.includes(q))) return;
    const by = (id: number) => host.platforms.find((q) => q.id === id);
    this.tiles = this.rows.map((l) => by(l.tile));
    this.slabs = this.rows.map((l) => by(l.slab));
  }

  step(dt: number, host: PieceHost) {
    this.find(host);
    const p = host.player;
    this.rows.forEach((l, i) => {
      const r = this.runs[i], tile = this.tiles[i], slab = this.slabs[i];
      if (!tile || !slab) return;
      // (it never grows back by itself: what lies on a face holds it down till he goes back)
      if (tile.broken) tile.regrowAt = undefined;
      const on = tile.fragileTimer !== undefined && !tile.broken;
      if (on && !this.trod[i]) { this.log.push({ t: host.t, row: i, what: 'trod' }); sound.playPuzzle('click'); }
      this.trod[i] = on;
      const home = !!l.home && p.grounded && Math.abs(p.x - l.home.x) <= CRACK.near && Math.abs(p.y - l.home.y) < 6;
      const ev = stepCrack(l, r, dt, !!tile.broken, home);
      if (!ev) return;
      this.log.push({ t: host.t, row: i, what: ev });
      if (ev === 'home') { tile.broken = false; tile.fragileTimer = undefined; slab.broken = true; }
      else if (ev === 'lands') {
        slab.broken = false;
        // (under it, he comes up on to it: it is no higher than a step)
        if (p.x + HALF > slab.x && p.x - HALF < slab.x + slab.width && p.y > slab.y && p.y <= slab.y + CRACK.h + 2 && !p.climbing) { p.y = slab.y; p.vy = 0; }
        host.shake(0.3);
        sound.playRock();
      }
    });
  }

  respawn(host: PieceHost) {
    this.find(host);
    this.rows.forEach((l, i) => {
      this.runs[i] = newCrackRun(l);
      const tile = this.tiles[i], slab = this.slabs[i];
      if (tile) { tile.broken = false; tile.fragileTimer = undefined; tile.regrowAt = undefined; }
      if (slab) slab.broken = true;
    });
  }

  draw(ctx: CanvasRenderingContext2D, _layer: PieceLayer, host: PieceHost) {
    this.find(host);
    const v = host.view, x0 = v.x - 60, x1 = v.x + v.w / v.zoom + 60;
    this.rows.forEach((l, i) => {
      const r = this.runs[i], q = this.tiles[i];
      if (!q || q.x > x1 || q.x + q.width < x0) return;
      const left = q.fragileTimer, going = r.phase === 'whole' && left !== undefined ? 1 - Math.max(0, left) / l.hold : 0;
      // (home: up again from where it lay, quick at first)
      const u = Math.min(1, r.t / CRACK.back), y = r.phase === 'back' ? l.y + (r.y - l.y) * (1 - u) ** 3 : r.phase === 'whole' ? l.y : r.y;
      drawCrack(ctx, q.x, y, q.width, { going, t: host.t, seed: l.tile, ledge: r.phase === 'whole' || r.phase === 'back' ? l.ledge : undefined, loose: r.phase === 'fall' || r.phase === 'down' });
      if (r.phase === 'down' && r.t < 0.6) drawCrackDust(ctx, q.x, l.rest + CRACK.h, q.width, r.t / 0.6);
    });
  }
}

export const CRACK_PIECE: PieceKind = { id: 'crack', start: (stage) => (stage.cracks?.length ? new CrackPiece(stage.cracks) : null) };
