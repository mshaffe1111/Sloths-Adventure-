/**
 * pieces/frogLinePiece — the FROG LINES of a stage on the piece hook (frogLine.ts; W3-KIT K7; direct/lay.ts lays them). Each fixed step
 * a line reads its walker's footfall beat (footBeat.ts; it never knows the walker). THE FROGS LIVE IN THE PRINTS (3-3.md): a frog hops
 * only when the walker lays a NEW print (a landing further along the line's prints than any before it), one print on, into its place
 * behind it. A landing that gains no ground (a foot coming down on a print already made: a hind foot's, a half-step's, one marking
 * time) is no hop. So a frog that sits still always sits on a print. For a stamp every frog on the ground is bounced, on its own
 * print; in a stop (`walking` false) they sit, frozen. On its cue (another piece's scatterFrogs, or the walker's landing reaching the
 * line's `past`) the line scatters to its pool, the frogs nearest the walker staying if its row says so.
 *
 * A beat that starts over (its count drops: the walker went back to its start, a script's loop) re-forms the line at once, as the
 * stage started. A walker put back to stand part of the way along (a body of several stretches at the start of a later one:
 * gaitPiece.ts leaves its newest print's x on the beat it resets) has the line re-form THERE, behind that print; a line whose prints
 * that place is not on, or that had scattered before it, is left as it is. His own respawn alone moves no frog: a walker that stayed
 * where it was keeps its line where it was.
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
  /** the furthest print a landing has reached since the line formed (index): a landing past it lays a NEW print */
  lead: number;
  scattered: boolean;
  /** the way the walker walks its prints (1: x grows) */
  dir: 1 | -1;
  /** counted for the tests: the step footfalls and stamps acted on, the new prints among them, the forward hops begun, the bounces */
  footfalls: number;
  laid: number;
  stamps: number;
  hops: number;
  bounces: number;
}

/** the print the walker stands on as the line forms (index: frogLine.ts `from`) */
const leadOf = (line: FrogLine): number => line.from ?? Math.max(...line.slots);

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
        line, beat, frogs: line.slots.map((_, k) => newFrog(line, k)), seen: beat.steps, lead: leadOf(line), scattered: false, dir: last.x >= first.x ? 1 : -1,
        footfalls: 0, laid: 0, stamps: 0, hops: 0, bounces: 0,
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

  /** the walker started over: the whole line with it, the scattered frogs too, as the stage started. A walker that says where it
   *  stands (the head of this file) has the line behind it there, if that is on this line's prints and short of its scatter */
  private reform(r: Run) {
    const b = r.beat, L = r.line;
    r.seen = b.steps;
    let lead = leadOf(L);
    if (b.steps === 0 && b.x !== 0) {
      const first = L.prints[0].x, span = (L.prints[L.prints.length - 1].x - first) * r.dir, a = (b.x - first) * r.dir;
      const past = L.scatter && L.scatter.on !== 'cue' ? L.scatter.on.past : undefined;
      if (a < -1 || a > span + 1 || (past !== undefined && (b.x - past) * r.dir >= 0)) return;
      lead = Math.max(lead, printAt(L.prints, b.x));
    }
    r.frogs = L.slots.map((_, k) => newFrog({ slots: L.slots, prints: L.prints, from: lead }, k));
    r.lead = lead;
    r.scattered = false;
  }

  step(dt: number) {
    const cues = takeScatterCues(this.stage);
    for (const r of this.runs) {
      const b = r.beat, L = r.line;
      if (b.steps < r.seen) this.reform(r);
      for (let n = b.steps - r.seen; n > 0; n--) {
        if (b.weight >= FROG.stamp) {
          r.stamps++;
          for (const f of r.frogs) if (frogStamped(f)) r.bounces++;
          continue;
        }
        r.footfalls++;
        // (a NEW print: this landing is further along the line than any before it. A foot that came down on a print already made,
        //  a hind foot's on a front foot's print, a half-step's or one marking time, gains no ground: no frog moves)
        const walker = printAt(L.prints, b.x);
        if (walker <= r.lead) continue;
        r.lead = walker;
        r.laid++;
        for (const f of r.frogs) frogStepped(f, walker);
      }
      r.seen = b.steps;
      const on = L.scatter?.on;
      if (on && !r.scattered && (on === 'cue' ? !!cues?.has(L.id) : Number.isFinite(b.at) && (b.x - on.past) * r.dir >= 0)) this.scatter(r);
      for (const f of r.frogs) if (frogStep(L, f, dt, b.walking, b.next)) r.hops++;
    }
  }

  /** his respawn moves no frog by itself: the line re-forms only if its walker went back to its start (its beat's count dropped) */
  respawn() {
    for (const r of this.runs) if (r.beat.steps < r.seen) this.reform(r);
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
