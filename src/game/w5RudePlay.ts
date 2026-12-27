/**
 * World 5's rude pieces, run during a stage (ENG-W5G; the rules in w5Rude.ts, the look in w5RudeLook.ts, the rows laid by w5RudeLay.ts). W5Play
 * holds one of these when a stage has rude rows and hands it each frame (w5Play.ts, the block marked ENG-W5G).
 *
 * Everything a row remembers is its one state (newX), on its own clock, so restartRoom puts any row back to a fresh start in one call and lets
 * go of him: out from under a cloth, awake.
 */
import { BUTLER_BOX, butlerBox, type DangerBox } from './w5Kit.ts';
import type { Collectible, InputState, Platform, PlayerState as Player } from './types.ts';
import type { W5Host } from './w5Play.ts';
import { isStill } from './patience.ts';
import { heroFeet, heroMid } from './heroPoint.ts';
import { drawDotFrame, flyFrame, poseFrame } from './dotSprite.ts';
import { drawSteam } from './w5Look.ts';
import { drawLeafOver } from './leafSprites.ts';
import { steamPuff } from './w5Art.ts';
import { warmW5Butler } from './w5Creatures.ts';
import { inSight } from './w5Sight.ts';
import {
  atMouth, bellSeen, boughSpan, bloomUp, CAMP, CLOTH, creepShare, CUP, HALF, inSpan, newCamp, newCloth, newCupper, newPourer, newThirsty, newTug, politeNow, POUR, respawnedBefore, RUDE_LINES,
  rudeMoment, stepCamp, stepCloth, stepCupper, stepPourer, stepThirsty, stepTug, THIRST, TUG, tugOut, tugShows, drawerSpan,
  type CampState, type ClothState, type CupperState, type Pourer, type PourerState, type RudeRows, type ThirstyState, type Tug, type TugState,
} from './w5Rude.ts';
import { drawBowSparks, drawBowTail, underPic, drawChina, drawCloth, drawLimb, limbPic, drawHotDrop, drawLeafRun, drawRude, drawTag, drawTailTip, tablePic, TEA, warmRude } from './w5RudeLook.ts';

/** what W5Play hands on each frame; `miss`: a room (5-9) takes a set-back itself (ROOM-RESTART rule 5) */
export type RudeHost = W5Host & { miss?: (why: string) => boolean };
/** what the rows may be named by in the game */
export type RudeStage = RudeRows & { way?: -1 | 1 };

/** a piece comes into view this far ahead (px): its first-time line (w5Play.ts SEE) */
const SEE = 560;
/** his glide leaf held over him: its width, how far over his feet (ducked), how near a butler it comes out (px), and how fast (s) */
const LEAF = { w: 84, up: 58, near: 170, open: 0.14 } as const;
/** Dot, by him, on her errands: beside his head, on the side away from where he faces */
const DOT = { side: 44, up: 74, k: 0.6 } as const;
/** the bell's own soft pink light, so it is found among the leaves at dusk */
function glow(ctx: CanvasRenderingContext2D, x: number, y: number, r: number, a: number): void {
  const g = ctx.createRadialGradient(x, y, 2, x, y, r);
  g.addColorStop(0, `rgba(255, 190, 220, ${0.55 * a})`);
  g.addColorStop(1, 'rgba(255, 190, 220, 0)');
  ctx.fillStyle = g;
  ctx.fillRect(x - r, y - r, r * 2, r * 2);
}
const smooth = (u: number): number => { const v = Math.max(0, Math.min(1, u)); return v * v * (3 - 2 * v); };

export class RudePlay {
  private cloths: ClothState[] = [];
  private pourers: PourerState[] = [];
  private thirsty: ThirstyState[] = [];
  private cuppers: CupperState[] = [];
  private tugs: TugState[] = [];
  private camps: CampState[] = [];
  private plats = new Map<number, Platform>();
  /** which cloth he is under (-1: none) */
  private under = -1;
  /** out past an end with the duck still held: he stands up all the same, until it is let go or he turns back */
  private rise = false;
  /** a pour or a cup has sat him: seconds left, and until when no pour takes him again */
  private doze = 0;
  /** sat in the empty chair (NoteChair.stop), this long more (s): never the tea's doze, so no mistake is counted and no tea is spared him */
  private seat = 0;
  private spare = 0;
  private zzz = 0;
  private player: Player | null = null;
  /** the note each empty chair holds, by its collectible's id */
  private noteOf = new Map<number, number>();
  private pics = new Map<string, HTMLCanvasElement>();
  /** his leaf over his head on a tray under a butler (0 folded .. 1 out); the tea is on it now; the next patter in (s) */
  private leaf = 0;
  private wet = false;
  private patter = 0;
  /** he crept this frame (the china hops) */
  private moving = false;
  /** the floor he stands on, or took off from (his feet's y) */
  private stood?: number;

