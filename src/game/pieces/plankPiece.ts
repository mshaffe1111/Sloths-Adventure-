/**
 * pieces/plankPiece — THE FLOOR THAT BREAKS drawn and heard (plankWalk.ts): every platform laid with `planks`. It reads the engine's own count on it
 * (Platform.fragileTimer, broken) and changes nothing: not when it breaks, not what holds him. His sink into the ropes is drawn only (engine.ts drawDy).
 * And A HUNG BOARD (`hung: 'board'`): the same old boards on two lianas that run on up out of the picture, or to the floor over them; it gives a little.
 */
import { sound } from '../audio.ts';
import { trackAtlas } from '../atlasLoader.ts';
import { floorUnder } from '../basketRow.ts';
import { heroCoatSheet } from '../heroSprite.ts';
import { POKEY_K } from '../heroStory.ts';
import type { PieceHost, PieceKind, PieceLayer, StagePiece } from '../stagePiece.types.ts';
import type { GeneratedStage } from '../stageGenerator.ts';
import type { OpenWaterRow } from '../openWater.ts';
import type { Platform } from '../types.ts';
import { drawRope, drawRopeBent, stiltArtReady } from '../w6StiltArt.ts';
import { drawAfter } from '../ringsArt.ts';
import { putPost, warmBaskets } from '../basketArt.ts';
import { POST_DEEP } from '../postInWater.ts';
import { BOARD, dipAt, fallenAt, holdOf, letGo, loadAt, odd, plankAt, plankCount, planksOf, PLANKS, sagAt, type PlankPose } from '../plankWalk.ts';

const DENSITY = 2;
const sheet = (url: string) => {
  let img: HTMLImageElement | null = null, ok = false;
  return (): HTMLImageElement | null => {
    if (!img && typeof Image !== 'undefined') { const im = (img = new Image()), gone = () => { img = null; ok = false; }; trackAtlas(im, url, () => { ok = true; }, gone, gone); }
    return ok ? img : null;
  };
};
/** three painted planks (tools/art/w6planks/cut.py), 170 by 70 a cell */
const boards = sheet(new URL('../../assets/w6/planks.webp', import.meta.url).href);
/** his two looks from his own story sheet, down and up at us: box, the middle of his feet, the ground line (sheet px) */
const looks = sheet(new URL('../../assets/w6/plank-looks.webp', import.meta.url).href);
const LOOK = { down: { x: 2, y: 17, w: 127, h: 187, ax: 60, ay: 183 }, us: { x: 134, y: 2, w: 163, h: 202, ax: 96, ay: 198 } } as const;
/** a plank's walking line on its picture, from its top (px); a lashing and a puff, baked once */
const TOP = 9;
const baked = new Map<string, HTMLCanvasElement>();
type Pic = 'lash' | 'puff' | 'peg' | 'liana';
/** a liana's own length on its picture: it is laid end to end up out of sight */
const STRAND = 200, SIZE: Record<Pic, readonly [number, number]> = { lash: [10, 36], puff: [28, 28], peg: [30, 30], liana: [40, STRAND] };
function pic(name: Pic): HTMLCanvasElement | null {
  const had = baked.get(name);
  if (had) return had;
  if (typeof document === 'undefined') return null;
  const c = document.createElement('canvas'), [w, h] = SIZE[name];
  c.width = w * DENSITY; c.height = h * DENSITY;
  const g = c.getContext('2d');
  if (!g) return null;
  g.scale(DENSITY, DENSITY);
  if (name === 'lash') for (const [i, x] of [2.6, 6.8].entries()) for (const [col, l] of [['#2b201c', 5], ['#cbb48a', 2.8]] as const) { g.strokeStyle = col; g.lineWidth = l; g.lineCap = 'round'; g.beginPath(); g.moveTo(x, 3); g.lineTo(x + (i ? -0.8 : 0.8), h - 3); g.stroke(); }
  else if (name === 'peg') {
    // (the end of a stub of root in the earth, the rope wound round it)
    for (const [col, rad] of [['#2b201c', 13], ['#cbb48a', 11.4], ['#2b201c', 9.2], ['#cbb48a', 8], ['#2b201c', 6.4], ['#6f4636', 5.2], ['#8d6048', 2.6]] as const) { g.fillStyle = col; g.beginPath(); g.arc(15, 15, rad, 0, Math.PI * 2); g.fill(); }
  } else if (name === 'liana') {
    // (a wave that comes back to where it began, so one length joins the next)
    const at = (y: number) => 20 + 2.6 * Math.sin((y / STRAND) * Math.PI * 2);
    g.lineCap = 'butt';
    for (const [col, l, d] of [['#1c2119', 9, 0], ['#5d6238', 6, 0], ['#8b8d55', 1.8, -1.4]] as const) { g.strokeStyle = col; g.lineWidth = l; g.beginPath(); for (let y = -4; y <= h + 4; y += 4) g.lineTo(at(y) + d, y); g.stroke(); }
    for (const [y, side] of [[34, 1], [92, -1], [150, 1]] as const) {
      g.save(); g.translate(at(y) + side * 2, y); g.rotate(side * 0.5); g.scale(side, 1);
      g.beginPath(); g.moveTo(0, 0); g.quadraticCurveTo(8, -7, 17, 1); g.quadraticCurveTo(8, 7, 0, 0); g.closePath();
      g.fillStyle = '#58703c'; g.strokeStyle = '#1c2119'; g.lineWidth = 1.8; g.fill(); g.stroke(); g.restore();
    }
  } else { const q = g.createRadialGradient(14, 14, 1, 14, 14, 14); q.addColorStop(0, 'rgba(226, 206, 172, 0.95)'); q.addColorStop(0.6, 'rgba(206, 184, 150, 0.6)'); q.addColorStop(1, 'rgba(196, 174, 140, 0)'); g.fillStyle = q; g.fillRect(0, 0, 28, 28); }
  baked.set(name, c);
  return c;
}

