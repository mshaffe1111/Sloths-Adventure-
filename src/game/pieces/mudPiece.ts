/**
 * pieces/mudPiece — SOFT MUD running on a stage (softMud.ts, ENG-W6MUD; direct/lay.ts Beat.digs): he pushes, it bulges, a lump goes back over his
 * shoulder; three of them and it is open for good. The engine says one thing, that he walks into it (Platform.mud.push, its wall loop); standing on
 * a plug and holding down is read here. A respawn changes nothing: what is dug stays dug. What it held comes out as it opens.
 * All of it from the stage's rows; no stage id, world number or x of its own.
 */
import type { PieceHost, PieceKind, PieceLayer, StagePiece } from '../stagePiece.types.ts';
import type { GeneratedStage } from '../stageGenerator.ts';
import type { Platform } from '../types.ts';
import { sound } from '../audio.ts';
import { bakeBody, BULGE, HOLE_LIGHT, stampHoleLight, stampLump, stampMud, stampSpoonLying, warmHole, warmMud } from '../mudArt.ts';
import { DIG, holeLit, mudDigging, mudFound, mudOpen, scooped, type Dig } from '../softMud.ts';
import type { OpenWaterRow } from '../openWater.ts';

/** the crab: how long it stands there cross (s), its walk (px/s), how long it is seen for (s), and how long it takes to dig itself in (s) */
export const CRAB = { cross: 1.1, speed: 74, lasts: 5.5, sink: 0.6 } as const;
/** what hops out: its hop (px/s up), how long he sees it first (s), how near he takes it (px: he runs on as the mud opens, and must not leave it behind), how
 *  long it takes to fly to him (s) */
const HOP = { v: 330, seen: 0.34, near: 150, go: 0.45 } as const;
/** holding down this near a plug's edge he shuffles onto it, this fast (px, px/s) */
const PLUG_NEAR = 48, SHUFFLE = 170;
/** he is this near the table (px), and the spoon hops over in this long (s), this high (px) */
const TO_TABLE = { near: 120, secs: 0.6, arc: 74 } as const;
const G = 1100, LUMPS = 6, DROPS = 18, SPLAT = 2.6, CLOUD = 2.4;

export interface MudNow {
  row: Dig;
  /** its platform, solid while it is shut */
  plat: Platform;
  /** lumps left (0: open), and how far through this scoop (0..1) */
  left: number;
  u: number;
  /** pushing it this step: the way (0: nobody) */
  push: -1 | 0 | 1 | 2;
  /** when it opened (game time), NaN: it has not; and the way he went in */
  at: number;
  way: -1 | 1;
  /** he has its spoon; and where and when it left him for the table (DigRow.lies) */
  took?: boolean;
  laid?: { x: number; y: number; at: number; down: boolean };
  /** what it held, out and about */
  thing: { x: number; y: number; vy: number; face: -1 | 1; sink: number; taken: number } | null;
}
export interface Lump { /** thrown under water */ wet: boolean; x: number; y: number; vx: number; vy: number; k: number; i: number; floor: number; at: number; down: number }

export class MudPiece implements StagePiece {
  readonly kind = 'mud';
  readonly layers: readonly PieceLayer[] = ['world', 'front'];
  readonly now: MudNow[];
  private readonly body: Array<HTMLCanvasElement | null>;
  /** the body's picture is of this many lumps, dug from there; '' : none yet */
  private readonly drawn: string[];
  /** a wall with rock over it: it hangs there */
  private readonly hung: boolean[];
  readonly lumps: Lump[] = Array.from({ length: LUMPS }, () => ({ x: 0, y: 0, vx: 0, vy: 0, k: 0, i: 0, floor: 0, at: -99, down: -99, wet: false }));
  private readonly drops = Array.from({ length: DROPS }, () => ({ x: 0, y: 0, vx: 0, vy: 0, at: -99, up: false }));
  private on = -1;
  private hisX = 0;
  private hisY = 0;
  private ln = 0;
  private dn = 0;
  private soundT = 0;
  /** where Dot is, when she is out in the stage (pieces/dotPlacePiece.ts writes it): the second lump goes her way */
  readonly dot = { x: NaN, y: NaN };
  /** a lump on its way to her: when it is by her (game time), NaN: none */
  atDot = NaN;