  constructor(private readonly w: RudeStage, platforms: Platform[]) {
    this.cloths = (w.cloths ?? []).map(newCloth);
    this.pourers = (w.pourers ?? []).map(newPourer);
    this.thirsty = (w.thirsty ?? []).map(newThirsty);
    this.cuppers = (w.cuppers ?? []).map(newCupper);
    this.tugs = (w.tugs ?? []).map(newTug);
    this.camps = (w.noteChairs ?? []).map(newCamp);
    for (const q of platforms) this.plats.set(q.id, q);
    (w.noteChairs ?? []).forEach((c, i) => { if (c.note !== undefined) this.noteOf.set(c.note, i); });
    this.place();
    warmRude({ tea: !!w.pourers?.length, guard: !!w.sleepers?.length, note: !!w.noteChairs?.length });
    if (w.pourers?.length || w.cuppers?.length) warmW5Butler();
  }

  /** every platform of these rows where its state has it */
  private place(): void {
    const set = (id: number | undefined, there: boolean) => {
      const q = id === undefined ? undefined : this.plats.get(id);
      if (q) q.broken = !there;
    };
    (this.w.cloths ?? []).forEach((c, i) => {
      const s = this.cloths[i];
      // (open while he is under it: he passes through where the table's side was; nobody else walks there)
      set(c.soft, !s.under && !s.off);
      set(c.bare, !s.under && s.off);
    });
    (this.w.thirsty ?? []).forEach((f, i) => set(f.bloom, bloomUp(this.thirsty[i])));
    (this.w.tugs ?? []).forEach((g, i) => set(g.step, tugOut(this.tugs[i])));
  }

  // ───────────── what the engine and the bots ask ─────────────

  /** he creeps: low, whatever his thumb does (engine.ts: p.ducking) */
  get creeping(): boolean {
    return this.under >= 0;
  }
  /** the held duck is not the engine's to brake him with: he creeps on it, or he has just come out and stands up (engine.ts) */
  get ownDuck(): boolean {
    return this.under >= 0 || this.rise;
  }
  /** near enough a cloth's mouth, or in it, for a slide down to creep even while the thumb steers (touchGestures.ts inCover) */
  get cover(): boolean {
    const p = this.player;
    // (and all along the creep up to it: the same slide down that ducks him early keeps creeping him)
    return !!p && (this.under >= 0 || (this.w.cloths ?? []).some((c) => atMouth(c, { x: heroMid(p), feet: heroFeet(p), grounded: p.grounded })));
  }
  /** sat by a pour or a cup: his thumb is not his for this moment */
  get dozing(): boolean {
    return this.doze > 0;
  }
  /** Dot is out in the stage herself (at a ribbon, with the note): no second Dot by him */
  dotOut(): boolean {
    return this.dotAt(0) !== null;
  }
  /** the rows and their states, for the bots' skills, the tests and the stills */
  get view(): { w: RudeStage; cloths: readonly ClothState[]; pourers: readonly PourerState[]; thirsty: readonly ThirstyState[]; cuppers: readonly CupperState[]; tugs: readonly TugState[]; camps: readonly CampState[]; under: number } {
    return { w: this.w, cloths: this.cloths, pourers: this.pourers, thirsty: this.thirsty, cuppers: this.cuppers, tugs: this.tugs, camps: this.camps, under: this.under };
  }

  /**
   * His thumb, before the engine moves him: under a cloth (or ducked at its mouth) the duck is ours (ownDuck), so left and right creep him and a
   * jump or a swing does nothing; sat by a pour, nothing is his for a moment (step's share of speed).
   */
  controls(inp: InputState, p: Player): void {
    this.player = p;
    const still = () => Object.assign(inp, { up: false, jumpPressed: false, jumpHeld: false, punchPressed: false, kickPressed: false, megaPunchPressed: false });
    if (this.doze > 0 || this.seat > 0) {
      still();
      this.place();
      return;
    }
    const steer = inp.left && !inp.right ? -1 : inp.right && !inp.left ? 1 : 0;
    const x = heroMid(p);
    if (!inp.down) this.rise = false;
    const was = this.under;
    this.under = -1;
    (this.w.cloths ?? []).forEach((c, i) => {
      const back = steer !== 0 && ((c.x0 + c.x1) / 2 - x) * steer > 0;
      const down = inp.down && (!this.rise || back);
      const free = !p.climbing && !p.hanging && !p.isVineSwinging;
      const s = stepCloth(c, this.cloths[i], { x, feet: heroFeet(p), grounded: p.grounded && free, down, steer });
      // (he has just come out past an end: up he gets, the duck held or not)
      if (this.cloths[i].under && was === i && inp.down && !inSpan(c, x) && !back && steer !== 0) { this.rise = true; s.under = false; }
      this.cloths[i] = s;
      if (s.under) this.under = i;
    });
    // (never written into the held keys (left, right, down): a key or a thumb held through this moment is still held after it)
    if (this.under >= 0) still();
    this.place();
  }

