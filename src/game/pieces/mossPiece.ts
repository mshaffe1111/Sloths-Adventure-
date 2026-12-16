/**
 * pieces/mossPiece — THE MOSS SLIDE's runs drawn on a stage (ENG-47A piece 1; mossSlide.ts is the slide, direct/lay.ts Beat.moss lays
 * them, GeneratedStage.moss). 'back': in the world behind the platforms, over the ground's earth: each run's rock body down to the view's
 * foot, and its wet-moss crust along the surface. And THE SPEED CAMERA (piece 3, mossSlide.ts MOSS_CAM): each step he is fast on the
 * moss, or in the air off it, the view is framed round him and the ground he will be on in a second (host.frame). And the ROCKS ACROSS
 * A SLOPE (piece 4, slideRocks.ts): set off by him, their shadow on the moss, the fall, the rock lying across the slope ('world', behind
 * him; 4-1's painted rock and its burst), a touch a heart (hurts: the engine's one damagePlayer, no knock-back on the moss).
 *
 * STAND-IN DRAWING (the lead's ruling, 12-15: "draw with plain stand-ins, nothing final in code" until the stills show the real shapes):
 * a flat rock fill and a two-tone crust band. The painted crust strip, top, dip and lip replace it.
 * No stage id, world number, seed or x of its own: all of it from the stage's data.
 */
import type { PieceHurt, PieceKind, PieceLayer, PieceHost, StagePiece } from '../stagePiece.types.ts';
import { newSlideRock, SLIDE_ROCK, slideRockAt, slideRockBurst, slideRockHits, slideRockLieEnd, slideRockTrips, type SlideRock, type SlideRockState } from '../slideRocks.ts';
import { drawRockFx, drawSoftShadow, w4GritReady } from '../w4Grit.ts';
import { drawW4, w4ArtReady, w4Height } from '../w4Art.ts';
import type { GeneratedStage } from '../stageGenerator.ts';
import { MOSS, mossAt, mossCamBox, mossPath, mossS, MOSS_CAM, type MossPath, type MossRide } from '../mossSlide.ts';
import { PHYS } from '../physics.ts';

/** the stand-in's look: the crust's depth (px) and its colours */
export const MOSS_LOOK = { crust: 16, sheen: 4, rock: '#3b4a3f', crustFill: '#4f7d3a', sheenFill: '#9fd07a', every: 8 } as const;

class MossPiece implements StagePiece {
  readonly kind = 'moss';
  readonly layers: readonly PieceLayer[];
  private readonly paths: MossPath[];
  private readonly rocks: readonly SlideRock[];
  private states: SlideRockState[];
  /** when each burst (for its painted burst), NaN: not burst */
  private readonly burst: number[];

  constructor(stage: GeneratedStage) {
    this.paths = (stage.moss ?? []).map(mossPath);
    this.rocks = stage.slideRocks ?? [];
    this.states = this.rocks.map(newSlideRock);
    this.burst = this.rocks.map(() => NaN);
    this.layers = this.rocks.length ? ['back', 'world'] : ['back'];
    // (4-1's painted rock and its grit: their sheets loading from the stage's start)
    if (this.rocks.length) { w4ArtReady(); w4GritReady(); }
  }

  /** the rocks now, for the bots and the tests: where each lands, its phase (slideRocks.ts), touched yet */
  rocksNow(t: number, easy: boolean): Array<{ x: number; land: number; phase: string; hit: boolean; at: number }> {
    return this.rocks.map((r, i) => ({ x: r.x, land: r.land, phase: slideRockAt(r, this.states[i], t, easy).phase, hit: this.states[i].hit, at: this.states[i].at }));
  }

  respawn() {
    this.states = this.rocks.map(newSlideRock);
    this.burst.fill(NaN);
  }

  /** his ride on the moss from where he is (the run whose surface is under his feet; his speed along it from his speed across) */
  private rideOf(x: number, y: number, vx: number): MossRide | null {
    for (let i = 0; i < this.paths.length; i++) {
      const m = this.paths[i];
      if (x < m.x0 || x > m.x1) continue;
      const s = mossS(m, x), at = mossAt(m, s);
      if (Math.abs(at.y - y) < 4) return { run: i, s, v: vx / Math.max(0.2, Math.cos(at.a)) };
    }
    return null;
  }

  /** a rock touching him now (each once): a heart, it bursts */
  hurts(host: PieceHost): PieceHurt | null {
    const p = host.player;
    for (let i = 0; i < this.rocks.length; i++) {
      const r = this.rocks[i], s = this.states[i];
      if (s.hit || p.invincibleTimer > 0 || !slideRockHits(r, s, host.t, p.x, p.y, 64, host.easy)) continue;
      s.hit = true;
      if (slideRockAt(r, s, host.t, host.easy).phase === 'lie') this.bursts(i, host.t);
      return { amount: 1, fromX: r.x };
    }
    return null;
  }

  private bursts(i: number, t: number) {
    this.states[i].gone = t;
    this.burst[i] = t;
  }

  /** off the moss in the air (thrown or jumped), framed until he is down */
  private flying = false;

