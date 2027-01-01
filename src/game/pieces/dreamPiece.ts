/**
 * pieces/dreamPiece — TWO WORLDS ON ONE TREE, on the piece hook (dream.ts has the rule; direct/lay.ts Beat.dreams lays it). Gray: it paints its whole picture itself, the world he is in
 * full, the other as a thin line; while his hands are off, the other one grows out of the flower in a ring. Names no stage.
 */
import type { PieceHost, PieceKind, PieceLayer, StagePiece } from '../stagePiece.types.ts';
import type { Collectible, Platform } from '../types.ts';
import { sound } from '../audio.ts';
import { FreshThumb, setBackX } from '../freshThumb.ts';
import { SecondFlick } from './secondFlick.ts';
import { bedAt, breathe, count, DOORS, DREAM, HILL, letGo, lyingAt, petals, TAPIR, under, type Bloom, type Bough, type DreamLaid, type World } from '../dream.ts';

import { FONT_DISPLAY, FONT_UI } from '../fonts.ts';
import type { DotLight } from '../dotLight.ts';
import { drawDotFrame, flyFrame } from '../dotSprite.ts';
import { SHRINE_STOP } from '../rules.ts';
import { drawCheckpointArt } from '../stageArt.ts';
import { drawCollectible } from '../vectorArt.ts';
import * as art from '../pictures/dreamArt.ts';

type Ctx = CanvasRenderingContext2D;
/** gray, but each world with a cast of its own: "where am I?" is answered by the whole picture */
const LOOK = {
  awake: { sky: '#262b38', far: '#2d3343', bough: '#7d7872', top: '#a59e94', trunk: '#4a4744', line: 'rgba(226, 214, 255, 0.55)' },
  dream: { sky: '#6a5a86', far: '#7a6998', bough: '#e6def6', top: '#ffffff', trunk: '#4a4744', line: 'rgba(38, 32, 58, 0.55)' },
  hill: { sky: '#8fae7a', far: '#9cba86', bough: '#e6def6', top: '#fff6d8', trunk: '#4a4744', line: 'rgba(38, 50, 38, 0.45)' },
} as const;
/** Dot's help for who is lost: so long by the first flower without hanging in it, so long later with no new flower (s); so near the first one (px) */
export const LOST = { about: 'dream', first: 12, after: 30, by: 700, says: { first: 'Hop up into the flower and hang on.', awake: 'No way on? Sleep on it.', dream: 'No way on? Wake up.' } } as const;
/** how long Dot flies ahead to her bough (s) */
const FLIES = 0.9;
/** how tall he is drawn (px); the engine's box is 48 */
const TALL = 66;
let dotImg: HTMLImageElement | null = null; const BIRD = new URL('../../assets/characters/dot-perch-atlas.webp', import.meta.url).href;
const bird = (): HTMLImageElement | null => { if (!dotImg && typeof Image !== 'undefined') { dotImg = new Image(); dotImg.src = BIRD; } return dotImg?.complete && dotImg.naturalWidth ? dotImg : null; };
export class DreamPiece implements StagePiece {
  readonly kind = 'dream';
  readonly layers: readonly PieceLayer[] = ['world', 'front', 'screen'];
  world: World = 'awake';
  /** the bloom he hangs on, since when, and how far it is bent by a thumb (-1..1) */
  hangs: { i: number; t: number; bend: number } | null = null;
  /** both thumbs off for this long (s) */
  off = 0;
  doors = 0;
  falls = 0;
  /** what happened, for the tests and the page */
  readonly log: Array<{ t: number; what: string; at: number }> = [];
  /** it may not catch him again till he has been down, or this long has gone (s) */
  private free = 0;
  /** the flower he has just come from: it does not catch him again till he has stood on something that is not the tapir under it (or it takes every hop off its back) */
  private spent = -1;
  private last = 0;
  private stood: { x: number; y: number } | null = null;
  private dim = 0;
  /** the tapir: where it is (its middle, its feet), its pace, and since when it lies */
  readonly tapir: { x: number; y: number; vx: number; vy: number; lies: number; face: 1 | -1 } | null;
  private met = false;
  /** the ring that has just closed the old world: it runs on past the picture's edge */
  private wash = 0;
  /** the flower he fell from last, and has stood on nothing since */
  private fellFrom = -1;
  private from: { x: number; y: number } = { x: 0, y: 0 };

  /** (8-10, DIRECT-65) whoever owns this piece may say which flower takes him, now; unset, each does */
  may: ((i: number) => boolean) | null = null;
  /** (the same) how open the flower he hangs in stands, 0 to 1: when it is time is the owner's; unset, dream.ts petals */
  ripe: number | null = null;
  constructor(readonly row: DreamLaid, host: PieceHost, private readonly out: readonly [number, number], /** the level's door is there only while he is awake */ private readonly doorIs: (there: boolean) => void,
    /** the level's own petals, bell and flags: each is in one world only, and this piece draws it there */ private readonly things: { petals: ReadonlyArray<{ it: Collectible; in: 'awake' | 'dream' }>; bell?: Collectible; flags: ReadonlyArray<{ x: number; y: number; reached: boolean; closed?: boolean }> } = { petals: [], flags: [] },
    /** the level itself, with Dot as his guide; not a toy, where she only sits on her bough */ private readonly guided = false) {
    this.fresh = new FreshThumb(host);
    if (row.hill) art.HIM_SHEET.load();
    this.tapir = row.tapir ? { x: row.tapir.x, y: row.tapir.floor, vx: 0, vy: 0, lies: 9, face: lyingAt([...row.awake, ...row.both], row.tapir.x, row.tapir.floor, 1) || -1 } : null;
    this.set(host, 'awake');
    if (row.opens !== undefined && !row.within) this.hang(host, row.opens);
    if (row.within) (this as { far?: unknown }).far = undefined; // (one of several rounds: how far he is, their own piece says)
  }
  /** its wood is not the one he is in (8-10): it sleeps */
  private away(host: PieceHost): boolean { const W = this.row.within; return !!W && (host.player.x < W[0] || host.player.x > W[1]); }
  /** the last dream is still to be dreamed: there is no door before it (a thin line), and its flower takes whoever comes by it, running or not: the giant is never missed (the lead, 12-24) */
  private owed(): boolean { return !!this.row.hill && !this.woke; }
  private woke = false;
  /** how often he has woken, and when last (s): so many more stars are out (pictures/dreamArt.ts STARS) */
  private wakings = 0;
  private wokeAt = -9;
  /** where this flower leads from here */
  private to(i: number): World { return this.world !== 'awake' ? 'awake' : this.row.blooms[i].beetle ? 'hill' : 'dream'; }
  /** the boughs of a world */
  private boughs(w: World): readonly Bough[] { return w === 'hill' ? [...this.row.hill!.boughs, this.row.hill!.lid] : this.row[w]; }
  private plat(host: PieceHost, id: number): Platform { return host.platforms.find((q) => q.id === id)!; }
  /** which boughs hold him now */
  private set(host: PieceHost, w: World) {
    this.world = w;
    this.doorIs(w === 'awake' && !this.owed() && !this.blocks());
    for (const q of this.things.petals) q.it.hidden = q.in !== w; for (const f of this.things.flags) f.closed = w !== 'awake';
    for (const k of ['awake', 'dream', 'hill'] as const) for (const id of this.row.ids[k]) this.plat(host, id).broken = k !== w;
    if (this.row.lidId !== null) this.plat(host, this.row.lidId).broken = w !== 'hill';
    if (this.row.tapirId !== null) {
      const q = this.plat(host, this.row.tapirId), t = this.tapir!;
      q.broken = w !== 'awake';
      if (w === 'awake') Object.assign(q, { x: t.x - TAPIR.w / 2, y: t.y - TAPIR.h });
    }
  }
  /** where his last hop began, and which way (1, -1, 0: straight up): a flower he hops AWAY from does not take him back */
  private hop: { x: number; y: number; dir: number } | null = null; private vyWas = 0; private ups = 0;
  private hops(p: PieceHost['player']) { if (p.grounded) this.hop = null; else if (p.vy < -250 && this.vyWas > p.vy + 150) { const first = !this.hop; this.hop = { x: p.x, y: first ? p.y : this.hop!.y, dir: Math.abs(p.vx) < 40 ? 0 : Math.sign(p.vx) }; /* (on its back, right under the flower he fell from, or in it: twice up from there, and he means the flower; and once will do if he comes straight down again: see `back0`) */ if (first) this.ups = this.hop.dir ? 0 : this.ups + 1; if (this.ups > 1) this.spent = -1; } this.vyWas = p.grounded ? 0 : p.vy; }
  private leaves(x: number) { const h = this.hop; return !!h && (x - h.x) * h.dir < -18; }
  private hang(host: PieceHost, i: number) {
    this.hangs = { i, t: 0, bend: 0 };
    this.last = i;
    this.off = 0;
    this.second.took(host); this.soon = true;
    if (host.player) host.player.vy = 0; // (as a stage opens he is not there yet)
    this.log.push({ t: host.t, what: `hangs ${this.world}`, at: i });
  }
  need(): number { return letGo(this.doors, this.easy, this.row.doors); }
  private easy = false;
  /** the fruit it is at, and stays; what its nose has just found, since when (s); and those it has slept by: eaten */
  eats: number | null = null; scent: { i: number; t: number } | null = null; readonly gone = new Set<number>();
  /** he stands on its back, so long; it is turning over, so long (s) */
  back = 0; over = 0; private shrugs = 0; private lay = 0;
  /** it has turned from him to a fruit: since when (s) */
  private bites = 9; /** it has eaten so long; it looks up and licks, so long (s) */ private fed = 0; licks = 0;
  /** what he has found */
  readonly found = new Set<number>(); private glad = 9;
  private get at() { return this.eats === null ? null : this.row.fruits![this.eats]; }
  /** somebody has poked it as it sleeps, or landed on it: since when (s) */
  private poked = 9;
  private swings = 0;
  private trod = false;
  /** his ear, trodden on: since when (s) */
  private ear = 9;
  /** how far through the door he is (0..1) */
  through(): number { return this.hangs ? this.off / this.need() : 0; }

