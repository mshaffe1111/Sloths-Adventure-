/**
 * pieces/rollerPiece — THE STONES THAT SLEEP, on the piece hook (roller.ts has the rule; direct/lay.ts Beat.rollers lays them): steps each one, moves its
 * platform and him with his shoulder to it, sounds it and draws it. `log`: what each did and when, and `lean`: how long he leaned with nothing rolling, for the
 * tests and the toy's play log. It never hurts him, and names no stage.
 */
import type { PieceHost, PieceKind, PieceLayer, StagePiece } from '../stagePiece.types.ts';
import type { Platform } from '../types.ts';
import { sound } from '../audio.ts';
import { breathNow } from '../faceStone.ts';
import { CATCH, givesNow, LEAN, leanBreath, leanFace, newRollerRun, rollerLook, solidNow, stepRoller, wornAt, type Around, type Wall, type RollerEvent, type RollerLaid, type RollerRun, type RollerStone } from '../roller.ts';
import { drawGate, drawHollow, drawLid, drawRoller, drawSlip, drawWorn } from '../rollerArt.ts';

/** half his body, as the walls hold him (engine.ts) */
const HALF = 19;
interface Live { s: RollerStone; r: RollerRun; plat?: Platform; /** how far its face is off upright (radians) */ face: number; was: number; quarter: number; row: number; /** givesNow, last step */ gives: number; /** seconds he has stood still in its way */ wait: number }

interface Way { row: number; /** which hollow */ at: number; wall?: Wall; wallId?: number; lid?: { x: number; to: number; w: number; y: number }; lidId?: number; t: number; k: number }