  /** one frame: his share of speed (the creep) */
  step(dt: number, h: RudeHost): number {
    const p = h.player, w = this.w, easy = !!h.easy;
    this.player = p;
    if (this.placed) this.putBack(p);
    const x = heroMid(p), feet = heroFeet(p);
    const ahead = (ax: number, y: number, far = SEE) => inSight(p, ax, y, far);
    const say = (text: string, s = 4, at?: { x0: number; x1: number; y: number }) => h.tip(`tip:${text}`, text, s, undefined, at);
    const free = p.grounded && !p.climbing && !p.hanging && !p.isVineSwinging;
    const still = free && isStill(p) && h.steer === 0 && this.doze <= 0;
    this.moving = this.under >= 0 && Math.abs(p.vx) > 10;
    // (a hop is still by the thing he hops at: the floor he took off from)
    if (p.grounded || p.climbing || p.hanging || p.isVineSwinging || this.stood === undefined) this.stood = feet;
    const stood = this.stood;

    // he wakes by himself
    this.seat = Math.max(0, this.seat - dt);
    const wasDoze = this.doze;
    this.doze = Math.max(0, this.doze - dt);
    this.spare = Math.max(0, this.spare - dt);
    if (wasDoze > 0 && this.doze <= 0) this.spare = POUR.spare;
    const sit = (why: string) => {
      if (this.doze > 0 || this.spare > 0 || h.miss?.(why)) return;
      this.doze = POUR.sit;
      this.zzz = 0;
      p.vx = 0;
      h.sfx('sink');
    };

    for (const c of w.cloths ?? []) if (!c.told && ahead(c.x0, c.y)) say(RUDE_LINES.cloth, 4, { x0: c.x0, x1: c.x1, y: c.y });

    // the pouring butlers, and where each pour that began this frame falls
    const pours: Array<{ x: number; y: number }> = [];
    (w.pourers ?? []).forEach((b, i) => {
      if (ahead(b.x0, b.y, 700)) say(b.rail ? RUDE_LINES.duck : RUDE_LINES.pour, 4, { x0: b.x0, x1: b.x1, y: b.y });
      const r = stepPourer(b, this.pourers[i], { x, feet, grounded: free, easy, low: free && p.ducking }, dt);
      this.pourers[i] = r.s;
      const near = Math.abs(r.s.x - x) < 700;
      if (r.tipped && near) h.sfx('ring');
      if (r.poured) {
        pours.push({ x: r.s.x, y: b.y });
        if (near) h.sfx('puff');
      }
      // (hot: a heart on Normal and he goes on; under a table the cloth takes the heat, and on Easy he only sits)
      if (r.hit && b.hot && !easy && this.under < 0) { if (!h.miss?.('hot')) { h.hurt?.(); h.sfx('puff'); } } else if (r.hit) sit('pour');
    });

    // (his leaf: up as he ducks on the tray near a butler over the rail, a soft patter while the tea is on it)
    const by = (w.pourers ?? []).findIndex((b) => b.rail && Math.abs(b.x0 - x) < LEAF.near && feet > b.perch && feet < b.y - 20);
    const held = by >= 0 && free && !!p.ducking;
    this.leaf = Math.max(0, Math.min(1, this.leaf + (held ? dt : -dt) / LEAF.open));
    this.wet = held && this.pourers[by].phase === 'pour' && Math.abs(this.pourers[by].x - x) < LEAF.w * 0.42;
    this.patter = this.wet ? this.patter - dt : 0;
    if (this.wet && this.patter <= 0) { h.sfx('patter'); this.patter = 0.26; }

    // the thirsty flowers: the same pour waters them; one he has been by a good while the butler sees to himself
    (w.thirsty ?? []).forEach((f, i) => {
      const r = stepThirsty(f, this.thirsty[i], { x, feet, easy, pours: pours.filter((q) => Math.abs(q.y - f.y) < 1).map((q) => q.x) }, dt);
      this.thirsty[i] = r.s;
      if (r.drank) h.sfx(r.stood ? 'free' : 'wiggle');
      if (r.stood && f.id) h.moment?.(rudeMoment(f.id));
      const b = (w.pourers ?? []).findIndex((q) => Math.abs(q.y - f.y) < 1 && f.x >= q.x0 && f.x <= q.x1);
      if (b >= 0) {
        const aim = politeNow(r.s, easy) ? f.x : null;
        if (aim !== null || this.pourers[b].aim === f.x) this.pourers[b] = { ...this.pourers[b], aim };
      }
    });

    // the butlers with a cup
    (w.cuppers ?? []).forEach((b, i) => {
      if (this.cuppers[i].phase === 'idle' && ahead(b.x, b.y, 700)) say(RUDE_LINES.cup, 4, { x0: b.x, x1: b.x, y: b.y });
      const was = this.cuppers[i];
      const r = stepCupper(b, was, { x, feet, grounded: free, still }, dt);
      this.cuppers[i] = r.s;
      if (r.offered) h.sfx('ring');
      // (his cup put away, the hint taken or the tea drunk: the level's line can answer it)
      if (b.id && r.s.phase === 'tuck' && was.phase !== 'tuck') h.moment?.(rudeMoment(b.id));
      if (r.drank) { this.spare = 0; sit('cup'); }
      if (r.bowed) h.sfx('free');
    });

    // Dot's tugs: one errand at a time, the ribbon nearest him first
    const busy = this.tugs.findIndex((s) => s.phase === 'look' || s.phase === 'fly' || s.phase === 'yank' || s.phase === 'back' || s.phase === 'shake');
    let near = -1;
    (w.tugs ?? []).forEach((g, i) => {
      if (this.tugs[i].phase === 'in' && Math.abs(stood - g.y) < 100 && (near < 0 || Math.abs(g.x - x) < Math.abs(w.tugs![near].x - x))) near = i;
    });
    (w.tugs ?? []).forEach((g, i) => {
      if (this.tugs[i].phase === 'in' && !g.refuse && ahead(g.x, g.y)) say(RUDE_LINES.tug, 4, { x0: g.x, x1: g.x, y: g.y });
      if (busy >= 0 ? i !== busy : this.tugs[i].phase === 'in' && i !== near) return;
      const r = stepTug(g, this.tugs[i], { x, feet, stood, still, easy, under: g.kind === 'cloth' && g.cloth === this.under }, dt);
      this.tugs[i] = r.s;
      if (r.ease) p.x += r.ease;
      if (r.refused) { const no = g.say ?? RUDE_LINES.refuse; h.tip(`tip:${no}`, no, 3, undefined, undefined, undefined, true); }
      if ((r.pulled || r.refused) && g.id) h.moment?.(rudeMoment(g.id));
      if (r.pulled) {
        h.sfx('tray');
        if (g.kind === 'cloth' && g.cloth !== undefined) this.cloths[g.cloth] = { ...this.cloths[g.cloth], off: true };
      }
    });

    // the note on the empty chair: he stands by it, it lifts into Dot's claws, she brings it, and it is his (the engine's own pick-up)
    (w.noteChairs ?? []).forEach((c, i) => {
      // (come to its middle, whichever way: he is down in it, and the note lifts at once)
      const sat = !!c.stop && this.camps[i].phase === 'lie' && Math.abs(x - c.x) < CAMP.sit && feet <= c.y + 12 && feet > c.y - CAMP.bell;
      if (sat) {
        this.seat = CAMP.lift + CAMP.bring + CAMP.up;
        p.vx = 0;
        h.sfx('sink');
      }
      const r = stepCamp(c, this.camps[i], { x, feet, still, sat }, dt);
      this.camps[i] = r.s;
      if (r.lifted) h.sfx('free');
      if (r.given) {
        h.moment?.(rudeMoment('note'));
        const n = h.collectibles.find((q) => q.id === c.note);
        if (n) { n.x = p.x; n.y = p.y - 24; }
      }
    });

    this.place();
    if (this.doze > 0) {
      p.vx = 0;
      // (sat on the road: his sleepy pose; under a cloth he only stops, low, his z's rising through the cups)
      if (this.under < 0 && p.grounded) p.sleepy = { droop: 3, seat: 'held' };
      this.zzz -= dt;
      if (this.zzz <= 0) {
        this.zzz = 0.45;
        h.float('z', p.x + p.facing * 14, p.y - (this.under >= 0 ? CLOTH.up + 14 : 70), '#ddd6fe');
      }
    }
    if (this.seat > 0) {
      p.vx = 0;
      if (p.grounded) p.sleepy = { droop: 1, seat: 'held' };
    }
    return this.doze > 0 || this.seat > 0 ? 0.001 : this.under >= 0 ? creepShare : 1;
  }

