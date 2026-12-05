/**
 * pieces/threadPiece — the GLOWWORM THREADS of a stage on the piece hook (thread.ts; W3-KIT K3; direct/lay.ts lays them).
 *
 * Each fixed step: every thread on a beat is kicked once for each new step of that beat (a creature's footfalls, footBeat.ts; or a stage
 * clock's 'on' as it begins) and its swing is stepped, so it rocks while the beat walks and hangs dead still when the beat stops; a
 * rumble on the beat flashes its threads. Every fuse that is set off burns outward at its speed: a glowworm is lit once the front has
 * passed it, a `needsLight` thread can be taken once all of it is lit (its vine's `off` is cleared), and a thread that hangs in a dark
 * zone opens its own light there as it lights (zones.ts lights: the engine's dark reads them live).
 *
 * A respawn puts the swings to rest and keeps every light: what he woke stays awake (a required climb is never dark again behind him).
 * It never hurts him. Drawn on 'world': behind him, so his paws are on it.
 */
import type { GeneratedStage } from '../stageGenerator.ts';
import type { PieceHost, PieceKind, PieceLayer, StagePiece } from '../stagePiece.types.ts';
import type { Vine } from '../types.ts';
import { addDarkLight, darkZoneAt, darkZones, type DarkLight as Light } from './darkLights.ts';
import { BeatReader, footBeat, type FootBeat } from '../footBeat.ts';
import { THREAD, fuseDist, fuseReach, newSway, swayKick, swayStep, takeFuseCues, threadHang, threadKnots, threadLen, threadSpan, threadWorms, type Fuse, type Sway, type Thread } from '../thread.ts';
import { drawThread, type ThreadShow } from '../threadArt.ts';

/** his hands are this far over his feet while he climbs (px): the thread is pulled straight down to them */
const HANDS_UP = 62;
/** he is still when he has moved less than this in a step (px) */
const STILL_PX = 0.5;
/** a thread's light in the dark opens over this long once the front has passed it (s) */
const GLOW_IN = 0.45;

/** the lights this piece has put into a stage's dark zones (a stage started again gets them once, not twice) */
const OURS = new WeakSet<object>();

interface Run {
  th: Thread;
  sway: Sway;
  foot: BeatReader | null;
  /** the footfall beat itself (its `weight` and `walking` are read as it stands) */
  beat: FootBeat | null;
  /** a clock beat: was it 'on' last step, and in which cycle */
  wasOn: boolean;
  cycle: number;
  flash: number;
  vine: Vine | undefined;
  fuse: Fuse | undefined;
  /** its lights in the dark (their height on the thread and how open each is, 0..1) */
  lights: Array<{ l: Light; u: number }>;
  /** every glowworm of it is lit */
  whole: boolean;
  /** its glowworms' and knots' heights (they never change: kept, so a frame makes none) */
  worms: readonly number[];
  knots: readonly number[];
}

export class ThreadPiece implements StagePiece {
  readonly kind = 'thread';
  readonly layers: readonly PieceLayer[] = ['world'];
  readonly runs: Run[];
  /** the game time each fuse was set off (absent: not yet) */
  readonly litAt = new Map<string, number>();
  private stillFor = 0;
  private lastX = NaN;
  private lastY = NaN;
  private readonly show: ThreadShow = { a: 0, heldY: undefined, worms: [], knots: [], to: 'lit', fx: 0, fy: 0, reach: 0, flash: 0, t: 0 };

  constructor(private readonly stage: GeneratedStage, threads: readonly Thread[], private readonly fuses: readonly Fuse[], host: PieceHost) {
    takeFuseCues(stage);
    const zones = darkZones(stage.zones, OURS);
    this.runs = threads.map((th, i) => {
      const fuse = th.fuse === undefined ? undefined : fuses.find((f) => f.id === th.fuse);
      const vine = th.vineId === undefined ? undefined : stage.vines.find((v) => v.id === th.vineId);
      const lights: Run['lights'] = [];
      const y0 = th.top - threadHang(th), len = threadLen(th);
      // (a thread that is lit, or will be, lights the dark it hangs in: one light a GLOW's reach down it, its last at its tail)
      if (th.look !== 'dark' || fuse) {
        for (let y = y0 + Math.min(len / 2, THREAD.glow * 0.6); y < th.bottom + THREAD.glow * 0.4; y += THREAD.glow * 1.1) {
          const at = Math.min(y, th.bottom - 8);
          const z = darkZoneAt(zones, th.x, at);
          if (!z) continue;
          lights.push({ l: addDarkLight(z, { x: th.x, y: at, r: th.look === 'dark' ? 0 : THREAD.glow }, OURS), u: th.look === 'dark' ? 0 : 1 });
        }
      }
      if (vine && th.needsLight && th.look === 'dark') vine.off = true;
      const beat = th.beat;
      // (the clock is read once here so a thread on a clock the stage does not have fails at the start, not mid-play)
      const on = beat && 'clock' in beat ? host.clock.read(beat.clock, beat.shift ?? 0) : null;
      const fb = beat && 'foot' in beat ? footBeat(stage, beat.foot) : null;
      return {
        th, sway: newSway(i % 2 ? -1 : 1), foot: fb ? new BeatReader(fb) : null, beat: fb,
        wasOn: on?.phase === 'on', cycle: on?.cycle ?? 0, flash: 0, vine, fuse, lights, whole: th.look !== 'dark',
        worms: threadWorms(th), knots: threadKnots(th),
      };
    });
    for (const f of fuses) if (f.on === 'start') this.litAt.set(f.id, host.t);
  }

