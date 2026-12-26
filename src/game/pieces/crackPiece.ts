/**
 * pieces/crackPiece — CRACKED TILES on the piece hook (crackTile.ts has the rule; direct/lay.ts Beat.cracks lays them). The engine's own crumbling floor holds him
 * and lets go; from there on the tile is this piece's: it falls whole, lies where it lands, and goes home. `log`: what each did and when. It never hurts him.
 */
import type { PieceHost, PieceKind, PieceLayer, StagePiece } from '../stagePiece.types.ts';
import type { Platform } from '../types.ts';
import { sound } from '../audio.ts';
import { FACE } from '../faceStone.ts';
import { CRACK, nearness, newCrackRun, stepCrack, type CrackEvent, type CrackLaid, type CrackRun } from '../crackTile.ts';
import { loadAsks } from '../askStone.ts';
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
  /** seconds since each tile let go, where it is the first of a wave (NaN: it has not); and each tile's own place in one: how long after it goes (s) */
  private readonly since: number[];
  private readonly due: number[];
  private readonly waves: boolean[];

  constructor(readonly rows: readonly CrackLaid[], easy = false) {
    loadAsks();
    this.since = rows.map(() => NaN);
    this.due = rows.map((l) => (l.wave ? l.wave.after[easy ? 'easy' : 'normal'] : NaN));
    this.waves = rows.map((l, i) => !!l.wave || rows.some((q) => q.wave?.of === i));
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
    for (let i = 0; i < this.since.length; i++) this.since[i] += dt;
    this.runs.forEach((_, i) => this.follows(i, host));
    this.rows.forEach((l, i) => {
      const r = this.runs[i], tile = this.tiles[i], slab = this.slabs[i];
      if (!tile || !slab) return;
      // (in a wave it goes as the wave comes to it, or as its own time is out, whichever is first; it lets go here and not in the engine: how loud is how near)
      const w = this.waves[i], swept = w && !tile.broken && ((l.wave && this.since[l.wave.of] >= this.due[i] - dt * 0.01) || (tile.fragileTimer !== undefined && tile.fragileTimer <= dt * 1.5));
      if (swept) { tile.broken = true; tile.fragileTimer = undefined; }
      const off = tile.x + tile.width / 2 - p.x, near = w ? nearness(Math.abs(off)) : 1, soft = CRACK.loud.soft * (near - 1), pan = Math.max(-0.8, Math.min(0.8, off / 220));
      if (swept) { sound.playFar('crumble', soft, pan); host.shake(0.12 * near); }
      // (it never grows back by itself: what lies on a face holds it down till he goes back)
      if (tile.broken) tile.regrowAt = undefined;
      const on = tile.fragileTimer !== undefined && !tile.broken;
      if (on && !this.trod[i]) { this.log.push({ t: host.t, row: i, what: 'trod' }); sound.playPuzzle('click'); }
      this.trod[i] = on;
      const home = !!l.home && p.grounded && Math.abs(p.x - l.home.x) <= CRACK.near && Math.abs(p.y - l.home.y) < 6;
      const ev = stepCrack(l, r, dt, !!tile.broken, home);
      this.shows(r, tile, slab, host);
      if (!ev) return;
      this.log.push({ t: host.t, row: i, what: ev });
      if (ev === 'falls') this.since[i] = 0;
      if (ev === 'home') { this.since[i] = NaN; tile.broken = false; tile.fragileTimer = undefined; slab.broken = true; sound.playStoneClick(); }
      else if (ev === 'lands') {
        slab.broken = false;
        // (under it, he comes up on to it: it is no higher than a step)
        if (p.x + HALF > slab.x && p.x - HALF < slab.x + slab.width && p.y > slab.y && p.y <= slab.y + CRACK.h + 2 && !p.climbing) { p.y = slab.y; p.vy = 0; }
        if (w) { sound.playFar('rock', soft, pan); host.shake(0.2 * near); } else { host.shake(0.3); sound.playKnock(); }
      }
    });
  }

  /** a wave that runs (tile i the first of it), he on its road, upright: the tiles that go behind him are in the picture */
  private follows(i: number, host: PieceHost) {
    if (!(this.since[i] >= 0) || host.view.w >= host.view.h) return;
    const p = host.player, first = this.tiles[i]!, l = this.rows[i];
    let last = i, a = first.x, b = first.x + first.width;
    this.rows.forEach((q, k) => { const t = this.tiles[k]; if (q.wave?.of !== i || !t) return; a = Math.min(a, t.x); b = Math.max(b, t.x + t.width); if (this.due[k] > (this.due[last] || 0)) last = k; });
    if (p.x < a || p.x > b || p.y > l.y + 6 || p.y < l.y - 240 || (last !== i && this.runs[last].phase === 'down')) return;
    // (behind him: where it comes from)
    const from = Math.sign(this.tiles[last]!.x - first.x) || 1;
    host.frame({ x0: p.x - (from > 0 ? CRACK.behind : CRACK.before), x1: p.x + (from > 0 ? CRACK.before : CRACK.behind), y0: p.y - 150, y1: l.rest + CRACK.h });
  }

  /** a tile over a face: from his first foot on it till a moment after it has landed, the view holds him, the tile and the face. What it lands on is the whole point,
   *  and it was under the view's foot, or off its side as he stepped back */
  private shows(r: CrackRun, tile: Platform, slab: Platform, host: PieceHost) {
    const p = host.player;
    if (slab.weighs === undefined || !(r.phase === 'fall' || (r.phase === 'down' && r.t < CRACK.seen) || (r.phase === 'whole' && tile.fragileTimer !== undefined))) return;
    if (p.x < tile.x - 260 || p.x > tile.x + tile.width + 260 || p.y > slab.y + CRACK.h + 60 || p.y < tile.y - 260) return;
    host.frame({ x0: Math.min(p.x - 50, tile.x - 10), x1: Math.max(p.x + 50, tile.x + tile.width + 10), y0: Math.min(p.y, tile.y) - 100, y1: slab.y + CRACK.h + FACE.h });
  }

  respawn(host: PieceHost) {
    this.find(host);
    this.rows.forEach((l, i) => {
      this.runs[i] = newCrackRun(l); this.since[i] = NaN;
      const tile = this.tiles[i], slab = this.slabs[i];
      if (tile) { tile.broken = false; tile.fragileTimer = undefined; tile.regrowAt = undefined; }
      if (slab) slab.broken = true;
    });
  }

  draw(ctx: CanvasRenderingContext2D, _layer: PieceLayer, host: PieceHost) {
    this.find(host);
    const v = host.view, x0 = v.x - 60, x1 = v.x + v.w + 60;
    this.rows.forEach((l, i) => {
      const r = this.runs[i], q = this.tiles[i];
      if (!q || q.x > x1 || q.x + q.width < x0) return;
      const left = q.fragileTimer, comes = l.wave ? this.due[i] - this.since[l.wave.of] : NaN, trod = left !== undefined ? 1 - Math.max(0, left) / l.hold : 0, going = r.phase === 'whole' ? Math.max(trod, comes < CRACK.shivers ? 1 - Math.max(0, comes) / CRACK.shivers : 0) : 0;
      // (home: up again from where it lay, quick at first)
      const u = Math.min(1, r.t / CRACK.back), y = r.phase === 'back' ? l.y + (r.y - l.y) * (1 - u) ** 3 : r.phase === 'whole' ? l.y : r.y;
      drawCrack(ctx, q.x, y, q.width, { going, t: host.t, seed: l.tile, ledge: r.phase === 'whole' || r.phase === 'back' ? l.ledge : undefined, loose: r.phase === 'fall' || r.phase === 'down' });
      if (r.phase === 'down' && r.t < 0.6) drawCrackDust(ctx, q.x, l.rest + CRACK.h, q.width, r.t / 0.6);
    });
  }
}

export const CRACK_PIECE: PieceKind = { id: 'crack', start: (stage, host) => (stage.cracks?.length ? new CrackPiece(stage.cracks, host.easy) : null) };