  /** the note lies on its chair until Dot has brought it: not picked up by walking past (drawn by drawBack till then) */
  shut(c: Collectible): boolean {
    const i = this.noteOf.get(c.id);
    return i !== undefined && this.camps[i].phase !== 'given';
  }

  /** a respawn (or placed anew): out from under, awake; what stands past him goes back as it was, what is behind him stays done */
  calm(): void {
    this.letGo();
    this.placed = true;
  }
  /** he has just been put somewhere: what stands past him is put back on the next frame, by where he really is */
  private placed = false;
  private putBack(p: Player): void {
    this.placed = false;
    this.stood = undefined;
    const way = this.w.way ?? 1;
    (this.w.tugs ?? []).forEach((g, i) => {
      if (!respawnedBefore(p, g, way)) return;
      this.tugs[i] = newTug();
      if (g.kind === 'cloth' && g.cloth !== undefined) this.cloths[g.cloth] = newCloth();
    });
    (this.w.thirsty ?? []).forEach((f, i) => { if (respawnedBefore(p, f, way)) this.thirsty[i] = newThirsty(); });
    this.place();
  }
  private letGo(): void {
    this.under = -1;
    this.rise = false;
    this.doze = 0;
    this.seat = 0;
    this.spare = 0;
    this.cloths = this.cloths.map((s) => ({ ...s, under: false }));
    if (this.player) {
      this.player.ducking = false;
      if (this.player.sleepy?.seat === 'held') this.player.sleepy = undefined;
    }
  }

