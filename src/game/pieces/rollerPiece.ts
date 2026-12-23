/**
 * pieces/rollerPiece — THE STONES THAT SLEEP, on the piece hook (roller.ts has the rule; direct/lay.ts Beat.rollers lays them): steps each one, moves its
 * platform and him with his shoulder to it, sounds it and draws it. `log`: what each did and when, and `lean`: how long he leaned with nothing rolling, for the
 * tests and the toy's play log. It never hurts him, and names no stage.
 */
import type { PieceHost, PieceKind, PieceLayer, StagePiece } from '../stagePiece.types.ts';
import type { Platform } from '../types.ts';
import { sound } from '../audio.ts';
import { breathNow } from '../faceStone.ts';
import { CATCH, givesNow, LEAN, leanBreath, leanFace, newRollerRun, rollerLook, solidNow, stepRoller, inHollow, onMoss, type Around, type RollerEvent, type RollerLaid, type RollerRun, type RollerStone } from '../roller.ts';
import { drawGate, drawHollow, drawMoss, drawRoller, drawSlip, drawWorn } from '../rollerArt.ts';

/** half his body, as the walls hold him (engine.ts) */
const HALF = 19;
interface Live { s: RollerStone; r: RollerRun; plat?: Platform; /** how far its face is off upright (radians) */ face: number; was: number; quarter: number; row: number; /** givesNow, last step */ gives: number; /** seconds he has stood still in its way */ wait: number }

/** as wide a piece of a room as an upright phone shows (px) */
const VIEW = 640;

export class RollerPiece implements StagePiece {
  readonly kind = 'roller';
  readonly layers: readonly PieceLayer[] = ['world'];
  readonly stones: Live[];
  readonly log: Array<{ t: number; id: string; what: Exclude<RollerEvent, null>; /** how long he had leaned (let, go) */ s?: number }> = [];
  /** seconds he has leaned through its breaths, and with it rolling */
  readonly lean = { still: 0, rolling: 0 };
  /** each room's wall: seconds its little one has lain well, and how far it has gone down (0..1) */
  readonly ways: Array<{ t: number; k: number }>;
  /** shove and catch: how long he stood waiting in its way before each catch (s) */
  readonly waits: number[] = [];
  private readonly his = { x: 0, y: 0 };
  private readonly at = { x: 0, y: 0 };
  constructor(readonly rows: readonly RollerLaid[]) {
    this.stones = rows.flatMap((l, row) => l.stones.map((s) => ({ s, r: newRollerRun(s), face: 0, was: 0, quarter: 0, row, gives: 0, wait: 0 })));
    this.ways = rows.map(() => ({ t: 0, k: 0 }));
  }
  private find(host: PieceHost) {
    for (const q of this.stones) if (!q.plat || !host.platforms.includes(q.plat)) q.plat = host.platforms.find((p) => p.id === this.rows[q.row].ids[q.s.id]);
  }
  /** how far his feet are from its front, in its way (px; Infinity: he is not). On the floor, or as good as down on it: hopping, it rolls on under him */
  private off(host: PieceHost, q: Live): number {
    const p = host.player, { r, s } = q, foot = r.y + s.size, front = r.dir > 0 ? r.x + s.size : r.x;
    if ((p.x - r.x - s.size / 2) * r.dir <= 0 || p.y < r.y + 8 || p.y - p.height > foot || p.climbing || p.hanging) return Infinity;
    if (!p.grounded && !(p.vy > 0 && p.y > foot - 26)) return Infinity;
    return Math.max(0, (p.x - HALF * r.dir - front) * r.dir);
  }
  /** what stands round `me` */
  private around(host: PieceHost, me: Live): Around {
    const mine = new Set(this.stones.map((q) => q.plat)), plain = host.platforms.filter((p) => !p.broken && p.type === 'solid' && !mine.has(p));
    const box = (q: Live) => ({ x: q.r.x, y: q.r.y, width: q.s.size, height: q.s.size }), near = this.stones.filter((q) => q !== me && solidNow(q.r)), others = near.map(box);
    // (another's back is a floor, if it lies as deep as that: in a hole, or against a step)
    const floors = [...plain, ...others], row = this.rows[me.row], ends = row.catch?.bounds, full = row.holes.filter((h) => near.some((q) => q.r.phase !== 'in' && q.r.x + q.s.size > h.x0 && q.r.x < h.x1 && q.r.y + q.s.size > h.top + 4));
    return {
      under: (x, y) => { let best = Infinity; for (const p of floors) if (x >= p.x - 3 && x <= p.x + p.width + 3 && p.y >= y - 1 && p.y < best) best = p.y; return best; },
      wall: (x, dir, top, foot, stones) => {
        let best = dir * Infinity;
        for (const p of stones ? [...plain, ...others] : plain) {
          if (p.y >= foot - 3 || p.y + p.height <= top + 3) continue;
          const side = dir > 0 ? p.x : p.x + p.width;
          if ((side - x) * dir >= -4 && (side - best) * dir < 0) best = side;
        }
        // (the room's ends; and a hole somebody else is lying in just now: it waits on the brink, it never drops on him)
        const more = [...(ends ? [dir > 0 ? ends[1] : ends[0]] : []), ...(stones ? full.filter((h) => foot <= h.top + 1).map((h) => (dir > 0 ? h.x0 + me.s.size / 2 - 2 : h.x1 - me.s.size / 2 + 2)) : [])];
        for (const side of more) if ((side - x) * dir >= -4 && (side - best) * dir < 0) best = side;
        return best;
      },
    };
  }

