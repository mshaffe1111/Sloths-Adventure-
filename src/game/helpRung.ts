/**
 * The help ladder's first rung on every stage but 1-1 (help.md §4, the 3 row; ENG-HL1): a player set back three times at ONE piece
 * hears Dot say, once, the line the game already teaches for that piece's move, in his own controls' words. 1-1 keeps its whole
 * ladder (helpLadder.ts) and never runs this. Rungs 5, 8 and 12 are 1-1's alone.
 *
 * A piece off 1-1 is the thing he was trying to reach when he was set back, read by the engine from what he did since he last stood
 * (engine.ts rungAim): the liana he swung on (or the one over the gap he fell in without catching it), the root or rope he crept along,
 * the crumbling or moving platform he took off from, or else the gap past the ledge he took off from. A put-back is a fall, a splash, a
 * soft fall or a respawn after a life lost to water or a pit (never a hit: that is not a fall). Counted per piece; reset by standing
 * past it along the travel, or the stage ending; NOT by a put-back, a pause or time. Each piece's line is said once a run.
 *
 * NO NEW WORDS: every line here is one the game already teaches (dotLinesData.ts, LESSON_DOT in lessons.ts, the ladder's MOVE_LINES).
 * A piece kind, or a control shape, with no taught line says nothing (UNTAUGHT lists them; the lead asks Matt for words).
 */
import { MOVE_LINES, RUNGS, type Move } from './helpLadder.ts';
import { LESSON_DOT, type InputMode } from './lessons.ts';
import { dotText } from './dotLines.ts';
import { reached } from './stageModes.ts';
import type { Mark, StageMode } from './stageKit.types.ts';

/** what a piece off 1-1 is */
export type PieceKind = 'gap' | 'liana' | 'root' | 'crumble' | 'moving' | 'drift';
/** the move it asks: a gap's jump (the ladder's own three), a liana's catch or its let-go, a root's creep, a crumble's cross, a ride */
export type PieceMove = Move | 'grab' | 'leap' | 'creep' | 'cross' | 'ride' | 'drift';

export interface RungPiece {
  /** its key: kind, then what it is (`liana:12`, `gap:40:r`) */
  k: string;
  kind: PieceKind;
  move: PieceMove;
  /** standing at or past this place along the travel (x in a run, y in a climb or drop) is past the piece: its count resets */
  past: number;
  /** the platform it is, when it is one he stands on (a crumbling, moving or drifting piece): standing on it, out to where half his body is over
   *  its end, is never past it (5-3's cookies: he ran to the very end each time, 8 px past it, and the count began again at every fall) */
  on?: number;
}

/** the words for each move, by control shape: only lines the game already teaches; a missing shape says nothing */
type Words = Partial<Record<InputMode, string>>;
const pad = (m: Move): Words => ({ screen: MOVE_LINES[m].touch, pad: MOVE_LINES[m].pad, keys: MOVE_LINES[m].pad });
export const RUNG_WORDS: Record<PieceMove, Words> = {
  // (a gap: the ladder's own rung-1 words on 1-1, the same rung for the same failure; the keys hear the pad's, as on 1-1, moveLine)
  single: pad('single'),
  double: pad('double'),
  bounce: pad('bounce'),
  // (a liana let go of too soon or too late: the swing lesson's let-go, and its held words on a pad or keys, lessons.ts swing padHeld)
  leap: { screen: dotText('lesson.swing.leap'), pad: LESSON_DOT.swing.padHeld, keys: LESSON_DOT.swing.keysHeld },
  // (a liana over the gap he fell in, never caught: the swing lesson's grab)
  grab: { screen: dotText('lesson.swing.grab'), pad: LESSON_DOT.swing.pad, keys: LESSON_DOT.swing.keys },
  // (a root or rope he fell off: the rope lesson's creep; it has touch words only)
  creep: { screen: dotText('lesson.rope.creep') },
  // (a crumbling platform: the crumble lesson's words name no control, so every shape hears them)
  cross: { screen: dotText('lesson.crumble'), pad: dotText('lesson.crumble'), keys: dotText('lesson.crumble') },
  // (a moving platform: the ride lesson's; touch words only)
  ride: { screen: dotText('lesson.moving') },
  // (a drifting log on water: the water lesson's; touch words only)
  drift: { screen: dotText('lesson.water') },
};

/** the line for a piece in this control shape, or null where the game teaches none (UNTAUGHT) */
export function rungLine(move: PieceMove, shape: InputMode): string | null {
  return RUNG_WORDS[move][shape] || null;
}

/** every move and control shape with no taught line: Dot says nothing there (for the lead: Matt's words wanted) */
export function untaught(): string[] {
  const out: string[] = [];
  for (const [m, w] of Object.entries(RUNG_WORDS)) for (const s of ['screen', 'pad', 'keys'] as const) if (!w[s]) out.push(`${m} (${s})`);
  return out;
}

/** what a put-back answers: the piece's count now, and whether Dot says its line now (the 3rd, once a run) */
export interface RungAct {
  piece: RungPiece;
  count: number;
  say: boolean;
}

export class PutBackWatch {
  private counts = new Map<string, { n: number; past: number; on?: number }>();
  /** the pieces whose line was said this run: never again, whatever the count does */
  private told = new Set<string>();

  constructor(
    private readonly mode: StageMode,
    /** the travel's axis: y in a climb or a drop, else x */
    private readonly axis: 'x' | 'y',
    /** put-backs at one piece before Dot speaks: the ladder's first rung (helpLadder.ts RUNGS.move) */
    private readonly at: number = RUNGS.move,
  ) {}

  count(k: string): number {
    return this.counts.get(k)?.n ?? 0;
  }

  /** a put-back at this piece: counted, and the rung said at the `at`-th (once a run) */
  putBack(piece: RungPiece): RungAct {
    let c = this.counts.get(piece.k);
    if (!c) this.counts.set(piece.k, (c = { n: 0, past: piece.past }));
    c.n++;
    c.past = piece.past;
    c.on = piece.on;
    const say = c.n >= this.at && !this.told.has(piece.k);
    if (say) this.told.add(piece.k);
    return { piece, count: c.n, say };
  }

  /** the piece's line was dropped before she showed it (he passed it, or it waited too long): it is not said, and may come again */
  unsay(k: string): void {
    this.told.delete(k);
  }

  /** he stands here (a grounded frame), on platform `on`: every counted piece he is past along the travel resets */
  stood(at: Mark, on?: number): void {
    if (!this.counts.size) return;
    const v = this.axis === 'y' ? at.y : at.x;
    for (const [k, c] of this.counts) if (reached(this.mode, v, c.past) && (c.on === undefined || c.on !== on)) this.counts.delete(k);
  }

  /** the stage ended (cleared, left, restarted): every count and every line said goes */
  end(): void {
    this.counts.clear();
    this.told.clear();
  }
}
