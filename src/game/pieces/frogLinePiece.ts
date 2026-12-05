/**
 * pieces/frogLinePiece — the FROG LINES of a stage on the piece hook (frogLine.ts; W3-KIT K7; direct/lay.ts lays them). Each fixed step
 * a line reads its walker's footfall beat (footBeat.ts; it never knows the walker): for each new footfall of a step's weight every frog
 * still behind its place hops ONE print on; for a stamp every frog on the ground is bounced, on its own print; in a stop (`walking`
 * false) they sit, frozen. On its cue (another piece's scatterFrogs, or the walker's landing reaching the line's `past`) the line
 * scatters to its pool, the frogs nearest the walker staying if its row says so.
 *
 * A beat that starts over (the walker's respawn, a script's loop) is a re-sync: at its next footfall the frogs are back in their
 * places behind the walker, a print short, and hop into them. His own respawn puts the whole line back as the stage started.
 * No hit box: it never hurts him, never blocks him, and nothing reads it. Drawn on 'world', behind him.
 */
import type { GeneratedStage } from '../stageGenerator.ts';
import type { PieceHost, PieceKind, PieceLayer, StagePiece } from '../stagePiece.types.ts';
import { footBeat, type FootBeat } from '../footBeat.ts';
import { FROG, frogAt, frogFlee, frogStamped, frogStep, frogStepped, newFrog, printAt, takeScatterCues, type Frog, type FrogLine } from '../frogLine.ts';
import { drawFrogs, warmFrogLine, type FrogShow } from '../frogLineArt.ts';

interface Run {
  line: FrogLine;
  beat: FootBeat;
  frogs: Frog[];
  /** the beat's count this line has acted on */
  seen: number;
  /** the beat started over: the next footfall puts the frogs back behind the walker */
  resync: boolean;
  scattered: boolean;
  /** the way the walker walks its prints (1: x grows) */
  dir: 1 | -1;
  /** counted for the tests: the step footfalls and stamps acted on, the forward hops begun, the bounces */
  footfalls: number;
  stamps: number;
  hops: number;
  bounces: number;
}

/** the phase's length, for the share of it done */
const SPAN: Record<string, number> = { air: FROG.air, bounce: FROG.bounceAir, flee: FROG.fleeAir, plop: FROG.plop, land: FROG.land, prep: FROG.prep };

export class FrogLinePiece implements StagePiece {
  readonly kind = 'frog-line';
  readonly layers: readonly PieceLayer[] = ['world'];
  readonly runs: Run[];
  private readonly shown: FrogShow[] = [];
  private readonly at = { x: 0, y: 0, lift: 0 };

  constructor(private readonly stage: GeneratedStage, lines: readonly FrogLine[]) {
    takeScatterCues(stage);
    warmFrogLine();
    this.runs = lines.map((line) => {
      const beat = footBeat(stage, line.beat);
      const last = line.prints[line.prints.length - 1], first = line.prints[0];
      return {
        line, beat, frogs: line.slots.map((_, k) => newFrog(line, k)), seen: beat.steps, resync: false, scattered: false, dir: last.x >= first.x ? 1 : -1,
        footfalls: 0, stamps: 0, hops: 0, bounces: 0,
      };
    });
    const most = Math.max(0, ...lines.map((l) => l.slots.length));
    for (let i = 0; i < most; i++) this.shown.push({ x: 0, y: 0, lift: 0, phase: 'sit', u: 0, facing: 1 });
  }

  private scatter(r: Run) {
    const sc = r.line.scatter;
    if (!sc || r.scattered) return;
    r.scattered = true;
    // (the frogs nearest the walker stay: the smallest slots)
    const order = [...r.frogs].sort((a, b) => a.slot - b.slot);
    order.slice(sc.stay ?? 0).forEach((f, k) => frogFlee(r.line, f, sc.pool, k * FROG.fleeGap, this.at));
  }

  step(dt: number, host: PieceHost) {
    const cues = takeScatterCues(this.stage);
    for (const r of this.runs) {
      const b = r.beat, L = r.line;
      if (b.steps < r.seen) { r.seen = b.steps; r.resync = true; }
      for (let n = b.steps - r.seen; n > 0; n--) {
        if (b.weight >= FROG.stamp) {
          r.stamps++;
          for (const f of r.frogs) if (frogStamped(f)) r.bounces++;
          continue;
        }
        r.footfalls++;
        const walker = printAt(L.prints, b.x);
        if (r.resync) {
          r.resync = false;
          // (the walker started over: the whole line with it, the scattered frogs too, each a print short of its place to hop into it)
          r.scattered = false;
          for (const f of r.frogs) { f.i = Math.max(0, Math.min(L.prints.length - 1, walker - f.slot - 1)); f.owed = 0; f.phase = 'sit'; f.t = 0; }
        }
        for (const f of r.frogs) frogStepped(f, walker);
      }
      r.seen = b.steps;
      const on = L.scatter?.on;
      if (on && !r.scattered && (on === 'cue' ? !!cues?.has(L.id) : Number.isFinite(b.at) && (b.x - on.past) * r.dir >= 0)) this.scatter(r);
      for (const f of r.frogs) if (frogStep(L, f, dt, b.walking, b.next)) r.hops++;
    }
    void host;
  }

  respawn() {
    for (const r of this.runs) {
      r.frogs = r.line.slots.map((_, k) => newFrog(r.line, k));
      r.seen = r.beat.steps;
      r.resync = false;
      r.scattered = false;
    }
  }

  draw(ctx: CanvasRenderingContext2D, _layer: PieceLayer, host: PieceHost) {
    const v = host.view, x0 = v.x - 120, x1 = v.x + v.w / v.zoom + 120;
    for (const r of this.runs) {
      let n = 0;
      for (const f of r.frogs) {
        if (f.phase === 'gone') continue;
        const at = frogAt(r.line, f, this.at);
        if (at.x < x0 || at.x > x1) continue;
        const s = this.shown[n++];
        s.x = at.x;
        s.y = at.y;
        s.lift = at.lift;
        s.phase = f.phase;
        s.u = Math.max(0, Math.min(1, f.t / (SPAN[f.phase] ?? 1)));
        s.facing = f.facing;
      }
      if (n) drawFrogs(ctx, this.shown, n);
    }
  }
}

export const FROG_LINE_PIECE: PieceKind = {
  id: 'frog-line',
  start(stage) {
    return stage.frogLines?.length ? new FrogLinePiece(stage, stage.frogLines) : null;
  },
};