  constructor(rows: readonly Dig[], platforms: readonly Platform[], private readonly water: readonly OpenWaterRow[] = []) {
    this.now = rows.map((row) => {
      const plat = platforms.find((p) => p.id === row.plat)!;
      // (whole at every start of the level: the same stage may be played again)
      Object.assign(plat, { x: row.x0, y: row.top, width: row.x1 - row.x0, height: row.floor - row.top, broken: false, mud: { push: 0, ...(row.kind === 'plug' ? { plug: true } : {}) } });
      return { row, plat, left: DIG.lumps, u: 0, push: 0, at: NaN, way: 1, thing: null };
    });
    this.body = rows.map(() => (typeof document === 'undefined' ? null : document.createElement('canvas')));
    this.drawn = rows.map(() => '');
    const roofs = rows.map((r) => (r.kind !== 'wall' ? undefined : platforms.find((p) => p.type === 'solid' && !p.mud && p.x <= r.x0 + 1 && p.x + p.width >= r.x1 - 1 && p.y < r.top && Math.abs(p.y + p.height - r.top) <= 4)));
    this.hung = roofs.map(Boolean);
    this.now.forEach((m, i) => { if (roofs[i]) m.plat.mud!.over = roofs[i].y; });
    warmMud(rows.map((r) => r.holds));
    if (rows.some((r) => r.light)) warmHole();
  }

  step(dt: number, host: PieceHost): void {
    this.on = host.standingOnId; this.hisX = host.player.x; this.hisY = host.player.y;
    const p = host.player, each = host.easy ? DIG.easy : DIG.each;
    for (const m of this.now) {
      if (m.left > 0) {
        const side = m.plat.mud!.push, wet = !!m.plat.mud!.wet;
        m.plat.mud!.push = 0; m.plat.mud!.wet = false;
        m.push = m.row.kind === 'plug' && !wet ? (host.standingOnId === m.plat.id && p.grounded && p.ducking ? 2 : 0) : side;
        if (m.row.kind === 'plug' && p.grounded && p.ducking) this.shuffle(m, dt, host);
        if (m.push === 0) continue;
        m.u += dt / each;
        // (this one stays shut once the sea is over it: it gives under his push, bubbles, and holds)
        if (wet && m.row.stays && m.u > 0.9) { m.u = 0.35; for (let i = 0; i < 3; i++) { const d = this.drops[this.dn++ % DROPS]; d.x = m.push === 1 ? m.plat.x : m.push === -1 ? m.plat.x + m.plat.width : p.x + 12 * (i - 1); d.y = p.y - 40 - 9 * i; d.vx = 10 * (i - 1); d.vy = -60 - 20 * i; d.at = host.t; d.up = true; } }
        this.soundT -= dt;
        if (this.soundT <= 0) { this.soundT = 0.21; sound.playStep(); }
        if (m.u >= 1) this.scoop(m, host, wet);
      } else if (m.thing) this.stepThing(m, dt, host);
      if (m.row.lies && m.took && !m.laid?.down) this.layTable(m, host);
    }
    for (const l of this.lumps) {
      if (l.down > -99 || l.at < 0) continue;
      if (l.wet) { l.vx *= 1 - 1.4 * dt; l.vy *= 1 - 1.4 * dt; l.x += l.vx * dt; l.y += l.vy * dt; if (host.t - l.at > CLOUD) l.down = host.t; continue; }
      l.vy += G * dt; l.x += l.vx * dt; l.y += l.vy * dt;
      if (l.vy > 0 && l.y > l.floor - 8) { l.y = l.floor; l.down = host.t; if (Math.abs(l.x - p.x) < 420) sound.playSplash(2); }
    }
    for (const d of this.drops) if (host.t - d.at < 0.7) { if (!d.up) d.vy += G * dt; d.x += d.vx * dt; d.y += d.vy * dt; }
  }

