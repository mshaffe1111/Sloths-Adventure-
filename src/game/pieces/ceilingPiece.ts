/**
 * pieces/ceilingPiece — CEILINGS THAT STOP HIS HEAD (ceilingStone.ts has the rules; direct/lay.ts Beat.ceilings lays them; ENG-W6LIGHTS) on the piece hook. A face stone hears a knock or a tread
 * and opens a breath later; opened, it stays so for the whole stage, a lost life and a flag too: nothing he has opened is ever asked of him again. It never hurts him, and names no stage.
 */
import { sound } from '../audio.ts';
import type { PieceHost, PieceKind, PieceLayer, StagePiece } from '../stagePiece.types.ts';
import type { GeneratedStage } from '../stageGenerator.ts';
import type { Collectible, Platform } from '../types.ts';
import { breathNow } from '../faceStone.ts';
import { CEIL, holdHim, isShut, kindsOf, newPaws, newStone, pawsOn, fallWide, stepFall, stepStone, stoneLeft, type CeilingEvent, type CeilingRow, type CeilingStone, type Paws } from '../ceilingStone.ts';
import { drawCeiling, drawFallen, drawLid } from '../ceilingArt.ts';
import { drawCollectible } from '../vectorArt.ts';

/** a row as the stage holds it: each stone's middle and its two rims, as platforms */
export interface CeilingLaid { row: CeilingRow; ids: Array<{ mid: number; rims: [number, number] }>; /** the petals on it, by id, and on which stone */ petals: Array<{ id: number; on: number }> }
type Put = (p: { x: number; y: number; width: number; height: number }) => number;
/** how high over the stone its petal lies (px) */
const PETAL_OVER = 22;
export function layCeiling(r: CeilingRow, put: Put, petal: (x: number, y: number) => number): CeilingLaid {
  const rim = (CEIL.w - CEIL.hole) / 2, one = (x: number, width: number) => put({ x, y: r.y, width, height: CEIL.thick });
  return { row: r, ids: kindsOf(r).map((_, i) => { const x = stoneLeft(r, i); return { mid: one(x + rim, CEIL.hole), rims: [one(x, rim), one(x + CEIL.w - rim, rim)] }; }), petals: (r.petals ?? []).map((on) => ({ id: petal(stoneLeft(r, on) + CEIL.w / 2, r.y - PETAL_OVER), on })) };
}
/** the moments a line may wait on */
export const CEILING_MOMENTS = { bump: 'ceiling:bump', knock: 'ceiling:knock', open: 'ceiling:open', cracks: 'ceiling:cracks', falls: 'ceiling:falls', lies: 'ceiling:lies' } as const;

export class CeilingPiece implements StagePiece {
  readonly kind = 'ceiling';
  readonly layers: readonly PieceLayer[] = ['world'];
  readonly rows: Array<{ laid: CeilingLaid; stones: CeilingStone[]; mids: Platform[]; ids: Map<number, number>; /** another ceiling low over it, stone by stone; floor beyond its ends */ low: boolean[]; ends: [boolean, boolean]; paws: Paws; rims: Platform[][]; petals: Array<{ it: Collectible; on: number; taken: boolean; free: boolean }> }>;
  readonly log: Array<{ t: number; row: number; stone: number; what: Exclude<CeilingEvent, null> }> = [];
  private was: { x: number; y: number } | null = null;
  /** the stone his head came up at since the last step */
  private knocked: { row: number; stone: number } | null = null;
  /** how high the floor was that he last stood on, and this step's length */
  private stood = -Infinity;
  private dt = 1 / 30;
  /** which side he is being pushed to from under a cracked stone, or 0 */
  private aside = 0;
  /** the stone he stands on, row and place, so a tread is once */
  private on = '';

  private readonly at: GeneratedStage['config'];
  private readonly shown = {} as Collectible;

