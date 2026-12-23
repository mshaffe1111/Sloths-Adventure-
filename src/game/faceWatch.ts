/**
 * faceWatch — ONE PLAY OF THE FACE TOY, WRITTEN DOWN (ENG-W7FACE): for every ask, when he asked, how long he stayed where he asked, what
 * he did while the stone thought, when he got to the stone that answers and how long he waited there. It reads the stones' own runs each
 * frame and changes nothing. Read by the toy's page (components/FaceToySwitch.tsx), its hand (tools/difficulty/faceHand.ts) and tests.
 */
import type { FaceLaid, FaceRun } from './faceStone.ts';
import type { Platform, PlayerState } from './types.ts';

export interface Ask {
  row: number;
  /** game time of the ask, and the breath it was given (s) */
  t: number;
  breath: number;
  /** s from the ask till he was off the asking stone (null: he never left it before it had answered) */
  stayed: number | null;
  /** he was still standing on the asking stone when half the breath had gone (running across it takes about 0.5 s: that is not standing) */
  half: boolean;
  /** during the breath: he trod on it again, tapped (a punch or a kick), turned back the way he came */
  again: number;
  taps: number;
  back: boolean;
  /** s from the ask till he stood on the answering stone, and how long he then waited for it to move (null: it went without him) */
  there: number | null;
  waited: number | null;
  /** he rode it up */
  rode: boolean;
}
interface Seen { rows: readonly FaceLaid[]; runs: readonly FaceRun[] }

export class FaceWatch {
  readonly asks: Ask[] = [];
  /** the times he trod on an answering stone without asking, and the time he first moved */
  readonly peeks: Array<{ t: number; row: number }> = [];
  began: number | null = null;
  ended: number | null = null;
  private readonly open: Array<Ask | null> = [];
  private readonly was: Array<{ phase: string; blink: number; peek: number }> = [];
  private x0 = 0;
  private hitting = false;

  step(f: Seen, p: Pick<PlayerState, 'x' | 'vx' | 'grounded' | 'punching' | 'kicking'>, on: number, platforms: readonly Platform[], t: number) {
    if (this.began === null && Math.abs(p.vx) > 20) this.began = t;
    const hit = p.punching || p.kicking, tap = hit && !this.hitting;
    this.hitting = hit;
    f.rows.forEach((l, i) => {
      const r = f.runs[i], w = this.was[i] ?? (this.was[i] = { phase: 'shut', blink: 0, peek: 0 });
      if (r.phase === 'breath' && w.phase === 'shut') {
        this.open[i] = { row: i, t, breath: r.breath, stayed: null, half: false, again: 0, taps: 0, back: false, there: null, waited: null, rode: false };
        this.asks.push(this.open[i]!);
        this.x0 = p.x;
      }
      if (r.peek > w.peek) this.peeks.push({ t, row: i });
      const a = this.open[i];
      if (a) {
        const stone = platforms.find((q) => q.id === l.stone), ask = platforms.find((q) => q.id === l.ask);
        const off = !ask || p.x < ask.x - 19 || p.x > ask.x + ask.width + 19;
        if (r.phase === 'breath') {
          if (a.stayed === null && l.ask !== l.stone && off) a.stayed = t - a.t;
          if (!a.half && a.stayed === null && r.t >= r.breath / 2 && r.t - r.breath / 2 < 0.2 && Math.abs(p.vx) < 40) a.half = true;
          if (r.blink > w.blink) a.again++;
          if (tap) a.taps++;
          const way = stone && ask && stone !== ask ? Math.sign(stone.x - ask.x) : 1;
          if ((p.x - this.x0) * way < -80) a.back = true;
        }
        if (on === l.stone && a.there === null && (r.phase === 'breath' || r.phase === 'move')) a.there = t - a.t;
        if (r.phase === 'move' && w.phase === 'breath') a.waited = on === l.stone && a.there !== null ? t - a.t - a.there : null;
        // (off it a step early, on to the ledge as it comes level, is still a ride)
        if (r.phase === 'move' && on === l.stone && r.up > l.rise * 0.6) a.rode = true;
        if (r.phase === 'shut') this.open[i] = null;
      }
      w.phase = r.phase; w.blink = r.blink; w.peek = r.peek;
    });
  }

  /** the play in plain lines */
  say(names: readonly string[] = []): string[] {
    const s = (v: number | null) => (v === null ? '-' : `${v.toFixed(1)} s`), t0 = this.began ?? 0;
    return [
      ...this.asks.map((a) => {
        const self = a.there !== null && a.there < 0.05;
        return `${(a.t - t0).toFixed(1).padStart(5)} s  asked ${names[a.row] ?? `face ${a.row + 1}`} (breath ${a.breath} s): `
          + (self ? 'it lifts him itself' : `left the face after ${s(a.stayed)}${a.half ? ', STOOD THERE FOR HALF THE BREATH' : ''}; at its stone after ${s(a.there)}, waited there ${s(a.waited)}`)
          + `${a.again ? `; trod on it again ${a.again}x` : ''}${a.taps ? `; tapped ${a.taps}x` : ''}${a.back ? '; TURNED BACK' : ''}; ${a.rode ? 'rode it up' : 'it went without him'}`;
      }),
      ...this.peeks.map((k) => `${(k.t - t0).toFixed(1).padStart(5)} s  stood on ${names[k.row] ?? `face ${k.row + 1}`}'s stone without asking`),
      this.ended === null ? 'not finished' : `${(this.ended - t0).toFixed(1).padStart(5)} s  at the way out`,
    ];
  }
}
