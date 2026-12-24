/**
 * THE BOTS AND WHAT GIVES WAY IN WORLD 7 (ENG-W6LIGHTS): two places no route can walk, by what the stage holds, with the thumb alone, as late as each bot's own is (chairSkill.ts Thumbs).
 *   a cracked stone in a ceiling (ceilingStone.ts 'c')   he stands under it, knocks with his head, goes aside while it comes down, gets up on it and through the hole; and the next storey the same.
 *                                                        One he comes to from above he stands on, and rides it down
 *   the last floor (faceStone.ts `hand`)                 the finger bends away under him; he leaves each tile as late as he dares, and the palm has him (after DIRECT-58's own hand, level76Hand.ts). He
 *                                                        KNOWS what to do: what a child does who runs straight on the first time is not counted here
 *   gaps under a low roof (beam.ts)                       the first time he hops as the bot does under an open sky, and bumps his head. Once he has fallen there he hops from the edge, and again as he
 *                                                        sees he comes short. (That one fall teaches him is mine, not measured; without it he falls there for ever)
 * One hook in firsttimer.ts pad().
 */
import type { Pad, RealPlay } from '../../src/game/realPlay.ts';
import type { Platform } from '../../src/game/types.ts';
import { CEIL, stoneLeft } from '../../src/game/ceilingStone.ts';
import { CRACK } from '../../src/game/crackTile.ts';
import { thickOf } from '../../src/game/beam.ts';
import type { BeamLaid } from '../../src/game/pieces/beamPiece.ts';
import type { CeilingPiece } from '../../src/game/pieces/ceilingPiece.ts';
import type { CrackPiece } from '../../src/game/pieces/crackPiece.ts';
import type { FacePiece } from '../../src/game/pieces/facePiece.ts';
import { rockBeside } from './roadView.ts';
import { Thumbs } from './chairSkill.ts';
import type { FirstTimer } from './firsttimer.ts';

export const KNOCK_SKILL = { on: true, /** a fall under a low roof teaches him (off: every crossing is his first) */ learns: true };
interface Bot { sim: RealPlay; seed: number; who: FirstTimer; e: { pieces?: ReadonlyArray<{ kind: string }> }; prog: { relocate(p: { x: number; y: number }, level?: boolean): void } }
/** in one place longer than this he is stuck, and the run's rescue clock runs (s) */
const STUCK = 20;
const to = (d: number, near: number): Pad => (Math.abs(d) < near ? {} : d > 0 ? { right: true } : { left: true });

class Knocker {
  private readonly rode = new Set<number>(); private readonly was: Array<string | undefined> = []; private over = 0;
  private jump = -1; private looked = 0; private key = '';
  constructor(private readonly r: RealPlay, private readonly C: CeilingPiece, private readonly look: number, beams: ReadonlySet<number>) { const solid = r.platforms.filter((q) => !beams.has(q.id)); this.shut = C.rows.map((q) => !!rockBeside(solid, q.laid.row)); }
  /** whether the way under each is shut, so that he has to go up */
  private readonly shut: boolean[];
  pad(): Pad | null {
    const p = this.r.p, rows = this.C.rows;
    // (one he trod on from above is a way down: he rides it, and has no business up there any more)
    rows.forEach((q, i) => { const st = q.stones[q.laid.row.stones.indexOf('c')]; if (st?.phase === 'breath' && this.was[i] !== 'breath' && p.y <= q.laid.row.y + 3) this.rode.add(i); this.was[i] = st?.phase; });
    // (the lowest storey over his head that has a cracked stone in it; in its hole he is already on his way up)
    const k = rows.map((q, i) => i).filter((i) => { const q = rows[i].laid.row, over = p.y - q.y; return !this.rode.has(i) && this.shut[i] && q.stones.includes('c') && over > 2 && over <= CEIL.reach + 6 && p.x > q.x - 10 && p.x < q.x + q.stones.length * CEIL.w + 10; }).sort((a, b) => rows[b].laid.row.y - rows[a].laid.row.y)[0];
    if (k === undefined) {
      this.jump = -1;
      // (up there, and the hole he made lies between him and the way on: over it)
      const w = rows.findIndex((q, i) => { const r = q.laid.row, c = r.stones.indexOf('c'); return this.shut[i] && c >= 0 && q.stones[c].phase === 'open' && Math.abs(p.y - r.y) < (this.over ? 200 : 3) && p.x > r.x - 20 && p.x < stoneLeft(r, c) + CEIL.w; });
      if (w < 0 || (this.over && p.grounded && this.over > 4)) { this.over = 0; if (w < 0) return null; }
      if (this.over) { this.over++; return { right: true, jump: true }; }
      if (!p.grounded) return null;
      const r = rows[w].laid.row, lip = stoneLeft(r, r.stones.indexOf('c')) - p.x;
      if (lip > 24) return { right: true };
      this.over = 1; return { right: true, press: true, jump: true };
    }
    this.over = 0;
    const row = rows[k].laid.row, i = row.stones.indexOf('c'), st = rows[k].stones[i], c = stoneLeft(row, i) + CEIL.w / 2, d = c - p.x, away = i < row.stones.length - 1 ? 1 : -1 /* (toward the way on, where there is stone to stand on) */, key = `${k} ${st.phase}`;
    if (key !== this.key) { this.key = key; this.looked = 0; this.jump = -1; }
    this.looked++;
    if (this.jump >= 0) this.jump++;
    if (this.jump > 1 && p.grounded) this.jump = -1;
    if (st.phase === 'shut') {
      if (this.jump >= 0) return { jump: true };
      if (Math.abs(d) >= 14 || !p.grounded) return to(d, 10);
      if (this.looked < this.look) return {};
      this.jump = 0; return { press: true, jump: true };
    }
    // (it comes down: he goes aside, under its neighbour)
    if (st.phase === 'breath' || (st.fall && !st.fall.lies)) return Math.abs(d) < CEIL.w - 8 ? (away > 0 ? { right: true } : { left: true }) : {};
    // (on to it, and up through the hole: a hop, a second at its top, to the side that still has stone)
    if (this.jump < 0) { if (Math.abs(d) >= 22 || !p.grounded) return to(d, 8); if (this.looked < this.look) return {}; this.jump = 0; return { press: true, jump: true }; }
    return { ...(this.jump > 12 ? (away > 0 ? { right: true } : { left: true }) : {}), ...(this.jump === 11 ? { press: true } : {}), jump: true };
  }
}