  /** ROOM-RESTART (5-9): every row inside the box back to its fresh start, its platforms with it. He is let go of only if he is in the box: a room near him that he
   *  is not in is put back EVERY FRAME, and nothing of his is touched then (ENG-W5H's contract) */
  restartRoom(box: { x0: number; x1: number; y0: number; y1: number }, _t: number): void {
    const inBox = (x: number, y: number) => x >= box.x0 && x <= box.x1 && y >= box.y0 && y <= box.y1;
    const w = this.w;
    if (!this.player || inBox(heroMid(this.player), heroFeet(this.player))) {
      this.letGo();
      this.placed = false;
    }
    (w.cloths ?? []).forEach((c, i) => { if (inBox((c.x0 + c.x1) / 2, c.y)) this.cloths[i] = newCloth(); });
    (w.pourers ?? []).forEach((b, i) => { if (inBox((b.x0 + b.x1) / 2, b.y)) this.pourers[i] = newPourer(b); });
    (w.thirsty ?? []).forEach((f, i) => { if (inBox(f.x, f.y)) this.thirsty[i] = newThirsty(); });
    (w.cuppers ?? []).forEach((b, i) => { if (inBox(b.x, b.y)) this.cuppers[i] = newCupper(); });
    (w.tugs ?? []).forEach((g, i) => { if (inBox(g.x, g.y)) this.tugs[i] = newTug(); });
    this.place();
  }

  /** how high the view must reach (y) for a pouring butler on Pokey's road, whose bough is between these x: the top of his head. Null: none is */
  camTop(view: { x0: number; x1: number }): number | null {
    const p = this.player;
    let top: number | null = null;
    if (p) for (const b of this.w.pourers ?? []) {
      const q = boughSpan(b);
      if (q.x1 > view.x0 && q.x0 < view.x1 && p.y > b.perch && p.y < b.y + 140) top = Math.min(top ?? Infinity, b.perch - POUR.tall);
    }
    return top;
  }
  /** what a pour over a rail falls on: his back or his head when he is under it, the tray, or the water far down */
  private underPour(b: Pourer, x: number, p: Player | null): number {
    if (p && this.leaf > 0.5 && Math.abs(p.x - x) < LEAF.w * 0.42) return p.y - LEAF.up - 4;
    if (p && Math.abs(p.x - x) < 22 && p.y > b.perch && p.y < b.y) return p.y - 70;
    for (const q of this.plats.values()) if (!q.broken && x > q.x && x < q.x + q.width && q.y > b.perch && q.y < b.y - 20) return q.y;
    return b.rail!.fall;
  }
  /** what Dot's bubble leaves clear: a pouring butler's whole beat, his bough down to the road (he and his spout are the count to be read; the lead, 12-22) */
  keepOuts(view: { x0: number; x1: number }, out: Array<{ x0: number; y0: number; x1: number; y1: number }>): void {
    for (const b of this.w.pourers ?? []) {
      const q = boughSpan(b);
      if (q.x1 > view.x0 && q.x0 < view.x1) out.push({ x0: q.x0, y0: b.perch - 112, x1: q.x1, y1: b.y + 6 });
    }
  }

  /** what is live now and must be seen (W5Play.guideDangers): each pouring butler where he stands on his bough, what he pours from its tip to where it
   *  falls, and a cup held out */
  dangers(out: DangerBox[]): void {
    (this.w.pourers ?? []).forEach((b, i) => {
      const s = this.pourers[i], far = s.x + b.side * (POUR.spoutOut + BUTLER_BOX.half);
      out.push({ x0: Math.min(s.x, far), x1: Math.max(s.x, far), y0: b.perch - BUTLER_BOX.up, y1: b.perch - BUTLER_BOX.foot });
      // (over a rail he pours at one place, whoever comes: that stays clear from the start, so no card has to move as he tips)
      if (b.rail || s.phase === 'tip' || s.phase === 'pour') out.push({ x0: s.x - POUR.half - 6, x1: s.x + POUR.half + 6, y0: b.perch - POUR.spoutUp, y1: b.rail ? this.underPour(b, s.x, this.player) : b.y });
    });
    (this.w.cuppers ?? []).forEach((b, i) => { if (this.cuppers[i].phase === 'offer') out.push(butlerBox(b)); });
  }

  // ───────────────────────────── drawing ─────────────────────────────

