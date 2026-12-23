/**
 * sentryWatch — ONE PLAY OF THE SENTRY TOY WRITTEN DOWN (ENG-W7SENTRY): every knock, how many stripes off the sentry was, and what came of it; how often he was
 * taken back; and the question the toy asks: did he ever STAND and let him come nearer, and how long. It reads the piece each frame and changes nothing.
 */
import type { SentryPiece } from './pieces/sentryPiece.ts';
import { SENTRY } from './sentryWalk.ts';

const s1 = (n: number) => `${n.toFixed(1)} s`;
export class SentryWatch {
  began: number | null = null;
  ended: number | null = null;
  /** he stood still while one who walks came nearer, inside five stripes: all told, the longest, how often (over half a second); and he ran, all told */
  stood = 0; longest = 0; times = 0; ran = 0;
  private now = 0;
  step(k: SentryPiece, p: { x: number; vx: number }, t: number, dt: number) {
    if (this.began === null) { if (Math.abs(p.vx) > 20) this.began = t; else return; }
    const near = k.halls.some((h) => h.who.some((s) => s.phase === 'walks' && Math.abs(s.x - p.x) < 5 * SENTRY.stripe && (p.x - s.x) * s.dir > 0));
    if (Math.abs(p.vx) > 60) this.ran += dt;
    if (near && Math.abs(p.vx) < 20 && !k.caught) { this.stood += dt; this.now += dt; this.longest = Math.max(this.longest, this.now); if (this.now >= 0.5 && this.now - dt < 0.5) this.times++; } else this.now = 0;
  }
  say(k: SentryPiece): string[] {
    const t0 = this.began ?? 0, out: string[] = [], at = (t: number) => s1(t - t0), n = (w: string) => k.log.filter((q) => q.what === w).length;
    out.push(this.ended !== null ? `out behind him in ${at(this.ended)}` : 'not to the end');
    out.push(`stood and let him come: ${this.times} times, ${s1(this.stood)} in all, the longest ${s1(this.longest)}; ran ${s1(this.ran)}`);
    out.push(`${n('knock')} knocks, ${n('in')} in the floor, over the hat ${n('over the hat')}, taken back ${n('has him')}`);
    k.log.forEach((q, i) => {
      if (q.what === 'knock') {
        const rest = k.log.slice(i + 1), end = rest.find((r) => ['in', 'shut', 'has him'].includes(r.what)), heard = rest.find((r) => r.t - q.t < 0.1 && (r.what === 'heard' || r.what === 'blink'))?.what;
        const far = Math.abs(q.at) > 1e8 ? 'nobody about' : `${(Math.abs(q.at - (rest.find((r) => r.what === 'heard')?.at ?? q.at)) / SENTRY.stripe).toFixed(1)} stripes off`;
        if (heard === 'heard') out.push(`${at(q.t)} knocked, he was ${far}: ${end ? (end.what === 'in' ? `in after ${s1(end.t - q.t)}` : end.what === 'shut' ? 'it shut again' : 'he had him first') : 'still open'}`);
      } else if (q.what === 'has him') out.push(`${at(q.t)} taken back from x ${q.x}`);
      else if (q.what === 'over the hat') out.push(`${at(q.t)} over the hat`);
    });
    return out;
  }
}