  /** he holds down with a foot beside the plug, or a step from it: he means it, and shuffles over onto it (the hand: a third of all thumbs stop short) */
  private shuffle(m: MudNow, dt: number, host: PieceHost): void {
    const p = host.player, r = m.row;
    if (host.standingOnId !== m.plat.id && Math.abs(p.y - r.top) > 3) return;
    if (p.x < r.x0 - PLUG_NEAR || p.x > r.x1 + PLUG_NEAR) return;
    const to = Math.max(r.x0 + 24, Math.min(r.x1 - 24, p.x)), by = SHUFFLE * dt;
    p.x += Math.max(-by, Math.min(by, to - p.x));
  }

  private scoop(m: MudNow, host: PieceHost, wet = false): void {
    const p = host.player, push = m.push as -1 | 1 | 2, pl = m.plat;
    m.u = 0;
    const fx = push === 2 ? p.x : push === 1 ? pl.x + 14 : pl.x + pl.width - 14, fy = push === 2 ? pl.y + 6 : p.y - 46;
    scooped(pl, m.row, push);
    m.left--;
    m.way = push === 2 ? p.facing : push;
    // the lump: back over his shoulder, to the floor behind him
    const l = this.lumps[this.ln++ % LUMPS], back = -m.way;
    Object.assign(l, { x: fx, y: fy, vx: back * (118 + 26 * (this.ln % 2)), vy: -400, k: 0.42 + 0.05 * (this.ln % 3), i: this.ln % 5, floor: push === 2 ? m.row.top : wet ? m.row.floor : p.y, at: host.t, down: -99, wet });
    // (the second one of a heap goes at Dot, if she is behind him and near enough; she ducks. The others fall short of her, or, with her at his
    //  ear, go high over her: none goes through her)
    const dx = this.dot.x - fx, dy = this.dot.y - 12 - fy, T = 0.56;
    if (wet) { l.vx *= 0.8; l.vy = -46; }
    else if (dx * back > 0 && dx * back < 125) { l.vy = -580; l.vx = back * 235; }
    if (!wet && m.left === 1 && dx * back > 140 && dx * back < 330 && Math.abs(dy) < 260) { l.vx = dx / T; l.vy = dy / T - (G * T) / 2; this.atDot = host.t + T; }
    for (let i = 0; i < 5; i++) { const d = this.drops[this.dn++ % DROPS]; d.x = fx; d.y = fy + 8 * (i - 2); d.vx = back * (60 + 55 * i); d.vy = -230 - 40 * ((i * 3) % 5); d.at = host.t; d.up = false; }
    sound.playSplash(2);
    sound.playLand(0.5);
    if (m.left === 2) host.moment?.(mudDigging(m.row.id));
    if (m.left > 0) return;
    pl.broken = true;
    m.at = host.t;
    host.shake(0.1);
    sound.playSplash(0);
    host.moment?.(mudOpen(m.row.id));
    const holds = m.row.holds;
    if (!holds || holds === 'petal') return;
    const mid = (m.row.x0 + m.row.x1) / 2;
    // (the crab on the far side of it, where he sees it: in the middle it stood behind him)
    m.thing = { x: holds === 'crab' && push !== 2 ? (push === 1 ? m.row.x1 : m.row.x0) + push * 24 : mid, y: push === 2 ? m.row.floor : m.row.floor - 30, vy: holds === 'crab' ? -210 : -HOP.v, face: holds === 'crab' ? (-m.way as -1 | 1) : 1, sink: 0, taken: NaN };
  }

  /** he comes by the table with the spoon: it hops over, and lies there */
  private layTable(m: MudNow, host: PieceHost): void {
    const t = m.row.lies!, p = host.player;
    if (m.laid) { if (host.t - m.laid.at >= TO_TABLE.secs) { m.laid.down = true; sound.playPot(0); } return; }
    if (!m.thing && p.grounded && Math.abs(p.x - t.x) < TO_TABLE.near && Math.abs(p.y - t.floor) < 60) m.laid = { x: p.x, y: p.y - 48, at: host.t, down: false };
  }

