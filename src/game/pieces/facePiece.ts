/**
 * pieces/facePiece — STONES WITH A FACE on the piece hook (faceStone.ts has the rule; direct/lay.ts Beat.faces lays them): steps each
 * row, moves its answering stone and whoever stands on it, sounds it and draws it. `log` is what each stone did and when (game time),
 * for the tests and the toy's play log. It never hurts him, and names no stage.
 */
import type { PieceHost, PieceKind, PieceLayer, StagePiece } from '../stagePiece.types.ts';
import type { Platform } from '../types.ts';
import { sound } from '../audio.ts';
import { loadAsks } from '../askStone.ts';
import { loadGolemHand } from '../golemHandArt.ts';
import { drawGreatFinger, drawGreatPalm, drawGreatTips } from './greatHandArt.ts';
import { FACE, GATE, breathNow, faceLook, stoneLook, shineHead, shineWalls, handTips, OPEN_HAND, TIPS, HURRY, SHINE, newFaceRun, stepFace, drowse, faceTop, type FaceEvent, type FaceLaid, type FaceRun } from '../faceStone.ts';
import { drawDust, drawFaceStone, drawGate, drawGroove, drawOwnGroove, drawShine, drawWallShine } from '../faceArt.ts';
import { liftOver } from '../puzzlePlay.ts';

/** half his body, as the walls hold him (engine.ts): a stone coming up beside him moves him aside, never through him */
const HALF = 19;
/** a rising stone's top this little over his feet (px) takes him up on to it as he steps on: the engine's mantle (physics.ts FORGIVE) */
const HOIST = 26;
/** a finger that gives sinks this far under him before it bends away (px) */
const TIP_SINKS = 9;
/** the hand's fingers by how high they stand over its palm (px): standing, half way down, nearly flat, flat; and as he falls to it they are flat with his feet still `clear` over it, `down` px for each he falls */
const FOLD = { stands: 95, half: 48, lies: 10, clear: 60, down: 0.8, /** higher than this they stand as wide as the hole; from there down they close by this share of it */ open: 330, close: 0.36 } as const;

export class FacePiece implements StagePiece {
  readonly kind = 'face';
  /** its breath is heard (the toy's switch; ENG-W6MUD) */
  static breathes = true;
  readonly layers: readonly PieceLayer[] = ['world'];
  readonly runs: FaceRun[];
  readonly log: Array<{ t: number; row: number; what: Exclude<FaceEvent, null> }> = [];
  private readonly his = { x: 0, y: 0 };
  private ask: Array<Platform | undefined> = [];
  private stone: Array<Platform | undefined> = [];
  /** a finger that has bent away (FaceRow.bends): since when (s) */
  private sunk: number[] = [];
  /** how often he was put back while this row's answer was on its way (FaceRow.soon) */
  readonly missed: number[] = [];
  /** the tiles that may come to lie on each asking stone (crackTile.ts) */
  private weights: Platform[][] = [];

  constructor(readonly rows: readonly FaceLaid[]) {
    this.runs = rows.map(newFaceRun);
    loadAsks();
    if (rows.some((l) => l.hand)) loadGolemHand('buried');
  }

  private find(host: PieceHost) {
    if (this.stone.length && this.stone.every((q) => q && host.platforms.includes(q))) return;
    const by = (id: number) => host.platforms.find((q) => q.id === id);
    this.ask = this.rows.map((l) => by(l.ask));
    this.stone = this.rows.map((l) => by(l.stone));
    this.weights = this.rows.map((l) => host.platforms.filter((q) => q.weighs === l.ask));
  }