/** (what he means; how late his thumb is, to go and to stop, Thumbs adds) */
class Palmer {
  /** his thumb stays down: his leaf */
  get leaf(): boolean { return this.jumps > 1; }
  private on = -1; private since = 0; private go = 0; private dare = 0; private jumps = 0; private flick = 0; private trod = NaN; private n: number;
  constructor(private readonly r: RealPlay, private readonly F: FacePiece, private readonly k: number, private readonly tiles: readonly Platform[], private readonly late: number, seed: number) { this.n = (seed * 6007 + 17) % 2147483647; }
  private rnd() { this.n = (this.n * 48271) % 2147483647; return this.n / 2147483647; }
  pad(): Pad | null {
    const p = this.r.p, row = this.F.rows[this.k], plat = (id: number) => this.r.platforms.find((q) => q.id === id)!, finger = plat(row.ask), palm = plat(row.stone), a = finger.x, b = this.tiles[0].x, wide = this.tiles[0].width + 2, last = this.tiles.length - 1, end = b + (last + 1) * wide, floor = this.tiles[0].y, up = row.baseY - row.rise, on = this.r.standingOn, t = this.r.t;
    // (from a step before its edge till he is off the palm)
    if (p.x < a - 40 || p.x > end + 30 || p.y < up - 200) { this.on = -1; this.trod = NaN; return null; }
    if (on === palm.id || p.y < floor - 330) return { right: true };
    const i = this.tiles.findIndex((q) => q.id === on);
    if (i >= 0 && i !== this.on) { this.on = i; this.since = t; this.go = CRACK.hold * 0.62 + this.rnd() * this.late; this.dare = CRACK.hold - 0.3 + this.rnd() * this.late; this.jumps = 0; this.flick = 0; }
    if (on === finger.id && Number.isNaN(this.trod)) { this.trod = t; }
    if (p.x < a + 60 && i < 0) return p.x < a + 41 || (on === finger.id && t - this.trod > 0.1) ? { right: true } : {};
    const far = Math.min(end - 24, b + (Math.max(0, this.on) + 0.5) * wide - 14), pad: Pad = (i >= 0 && i < last && t - this.since > this.go) || p.x < far ? { right: true } : {};
    // (the floor goes from under the last one: up, up again, and his leaf)
    if (this.on === last && p.y > floor - 230 && palm.y > floor - 40) {
      this.flick += 1 / 30;
      if (this.jumps === 0 && t - this.since > this.dare) { pad.press = true; this.jumps = 1; this.flick = 0; } else if (this.jumps === 1 && this.flick > 0.3) { pad.press = true; this.jumps = 2; this.flick = 0; }
      if (this.jumps) pad.jump = true;
    }
    return pad;
  }
}