  constructor(stage: GeneratedStage) {
    this.at = stage.config;
    const by = (id: number) => stage.platforms.find((q) => q.id === id) as Platform;
    const all = stage.ceilings ?? [], over = (r: CeilingRow, x: number) => all.some(({ row: q }) => q.y < r.y && r.y - q.y < CEIL.high && x > q.x && x < q.x + q.stones.length * CEIL.w);
    // (floor to stand on beyond an end, and no wall standing on it)
    const at = (x: number, ok: (q: Platform) => boolean) => stage.platforms.some((q) => !q.broken && x > q.x && x < q.x + q.width && ok(q));
    const floorAt = (r: CeilingRow, x: number) => at(x, (q) => Math.abs(q.y - r.y) < 6) && !at(x, (q) => q.y < r.y - 6 && q.y + q.height > r.y - CEIL.tall);
    this.rows = all.map((laid) => ({ laid, stones: kindsOf(laid.row).map(newStone), mids: laid.ids.map((q) => by(q.mid)), ids: new Map(laid.ids.flatMap((q, i) => [q.mid, ...q.rims].map((id) => [id, i] as const))),
      low: kindsOf(laid.row).map((_, i) => over(laid.row, stoneLeft(laid.row, i) + CEIL.w / 2)), ends: [floorAt(laid.row, laid.row.x - 12), floorAt(laid.row, stoneLeft(laid.row, laid.row.stones.length) + 12)], paws: newPaws(),
      rims: laid.ids.map((q) => q.rims.map(by)), petals: laid.petals.flatMap((q) => { const it = stage.collectibles.find((k) => k.id === q.id); return it ? [{ it, on: q.on, taken: false, free: false }] : []; }) }));
    this.place();
  }
  private place() {
    for (const r of this.rows) r.mids.forEach((q, i) => {
      const s = r.stones[i], f = s.fall;
      q.broken = !isShut(s) && !f;
      if (s.kind !== 'c') return;
      for (const k of r.rims[i]) k.broken = !isShut(s);
      if (f) Object.assign(q, { x: stoneLeft(r.laid.row, i) + (CEIL.w - fallWide(s)) / 2, width: fallWide(s), y: f.y });
    });
  }
  /** the top of the first floor under (x, y) */
  private floorUnder(host: PieceHost, x: number, y: number): number { let best = Infinity; for (const q of host.platforms) if (!q.broken && x > q.x && x < q.x + q.width && q.y > y + 1 && q.y < best) best = q.y; return best; }
  /** cracked stones on their way down, he on one or under one, and their petals */
  private falling(dt: number, host: PieceHost) {
    const p = host.player;
    for (const [k, r] of this.rows.entries()) {
      const f = r.laid.row;
      r.stones.forEach((s, i) => {
        if (!s.fall || s.fall.lies) return;
        const mid = stoneLeft(f, i) + CEIL.w / 2, rides = host.standingOnId === r.laid.ids[i].mid && p.grounded, under = !rides && Math.abs(p.x - mid) < CEIL.falls / 2 + CEIL.half && p.y > s.fall.y + CEIL.thick;
        const lies = stepFall(s, dt, under ? p.y - CEIL.tall - CEIL.thick : Infinity);
        if (rides) { p.y = s.fall.y; p.vy = 0; }
        if (lies) { this.log.push({ t: host.t, row: k, stone: i, what: 'lies' }); sound.playRockFalls(); host.shake(0.25); host.moment?.(CEILING_MOMENTS.lies); }
      });
      for (const q of r.petals) {
        const s = r.stones[q.on], y = (s.fall?.y ?? f.y) - PETAL_OVER;
        if (q.free && q.it.collected) q.taken = true;
        q.it.y = y;
        if (q.taken) continue;
        // (through the stone he cannot have it: once it has come down, or he is up there himself)
        q.free = !!s.fall || p.y < f.y + 6;
        q.it.collected = !q.free;
      }
    }
  }