export class RollerPiece implements StagePiece {
  readonly kind = 'roller';
  readonly layers: readonly PieceLayer[] = ['world'];
  readonly stones: Live[];
  readonly log: Array<{ t: number; id: string; what: Exclude<RollerEvent, null>; /** how long he had leaned (let, go) */ s?: number }> = [];
  /** seconds he has leaned through its breaths, and with it rolling */
  readonly lean = { still: 0, rolling: 0 };
  /** the walls that go down and the lids that slide, and how far each has (0..1) */
  readonly ways: Way[];
  /** shove and catch: how long he stood waiting in its way before each catch (s) */
  readonly waits: number[] = [];
  private readonly his = { x: 0, y: 0 };
  private readonly at = { x: 0, y: 0 };
  constructor(readonly rows: readonly RollerLaid[]) {
    this.stones = rows.flatMap((l, row) => l.stones.map((s) => ({ s, r: newRollerRun(s), face: 0, was: 0, quarter: 0, row, gives: 0, wait: 0 })));
    this.ways = rows.flatMap((l, row): Way[] => [
      ...(l.gate ? [{ row, at: 0, wall: l.gate, wallId: l.gateId, t: 0, k: 0 }] : []),
      ...(l.catch?.hollows ?? []).map((h, at) => ({ row, at, wall: h.gate, wallId: l.opens?.[at].gate, lid: h.lid, lidId: l.opens?.[at].lid, t: 0, k: 0 })),
    ]);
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
    // (one that lies in its hole is a floor to the rest; one asleep on the floor is a wall, never climbed on)
    const floors = [...plain, ...near.filter((q) => q.r.phase === 'in').map(box)];
    return {
      under: (x, y) => { let best = Infinity; for (const p of floors) if (x >= p.x - 3 && x <= p.x + p.width + 3 && p.y >= y - 1 && p.y < best) best = p.y; return best; },
      wall: (x, dir, top, foot, stones) => {
        let best = dir * Infinity;
        for (const p of stones ? [...plain, ...others] : plain) {
          if (p.y >= foot - 3 || p.y + p.height <= top + 3) continue;
          const side = dir > 0 ? p.x : p.x + p.width;
          if ((side - x) * dir >= -4 && (side - best) * dir < 0) best = side;
        }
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
      if (caught && was === 'roll') { q.wait = play!.off < 400 && Math.abs(p.vx) < 30 ? q.wait + dt : 0; if (ev === 'caught') this.waits.push(q.wait); } else q.wait = 0;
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
      if (quarter !== q.quarter) { q.quarter = quarter; sound.playLand(s.little ? 0.12 : 0.3); }
      if (r.phase === 'think') { const n = Math.max(1, Math.round(r.breath / 0.55)), k = (v: number) => Math.floor((v / r.breath) * n); if (k(r.t) > k(t) && r.t < r.breath) sound.playStep(); }
      if (r.phase === 'laugh' && Math.floor(r.t / 0.3) > Math.floor(t / 0.3)) sound.playBounce();
      if (!ev) continue;
      this.log.push({ t: host.t, id: s.id, what: ev, ...(ev === 'let' || ev === 'go' ? { s: ev === 'go' ? r.breath : t } : {}) });
      if (ev === 'lean') sound.playStoneHears();
      else if (ev === 'go' || ev === 'in') sound.playRock();
      else if (ev === 'land') sound.playLand(0.5);
      else if (ev === 'caught') sound.playLand(0.2);
    }
    for (const o of this.ways) {
      const l = this.rows[o.row], home = this.stones.find((q) => q.row === o.row && q.s.id === (l.catch ?? l.hollow)!.of)!;
      // (a breath after the little one sleeps where it was wanted; once begun, it opens for good)
      const there = l.catch ? home.r.phase === 'sleep' && wornAt(l, home.s, home.r) === o.at : home.r.phase === 'in';
      if (!o.k) o.t = there ? o.t + dt : 0;
      if (o.k >= 1 || !(o.k || o.t >= (l.catch ? breathNow(host.easy) : LEAN.opens))) continue;
      const lid = o.lid && host.platforms.find((p) => p.id === o.lidId), wall = o.wall && host.platforms.find((p) => p.id === o.wallId);
      // (never over his head while he is down in the hole)
      if (o.lid && lid && p.y > o.lid.y + 4 && p.x + HALF > Math.min(o.lid.to, o.lid.x) && p.x - HALF < Math.max(o.lid.to, o.lid.x) + o.lid.w) continue;
      if (!o.k) sound.playPuzzle('lift');
      o.k = Math.min(1, o.k + dt / CATCH.opens);
      if (wall && o.wall) { wall.y = o.wall.floor - o.wall.h * (1 - o.k); wall.height = Math.max(1, o.wall.floor - wall.y); wall.broken = o.k >= 1; }
      if (lid && o.lid) lid.x = o.lid.x + (o.lid.to - o.lid.x) * o.k;
    }
  }

  draw(ctx: CanvasRenderingContext2D, _layer: PieceLayer, host: PieceHost) {
    this.find(host);
    const p = host.player;
    this.his.x = p.x; this.his.y = p.y - 50;
    for (const l of this.rows) {
      if (l.hollow) { const of = l.stones.find((s) => s.id === l.hollow!.of)!; drawHollow(ctx, l.hollow.x, (of.bed ?? of).floor, of.size / 2); }
      for (const h of l.catch?.hollows ?? []) drawWorn(ctx, h.x, h.floor, CATCH.worn);
    }
    for (const o of this.ways) {
      if (o.wall) drawGate(ctx, o.wall.x, o.wall.floor - o.wall.h * (1 - o.k), o.wall.w, o.wall.floor);
      if (o.lid && o.k > 0) drawLid(ctx, o.lid.x + (o.lid.to - o.lid.x) * o.k, o.lid.y, o.lid.w);
    }
    for (const q of this.stones) {
      const { s, r } = q, look = rollerLook(r), turn = r.rolled / (s.little ? s.size / 2 : (s.size * 2) / Math.PI);
      const still = r.phase !== 'roll' && r.phase !== 'home' && r.phase !== 'fall' && r.phase !== 'bed';
      // (lying still, the square ones lie flat: their body looks the same at any quarter, so it eases to the nearest)
      const flat = still && !s.little ? 0 : turn, sunk = r.phase === 'in' && s.id === this.rows[q.row].hollow?.of ? LEAN.hollow * Math.min(1, r.t / 0.18) : 0;
      if (r.phase === 'think' && r.slack === 0) {
        const n = Math.max(1, Math.round(r.breath / 0.55)), k = (r.t / r.breath) * n;
        drawSlip(ctx, p.x - r.dir * 22, r.y + s.size, -r.dir as 1 | -1, k % 1);
      }
      const beside = look.other ? this.stones.find((z) => z !== q && z.row === q.row) : undefined;
      this.at.x = beside ? beside.r.x + beside.s.size / 2 : this.his.x; this.at.y = beside ? beside.r.y + beside.s.size / 2 : this.his.y;
      drawRoller(ctx, r.x + q.gives, r.y + sunk, s.size, !!s.little, look, flat, q.face, -r.dir as 1 | -1, this.at);
    }
  }
}

export const ROLLER_PIECE: PieceKind = { id: 'roller', start: (stage) => (stage.rollers?.length ? new RollerPiece(stage.rollers) : null) };