/** so much room under a roof and less, and a hop bumps his head on it (px over the floor) */
const LOW = 170;
class Ducker {
  fell = 0; private was = { x: 0, y: 0 }; private flies = -1; private second = false; private aim = 0; private n: number; private spot = '';
  constructor(private readonly r: RealPlay, private readonly B: ReadonlyArray<BeamLaid>, seed: number) { this.n = (seed * 9311 + 5) % 2147483647; }
  private rnd() { this.n = (this.n * 48271) % 2147483647; return this.n / 2147483647; }
  private roof(x: number, y: number): boolean { return this.B.some(({ row: q }) => { const under = q.y + thickOf(q); return x > q.x0 - 30 && x < q.x1 + 30 && y - under > 60 && y - under < LOW; }); }
  pad(): Pad | null {
    const p = this.r.p, w = this.was; this.was = { x: p.x, y: p.y };
    // (put back from under it: he has learned)
    if (Math.hypot(p.x - w.x, p.y - w.y) > 120 && this.B.some(({ row: q }) => w.x > q.x0 - 30 && w.x < q.x1 + 60 && w.y > q.y)) { if (KNOCK_SKILL.learns) this.fell++; this.flies = -1; }
    if (!this.fell) return null;
    const floors = this.r.platforms.filter((q) => !q.broken), on = floors.find((q) => q.id === this.r.standingOn);
    if (this.flies >= 0) {
      if (p.grounded && this.flies > 2) this.flies = -1;
      else {
        this.flies++;
        const y = this.y, over = floors.some((q) => Math.abs(q.y - y) < 2 && p.x > q.x - 30 && p.x < q.x + q.width + 10), to = floors.find((q) => q.id === this.to), d = to ? to.x + Math.min(40, to.width / 2) - p.x : 1;
        if (!this.second && !over && p.y > y - 8 && p.vy > -60) { this.second = true; return { right: true, press: true, jump: true }; }
        return { ...(d > 8 ? { right: true } : {}), jump: this.flies < 9 || this.second };
      }
    }
    if (!on || !p.grounded) return null;
    // (the floor ends before him, another goes on at its height, and the roof hangs over the gap)
    const lip = on.x + on.width, next = floors.filter((q) => Math.abs(q.y - on.y) < 2 && q.x > lip + 20 && q.x < lip + 200).sort((a, b) => a.x - b.x)[0];
    if (!next || !this.roof((lip + next.x) / 2, on.y) || floors.some((q) => q.id !== on.id && Math.abs(q.y - on.y) < 2 && q.x <= lip + 4 && q.x + q.width > lip + 4)) return null;
    if (this.spot !== `${on.id} ${this.fell}`) { this.spot = `${on.id} ${this.fell}`; this.aim = 14 + 16 * this.rnd(); }
    if (lip - p.x > this.aim) return { right: true };
    this.flies = 0; this.second = false; this.y = on.y; this.to = next.id;
    return { right: true, press: true, jump: true };
  }
  private y = 0; private to = -1;
}

interface Mind { ducks: Ducker | null; knocks: Knocker | null; palms: Palmer[]; thumbs: Thumbs; had: boolean; at: { x: number; y: number; n: number } }
const minds = new WeakMap<object, Mind>();
export function knockBotStep(bot: unknown): { pad: Pad; wait: true } | null {
  const b = bot as Bot;
  if (!KNOCK_SKILL.on) return null;
  let m = minds.get(b);
  if (!m) {
    const of = <T>(kind: string) => b.e.pieces?.find((q) => q.kind === kind) as unknown as T | undefined, C = of<CeilingPiece>('ceiling'), F = of<FacePiece>('face'), K = of<CrackPiece>('crack'), plat = (id: number) => b.sim.platforms.find((q) => q.id === id)!;
    // (the tiles beside a finger: at its own height, one after another)
    const beside = (ask: number): Platform[] => { const out: Platform[] = [], q = plat(ask); let x = q.x + q.width; for (const t of (K?.rows ?? []).map((c) => plat(c.tile)).filter((c) => Math.abs(c.y - q.y) < 2).sort((u, v) => u.x - v.x)) if (Math.abs(t.x - x) < 30) { out.push(t); x = t.x + t.width; } return out; };
    const beams = (b.sim.e as unknown as { currentStage: { beams?: BeamLaid[] } }).currentStage.beams;
    m = { ducks: beams?.length ? new Ducker(b.sim, beams, b.seed) : null, knocks: C?.rows.some((q) => q.laid.row.stones.includes('c')) ? new Knocker(b.sim, C, Math.round(b.who.stopReact * 30), new Set((beams ?? []).map((q) => q.id))) : null, palms: (F?.rows ?? []).flatMap((q, k) => { const t = q.hand ? beside(q.ask) : []; return t.length ? [new Palmer(b.sim, F!, k, t, b.who.stopReact, b.seed)] : []; }), thumbs: new Thumbs(b.who, b.seed + 77), had: false, at: { x: 0, y: 0, n: 0 } };
    minds.set(b, m);
  }
  let pad: Pad | null = m.knocks?.pad() ?? null;
  const low = m.ducks?.pad() ?? null; pad ??= low;
  for (const q of m.palms) pad ??= q.pad();
  const p = b.sim.p;
  if (!pad) { if (m.had && p.grounded) { m.had = false; b.prog.relocate(p, true); } return null; }
  m.had = true;
  if (Math.hypot(p.x - m.at.x, p.y - m.at.y) > 60) m.at = { x: p.x, y: p.y, n: 0 }; else m.at.n++;
  return m.at.n < STUCK * 30 ? { pad: m.thumbs.pad(pad, m.palms.some((q) => q.leaf)), wait: true } : null;
}