  /** he stands on his own eyelid: since when (s) */
  lid = -1;
  /** it stirs, it opens, it looks at him; its dark grows till it is all there is; and he is awake */
  private eye(dt: number, host: PieceHost): boolean {
    const p = host.player, id = this.row.lidId, H = this.row.hill;
    if (id === null || !H) return false;
    if (this.lid < 0) { if (this.world !== 'hill' || !p.grounded || host.standingOnId !== id) return false; this.lid = 0; this.log.push({ t: host.t, what: 'his eyelid', at: 0 }); sound.playGiantSleeps(); }
    const was = this.lid, T = HILL.stirs + HILL.opens + HILL.looks + HILL.dark;
    this.lid += dt;
    host.show();
    if (was < HILL.stirs && this.lid >= HILL.stirs) sound.playStoneHears();
    if (this.lid >= T) {
      this.lid = -1; this.dim = 1.4; this.stood = null; this.woke = true; if (this.row.doze && this.tapir) Object.assign(this.tapir, { x: this.row.doze.x, y: this.row.doze.y, vx: 0, vy: 0, face: -1 });
      this.set(host, 'awake');
      host.setDown?.(H.wakes[0], H.wakes[1], 1);
      this.log.push({ t: host.t, what: 'awake', at: 99 });
      return true;
    }
    // (the lid lifts him as it goes up)
    this.plat(host, id).y = H.lid[1] - this.lifted();
    return true;
  }
  private lifted(): number { const u = Math.max(0, Math.min(1, (this.lid - HILL.stirs) / HILL.opens)); return this.lid < 0 ? 0 : 74 * u * u * (3 - 2 * u); }
  /** set back, he waits for a fresh thumb */
  readonly fresh: FreshThumb;
  /** (and the flick that brought him into a flower does not throw him out of it again: half a second, as in 8-10; and a child's flick is often two, the second up to 1.15 s after it on Easy: pieces/secondFlick.ts, ENG-W5F) */
  holdsHim(): boolean { return this.lid >= 0 || (!!this.hangs && (this.hangs.t < 0.5 || this.soon)) || this.fresh.holds(); }
  private at1 = 0;
  private readonly second = new SecondFlick(); private soon = false;

