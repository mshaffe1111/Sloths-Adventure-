/**
 * beatScript — a WALKER WITH NO BODY: a footfall beat (footBeat.ts) written from a script in the stage's data. What it is for: a thing
 * heard and never seen ("far off, something shifts its weight": every thread swings once, 3-3.md beat 1), and the toy rows of the pieces
 * that read a beat (a glowworm thread, a frog line) before the creature that will write it exists. It lands on its prints in order, one
 * a footfall, and keeps all eight fields of the beat true (x, weight, walking, next, every), exactly as a creature's gait must.
 *
 * Pure: the script's arithmetic (pieces/beatScriptPiece.ts steps it). Game time only; nothing rolls.
 */
import { resetFootBeat, type FootBeat } from './footBeat.ts';

/** one line of a script: `steps` footfalls `every` s apart; a `stop` of so many seconds; a `stamp` in place (weight 2); a `half` step
 *  (weight 0.5, in place); a `rumble` (the beat's flash) */
export type BeatMove = { steps: number } | { stop: number } | { stamp: true } | { half: true } | { rumble: true };

export interface BeatScript {
  /** the beat it writes (footBeat's name) */
  beat: string;
  /** where its feet land, in order (world x): a footfall lands on the next one; `from`: the print it stands on at the start (unset: 0) */
  prints: readonly number[];
  from?: number;
  /** seconds between footfalls on Normal, and Easy's as a multiple (1 or more: Easy is never quicker) */
  every: number;
  easy?: number;
  /** the moves, in order; then it stands (`loop`: it starts again from its first print, the beat reset as a creature's respawn does) */
  moves: readonly BeatMove[];
  loop?: boolean;
}

/** a script as it runs */
export interface BeatRun {
  /** which move, the seconds into it, and the footfalls of it done */
  move: number;
  t: number;
  done: number;
  /** the print it stands on (index) */
  print: number;
  /** it has finished its moves (and does not loop) */
  ended: boolean;
}

export const newBeatRun = (s: Pick<BeatScript, 'from'>): BeatRun => ({ move: 0, t: 0, done: 0, print: s.from ?? 0, ended: false });

/** seconds between its footfalls on a setting */
export const beatEvery = (s: Pick<BeatScript, 'every' | 'easy'>, easy: boolean): number => s.every * (easy ? Math.max(1, s.easy ?? 1) : 1);

/** what is wrong with a script, in words (none: it may be laid) */
export function checkBeatScript(s: BeatScript): string[] {
  const bad: string[] = [];
  if (!(s.every > 0)) bad.push(`walker ${s.beat}: every must be above 0 (s between footfalls)`);
  if (s.easy !== undefined && !(s.easy >= 1)) bad.push(`walker ${s.beat}: Easy's share must be 1 or more (Easy is never quicker)`);
  if (!s.prints.length) bad.push(`walker ${s.beat}: it needs a print to stand on`);
  const walked = s.moves.reduce((n, m) => n + ('steps' in m ? m.steps : 0), 0);
  if ((s.from ?? 0) + walked > s.prints.length - 1) bad.push(`walker ${s.beat}: its moves walk ${walked} prints from print ${s.from ?? 0}, and it has ${s.prints.length}`);
  if (!s.moves.length) bad.push(`walker ${s.beat}: no moves`);
  return bad;
}

/** a foot lands: the beat is written (the count, the time, where, how heavy) */
function land(beat: FootBeat, t: number, x: number, weight: number): void {
  beat.steps++;
  beat.at = t;
  beat.x = x;
  beat.weight = weight;
}

/**
 * one fixed step of a script at game time `t` (after the step): writes the beat. A walk's first footfall lands `every` s into its move,
 * so `next` counts down to it from the move's start (a reader may lead on it); a stop, a stamp, a half-step and a rumble are not walking.
 */
export function beatStep(s: BeatScript, r: BeatRun, beat: FootBeat, dt: number, t: number, easy: boolean): void {
  const every = beatEvery(s, easy);
  beat.every = every;
  if (r.ended) { beat.walking = false; beat.next = Infinity; return; }
  r.t += dt;
  // (a move that ends inside this step hands its left-over time to the next: the script never drifts against the game's clock)
  for (let guard = 0; guard < 8; guard++) {
    const m = s.moves[r.move];
    let over = -1;
    if ('steps' in m) {
      beat.walking = true;
      while (r.done < m.steps && r.t >= (r.done + 1) * every - 1e-9) {
        r.done++;
        r.print = Math.min(s.prints.length - 1, r.print + 1);
        land(beat, t, s.prints[r.print], 1);
      }
      beat.next = r.done < m.steps ? (r.done + 1) * every - r.t : Infinity;
      // (the walk's move ends on its last footfall: what follows, a stop or a stamp, counts from that landing)
      if (r.done >= m.steps) over = r.t - m.steps * every;
    } else {
      beat.walking = false;
      beat.next = Infinity;
      if ('stop' in m) { if (r.t >= m.stop - 1e-9) over = r.t - m.stop; } else {
        // (a landing of its own step: never in the step another move's footfall landed, so a reader sees each landing's own weight)
        if (guard > 0) return;
        if ('stamp' in m) land(beat, t, s.prints[r.print], 2);
        else if ('half' in m) land(beat, t, s.prints[r.print], 0.5);
        else beat.flashes++;
        over = r.t;
      }
    }
    if (over < 0) return;
    r.move++;
    r.t = Math.max(0, over);
    r.done = 0;
    if (r.move >= s.moves.length) {
      if (!s.loop) { r.ended = true; beat.walking = false; beat.next = Infinity; return; }
      r.move = 0;
      r.print = s.from ?? 0;
      // (round again: the beat starts over as a creature's does on its respawn; a reader takes the lower count as a re-sync)
      resetFootBeat(beat);
      beat.every = every;
    }
  }
}