  step(dt: number, host: PieceHost) {
    this.find(host);
    const p = host.player;
    this.rows.forEach((l, i) => {
      const r = this.runs[i], s = this.stone[i];
      if (!s) return;
      // (and at the great hand: from his sill till he is up and out of it)
      if (l.hand && this.ask[i] && p.x > this.ask[i]!.x - 220 && p.x < s.x + s.width + 260 && p.y < l.baseY + 2 && p.y > l.baseY - l.rise - 160) host.clear();
      if (l.hand || l.bends !== undefined) this.reaches(l, r, i, dt, host);
      this.sunk[i] = this.ask[i]?.broken ? (this.sunk[i] ?? 0) + dt : 0;
      if (l.after !== undefined) drowse(r, this.runs[l.after]);
      const rides = p.grounded && host.standingOnId === l.stone;
      const across = p.x + HALF > s.x + 1 && p.x - HALF < s.x + s.width - 1;
      // (a gate waits for whoever is under it)
      const held = l.gate ? r.phase === 'back' && r.up <= GATE.fits && across && p.y > s.y + s.height && p.y - GATE.fits < l.baseY + l.gate.h : !rides && r.phase === 'back' && liftOver(s, l.baseY, p.x, p.y) && across;
      const ev = stepFace(l, r, dt, p.grounded && host.standingOnId === l.ask, held, breathNow(host.easy), l.gate ? this.atGate(l, s, p) : l.ask !== l.stone && rides, this.weights[i].some((q) => !q.broken));
      // (it breathes in for as long as he waits, on its own clock, and out as it moves: audio/stoneBreath.ts, ENG-W6MUD)
      if (FacePiece.breathes) {
        const side = Math.max(-1, Math.min(1, (s.x + s.width / 2 - p.x) / 400));
        if (r.phase === 'breath') sound.breathIn(`face:${i}`, r.t / r.breath, r.breath - r.t, side);
        else if (ev === 'move') sound.breathOut(`face:${i}`, side);
      }
      // (the open hand takes him up again, however often it has carried him down: he need not step off it first)
      if (l.hand && l.ask === l.stone && ev === 'shut') r.on = false;
      const y = l.baseY - r.up, dy = y - s.y;
      if (dy) { if (l.gate) s.y = y; else this.move(s, l, y, dy, rides, host); }
      if (ev === 'move' && l.soon && (this.missed[i] ?? 0) >= l.soon.after) r.up = l.soon.up;
      if (ev) {
        this.log.push({ t: host.t, row: i, what: ev });
        if (ev === 'top') host.moment?.(faceTop(i));
        if (ev === 'heard' || ev === 'peek') sound.playStoneHears();
        else if (ev === 'move' || ev === 'back') sound.playCrumble(); // (stone on stone: 'lift' is a rope and leaves; SCOUT-W7, the lead)
        else if (ev === 'top' || ev === 'shut') sound.playKnock();
      }
    });
  }

  /** a stone that bends away sinks a little under him as it gives (and he with it); and how long ago the first tile over its palm went */
  private reaches(l: FaceLaid, r: FaceRun, i: number, dt: number, host: PieceHost) {
    const a = this.ask[i]!, s = this.stone[i]!, on = host.player.grounded && host.standingOnId === l.ask;
    this.tip[i] ??= a.y;
    const y = this.tip[i] + (l.bends === undefined || r.phase === 'shut' ? 0 : TIP_SINKS * (r.phase === 'breath' ? Math.min(1, r.t / l.bends) : 1)), dy = y - a.y;
    if (dy) { a.y = y; if (on) host.player.y += dy; }
    const gone = r.phase === 'move' || (r.phase === 'breath' && host.platforms.some((q) => q.type === 'fragile' && q.broken && q.id !== l.ask && Math.abs(q.y - this.tip[i]) < 2 && q.x + q.width > s.x && q.x < s.x + s.width));
    // (its fingers climb, and he falls: it comes for him)
    const sh = l.shines, q = host.player;
    if (sh && r.phase === 'move' && r.up >= TIPS.climbs * (l.baseY - sh.out) && !q.grounded && q.vy > 0 && q.y > sh.to + HURRY.under && q.x > s.x - HALF && q.x < s.x + s.width + HALF) r.up = Math.max(r.up, Math.min(l.baseY - q.y - HURRY.room, r.up + HURRY.speed * dt));
    this.reach[i] = gone || (this.reach[i] > 0 && r.phase !== 'shut' && r.phase !== 'back') ? (this.reach[i] ?? 0) + dt : 0;
  }
  /** where a finger's tip stands before he comes (y); since when the first tile over the palm has been gone (s; 0: none has) */
  private readonly tip: number[] = [];
  readonly reach: number[] = [];
  /** where the fingertips were drawn last, and when */
  private readonly tips: Array<{ y: number; t: number } | undefined> = [];
  /** the palm's fingers lie, till the hand has gone home */
  private readonly flat: boolean[] = [];

  /** he has come up to a gate: shut, it opens its eyes, looks at the stone he should ask, and shuts them (as an answering stone trodden on does) */
  private atGate(l: FaceLaid, s: Platform, p: PieceHost['player']): boolean {
    return p.grounded && Math.abs(p.y - (l.baseY + l.gate!.h)) < 8 && Math.abs(p.x - s.x - s.width / 2) < GATE.near;
  }