  /** he breathes, and what he stands on of himself goes up and down with it */
  private breathes(dt: number, host: PieceHost) {
    const H = this.row.hill, p = host.player;
    this.ear += dt;
    if (!H || this.world !== 'hill' || this.lid >= 0) return;
    // (the line of his back holds: a hop off it ends on the next place down, not two or three further)
    if (!p.grounded && H.back) for (let i = 1; i < H.back.length; i++) { const [x0, y0] = H.back[i - 1], [x1, y1] = H.back[i]; if (p.y > y0 || p.y < y1) continue; const x = x0 + ((x1 - x0) * (y0 - p.y)) / (y0 - y1); if (p.x < x) { p.x = x; p.vx = Math.max(0, p.vx); } }
    if (!p.grounded && H.lip && p.y < H.boughs[1][1]) { const x = H.lip[0] + (p.y > H.lip[1] + 4 ? 26 : 0); if (p.x > x && p.x - Math.max(0, p.vx) * dt <= x + 4) { p.x = x; p.vx = 0; } }
    H.boughs.forEach((q, k) => {
      if (q[3]) return;
      const id = this.row.ids.hill[k], b = this.plat(host, id), y = q[1] - breathe((q[1] - H.y) / H.k, host.t), on = p.grounded && host.standingOnId === id;
      if (on) p.y += y - b.y;
      b.y = y;
      if (k === H.boughs.length - 1) { if (on && !this.earOn) { this.ear = 0; sound.playKnock(); } this.earOn = on; }
    });
  }
  private earOn = false;
  /** the third star: three in four of its petals, and nothing else, so a child can say what it is for (the lead, 12-25). A row with no petals gives none */
  get star(): boolean | undefined { const P = this.things.petals; return P.length ? P.filter((q) => q.it.collected).length >= 0.75 * P.length : undefined; }
  /** how far along the level he is, 0 to 1 (the bar at the top): the door it is measured to elsewhere is away while he dreams */
  far(): number { return this.along; }
  private at0: number | null = null; private along = 0;
  step(dt: number, host: PieceHost) {
    this.easy = host.easy; if (this.away(host)) return;
    // (the door is away till he may have it, and with it the wall every level has just past its own: over the tapir's back he came past it)
    if (this.world === 'awake' && host.player.x > this.out[0] + SHRINE_STOP) { host.player.x = this.out[0] + SHRINE_STOP; host.player.vx = Math.min(0, host.player.vx); }
    this.at1 = host.player.x; this.at0 ??= host.player.x; this.along = Math.max(0, Math.min(1, (host.player.x - this.at0) / Math.max(1, this.out[0] - this.at0)));
    this.dotFlies(dt, host.player); this.lostHelp(dt, host);
    this.breathes(dt, host);
    if (this.world !== 'hill') this.rock(host);
    if (this.eye(dt, host)) { this.dim = Math.max(0, this.dim - dt / 0.6); this.look(host); return; }
    const p = host.player, b = this.row.blooms; this.hops(p);
    this.dim = Math.max(0, this.dim - dt / 0.35);
    this.free = Math.max(0, this.free - dt);
    if (this.wash > 0) { this.wash += dt; if (this.wash > 0.5) this.wash = 0; }
    if (this.hangs) {
      this.soon = this.second.tooSoon(host);
      const h = this.hangs, was = this.off, on = !!host.glass?.().on && h.t < DREAM.rests;
      h.t += dt;
      h.bend += ((host.steer ?? 0) - h.bend) * Math.min(1, dt * 6);
      this.off = this.row.dot?.at === h.i && !this.doors && h.t < DREAM.yawn.wide ? 0 : count(this.off, !on, this.need(), dt);
      if (was === 0 && this.off > 0) sound.playKnock();
      if (this.off >= this.need()) this.goThrough(host);
    } else {
      if (p.grounded) { this.free = 0; if (host.standingOnId >= 0 && host.standingOnId !== this.row.tapirId) this.spent = -1; }
      // (no flower grows in the beetle's dream: his own eyelid is the way out)
      // (hopped straight up off its back and coming down again, his thumb still: the flower he woke from has him. Who steers is on his way, and it lets him go. READ-2 thought it dead, 12-26)
      const back0 = (x: number) => this.ups > 0 && p.vy > 60 && !host.steer && Math.abs(p.x - x) < 34;
      const i = this.world === 'hill' || this.free > 0 || p.vy < -430 ? -1 : b.findIndex((q, k) => (k !== this.spent || back0(q.x)) && (!this.may || this.may(k)) && !this.leaves(q.x) && (!q.low || (this.hop?.y ?? -Infinity) > q.y + DREAM.arm - 30) && (q.beetle ? !this.woke : !p.grounded) && Math.abs(q.x - p.x) < DREAM.near && p.y - (q.y + DREAM.arm) > -DREAM.above && p.y - (q.y + DREAM.arm) < DREAM.below);
      if (i >= 0) { this.hang(host, i); sound.playVineGrab(); }
      else if (p.y > this.row.mist || (this.row.deep && this.world !== 'hill' && (this.stood || this.doors > 0) && p.y > (this.stood?.y ?? b[this.last].y + DREAM.arm) + this.row.deep)) {
        // (the mist sets him back on the last bough he stood on in this world. Has he stood on none since the door, he woke, or slept, over nothing: he hangs on that flower again as he came to it)
        this.falls++; this.dim = 1; this.fresh.setBack();
        this.log.push({ t: host.t, what: 'falls', at: Math.round(p.x) });
        if (this.stood) host.setDown?.(this.stood.x, this.stood.y, p.facing as 1 | -1);
        // (but let him not wake over nothing again and again: the second time, if there is no ground under that flower on the side he fell on, and there is on the other, he hangs in it on this side: he lets go, and it is under him)
        else { const f = b[this.last], O = this.world === 'awake' ? 'dream' : 'awake', ground = (w: 'awake' | 'dream') => { const y = under([...this.row.both, ...this.row[w]], f.x, f.y + 40); return y !== null && y < f.y + DREAM.arm + (this.row.deep ?? 640); }; const again = this.fellFrom === this.last; this.fellFrom = this.last; if (this.doors > 0 && (!again || this.world === 'hill' || ground(this.world) || !ground(O))) { this.doors--; this.set(host, this.world === 'awake' ? 'dream' : 'awake'); } this.hang(host, this.last); host.setDown?.(b[this.last].x, b[this.last].y + DREAM.arm, p.facing as 1 | -1); }
      } else if (p.grounded && host.standingOnId >= 0) {
        // (two bodies in from its end, or its middle)
        const q = this.plat(host, host.standingOnId);
        this.fellFrom = -1; if (q) this.stood = { x: setBackX(q, p.x), y: q.y };
      }
    }
    this.moveTapir(dt, host);
    this.outlines(dt, p);
    this.glad += dt; (this.row.finds ?? []).forEach((f, i) => { if (this.world === 'awake' && !this.found.has(i) && Math.hypot(f.x - p.x, f.y - (p.y - 45)) < 62) { this.found.add(i); this.glad = 0; sound.playRoadStep(12); this.log.push({ t: host.t, what: 'finds', at: i }); } });
    this.look(host);
    const lit = !!this.hangs;
    if (lit !== !!p.noShadow) p.noShadow = lit || undefined;
  }
  /** how far to the right he has to see: the near end of the next bough, and the next flower */
  private ahead(w: World, x: number, y: number, host: PieceHost): number {
    const on = host.standingOnId >= 0 && !this.hangs ? host.platforms.find((q) => q.id === host.standingOnId) : undefined, from = Math.max(x + 30, on ? Math.min(on.x + on.width, x + 420) : 0);
    let best = x + 250;
    const next = this.boughs(w).filter((q) => q[0] >= from - 4 && q[0] < x + 470 && Math.abs(q[1] - y) < 330).sort((a, c) => a[0] - c[0])[0], f = this.row.blooms.filter((q) => q.x > x + 40 && q.x < x + 430).sort((a, c) => a.x - c.x)[0];
    if (next) best = Math.max(best, next[0] + Math.min(110, next[2]));
    if (f) best = Math.max(best, f.x + 50);
    // (the bough ends and there is nothing in reach: he sees what there is, however far off, and that it is too far. READ-2, 12-26: he leapt into the dark there)
    this.farUp = Infinity;
    if (!next && !f && on && on.x + on.width - x < 230) { const far = this.boughs(w).filter((q) => q[0] >= from - 4 && q[0] < x + 860 && Math.abs(q[1] - y) < 430).sort((a, c) => a[0] - c[0])[0]; if (far) { this.farUp = far[1]; return Math.min(far[0] + 70, x + 700); } }
    return Math.min(best, x + 540);
  }
  private farUp = Infinity;
  private look(host: PieceHost) {
    const p = host.player, b = this.row.blooms;
    // (upright he sees two steps ahead, or the next flower is a leap in the dark)
    const H = this.row.hill;
    if (this.world === 'hill' && H) {
      // (all of him as he comes and as he is on top; nearer while he climbs)
      const mid = H.x + 0.52 * HILL.from[2] * H.k, floor = H.boughs[0][1], near = p.y < floor - 150 && p.y > H.lid[1] + 190 && this.lid < 0, half = near ? 235 : 430, m = near ? Math.max(mid - 190, Math.min(mid + 120, p.x)) : mid;
      host.frame({ x0: m - half, x1: m + half, y0: p.y - (near ? 330 : 440), y1: p.y + 110, foot: 0.8, wide: 1.6, rate: 1.6 });
      return;
    }
    // (at the very end: him, it, the door, and who sits in the tree behind it)
    const E = this.row.doze; if (E && this.room >= 0) { host.frame({ x0: Math.min(p.x - 80, E.eyes[0] - 160), x1: Math.max(E.eyes[0] + 160, p.x + 80), y0: E.y - 480, y1: E.y + 90, foot: 0.72, wide: 1.64, rate: 3 }); return; }
    // (as near as the next step lets it be: he must see where he will land, and no more. ruled 12-24)
    const h = this.hangs, w = h && (this.off > 0 || h.t < 0.4) ? this.to(h.i) : this.world, w1 = w === 'hill' ? 'awake' : w, y = h ? b[h.i].y + 130 : p.y;
    // (its nose goes up, and it goes for the fruit: that is seen, it and he and what is right before him; upright it was off the left edge)
    // (asleep where there is a choice: all there is to choose from, till he goes on)
    const S = w === 'dream' ? b.find((q) => q.sees && Math.abs(q.x - p.x) < 130 && Math.abs(q.y + 140 - p.y) < 200)?.sees : undefined;
    if (S) { host.frame({ x0: Math.min(S[0], p.x - 60), x1: Math.max(S[1], p.x + 60), y0: y - 250, y1: y + 175, foot: 0.72, wide: 1.65, rate: 3.2 }); return; }
    const t = this.tapir, nose = this.world === 'dream' && !h && t && (this.scent || this.bites < 0.8 || this.licks > 0) && Math.abs(p.x - t.x) < 480 && Math.abs(p.y - t.y) < 330, door = this.woke && this.world === 'awake' && this.out[0] > p.x && this.out[0] - p.x < 540 ? this.out[0] + 70 : 0, /* (awake for good: the door is in the picture) */ x1 = Math.max(door, this.ahead(w1, p.x, y, host));
    if (nose) { host.frame({ x0: Math.min(p.x - 105, t.x - 100), x1: Math.max(t.x + 130, Math.min(x1, p.x + 130)), y0: Math.min(y - 250, t.y - 190), y1: Math.max(y + 130, t.y + 30), foot: 0.72, wide: 1.64, rate: 5 }); return; }
    host.frame({ x0: p.x - (this.farUp < Infinity ? 60 : 105), x1, y0: Math.min(y - 250, this.farUp - 70), y1: y + 175, foot: 0.72, wide: this.farUp < Infinity ? 1.85 : 1.64, rate: this.farUp < Infinity ? 3 : 1.7 });
  }
  /** the other world is all there is, and his hands open */
  private goThrough(host: PieceHost) {
    const p = host.player, i = this.hangs!.i, q = this.row.blooms[i], to = this.to(i);
    if (to === 'awake' && this.world === 'dream' && this.tapir) this.lieDown(i, host);
    if (to === 'dream') { this.gone.clear(); const f = this.at; if (this.eats !== null && !(f!.step && (q.decoy || q.x < f!.x))) { this.gone.add(this.eats); this.eats = null; } } /* (eaten, for the next dream; by the one after it has grown again: there is always a way on. And at one that makes it his step it is still, if he falls asleep before he is past it) */ this.scent = null;
    // (it follows him in every dream: from however far. What he has walked since he woke it has slept through; it comes in from behind, over the edge of the picture)
    const l = this.tapir; if (to === 'dream' && l && this.met && Math.hypot(l.x - q.x, l.y - q.y) > TAPIR.lost) Object.assign(l, { x: q.x - Math.sign(q.x - l.x || 1) * TAPIR.comes, y: q.y + 200 });
    if (to === 'awake') { this.wakings++; this.wokeAt = host.t; }
    this.set(host, to);
    this.hangs = null; this.off = 0; this.doors++; this.free = 0.7; this.spent = i; this.stood = null; this.ups = 0;
    this.wash = 0.001; this.from = { x: q.x, y: q.y };
    p.grips = p.yawns = undefined;
    Object.assign(p, { vx: 0, vy: 40, grounded: false });
    // (a low flower, and it lies right under it: he wakes on its back, not in its belly)
    this.upOn(host, 24);
    sound.playLand(0.5);
    this.log.push({ t: host.t, what: to === 'awake' ? 'awake' : to === 'hill' ? 'the beetle dreams' : 'asleep', at: i });
  }
  private lying(x: number, y: number): 1 | -1 | 0 { return lyingAt([...this.row.awake, ...this.row.both], x, y, this.tapir!.face); }
  /** which way its nose will be there: to the right if there is room, the way he goes on, so that he comes to its back first and does not stand in its face (READ-2, 12-26) */
  private faces(x: number, y: number): 1 | -1 { return lyingAt([...this.row.awake, ...this.row.both], x, y, 1) || this.tapir!.face; }
  /** where it will lie if he wakes at this flower */
  private spot(i: number): [number, number] {
    const t = this.tapir!, q = this.row.blooms[i], near = this.met && this.eats === null && Math.abs(t.x - q.x) < 1000 && Math.abs(t.y - q.y) < 1000;
    return bedAt([...this.row.awake, ...this.row.both], near ? q.x : this.at?.x ?? t.x, near ? q.y + 60 : t.y - 60, t.y, 1);
  }
  /** where it lies there is no room for him: whoever would be in it is on its back (woken by a low flower; it has turned over on to him; set back on the ground under it) */
  private upOn(host: PieceHost, more = 0) { const t = this.tapir, p = host.player; if (this.world === 'awake' && t && !this.hangs && this.over === 0 && Math.abs(p.x - t.x) < TAPIR.w / 2 + more && p.y > t.y - TAPIR.h + 6 && p.y < t.y + 10) Object.assign(p, { y: t.y - TAPIR.h - this.up() - 2, vy: Math.max(0, p.vy) }); }
  /** he may stand on it so long (every time it has thrown him it sleeps deeper: who waits gets over too) */
  private long(host: PieceHost): number { return TAPIR.stands * (host.easy ? DREAM.easy : 1) + 0.6 * Math.min(3, this.shrugs); }
  /** how fast he goes, over the last moments (px a s): who treads to and fro on one spot stands */
  private going = 0;
  /** how far it is curled up, 0 to 1: a ball is a little higher than its back, and who stands on it is lifted with it */
  curl = 0;
  private curls(dt: number, host: PieceHost, on: boolean) {
    const t = this.tapir!, p = host.player, q = this.plat(host, this.row.tapirId!), want = this.over > 0 || (this.back > 0 && this.back > this.long(host) - TAPIR.curls) ? 1 : 0, was = this.up();
    this.curl = Math.max(0, Math.min(1, this.curl + (want > this.curl ? 1 : -1) * (dt / TAPIR.curls) * (want === this.curl ? 0 : 1)));
    if (this.world !== 'awake' || this.woke) return;
    q.y = t.y - TAPIR.h - this.up(); if (on) p.y += was - this.up();
  }
  private up(): number { return (2 * TAPIR.ball - TAPIR.h) * this.curl; }
  /** to which side it sets him down: his own, if there is ground beside it there; or the other; or where its head lay, for there its own bed is */
  private side(): 1 | -1 {
    const t = this.tapir!, all = [...this.row.awake, ...this.row.both], ok = (d: number) => [30, 65, 100].every((u) => { const y = under(all, t.x + d * (TAPIR.w / 2 + u), t.y - 20); return y !== null && y < t.y + 260; }) && !all.some((o) => o[3] !== undefined && o[1] < t.y - 10 && o[1] + o[3] > t.y - TAPIR.h - 60 && (d > 0 ? o[0] > t.x && o[0] < t.x + TAPIR.w / 2 + 60 : o[0] + o[2] < t.x && o[0] + o[2] > t.x - TAPIR.w / 2 - 60));
    return ok(this.end) ? this.end : ok(-this.end) ? ((-this.end) as 1 | -1) : t.face;
  }
  private end: 1 | -1 = 1;
  /** how it will lie when it has turned over */
  private next: 1 | -1 = 1;
  /** AWAKE, from `restless` on: who stands on its back too long is shrugged off, to the side he came from; seen and heard before */
  private turnsOver(dt: number, host: PieceHost, on: boolean) {
    const t = this.tapir!, p = host.player, q = this.plat(host, this.row.tapirId!), long = this.long(host);
    if (this.world !== 'awake' || t.x < (this.row.restless ?? Infinity)) { this.back = this.over = this.curl = 0; return; }
    if (this.over > 0) {
      // (so that it does not unroll on to him: beside the ball he is moved along, as far as its back will reach, or its head, where there is ground: he does not stand before its sleeping face)
      const d = p.x < t.x ? -1 : 1, x = p.x + d * 260 * dt, y = under([...this.row.awake, ...this.row.both], x + d * 30, p.y - 20);
      if (p.y > t.y - TAPIR.h + 6 && p.y < t.y + 10 && Math.abs(p.x - t.x) < (d === this.next ? TAPIR.nose + 16 : TAPIR.w / 2 + 6) && y !== null && y < t.y + 30) p.x = x;
      this.over += dt; if (this.over >= TAPIR.turns) { this.over = 0; q.broken = false; t.face = this.next; }
      return;
    }
    this.going += (p.vx - this.going) * Math.min(1, dt / 0.2);
    const was = this.back; this.back = !on ? 0 : Math.abs(this.going) > 60 ? this.back : this.back + dt; /* (new with each landing; and it runs only as he stands: thrown while he was running already he fell into the gap, W8-PITCH-2, 12-25) */
    if (was < long - TAPIR.warns && this.back >= long - TAPIR.warns) sound.playHeadSnore(0, 0.9);
    if (this.back < long || this.back === was) return;
    { const was = t.face; t.face = (-was) as 1 | -1; this.next = this.lying(t.x, t.y) || was; t.face = was; }
    this.back = 0; this.over = 0.001; this.shrugs++; this.free = 0.9; /* (thrown, he does not fly into the flower over it) */ q.broken = true;
    this.end = p.x < t.x ? -1 : 1; this.curl = 1;
    Object.assign(p, { vx: this.side() * 190, vy: -150, grounded: false, jumpsLeft: 0 });
    this.log.push({ t: host.t, what: 'tapir turns over', at: Math.round(t.x) }); sound.playLand(0.5);
  }
  /** since when it has seen him, at the very end (s); -1, not yet */
  room = -1;
  /** (it lies before the door still: nobody goes in over it. Free, it is open at once, or he has walked by it) */
  private blocks(): boolean { return !!this.row.doze && !!this.tapir && (this.room < TAPIR.looks + TAPIR.eyes || this.tapir.x - TAPIR.w / 2 < this.out[0] - 30); }
  /** AWAKE FOR GOOD, it lies before the door: he comes, one eye opens, and it shuffles over, once, for him */
  private makesRoom(dt: number, host: PieceHost) {
    const t = this.tapir!, D = this.row.doze, p = host.player, q = this.plat(host, this.row.tapirId!); if (!D || this.world !== 'awake') return;
    if (this.room < 0) { if (Math.abs(p.x - t.x) > TAPIR.near) return; this.room = 0; sound.playHeadSnore(0, 0.6); this.log.push({ t: host.t, what: 'tapir opens one eye', at: Math.round(t.x) }); }
    const was = this.room, shut = this.blocks(); this.room += dt;
    const u = Math.max(0, Math.min(1, (this.room - TAPIR.looks - TAPIR.waits) / TAPIR.moves)); t.x = D.x + (D.to - D.x) * u * u * (3 - 2 * u); q.x = t.x - TAPIR.w / 2;
    // (he does not stand in its sleeping face: he stops at its nose till it has moved over for him. READ-2, 12-26)
    const nose = t.x - TAPIR.nose - 14; if (u < 1 && p.grounded && p.x > nose && p.x < t.x - TAPIR.w / 2 + 4) { p.x = Math.max(nose, p.x - 260 * dt); p.vx = Math.min(0, p.vx); }
    if (shut && !this.blocks()) this.doorIs(true);
    const done = TAPIR.looks + TAPIR.waits + TAPIR.moves; if (was < done && this.room >= done) { sound.playLand(0.4); this.log.push({ t: host.t, what: 'tapir has made room', at: Math.round(t.x) }); }
  }
  /** it lies down where he wakes: on the first bough of the waking tree under that bloom */
  private lieDown(i: number, host: PieceHost) {
    const t = this.tapir!, [x, y] = this.spot(i);
    t.face = this.faces(x, y);
    t.x = x; t.y = y; if (Math.abs(x - this.lay) > 40) { this.lay = x; this.shrugs = 0; } /* (at the same place again it sleeps as deep as before) */
    t.vx = t.vy = 0; t.lies = 0;
    this.log.push({ t: host.t, what: 'tapir lies', at: Math.round(t.x) });
  }
  private moveTapir(dt: number, host: PieceHost) {
    const t = this.tapir, p = host.player;
    if (!t) return;
    t.lies += dt;
    // (poked, or landed on, it snorts, and sleeps on)
    this.poked += dt; if (this.woke) { this.makesRoom(dt, host); return; }
    const n = host.swings ?? 0, on = p.grounded && host.standingOnId === this.row.tapirId;
    if (this.world === 'awake' && ((n !== this.swings && Math.abs(p.x - t.x) < 170 && Math.abs(p.y - t.y) < 150) || (on && !this.trod))) { this.poked = 0; sound.playHeadSnore(0, 0.7); }
    this.swings = n; this.trod = on;
    this.turnsOver(dt, host, on); this.curls(dt, host, on && this.over === 0); this.upOn(host);
    if (this.world !== 'dream') return;
    // (led by a fruit it stops, its nose goes up, and it goes there: sooner than after him)
    const led = Math.hypot(p.x - t.x, p.y - t.y) < TAPIR.led;
    // (of two, the one HE is nearer to: a child who runs to a fruit has chosen it (the lead, 12-25). And for its first bites he may still run to the other: it turns, and comes after him)
    const F = this.row.fruits ?? [], far = (f: { x: number; y: number }) => Math.hypot(f.x - p.x, f.y - p.y), his = F.reduce((a, f, k) => (!this.gone.has(k) && (a < 0 || far(f) < far(F[a])) ? k : a), -1), goes = this.scent?.i ?? this.eats;
    if (goes !== null && his >= 0 && his !== goes && !this.hangs && !this.licks && far(F[his]) < 170 && (this.scent || this.bites < TAPIR.minds) && F[his].step && F[goes].step) { this.scent = null; this.eats = null; this.bites = 9; this.log.push({ t: host.t, what: 'tapir turns to him', at: goes }); }
    if (this.met && this.eats === null && !this.scent && led && his >= 0 && far(F[his]) < (F[his].shown ?? Infinity) && Math.hypot(F[his].x - t.x, F[his].y + 70 - t.y) < (F[his].smells ?? TAPIR.smells)) { this.scent = { i: his, t: 0 }; sound.playHeadSnore(0, 0.5); this.log.push({ t: host.t, what: 'tapir smells', at: his }); }
    this.bites += dt;
    if (this.scent && (this.scent.t += dt) >= TAPIR.sniffs) { this.eats = this.scent.i; this.scent = null; this.bites = 0; this.log.push({ t: host.t, what: 'tapir eats', at: this.eats }); }
    // (it does not eat for ever: then it looks up, licks, and comes. By one that makes it his step the while runs only as he stands and waits for it: who goes to a flower finds it there)
    if (this.eats !== null) {
      // (he has fallen far from it, and needs it there: it leaves its fruit and comes)
      if (!this.licks && this.at!.step && !this.scent && (this.hangs ? this.row.blooms[this.hangs.i].y : p.grounded ? p.y : -Infinity) - this.at!.y > TAPIR.leaves) { this.licks = 0.001; sound.playHeadSnore(0, 0.5); }
      if (this.licks > 0) { if ((this.licks += dt) > TAPIR.licks) { this.gone.add(this.eats); this.log.push({ t: host.t, what: 'tapir comes', at: this.eats }); this.eats = null; this.licks = this.fed = 0; } }
      else if (!this.at!.step || (p.grounded && !this.hangs && Math.abs(p.vx) < 40)) { this.fed += dt; if (this.fed >= TAPIR.eats) { this.licks = 0.001; sound.playHeadSnore(0, 0.5); } }
    } else this.licks = this.fed = 0;
    const f = this.at;
    // (a dream has no weight: it swims after him through the air, and waits under the flower he hangs on)
    // (and if there is no room for it under that one, he sees it go off to where it will lie: READ-2 looked for it there, 12-26)
    const h = this.hangs, q = h && this.row.blooms[h.i], bed = q && !f && !this.scent ? bedAt([...this.row.awake, ...this.row.both], q.x, q.y + 60, q.y + 170, 1) : null, off = !!bed && Math.abs(bed[0] - q!.x) > 150;
    const tx = this.scent ? t.x : f ? f.x - 92 : off ? bed![0] : q ? q.x : p.x - p.facing * 150, ty = this.scent ? t.y : f ? f.y + 84 : off ? bed![1] - 8 : q ? q.y + 268 : p.y - 6, dx = tx - t.x, dy = ty - t.y, d = Math.hypot(dx, dy), v = Math.min(TAPIR.pace, d * 2.6);
    // (it has eyes for nobody till he first comes by it)
    const gap = Math.hypot(p.x - t.x, p.y - t.y);
    if (!this.met && gap < 330) { this.met = true; this.log.push({ t: host.t, what: 'tapir looks', at: Math.round(t.x) }); }
    if (!this.met) return;
    const k = Math.min(1, dt * 5);
    t.vx += ((d > 4 ? (dx / d) * v : 0) - t.vx) * k; t.vy += ((d > 4 ? (dy / d) * v : 0) - t.vy) * k;
    t.x += t.vx * dt; t.y += t.vy * dt;
    if (this.scent) t.face = this.row.fruits![this.scent.i].x > t.x ? 1 : -1;
    else if (f) t.face = this.licks > 0 ? (p.x < t.x ? -1 : 1) : 1;
    else if (bed && d < 220) t.face = this.faces(bed[0], bed[1]); // (as it will lie: it does not turn about as he wakes)
    else if (off) t.face = dx > 0 ? 1 : -1;
    else if (Math.abs(p.x - t.x) > 12) t.face = p.x > t.x ? 1 : -1;
  }
  places(host: PieceHost): boolean {
    const h = this.hangs, p = host.player; if (this.away(host)) return false;
    if (this.lid >= 0) { Object.assign(p, { y: this.row.hill!.lid[1] - this.lifted(), vx: 0, vy: 0, grounded: true }); return true; }
    if (!h) return false;
    // (the very first flower keeps him till he has slept once: who only hops would never see it, and there is nothing else to do there but fall)
    if (p.vy < -100 && !this.row.blooms[h.i].beetle && (this.doors > 0 || this.row.opens === undefined)) {
      // (a flick: he is off it, the way his thumb steers)
      this.hangs = null; this.off = 0; this.free = 0.6; this.spent = h.i; p.grips = p.yawns = undefined;
      // (a small hop off, and no second one in the air: a flower is a door, never a step to what is too high)
      p.vx = (host.steer || 0) * 210; p.vy = -230; p.jumpsLeft = 0;
      this.log.push({ t: host.t, what: 'hops off', at: h.i });
      return false;
    }
    const q = this.row.blooms[h.i], u = this.through(), a = 0.1 * h.bend + 0.05 * Math.sin(host.t * 1.9), slip = u > 0.75 ? ((u - 0.75) / 0.25) ** 2 * 16 : 0;
    Object.assign(p, { x: q.x + 14 * h.bend + Math.sin(a) * DREAM.arm, y: q.y + Math.cos(a) * DREAM.arm + slip, vx: 0, vy: 0, drawDx: 0, grounded: true, grips: a });
    if (host.steer) p.facing = host.steer;
    // (the very first flower: he yawns with both hands in it; and Dot after him)
    const Y = DREAM.yawn, y = this.row.dot?.at === h.i && !this.doors ? (h.t - Y.from) / (Y.to - Y.from) : -1; p.yawns = y > 0 && y < 1 ? y : undefined;
    return true;
  }
  /** hanging, a thumb on the glass only holds on: it strikes at nothing, and lying still it charges nothing ("MEGA PUNCH!" stood over the first flower). On his feet a tap still pokes the tapir */
  get takesTap(): (() => void) | undefined { return this.hangs ? () => {} : undefined; }
  respawn(host: PieceHost) { this.hangs = null; this.off = 0; host.player.grips = host.player.yawns = undefined; }