  private stepThing(m: MudNow, dt: number, host: PieceHost): void {
    const q = m.thing!, p = host.player, since = host.t - m.at;
    // (its floor: the first hard top under it)
    let floor = Infinity;
    for (const f of host.platforms) if (f.type === 'solid' && !f.broken && !f.mud && q.x >= f.x && q.x <= f.x + f.width && f.y >= q.y - 14 && f.y < floor) floor = f.y;
    if (!Number.isNaN(q.taken)) { if (host.t - q.taken > HOP.go) m.thing = null; return; }
    if (q.y < floor || q.vy < 0) { q.vy += G * dt; q.y += q.vy * dt; if (q.y >= floor) { q.y = floor; q.vy = 0; } if (q.y > m.row.floor + 1400) m.thing = null; }
    if (m.row.holds === 'crab') {
      if (since < CRAB.cross) { if (q.vy === 0) q.face = p.x >= q.x ? 1 : -1; return; }
      if (q.sink > 0) { q.sink += dt / CRAB.sink; if (q.sink >= 1) m.thing = null; return; }
      // (off it goes the way he was going, its front to him, never through a wall or off an edge: there it digs itself in)
      const nx = q.x + m.way * CRAB.speed * dt, ahead = nx + m.way * 34;
      const ground = host.platforms.some((f) => f.type === 'solid' && !f.broken && !f.mud && Math.abs(f.y - q.y) < 3 && ahead >= f.x && ahead <= f.x + f.width);
      const wall = host.platforms.some((f) => f.type === 'solid' && !f.broken && f.y < q.y - 20 && f.y + f.height > q.y - 30 && ahead >= f.x && ahead <= f.x + f.width);
      if (q.vy === 0 && (!ground || wall || since > CRAB.lasts)) { q.sink = 0.01; return; }
      if (q.vy === 0) q.x = nx;
      return;
    }
    if (since > HOP.seen && Math.abs(p.x - q.x) < HOP.near && Math.abs(p.y - q.y) < 130) { q.taken = host.t; m.took = true; sound.playRelicFound(); host.moment?.(mudFound(m.row.id)); }
  }

  draw(ctx: CanvasRenderingContext2D, layer: PieceLayer, host: PieceHost): void {
    const v = host.view, x0 = v.x - 60, x1 = v.x + v.w / v.zoom + 60, y0 = v.y - 60, y1 = v.y + v.h / v.zoom + 60, t = host.t;
    if (layer === 'front') {
      // (what flies goes past in front of him)
      for (const l of this.lumps) if (l.wet && t - l.at < CLOUD) {
        // (under water: no lump, a slow brown cloud of it, spreading and thinning out)
        const u = (t - l.at) / CLOUD, k = 0.5 + 1.5 * Math.sqrt(u);
        stampMud(ctx, 'cloud', 0, l.x, l.y + 40 * k, k * (l.i % 2 ? -1 : 1), k, u < 0.12 ? u / 0.12 : 1 - (u - 0.12) / 0.88);
      } else if (!l.wet && l.at >= 0 && l.down < 0) {
        const turn = (l.vx < 0 ? -1 : 1) * (t - l.at) * 7;
        stampLump(ctx, l.i, l.x, l.y, l.k, turn, 0.1);
        // (it comes away in pieces: small ones round it, falling behind)
        for (let q = 0; q < 4; q++) { const s2 = t - l.at; stampLump(ctx, (l.i + q + 1) % 5, l.x - l.vx * s2 * (0.12 + 0.1 * q) + 5 * (q - 1.5), l.y + (q % 2 ? 1 : -1) * (5 + 26 * s2) + 34 * s2 * s2 * q, 0.1 + 0.05 * ((q * 2 + l.i) % 3), turn * 1.6 + q, 0); }
      }
      ctx.fillStyle = '#5f4835';
      for (const d of this.drops) if (t - d.at < 0.7) { if (d.up) { stampMud(ctx, 'bubble', 0, d.x, d.y, 0.5, 0.5); continue; } ctx.beginPath(); ctx.arc(d.x, d.y, 2.6 - 2 * (t - d.at), 0, 7); ctx.fill(); }
      return;
    }
    this.drawLight(ctx, host);
    for (const m of this.now) if (m.laid) this.drawLaid(ctx, m, t, x0, x1, y0, y1);
    this.now.forEach((m, i) => {
      const r = m.row;
      if (r.x1 < x0 || r.x0 > x1 || r.floor < y0 || r.top > y1) return;
      if (m.left > 0) this.drawBody(ctx, m, i, t);
      else {
        // (dug: its puddle stays, so the place is known again)
        if (r.kind !== 'plug') stampMud(ctx, 'puddle', 0, (r.x0 + r.x1) / 2, r.floor + 11, Math.max(0.5, (r.x1 - r.x0 + 60) / 240), 0.34);
        this.drawThing(ctx, m, t);
      }
    });
    for (const l of this.lumps) {
      const a = (t - l.down) / SPLAT;
      if (!l.wet && l.down >= 0 && a < 1) stampMud(ctx, 'puddle', 0, l.x, l.y + 8, 0.27 * (1 + 0.12 * a), 0.26, a < 0.7 ? 1 : (1 - a) / 0.3);
    }
  }

