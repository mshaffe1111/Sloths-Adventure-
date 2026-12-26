/**
 * 8-5 PLAYED WHOLE BY ITS BUILDER'S OWN HAND (ENG-W5F), in the bare engine: for whoever asks how long the level is (tools/inspect/wayHands.ts) and for whoever wants the level played (ENG-LIGHT). It goes up out of the
 * wood, kicks off her as a flower opens under her, walks her home, stands on the bud and bursts it, lets go at each light on the way she should, throws the jars and leaps as she comes, and pushes off on the slow wave.
 * All it sees is `late` s old; a flick is 0.1 to 0.25 s of the finger. The same by real touches on the page: tools/testlink/mothplay.mjs, which is what counts.
 *   npx tsx tools/difficulty/mothLevelHand.ts [--n 6] [--easy] [--who quick|typical] [--log]
 */
import '../../src/game/headlessDom.ts';
import { chairToy } from '../../src/game/direct/chairsToy.ts';
import type { DirectLayout, Setting } from '../../src/game/direct/lay.ts';
import { level85Layout } from '../../src/game/direct/level85.ts';
import { MOTH_PAINT_TOY } from '../../src/game/direct/mothHarness.ts';
import { budUnder, type Moth } from '../../src/game/moth.ts';
import type { AlongPiece } from '../../src/game/pieces/alongPiece.ts';
import type { MothFlyPiece } from '../../src/game/pieces/mothFlyPiece.ts';
import type { MothLightPiece } from '../../src/game/pieces/mothLightPiece.ts';
import type { MothMeetPiece } from '../../src/game/pieces/mothMeetPiece.ts';
import { MothPiece } from '../../src/game/pieces/mothPiece.ts';
import type { OneMothPiece } from '../../src/game/pieces/oneMothPiece.ts';
import { DT, type Pad, type RealPlay } from '../../src/game/realPlay.ts';

/** how late he is (s), how long he looks before he does something he could do at once (s), how far off he aims (px, and degrees of a round) */
export const HANDS85 = { quick: { late: 0.23, looks: 0.1, off: 26, deg: 24 }, typical: { late: 0.4, looks: 0.55, off: 44, deg: 40 } } as const;
type Dir = -1 | 0 | 1;
interface Seen { x: number; y: number; vx: number; mx: number; my: number; mvx: number; mode: string; mt: number; g: boolean; at: number; has: boolean; under: boolean; slow: boolean; round: number }