  step(dt: number, host: PieceHost) {
    this.find(host);
    const p = host.player;
    for (const q of this.stones) {
      const { s, r, plat } = q;
      if (!plat) continue;
      const push = plat.lean?.push ?? 0, x = r.x, was = r.phase, t = r.t;
      if (plat.lean) plat.lean.push = 0;
      const clear = Math.abs(p.x - r.home.x - s.size / 2) > s.size / 2 + HALF + 2 || p.y <= r.home.floor - s.size + 2;
      const caught = !!this.rows[q.row].catch, all = this.stones.filter((z) => z.row === q.row);
      // (shove and catch: a whole breath every time, and the three looks in turn)
      const play = caught ? { easy: host.easy, off: this.off(host, q) } : null;
      const ev = stepRoller(this.rows[q.row], s, r, dt, push, leanBreath(host.easy, caught ? 0 : r.met), this.around(host, q), clear, p.x, caught ? leanFace(0, all.reduce((n, z) => n + z.r.met, 0)) : leanFace(r.met, all.filter((z) => z !== q && z.r.met).length), play);
      if (caught && (was === 'roll' || was === 'think')) { q.wait = play!.off < Infinity && Math.abs(p.vx) < 30 ? q.wait + dt : 0; if (ev === 'caught') this.waits.push(q.wait); } else q.wait = 0;
      // (home, and he stands in its bed: it eases him out by the side he is nearer, it never waits on him)
      if (r.phase === 'home' && !clear && r.x === r.home.x) { const mid = r.x + s.size / 2, d = p.x < mid ? -1 : 1, to = mid + d * (s.size / 2 + HALF + 3); p.x += Math.sign(to - p.x) * Math.min(Math.abs(to - p.x), 260 * dt); }
      if (push && r.phase === 'think') this.lean.still += dt;
      else if (push && (r.phase === 'roll' || r.phase === 'fall')) this.lean.rolling += dt;
      // (shoved and left, it rocks by itself and pushes nobody)
      const gives = caught ? 0 : givesNow(r), more = gives - q.gives;
      q.gives = gives;
      if (push && more) p.x += more;
      plat.x = r.x + gives; plat.y = r.y;
      // (it rocks back whether he leans or not, and takes him with it: left inside its side, he walked on through it)
      if (more * r.dir < 0 && p.y > r.y + 8 && p.y - p.height < r.y + s.size) { const at = r.dir > 0 ? plat.x - HALF : plat.x + s.size + HALF; if ((p.x - at) * r.dir > 0 && (p.x - at) * r.dir < 14) p.x = at; } plat.broken = !solidNow(r);
      // (his shoulder stays to it as it goes)
      if (push && !caught && was === 'roll' && r.x !== x) { p.x += r.x - x; p.vx = r.v * r.dir; }
      // (he stands on it as it rolls: it takes him along, a ball under his feet)
      else if (caught && was === 'roll' && host.standingOnId === plat.id && p.grounded) p.x += r.x - x;
      // its face turns with it, and comes upright by itself when it lies still
      const turned = (r.rolled - q.was) / (s.little ? s.size / 2 : (s.size * 2) / Math.PI);
      q.was = r.rolled;
      q.face += turned;
      if (r.phase !== 'roll' && r.phase !== 'home' && r.phase !== 'fall' && r.phase !== 'bed') { q.face = Math.atan2(Math.sin(q.face), Math.cos(q.face)); q.face *= Math.exp(-dt * 9); }
      const quarter = Math.floor(Math.abs(r.rolled) / s.size);
      if (quarter !== q.quarter) { q.quarter = quarter; sound.playLand((s.little ? 0.12 : 0.3) * (onMoss(this.rows[q.row], s, r) ? 0.4 : 1)); }
      if (r.phase === 'think') { const n = Math.max(1, Math.round(r.breath / 0.55)), k = (v: number) => Math.floor((v / r.breath) * n); if (k(r.t) > k(t) && r.t < r.breath) sound.playStep(); }
      if (r.phase === 'laugh' && Math.floor(r.t / 0.3) > Math.floor(t / 0.3)) sound.playBounce();
      if (!ev) continue;
      this.log.push({ t: host.t, id: s.id, what: ev, ...(ev === 'let' || ev === 'go' ? { s: ev === 'go' ? r.breath : t } : {}) });
      if (ev === 'lean') sound.playStoneHears();
      else if (ev === 'go' || ev === 'in') sound.playRock();
      else if (ev === 'land') sound.playLand(0.5);
      else if (ev === 'caught') sound.playLand(0.2);
    }
    this.rows.forEach((l, i) => {
      const w = l.gate ?? l.catch?.gate, gate = w && host.platforms.find((p) => p.id === l.gateId), home = this.stones.find((q) => q.row === i && q.s.id === (l.catch ?? l.hollow)!.of)!, o = this.ways[i];
      // (a breath after the little one sleeps where it was wanted; once begun, it opens for good)
      const there = l.catch ? home.r.phase === 'sleep' && inHollow(l, home.s, home.r) : home.r.phase === 'in';
      if (!o.k) o.t = there ? o.t + dt : 0;
      if (!w || !gate || o.k >= 1 || !(o.k || o.t >= (l.catch ? breathNow(host.easy) : LEAN.opens))) return;
      if (!o.k) sound.playPuzzle('lift');
      o.k = Math.min(1, o.k + dt / CATCH.opens);
      gate.y = w.floor - w.h * (1 - o.k); gate.height = Math.max(1, w.floor - gate.y); gate.broken = o.k >= 1;
    });
    // (the whole room in the picture, or as much of a long one as goes in, ahead of him)
    const room = this.rows.find((l) => l.catch && p.x > l.catch.bounds[0] - 30 && p.x < l.catch.bounds[1] + 10)?.catch;
    if (room) {
      const [a, z] = room.bounds, x0 = z - a <= VIEW ? a : Math.max(a, Math.min(z - VIEW, p.x - 150));
      host.frame({ x0: Math.min(x0, p.x - 24), x1: Math.max(Math.min(z, x0 + VIEW), p.x + 24), y0: Math.min(p.y - 96, room.hollow.floor - 150), y1: Math.max(p.y, room.hollow.floor) + 50 });
    }
  }

