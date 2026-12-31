/**
 * WHO STANDS THERE AND DOES NOTHING HEARS IT AGAIN (the lead, 12-31: at seven levels Dot said her help once to three times, and then nothing for four minutes).
 * One rule for every thing that helps: a line of HELP (PieceHost.help, a kit's stuck help) was said and he has not moved from the spot since: the same words again every `every` seconds, a way shown to who has lost his
 * (LostLine.way) every `way`; until he has gone, or it is done (passTip, helped, a cleared line), or a newer help line takes its place. A thing that says it again by itself goes first: each time it does, the count begins anew, and one that takes longer about it than `every` says so (LostLine.pace: 9-9's gates, 25 s; two counts ran side by side there and he heard it twice in five seconds).
 * Never over anything: while a card stands, a talk, a look round or a scripted moment holds the picture (`busy`), it waits, and `rests` more after that. A guardian's fight has its own help (guardian.ts): the engine asks nothing
 * here then. Pure: the engine hands in his place and the step.
 */
export const AGAIN = { every: 20, way: 40, /** still the same spot, with his thumb at work (px, across and up or down) */ spot: 120, /** ... and with no thumb on the glass since it was said: knocked back by an ember (9-3) or shaken off a leaf (8-1) he has not gone on */ carried: 600, /** away from it so long he has gone, not hopped (s) */ gone: 1, /** after a card or a talk (s) */ rests: 3, /** who says it again by himself after `every` goes first (s) */ lets: 0.2 } as const;
interface Help<O> { text: string; o: O; about: readonly string[]; wait: number; x: number; y: number; n: number }
export class SaidAgain<O> {
  private line: Help<O> | null = null;
  private t = 0;
  private away = 0;
  private rest = 0;
  private acted = false;
  /** a line of help goes out to him, at (x, y) */
  told(text: string, o: O, about: readonly string[], way: boolean, /** whoever sends it will say it again by himself after so long (s); 0: he will not, or no later than the rule */ pace: number, x: number, y: number): void { this.line = { text, o, about, wait: Math.max(way ? AGAIN.way : AGAIN.every, pace) + AGAIN.lets, x, y, n: 0 }; this.t = this.away = 0; this.acted = false; }
  /** these words' moment has passed; none named: every line's */
  over(text?: string): void { if (text === undefined || this.line?.text === text) this.line = null; }
  /** what it is about is done */
  closes(about: string): void { if (this.line?.about.includes(about)) this.line = null; }
  /** one step of play, him at (x, y), a thumb on the glass or not: the line to say again now (the `n`th time), or none */
  step(dt: number, x: number, y: number, thumb: boolean, busy: boolean): { text: string; o: O; n: number } | null {
    const l = this.line; if (!l) return null;
    this.acted ||= thumb; const far = this.acted ? AGAIN.spot : AGAIN.carried;
    this.away = Math.abs(x - l.x) > far || Math.abs(y - l.y) > far ? this.away + dt : 0;
    if (this.away > AGAIN.gone) { this.line = null; return null; }
    this.t += dt; this.rest = busy ? AGAIN.rests : Math.max(0, this.rest - dt);
    if (this.t < l.wait || this.rest > 0 || this.away > 0) return null;
    this.t = 0; l.n++; return l;
  }
}
