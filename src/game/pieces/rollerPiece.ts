/**
 * pieces/rollerPiece — THE STONES THAT SLEEP, on the piece hook (roller.ts has the rule; direct/lay.ts Beat.rollers lays them): steps each one, moves its
 * platform and him with his shoulder to it, sounds it and draws it. `log`: what each did and when, and `lean`: how long he leaned with nothing rolling, for the
 * tests and the toy's play log. It never hurts him, and names no stage.
 */
import type { PieceHost, PieceKind, PieceLayer, StagePiece } from '../stagePiece.types.ts';
import type { Platform } from '../types.ts';
import { sound } from '../audio.ts';
import { givesNow, LEAN, leanBreath, leanFace, newRollerRun, rollerLook, solidNow, stepRoller, type Around, type RollerEvent, type RollerLaid, type RollerRun, type RollerStone } from '../roller.ts';
import { drawGate, drawHollow, drawRoller, drawSlip } from '../rollerArt.ts';

/** half his body, as the walls hold him (engine.ts) */
const HALF = 19;
interface Live { s: RollerStone; r: RollerRun; plat?: Platform; /** how far its face is off upright (radians) */ face: number; was: number; quarter: number; row: number; /** givesNow, last step */ gives: number }

export class RollerPiece implements StagePiece {
  readonly kind = 'roller';
  readonly layers: readonly PieceLayer[] = ['world'];
  readonly stones: Live[];
  readonly log: Array<{ t: number; id: string; what: Exclude<RollerEvent, null>; /** how long he had leaned (let, go) */ s?: number }> = [];
  /** seconds he has leaned through its breaths, and with it rolling */
  readonly lean = { still: 0, rolling: 0 };
  readonly open: number[];
  private readonly his = { x: 0, y: 0 };
  private readonly at = { x: 0, y: 0 };
  constructor(readonly rows: readonly RollerLaid[]) {
    this.stones = rows.flatMap((l, row) => l.stones.map((s) => ({ s, r: newRollerRun(s), face: 0, was: 0, quarter: 0, row, gives: 0 })));
    this.open = rows.map(() => 0);
  }
  private find(host: PieceHost) {
    for (const q of this.stones) if (!q.plat || !host.platforms.includes(q.plat)) q.plat = host.platforms.find((p) => p.id === this.rows[q.row].ids[q.s.id]);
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
      const ev = stepRoller(this.rows[q.row], s, r, dt, push, leanBreath(host.easy, r.met), this.around(host, q), clear, p.x, leanFace(r.met, this.stones.filter((z) => z !== q && z.row === q.row && z.r.met).length));
      // (home, and he stands in its bed: it eases him out by the side he is nearer, it never waits on him)
      if (r.phase === 'home' && !clear && r.x === r.home.x) { const mid = r.x + s.size / 2, d = p.x < mid ? -1 : 1, to = mid + d * (s.size / 2 + HALF + 3); p.x += Math.sign(to - p.x) * Math.min(Math.abs(to - p.x), 260 * dt); }
      if (push && r.phase === 'think') this.lean.still += dt;
      else if (push && (r.phase === 'roll' || r.phase === 'fall')) this.lean.rolling += dt;
      const gives = givesNow(r), more = gives - q.gives;
      q.gives = gives;
      if (push && more) p.x += more;
      plat.x = r.x + gives; plat.y = r.y;
      // (it rocks back whether he leans or not, and takes him with it: left inside its side, he walked on through it)
      if (more * r.dir < 0 && p.y > r.y + 8 && p.y - p.height < r.y + s.size) { const at = r.dir > 0 ? plat.x - HALF : plat.x + s.size + HALF; if ((p.x - at) * r.dir > 0 && (p.x - at) * r.dir < 14) p.x = at; } plat.broken = !solidNow(r);
      // (his shoulder stays to it as it goes)
      if (push && was === 'roll' && r.x !== x) { p.x += r.x - x; p.vx = r.v * r.dir; }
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
    }
    this.rows.forEach((l, i) => {
      const gate = l.gate && host.platforms.find((p) => p.id === l.gateId), home = this.stones.find((q) => q.row === i && q.s.id === l.hollow.of);
      if (!gate || !l.gate || home?.r.phase !== 'in' || home.r.t < LEAN.opens || gate.broken) return;
      if (!this.open[i]) sound.playPuzzle('lift');
      this.open[i] = Math.min(1, this.open[i] + dt / 1.1);
      gate.y = l.gate.floor - l.gate.h * (1 - this.open[i]);
      gate.height = Math.max(1, l.gate.floor - gate.y);
      if (this.open[i] >= 1) gate.broken = true;
    });
  }

  draw(ctx: CanvasRenderingContext2D, _layer: PieceLayer, host: PieceHost) {
    this.find(host);
    const p = host.player;
    this.his.x = p.x; this.his.y = p.y - 50;
    this.rows.forEach((l, i) => {
      const of = l.stones.find((s) => s.id === l.hollow.of)!;
      drawHollow(ctx, l.hollow.x, (of.bed ?? of).floor, of.size / 2);
      if (l.gate) drawGate(ctx, l.gate.x, l.gate.floor - l.gate.h * (1 - this.open[i]), l.gate.w, l.gate.floor);
    });
    for (const q of this.stones) {
      const { s, r } = q, look = rollerLook(r), turn = r.rolled / (s.little ? s.size / 2 : (s.size * 2) / Math.PI);
      const still = r.phase !== 'roll' && r.phase !== 'home' && r.phase !== 'fall' && r.phase !== 'bed';
      // (lying still, the square ones lie flat: their body looks the same at any quarter, so it eases to the nearest)
      const flat = still && !s.little ? 0 : turn, sunk = r.phase === 'in' && s.id === this.rows[q.row].hollow.of ? LEAN.hollow * Math.min(1, r.t / 0.18) : 0;
      if (r.phase === 'think') {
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