  /** the stone's top to `y`, its body down to the ground it stands in, and him with it, or out of its way */
  private move(s: Platform, l: FaceLaid, y: number, dy: number, rides: boolean, host: PieceHost) {
    const p = host.player;
    s.y = y;
    s.height = FACE.h + (l.baseY - y);
    if (rides) p.y += dy;
    else if (dy < 0 && p.y > y + 2 && p.y <= l.baseY + 2 && p.x + HALF > s.x && p.x - HALF < s.x + s.width) {
      const left = p.x < s.x + s.width / 2, over = p.x > s.x && p.x < s.x + s.width, toward = left ? p.vx > 20 : p.vx < -20;
      if (p.y - y <= HOIST && p.vy >= -120 && (over || toward)) {
        // (its top has just come past his feet as he steps on to it: he is on it, as the engine's own lip takes him)
        p.y = y;
        p.vy = 0;
        p.x = Math.max(s.x - 4, Math.min(s.x + s.width + 4, p.x));
      } else {
        // (a foot over its edge as it comes up: eased off to the side his middle is on; walking into it, held there)
        const to = left ? s.x - HALF : s.x + s.width + HALF, d = Math.abs(to - p.x);
        p.x += Math.sign(to - p.x) * (toward ? d : Math.min(8, d));
        if (toward) p.vx = 0;
      }
    }
  }

  respawn(host: PieceHost) {
    this.find(host);
    sound.cutBreath();
    this.rows.forEach((l, i) => {
      if (this.runs[i].phase === 'breath' || this.runs[i].phase === 'move') this.missed[i] = (this.missed[i] ?? 0) + 1;
      this.runs[i] = newFaceRun();
      this.reach[i] = 0; this.flat[i] = false;
      if (this.tip[i] !== undefined && this.ask[i]) this.ask[i]!.y = this.tip[i];
      const s = this.stone[i];
      if (s) { s.y = l.baseY; s.height = l.gate?.h ?? FACE.h; }
    });
  }