  /** where Dot is on an errand (null: by him, the guide's own), and how she looks */
  private dotAt(t: number): { x: number; y: number; face: -1 | 1; frame: string; tilt?: number; note?: boolean } | null {
    const p = this.player;
    if (!p) return null;
    const home = (to: number) => { const f = (to >= p.x ? 1 : -1) as -1 | 1; return { x: p.x - f * DOT.side, y: p.y - DOT.up, f }; };
    const go = (a: { x: number; y: number }, b: { x: number; y: number }, u: number) => {
      const e = smooth(u);
      return { x: a.x + (b.x - a.x) * e, y: a.y + (b.y - a.y) * e - 26 * Math.sin(e * Math.PI) };
    };
    const w = this.w;
    for (const [i, g] of (w.tugs ?? []).entries()) {
      const s = this.tugs[i];
      const show = tugShows(g, s, this.easyNow) && Math.abs(g.x - p.x) < TUG.near * 1.5;
      if ((s.phase === 'in' && !show) || s.phase === 'out' || s.phase === 'no') continue;
      const k = this.knob(g, s), h = home(g.x);
      const side = (g.kind === 'drawer' ? g.side ?? -1 : g.x <= (w.cloths![g.cloth!].x0 + w.cloths![g.cloth!].x1) / 2 ? -1 : 1);
      const at = { x: k.x + side * 20, y: k.y - 8 };
      const face = (-side) as -1 | 1;
      const bob = Math.sin(t * 6) * 3;
      if (s.phase === 'in') return { x: at.x + side * 16, y: at.y - 14 + bob, face: (p.x >= at.x ? 1 : -1), frame: flyFrame(t) };
      // (she looks round at HIM, and sighs: down a little, and up)
      if (s.phase === 'look') return { x: h.x, y: h.y + 8 * Math.sin((s.t / TUG.look) * Math.PI), face: (p.x >= h.x ? 1 : -1), frame: s.t < TUG.look * 0.7 ? poseFrame('puzzled', t) : flyFrame(t) };
      if (s.phase === 'shake') return { x: h.x, y: h.y + bob, face: (Math.floor(s.t / 0.15) % 2 ? 1 : -1), frame: flyFrame(t) };
      if (s.phase === 'fly') return { ...go(h, at, s.t / TUG.fly), face: (at.x >= h.x ? 1 : -1), frame: flyFrame(t) };
      if (s.phase === 'yank') return { x: at.x + side * 10 * Math.sin((s.t / TUG.yank) * Math.PI * 0.5), y: at.y + bob * 0.4, face, frame: flyFrame(t), tilt: -0.35 };
      return { ...go({ x: at.x + side * 14, y: at.y }, h, s.t / TUG.back), face: (h.x >= at.x ? 1 : -1), frame: s.t < TUG.back * 0.4 ? poseFrame('cheer', t) : flyFrame(t) };
    }
    for (const [i, c] of (w.noteChairs ?? []).entries()) {
      const s = this.camps[i];
      if (s.phase !== 'lift' && s.phase !== 'bring') continue;
      const h = home(c.x), over = { x: c.x, y: c.y - CAMP.seat - 62 };
      if (s.phase === 'lift') return { ...go(h, over, s.t / CAMP.lift), face: (c.x >= h.x ? 1 : -1), frame: flyFrame(t) };
      return { ...go(over, { x: p.x - h.f * 20, y: p.y - DOT.up }, s.t / CAMP.bring), face: (p.x >= c.x ? 1 : -1), frame: flyFrame(t), note: true };
    }
    return null;
  }
  private easyNow = false;
  /** the setting, for Dot's waiting at the ribbon (Normal only) */
  setEasy(easy: boolean): void {
    this.easyNow = easy;
  }
  /** a ribbon's place now: up on the chest's lid, over the head of one who stands in front, till she yanks it (then on the drawer's end); or the cloth's corner */
  private knob(g: Tug, s: TugState): { x: number; y: number } {
    if (g.kind === 'cloth') return { x: g.x, y: g.y - CLOTH.up + 8 };
    const side = g.side ?? -1, d = drawerSpan(g);
    const u = this.pullOf(s);
    const lid = { x: g.x + side * 16, y: g.y - TUG.chestH - 6 }, end = { x: g.x + (side * TUG.chestW) / 2 + side * (d.x1 - d.x0), y: g.y - (g.up ?? TUG.up) + TUG.h / 2 };
    return { x: lid.x + (end.x - lid.x) * u, y: lid.y + (end.y - lid.y) * u };
  }
  /** how far out a drawer is drawn (0 shut .. 1): it jumps out as she yanks */
  private pullOf(s: TugState): number {
    return tugOut(s) ? 1 : s.phase === 'yank' ? smooth(s.t / TUG.yank) : 0;
  }

  private pic(i: number, cloth: boolean): HTMLCanvasElement | null {
    const key = `${i}${cloth ? 'c' : 'b'}`;
    let q = this.pics.get(key) ?? null;
    if (!q) {
      const c = this.w.cloths![i];
      q = tablePic(c.x1 - c.x0, cloth, c.tint);
      if (q) this.pics.set(key, q);
    }
    return q;
  }

  /** the pink bell far off, small through the leaves (before everything else of ours), and the camp */
  private drawCamp(ctx: CanvasRenderingContext2D, t: number, view: { x0: number; x1: number; y0?: number; y1?: number }, vis: (x: number, pad?: number) => boolean): void {
    const w = this.w;
    (w.noteChairs ?? []).forEach((c, i) => {
      const s = this.camps[i];
      if (s.phase === 'lie' && view.y0 !== undefined && view.y1 !== undefined) {
        const b = bellSeen({ x: c.x, y: c.y - CAMP.bell }, { x: (view.x0 + view.x1) / 2, y: (view.y0 + view.y1) / 2, hw: (view.x1 - view.x0) / 2, hh: (view.y1 - view.y0) / 2 });
        if (b) glow(ctx, b.x, b.y, 44 * b.size, b.alpha);
        if (b) drawRude(ctx, 'bell', b.x, b.y + 24 * b.size, { rot: Math.sin(t * 1.8) * 0.1, alpha: b.alpha, scale: b.size });
      } else if (s.phase !== 'given' && vis(c.x)) drawRude(ctx, 'bell', c.x, c.y - CAMP.bell + 24, { rot: Math.sin(t * 1.8) * 0.1 });
      // (the note is his: the bell has led him here, and goes out. It never hangs under him, pointing back down)
      else if (s.t < 1 && vis(c.x)) drawRude(ctx, 'bell', c.x, c.y - CAMP.bell + 24 - 30 * s.t, { rot: Math.sin(t * 1.8) * 0.1, alpha: 1 - s.t });
      if (!vis(c.x)) return;
      drawRude(ctx, 'emptyChair', c.x, c.y, { flip: c.dir > 0 });
      if (s.phase === 'lie') drawRude(ctx, 'note', c.x, c.y - CAMP.seat + Math.sin(t * 2.2) * 2);
      else if (s.phase === 'lift') drawRude(ctx, 'note', c.x, c.y - CAMP.seat - 36 * smooth(s.t / CAMP.lift), { rot: 0.15 * Math.sin(t * 9) });
    });
    (w.sleepers ?? []).forEach((q, i) => {
      if (!vis(q.x)) return;
      // (breathing slowly, each on his own time; he never wakes)
      const u = 0.5 + 0.5 * Math.sin(t * 1.5 + i * 1.9);
      drawRude(ctx, u > 0.5 ? 'sleeperIn' : 'sleeperOut', q.x, q.y, { flip: q.dir > 0 });
    });
  }