  /** how far a fuse's front has run now (px; 0 while it is not lit) */
  reach(f: Fuse, host: Pick<PieceHost, 't' | 'easy'>): number {
    const at = this.litAt.get(f.id);
    return at === undefined ? 0 : fuseReach(f, host.t - at, host.easy);
  }

  /** is this thread lit whole now (a `needsLight` thread can be taken)? */
  wholeLit(id: number): boolean {
    return !!this.runs.find((r) => r.th.id === id)?.whole;
  }

  step(dt: number, host: PieceHost) {
    const p = host.player;
    // his stillness, for a fuse that wakes for a sloth who stops
    const moved = Number.isNaN(this.lastX) ? 0 : Math.hypot(p.x - this.lastX, p.y - this.lastY);
    this.stillFor = moved < STILL_PX ? this.stillFor + dt : 0;
    this.lastX = p.x;
    this.lastY = p.y;
    const cues = takeFuseCues(this.stage);
    for (const f of this.fuses) {
      if (this.litAt.has(f.id)) continue;
      const on = f.on;
      const lit = on === 'cue' ? !!cues?.has(f.id) : on !== 'start' && fuseDist(f, p.x, p.y - HANDS_UP / 2) <= on.near && this.stillFor >= (on.still ?? 0);
      if (lit) this.litAt.set(f.id, host.t);
    }
    for (const r of this.runs) {
      const beat = r.th.beat;
      // (a walker that says it has stopped: `walking` false on a beat something writes, `every` above 0)
      let stopped = false;
      if (r.foot && r.beat) {
        for (let n = r.foot.takeSteps(); n > 0; n--) swayKick(r.sway, r.beat.weight);
        if (r.foot.takeFlashes()) r.flash = THREAD.flash;
        stopped = !r.beat.walking && r.beat.every > 0;
      } else if (beat && 'clock' in beat) {
        const c = host.clock.read(beat.clock, beat.shift ?? 0);
        const on = c.phase === 'on';
        if (on && (!r.wasOn || c.cycle !== r.cycle)) swayKick(r.sway);
        r.wasOn = on;
        r.cycle = c.cycle;
      }
      swayStep(r.sway, dt, stopped);
      if (r.flash > 0) r.flash = Math.max(0, r.flash - dt);
      if (r.fuse && !r.whole) {
        const reach = this.reach(r.fuse, host);
        if (reach > 0) {
          if (reach >= threadSpan(r.fuse, r.th).far) {
            r.whole = true;
            if (r.vine && r.th.needsLight) r.vine.off = false;
          }
        }
      }
      for (const g of r.lights) {
        const lit = r.th.look !== 'dark' || r.whole || (!!r.fuse && fuseDist(r.fuse, g.l.x, g.l.y) <= this.reach(r.fuse, host));
        g.u = lit ? Math.min(1, g.u + dt / GLOW_IN) : 0;
        g.l.r = THREAD.glow * g.u * (2 - g.u);
      }
    }
  }

  respawn() {
    for (const r of this.runs) {
      r.sway.a = 0;
      r.sway.v = 0;
      r.flash = 0;
      // (a beat's writer starts its count again on a respawn: the reader takes the new count without a swing, footBeat.ts)
      r.foot?.takeSteps();
      r.foot?.takeFlashes();
    }
    this.stillFor = 0;
  }

  draw(ctx: CanvasRenderingContext2D, _layer: PieceLayer, host: PieceHost) {
    const v = host.view, x0 = v.x - 80, x1 = v.x + v.w / v.zoom + 80, yTop = v.y - 40, yBot = v.y + v.h / v.zoom + 40;
    const p = host.player, s = this.show;
    for (const r of this.runs) {
      const th = r.th;
      if (th.x < x0 || th.x > x1 || th.bottom < yTop || th.top - threadHang(th) > yBot) continue;
      s.a = r.sway.a;
      // (which vine he climbs is the one whose line his body is on: the engine puts him on it the frame he takes it, engine.ts)
      s.heldY = p.climbing && r.vine && Math.abs(p.x - r.vine.x) < 1 && p.y >= r.vine.topY - 12 && p.y <= r.vine.bottomY + 25 ? p.y - HANDS_UP : undefined;
      s.to = th.to ?? 'lit';
      s.worms = r.worms;
      s.knots = r.knots;
      const f = r.fuse;
      s.fx = f?.x ?? 0;
      s.fy = f?.y ?? 0;
      s.reach = r.whole ? Infinity : f ? this.reach(f, host) : 0;
      s.flash = r.flash / THREAD.flash;
      s.t = host.t;
      drawThread(ctx, th, s);
    }
  }
}

export const THREAD_PIECE: PieceKind = {
  id: 'thread',
  start(stage, host) {
    return stage.threads?.length ? new ThreadPiece(stage, stage.threads, stage.fuses ?? [], host) : null;
  },
};