export interface WalkNow {
  p: Platform;
  /** s since he landed on it, and since it broke; under 0: he has not, it has not */
  s: number; broke: number;
  /** him on it now, or where he was as it broke; his weight on the ropes (0..1) */
  at: number; load: number;
  /** the water's or the ground's top under it, px under the floor's top */
  below: number; wet: boolean;
  /** the planks whose splash has been made */
  splashed: Set<number>;
  /** what its two ends are tied to: the earth or the bough beside it; with nothing there an old post in the water, or, high up, a liana up to `up` (y; -Infinity: out of sight) */
  ends: ReadonlyArray<{ x: number; by: 'earth' | 'post' | 'liana'; up: number }>;
}
interface HungNow { p: Platform; /** s since he landed, under 0: nobody on it; how far down, how far it leans */ s: number; down: number; lean: number; ups: readonly [number, number] }
/** the underside of the lowest floor over (x, y): where a liana ends; none: it runs on */
const overIt = (all: readonly Platform[], x: number, y: number): number => all.reduce((a, q) => (q.type === 'solid' && x > q.x && x < q.x + q.width && q.y + q.height < y ? Math.max(a, q.y + q.height - 4) : a), -Infinity);
/** how thick the old rope is (px) */
const ROPE = 8;
/** a broken rope `t` s after it let go: held at (x, y), `long`, swung down from where it lay (`way` 1: it lay to the right) and hanging; six lengths, all of it `long` */
export function brokenRope(x: number, y: number, way: number, t: number, long: number): Array<readonly [number, number]> {
  const out: Array<readonly [number, number]> = [[x, y]], n = 6, fall = Math.exp(-4.2 * t) * Math.cos(t * 5.5);
  for (let i = 1; i <= n; i++) {
    // (its loose end is always a little behind the rest of it)
    const a = Math.PI / 2 - (Math.PI / 2) * fall * (0.55 + (0.45 * i) / n), [px, py] = out[i - 1];
    out.push([px + (way * Math.cos(a) * long) / n, py + (Math.sin(a) * long) / n]);
  }
  return out;
}
/** where what it hangs on is tied: where its level says, or to the floor over it, or out of sight */
const upTo = (all: readonly Platform[], p: Platform, x: number): number => (typeof p.ropes === 'number' ? p.ropes : overIt(all, x, p.y));

export class PlankPiece implements StagePiece {
  readonly kind = 'planks';
  readonly layers: readonly PieceLayer[] = ['world'];
  readonly walks: WalkNow[];
  readonly boards: HungNow[];
  private readonly water: readonly OpenWaterRow[];