  /** behind Pokey: the camp, the pots, the chests and drawers, the table's own wood and china, the flowers, the butlers */
  drawBack(ctx: CanvasRenderingContext2D, t: number, view: { x0: number; x1: number; y0?: number; y1?: number }): void {
    const w = this.w, p = this.player;
    const vis = (x: number, pad = 160) => x > view.x0 - pad && x < view.x1 + pad;
    this.drawCamp(ctx, t, view, vis);
    for (const q of w.tagPots ?? []) if (vis(q.x)) {
      drawRude(ctx, 'tagPot', q.x, q.y);
      drawSteam(ctx, q.x + 30, q.y - 74, 34, 0.24, t, 0.4);
      drawTag(ctx, q.x + 2, q.y - 34, q.tag, p ? Math.max(0, 1 - Math.abs(p.x - q.x) / 200) : 0, 0.87);
    }
    (w.tugs ?? []).forEach((g, i) => {
      if (g.kind !== 'drawer' || !vis(g.x)) return;
      const s = this.tugs[i], u = this.pullOf(s), d = drawerSpan(g), side = g.side ?? -1;
      const y = g.y - (g.up ?? TUG.up) + TUG.h;
      if (u > 0) drawRude(ctx, 'drawerOut', (d.x0 + d.x1) / 2 - side * (d.x1 - d.x0) * (1 - u), y, { flip: side > 0 });
      drawRude(ctx, 'chest', g.x, g.y, { flip: side > 0, open: u > 0 });
      // (the bow's tail, over the chest's front to the knob of the drawer it pulls)
      if (!u) { const k = this.knob(g, s); drawBowTail(ctx, k.x, k.y + 4, g.x + side * (TUG.chestW / 2 - 22), y - TUG.h / 2 - 1); }
    });
    (w.cloths ?? []).forEach((c, i) => {
      if (c.x1 < view.x0 - 40 || c.x0 > view.x1 + 40) return;
      const s = this.cloths[i], wd = c.x1 - c.x0;
      const bare = this.pic(i, false);
      // (the wood shows once the cloth is off, and under the hem while he is in it)
      const under = s.off ? null : (this.pics.get(`u${i}`) ?? underPic(wd));
      if (under) { this.pics.set(`u${i}`, under); ctx.drawImage(under, c.x0, c.y - CLOTH.up - 8, wd, CLOTH.up + 8); }
      if (bare && s.off) ctx.drawImage(bare, c.x0, c.y - CLOTH.up - 8, wd, CLOTH.up + 8);
      if (s.off) drawRude(ctx, 'clothHeap', c.x0 - 52, c.y + 1);
      const bump = this.under === i && p ? p.x : null;
      drawChina(ctx, c.x0 + 24, c.x1 - 24, c.y, bump, this.moving, t);
    });
    (w.thirsty ?? []).forEach((f, i) => {
      if (!vis(f.x)) return;
      const s = this.thirsty[i];
      if (s.up < 0) drawRude(ctx, 'wilted', f.x, f.y, { h: s.drunk, rot: Math.sin(t * 1.4) * 0.02 });
      else {
        // (it stands up with a stretch, and settles)
        const u = Math.min(1, s.up / THIRST.rise);
        ctx.save();
        ctx.translate(f.x, f.y);
        ctx.scale(1, 0.55 + 0.45 * smooth(u) + 0.12 * Math.sin(u * Math.PI));
        drawRude(ctx, 'bloomUp', 0, 0);
        ctx.restore();
      }
    });
    (w.pourers ?? []).forEach((b, i) => {
      const s = this.pourers[i], bx = boughSpan(b).x0, bw = boughSpan(b).x1 - bx;
      if (bx < view.x1 && bx + bw > view.x0) {
        const q = this.pics.get(`p${i}`) ?? limbPic(bw);
        if (q) {
          this.pics.set(`p${i}`, q);
          drawLimb(ctx, q, bx, b.perch, bw, view.y0 ?? b.perch - 700, view);
        }
      }
      if (!vis(s.x)) return;
      const n = s.phase === 'rest' ? 'butlerRest' : s.phase === 'lift' ? 'butlerLift' : s.phase === 'tip' ? 'butlerTip' : 'butlerPour';
      drawRude(ctx, n, s.x + b.side * (POUR.spoutOut + TEA.bend), b.perch, { t, flip: b.side < 0 });
    });
    (w.cuppers ?? []).forEach((b, i) => {
      if (!vis(b.x)) return;
      const s = this.cuppers[i];
      const n = s.phase === 'offer' ? 'butlerCup' : s.phase === 'bow' ? (s.t < 0.35 || s.t > CUP.bow - 0.35 ? 'butlerBow1' : 'butlerBow2') : s.phase === 'tuck' ? 'butlerTuck' : 'butlerStand';
      drawRude(ctx, n, b.x, b.y, { t, flip: b.dir > 0 });
    });
  }