  /** the last light through a hole he dug, once the sea is over it: behind him, so he crosses it as a shape */
  private drawLight(ctx: CanvasRenderingContext2D, host: PieceHost): void {
    const v = host.view, x0 = v.x, x1 = v.x + v.w / v.zoom, y1 = v.y + v.h / v.zoom;
    for (const m of this.now) {
      const r = m.row, x = (r.x0 + r.x1) / 2, side = r.light === 'left' ? -1 : 1;
      if (!r.light || m.left > 0 || x + HOLE_LIGHT.x1 < x0 || x - HOLE_LIGHT.x1 > x1 || r.floor < v.y || r.top - 400 > y1) continue;
      const lit = holeLit(r, m.left, this.water);
      if (lit) stampHoleLight(ctx, x, (r.top + r.floor) / 2, side, lit.top, r.floor, lit.k * (0.9 + 0.1 * Math.sin(host.t * 0.9)));
    }
  }

  private drawLaid(ctx: CanvasRenderingContext2D, m: MudNow, t: number, x0: number, x1: number, y0: number, y1: number): void {
    const q = m.laid!, to = m.row.lies!, y = to.floor - (to.top ?? 0), u = q.down ? 1 : Math.min(1, (t - q.at) / TO_TABLE.secs);
    if (to.x < x0 || to.x > x1 || y < y0 || y > y1) return;
    if (u >= 1) stampSpoonLying(ctx, to.x, y);
    else { ctx.save(); ctx.translate(q.x + (to.x - q.x) * u, q.y + (y - 6 - q.y) * u - TO_TABLE.arc * Math.sin(Math.PI * u)); ctx.rotate(-Math.PI / 2 - (1 - u) * 5); stampMud(ctx, 'spoon', 0, 0, 26, 0.82, 0.82); ctx.restore(); }
  }