  draw(ctx: CanvasRenderingContext2D, _layer: PieceLayer, host: PieceHost) {
    this.find(host);
    const v = host.view, x0 = v.x - 200, x1 = v.x + v.w / v.zoom + 200;
    this.rows.forEach((l, i) => {
      const a = this.ask[i], s = this.stone[i], r = this.runs[i];
      if (!a || !s || Math.max(a.x + a.width, s.x + s.width) < x0 || Math.min(a.x, s.x) > x1) return;
      const look = faceLook(r, l.gate), his = this.his;
      his.x = host.player.x; his.y = host.player.y - 50;
      const lit = shineHead(l, r);
      if (lit !== null && !l.hand) {
        const walls = shineWalls(l, r)!;
        drawShine(ctx, s.x, s.width, lit, s.y);
        drawWallShine(ctx, Math.min(a.x, s.x), Math.max(a.x + a.width, s.x + s.width) - Math.min(a.x, s.x), SHINE.wide, walls.y, s.y, walls.u, r.t);
      }
      if (l.hand) { this.drawHand(ctx, l, a, s, i, look.light, r.t, host); return; }
      // (a finger that bent away takes its pole down with it)
      const sunk = a.broken ? this.sunk[i] ?? 0 : 0, down = 0.5 * SHINE.g * sunk * sunk;
      if (sunk > SHINE.sinks) { drawFaceStone(ctx, s.x, s.y, s.width, l.baseY + FACE.h, stoneLook(r), his); return; }
      if (sunk) { ctx.save(); ctx.translate(0, down); }
      drawGroove(ctx, l.groove, look.light);
      if (sunk) { drawFaceStone(ctx, a.x, a.y, a.width, a.y + a.height, look, his); ctx.restore(); }
      if (!l.gate && (r.phase === 'move' || (r.phase === 'back' && r.up < l.rise))) drawDust(ctx, s.x, s.width, l.baseY, r.t);
      if (a !== s && !a.broken) drawFaceStone(ctx, a.x, a.y, a.width, a.y + (a.type === 'fragile' ? a.height : FACE.h), look, his);
      const peeks = a !== s && r.phase === 'shut' && r.peek > 0;
      if (peeks) { his.x = a.x + a.width / 2; his.y = a.y; }
      if (l.gate) { drawGate(ctx, s.x, l.baseY, s.width, s.y + l.gate.h, stoneLook(r, l.gate), his, r.phase === 'back' ? r.t : 0); return; }
      drawFaceStone(ctx, s.x, s.y, s.width, l.baseY + FACE.h, a === s ? look : stoneLook(r), his);
      if (a === s) drawOwnGroove(ctx, s.x, s.y, s.width, look.light);
    });
  }
  /** how much of the finger's print is lit (0..1). One that bends away under him never lights: any light on it said 'well done, stay' (READ-1, READ-2; the lead, 12-23) */
  printLit(l: FaceLaid, i: number): number { const r = this.runs[i]; return r.phase === 'shut' ? 0 : l.bends !== undefined ? 0 : r.phase === 'breath' ? Math.min(1, r.t / (0.6 * r.breath)) : 1; }
  /** the great hand: its finger, which bends away under him and goes down into the hole, and its palm coming up out of it */
  private drawHand(ctx: CanvasRenderingContext2D, l: FaceLaid, a: Platform, s: Platform, i: number, light: number, t: number, host: PieceHost) {
    const sunk = a.broken ? this.sunk[i] ?? 0 : 0, heard = this.runs[i].phase === 'shut' ? 0 : this.runs[i].phase === 'breath' ? light : 1;
    // (they climb, they never leap: a palm that comes sooner brings them up quicker)
    const to = handTips(l, this.runs[i], this.reach[i] ?? 0), sh = l.shines, was = this.tips[i], since = Math.max(0, Math.min(0.1, host.t - (was?.t ?? host.t)));
    const top = to === null ? null : was && was.y > to ? Math.max(to, was.y - TIPS.fast * since) : to;
    this.tips[i] = top === null ? undefined : { y: top, t: host.t };
    // (THE FINGERS LIE DOWN for him: how high they still stand over the palm; as he comes down on it they fold, flat before his feet are there, and so they stay)
    const p = host.player, falls = !p.grounded && p.vy > 0 && p.y < s.y + 4 && p.x > s.x - HALF && p.x < s.x + s.width + HALF;
    let high = top === null ? 0 : s.y - top;
    if (falls) high = Math.min(high, Math.max(0, (s.y - p.y - FOLD.clear) * FOLD.down));
    // (he stands on it: flat, whichever frames were drawn on the way)
    if (this.runs[i].phase === 'shut') this.flat[i] = false; else if (host.standingOnId === l.stone || (high < FOLD.lies && this.runs[i].phase === 'move' && (falls || top === null))) this.flat[i] = true;
    if (this.flat[i]) high = 0;
    // (while they stand they are drawn over the hand half folded, whose own are behind them: its flat ones as well made eight)
    const fold = high < FOLD.lies ? undefined : high >= FOLD.half ? 0 : 1;
    // (lying open, its arm goes down into the ground it lies in)
    if (a === s) { ctx.save(); ctx.beginPath(); ctx.rect(s.x - 60, s.y - 200, s.width + 120, l.baseY + OPEN_HAND - s.y + 200); ctx.clip(); }
    drawGreatPalm(ctx, s.x, s.y, s.width, l.baseY + FACE.h, heard, fold);
    if (a === s) ctx.restore();
    // (from as wide as the hole they draw together over the hand they belong to, where its half folded ones stand)
    const near = FOLD.close * Math.max(0, Math.min(1, (FOLD.open - high) / (FOLD.open - FOLD.stands)));
    if (high >= FOLD.stands && sh && top !== null) drawGreatTips(ctx, s.x + s.width * near, s.width * (1 - near), s.y - high, Math.min(s.y, sh.from + 80), Math.max(0, Math.min(1, 1 - (top - sh.to - TIPS.near) / (TIPS.seen - TIPS.near))), host.t);
    if (sunk > SHINE.sinks || a === s) return;
    const foot = l.shines?.from ?? a.y + 460, fall = 0.5 * SHINE.g * sunk * sunk;
    ctx.save();
    // (it does not break off: it bends back and goes down into its hole, and stays in it: never over the rock beside it)
    ctx.beginPath(); ctx.rect(a.x - 3, a.y - 40, a.width + s.width + 8, foot - a.y + 40); ctx.clip();
    if (sunk) { ctx.translate(a.x + a.width, a.y + 420 + fall); ctx.rotate(Math.min(1, sunk / SHINE.sinks) * 0.2); ctx.translate(-a.x - a.width, -a.y - 420); }
    drawGreatFinger(ctx, a.x, a.y, a.width, foot + 20, this.printLit(l, i), t, sunk || !l.bends || this.runs[i].phase !== 'breath' ? 0 : 0.25 + 0.75 * Math.min(1, t / l.bends));
    ctx.restore();
  }
}

export const FACE_PIECE: PieceKind = {
  id: 'face',
  start(stage) {
    return stage.faces?.length ? new FacePiece(stage.faces) : null;
  },
};