  step(dt: number, host: PieceHost) {
    const p = host.player, breath = breathNow(host.easy);
    let on = '';
    this.rows.forEach((r, k) => {
      const f = r.laid.row, knocked = this.knocked?.row === k ? this.knocked.stone : -1;
      let trod = -1;
      // (he treads on it: the one under his middle)
      if (p.grounded && r.ids.has(host.standingOnId)) { const i = Math.max(0, Math.min(r.stones.length - 1, Math.floor((p.x - f.x) / CEIL.w))); on = `${k}:${i}`; if (on !== this.on) trod = i; }
      r.stones.forEach((s, i) => {
        const ev = stepStone(s, dt, i === knocked ? 'knock' : i === trod ? 'tread' : null, breath);
        if (!ev) return;
        this.log.push({ t: host.t, row: k, stone: i, what: ev });
        if (ev === 'heard' || ev === 'blink') { sound.playStoneHears(); if (ev === 'heard') host.moment?.(CEILING_MOMENTS.knock); }
        else if (ev === 'bump') { sound.playKnock(); host.moment?.(CEILING_MOMENTS.bump); }
        else if (ev === 'cracks') { sound.playKnock(); sound.playRockWarn(); host.shake(0.1); host.moment?.(CEILING_MOMENTS.cracks); }
        else if (ev === 'falls') { const x = stoneLeft(f, i) + CEIL.w / 2; s.fall = { y: f.y, v: 0, to: this.floorUnder(host, x, f.y), lies: false }; host.moment?.(CEILING_MOMENTS.falls); }
        else { sound.playStoneMoves(0.55); host.shake(0.12); host.moment?.(CEILING_MOMENTS.open); }
      });
    });
    this.falling(dt, host);
    this.on = on;
    if (p.grounded) { this.stood = p.y; for (const r of this.rows) r.paws = newPaws(); }
    this.dt = dt;
    this.knocked = null;
    // (where the last step left him, floors read and all: he moves after this)
    this.was = { x: p.x, y: p.y };
    this.place();
  }
  /** he has moved: out of the stone with him. (Set down somewhere else since the last step, he came from nowhere: he is where he is) */
  rock(host: PieceHost) {
    const p = host.player, far = !this.was || Math.hypot(p.x - this.was.x, p.y - this.was.y) > 80, was = far ? { x: p.x, y: p.y } : this.was!;
    if (!p.climbing && !p.hanging && !p.isVineSwinging) this.rows.forEach((r, k) => {
      const f = r.laid.row;
      if (p.x < f.x - 40 || p.x > f.x + r.stones.length * CEIL.w + 40) return;
      // (he came up from the floor under it: the hole's edge first)
      const up = this.stood > f.y + CEIL.thick && this.stood <= f.y + CEIL.reach && !far ? pawsOn(f, r.stones, p, was, r.paws, this.dt, { steer: host.steer ?? 0, low: r.low[Math.floor((p.x - f.x) / CEIL.w)] ?? false, ends: r.ends }) : null;
      if (up) { p.x = up.x; p.y = up.y; p.vx = up.vx; p.vy = up.vy; if (r.paws.to !== null || up.y > f.y) return; }
      if (this.beside(r, host, was)) return;
      const q = holdHim(f, r.stones, p, was);
      if (!q) return;
      p.x = q.x; p.y = q.y; p.vx = q.vx; p.vy = q.vy;
      if (q.knocked < 0) return;
      // (two rows side by side: the stone over his middle, whichever row it is of)
      const own = this.rows.findIndex((o) => o.laid.row.y === f.y && p.x >= o.laid.row.x && p.x < o.laid.row.x + o.stones.length * CEIL.w);
      this.knocked = own < 0 ? { row: k, stone: q.knocked } : { row: own, stone: Math.floor((p.x - this.rows[own].laid.row.x) / CEIL.w) };
    });
  }
  /** a cracked stone that has come down, or is coming: pushed aside from under it; and lying, it is a step: walking at it he is up on it */
  private beside(r: CeilingPiece['rows'][number], host: PieceHost, was: { x: number; y: number }): boolean {
    const p = host.player, f = r.laid.row;
    let under = false;
    for (const [i, s] of r.stones.entries()) {
      if (!s.fall) continue;
      const mid = stoneLeft(f, i) + CEIL.w / 2, top = s.fall.y, half = fallWide(s) / 2, room = half + CEIL.half;
      if (!s.fall.lies && Math.abs(p.x - mid) < room && p.y > top + 4 && p.y - CEIL.tall < top + CEIL.thick + 40) {
        under = true;
        // (to the side he is on, if there is room for him there)
        const free = (d: number) => !host.platforms.some((q) => !q.broken && q.height >= 50 && mid + d * (room + CEIL.half) > q.x && mid + d * room - d * CEIL.half < q.x + q.width && p.y > q.y + 4 && p.y - 60 < q.y + q.height);
        if (!this.aside) { const d = p.x < mid ? -1 : 1; this.aside = free(d) || !free(-d) ? d : -d; }
        const to = mid + this.aside * (room + 1), go = CEIL.haul * this.dt;
        p.x = Math.abs(to - was.x) <= go ? to : was.x + Math.sign(to - was.x) * go; p.vx = 0;
        // (his head stays under it: no hop goes up into it)
        if (p.vy < 0 && was.y > top + CEIL.thick) { p.y = Math.max(p.y, Math.min(was.y, top + CEIL.thick + CEIL.tall)); p.vy = 0; }
      } else if (s.fall.lies && Math.abs(p.x - mid) < half && p.y > top + 0.5 && p.y <= top + CEIL.thick + CEIL.up && p.vy >= 0) { p.y = Math.max(top, was.y - CEIL.up); p.vy = 0; if (p.y > top) return true; }
    }
    if (!under) this.aside = 0;
    return under;
  }
  /** put back: what is open stays open; one that was drawing its breath opens all the same */
  respawn() { this.was = null; this.on = ''; this.stood = -Infinity; this.aside = 0; this.place(); }

  draw(ctx: CanvasRenderingContext2D, _layer: PieceLayer, host: PieceHost) {
    const v = host.view, x0 = v.x - 60, x1 = v.x + v.w / v.zoom + 60, y0 = v.y - 160, y1 = v.y + v.h / v.zoom + 60, breath = breathNow(host.easy);
    for (const r of this.rows) {
      const f = r.laid.row;
      if (f.x > x1 || f.x + r.stones.length * CEIL.w < x0 || f.y < y0 || f.y > y1) continue;
      r.stones.forEach((s, i) => { if (s.kind === 'F' && !isShut(s)) drawLid(ctx, stoneLeft(f, i), f.y, s, host.player); });
      drawCeiling(ctx, f, r.stones, breath, host.player);
      r.stones.forEach((s, i) => { if (s.fall) drawFallen(ctx, stoneLeft(f, i), s); });
      for (const q of r.petals) if (!q.taken && !q.free) drawCollectible(ctx, Object.assign(this.shown, q.it, { collected: false }), host.t, this.at.worldIndex, this.at.miniIndex); // [ENG-W6MUD] the petal every level has; free, the engine draws it
    }
  }
}
export const CEILING_PIECE: PieceKind = { id: 'ceiling', start: (stage) => (stage.ceilings?.length ? new CeilingPiece(stage) : null) };