  constructor(stage: GeneratedStage, walks: readonly Platform[], hung: readonly Platform[]) {
    const all = stage.platforms, tied = (p: Platform, x: number, out: number) => all.some((q) => q !== p && q.type === 'solid' && !q.hung && x + out > q.x && x + out < q.x + q.width && q.y <= p.y + 8 && q.y + q.height > p.y + 4);
    this.boards = hung.map((p) => ({ p, s: -1, down: 0, lean: 0, ups: [upTo(all, p, p.x + 20), upTo(all, p, p.x + p.width - 20)] as const }));
    this.water = stage.openWater ?? [];
    this.walks = walks.map((p) => {
      const mid = p.x + p.width / 2, w = this.water.find((q) => mid > q.x0 && mid < q.x1 && q.y > p.y), floor = floorUnder(stage.platforms.filter((q) => q !== p), mid, p.y + 20, 3000)?.y ?? p.y + 900, wet = !!w && w.y <= floor, below = (wet ? w!.y : floor) - p.y;
      return { p, s: -1, broke: -1, at: mid, load: 0, below, wet, splashed: new Set<number>(), ends: ([[p.x, -1], [p.x + p.width, 1]] as const).map(([x, out]) => (tied(p, x, out * 50) ? { x: x + out * 62, by: 'earth' as const, up: 0 } : below <= PLANKS.post ? { x: x + out * 9, by: 'post' as const, up: 0 } : { x: x - out * 20, by: 'liana' as const, up: upTo(all, p, x - out * 20) })) };
    });
    if ([...walks, ...hung].some((p) => p.ropes !== undefined)) stiltArtReady();
    boards(); looks(); warmBaskets(); for (const k of Object.keys(SIZE) as Pic[]) pic(k);
  }

  step(dt: number, host: PieceHost) {
    const h = host.player;
    for (const b of this.boards) {
      const on = h.grounded && host.standingOnId === b.p.id;
      b.s = on ? Math.max(0, b.s) + dt : -1;
      const want = on ? (BOARD.lean * (h.x - b.p.x - b.p.width / 2)) / (b.p.width / 2) : 0;
      b.down = on ? dipAt(b.s) : Math.max(0, b.down - (dt * BOARD.dip) / BOARD.back);
      b.lean += (want - b.lean) * Math.min(1, dt * 9);
    }
    for (const w of this.walks) {
      const p = w.p, hold = holdOf(p);
      if (p.broken) {
        if (w.broke < 0) {
          w.broke = 0;
          // (one small shake; a phone that asks for less motion gets none)
          if (Math.abs(w.at - h.x) < 1200 && !calmMotion()) host.shake(0.34);
        } else w.broke += dt;
        this.splashes(w, hold, host);
        continue;
      }
      if (p.fragileTimer === undefined) { if (w.s >= 0 || w.broke >= 0) this.whole(w); continue; }
      const was = w.s, on = h.grounded && host.standingOnId === p.id;
      w.s = Math.max(0, hold - p.fragileTimer);
      if (on) w.at = h.x;
      w.load = on ? loadAt(w.s) : Math.max(0.3, w.load - dt * 5);
      if (was < 0) sound.playLogKnock(host.easy);
      if (was < PLANKS.creak2 && w.s >= PLANKS.creak2) sound.playGate();
    }
  }
  private whole(w: WalkNow) { w.s = w.broke = -1; w.load = 0; w.splashed.clear(); }
  respawn() { for (const w of this.walks) if (!w.p.broken) this.whole(w); }

  /** each plank's splash as it goes in: the water's own ring and drops, and three of them heard */
  private splashes(w: WalkNow, hold: number, host: PieceHost) {
    if (!w.wet) return;
    for (let i = 0; i < planksOf(w.p.width); i++) {
      if (w.splashed.has(i)) continue;
      const q = fallenAt(w.p, i, w.broke, w.at, hold, w.below, true);
      if (q.down < 0) continue;
      w.splashed.add(i);
      host.openWater?.()?.burst(q.x, w.p.y + w.below, host.t, 5, 190);
      if (w.splashed.size % 4 === 1 && Math.abs(q.x - host.player.x) < 700) sound.playSplash(1);
    }
  }