  draw(ctx: CanvasRenderingContext2D, _layer: PieceLayer, host: PieceHost) {
    this.find(host);
    const p = host.player;
    this.his.x = p.x; this.his.y = p.y - 50;
    for (const l of this.rows) {
      if (l.hollow) { const of = l.stones.find((s) => s.id === l.hollow!.of)!; drawHollow(ctx, l.hollow.x, (of.bed ?? of).floor, of.size / 2); }
      if (l.catch) drawWorn(ctx, l.catch.hollow.x, l.catch.hollow.floor, CATCH.worn);
    }
    this.rows.forEach((l, i) => { const w = l.gate ?? l.catch?.gate; if (w) drawGate(ctx, w.x, w.floor - w.h * (1 - this.ways[i].k), w.w, w.floor); });
    for (const q of this.stones) {
      const { s, r } = q, look = rollerLook(r), turn = r.rolled / (s.little ? s.size / 2 : (s.size * 2) / Math.PI);
      const still = r.phase !== 'roll' && r.phase !== 'home' && r.phase !== 'fall' && r.phase !== 'bed';
      // (lying still, the square ones lie flat: their body looks the same at any quarter, so it eases to the nearest)
      const flat = still && !s.little ? 0 : turn, sunk = r.phase === 'in' && s.id === this.rows[q.row].hollow?.of ? LEAN.hollow * Math.min(1, r.t / 0.18) : onMoss(this.rows[q.row], s, r) && r.phase !== 'home' && r.phase !== 'fall' ? CATCH.sinks : 0;
      if (r.phase === 'think' && r.slack === 0) {
        const n = Math.max(1, Math.round(r.breath / 0.55)), k = (r.t / r.breath) * n;
        drawSlip(ctx, p.x - r.dir * 22, r.y + s.size, -r.dir as 1 | -1, k % 1);
      }
      const beside = look.other ? this.stones.find((z) => z !== q && z.row === q.row) : undefined;
      this.at.x = beside ? beside.r.x + beside.s.size / 2 : this.his.x; this.at.y = beside ? beside.r.y + beside.s.size / 2 : this.his.y;
      drawRoller(ctx, r.x + q.gives, r.y + sunk, s.size, !!s.little, look, flat, q.face, -r.dir as 1 | -1, this.at);
    }
    // (the tufts stand in front of a stone's foot: it lies in them)
    for (const l of this.rows) for (const m of l.catch?.moss ?? []) drawMoss(ctx, m[0], m[1], l.catch!.hollow.floor);
  }
}

export const ROLLER_PIECE: PieceKind = { id: 'roller', start: (stage) => (stage.rollers?.length ? new RollerPiece(stage.rollers) : null) };
