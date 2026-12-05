/**
 * footBeat — a beat a piece is HANDED that is not a fixed cycle: a creature's footfalls (W3-KIT K3/K5; 3-3.md "the threads swing on
 * every footfall and hang dead still in a stop"). The walker writes it, anything that moves on its steps reads it, and neither imports
 * the other: both ask here for the one live beat of a stage by its name (the name comes from the stage's data).
 *
 *   the WRITER (a pacing creature):  const beat = footBeat(stage, name);  resetFootBeat(beat) in its start and its respawn;
 *                                    on the fixed step a foot LANDS: beat.steps++, beat.at = host.t;  on a rumble: beat.flashes++
 *   a READER (a thread, a frog):     const beat = footBeat(stage, name);  it acts on each step it has not seen yet (`steps` went up);
 *                                    a count that went DOWN is a writer's reset: the reader takes the new count and does nothing
 *
 * Pure (no canvas, no engine); nothing here knows a stage, a creature or a reader.
 */

export interface FootBeat {
  /** footfalls so far: up by one on the fixed step a foot lands, never in a stop */
  steps: number;
  /** the game time of the last footfall (s; -Infinity before the first) */
  at: number;
  /** rumbles so far (a spared miss, 3-3.md beat 3: "it only rumbles and the threads flash"): a reader flashes on each new one */
  flashes: number;
}

const BOARD = new WeakMap<object, Map<string, FootBeat>>();

/** the stage's one live beat of this name (made on the first ask: writer and readers get the same object, whoever asks first) */
export function footBeat(stage: object, name: string): FootBeat {
  let m = BOARD.get(stage);
  if (!m) BOARD.set(stage, (m = new Map()));
  let b = m.get(name);
  if (!b) m.set(name, (b = { steps: 0, at: -Infinity, flashes: 0 }));
  return b;
}

/** the writer's start and respawn: no footfall yet */
export function resetFootBeat(b: FootBeat): void {
  b.steps = 0;
  b.at = -Infinity;
  b.flashes = 0;
}

/**
 * A reader's place on a beat: how many steps and flashes it has acted on. `take` returns how many NEW ones there are since the last
 * take (0 after a writer's reset: a count that went down is taken as it stands), so a reader never swings for a step it already swung on.
 */
export class BeatReader {
  private steps: number;
  private flashes: number;
  constructor(private readonly beat: FootBeat) {
    this.steps = beat.steps;
    this.flashes = beat.flashes;
  }

  takeSteps(): number {
    const n = this.beat.steps - this.steps;
    this.steps = this.beat.steps;
    return n > 0 ? n : 0;
  }

  takeFlashes(): number {
    const n = this.beat.flashes - this.flashes;
    this.flashes = this.beat.flashes;
    return n > 0 ? n : 0;
  }
}
