/**
 * sleepWatch — ONE PLAY OF THE SLEEP TOY, WRITTEN DOWN (ENG-W8SLEEP): for every bloom, when he was READY, when each finger lifted, how long
 * the count ran and how often a thumb came back down first, how far up the ladder it went, and how he fell asleep. It reads the piece's
 * own log and the glass each frame and changes nothing. Read by the toy's page (toy/SleepToyApp.tsx) and tests.
 */
import type { SleepPiece } from './pieces/sleepPiece.ts';
import type { Glass, SleepRun } from './sleepBloom.ts';

export interface BloomPlay {
  row: number;
  /** first READY by it, and the last time no finger was left (game s): the count he slept by */
  ready: number;
  off: number | null;
  /** fingers down when he came to it, and each lift: s after READY, and the fingers left */
  fingers: number;
  lifts: Array<{ at: number; left: number }>;
  /** the counts a thumb ended (s each) */
  back: number[];
  /** the furthest on the ladder (s of a resting finger) and whether the line was said */
  ladder: number;
  line: boolean;
  asleep: number | null;
  by: SleepRun['by'];
  /** s in the black before a finger came down */
  black: number | null;
  awake: number | null;
  /** times he came to stand by it */
  visits: number;
}

export class SleepWatch {
  readonly plays: BloomPlay[] = [];
  began: number | null = null;
  ended: number | null = null;
  falls = 0;
  /** by row: times its lights went back with him (he may never have stood by the bloom) */
  readonly shown: Record<number, number> = {};
  private seen = 0;
  private was = 0;
  private count = 0;

  step(piece: Pick<SleepPiece, 'log' | 'runs'>, g: Pick<Glass, 'fingers'>, t: number, moving: boolean) {
    if (this.began === null && moving) this.began = t;
    for (; this.seen < piece.log.length; this.seen++) {
      const e = piece.log[this.seen];
      if (e.what === 'guide') { this.shown[e.row] = (this.shown[e.row] ?? 0) + 1; continue; }
      const b = this.plays.find((q) => q.row === e.row);
      if (e.what === 'near') {
        if (b) b.visits++;
        else this.plays.push({ row: e.row, ready: e.t, off: null, fingers: g.fingers, lifts: [], back: [], ladder: 0, line: false, asleep: null, by: null, black: null, awake: null, visits: 1 });
        continue;
      }
      if (!b) continue;
      if (e.what === 'open') b.off = e.t;
      else if (e.what === 'touched') b.back.push(this.count);
      else if (e.what === 'line') b.line = true;
      else if (e.what === 'asleep') { b.asleep = e.t; b.by = piece.runs[e.row].by; }
      else if (e.what === 'start') b.black = e.t - (b.asleep ?? e.t);
      else if (e.what === 'awake') b.awake = e.t;
    }
    const now = this.plays.find((q) => piece.runs[q.row].ready && q.asleep === null);
    if (now) {
      if (g.fingers < this.was) now.lifts.push({ at: t - now.ready, left: g.fingers });
      now.ladder = Math.max(now.ladder, piece.runs[now.row].rest);
      this.count = piece.runs[now.row].count || this.count;
    }
    this.was = g.fingers;
  }

  /** the play in plain lines */
  say(): string[] {
    const t0 = this.began ?? 0, s = (v: number) => `${v.toFixed(1)} s`;
    return [
      ...this.plays.map((b) => `${(b.ready - t0).toFixed(1).padStart(5)} s  stood by bloom ${b.row + 1}${b.visits > 1 ? ` (${b.visits} times)` : ''}: `
        + `${b.fingers} finger${b.fingers === 1 ? '' : 's'} down; ${b.lifts.length ? `lifted ${b.lifts.map((l) => `after ${s(l.at)} (${l.left} left)`).join(', ')}; ` : ''}`
        + (b.off === null ? 'NEVER LET GO' : `both off after ${s(b.off - b.ready)}`)
        + `${b.back.length ? `; A THUMB CAME BACK ${b.back.length}x, after ${b.back.map(s).join(', ')}` : ''}${b.ladder > 2 ? `; a thumb rested ${s(b.ladder)}` : ''}${b.line ? '; NEEDED THE WORDS' : ''}; `
        + (b.asleep === null ? 'did not sleep' : `asleep after ${s(b.asleep - b.ready)}${b.by === 'rest' ? ' BY THE RESTING THUMB' : ''}, ${b.black === null ? 'still in the black' : `${s(b.black)} in the black`}`)),
      ...(this.plays.length > 1 && this.plays[0].asleep !== null && this.plays[1].asleep !== null
        ? [`bloom 2 took ${Math.round((100 * (this.plays[1].asleep - this.plays[1].ready)) / (this.plays[0].asleep - this.plays[0].ready))} in 100 of bloom 1's time (under 50 is what we hope for)`] : []),
      ...Object.entries(this.shown).map(([row, n]) => `down in gap ${Number(row) + 1} for 3 s or more, and the lights showed him back: ${n}x`),
      this.ended === null ? 'not finished' : `${(this.ended - t0).toFixed(1).padStart(5)} s  at the way out`,
    ];
  }
}