export class MothHand {
  private r: number;
  private press = 0;
  private held = 0;
  private dir: Dir = 0;
  private gap = 0;
  private t = 0;
  private readonly seen: Seen[] = [];
  /** his plan at this place: what he waits for (s), where he lets go */
  private due = -1;
  private aim = NaN;
  private err = 0;
  private leapt = false;
  private second = -1;
  private stuck = 0;
  constructor(private readonly sim: RealPlay, private readonly P: OneMothPiece, private readonly H: (typeof HANDS85)[keyof typeof HANDS85], seed: number) { this.r = seed * 7919 + 13; for (let i = 0; i < 5; i++) this.rnd(); }
  private rnd(): number { return (this.r = (Math.imul(this.r, 1664525) + 1013904223) >>> 0) / 4294967296; }
  private flick(d: Dir): Pad { if (this.gap > 0) return this.lean(d); this.press = 1; this.held = 0.1 + 0.15 * this.rnd(); this.dir = d; this.gap = 0.22; return { press: true, jump: true, ...this.lean(d) }; }
  private lean(d: Dir): Pad { return d > 0 ? { right: true } : d < 0 ? { left: true } : {}; }
  private see(): Seen {
    const p = this.sim.p, m = this.P.her(), L = this.P.light, F = this.P.flight;
    return { x: p.x, y: p.y, vx: p.vx, mx: m.x, my: m.y, mvx: m.vx, mode: m.mode, mt: m.t, g: !!p.grounded, at: this.P.at, has: this.P.carries() || !!this.P.on, under: L ? L.dark && L.has && budUnder(L.m) >= 0 : !!this.P.on && budUnder(m) >= 0, slow: !!F?.slow, round: L && !Number.isNaN(L.a) ? (Math.abs(L.a - Math.PI) * 180) / Math.PI : -1 };
  }
  /** what his thumb does this frame */
  pad(): Pad {
    this.t += DT; this.gap -= DT; const s = this.see(); this.seen.push(s); const o = this.seen[Math.max(0, this.seen.length - 1 - Math.round(this.H.late / DT))], P = this.P, leg = P.leg;
    // (put back, he stands while the old push lasts: he sees it, lifts, and pushes again)
    this.stuck = P.holdsHim() ? this.stuck + DT : 0; if (this.stuck > this.H.late) return {};
    if (this.held > 0) { this.held -= DT; return { jump: true, ...this.lean(this.dir) }; }
    if (P.stops() || (P.moon && P.moon.t >= 0 && !(leg as MothPiece).log.some((l) => (l.what as string) === 'home'))) return {};
    if (leg.kind === 'mothMeet') return this.wood(s, o, leg as MothMeetPiece);
    if (leg.kind === 'along') return this.along(s, o, leg as AlongPiece);
    if (leg.kind === 'mothLight') return this.light(s, o, leg as MothLightPiece);
    if (leg.kind === 'mothFly') return this.flight(s, o, leg as MothFlyPiece);
    // (where it is quiet: on, over the stump)
    if (leg.kind === 'mothQuiet' && s.g && this.sim.platforms.some((z) => !z.broken && z.height > 44 && z.height < 120 && z.y + z.height > s.y - 6 && z.y < s.y - 44 && z.x > s.x && z.x - s.x < 62)) return this.flick(1);
    if (leg instanceof MothPiece && !leg.moths[0].row.ends) return this.gaps(s, o, leg);
    return { right: true };
  }
  private bank(x: number) { return this.sim.platforms.filter((q) => !q.broken && q.height > 120 && x > q.x - 12 && x < q.x + q.width + 12).sort((a, b) => a.y - b.y)[0]; }
  private wood(s: Seen, o: Seen, q: MothMeetPiece): Pad {
    if (s.has) { if (this.due < 0) this.due = this.t + this.H.late + this.H.looks + 0.15 + 0.4 * this.rnd(); if (this.t > this.due) { this.due = -1; return this.flick(1); } return {}; }
    this.due = -1; const roof = q.row.meets!.roof;
    if (!s.g) { if (this.second > 0 && this.t > this.second) { this.second = -1; return this.flick(1); } return { right: true }; }
    this.second = -1; const up = s.y > roof + 20 ? this.sim.platforms.filter((z) => z.y < s.y - 20 && z.x + z.width > s.x + 20).sort((a, b) => b.y - a.y)[0] : undefined;
    if (up && s.x > up.x - 50 + 25 * this.rnd()) { if (s.y - up.y > 96) this.second = this.t + 0.33; return this.flick(1); }
    void o; return { right: true };
  }
  private gaps(s: Seen, o: Seen, q: MothPiece): Pad {
    const m = q.moths[0], b = m.row.buds, edge = this.bank(s.x), end = edge ? edge.x + edge.width : s.x, far = m.row.x1 + 40;
    if (q.stand) { if (this.due < 0) this.due = this.t + this.H.late + 0.25 + this.H.looks; if (this.t > this.due) { this.due = -1; return this.flick(0); } return {}; }
    if (m.mode === 'lifts') { const z = m.row.lift!.petals.find((k) => k.y < o.y - 60); this.due = -1; return z ? this.lean(z.x > o.mx ? 1 : -1) : {}; }
    if (s.g) { this.due = -1; this.err = (this.rnd() - 0.5) * this.H.off; const ready = o.mode === 'wait' || s.x > m.row.x1; if (ready && s.x > end - 36 - 12 * this.rnd() && s.x < m.row.x1) return this.flick(1); return ready || s.x < end - 60 ? { right: true } : {}; }
    if (q.on) {
      // (he looks where she will be as his flick comes; and which way she flies, once she has had enough)
      if (!o.has) { this.due = this.t + 0.1; return { right: true }; }
      const will = o.mx + o.mvx * this.H.late * 1.05 + this.err * 0.6, open = b.some((z, i) => !m.spent[i] && Math.abs(will - z.x) < (z.near ?? 42) * 0.75), sulks = !!m.row.enough && m.kicks + 1 >= m.row.enough && o.mvx < 0, stays = b.some((z, i) => z.stays && !m.spent[i] && o.under);
      if (this.t > this.due && !sulks && (open || stays || (!b.some((z, i) => !m.spent[i] && z.x > o.mx - 10) && o.mx > far - 250))) return this.flick(1);
      return { right: true };
    }
    const z = b[m.bud], left = b.some((k, i) => !m.spent[i] && k.x > s.x - 20);
    if (z?.shuts && (o.mode === 'drop' || o.mode === 'shut')) { const d = z.x + this.err * 0.5 - s.x - s.vx * 0.25; return this.lean(d > 14 ? 1 : d < -20 ? -1 : 0); }
    if ((!left && !z?.shuts && s.x > m.row.x1 - 260) || s.x > m.row.x1 || (m.bud < 0 && m.mode === 'drop' && s.x > m.row.x1 - 430)) return { right: true };
    const goes = z && (o.mode === 'drop' || o.mode === 'bud') ? z.on * 0.55 : o.mode === 'thrown' ? o.mvx * 0.25 : o.mvx * (this.H.late + 0.15), d = (z && o.mode === 'drop' ? z.x : o.mx) + goes + this.err - s.x - s.vx * 0.12;
    return this.lean(d > 14 ? 1 : d < -34 ? -1 : 0);
  }
  private along(s: Seen, o: Seen, q: AlongPiece): Pad {
    const m = q.m as Moth, last = this.sim.platforms.filter((z) => z.height > 120 && z.x > m.row.x).sort((a, b) => a.x - b.x)[1], here = this.bank(s.x);
    if (q.has === 'tows') return {};
    if (q.has === 'hangs') { if (last && s.x > last.x - 460) { if (o.has && o.mt > 1.3 - this.H.late * 0.5) return this.flick(1); } return { right: true }; }
    if (q.has === 'no' && s.g && last && s.x < last.x) { if (o.mode !== 'wait') return here && here.x + here.width - s.x > 90 && o.mx > s.x + 60 ? { right: true } : {}; const d = o.mx - s.x; if (Math.abs(d) < 20) return {}; const log = this.sim.platforms.find((z) => z.height <= 120 && Math.abs(z.y + z.height - s.y) < 8 && (d > 0 ? z.x - s.x > 0 && z.x - s.x < 50 : s.x - z.x - z.width > 0 && s.x - z.x - z.width < 50)); return log ? this.flick(d > 0 ? 1 : -1) : this.lean(d > 0 ? 1 : -1); }
    return { right: true };
  }
  private light(s: Seen, o: Seen, q: MothLightPiece): Pad {
    const L = q.lamps[q.at], here = this.bank(s.x), end = here ? here.x + here.width : s.x;
    if (q.dark && q.has) { this.aim = NaN; return o.under ? this.flick(1) : {}; }
    if (q.has) {
      if (Number.isNaN(this.aim)) this.aim = (L.jar ? 115 : L.dir === -1 ? 172 : q.lamps[q.at + 1]?.after ? 95 : 112) + (this.rnd() - 0.5) * this.H.deg + (this.H.looks > 0.3 && this.rnd() < this.H.looks ? 360 : 0);
      const will = o.round + (o.has && o.round >= 0 ? (360 / 2.2) * this.H.late : -999); return will >= this.aim ? ((this.aim = NaN), this.flick(1)) : {};
    }
    this.aim = NaN; const last = q.log[q.log.length - 1]?.what;
    if (L.jar && s.x < (L.until ?? L.x)) {
      const stand = L.foot ? L.x - 20 : end - 95;
      if (q.jar === 'paws' && s.g) { if (s.x < stand) return { right: true }; if (Math.abs(s.vx) > 20 || o.mode !== 'wait') return {}; this.leapt = false; return this.flick(0); }
      if (q.jar === 'flies' || q.jar === 'back') return {};
      if (q.jar === 'hooked') { if (s.g && !this.leapt && Math.abs(o.mx - o.x) < 165) { this.leapt = true; return this.flick(0); } return {}; }
      this.leapt = false; if (s.g && L.jar.x < s.x - 45) return { left: true };
    }
    if (!s.g && (last === 'after' || last === 'flower')) return {};
    return { right: true };
  }
  private flight(s: Seen, o: Seen, q: MothFlyPiece): Pad {
    if (q.has) { if (this.due < 0 && o.slow) this.due = this.t + 0.35 + 0.35 * this.rnd() + this.H.looks * 0.5; if (this.due >= 0 && this.t > this.due) { this.due = -1; return this.flick(1); } return {}; }
    this.due = -1; if (!s.g) return { right: true }; const d = q.row.fly!.x - s.x; return Math.abs(d) > 24 ? this.lean(d > 0 ? 1 : -1) : {};
  }
}
export interface Played85 { out: boolean; at: string; t: number; log: ReadonlyArray<{ t: number; what: string; x: number; y: number }>; falls: number; stars: number }
export function playMothLevel(s: Setting, who: keyof typeof HANDS85, seed = 1, lay: (z: Setting) => DirectLayout = level85Layout, look?: (sim: RealPlay, P: OneMothPiece) => void): Played85 {
  const sim = chairToy(MOTH_PAINT_TOY, lay, s), P = (sim.e.pieces as Array<{ kind: string }>).find((q) => q.kind === 'moth') as unknown as OneMothPiece, h = new MothHand(sim, P, HANDS85[who], seed), e = sim.e as unknown as { exitOn: boolean; exitTotemReached?: boolean; isGameOver: boolean };
  let f = 0; const over = () => e.exitOn || !!e.exitTotemReached; for (; f < 420 * 30 && !over() && !e.isGameOver; f++) { sim.frame(h.pad()); look?.(sim, P); }
  return { out: over(), at: `${P.leg.kind} ${P.at}, x ${Math.round(sim.p.x)}, y ${Math.round(sim.p.y)}, she ${P.her().mode}`, t: f / 30, log: P.log, falls: P.log.filter((l) => l.what === 'fell' || l.what === 'miss').length, stars: P.got.flat().filter((z) => z > 0).length };
}
if (process.argv[1]?.endsWith('mothLevelHand.ts')) {
  const a = process.argv, n = Number(a[a.indexOf('--n') + 1]) || 6, set: Setting = a.includes('--easy') ? 'easy' : 'normal';
  for (const who of (a.includes('--who') ? [a[a.indexOf('--who') + 1]] : ['quick', 'typical']) as Array<keyof typeof HANDS85>) for (let k = 1; k <= n; k++) { const q = playMothLevel(set, who, k); console.log(`${who} ${set} seed ${k}: ${q.out ? 'at the door' : `NOT (${q.at})`} ${q.t.toFixed(1)} s, falls ${q.falls}, petals ${q.stars}`); if (a.includes('--log')) console.log(q.log.map((l) => `${l.what} ${l.t.toFixed(1)} ${Math.round(l.x)}`).join(' | ')); }
}