  /** over Pokey: the cloths' fronts (he is a bump behind them, his paws under the hem), the ribbons, the pours, Dot on her errand */
  drawFront(ctx: CanvasRenderingContext2D, t: number, view: { x0: number; x1: number }): void {
    const w = this.w, p = this.player;
    const vis = (x: number, pad = 160) => x > view.x0 - pad && x < view.x1 + pad;
    (w.cloths ?? []).forEach((c, i) => {
      if (this.cloths[i].off || c.x1 < view.x0 - 40 || c.x0 > view.x1 + 40) return;
      if (this.under === i && p && inSpan(c, p.x)) drawTailTip(ctx, p.x, c.y, p.facing, this.moving, t);
      const pic = this.pic(i, true);
      if (pic) drawCloth(ctx, pic, c.x0, c.y, c.x1 - c.x0, this.under === i && p && p.x > c.x0 - HALF && p.x < c.x1 + HALF ? p.x : null, t);
    });
    (w.tugs ?? []).forEach((g, i) => {
      if (!vis(g.x) || (g.kind === 'cloth' && tugOut(this.tugs[i]))) return;
      const k = this.knob(g, this.tugs[i]);
      drawRude(ctx, 'ribbon', k.x, k.y, { t: t + i });
      if (['in', 'look', 'fly'].includes(this.tugs[i].phase) && !g.refuse) drawBowSparks(ctx, k.x, k.y, t + i * 0.4);
    });
    // (ducked on the tray by a butler: his own glide leaf up over his head, and the tea runs off it. Drawn only: the rule is the duck)
    if (p && this.leaf > 0.02) drawLeafOver(ctx, p.x + p.facing * 2, p.y - LEAF.up, LEAF.w, this.leaf, Math.sin(t * 9) * (this.wet ? 0.05 : 0.015));
    (w.pourers ?? []).forEach((b, i) => {
      const s = this.pourers[i];
      const top = b.perch - POUR.spoutUp;
      if (!vis(s.x)) return;
      // (hot: from the moment he tips, a lip of the hotter tea at the spout, and steam off it)
      if (b.hot && (s.phase === 'tip' || s.phase === 'pour')) {
        const k = s.phase === 'tip' ? Math.min(1, s.t / 0.25) : 1, sx = s.x + b.side * TEA.bend;
        if (s.phase === 'tip') drawHotDrop(ctx, sx, top + 3, k, t);
        // (rising off the spout on the side away from him: the pot and his face stay clear)
        for (const z of [0, 0.41]) steamPuff(ctx, sx - b.side * (14 + 10 * z), top - 14, 0.8 * k, t + z, 0.8, 0.4);
      }
      if (s.phase !== 'pour') return;
      const c = this.w.cloths?.find((q, k) => Math.abs(q.y - b.y) < 1 && s.x > q.x0 && s.x < q.x1 && !(this.under === k && p && Math.abs(p.x - s.x) < 40));
      // (over a rail: down to the tray going by under it, or his back, low on it; else to the water)
      const on = b.rail ? this.underPour(b, s.x, p) : c ? c.y - CLOTH.up : b.y;
      // (a drop of World 5's goes down into mist, no water to see: a pour that meets nothing falls on down it, out of sight, and splashes on nothing)
      const gone = !!b.rail && on >= b.rail.fall, foot = gone ? on + 260 : on;
      const u = Math.min(1, s.t / (b.rail ? 0.3 : 0.16)), hot = b.hot;
      drawRude(ctx, 'teaStream', s.x, top + (foot - top) * u, { h: (foot - top) * u, t, flip: b.side < 0, hot });
      if (u >= 1 && !gone) drawRude(ctx, 'teaSplash', s.x, foot, { t, hot });
      if (u >= 1 && b.rail && p && this.leaf > 0.5 && Math.abs(p.x - s.x) < LEAF.w * 0.42) drawLeafRun(ctx, p.x, p.y - LEAF.up, LEAF.w, !!hot, t);
    });
    const d = this.dotAt(t);
    if (d) {
      drawDotFrame(ctx, d.frame, d.x, d.y, DOT.k, d.face, d.tilt ?? 0);
      if (d.note) drawRude(ctx, 'note', d.x, d.y + 44);
    }
  }
}