  /** how far down the ropes let him (px), for his picture only */
  sink(host: PieceHost): number {
    const h = host.player;
    // (as it goes he comes up out of the sag while he falls, never in one jump)
    if (!h.grounded) { const w = this.walks.find((q) => q.p.broken && q.broke >= 0 && q.broke < 0.3 && h.vy >= 0 && Math.abs(h.x - q.at) < 90 && h.y > q.p.y - 4); return w ? sagAt(w.p, w.at, w.at, 1) * (1 - w.broke / 0.3) : 0; }
    const b = this.boards.find((q) => q.p.id === host.standingOnId);
    if (b) return b.down + Math.tan(b.lean) * (h.x - b.p.x - b.p.width / 2);
    const w = this.walks.find((q) => q.p.id === host.standingOnId && !q.p.broken);
    return w && w.s >= 0 ? sagAt(w.p, h.x, w.at, w.load) : 0;
  }

  /** standing on it he looks down at the first creak and up at us at the second; running, his legs come first; as it goes, up at us, falling */
  look(host: PieceHost): keyof typeof LOOK | null {
    const h = host.player;
    if (h.climbing || h.hanging || h.isVineSwinging || h.swim || h.isDoubleJumping || h.punching || h.kicking) return null;
    for (const w of this.walks) {
      if (w.p.broken) { if (w.broke >= 0 && w.broke < PLANKS.stare && !h.grounded && h.vy >= 0 && Math.abs(h.x - w.at) < 220 && h.y > w.p.y - 4) return 'us'; continue; }
      if (w.s < 0.06 || !h.grounded || host.standingOnId !== w.p.id || Math.abs(h.vx) > 60) continue;
      return w.s < PLANKS.creak2 ? 'down' : 'us';
    }
    return null;
  }
  drawHero(ctx: CanvasRenderingContext2D, host: PieceHost): boolean {
    const name = this.look(host), s = name && looks();
    if (!name || !s) return false;
    const f = LOOK[name], h = host.player;
    ctx.save(); ctx.translate(h.x, h.y); ctx.scale(h.facing, 1);
    ctx.drawImage(heroCoatSheet(s), f.x, f.y, f.w, f.h, -f.ax * POKEY_K, -f.ay * POKEY_K, f.w * POKEY_K, f.h * POKEY_K);
    ctx.restore();
    return true;
  }

  draw(ctx: CanvasRenderingContext2D, _layer: PieceLayer, host: PieceHost) {
    const v = host.view, x0 = v.x - 160, x1 = v.x + v.w + 160;
    for (const b of this.boards) if (b.p.x + b.p.width > x0 && b.p.x < x1) this.hung(ctx, b, v.y - 20);
    for (const w of this.walks) {
      const p = w.p;
      if (p.x + p.width < x0 || p.x > x1) continue;
      const n = planksOf(p.width), hold = holdOf(p), gone = p.broken && w.broke >= 0;
      const poses: Array<PlankPose & { down: number; loose: boolean }> = [];
      for (let i = 0; i < n; i++) {
        if (gone) poses.push({ ...fallenAt(p, i, w.broke, w.at, hold, w.below, w.wet), loose: w.broke > letGo(p, i, w.at) });
        else poses.push({ ...plankAt(p, i, w.s, w.at, w.load), down: -1, loose: false });
      }
      for (const e of w.ends) if (e.by === 'liana') this.liana(ctx, e.x, p.y + 4, Math.max(e.up, v.y - 20), p);
      if (gone) this.brokenEnds(ctx, w); else this.rope(ctx, w, poses, 1);
      poses.forEach((q, i) => { if (q.a > 0.01 && q.x > x0 && q.x < x1) this.plank(ctx, p, i, q, p.width / n); });
      if (!gone) this.rope(ctx, w, poses, 21);
      for (const e of w.ends) if (e.by === 'post') this.post(ctx, e.x, p.y, w.below);
      const peg = pic('peg');
      if (peg) for (const e of w.ends) if (e.by === 'earth') ctx.drawImage(peg, e.x - 15, p.y - 15, 30, 30);
      if (w.s >= PLANKS.creak2) this.dust(ctx, w, n, gone ? hold + w.broke : w.s);
      // (where each went in, one ring opening)
      if (gone && w.wet) for (const q of poses) if (q.down >= 0 && q.down < 0.7 && q.x > x0 && q.x < x1) drawAfter(ctx, q.x, p.y + w.below, q.down / 0.7, 46);
    }
  }