  /** it paints the whole view: nothing of the world's own backdrop is drawn under it (it was drawn and covered, 2.3 screens of image a frame) */
  coversTo(host: PieceHost): number | undefined { return this.row.bare ? undefined : host.view.y + host.view.h + 200; }

  draw(c: Ctx, layer: PieceLayer, host: PieceHost) {
    const v = host.view; if (this.away(host)) return;
    if (layer === 'screen') {
      if (this.dim > 0) { c.fillStyle = `rgba(20, 20, 30, ${this.dim.toFixed(3)})`; c.fillRect(0, 0, v.w, v.h); }
      return;
    }
    if (layer === 'front') { this.flowers(c, host, true); this.word(c); return; }
    if (this.lid > HILL.stirs + HILL.opens + HILL.looks + HILL.dark * 0.7) { c.fillStyle = '#17120f'; c.fillRect(v.x - 40, v.y - 40, v.w + 80, v.h + 80); return; }
    // the ring: in it the other world stands whole already
    // (it reaches the furthest corner just as his hands open: there is never a while with nothing happening)
    const u = this.through(), q = this.hangs && this.row.blooms[this.hangs.i], r = q && u > 0 ? 34 + (Math.hypot(Math.max(q.x - v.x, v.x + v.w - q.x), Math.max(q.y - v.y, v.y + v.h - q.y)) - 34) * u ** 1.4 : 0;
    // (what the ring covers of this world is not painted under it: ENG-LIGHT)
    if (r > 0) { c.save(); c.beginPath(); c.rect(v.x - 50, v.y - 50, v.w + 100, v.h + 100); c.arc(q!.x, q!.y, r - 3, 0, Math.PI * 2); c.clip('evenodd'); this.picture(c, host, this.world); c.restore(); } else this.picture(c, host, this.world);
    if (r > 0) this.ring(c, host, q!.x, q!.y, r, this.to(this.hangs!.i));
    this.dot(c, host); if (this.world === 'awake') this.eyes(c);
    this.flowers(c, host, false);
    this.beetle(c, host);
  }
  private ring(c: Ctx, host: PieceHost, x: number, y: number, r: number, w: World) {
    c.save();
    c.beginPath(); c.arc(x, y, r, 0, Math.PI * 2); c.clip();
    this.picture(c, host, w);
    c.restore();
    c.beginPath(); c.arc(x, y, r, 0, Math.PI * 2);
    if (this.paint()) art.rim(c, x, y, r);
    else { c.lineWidth = 5; c.strokeStyle = 'rgba(255, 244, 196, 0.9)'; c.stroke(); }
  }
  /** how clearly each bough of the world he is not in stands there as a line (0 to 1) */
  private readonly lines = new Map<string, number>();
  private outlines(dt: number, p: { x: number; y: number }) {
    if (this.row.bare) return; // (a lean level shows him none: the bat's flowers carry him to her, not on to a bough, and the line read as a drawing left over. The lead, 12-26)
    for (const O of ['awake', 'dream'] as const) {
      const list = this.boughs(O), want = new Set<number>();
      if (this.world !== 'hill') {
        const near = this.row.blooms.filter((q) => !q.beetle && Math.abs(q.x - p.x) < 620 && Math.abs(q.y - p.y) < 560).sort((a, b) => Math.hypot(a.x - p.x, a.y + DREAM.arm - p.y) - Math.hypot(b.x - p.x, b.y + DREAM.arm - p.y)).slice(0, 1); // (only the next one he can reach: the lead, 12-25)
        for (const f of near) {
          const under = list.map((q, k) => ({ q, k })).filter(({ q }) => f.x > q[0] - 30 && f.x < q[0] + q[2] + 30 && q[1] > f.y + 40).sort((a, b) => a.q[1] - b.q[1])[0]; if (!under) continue; want.add(under.k);
        }
      }
      list.forEach((_, k) => { const id = `${O}${k}`, a = this.lines.get(id) ?? 0, to = want.has(k) ? 1 : 0; if (a !== to) this.lines.set(id, to > a ? Math.min(1, a + dt / 0.35) : Math.max(0, a - dt / 0.5)); });
    }
  }
  /** in paint, and the paint is there */
  private paint(): boolean { return !!this.row.painted && art.painted(!!this.row.bare); }
  /** how far up a stem goes that hangs over (x, y): into the rock over it, or out of the picture */
  private roof(all: readonly Bough[], x: number, y: number, top: number): number { return all.reduce((m, o) => (o[3] !== undefined && x > o[0] && x < o[0] + o[2] && o[1] + o[3] < y ? Math.max(m, o[1] + o[3] - 6) : m), top - 30); }
  private inPaint(c: Ctx, host: PieceHost, w: 'awake' | 'dream') {
    const v = host.view, r = this.row, seen = (q: Bough) => q[0] < v.x + v.w + 80 && q[0] + q[2] > v.x - 80 && q[1] < v.y + v.h + 80 && q[1] + (q[3] ?? 90) > v.y - 60, O = w === 'awake' ? 'dream' : 'awake', all = [...r.both, ...r[w]];
    art.sky(c, v, host.t, w, r.mist, this.wakings, host.t - this.wokeAt, r.bare);
    for (const q of r.trunks ?? []) art.tree(c, v, q, w, r.bare);
    if (w === 'dream') art.cloudBefore(c, v, host.t);
    for (const q of all) if (q[3] !== undefined && seen(q)) art.thick(c, v, q, all, w, r.bare);
    if (w === 'awake') for (const [x, y] of r.nooks ?? []) if (x > v.x - 120 && x < v.x + v.w + 120 && y > v.y - 150 && y < v.y + v.h + 90) art.nook(c, x, y, host.t);
    const br = 0.5 + 0.5 * Math.sin(host.t * 2.2);
    this.boughs(O).forEach((q, k) => { const a = this.lines.get(`${O}${k}`) ?? 0; if (a > 0.03 && seen(q)) art.faint(c, q, w, a * (w === 'dream' ? 0.86 + 0.14 * br : 0.5 + 0.22 * br)); });
    // (each stem up out of the picture, or into the rock its flower hangs under, or on to the next flower up on the same stem; and one whose flower is far down under the picture is not there: a rope to nowhere)
    this.row.blooms.forEach((q, i) => {
      if (q.x < v.x - 40 || q.x > v.x + v.w + 40 || q.y < v.y - 60) return; const a = 1 - (q.y - v.y - v.h) / 260; if (a <= 0) return;
      const roof = this.roof(all, q.x, q.y, v.y), on = r.blooms.reduce<Bloom | null>((m, o) => (Math.abs(o.x - q.x) < 40 && o.y < q.y && o.y > roof && (!m || o.y > m.y) ? o : m), null);
      art.stem(c, q.x, q.y, q.x + (this.hangs?.i === i ? this.hangs.bend * 14 : 0), w, on ? on.y : roof, Math.min(1, a), on?.x);
    });
    for (const q of all) if (q[3] === undefined && seen(q)) art.bough(c, q, r.trunks ?? [], w, r.bare);
    if (r.dot && Math.abs(r.dot.x - host.player.x) < 900) art.bough(c, [r.dot.x - 40, r.dot.y - 2, 104], [], w);
    if (w === 'awake' && r.doze) art.who(c, r.doze.eyes[0], r.doze.y, this.room - TAPIR.looks, TAPIR.eyes);
    this.door(c, w); this.fruit(c, host, w); this.beast(c, host, w); this.lies(c, host, w);
  }
  /** himself, asleep: his eye is what he climbs to, and the goal's sign goes from before it (READ-2, 12-26) */
  mustSee(out: Array<{ x0: number; y0: number; x1: number; y1: number }>): void { const H = this.row.hill; if (this.world === 'hill' && H) { const x = H.x + HILL.eye[0] * H.k, y = H.y + HILL.eye[1] * H.k; out.push({ x0: x - 170, y0: y - 120, x1: x + 170, y1: y + 90 }); } }
  /** the flowers near him: what Dot says of one is never written over it (READ-2, 12-26: "Wake up." lay on the flower) */
  guideWants(out: Array<{ x0: number; y0: number; x1: number; y1: number }>): void { const x = this.at1; for (const f of this.row.blooms) if (!f.beetle && Math.abs(f.x - x) < 420) out.push({ x0: f.x - 52, y0: f.y - 60, x1: f.x + 52, y1: f.y + 62 }); }
  /** the level's petals, its bell and its flags, in the world they are in: so a growing ring shows and hides them with it */
  private lies(c: Ctx, host: PieceHost, w: 'awake' | 'dream') {
    const v = host.view, seen = (q: { x: number; y: number }) => q.x > v.x - 90 && q.x < v.x + v.w + 90 && q.y > v.y - 90 && q.y < v.y + v.h + 120;
    if (w === 'awake') { for (const f of this.things.flags) if (seen(f)) drawCheckpointArt(c, f.x, f.y, f.reached, host.t); const b = this.things.bell; if (b && !b.collected && seen(b)) drawCollectible(c, b, host.t, 8); }
    for (const q of this.things.petals) if (q.in === w && !q.it.collected && seen(q.it)) drawCollectible(c, q.it, host.t, 8);
  }
  /** the flower he has just left shuts, and does not only stop being open */
  private shuts: { i: number; at: number } | null = null;
  private picture(c: Ctx, host: PieceHost, w: World) {
    if (w !== 'hill' && this.paint()) { this.inPaint(c, host, w); return; }
    const L = LOOK[w], v = host.view, x0 = v.x - 40, y0 = v.y - 40, W = v.w + 80, H = v.h + 80, seen = (q: Bough) => q[0] < x0 + W && q[0] + q[2] > x0 && q[1] < y0 + H && q[1] + (q[3] ?? DREAM.bough) > y0;
    c.fillStyle = L.sky; c.fillRect(x0, y0, W, H);
    c.fillStyle = L.far;
    if (w === 'dream') this.heaven(c, host); else for (let x = Math.floor(x0 / 260) * 260; x < x0 + W; x += 260) c.fillRect(x + 40, y0, 54, H);
    for (const [x, y, tw, th] of this.row.trunks ?? []) if (w !== 'hill' && x < x0 + W && x + tw > x0) { c.fillStyle = w === 'dream' ? '#7d6aa8' : '#343c4c'; c.fillRect(x, Math.max(y, y0), tw, Math.min(y + th, y0 + H) - Math.max(y, y0)); }
    c.fillStyle = L.trunk;
    for (const q of this.row.both) if (seen(q)) { c.fillRect(q[0], q[1], q[2], q[3] ?? DREAM.bough); }
    c.fillStyle = '#6b6660';
    for (const q of this.row.both) if (seen(q)) c.fillRect(q[0], q[1], q[2], 7);
    if (w === 'hill') this.himself(c, host);
    else for (const q of this.boughs(w)) if (seen(q)) {
      c.fillStyle = L.bough; c.fillRect(q[0], q[1], q[2], q[3] ?? DREAM.bough);
      c.fillStyle = L.top; c.fillRect(q[0], q[1], q[2], 7);
    }
    this.door(c, w); // (behind whoever lies before it)
    if (w !== 'hill') { this.fruit(c, host, w); this.beast(c, host, w); }
    if (this.row.bare && w === 'awake') return;
    // (what is only in the other world: dotted, and it breathes. NOT YET, it says; nobody takes it for ground: the lead's own fall, 12-24. Only where he would come down from the flowers by him, and the
    //  next one from there: all of them at once was a thicket, upright in the tree: the lead, 12-25)
    const br = Math.sin(host.t * 2.2), O: World = w === 'awake' ? 'dream' : 'awake';
    c.save();
    c.strokeStyle = L.line; c.lineWidth = 3.5; c.lineCap = 'round'; c.setLineDash([0.1, 11]);
    this.boughs(O).forEach((q, k) => { const a = this.lines.get(`${O}${k}`) ?? 0; if (a < 0.03 || !seen(q)) return; const h = q[3] ?? DREAM.bough, d = 3 + 2.5 * br; c.globalAlpha = a * (0.72 + 0.28 * br); c.beginPath(); c.roundRect(q[0] + d, q[1] + d, q[2] - 2 * d, Math.min(h, 1400) - 2 * d, 9); c.stroke(); });
    c.restore();
  }
  /** THE DREAM'S SKY (the lead, 12-25): no trees and no mountains; big slow stars, and under him, wherever he is, a floor of cloud. So nobody takes it for 8-1's evening, and a fall is seen to cost nothing */
  private heaven(c: Ctx, host: PieceHost) {
    const v = host.view, t = host.t, mod = (a: number, b: number) => ((a % b) + b) % b;
    for (let k = 0; k < 9; k++) {
      const x = v.x + mod(k * 197 - v.x * 0.12 + t * 3, v.w + 160) - 80, y = v.y + mod(k * 131 + k * k * 17 - v.y * 0.1, v.h * 0.62), r = 9 + 5 * (k % 3) + 2 * Math.sin(t * 0.9 + k * 1.7), a = t * 0.12 + k;
      c.fillStyle = `rgba(255, 246, 214, ${(0.55 + 0.25 * Math.sin(t * 0.7 + k * 2.1)).toFixed(2)})`; c.beginPath();
      for (let j = 0; j < 8; j++) { const q = j % 2 ? r * 0.36 : r, b = a + (j * Math.PI) / 4; if (j) c.lineTo(x + Math.cos(b) * q, y + Math.sin(b) * q); else c.moveTo(x + Math.cos(b) * q, y + Math.sin(b) * q); } c.closePath(); c.fill();
    }
    for (const [n, f, up, r] of [[0, '#8d79bb', 0.27, 66], [1, '#a896d2', 0.2, 58], [2, '#c6b8e6', 0.12, 62]] as const) {
      const par = 0.18 + 0.14 * n, step = 88, y = v.y + v.h * (1 - up) + 12 * Math.sin(t * 0.35 + n);
      c.fillStyle = f; c.beginPath(); c.rect(v.x - 40, y, v.w + 80, v.h * up + 60);
      for (let x = v.x - step - 40 - mod(v.x * par, step), i = 0; x < v.x + v.w + step + 40; x += step, i++) { const id = Math.floor((v.x * par) / step) + i, q = r * (0.8 + 0.35 * Math.abs(Math.sin(id * 2.3 + n))); c.moveTo(x + q, y); c.arc(x, y, q, 0, 7); } c.fill();
    }
  }
  /** a thumb that has hung there a while and does not know: two words, by the flower (4.3 s) */
  private word(c: Ctx) {
    const h = this.hangs;
    if (!h || this.off > 0 || h.t < DREAM.asks.words) return;
    const q = this.row.blooms[h.i], a = Math.min(1, (h.t - DREAM.asks.words) * 3);
    c.save(); c.globalAlpha = a; c.font = `700 30px ${FONT_UI}`; c.textAlign = 'center';
    c.fillStyle = '#fffbe8'; c.beginPath(); c.roundRect(q.x + 52, q.y + 4, 132, 54, 18); c.fill(); c.beginPath(); c.moveTo(q.x + 54, q.y + 24); c.lineTo(q.x + 34, q.y + 34); c.lineTo(q.x + 56, q.y + 42); c.fill();
    c.fillStyle = '#26262b'; c.fillText('Let go.', q.x + 118, q.y + 41); c.restore();
  }
  /** himself, asleep, as big as a hill; and as the lid opens, his eye */
  private himself(c: Ctx, host: PieceHost) {
    const H = this.row.hill!, floor = H.boughs[0][1], rise = (y: number) => breathe(y, host.t);
    if (!art.himself(c, host.view, host.t, H, floor, HILL.from[3], rise)) { c.fillStyle = '#8a5a34'; c.fillRect(H.x, H.y, HILL.from[2] * H.k, floor - H.y); }
    const painted = this.paint();
    H.boughs.forEach((q, k) => {
      if (q[3] || (painted && k < H.boughs.length - 1)) return; // (in paint they are folds of him)
      const y = q[1] - rise((q[1] - H.y) / H.k), tuft = k === H.boughs.length - 1, tw = tuft && this.ear < 0.7 ? Math.sin(this.ear * 34) * 0.12 * (1 - this.ear / 0.7) : 0;
      // (the tuft by his eye twitches when somebody treads on it)
      if (painted) { art.tuft(c, H, rise((q[1] - H.y) / H.k), tw); return; }
      if (tw) { c.save(); c.translate(q[0] + q[2] / 2, y); c.rotate(tw); art.roll(c, -q[2] / 2, 0, q[2], 'fur'); c.restore(); } else art.roll(c, q[0], y, q[2], k <= 2 ? 'cloud' : 'fur');
    });
    const ex = H.x + HILL.eye[0] * H.k, ey = H.y + HILL.eye[1] * H.k, up = this.lifted() / 74, L = H.lid;
    if (painted) {
      const g = Math.max(0, Math.min(1, (this.lid - HILL.stirs - HILL.opens - HILL.looks) / HILL.dark)); art.eyeOfHim(c, H, 0, up, this.lifted(), this.lid >= 0 && this.lid < HILL.stirs ? Math.sin(this.lid * 60) * 4 : 0, g > 0 ? 1500 * g ** 3 : 0, H.x + 867, H.y + 462); return;
    }
    if (up > 0) {
      c.fillStyle = '#5a4230'; c.beginPath(); c.ellipse(ex, ey + 6, 88, 12 + 58 * up, 0, 0, 7); c.fill();
      c.fillStyle = '#fffdf6'; c.beginPath(); c.ellipse(ex, ey + 6, 72, 4 + 50 * up, 0, 0, 7); c.fill();
      const g = Math.max(0, Math.min(1, (this.lid - HILL.stirs - HILL.opens - HILL.looks) / HILL.dark)), n = 36 + 1500 * g ** 3;
      c.fillStyle = '#17120f'; c.beginPath(); c.ellipse(ex, ey + 2, n * (g > 0 ? 1 : Math.min(1, up * 1.2)), Math.min(n, g > 0 ? n : 4 + 50 * up), 0, 0, 7); c.fill();
      if (g < 0.4) { c.fillStyle = '#ffffff'; c.beginPath(); c.arc(ex + 12, ey - 16, 10 * up, 0, 7); c.fill(); }
    }
    // the lid: a soft ledge with its lashes
    const shake = this.lid >= 0 && this.lid < HILL.stirs ? Math.sin(this.lid * 60) * 4 : 0, y = L[1] - this.lifted();
    c.fillStyle = '#6b4128'; c.beginPath(); c.roundRect(L[0] + shake, y, L[2], 24, 12); c.fill();
    c.fillStyle = '#fff0cd'; c.fillRect(L[0] + 8 + shake, y + 2, L[2] - 16, 5);
  }
  /** he has moved: THICK ROCK STOPS HIS HEAD (awake, one hop took him over the tapir in the trunk, head in the rock, and on to the pit without his step; the lead, 12-24). Boughs he goes up through, as ever */
  rock(host: PieceHost) {
    const p = host.player, was = this.stoodAt, H = 19;
    if (!this.hangs && this.lid < 0) for (const q of [...this.row.both, ...(this.world === 'hill' ? [] : this.row[this.world])]) {
      const low = q[1] + (q[3] ?? 0), head = p.y - TALL; if (!q[3] || head >= low || p.y <= low || p.x <= q[0] - H || p.x >= q[0] + q[2] + H) continue;
      // (he comes from beside it: it is a wall to him; from under it: a roof)
      if (was && was.y - TALL < low - 1 && (was.x <= q[0] - H || was.x >= q[0] + q[2] + H)) { p.x = was.x <= q[0] - H ? q[0] - H : q[0] + q[2] + H; p.vx = 0; }
      else { p.y = low + TALL; p.vy = Math.max(0, p.vy); }
    }
    // (and where it lies under a roof there is no way over it: a wall, up to the roof. The engine helps him up on whatever he nearly reaches)
    const T = this.tapir, W = TAPIR.w / 2 + H;
    if (this.world === 'awake' && !this.hangs && T && !this.plat(host, this.row.tapirId!).broken && Math.abs(p.x - T.x) < W && p.y <= T.y + 4 && [...this.row.both, ...this.row.awake].some((q) => { const low = q[1] + (q[3] ?? 0); return !!q[3] && T.x > q[0] - 60 && T.x < q[0] + q[2] + 60 && low <= T.y - TAPIR.h + 4 && low > T.y - TAPIR.h - TALL && p.y > low; })) {
      p.x = T.x + (Math.sign((was?.x ?? p.x) - T.x) || -1) * W; p.vx = 0; if (p.grounded && p.y < T.y - 4) { p.grounded = false; p.vy = Math.max(60, p.vy); }
    }
    // (a pocket between it and a wall, just wide enough to drop into: he does not, he stands at the end of its back)
    if (this.world === 'awake' && !this.hangs && T && !this.plat(host, this.row.tapirId!).broken && p.y > T.y - TAPIR.h && p.y < T.y + 4) for (const d of [1, -1]) {
      const end = T.x + (d * TAPIR.w) / 2, out = (p.x - end) * d; if (out < 0 || out > 115) continue;
      const wall = [...this.row.both, ...this.row.awake].some((q) => { const g = ((d > 0 ? q[0] : q[0] + q[2]) - end) * d; return g > 2 * H - 14 && g < 115 && g > out - H && q[1] < T.y - TAPIR.h - 20 && q[1] + (q[3] ?? DREAM.bough) > T.y - 20; });
      if (wall) Object.assign(p, { x: end - 4 * d, y: T.y - TAPIR.h, vy: Math.max(0, p.vy) });
    }
    this.stoodAt = { x: p.x, y: p.y };
  }
  private stoodAt: { x: number; y: number } | null = null;
  /** a bloom: a stem out of the dark above, a bud; open while his hands are off. `front`: the petals over his hands */
  private flowers(c: Ctx, host: PieceHost, front: boolean) {
    if (this.world === 'hill') return;
    const v = host.view;
    this.row.blooms.forEach((q: Bloom, i) => {
      if (q.x < v.x - 80 || q.x > v.x + v.w + 80 || q.y < v.y - 200 || q.y > v.y + v.h + 80) return;
      const on = this.hangs?.i === i, u = on ? this.through() : 0, near = !on && Math.abs(host.player.x - q.x) < 260 ? 1 : 0, bend = on ? this.hangs!.bend * 14 : 0, x = q.x + bend, y = q.y;
      // (he is in it: shut, its petals are a bud round him; open, a skirt over him. His hands off, they are wide, and the other world comes out of it)
      const o = !on ? 0 : u > 0 ? Math.min(1, 0.6 + u * 2) : this.ripe ?? petals(this.hangs!.t);
      if (this.paint()) {
        if (front) return;
        if (on) this.shuts = { i, at: host.t };
        const left = !on && this.shuts?.i === i ? Math.max(0, 1 - (host.t - this.shuts.at) / 0.5) : 0, T = this.tapir, calls = !on && this.world === 'awake' && T && Math.abs(T.x - q.x) > 300 && Math.abs(host.player.x - q.x) < 800 && host.player.y > q.y + DREAM.arm + 120 && host.player.y < q.y + DREAM.arm + 320;
        art.flower(c, x, y, on ? Math.max(0.05, o) : left > 0 ? left * left * (3 - 2 * left) : calls ? 0.35 + 0.3 * Math.sin(host.t * 5) : 0.1 * near * (1 + Math.sin(host.t * 4)), on, u, host.t, !!this.row.bare && this.world === 'awake'); return;
      }
      if (!front) {
        c.strokeStyle = '#5f8f5a'; c.lineWidth = 7; c.beginPath(); c.moveTo(q.x, y - 150); c.quadraticCurveTo(q.x, y - 60, x, y); c.stroke();
        if (on) for (const s of [-0.45, 0, 0.45]) this.petal(c, x, y, s, o, '#d98fb4');
        return;
      }
      if (on) { for (const s of [-1, 1]) this.petal(c, x, y, s, o, u > 0 ? '#ffe9a8' : '#f4b7d2'); c.fillStyle = '#fff6d8'; c.beginPath(); c.arc(x, y - 4, 9, 0, Math.PI * 2); c.fill(); return; }
      // (awake, on low ground with a flower over it and the tapir far off: that is the way on, and it shows it, wide open and shut)
      const T = this.tapir, calls = this.world === 'awake' && T && Math.abs(T.x - q.x) > 300 && Math.abs(host.player.x - q.x) < 800 && host.player.y > q.y + DREAM.arm + 120 && host.player.y < q.y + DREAM.arm + 320, open = calls ? 0.6 + 0.35 * Math.sin(host.t * 5) : 0.35 + 0.12 * near * Math.sin(host.t * 4), n = 6;
      c.fillStyle = '#f4b7d2';
      for (let k = 0; k < n; k++) { const a = Math.PI * (0.08 + (0.84 * k) / (n - 1)), s = 15 + 17 * open; c.beginPath(); c.ellipse(x + Math.cos(a) * s * open, y - 4 + Math.sin(a) * s * 0.5 * open, 9, 19, -(a - Math.PI / 2) * open * -1, 0, Math.PI * 2); c.fill(); }
      c.fillStyle = '#fff6d8'; c.beginPath(); c.arc(x, y - 6, 7, 0, Math.PI * 2); c.fill();
    });
  }
  /** one petal of the flower he hangs in, from its head at (x, y); `s` which one, -1 the left to 1 the right; `o` 0 a bud as long as he is, 1 wide open */
  private petal(c: Ctx, x: number, y: number, s: number, o: number, f: string) {
    const at = (a: number, b: number) => a + (b - a) * o, tx = x + s * at(20, 96), ty = y + at(118, 30 + 34 * (1 - Math.abs(s))), ox = x + s * at(66, 78), oy = y + at(52, -30), ix = x + s * at(26, 40), iy = y + at(60, 26), w = (1 - Math.abs(s)) * 22;
    c.fillStyle = f; c.strokeStyle = 'rgba(90, 40, 70, 0.55)'; c.lineWidth = 2.5;
    c.beginPath(); c.moveTo(x - w * 0.3, y - 6); c.quadraticCurveTo(ox - w, oy, tx, ty); c.quadraticCurveTo(ix + w, iy, x + w * 0.3, y - 2); c.closePath(); c.fill(); c.stroke();
  }
  /** what a tapir dreams of; awake, a thin line where it was */
  private fruit(c: Ctx, host: PieceHost, w: World) {
    (this.row.finds ?? []).forEach((f, i) => { if (w !== 'awake') return; const p = host.player, got = this.found.has(i), x = got ? p.x - p.facing * (30 + i * 16) : f.x, y = got ? p.y - 78 - 5 * Math.sin(host.t * 3 + i) : f.y + 5 * Math.sin(host.t * 2 + i); if (this.paint()) { art.firefly(c, x, y, host.t + i, got); return; } c.fillStyle = 'rgba(255, 233, 160, 0.28)'; c.beginPath(); c.arc(x, y, got ? 15 : 28, 0, 7); c.fill(); c.fillStyle = '#ffe9a0'; c.beginPath(); c.arc(x, y, got ? 6 : 11, 0, 7); c.fill(); });
    (this.row.fruits ?? []).forEach((f, i) => { if (!this.gone.has(i)) this.oneFruit(c, host, w, f, i); });
  }
  private oneFruit(c: Ctx, host: PieceHost, w: World, f: { x: number; y: number }, i: number) {
    if (w !== 'hill' && this.paint()) { const v = host.view, a = Math.min(1, 1 - (f.y - v.y - v.h) / 260); if (a <= 0 || f.y < v.y - 60 || f.x < v.x - 60 || f.x > v.x + v.w + 60) return; c.save(); c.globalAlpha *= a; art.mango(c, f.x, f.y, w, this.eats === i && w === 'dream' ? 0.5 + 0.5 * Math.sin(host.t * 9) : 0, host.t, this.roof([...this.row.both, ...this.row[w]], f.x, f.y, v.y)); c.restore(); return; }
    c.lineWidth = 5; c.strokeStyle = w === 'dream' ? '#8f7bb5' : LOOK.awake.line; if (w === 'awake') c.lineWidth = 2.5;
    c.beginPath(); c.moveTo(f.x, f.y - 190); c.quadraticCurveTo(f.x + 16, f.y - 90, f.x, f.y - 30); c.stroke();
    const n = this.eats === i && w === 'dream' ? 0.5 + 0.5 * Math.sin(host.t * 9) : 0;
    c.beginPath(); c.ellipse(f.x + n * 3, f.y, 25, 32, 0, 0, 7);
    if (w === 'awake') { c.fillStyle = 'rgba(255, 179, 71, 0.26)'; c.fill(); c.save(); c.setLineDash([0.1, 9]); c.lineCap = 'round'; c.lineWidth = 3.5; c.stroke(); c.beginPath(); c.ellipse(f.x + 14, f.y - 36, 17, 8, -0.5, 0, 7); c.moveTo(f.x + 1, f.y - 30); c.lineTo(f.x + 26, f.y - 43); c.stroke(); c.restore(); return; }
    c.fillStyle = '#ffb347'; c.fill(); c.fillStyle = '#ffe2a6'; c.beginPath(); c.ellipse(f.x - 8, f.y - 10, 7, 11, 0.4, 0, 7); c.fill();
    c.fillStyle = '#7fb069'; c.beginPath(); c.ellipse(f.x + 12, f.y - 34, 15, 7, -0.5, 0, 7); c.fill();
  }
  /** the last sleeper: a beetle on that flower's stem */
  private beetle(c: Ctx, host: PieceHost) {
    const q = this.row.blooms.find((o) => o.beetle);
    if (!q || this.world === 'hill') return;
    if (this.paint()) { art.beetle(c, q.x, q.y, host.t, this.woke); return; }
    const x = q.x + 15, y = q.y - 74, woke = this.woke;
    c.fillStyle = '#c94f3d'; c.beginPath(); c.ellipse(x, y, 13, 19, 0.2, 0, 7); c.fill();
    c.fillStyle = '#2b2228'; c.beginPath(); c.arc(x - 3, y - 19, 8, 0, 7); c.fill(); c.fillRect(x - 1, y - 17, 2, 34);
    if (woke) { c.fillStyle = '#ffffff'; c.beginPath(); c.arc(x - 5, y - 20, 3.4, 0, 7); c.arc(x + 1, y - 21, 3.4, 0, 7); c.fill(); }
    else { const u = (host.t * 0.5) % 1; c.fillStyle = `rgba(230, 230, 240, ${(0.8 * (1 - u)).toFixed(2)})`; c.font = `700 15px ${FONT_UI}`; c.fillText('z', x + 14 + u * 14, y - 24 - u * 34); }
  }
  /** beside the door, in the dark, once it has made room: two huge orange eyes (8-3's) */
  private eyes(c: Ctx) {
    const D = this.row.doze, s = this.room - TAPIR.looks, u = Math.min(1, s / 0.35, (TAPIR.eyes - s) / 0.3); if (!D || s <= 0 || u <= 0) return;
    if (this.paint()) return; // (they are in the picture: art.who)
    for (const d of [-62, 62]) { const x = D.eyes[0] + d, y = D.eyes[1]; c.fillStyle = '#ff9a2e'; c.beginPath(); c.ellipse(x, y, 52, 52 * u, 0, 0, 7); c.fill(); c.fillStyle = '#14141c'; c.beginPath(); c.ellipse(x - 12, y + 6 * u, 19, 21 * u, 0, 0, 7); c.fill(); c.fillStyle = '#fff'; c.beginPath(); c.arc(x - 18, y - 4 * u, 5 * u, 0, 7); c.fill(); }
  }
  /** ONLY WHO IS LOST IS TOLD (the lead's words, 12-25): no flower he has not hung in yet for `LOST.after` s, and he hangs in none: one short line by Dot, each once. Never on the mountain, nor after it */
  private readonly hung = new Set<number>(); private lost = 0; private toldAt = ''; private lostTold = false;
  private lostHelp(dt: number, host: PieceHost) {
    if (!this.guided) return;
    // (a line that has waited its turn is not said once he has got on: "Sleep on it." came up over him asleep)
    const now = this.hangs ? `hangs ${this.hangs.i}` : this.world; if (now !== this.toldAt) { if (this.toldAt && this.lostTold) { host.helped?.(LOST.about); this.lostTold = false; } this.toldAt = now; }
    if (this.woke || this.world === 'hill') { this.lost = 0; return; }
    if (this.hangs) { const i = this.hangs.i; if (!this.hung.has(i)) { this.hung.add(i); this.lost = 0; } return; }
    const first = !this.hung.size; if (first && Math.abs(host.player.x - this.row.blooms[0].x) > LOST.by) { this.lost = 0; return; }
    const was = this.lost, after = first ? LOST.first : LOST.after; this.lost += dt;
    if (was < after && this.lost >= after) { this.lostTold = true; host.help?.(first ? LOST.says.first : this.world === 'dream' ? LOST.says.dream : LOST.says.awake, { key: `struggle:lost:dream:${first ? 'first' : this.world}`, about: LOST.about, ...(first ? { now: true as const } : { way: true as const }) }); }
  }
  /** its general help ("Try over here.") stays quiet: to go to and fro, asleep and awake, is how this is played (StagePiece.helps) */
  get helps(): true | undefined { return this.guided ? true : undefined; }
  /** in the level itself Dot is the guide, by his shoulder: she flies ahead to her bough as he comes near it, so there is ever one of her; far from it she is by him again. (s) since she flew; -1, she is by him */
  private flown = -1; private readonly flies = { x: 0, y: 0 };
  private dotFlies(dt: number, p: PieceHost['player']) {
    const D = this.row.dot; if (!D || !this.guided) return;
    const far = Math.abs(D.x - p.x);
    if (this.flown >= 0) this.flown = far > 900 || this.world === 'hill' ? -1 : this.flown + dt;
    else if (far < 560 && this.world !== 'hill') { this.flown = 0; this.flies.x = p.x - p.facing * 46; this.flies.y = p.y - 88; }
  }
  dotLight(_host: PieceHost, out: DotLight): void { const D = this.row.dot; if (this.flown < 0 || !D) return; out.on = true; out.held = true; out.x = D.x; out.y = D.y - 34; }
  /** DOT by the first flower, wings folded. He yawns as he takes hold (a breath out of him), and a second later so does she */
  private dot(c: Ctx, host: PieceHost) {
    const D = this.row.dot; if (!D || this.world === 'hill' || Math.abs(D.x - host.player.x) > 900) return;
    if (this.guided) {
      if (this.flown < 0) return; // (she is still by him: the guide's own)
      const u = this.flown / FLIES; if (u < 1) { const e = u * u * (3 - 2 * u); if (drawDotFrame(c, flyFrame(host.t), this.flies.x + (D.x - this.flies.x) * e, this.flies.y + (D.y - 34 - this.flies.y) * e - 70 * Math.sin(Math.PI * u), 0.6, 1)) return; }
    }
    const h = this.hangs?.i === D.at && !this.doors ? this.hangs.t : -1, she = h > 2 && h < 2.9, img = bird();
    if (!this.paint()) { c.strokeStyle = this.world === 'awake' ? '#5a5650' : '#cfc3ea'; c.lineWidth = 9; c.lineCap = 'round'; c.beginPath(); c.moveTo(D.x - 44, D.y + 3); c.lineTo(D.x + 70, D.y - 4); c.stroke(); }
    if (this.paint()) art.dot(c, D.x, D.y + Math.sin(host.t * 4) * 1.5, she);
    else if (img) /* (her wings folded; or her beak wide open) */ c.drawImage(img, 264, she ? 0 : 210, 264, 210, D.x - 40, D.y - 66 + Math.sin(host.t * 4) * 1.5, 84, 67);
    const puff = (x: number, y: number, t: number) => { for (let k = 0; k < 3; k++) { const u = t - k * 0.16; if (u > 0 && u < 0.8) { c.strokeStyle = `rgba(255, 246, 216, ${(0.8 * (1 - u / 0.8)).toFixed(2)})`; c.lineWidth = 4; c.beginPath(); c.arc(x + 58 * u, y - 74 * u, 9 + 24 * u, 0, 7); c.stroke(); } } };
    if (h > 0) { puff(host.player.x + 16, host.player.y - 58, h - 0.9); puff(D.x - 36, D.y - 56, h - 2); }
  }
  /** the way out: awake it stands, asleep it is a thin line */
  private door(c: Ctx, w: World) {
    const [x, y] = this.out;
    if (this.paint()) { if (w === 'awake') art.gate(c, x, y, this.owed() ? 0.25 : 1); return; }
    if (w === 'awake' && !this.owed()) { /* (it stands there, whoever lies before it) */ c.fillStyle = '#46464e'; c.fillRect(x - 46, y - 130, 92, 130); c.fillStyle = '#fffbe8'; c.fillRect(x - 32, y - 114, 64, 114); }
    else { c.strokeStyle = LOOK[w].line; c.lineWidth = 2.5; c.strokeRect(x - 46, y - 130, 92, 130); }
  }
  private minds(c: Ctx, t: { x: number; y: number; face: number }) { c.save(); c.font = `400 46px ${FONT_DISPLAY}`; c.lineJoin = 'round'; c.lineWidth = 7; c.strokeStyle = 'rgba(20, 14, 40, 0.7)'; c.strokeText('!', t.x + t.face * 130, t.y - 128); c.fillStyle = '#fff6d8'; c.fillText('!', t.x + t.face * 130, t.y - 128); c.restore(); }
  /** it, in the picture of that world: seen through the ring as he wakes, it lies already where it will lie */
  private beast(c: Ctx, host: PieceHost, w: World) {
    if (!this.tapir) return;
    const at = w === 'awake' && this.world === 'dream' && this.hangs ? this.spot(this.hangs.i) : null, t = at ? { ...this.tapir, x: at[0], y: at[1] } : this.tapir, sleeps = w === 'awake', bob = sleeps ? 0 : Math.sin(host.t * 3) * 7, breath = sleeps ? 1 + 0.03 * Math.sin(host.t * 1.6) : 1;
    if (this.paint()) {
      const long = this.long(host), here = sleeps && w === this.world, warn = here && this.back > long - TAPIR.warns ? (this.back - long + TAPIR.warns) / TAPIR.warns : 0, peeps = sleeps && this.room > 0 && this.room < TAPIR.looks + TAPIR.waits + TAPIR.moves + TAPIR.settles;
      art.tapir(c, { x: t.x, y: t.y, face: t.face, side: w as 'awake' | 'dream', t: host.t, curl: here ? this.curl : 0, roll: here ? this.over / TAPIR.turns : 0, next: this.next, poked: this.poked, warn, peeps, does: this.scent ? 'nose-up' : this.eats === null ? 'swims' : this.licks > 0 ? 'licks' : 'eats' });
      this.breathOf(c, host, t, sleeps, warn); return;
    }
    c.save();
    const long = this.long(host), warn = sleeps && w === this.world && this.back > long - TAPIR.warns ? (this.back - long + TAPIR.warns) / TAPIR.warns : 0, roll = sleeps && w === this.world ? this.over / TAPIR.turns : 0, nose = !sleeps && this.scent ? Math.min(1, this.scent.t / 0.25) : 0;
    c.translate(t.x, t.y + bob); if (warn) c.rotate(0.05 * warn * Math.sin(this.back * 38));  c.scale(t.face, this.poked < 0.5 ? 1 - 0.07 * Math.sin(this.poked * 25) : 1);
    const body = sleeps ? '#8d8f98' : '#c9cbe0', pale = sleeps ? '#c9c9cf' : '#ffffff';
    // (IT TURNS OVER AS A BALL: its head goes in, it rolls once, and unrolls the other way round. No feet in the air: the lead, 12-25)
    const u = sleeps && w === this.world ? this.curl : 0;
    if (u > 0) {
      // (all of it draws in, head and rump, till it is round; the ball turns once; and it unrolls)
      const r = TAPIR.ball, m = (a: number, z: number) => a + (z - a) * u, x0 = m(-TAPIR.rump, -r), x1 = m(TAPIR.w / 2 + 8, r), hh = m(TAPIR.h, 2 * r), turn = Math.max(0, Math.min(1, roll / 0.85)) * Math.PI * 2;
      c.translate(0, -r); c.rotate(turn); c.translate(0, r); c.fillStyle = body; c.beginPath(); c.roundRect(x0, -hh, x1 - x0, hh, m(38, r)); c.fill();
      c.save(); c.clip(); c.fillStyle = pale; c.fillRect(m(-30, -r * 0.42), -hh, m(62, r * 0.84), hh); c.restore();
      c.save(); c.translate(m(TAPIR.nose - 98, -22), m(14, -4)); c.fillStyle = body; c.beginPath(); c.roundRect(-20, -80, m(108, 72), 66, 28); c.fill(); c.beginPath(); c.ellipse(42, -82, 9, 13, 0, 0, 7); c.fill();
      c.strokeStyle = '#3c3e48'; c.lineWidth = 4; c.beginPath(); c.arc(m(62, 32), -54, 8, 0.2, Math.PI - 0.2); c.stroke(); c.restore();
      c.strokeStyle = `rgba(60, 62, 72, ${u.toFixed(2)})`; c.lineWidth = 3.5; c.beginPath(); c.arc(4, -r + 14, r * 0.66, 0.35, 1.7); c.stroke();
      c.restore(); if (warn) this.minds(c, t); return;
    }
    if (!sleeps) { c.fillStyle = body; for (const k of [0, 1, 2, 3]) { const a = Math.sin(host.t * 7 + k * 1.6) * 10; c.fillRect(-60 + k * 34 + a, -34, 16, 34); } }
    const h = TAPIR.h * breath, y0 = sleeps ? 0 : -26;
    c.fillStyle = body; c.beginPath(); c.roundRect(-TAPIR.rump, y0 - h * (sleeps ? 1 : 0.76), TAPIR.rump + TAPIR.w / 2 + 8, h * (sleeps ? 1 : 0.76), 38); c.fill();
    c.fillStyle = pale; c.beginPath(); c.roundRect(-30, y0 - h * (sleeps ? 1 : 0.76), 62, h * (sleeps ? 1 : 0.76), 20); c.fill();
    // its head, its nose, its ear; an eye, shut or on him
    // (its nose goes up to a fruit it smells; its ear flaps, big and light, before it turns over)
    c.save(); c.translate(TAPIR.nose - 98, sleeps ? 14 : 0);
    c.fillStyle = body; c.beginPath(); c.roundRect(-20, y0 - 80, 108, 66, 28); c.fill(); c.save(); c.translate(78, y0 - 46); c.rotate(-2.1 * nose - 0.15 * nose * Math.sin(host.t * 22)); c.beginPath(); c.roundRect(-6, -4, 26, 34 + 12 * nose, 12); c.fill(); c.restore();
    // (it licks its lips: a tongue, out and in)
    if (!sleeps && this.licks > 0) { const u = Math.abs(Math.sin((this.licks / TAPIR.licks) * Math.PI * 2)); c.fillStyle = '#ef8fa6'; c.beginPath(); c.ellipse(84, y0 - 24 + 4 * u, 6 + 9 * u, 6 + 3 * u, 0.35, 0, 7); c.fill(); }
    c.save(); c.translate(42, y0 - 74); c.rotate(warn ? 0.9 * Math.sin(this.back * 30) : 0); if (warn) { c.fillStyle = '#fff6d8'; c.scale(1.7, 1.7); } c.beginPath(); c.ellipse(0, -8, 9, 13, 0, 0, 7); c.fill(); c.restore();
    const peeps = sleeps && this.room > 0 && this.room < TAPIR.looks + TAPIR.waits + TAPIR.moves + TAPIR.settles;
    if (peeps) { c.fillStyle = '#ffffff'; c.beginPath(); c.arc(62, y0 - 56, 11, 0, 7); c.fill(); c.fillStyle = '#26262b'; c.beginPath(); c.arc(66, y0 - 58, 5.5, 0, 7); c.fill(); c.fillStyle = body; c.fillRect(50, y0 - 69, 24, 8); }
    else if (sleeps) { c.strokeStyle = '#3c3e48'; c.lineWidth = 4; c.beginPath(); c.arc(62, y0 - 54, 8, 0.2, Math.PI - 0.2); c.stroke(); }
    else { c.fillStyle = '#ffffff'; c.beginPath(); c.arc(62, y0 - 56, 11, 0, 7); c.fill(); c.fillStyle = '#26262b'; c.beginPath(); c.arc(65, y0 - 56, 5.5, 0, 7); c.fill(); }
    c.restore();
    c.restore();
    this.breathOf(c, host, t, sleeps, warn);
  }
  /** what is heard of it, seen: a warning; a snort; its sleep */
  private breathOf(c: Ctx, host: PieceHost, t: { x: number; y: number; face: number }, sleeps: boolean, warn: number) {
    const sign = (w: string, x: number, y: number, px: number, a: number) => { c.save(); c.globalAlpha = a; c.font = `400 ${px}px ${FONT_DISPLAY}`; c.lineJoin = 'round'; c.lineWidth = px * 0.16; c.strokeStyle = 'rgba(20, 14, 40, 0.7)'; c.strokeText(w, x, y); c.fillStyle = '#fff6d8'; c.fillText(w, x, y); c.restore(); };
    if (warn) this.minds(c, t);
    else if (sleeps && this.poked < 0.9) sign('Z!', t.x + t.face * 150, t.y - 104 - this.poked * 40, 40, 1);
    else if (sleeps) for (const k of [0, 1]) { const u = (host.t * 0.4 + k * 0.5) % 1; sign('z', t.x + t.face * 150 + u * 20, t.y - 90 - u * 70, Math.round(18 + 14 * u), 0.8 * (1 - u)); }
  }
}

/** where a stage's door is, though it may be away just now */
export const DREAM_PIECE: PieceKind = {
  id: 'dream',
  start(stage, host) {
    if (!stage.dream) return null;
    const x = DOORS.get(stage) ?? stage.exitTotemX; DOORS.set(stage, x);
    const laid = stage.dream.petals ?? [], petals = laid.flatMap(([px, , w]) => stage.collectibles.filter((q) => q.type === 'flower' && Math.abs(q.x - px) < 1).map((it) => ({ it, in: w }))), bell = laid.length ? stage.collectibles.find((q) => q.type === 'find') : undefined, flags = (stage.checkpoints ?? []).filter((q) => q.own);
    for (const q of petals) q.it.own = true; if (bell) bell.own = true;
    return new DreamPiece(stage.dream, host, [x, stage.exitTotemY ?? 0], (there) => { stage.exitTotemX = there ? x : 1e6; }, { petals, bell, flags }, !stage.gray);
  },
};