  private drawBody(ctx: CanvasRenderingContext2D, m: MudNow, i: number, t: number): void {
    const c = this.body[i], r = m.row, pl = m.plat;
    if (!c) return;
    const key = `${pl.x},${pl.y},${pl.width}`;
    if (this.drawn[i] !== key) { if (!bakeBody(c, r, pl, this.hung[i])) return; this.drawn[i] = key; }
    // it gives under his push: squeezed from his side, and shivering
    const k = m.push ? Math.min(1, m.u) : 0, w = r.x1 - r.x0 + 2 * BULGE.side, h = r.floor - r.top + BULGE.top + BULGE.drip, shake = k ? Math.sin(t * 42) * 1.1 : 0;
    const sx = m.push === 2 ? 0 : k * 9, sy = m.push === 2 ? k * 7 : 0;
    ctx.drawImage(c, r.x0 - BULGE.side + (m.push === 1 ? sx : 0) + shake, r.top - BULGE.top + sy, w - sx, h - sy);
    // bubbles: each swells on its face, pops, and comes again somewhere else on it
    for (let b = 0; b < 3; b++) {
      const beat = 1.9 + b * 0.55, n = Math.floor((t + b * 0.7) / beat), u = (t + b * 0.7) / beat - n, s = (n * 37 + b * 61 + i * 17) % 100;
      if (u > 0.62) continue; // (popped)
      const bx = pl.x + 12 + ((pl.width - 24) * s) / 100, by = pl.y + 14 + ((Math.max(0, pl.height - 30)) * ((s * 7) % 100)) / 100, q = 0.3 + u * 1.1;
      stampMud(ctx, 'bubble', 0, bx, by + 13 * q, q, q);
    }
    // (he stands on a plug: it gives a little, and a fat bubble comes up through it by his feet: there is a way down here)
    if (r.kind === 'plug' && this.on === pl.id && !m.push) { const u = (t % 1.05) / 1.05; if (u < 0.8) { const q = 0.5 + 1.3 * u; stampMud(ctx, 'bubble', 0, this.hisX + (Math.floor(t / 1.05) % 2 ? 27 : -27), pl.y + 13 * q + 6 - 20 * u, q, q, u < 0.7 ? 1 : 0.4); } }
    // (what sticks out of it: he sees there is something in it)
    if (r.holds === 'spoon' || r.holds === 'lunch') {
      // (stuck in askew and half sunk: standing straight, the spoon was a door's handle)
      const x = pl.x + pl.width / 2, y = pl.y + (r.kind === 'wall' ? pl.height * 0.6 : 22);
      ctx.save(); ctx.translate(x, y); ctx.rotate(r.holds === 'spoon' ? 0.72 : -0.22); stampMud(ctx, r.holds, 0, 0, 14, 0.95, 0.95); ctx.restore();
      stampLump(ctx, 1, x - (r.holds === 'spoon' ? 8 : 4), y + 13, r.holds === 'spoon' ? 0.42 : 0.62, 0.4, 0);
    }
  }

  private drawThing(ctx: CanvasRenderingContext2D, m: MudNow, t: number): void {
    const q = m.thing, h = m.row.holds;
    if (!q || !h) return;
    if (h === 'crab') {
      const since = t - m.at, cross = since < CRAB.cross, i = cross ? 7 + (Math.floor(since * 9) % 4) : Math.floor(since * 11) % 7;
      if (q.sink > 0) { ctx.save(); ctx.beginPath(); ctx.rect(q.x - 60, q.y - 90, 120, 91); ctx.clip(); stampMud(ctx, 'crab', i, q.x, q.y + 80 * q.sink, q.face, 1); ctx.restore(); }
      else stampMud(ctx, 'crab', i, q.x, q.y + 1, q.face, 1);
      return;
    }
    const u = Number.isNaN(q.taken) ? 0 : (t - q.taken) / HOP.go, bob = u || q.vy ? 0 : Math.sin(t * 4) * 2;
    // (taken: up in an arc and into his bag, wherever he has run to)
    stampMud(ctx, h as 'spoon' | 'lunch', 0, q.x + (this.hisX - q.x) * u, q.y - 4 - bob + (this.hisY - 34 - q.y) * u - 60 * Math.sin(Math.PI * u), 1 - 0.45 * u, 1 - 0.45 * u, u < 0.85 ? 1 : (1 - u) / 0.15);
  }
}

/** the mud running on a stage, for Dot (pieces/dotPlacePiece.ts): she is in the way of what he throws */
export const mudOf = new WeakMap<GeneratedStage, MudPiece>();
export const MUD_PIECE: PieceKind = {
  id: 'mud',
  start(stage: GeneratedStage, host): StagePiece | null {
    if (!stage.softMud?.length) return null;
    const m = new MudPiece(stage.softMud, host.platforms, stage.openWater);
    mudOf.set(stage, m);
    return m;
  },
};