  private plank(ctx: CanvasRenderingContext2D, p: Platform, i: number, q: PlankPose & { loose: boolean }, each: number) {
    const s = boards(), w = each - PLANKS.gap, h = 29, lash = pic('lash'), was = ctx.globalAlpha;
    ctx.save();
    ctx.globalAlpha = was * q.a;
    ctx.translate(q.x, p.y + q.y);
    ctx.rotate(q.turn);
    // (turned about where he would stand; loose, about its own middle)
    const y = q.loose ? -h / 2 : -TOP + 3;
    const from = Math.floor(odd(p.id, i, 5) * 3) * 170, short = w < 56;
    // (a short plank is as thick as a long one: its two painted ends, met in the middle)
    if (s && short) for (const d of [0, 1]) { const half = w / 2 + 1, cut = (half / h) * 70; ctx.drawImage(s, from + (d ? 170 - cut : 0), 0, cut, 70, d ? 0 : -half, y, half, h); }
    else if (s) ctx.drawImage(s, from, 0, 170, 70, -w / 2 - 1, y, w + 2, (70 / 170) * (w + 2));
    else { ctx.fillStyle = '#6f4636'; ctx.fillRect(-w / 2, y, w, h); }
    if (lash) for (const d of short ? [0] : [-1, 1]) ctx.drawImage(lash, d * (w / 2 - 11) - 5, y - 3, 10, 36);
    ctx.restore();
  }
  /** an old post in the water (the game's own painted mooring post, slim), the ropes made fast round its head */
  private post(ctx: CanvasRenderingContext2D, x: number, y: number, below: number) {
    const k = 0.5;
    ctx.save(); ctx.translate(x, y - 14); ctx.scale(k, k); putPost(ctx, 0, 0, (below + 14) / k, POST_DEEP / k); ctx.restore();
  }
  /** a liana from (x, y) up to `up`: its picture laid end to end, never a loop in it */
  private liana(ctx: CanvasRenderingContext2D, x: number, y: number, up: number, p: Platform) {
    if (p.ropes !== undefined) {
      // (made fast round a peg where it is tied, when a level says where)
      const peg = p.ropes === up ? pic('peg') : null;
      drawRope(ctx, x, up, y, ROPE, false);
      if (peg) ctx.drawImage(peg, x - 13, up - 13, 26, 26);
      return;
    }
    const c = pic('liana');
    if (!c) return;
    for (let at = y; at > up; at -= STRAND) {
      const h = Math.min(STRAND, at - up);
      ctx.drawImage(c, 0, (STRAND - h) * DENSITY, 40 * DENSITY, h * DENSITY, x - 20, at - h, 40, h);
    }
  }
  /** old boards end to end on two lianas, bound straight round */
  private hung(ctx: CanvasRenderingContext2D, b: HungNow, top: number) {
    const p = b.p, n = plankCount(p.width), each = p.width / n, mid = p.x + p.width / 2, s = boards(), lash = pic('lash');
    for (const [i, x] of [p.x + 20, p.x + p.width - 20].entries()) this.liana(ctx, x, p.y + b.down + Math.tan(b.lean) * (x - mid) + 6, Math.max(b.ups[i], top), p);
    ctx.save();
    ctx.translate(mid, p.y + b.down);
    ctx.rotate(b.lean);
    for (let i = 0; i < n; i++) {
      const x = -p.width / 2 + i * each - 3, w = each + 6;
      if (s) ctx.drawImage(s, Math.floor(odd(p.id, i, 5) * 3) * 170, 0, 170, 70, x, -TOP + 3 + (odd(p.id, i) - 0.5) * 2, w, 34);
      else { ctx.fillStyle = '#6f4636'; ctx.fillRect(x, -TOP + 3, w, 30); }
    }
    if (lash) for (let i = 0; i <= n; i++) for (const d of i === 0 ? [20] : i === n ? [-20] : [0]) ctx.drawImage(lash, -p.width / 2 + i * each + d - 5, -TOP, 10, 36);
    ctx.restore();
  }
  /** a rope from end to end through every joint, `dy` px under the walking line */
  private rope(ctx: CanvasRenderingContext2D, w: WalkNow, poses: readonly PlankPose[], dy: number) {
    const p = w.p, [a, b] = w.ends, lead = dy > 9 ? 8 : -6;
    ctx.lineCap = ctx.lineJoin = 'round';
    ctx.beginPath();
    ctx.moveTo(a.x, p.y + (a.by === 'liana' ? dy : lead));
    for (const q of poses) ctx.lineTo(q.x, p.y + q.y + dy);
    ctx.lineTo(b.x, p.y + (b.by === 'liana' ? dy : lead));
    ctx.strokeStyle = '#2b201c'; ctx.lineWidth = 5.4; ctx.stroke();
    ctx.strokeStyle = '#b89f76'; ctx.lineWidth = 3; ctx.stroke();
  }
  /** what is left: two rope ends at each side, swung down and hanging */
  private brokenEnds(ctx: CanvasRenderingContext2D, w: WalkNow) {
    const p = w.p, t = w.broke;
    if (p.ropes !== undefined) {
      // (the very rope it hung on, one at each side)
      for (const [e, way] of [[w.ends[0], 1], [w.ends[1], -1]] as const) drawRopeBent(ctx, brokenRope(e.x, p.y + (e.by === 'liana' ? 4 : -6), way, t, 112 * Math.min(1, p.width / 200)), ROPE);
      return;
    }
    ctx.lineCap = 'round';
    ctx.beginPath();
    for (const [x, way, d] of [[w.ends[0].x, 1, 1], [w.ends[1].x, -1, 1], [w.ends[0].x, 1, 21], [w.ends[1].x, -1, 21]] as const) {
      const a = Math.PI / 2 - (Math.PI / 2) * Math.exp(-4.2 * t) * Math.cos(t * 5.5 + (d > 9 ? 0.3 : 0)), l = (d > 9 ? 88 : 118) * Math.min(1, p.width / 260), y = p.y + (d > 9 ? 8 : -6);
      ctx.moveTo(x, y);
      ctx.quadraticCurveTo(x + way * Math.cos(a * 0.7) * l * 0.5, y + Math.sin(a * 0.7) * l * 0.5, x + way * Math.cos(a) * l, y + Math.sin(a) * l);
    }
    ctx.strokeStyle = '#2b201c'; ctx.lineWidth = 5.4; ctx.stroke();
    ctx.strokeStyle = '#b89f76'; ctx.lineWidth = 3; ctx.stroke();
  }
  /** dust out of every joint, from him outward */
  private dust(ctx: CanvasRenderingContext2D, w: WalkNow, n: number, s: number) {
    const c = pic('puff'), p = w.p, was = ctx.globalAlpha;
    if (!c) return;
    for (let i = 0; i <= n; i++) for (let k = 0; k < 4; k++) {
      const x = p.x + (i * p.width) / n, t = s - PLANKS.creak2 - (Math.abs(x - w.at) / (p.width / n)) * PLANKS.wave - k * 0.09;
      if (t <= 0 || t >= PLANKS.dust) continue;
      const u = t / PLANKS.dust, a = odd(p.id, i, 6 + k), b = odd(p.id, i, 9 + k), r = (8 + 9 * b) * (1 + 1.5 * u);
      ctx.globalAlpha = was * (1 - u) * (0.5 + 0.45 * a);
      ctx.drawImage(c, x + (a - 0.5) * (18 + 60 * u) - r, p.y + 14 + (30 + 46 * b) * u * (0.6 + u) - r, r * 2, r * 2);
    }
    ctx.globalAlpha = was;
  }
}
let calm: boolean | null = null;
/** the phone asks for less motion */
const calmMotion = (): boolean => (calm ??= typeof window !== 'undefined' && !!window.matchMedia?.('(prefers-reduced-motion: reduce)').matches);

export const PLANK_PIECE: PieceKind = { id: 'planks', start: (stage) => { const w = stage.platforms.filter((p) => p.planks), h = stage.platforms.filter((p) => p.hung === 'board'); return w.length || h.length ? new PlankPiece(stage, w, h) : null; } };