  step(_dt: number, host: PieceHost) {
    const p = host.player;
    // (the rocks: set off by him coming at one; lying, it bursts once he is past it, or after SLIDE_ROCK.lie)
    for (let i = 0; i < this.rocks.length; i++) {
      const r = this.rocks[i], s = this.states[i];
      if (Number.isNaN(s.at)) { if (slideRockTrips(r, p.x, p.vx, host.easy, this.paths, p.sliding !== undefined ? this.rideOf(p.x, p.y, p.vx) : null)) s.at = host.t; continue; }
      if (!Number.isNaN(s.gone)) continue;
      const a = slideRockAt(r, s, host.t, host.easy);
      if (a.phase !== 'lie') continue;
      const past = Math.abs(p.x - r.x) > SLIDE_ROCK.radius + SLIDE_ROCK.body + 20 && Math.sign(p.x - r.x) === Math.sign(p.vx || 1) && Math.abs(p.vx) > 1;
      if (past || host.t >= slideRockLieEnd(r, s, host.easy)) this.bursts(i, host.t);
    }
    if (p.sliding !== undefined) this.flying = true;
    else if (p.grounded || p.climbing || p.hanging || p.isVineSwinging) this.flying = false;
    if (!this.flying || Math.abs(p.vx) < MOSS_CAM.from * PHYS.maxRun) return;
    const plats = host.platforms;
    host.frame(mossCamBox(this.paths, p.x, p.y, p.vx, (x, above) => {
      let best = NaN;
      for (const q of plats) if (!q.broken && x >= q.x && x <= q.x + q.width && q.y > above && !(q.y >= best)) best = q.y;
      return best;
    }));
  }

  draw(ctx: CanvasRenderingContext2D, layer: PieceLayer, host: PieceHost) {
    const v = host.view, vx0 = v.x - 40, vx1 = v.x + v.w / v.zoom + 40, foot = v.y + v.h / v.zoom + 40;
    if (layer === 'world') {
      this.drawRocks(ctx, host, vx0, vx1);
      return;
    }
    const step = Math.max(1, Math.round(MOSS_LOOK.every / MOSS.ds));
    for (const m of this.paths) {
      if (m.x1 < vx0 || m.x0 > vx1) continue;
      // (the rows in view, every MOSS_LOOK.every px along)
      let j0 = 0, j1 = m.x.length - 1;
      while (j0 < j1 && m.x[j0] < vx0) j0++;
      while (j1 > j0 && m.x[j1] > vx1) j1--;
      j0 = Math.max(0, j0 - 1);
      j1 = Math.min(m.x.length - 1, j1 + 1);
      // the rock body, down to the view's foot
      ctx.fillStyle = MOSS_LOOK.rock;
      ctx.beginPath();
      ctx.moveTo(m.x[j0], foot);
      for (let j = j0; j <= j1; j += step) ctx.lineTo(m.x[j], m.y[j]);
      ctx.lineTo(m.x[j1], m.y[j1]);
      ctx.lineTo(m.x[j1], foot);
      ctx.closePath();
      ctx.fill();
      // the crust and its wet sheen, as bands along the surface
      for (const [w, fill] of [[MOSS_LOOK.crust, MOSS_LOOK.crustFill], [MOSS_LOOK.sheen, MOSS_LOOK.sheenFill]] as const) {
        ctx.strokeStyle = fill;
        ctx.lineWidth = w;
        ctx.lineJoin = 'round';
        ctx.beginPath();
        // (offset down by half the band, so its top is the surface he slides on)
        for (let j = j0; j <= j1; j += step) {
          const nx = -Math.sin(m.a[j]), ny = Math.cos(m.a[j]);
          const x = m.x[j] + (nx * w) / 2, y = m.y[j] + (ny * w) / 2;
          if (j === j0) ctx.moveTo(x, y); else ctx.lineTo(x, y);
        }
        ctx.stroke();
      }
    }
  }

  /** the rocks: the shadow growing on the moss through the warning and the fall, the rock falling and lying (4-1's painted rock), the burst */
  private drawRocks(ctx: CanvasRenderingContext2D, host: PieceHost, vx0: number, vx1: number) {
    const w = SLIDE_ROCK.radius * 2.4, n = 'rock' as const, h = w4Height(n, w);
    for (let i = 0; i < this.rocks.length; i++) {
      const r = this.rocks[i], s = this.states[i];
      if (r.x < vx0 || r.x > vx1) continue;
      if (!Number.isNaN(this.burst[i])) { drawRockFx(ctx, slideRockBurst(r, this.burst[i]), host.t); continue; }
      const a = slideRockAt(r, s, host.t, host.easy);
      if (a.phase === 'warn' || a.phase === 'fall') {
        const u = a.phase === 'warn' ? 0.3 + 0.4 * a.u : 0.7 + 0.3 * a.u;
        const sw = 56 + 64 * u;
        drawSoftShadow(ctx, r.x, r.land - 2, sw, sw * 0.32, Math.min(1, 0.5 + 0.6 * u));
        drawSoftShadow(ctx, r.x, r.land - 2, sw * 0.72, sw * 0.22, Math.max(0, u - 0.3));
      }
      if (a.phase === 'fall') {
        ctx.save();
        ctx.translate(r.x, a.y - h / 2);
        ctx.rotate(a.u * 2.6);
        drawW4(ctx, n, 0, h / 2, w);
        ctx.restore();
      } else if (a.phase === 'lie') drawW4(ctx, n, r.x, r.land + 4, w);
    }
  }
}

export const MOSS_PIECE: PieceKind = {
  id: 'moss',
  start(stage: GeneratedStage): StagePiece | null {
    return stage.moss?.length ? new MossPiece(stage) : null;
  },
};
