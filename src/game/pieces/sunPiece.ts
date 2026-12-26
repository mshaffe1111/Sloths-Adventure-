/**
 * pieces/sunPiece — THE HILL'S SHADOW AND THE GREAT LEAVES on the piece hook (sunLeaves.ts has the rule; direct/lay.ts Beat.sun lays it; 8-1, a gray toy: ENG-W5T). A leaf in the light is a floor, one in the
 * shadow is none. It never hurts him: who falls is back at his last tree, and the shadow with him, waiting for his thumb. Names no stage.
 */
import { sound } from '../audio.ts';
import { FreshThumb } from '../freshThumb.ts';
import { CROWN, crownReady, drawBranches, drawCrown, drawTrunk, drawUnderwood, SHADE, SUNNY, trunksOf } from '../crownArt.ts';
import { drawHollow, drawLedge, hollowReady } from '../hollowArt.ts';
import { budReady, drawBud, drawGreatLeaf, drawGreatStalk, drawSmallBird, greatLeafReady, growLeaves, smallBirdReady, layStalk, leafCell, type Grown } from '../greatLeafArt.ts';
import type { PieceHost, PieceKind, PieceLayer, StagePiece } from '../stagePiece.types.ts';
import { PHYS } from '../physics.ts';
import { Carried, Sun, SUN, type LastSun, type SunRow } from '../sunLeaves.ts';
import type { Collectible, Platform } from '../types.ts';
import { drawRimLight } from '../rimLight.ts';
import { setFailed } from '../paintedBackdrops.ts';
import { lightBackdropNow } from '../scenery.ts';
import { glow, painted, ramp } from '../sunStamps.ts';
import { drawCollectible, drawHeroSloth } from '../vectorArt.ts';

export interface SunLaid { row: SunRow; ids: number[] }
type Put = (box: { x: number; y: number; width: number; height: number }) => number;
export const laySun = (row: SunRow, put: Put): SunLaid => ({ row, ids: row.leaves.map((l) => { const w = l.w ?? SUN.wide; return put({ x: l.x - w / 2, y: l.y, width: w, height: SUN.thick }); }) });

/** the light on the sun's side: on the backdrop, and over everything; how much at the edge, near it and far from it */
/** the light laid into the picture behind him: it takes the blue out of its browns and leaves its darks dark. Done once, as the picture is made ready (scenery.ts LIT): a blend like that every frame is what a phone can't do */
const GOLD = '255, 150, 24, 0.76';
/** and the bright band over everything along the shadow's edge, so wide (px) */
const BAND = { wide: 150, stops: [[0, 'rgba(255, 160, 50, 0.37)'], [0.35, 'rgba(255, 158, 46, 0.27)'], [1, 'rgba(255, 150, 40, 0)']] } as const;
const FLY = [[0, 'rgba(255, 252, 200, 0.95)'], [0.25, 'rgba(230, 255, 140, 0.6)'], [1, 'rgba(200, 255, 120, 0)']] as const;
/** the painting the night is (World 8's own night, its stars painted out: the one that comes is the first); it comes in so long (s), over before the star can be (SUN.end: he stands in the sun `stand`, and `star` after); it is fetched so many trees before the last */
export const NIGHT = { set: 'w8first', over: 1.75, ahead: 3 } as const;
/** the quiet place: he has stood in it so long (s) and the guest comes; so long, and the view goes out over the wood; and how slowly that is over again */
const NOOK = { after: 0.9, view: 1.8, stay: 2.4, shy: 170 } as const;
/** the look back: so much of the way behind him and before him (px), and no shorter than this for one who runs on, who is held just so long that he does look (s) */
const BACK = { west: 560, wide: 860, east: 70, least: 1.35, stops: 0.95 } as const;
/** Dot's one word at the throw's lesson, after he fell short so often */
/** the star of the tied leaf: its lights stand so soon (s), it goes up after so long, and is so long on its way */
const FOUND = { forms: 0.55, up: 1.05, goes: 0.6 } as const;
export const THROW_LINE = { after: 3, text: 'Stay on the leaf. When it shakes, jump!' } as const;
/** Dot's one word on the way out, after so many falls there */
export const LAMP_LINE = { after: 2, text: 'Wait for the lights. They open the leaves.' } as const;
/** the mist behind the road: from so far over it to so far under it (px) */
const MIST = { of: '255, 206, 138', a: 0.42, over: 330, under: 200 } as const;
export type SunWhat = 'petal' | 'tree' | 'leaps' | 'falls' | 'on' | 'up' | 'out' | 'star' | 'holds' | 'away' | 'rests' | 'finds' | 'light' | 'drops' | 'opens' | 'short' | 'back' | 'missed';
export class SunPiece implements StagePiece {
  readonly kind = 'sun';
  readonly layers: readonly PieceLayer[] = ['far', 'world', 'front'];
  readonly sun: Sun;
  readonly log: Array<{ t: number; what: SunWhat; x: number; leaf?: number }> = [];
  /** the petals he has */
  readonly has = new Set<number>();
  private plats: Platform[] = [];
  /** the leaf he stood on in the last step, or -1 */
  private stood = -1;
  /** he is at the last tree so long (s) */
  private up_ = 0;
  /** he has looked back at the shadow; for so long now (s) */
  /** he ran through the last sun and fell; and now it has him */ private ranBy = false; private caught = false;
  /** Dot has said how the throw goes, on Easy */ private told = false;
  private sawIt = false; private back_ = 0;
  /** the find is his; and when each small light of the way out woke (host.t; -1: it sleeps) */
  private found = false; /** the guest gives way to who runs through its light (0: hangs in it, 1: up out of his reach) */ private shy = 0; private woke: number[] = [];
  /** on the way out: how often he fell to a low bough, and whether he was above it; how far the door is open (0 to 1) */
  private drops = 0; /** at the throw's lesson: he has been on its leaf; */ private tried = false; /** he ran by the feather (host.t), and which way */ private whirl = 0; private wind = 1; private above = false; private door = 0;
  /** he has stood still in the quiet place's patch so long (s) */
  private sat = 0;
  /** the height he last stood at */
  private floor = 0;
  private readonly fresh: FreshThumb;
  private readonly shown = { type: 'flower', collected: false } as Collectible;
  /** the trunk's shadow of the tree before, fading (looks only) */
  private fades: { ahead: number; wide: number; t: number } | null = null;
  /** `paint`: on the real pictures, not in gray: the light side is lit (drawSun) */
  constructor(private readonly laid: SunLaid, host: PieceHost, private readonly paint: { worldIndex: number; miniIndex: number } | null = null) { this.fresh = new FreshThumb(host); this.sun = new Sun(laid.row); this.grown = growLeaves(laid.row.leaves); if (paint) { greatLeafReady(); smallBirdReady(); crownReady(); if (laid.row.nook) hollowReady(); if (laid.row.last?.out) budReady(); } this.floor = laid.row.trees[0].y; this.find(host); this.floors(); }
  /** the stems, arms and stalks its leaves stand on */
  private readonly grown: Grown;
  /** the treetops: every floor of the level that is this piece's to draw and no leaf, with its trunks, or the arm that bears it on the winding stem */
  /** a floor that is no treetop: a ledge in the hollow, or a trunk he can't pass */
  private woods: Array<{ x0: number; x1: number; y: number; y1: number; is: 'ledge' | 'trunk' }> = [];
  private crowns: Array<{ x0: number; x1: number; y: number; /** which of the three it is */ one: number; trunks: number[]; arm: ReadonlyArray<readonly [number, number]> | null }> | null = null;
  private find(host: PieceHost): void { if (this.plats.length && host.platforms.includes(this.plats[0])) return; this.plats = this.laid.ids.map((id) => host.platforms.find((q) => q.id === id)!); }
  private floors(): void { this.plats.forEach((q, i) => { q.broken = !this.sun.holds(i); }); }
  private say(what: SunWhat, host: PieceHost, leaf?: number): void { this.log.push({ t: host.t, what, x: Math.round(host.player.x), ...(leaf !== undefined ? { leaf } : {}) }); }

  step(dt: number, host: PieceHost): void {
    this.find(host);
    this.at_ = host.player.x;
    const p = host.player, S = this.sun, on = p.grounded ? this.laid.ids.indexOf(host.standingOnId) : -1, trees = S.row.trees;
    // he leaps off a leaf that folds, and is flung up; or off one that has shut under him this moment
    if (p.grounded) this.shutAt.leaf = -1;
    const shutNow = this.shutAt.leaf >= 0 && host.t - this.shutAt.t <= SUN.after + 1e-6 && !p.climbing && !p.grounded, from_ = this.stood >= 0 && S.leaves[this.stood].is !== 'shut' ? this.stood : shutNow ? this.shutAt.leaf : -1;
    if (from_ >= 0 && !p.grounded && p.vy < -200 && (S.leaves[from_].is !== 'open' || /* (a blink too early, where only the throw gets him on) */ (S.needs(from_) && S.soon(from_, SUN.early.leap)))) {
      this.tryFrom = -1; this.thrownFrom = this.stood; this.shutAt.leaf = -1;
      const way = host.steer || (Math.abs(p.vx) > 60 ? Math.sign(p.vx) : 0), y = S.leaves[from_].row.y;
      // (so far as he has dropped since, he is thrown so much harder: he comes as high as from the leaf)
      host.toss?.(Math.sqrt(SUN.leap.up ** 2 + 2 * PHYS.gravUp * Math.max(0, this.was_ - y)), way ? way * SUN.leap.on : p.vx);
      sound.playBounce(); this.say('leaps', host, from_); this.sprung = { leaf: from_, t: host.t, x: p.x, y };
    }
    this.was_ = p.y;
    const over = p.grounded || p.vy < -620 ? -1 : S.leaves.findIndex((l) => l.is === 'folds' && Math.abs(p.x - l.row.x) < (l.row.w ?? SUN.wide) / 2 + 6 && p.y <= l.row.y + 4 && p.y > l.row.y - 210);
    const own = trees[S.tree], /* (the last way's ground ends under this bough) */ foot = Math.max(own.y, trees[S.tree - 1]?.ground ?? 0), bough = this.bough(host, S.tree), /* (he stepped back along it: he is on it all the same) */ onIt = /* (all of the ground he starts on, its low bank too) */ (!S.tree && on < 0 && p.grounded && p.x < own.x + 85) || on < 0 && p.grounded && !!bough && p.x > bough.x0 - 10 && p.x < bough.x1 + 10 && Math.abs(p.y - own.y) < 8, home = onIt || on < 0 && own.throws && p.x > own.x - 135 && p.x < trees[S.tree + 1].x + 40 && p.y < own.ground! + 8 && p.y > own.y - 260 ? true : on < 0 && p.x > own.x - (own.w ?? 150) / 2 - 60 && p.x < own.x + (foot > own.y ? SUN.past + 20 : (own.w ?? 150) / 2 + 60) && p.y < foot + 8 && p.y > own.y - 260;
    S.on = on;
    this.waitsFor(dt, host);
    // (a thumb still down from before he fell moves neither him nor the shadow)
    const shut = S.step(dt, !this.fresh.holds() && (!!host.steer || p.vy < -100), over, home || (on < 0 && own.vine && Math.abs(p.x - own.vine.x) < 70 && p.y > own.vine.top - 120 && p.y < own.vine.bottom ? 'vine' : false));
    if (on >= 0 && shut.includes(on)) this.shutAt = { leaf: on, t: host.t };
    const last = trees.length - 1;
    // the end: he stands in the last patch of sun, it goes out, a star; then somebody small holds the leaves open for him, one after another
    const E = S.last, sun = S.row.last;
    if (E && sun && S.tree === last) {
      this.up_ += dt;
      /* (the night comes while he stands in the last sun, and stays once it is out; for who runs past it is evening yet) */ this.night = E.stood > 0.12 || E.out >= 0 ? Math.min(1, this.night + dt / NIGHT.over) : Math.max(0, this.night - dt / 0.6);
      if (E.at < 0) { const to = p.x > sun.x + 24 ? -1 : p.x < sun.x - 24 ? 1 : Math.sign(this.aside) || 1; this.aside += Math.max(-dt * 5, Math.min(dt * 5, to - this.aside)); }
      // (who has run through it and fallen beyond is caught in it as he comes by, his thumb down or not, till somebody holds the first leaf: it is what the light is for, and he had no way to guess; SCOUT-W6's runner, 17 falls, 12-26)
      this.caught = E.at < 0 && this.ranBy && (this.caught || (on < 0 && p.grounded && Math.abs(p.x - sun.x) < SUN.end.lit - 30)); if (this.caught && p.grounded) p.vx = 0;
      const said = E.step(dt, on < 0 && p.grounded && (this.caught || !host.steer) && Math.abs(p.x - sun.x) < SUN.end.lit, on >= 0 && S.leaves[on].row.kept ? S.kept.indexOf(S.leaves[on]) : p.grounded && p.x > sun.land ? E.n : -1);
      if (said) this.say(said, host);
      if (said === 'holds') sound.playLeafPickup();
    }
    // the throw he needed and did not wait for: he left such a leaf before it folded, and is down again
    if (this.stood >= 0 && !p.grounded) { this.tryFrom = this.thrownFrom !== this.stood && S.leaves[this.stood].is !== 'folds' && S.needs(this.stood) ? this.stood : -1; this.thrownFrom = -1; } else if (p.grounded && this.tryFrom >= 0) { if (p.y > S.leaves[this.tryFrom].row.y - 40) this.missed(host); this.tryFrom = -1; }
    // (back on an earlier bough, and he stays there: that tree again)
    const at = p.grounded && on < 0 && S.tree < last + 1 && !(E && E.out >= 0) ? trees.findIndex((t, i) => i < S.tree && !t.wakes && Math.abs(p.x - t.x) < (t.w ?? 150) / 2 + 20 && Math.abs(p.y - t.y) < 8) : -1; this.backOn = at >= 0 ? this.backOn + dt : 0; if (this.backOn > 0.5) { this.backOn = 0; S.returns(at); this.say('back', host, at); }
    this.wayOut(dt, host, on);
    // (who hops at the trunk beyond the leaf, or right under it, and has never been on it, falls short as much as who has: SCOUT-W6's child, 60 s and not a word)
    if (own.throws && S.tree < last && !p.grounded && p.vy < -300 && p.x > own.x + 150) this.tried = true;
    if (own.throws && S.tree < last && p.grounded) { if (on >= 0) this.tried = true; else if (this.tried && Math.abs(p.y - own.ground!) < 8) { this.tried = false; this.say('short', host); if (++S.short === THROW_LINE.after) host.help?.(THROW_LINE.text, { key: 'struggle:lost:sun.throw', at: { x: own.x + 200, y: own.y - 90 } }); } }
    trees.forEach((t, i) => { if (i > S.tree && p.grounded && (this.arrived(host, i) || /* (down from the high way he may come to its first leaf before its bough) */ (on >= 0 && (S.leaves[on].row.of ?? -1) >= i))) { const was = S.trunk; S.reach(i); if (was && !S.trunk) this.fades = { ahead: was.ahead, wide: was.wide, t: 0 }; this.say('tree', host, i); } });
    if (on >= 0 && on !== this.stood) { const w = S.leaves[on].row.way, last = [...this.log].reverse().find((q) => q.what === 'on' || q.what === 'up' || q.what === 'tree' || q.what === 'falls'); if (w && last?.what !== w) this.say(w, host, on); }
    S.leaves.forEach((l, i) => { if (!l.row.petal || this.has.has(i) || l.is === 'shut') return; if (Math.hypot(p.x - l.row.x, p.y - p.height / 2 - (l.row.y - 46)) < SUN.near) { this.has.add(i); this.say('petal', host, i); host.petal?.(l.row.x, l.row.y - 46); } });
    S.row.air?.forEach((q, i) => { const k = 1000 + i, up = q.y - (p.y - p.height / 2); if (!this.has.has(k) && !p.climbing && Math.abs(p.x - q.x) < SUN.beside.side && up > -SUN.beside.under && up < SUN.beside.over) { this.has.add(k); this.say('petal', host, k); host.petal?.(q.x, q.y); } });
    if (this.fades && (this.fades.t += dt) > 0.6) this.fades = null;
    // (on Easy she says how at the first leaf of the golden tree that has to throw him, before he has missed it)
    if (host.easy && !this.told && on >= 0 && S.climbs(on) && S.needs(on)) { this.told = true; host.help?.(THROW_LINE.text, { key: 'struggle:lost:sun.throw.first', at: { x: S.leaves[on].row.x, y: S.leaves[on].row.y - 150 } }); }
    this.stood = on;
    this.floors();
    const X = S.row.find; if (X && !this.found && p.y < X.y + 5 && p.y > X.y - SUN.find.over && Math.abs(p.x - X.x) < SUN.find.side) { this.found = true; this.starAt = host.t; this.say('finds', host); sound.playRelicFound(); }
    sun?.lights?.forEach((q, i) => { if (!this.woke[i] && E && E.at >= E.n && Math.abs(p.x - q.x) < SUN.wakesLight && Math.abs(p.y - q.y) < 260) { this.woke[i] = host.t; if (S.carried) S.carried.n++; this.say('light', host, i); } });
    // the quiet place: he stands still in its patch of sun, and has a guest
    const N = S.row.nook; if (N) { const still = S.tree === N.tree && p.grounded && !host.steer && Math.abs(p.x - N.x) < SUN.end.rest && Math.abs(p.y - N.y) < 8, was = this.sat; this.sat = still ? this.sat + dt : Math.max(0, Math.min(this.sat, NOOK.stay) - dt * 3); if (still && was < NOOK.after && this.sat >= NOOK.after) { this.say('rests', host); sound.playStar(0); } const by = host.steer && Math.abs(p.x - N.x) < NOOK.shy && p.y < N.y + 8 && p.y > N.y - 160; this.shy += ((by ? 1 : 0) - this.shy) * Math.min(1, dt * (by ? 6 : 1.6)); }
    // (on a leaf his shadow is this piece's, and keeps to the leaf)
    if (this.paint) p.noShadow = on >= 0 || undefined;
    this.dim += ((S.lights(p.x, p.y - 30) && !(E && this.up_ > 0.35) ? 0 : 1) - this.dim) * Math.min(1, dt * 7);
    // under the lowest thing between his last tree and the next: gone
    const from = trees[S.tree], to = trees[S.tree + 1] ?? from;
    if (p.y > Math.max(from.y, to.y) + (S.row.deep ?? 330)) { if (S.tree === last && E && E.at < 0) this.ranBy = true; this.say('falls', host); this.back(); this.missed(host); host.setBack(from.x, from.y, 'loss'); this.fresh.setBack(); }
    // the view: him, more of what comes than of what is gone, and both ways, the low and the high. It stands still over one tree's question; up the last trunk it goes a leaf at a time
    if (p.grounded) this.floor = p.y;
    if (S.carried) { host.frame({ x0: p.x - 190, x1: p.x + 510, y0: this.floor - 330, y1: this.floor + (this.low(host) ? 60 : 200), foot: host.view.h > host.view.w ? 0.72 : 0.95, still: 'both' }); return; }
    const tall = from.y - to.y > 500, mine = S.leaves.filter((l) => l.row.of === S.tree).map((l) => l.row.y), upright = host.view.h > host.view.w;
    const y0 = tall ? this.floor - 400 : Math.min(from.y, to.y, ...mine, S.row.find?.tree === S.tree ? S.row.find.y + (upright ? 40 : -100) : Infinity) - (S.tree === last ? 440 : 110), y1 = tall ? this.floor + 130 : Math.max(from.y, to.y, ...mine, from.ground ?? 0) + 80;
    // (he looks back, once: the shadow lets go of the hill's foot and comes. He may run on; for a moment he sees it all the same)
    if (from.wakes && !this.sawIt && S.stands < Infinity) { this.back_ += dt; if ((!host.steer || this.stops()) && p.grounded && this.back_ > 0.15) p.facing = -1; if (this.back_ > (host.steer ? BACK.least : SUN.wakes.stand + 0.7)) this.sawIt = true; else return host.frame({ x0: p.x - (upright ? BACK.west : BACK.wide), x1: p.x + BACK.east, y0: from.y - 260, y1: from.y + (upright ? 300 : 150), rate: 5 }); }
    if (this.sat > NOOK.view) { const w = upright ? 380 : 620; return host.frame({ x0: p.x - w, x1: p.x + w, y0: p.y - (upright ? 640 : 300), y1: p.y + (upright ? 360 : 190), wide: 1.95, rate: 0.9 }); }
    // (held sideways the board with his way on it hangs in the middle: up a climb he stands left of it, and the next leaves are clear of it)
    const west = tall ? (upright ? 330 : 150) : 110, east = tall ? (upright ? 330 : 940) : 590;
    host.frame({ x0: p.x - west, x1: p.x + east, y0, y1, foot: upright ? 0.72 : 0.95, still: 'both' });
  }
  private low(host: PieceHost): boolean { const p = host.player; const O = this.sun.row.last?.out; return !!O && [...O.low, ...O.steps].some((b) => p.x > b.x0 && p.x < b.x1 && Math.abs(this.floor - b.y) < 8); }
  /** THE WAY OUT: the small lights come along after him, and the shut leaves open where they are */
  private wayOut(dt: number, host: PieceHost, on: number): void {
    const S = this.sun, E = S.last, R = S.row.last, O = R?.out, p = host.player; if (!E || !R || !O || E.at < E.n) return;
    S.carried ??= new Carried(R.land - 40, S.row.trees[S.row.trees.length - 1].y - 60);
    const end = O.boughs[O.boughs.length - 1], /* (from the moment he is over it: the door is open before he gets there) */ there = p.x > end.x0 && p.y < end.y + 8;
    S.carried.step(dt, { x: p.x, y: p.grounded ? p.y : this.floor }, S.row.leaves.filter((l) => l.lamp), there || this.door > 0 ? O.door : null);
    if (Math.hypot(S.carried.x - O.door.x, S.carried.y - O.door.y) < 90 || this.door > 0) { if (!this.door) { this.say('opens', host); sound.playGate(); } this.door = Math.min(1, this.door + dt / 0.7); }
    if (!this.whirl && E.hop > 1.9 && p.grounded && Math.abs(p.vx) > 90 && Math.abs(p.x - R.land - 330) < 40) { this.whirl = host.t; this.wind = Math.sign(p.vx); }
    if (!p.grounded) return;
    if (on >= 0 && S.leaves[on].row.lamp) this.above = true; else if ([...O.low, ...O.steps].some((b) => p.x > b.x0 && p.x < b.x1 && Math.abs(p.y - b.y) < 8)) { if (this.above) { this.above = false; this.say('drops', host); S.carried.fell++; if (++this.drops === LAMP_LINE.after) host.help?.(LAMP_LINE.text, { key: 'struggle:lost:sun.lamp', at: { x: S.carried.x, y: S.carried.y - 60 } }); } }
  }
  /** how far tree `i`'s bough goes */
  private readonly boughs = new Map<number, { x0: number; x1: number } | null>();
  /** he stands on tree i's bough: about the tree itself, or anywhere beyond it, however far the bough goes on (thrown far along the last one he had not arrived: no last light, no bird, and a fall took him back below
   *  the tower; DIRECT-58, 12-25). Short of the tree, on a long road to it, he is still on his way */
  private arrived(host: PieceHost, i: number): boolean { const p = host.player, t = this.sun.row.trees[i], half = (t.w ?? 150) / 2 + 20; if (t.ledges?.some((l) => Math.abs(p.y - l.y) < 8 && Math.abs(p.x - l.x) < 85)) return true; /* (thrown straight on to a ledge inside) */ if (Math.abs(p.y - t.y) >= 8 || p.x <= t.x - half) return false; return p.x < Math.max(t.x + half, (this.bough(host, i)?.x1 ?? 0) + 20); }
  private bough(host: PieceHost, i: number): { x0: number; x1: number } | null { if (!this.boughs.has(i)) { const t = this.sun.row.trees[i], q = host.platforms.find((f) => !this.laid.ids.includes(f.id) && Math.abs(f.y - t.y) < 4 && f.x <= t.x && f.x + f.width >= t.x); let x1 = q ? q.x + q.width : 0; /* (and the floor that goes on from its end: far into the hollow trunk he had not arrived, and no quiet came) */ if (q) for (let more = true; more; ) { const n = host.platforms.find((f) => !this.laid.ids.includes(f.id) && Math.abs(f.y - q.y) < 4 && f.x <= x1 + 1 && f.x + f.width > x1 + 1); more = !!n; if (n) x1 = n.x + n.width; } this.boughs.set(i, q ? { x0: q.x, x1 } : null); } return this.boughs.get(i)!; }
  private backOn = 0; private tryFrom = -1; private thrownFrom = -1;
  /** he missed the throw once more at this tree: after three times Dot says how (at the lesson its own count does) */
  private missed(host: PieceHost): void { const S = this.sun, t = S.row.trees[S.tree]; if (this.tryFrom < 0 || t.throws) return; this.tryFrom = -1; this.say('missed', host); if (++S.missed === THROW_LINE.after) host.help?.(THROW_LINE.text, { key: `struggle:lost:sun.throw.${S.tree}`, at: { x: t.x, y: this.floor - 150 } }); }
  /** the leaf that threw him, and when (host.t): it springs up after him */
  private sprung = { leaf: -1, t: -9, x: 0, y: 0 };
  /** the leaf that shut under him, and when (host.t) */
  private shutAt = { leaf: -1, t: -9 }; /** his height a step ago */ private was_ = 0;
  /** Dot's card he is reading: how long she has been bringing it, how long it has lain there */
  private card = { n: -1, comes: 0, lies: 0 };
  /** THE CARD WAITS, SO THE SUN DOES: while the throw's card stands, or one that says so, the shadow and his leaf hold still */
  private waitsFor(dt: number, host: PieceHost): void {
    const c = host.card, w = c && (c.waits || c.text === THROW_LINE.text) ? c : null, C = this.card;
    if (!w) { C.n = -1; this.sun.waits = false; return; }
    if (w.n !== C.n) this.card = { n: w.n, comes: 0, lies: 0 };
    this.sun.waits = w.lies ? (this.card.lies += dt) <= SUN.card.lies : (this.card.comes += dt) <= SUN.card.comes;
  }
  private back(): void { this.sun.again(); this.shutAt.leaf = -1; this.stood = -1; this.floors(); }
  respawn(): void { this.back(); }
  /** at a flag: whether he has stood by the tied leaf, and the petals he has */
  forFlag(): number[] { return [this.found ? 1 : 0, ...this.has]; }
  /** the run goes on at a flag: the tree whose bough it stands on is his last one, with the shadow and the light as they belong there */
  restored(host: PieceHost, [found, ...has]: readonly number[]): void {
    this.found = !!found; for (const i of has) this.has.add(i);
    this.sun.resumes(this.sun.row.trees.reduce((last, _t, i) => (this.arrived(host, i) ? i : last), 0)); this.stood = -1; this.floor = host.player.y; this.floors();
  }
  doorLit(): number { return this.sun.row.last?.out ? this.door : 1; }
  /** the look back holds him for a breath, once */
  stops(): boolean { return !this.sawIt && this.back_ > 0 && this.back_ < BACK.stops; }
  holdsHim(): boolean { return this.caught || this.fresh.holds(); }

  draw(ctx: CanvasRenderingContext2D, layer: PieceLayer, host: PieceHost): void {
    const S = this.sun, v = host.view;
    // (behind the world the picture is in view px)
    if (layer === 'far') { if (this.paint) { ctx.save(); ctx.translate(-v.x, -v.y); this.drawMist(ctx, v); this.drawCool(ctx, v); ctx.restore(); } return; }
    if (layer === 'world') {
      const N = S.row.nook; if (N && !this.paint && N.room.x1 > v.x && N.room.x0 < v.x + v.w) this.grayRoom(ctx, N);
      if (S.row.find && !this.paint) this.drawFind(ctx, host, S.row.find);
      if (this.paint) { this.drawRims(ctx, host); this.drawCrowns(ctx, host); /* (behind him too: he stands before it) */ if (S.row.find) this.drawFind(ctx, host, S.row.find); /* (behind him: it lights the wood, and leaves him his own colours) */ if (N && Math.abs(N.x - v.x - v.w / 2) < v.w / 2 + 200) this.drawBeam(ctx, host, N); }
      // (every stalk is behind every leaf)
      if (this.paint && greatLeafReady()) {
        const lit = (x: number, y: number): boolean => S.lights(x, y), top = v.y - 10, foot = v.y + v.h + 10;
        for (const st of this.grown.stems) if (st.some((p) => p[1] > top && p[1] < foot && Math.abs(p[0] - v.x - v.w / 2) < v.w / 2 + 40)) layStalk(ctx, st, 1.25, lit, top, foot);
        S.leaves.forEach((l, i) => {
          const { x, y } = l.row, arm = this.grown.arms[i], o = this.grown.own[i]; if (x + 160 < v.x || x - 160 > v.x + v.w) return;
          if (arm) layStalk(ctx, arm, 0.8, lit, top, foot);
          if (!o || o[0] < v.y || foot < y) return;
          ctx.save(); ctx.transform(1, 0, o[1], 1, x, y); drawGreatStalk(ctx, Math.min(o[0], foot) - y, l.is === 'open' && !l.row.kept, v.y - y); ctx.restore();
        });
      }
      S.leaves.forEach((l, i) => {
        const { x, y } = l.row, w = l.row.w ?? SUN.wide;
        if (x + w < v.x || x - w > v.x + v.w) return;
        // (shut: rolled up, hanging; open: flat; folding: it shivers and droops)
        const k = l.is === 'shut' ? Math.max(0, 1 - l.t / 0.16) : 1, /* (up the golden tree twice as wide, and it rocks: in the stills nobody saw it. READ-2, 12-26) */ tall = S.climbs(i), stirs = S.soon(i, SUN.early.stirs), shake = (l.is === 'folds' ? Math.sin(l.t * 60) * 3 : stirs ? Math.sin(host.t * 48) * 1.6 : 0) * (tall ? 2 : 1), rock = !tall ? 0 : l.is === 'folds' ? Math.sin(l.t * 34) * 0.075 : stirs ? Math.sin(host.t * 30) * 0.03 : 0, dip = l.is === 'folds' ? 10 * (l.t / S.trembles(l.row)) : 0;
        // (THE THROW, to be seen: he presses its middle down and its ends come up, more and more; when it throws him it snaps up after him, and swings)
        const s = i === this.sprung.leaf ? host.t - this.sprung.t : 9, swing = s < 0.9 ? Math.cos(s * 21) * Math.exp(-s * 4.2) : 0, bend = swing ? -0.42 * swing : this.stood !== i ? 0 : l.is === 'folds' ? 0.16 + 0.24 * Math.min(1, l.t / 0.4) : S.soon(i, SUN.early.stirs) ? 0.16 * (1 - S.left(i) / SUN.early.stirs) : 0, lift = -30 * Math.max(0, swing) - 9 * Math.min(0, swing);
        ctx.save();
        ctx.translate(x + shake, y + lift); if (rock) ctx.rotate(rock);
        const art = this.paint && greatLeafReady();
        if (!art) { ctx.strokeStyle = '#4a4a55'; ctx.lineWidth = 5; ctx.beginPath(); ctx.moveTo(0, 6); ctx.quadraticCurveTo(-10, 40, 0, 74); ctx.stroke(); }
        const half = 12 + (w / 2 - 12) * k, sag = (1 - k) * 34 + dip;
        const lit = !!this.paint && l.is === 'open' && !l.row.kept;
        if (lit) glow(ctx, 'leaf', 0, 8, half * 1.5, [[0, 'rgba(255, 214, 96, 0.55)'], [1, 'rgba(255, 170, 40, 0)']]);
        for (const half2 of bend ? [-1, 1] : [0]) {
        ctx.save(); if (half2) { ctx.rotate(-half2 * bend); ctx.beginPath(); ctx.rect(half2 < 0 ? -200 : -0.5, -140, 200.5, 280); ctx.clip(); }
        if (art) { ctx.save(); ctx.translate(0, l.is === 'folds' && !bend ? dip : 0); drawGreatLeaf(ctx, leafCell(l.is === 'shut' ? 1 - 0.45 * k : l.is === 'folds' ? (bend ? 0 : 0.1 + dip * 0.045) : 0, lit), w); ctx.restore(); ctx.lineWidth = 2.5; ctx.strokeStyle = '#26262b'; } else {
        ctx.fillStyle = l.is === 'shut' ? '#5b5b69' : l.is === 'folds' ? '#b98a3e' : '#d9c46c';
        ctx.beginPath(); ctx.moveTo(-half, sag); ctx.quadraticCurveTo(0, -4 - (1 - k) * 6, half, sag); ctx.quadraticCurveTo(half * 0.6, sag + 20, 0, 22 + (1 - k) * 20); ctx.quadraticCurveTo(-half * 0.6, sag + 20, -half, sag); ctx.fill();
        if (lit) { const g = ctx.createLinearGradient(0, -6, 0, 24); g.addColorStop(0, '#fff6c2'); g.addColorStop(0.45, '#ffd75e'); g.addColorStop(1, '#e79a2c'); ctx.fillStyle = g; ctx.fill(); }
        ctx.lineWidth = 2.5; ctx.strokeStyle = '#26262b'; ctx.stroke();
        }
        ctx.restore(); }
        if (!this.paint && l.row.petal && !this.has.has(i) && l.is !== 'shut') { ctx.fillStyle = '#e8568a'; ctx.beginPath(); ctx.ellipse(0, -46 + Math.sin(host.t * 3 + i) * 4, 13, 9, 0.5, 0, 7); ctx.fill(); ctx.stroke(); }
        ctx.restore();
      });
      const him = host.player, under = this.paint && him.noShadow && him.grounded ? S.leaves[this.stood]?.row : undefined;
      if (under) { const r = 25, half = (under.w ?? SUN.wide) / 2 - r - 6, x = Math.max(under.x - half, Math.min(under.x + half, him.x)); ctx.fillStyle = 'rgba(74, 34, 20, 0.34)'; ctx.beginPath(); ctx.ellipse(x, him.y + 2, r, 5.5, 0, 0, Math.PI * 2); ctx.fill(); }
      if (this.paint) S.leaves.forEach((l, i) => { if (l.row.petal && !this.has.has(i) && l.is !== 'shut') this.drawPetal(ctx, host, i, l.row.x, l.row.y - 46); });
      S.row.air?.forEach((q, i) => { if (this.has.has(1000 + i)) return; const x = q.x + Math.sin(host.t * 1.6) * 5; if (this.paint) { this.drawPetal(ctx, host, i, x, q.y); return; } ctx.save(); ctx.strokeStyle = '#4a4a55'; ctx.lineWidth = 2.5; ctx.beginPath(); ctx.moveTo(q.x, q.y - 70); ctx.quadraticCurveTo(q.x, q.y - 30, x, q.y - 8); ctx.stroke(); ctx.fillStyle = '#e8568a'; ctx.strokeStyle = '#26262b'; ctx.beginPath(); ctx.ellipse(x, q.y, 13, 9, 0.5, 0, 7); ctx.fill(); ctx.stroke(); ctx.restore(); });
      return;
    }
    if (S.row.nook) this.drawGuest(ctx, host, S.row.nook);
    if (S.row.find && this.paint) this.drawStarFound(ctx, host, S.row.find);
    const E = S.last, sun = S.row.last, dusk = E && sun && S.tree === S.row.trees.length - 1 ? Math.min(1, this.up_ / 0.7) : 0;
    // the shadow of the hill: all that is left of its edge, and under it. What is still in the sun is gold
    const y0 = v.y - 20, y1 = v.y + v.h + 20, a = S.edge(y0), b = S.edge(y1), x0 = Math.min(a, b, v.x) - 20, x1 = Math.max(a, b, v.x + v.w) + 20;
    ctx.save();
    ctx.globalAlpha = 1 - dusk;
    const shape = (side: number): void => { ctx.beginPath(); ctx.moveTo(side, y0); ctx.lineTo(a, y0); ctx.lineTo(b, y1); ctx.lineTo(side, y1); ctx.closePath(); };
    if (this.paint) this.drawBand(ctx, v, 1 - dusk); else { ctx.fillStyle = 'rgba(255, 206, 96, 0.17)'; shape(x1); ctx.fill(); }
    ctx.fillStyle = 'rgba(40, 32, 78, 0.58)'; shape(x0); ctx.fill();
    const T = S.trunk ?? this.fades;
    if (T) { const q = Math.max(0, T.ahead), w = Math.max(0, T.ahead + T.wide - q); ctx.fillStyle = `rgba(40, 32, 78, ${(0.58 * (S.trunk ? 1 : 1 - this.fades!.t / 0.6)).toFixed(3)})`; ctx.beginPath(); ctx.moveTo(a + q, y0); ctx.lineTo(a + q + w, y0); ctx.lineTo(b + q + w, y1); ctx.lineTo(b + q, y1); ctx.closePath(); ctx.fill(); }
    ctx.strokeStyle = 'rgba(255, 226, 140, 0.95)'; ctx.lineWidth = 5; ctx.beginPath(); ctx.moveTo(a, y0); ctx.lineTo(b, y1); ctx.stroke();
    ctx.restore();
    // (over the shade, or nobody sees it)
    // (and the push of it: a ring goes out from under him, and three strokes after him)
    const z = host.t - this.sprung.t; if (z < 0.42) { const u = z / 0.42, q = this.sprung; ctx.save(); ctx.lineCap = 'round'; ctx.strokeStyle = `rgba(255, 244, 196, ${(0.9 * (1 - u)).toFixed(3)})`; ctx.lineWidth = 5 * (1 - u) + 1; ctx.beginPath(); ctx.ellipse(q.x, q.y - 4, 24 + 62 * u, 7 + 13 * u, 0, 0, Math.PI * 2); ctx.stroke(); for (const k of [-1, 0, 1]) { const top = q.y - 26 - 150 * u; ctx.beginPath(); ctx.moveTo(q.x + k * 21, top + 46 * (1 - u * 0.6)); ctx.lineTo(q.x + k * 21, top); ctx.stroke(); } ctx.restore(); }
    if (E && sun && dusk) this.drawEnd(ctx, v, E, sun.x, dusk, this.whirl ? host.t - this.whirl : 0);
    if (sun?.out) this.drawWayOut(ctx, host, sun, sun.out);
    // (in the light he brings he is the clearest thing there is: the light is round him, never over him)
    if (this.paint && S.carried) drawHeroSloth(ctx, { ...host.player, noShadow: true }, host.t);
    if (this.paint) { const p = host.player; drawRimLight(ctx, 'rgb(255, 206, 140)', this.dim * 0.9, 1.4, p.x - 70, p.y - 124, 140, 134, (c) => drawHeroSloth(c, { ...p, noShadow: true }, host.t)); }
  }
  /** THE NIGHT: it comes while he stands in the last patch of sun, and is there before the first star. It stays, whatever befalls him */
  private night = 0;
  /** somebody small stands on this side of the last light (1: beyond it, -1: before it), and hops over to the other one when he comes to stand there */
  private aside = 1;
  /** when he stood by the tied leaf (host.t), and where he is */
  private starAt = -99;
  private at_ = 0;
  /** how far the first star is out (it comes when no rock of the evening stands behind it any more) */
  private starUp = 0;
  /** the night that is on the screen: its picture passes over with the frames drawn, and on a slow phone, or before its strips are cut, it stays behind the level's own clock */
  private get dark(): number { const q = lightBackdropNow(); return setFailed(NIGHT.set) ? this.night : !q ? 0 : q.a === NIGHT.set ? 1 : q.b === NIGHT.set ? q.k : 0; }
  /** how dark it is where he is, eased (0..1): so bright is the last light round him */
  private dim = 0;
  hourBy(): { set: string; k: number; near: boolean; lit: string } | null { return this.paint && this.sun.row.last ? { set: NIGHT.set, k: this.night, near: this.sun.tree >= this.sun.row.trees.length - 1 - NIGHT.ahead, lit: GOLD } : null; }
  dustless(x: number, y: number): boolean { return this.sun.row.leaves.some((l) => Math.abs(x - l.x) < (l.w ?? SUN.wide) / 2 + 24 && Math.abs(y - l.y) < 24); }
  get ownAir(): boolean { return !!this.paint; }
  /** what the third star is for, on a level with no clock (StagePiece.star): he has stood by the leaf somebody tied back. Only the throw off a folding leaf gets there */
  get star(): boolean | undefined { return this.sun.row.find ? this.found : undefined; }
  /** only what is on the sun's side of the shadow is drawn from here on */
  private sunny(ctx: CanvasRenderingContext2D, v: PieceHost['view']): void { const y0 = v.y - 20, y1 = v.y + v.h + 20, a = this.sun.edge(y0), b = this.sun.edge(y1), x = Math.max(a, b, v.x + v.w) + 20; ctx.beginPath(); ctx.moveTo(a, y0); ctx.lineTo(x, y0); ctx.lineTo(x, y1); ctx.lineTo(b, y1); ctx.closePath(); ctx.clip(); }
  /** only the hill's side: what is in the sun is drawn once, there (a frame is a third cheaper for it) */
  private shady(ctx: CanvasRenderingContext2D, v: PieceHost['view']): void { const y0 = v.y - 20, y1 = v.y + v.h + 20, a = this.sun.edge(y0) + 1, b = this.sun.edge(y1) + 1, x = Math.min(a, b, v.x) - 20; ctx.beginPath(); ctx.moveTo(x, y0); ctx.lineTo(a, y0); ctx.lineTo(b, y1); ctx.lineTo(x, y1); ctx.closePath(); ctx.clip(); }
  /** how high the road runs at a world x: from tree to tree, and where it goes straight up, its foot */
  private road(x: number): number { const T = this.sun.row.trees; let i = 0; while (i < T.length - 1 && T[i + 1].x < x && T[i].y - T[i + 1].y < 500) i++; const a = T[i], b = T[i + 1]; return !b || x <= a.x || a.y - b.y > 500 ? a.y : a.y + ((b.y - a.y) * (x - a.x)) / (b.x - a.x); }
  /** the foot of the last climb: how high */
  private get climb(): number | undefined { const T = this.sun.row.trees; return T.find((t, i) => T[i + 1] && t.y - T[i + 1].y > 500)?.y; }
  /** the treetops and their trunks: in the shade, and once more in the sun where the sun is */
  private drawCrowns(ctx: CanvasRenderingContext2D, host: PieceHost): void {
    if (!crownReady()) return;
    if (!this.crowns) {
      const R = this.sun.row.nook?.room, kit = host.platforms.filter((q) => q.art === 'kit' && !this.laid.ids.includes(q.id)).map((q) => ({ x0: q.x, x1: q.x + q.width, y: q.y, y1: q.y + q.height })), is = (q: { x0: number; x1: number; y: number; y1: number }): 'ledge' | 'trunk' | 'in it' | null => (R && q.x0 >= R.x0 && q.x0 < R.x1 && q.y > R.y0 && q.y < R.y1 ? (q.y1 - q.y > 60 ? 'in it' : 'ledge') : q.x1 - q.x0 < 60 ? 'trunk' : null);
      this.woods = kit.flatMap((q) => { const w = is(q); return w === 'ledge' || w === 'trunk' ? [{ ...q, is: w }] : []; });
      const all = kit.filter((q) => !is(q)).map(({ x0, x1, y }) => ({ x0, x1, y })), pts = this.grown.stems.flat();
      // (a leaf over ground grows out of the ground)
      this.sun.row.leaves.forEach((l, i) => { const o = this.grown.own[i]; if (!o) return; const g = kit.filter((q) => q.x0 < l.x && q.x1 > l.x && q.y > l.y && q.y1 - q.y < 60).sort((a, b) => a.y - b.y)[0]; if (g && g.y + 6 < o[0]) this.grown.own[i] = [g.y + 6, o[1]]; });
      this.crowns = all.map((f) => { const trunks = trunksOf(f, kit).filter((t) => !R || t < R.x0 || t > R.x1 || f.y > R.y1), x = Math.min((f.x0 + f.x1) / 2, f.x0 + 75); let to: readonly [number, number] | null = null; if (!trunks.length) for (const p of pts) if (p[1] > f.y + 120 && p[1] < f.y + 260 && Math.abs(p[0] - x) < 200 && (!to || Math.hypot(p[0] - x, p[1] - f.y - 120) < Math.hypot(to[0] - x, to[1] - f.y - 120))) to = p; const e = to; /* (nothing bears it: a trunk of its own, unless one it stands on is there) */ if (!trunks.length && !e && !(R && f.y < R.y1 && f.x1 > R.x0 && f.x0 < R.x1 + 200) && !this.woods.some((w) => w.is === 'trunk' && w.x0 > f.x0 - 10 && w.x1 < f.x1 + 10 && w.y < f.y + 60)) trunks.push((f.x0 + f.x1) / 2); return { ...f, one: Math.round(f.x0 / 97), trunks, arm: e && Array.from({ length: 9 }, (_, i) => { const u = i / 8; return [(1 - u * u) * x + u * u * e[0], f.y + 40 + u * (e[1] - f.y - 40)] as const; }) }; });
    }
    const v = host.view, foot = v.y + v.h + 10, see = this.crowns.filter((c) => c.x1 + 40 > v.x && c.x0 - 40 < v.x + v.w && c.y < foot && (c.trunks.length > 0 || c.y > v.y - 300));
        for (const c of see) if (c.arm && greatLeafReady()) layStalk(ctx, c.arm, 1.7, (x, y) => this.sun.lights(x, y), v.y - 10, foot);
    /* (as low as the lowest of the road near by: beside a stair one would look like a step) */ drawUnderwood(ctx, v, (x) => Math.max(this.road(x - 340), this.road(x), this.road(x + 340)), this.climb, this.night);
    const R = this.sun.row.nook?.room, roof = R && hollowReady() && R.x1 + 80 > v.x && R.x0 - 80 < v.x + v.w && R.y0 - 400 < foot ? R : null;
    // (when the last sun is out, nothing is lit any more, and the wood down there goes into the dark)
    const day = this.sun.last && this.sun.last.out >= 0 ? Math.max(0, 1 - this.sun.last.out / SUN.end.out) : 1;
    if (day < 1) { const y = this.road(v.x + v.w / 2) + 10, a = 0.9 * (1 - day); ramp(ctx, 'under', v.x - 10, y, v.w + 20, 170, [[0, 'rgba(24, 20, 48, 0)'], [1, 'rgb(24, 20, 48)']], true, a); if (foot > y + 170) { ctx.fillStyle = `rgba(24, 20, 48, ${a.toFixed(3)})`; ctx.fillRect(v.x - 10, y + 170, v.w + 20, foot - y - 170); } }
    for (const sun of [false, true]) {
      const light = sun ? SUNNY : SHADE; if (sun && !day) break;
      // (all of the view is in the sun: nothing of the shade shows)
      if (!sun && day === 1 && this.sun.edge(v.y + v.h) < v.x && this.sun.edge(v.y) < v.x) continue;
      if (sun && this.sun.edge(v.y + v.h) > v.x + v.w && this.sun.edge(v.y) > v.x + v.w) break;
      ctx.save(); if (sun) { ctx.globalAlpha = day; this.sunny(ctx, v); } else if (day === 1) this.shady(ctx, v);
      if (roof) drawHollow(ctx, roof, foot, sun);
      for (const w of this.woods) if (w.x1 + 40 > v.x && w.x0 - 40 < v.x + v.w && w.y < foot && w.y1 > v.y) { if (w.is === 'trunk') drawTrunk(ctx, (w.x0 + w.x1) / 2, w.y, Math.min(foot, w.y1 + 28), light); else if (hollowReady()) drawLedge(ctx, w.x0, w.x1, w.y, sun); }
      for (const c of see) { for (const x of c.trunks) if (c.y + CROWN.in < foot) { if (c.y > v.y - 160) drawBranches(ctx, x, c.y, light); drawTrunk(ctx, x, c.y + CROWN.in > v.y ? c.y + CROWN.in : v.y - ((v.y - c.y - CROWN.in) % 100), foot, light); } if (c.y > v.y - 130) drawCrown(ctx, c.x0, c.x1, c.y, light, c.one); }
      ctx.restore();
    }
    // the closed white flower by the door: it is the next level's, and stays shut; it nods as the lights come
    const O = this.sun.row.last?.out; if (O && budReady() && Math.abs(O.door.x + 128 - v.x - v.w / 2) < v.w / 2 + 60) drawBud(ctx, O.door.x + 128, O.door.y + 4, Math.sin(host.t * 1.1) * 0.03 + Math.sin(host.t * 7) * 0.05 * (this.door > 0 && this.door < 1 ? 1 : 0), this.door);
  }
  private grayRoom(ctx: CanvasRenderingContext2D, N: NonNullable<SunRow['nook']>): void {
    const R = N.room; ctx.fillStyle = 'rgba(96, 84, 66, 0.3)'; ctx.fillRect(R.x0, R.y0, R.x1 - R.x0, R.y1 - R.y0); ctx.fillStyle = '#8c826f'; ctx.fillRect(R.x0, R.y0, R.x1 - R.x0, 34); ctx.fillRect(R.x0, R.y0, 26, R.y1 - R.y0 - 190); ctx.fillRect(R.x1 - 26, R.y0, 26, N.y - R.y0 - 170);
    ctx.fillStyle = '#f3e2a8'; ctx.beginPath(); ctx.ellipse(N.x + 40, N.y - 168, 58, 44, 0, 0, 7); ctx.fill();
  }
  /** the patch of sun in the quiet place, and the guest: a firefly, that comes to who stands still in it and sits on his nose */
  private drawGuest(ctx: CanvasRenderingContext2D, host: PieceHost, N: NonNullable<SunRow['nook']>): void {
    const v = host.view, p = host.player; if (N.x + 400 < v.x || N.x - 400 > v.x + v.w) return;
    ctx.save(); if (!this.paint) { ctx.fillStyle = 'rgba(255, 206, 96, 0.34)'; ctx.beginPath(); ctx.ellipse(N.x, N.y - 66, SUN.end.half, 120 * 0.72, 0.12, 0, Math.PI * 2); ctx.fill(); ctx.strokeStyle = 'rgba(255, 226, 140, 0.95)'; ctx.lineWidth = 4; ctx.stroke(); }
    const u = Math.max(0, Math.min(1, (this.sat - NOOK.after * 0.4) / (NOOK.view - NOOK.after * 0.4))), e = u * u * (3 - 2 * u), a = host.t * 1.9, home = { x: N.x + 18 + Math.sin(a) * 26 + this.shy * 104, y: N.y - 98 + Math.cos(a * 1.4) * 12 - this.shy * 62 }, nose = { x: p.x + p.facing * 15, y: p.y - 55 };
    const x = home.x + (nose.x - home.x) * e, y = home.y + (nose.y - home.y) * e - Math.sin(e * Math.PI) * 26, r = (22 + Math.sin(host.t * (e > 0.98 ? 2.2 : 5)) * 5) * (1 - 0.45 * e); /* (on his nose it is a small light, not a green face) */ glow(ctx, 'fly', x, y, r, FLY); ctx.restore();
  }
  /** the evening sun through the hollow's window: a shaft of it down to the ledge, with no edge anywhere, the warm place where it lies, and dust in it */
  private drawBeam(ctx: CanvasRenderingContext2D, host: PieceHost, N: NonNullable<SunRow['nook']>): void {
    const wx = N.x - 24, wy = N.y - 114; ctx.save(); ctx.globalCompositeOperation = 'lighter';
    painted(ctx, 'beam', N.x, N.y, { x: -96, y: -116, w: 192, h: 136 }, 2, (c) => {
      c.globalCompositeOperation = 'lighter';
      for (let i = 0; i < 5; i++) { const k = 1 - i * 0.17, g = c.createLinearGradient(0, -114, 0, 0); g.addColorStop(0, 'rgba(255, 196, 104, 0.05)'); g.addColorStop(0.3, 'rgba(255, 190, 96, 0.075)'); g.addColorStop(1, 'rgba(255, 176, 74, 0.055)'); c.fillStyle = g; c.beginPath(); c.moveTo(-24 - 40 * k, -114); c.lineTo(-24 + 40 * k, -114); c.lineTo((SUN.end.half + 16) * k, 0); c.lineTo(-(SUN.end.half + 16) * k, 0); c.closePath(); c.fill(); }
      c.translate(0, 2); c.scale(1, 0.2); const r = SUN.end.rest, p = c.createRadialGradient(0, 0, 4, 0, 0, r); p.addColorStop(0, 'rgba(255, 214, 128, 0.75)'); p.addColorStop(0.55, 'rgba(255, 186, 88, 0.4)'); p.addColorStop(1, 'rgba(255, 170, 60, 0)'); c.fillStyle = p; c.fillRect(-r, -r, 2 * r, 2 * r);
    });
    for (let i = 0; i < 9; i++) { const u = (host.t * (0.035 + (i % 3) * 0.012) + i * 0.137) % 1, x = wx + (N.x - wx) * u + Math.sin(host.t * 0.5 + i * 2.1) * 34, a = 0.75 * Math.sin(Math.PI * u); ctx.fillStyle = `rgba(255, 236, 178, ${a.toFixed(3)})`; ctx.beginPath(); ctx.arc(x, wy + (N.y - 8 - wy) * u, 1.1 + (i % 3) * 0.6, 0, 7); ctx.fill(); }
    ctx.restore();
  }
  /** the leaf somebody tied back, and the three small scratches beside it (gray) */
  private drawFind(ctx: CanvasRenderingContext2D, host: PieceHost, X: { x: number; y: number }): void {
    if (Math.abs(X.x - host.view.x - host.view.w / 2) > host.view.w / 2 + 80) return; if (this.paint && greatLeafReady() && crownReady()) {
      const lit = this.sun.lights(X.x, X.y - 30); ctx.save(); ctx.translate(X.x, X.y);
      // (a stump with a bird's foot scratched in it, and beside it the leaf, bent back and tied to it)
      ctx.save(); ctx.beginPath(); ctx.moveTo(18, 6); ctx.lineTo(20, -40); ctx.lineTo(27, -48); ctx.lineTo(33, -43); ctx.lineTo(41, -52); ctx.lineTo(48, -42); ctx.lineTo(51, 6); ctx.closePath(); ctx.save(); ctx.clip(); drawTrunk(ctx, 35, -56, 8, lit ? SUNNY : SHADE, 40); ctx.restore(); ctx.lineWidth = 2.5; ctx.strokeStyle = '#1a1422'; ctx.lineJoin = 'round'; ctx.stroke();
      ctx.lineCap = 'round'; for (const [w, c] of [[4.5, 'rgba(26, 20, 34, 0.9)'], [2.2, '#f2dcae']] as const) { ctx.lineWidth = w; ctx.strokeStyle = c; for (const k of [-1, 0, 1]) { ctx.beginPath(); ctx.moveTo(35 + k * 8, -31 + Math.abs(k) * 3); ctx.lineTo(35 + k * 2.5, -13); ctx.stroke(); } } ctx.restore();
      ctx.save(); ctx.translate(-22, -52); ctx.save(); ctx.transform(1, 0, 0.1, 1, 0, 0); drawGreatStalk(ctx, 56, lit, -60); ctx.restore(); ctx.rotate(-0.62); drawGreatLeaf(ctx, this.found ? leafCell(0, true) : leafCell(0.45, false), 74); ctx.restore();
      if (!this.found) { ctx.strokeStyle = '#c0453f'; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(-36, -36); ctx.quadraticCurveTo(-8, -14, 20, -22); ctx.stroke(); ctx.beginPath(); ctx.moveTo(19, -24); ctx.lineTo(51, -21); ctx.stroke(); }
      ctx.restore(); return;
    }
    ctx.save(); ctx.translate(X.x, X.y); ctx.strokeStyle = '#26262b'; ctx.lineWidth = 3; ctx.fillStyle = this.found ? '#f0df8e' : '#8fae6a';
    ctx.beginPath(); ctx.moveTo(0, 0); ctx.quadraticCurveTo(-4, -30, -14, -56); ctx.stroke(); ctx.beginPath(); ctx.moveTo(-14, -56); ctx.quadraticCurveTo(-58, -60, -52, -16); ctx.quadraticCurveTo(-22, -20, -14, -56); ctx.fill(); ctx.stroke(); ctx.strokeStyle = '#c0453f'; ctx.lineWidth = 4; ctx.beginPath(); ctx.moveTo(-3, -24); ctx.lineTo(-36, -30); ctx.stroke();
    ctx.strokeStyle = '#26262b'; ctx.lineWidth = 3; for (const k of [-1, 0, 1]) { ctx.beginPath(); ctx.moveTo(26 + k * 8, -34 - Math.abs(k) * -4); ctx.lineTo(26 + k * 3, -16); ctx.stroke(); } ctx.restore();
  }
  /** THIS WAS THE STAR (DIRECT-58: the leaf springs open, and nothing says what it was; the lead, 12-25: no word): five small lights come out of the leaf, stand over him as a star, and it goes up to where the stars are counted */
  private drawStarFound(ctx: CanvasRenderingContext2D, host: PieceHost, X: { x: number; y: number }): void {
    const t = host.t - this.starAt; if (t < 0 || t > FOUND.up + FOUND.goes) return;
    const v = host.view, ease = (k: number) => { const q = Math.max(0, Math.min(1, k)); return q * q * (3 - 2 * q); }, open = ease(t / FOUND.forms), go = ease((t - FOUND.up) / FOUND.goes), cx = X.x + 4, cy = X.y - (v.h > v.w ? 176 : 134);
    const mx = cx + (v.x + v.w - 40 - cx) * go, my = cy + (v.y + 70 - cy) * go - Math.sin(go * Math.PI) * (v.h > v.w ? 30 : /* (under the board) */ -64), r = 34 * (1 - 0.72 * go), turn = (1 - open) * 1.6, end = 1 - Math.max(0, go - 0.86) / 0.14;
    const pts = Array.from({ length: 5 }, (_, i): [number, number] => { const a = (i * Math.PI * 2) / 5 - Math.PI / 2 + turn; return [mx + Math.cos(a) * r, my + Math.sin(a) * r]; });
    ctx.save(); const full = ease((t - FOUND.forms * 0.7) / 0.35) * end;
    if (full > 0) { ctx.globalAlpha = full; ctx.beginPath(); for (let i = 0; i < 10; i++) { const a = (i * Math.PI) / 5 - Math.PI / 2 + turn, q = i % 2 ? r * 0.46 : r; ctx.lineTo(mx + Math.cos(a) * q, my + Math.sin(a) * q); } ctx.closePath(); ctx.lineJoin = 'round'; ctx.fillStyle = '#ffd84a'; ctx.fill(); ctx.lineWidth = 3 * (1 - 0.5 * go); ctx.strokeStyle = '#7a4a12'; ctx.stroke(); ctx.globalAlpha = 1; }
    pts.forEach(([x1, y1], i) => { const k = ease((t - i * 0.06) / (FOUND.forms - 0.24)), x = X.x - 20 + (x1 - X.x + 20) * k + Math.sin(k * Math.PI + i) * 16 * (1 - k), y = X.y - 58 + (y1 - X.y + 58) * k, R = 17 * (1 - 0.4 * go) + Math.sin(host.t * 9 + i) * 2; glow(ctx, 'star', x, y, R, [[0, 'rgb(255, 255, 226)'], [0.3, 'rgba(246, 255, 150, 0.75)'], [1, 'rgba(226, 255, 120, 0)']], end); });
    ctx.restore();
  }
  /** no card lies on the leaves he has yet to choose from, nor on their petals (sideways Pokey's own line hung over the high way: DIRECT-58) */
  guideWants(out: Array<{ x0: number; y0: number; x1: number; y1: number }>): void {
    const S = this.sun, x = this.at_; for (const l of S.leaves) if (l.is !== 'shut' && l.row.of !== undefined && (l.row.of === S.tree || l.row.of === S.tree + 1) && l.row.x > x - 60) { const h = (l.row.w ?? SUN.wide) / 2 + 8; out.push({ x0: l.row.x - h, x1: l.row.x + h, y0: l.row.y - (l.row.petal ? 84 : 20), y1: l.row.y + 26 }); }
  }
  /** the glow of the lights he brings, on whatever it reaches; the lights; and the door, dark till they are at it */
  private drawWayOut(ctx: CanvasRenderingContext2D, host: PieceHost, L: NonNullable<SunRow['last']>, O: NonNullable<NonNullable<SunRow['last']>['out']>): void {
    const C = this.sun.carried, d = O.door, v = host.view;
    if (this.door < 1 && Math.abs(d.x - v.x - v.w / 2) < v.w / 2 + 80) { ctx.save(); if (this.paint) { /* (the painted gate's opening: dark, and then the light rises in it from the sill. A veil that only thinned stood in it as a gray board: the lead, 12-25) */ const top = d.y - 211, sill = d.y - 39, line = sill + 40 - (sill + 80 - top) * this.door; ctx.beginPath(); ctx.rect(d.x - 34, top, 68, sill - top); ctx.clip(); if (line - 40 > top) { ctx.fillStyle = 'rgba(23, 19, 44, 0.94)'; ctx.fillRect(d.x - 34, top, 68, line - 40 - top); } ramp(ctx, 'door', d.x - 34, line - 40, 68, 80, [[0, 'rgba(23, 19, 44, 0.94)'], [1, 'rgba(23, 19, 44, 0)']]); } else { ctx.fillStyle = '#2c2a40'; ctx.fillRect(d.x - 42, d.y - 118, 84 * (1 - this.door), 118); } ctx.restore(); }
    if (C) { glow(ctx, 'lamps', C.x, C.y - 40, SUN.lamp.reach, [[0, 'rgba(255, 246, 170, 0.42)'], [0.6, 'rgba(240, 240, 140, 0.2)'], [1, 'rgba(220, 255, 140, 0)']], 1, 10 / SUN.lamp.reach); }
    if (C) for (let i = 0; i < SUN.lamp.first; i++) this.drawLight(ctx, host, null, i, 1);
    L.lights?.forEach((q, i) => { const w = this.woke[i], u = w ? Math.min(1, (host.t - w) / 1.1) : 0; this.drawLight(ctx, host, q, i + SUN.lamp.first, u * u * (3 - 2 * u)); });
  }
  /** a small light of the way out: it sleeps in the leaves (`e` 0), wakes as he comes by, and goes along with the others (1) */
  private drawLight(ctx: CanvasRenderingContext2D, host: PieceHost, q: { x: number; y: number } | null, i: number, e: number): void {
    const C = this.sun.carried, a = host.t * (1.1 + i * 0.13) + i * 2.3, by = C ? { x: C.x + Math.sin(a) * (30 + i * 9), y: C.y - 50 - (i % 4) * 12 + Math.cos(a * 1.3) * 24 } : q!, from = q ?? by, x = from.x + (by.x - from.x) * e, y = from.y + (by.y - from.y) * e;
    if (Math.abs(x - host.view.x - host.view.w / 2) > host.view.w / 2 + 40) return; const r = (e ? 24 : 9) + Math.sin(host.t * 3 + i) * 3; glow(ctx, 'fly', x, y, r, FLY, e ? 1 : 0.35);
  }
  /** the petal every level has */
  private drawPetal(ctx: CanvasRenderingContext2D, host: PieceHost, i: number, x: number, y: number): void { drawCollectible(ctx, Object.assign(this.shown, { x, y, bobPhase: i }), host.t, this.paint!.worldIndex, this.paint!.miniIndex); }
  /** THE SUN'S SIDE: a band of light along the shadow's edge. It leans as the edge does: the same strip on every height, so much farther on */
  private drawBand(ctx: CanvasRenderingContext2D, v: PieceHost['view'], a: number): void {
    const S = this.sun, y0 = v.y - 20, h = v.h + 40, e0 = S.edge(y0); if (Math.min(e0, S.edge(y0 + h)) > v.x + v.w || (S.last && S.last.out >= 0)) return;
    ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.transform(1, 0, S.lean, 1, e0 - S.lean * y0, 0); ramp(ctx, 'band', 0, y0, BAND.wide, h, BAND.stops, false, a); ctx.restore();
  }
  /** the sun is out and the night's painting not yet in: the gold that lies in the evening's paint goes under a cool veil, or trees glowed on in the dusk */
  private drawCool(ctx: CanvasRenderingContext2D, v: PieceHost['view']): void {
    const out = this.sun.last?.out ?? -1, a = out < 0 ? 0 : 0.34 * Math.min(1, out / 0.35) * (1 - this.dark ** 2); if (a > 0.01) { ctx.fillStyle = `rgba(52, 48, 128, ${a.toFixed(3)})`; ctx.fillRect(v.x - 20, v.y - 20, v.w + 40, v.h + 40); }
  }
  /** light mist behind the road, on the sun's side: the trees right behind him lie back in it, and he stands out before them, brown as he is */
  private drawMist(ctx: CanvasRenderingContext2D, v: PieceHost['view']): void {
    const y = this.road(v.x + v.w * 0.4); if (y - MIST.over > v.y + v.h || (this.sun.last && this.sun.last.out >= 0)) return;
    ctx.save(); this.sunny(ctx, v); ramp(ctx, 'mist', v.x - 20, y - MIST.over, v.w + 40, MIST.over + MIST.under, [[0, `rgba(${MIST.of}, 0)`], [0.42, `rgba(${MIST.of}, ${MIST.a})`], [0.72, `rgba(${MIST.of}, ${MIST.a * 0.9})`], [1, `rgba(${MIST.of}, 0)`]]); ctx.restore();
  }
  /** a gold rim along every bough the sun is on, and light at his back */
  private drawRims(ctx: CanvasRenderingContext2D, host: PieceHost): void {
    const S = this.sun, v = host.view, p = host.player, warm: number[] = []; if (S.last && this.up_ > 0.7) return;
    ctx.save(); ctx.strokeStyle = 'rgba(255, 222, 120, 0.95)'; ctx.lineWidth = 5; ctx.lineCap = 'round'; ctx.beginPath();
    for (const q of host.platforms) { if (q.broken || q.y < v.y || q.y > v.y + v.h || q.x > v.x + v.w || q.x + q.width < v.x || q.art === 'kit') continue; const x0 = Math.max(q.x + 4, S.edge(q.y), v.x - 10), x1 = Math.min(q.x + q.width - 4, v.x + v.w + 10); if (x1 > x0) { ctx.moveTo(x0, q.y + 1); ctx.lineTo(x1, q.y + 1); warm.push(q.x, q.y, q.width, q.height); } }
    ctx.beginPath(); for (let i = 0; i < warm.length; i += 4) { ctx.moveTo(Math.max(warm[i] + 4, S.edge(warm[i + 1])), warm[i + 1] + 1); ctx.lineTo(Math.min(warm[i] + warm[i + 2] - 4, v.x + v.w + 10), warm[i + 1] + 1); }
    ctx.stroke();
    if (S.lights(p.x, p.y - 30)) { const y = p.y - p.height / 2 - 8; glow(ctx, 'him', p.x, y, 74, [[0, 'rgba(255, 214, 110, 0.5)'], [0.55, 'rgba(255, 190, 70, 0.28)'], [1, 'rgba(255, 190, 60, 0)']], 1, 8 / 74); }
    ctx.restore();
  }
  /** the last light, painted: dusk everywhere but round one warm place, with no edge to it; a shaft of the sun comes down to it, it lies on the bough, and dust goes through it. `k`: so much of it is left */
  private drawLastLight(ctx: CanvasRenderingContext2D, v: PieceHost['view'], x: number, y: number, k: number, dark: number, dusk: number): void {
    const cy = y - 62; ctx.save();
    if (k > 0) { const rx = 40 + 78 * k, m = 1.75; ctx.save(); ctx.translate(x, cy); ctx.scale(1, m); const g = ctx.createRadialGradient(0, 0, 0, 0, 0, rx); for (const [at, a] of [[0, 1 - k], [0.42, 1 - 0.94 * k], [0.72, 1 - 0.42 * k], [1, 1]] as const) g.addColorStop(at, `rgba(40, 32, 78, ${(dark * a).toFixed(3)})`); ctx.fillStyle = g; ctx.fillRect(v.x - 20 - x, (v.y - 20 - cy) / m, v.w + 40, (v.h + 40) / m); ctx.restore(); }
    else { ctx.fillStyle = `rgba(40, 32, 78, ${dark.toFixed(3)})`; ctx.fillRect(v.x - 20, v.y - 20, v.w + 40, v.h + 40); }
    if (k > 0) {
      ctx.globalCompositeOperation = 'lighter'; ctx.globalAlpha = dusk * k; const half = SUN.end.half, top = y - 330;
      painted(ctx, 'shaft', x, y, { x: -100, y: -332, w: 230, h: 354 }, 1.5, (c) => {
        c.globalCompositeOperation = 'lighter';
        for (let i = 0; i < 5; i++) { const q = 1 - i * 0.17, g = c.createLinearGradient(0, -330, 0, 0); g.addColorStop(0, 'rgba(255, 190, 96, 0)'); g.addColorStop(0.55, 'rgba(255, 190, 96, 0.05)'); g.addColorStop(1, 'rgba(255, 184, 84, 0.075)'); c.fillStyle = g; c.beginPath(); c.moveTo(96 - 26 * q, -330); c.lineTo(96 + 26 * q, -330); c.lineTo((half + 22) * q, 0); c.lineTo(-(half + 22) * q, 0); c.closePath(); c.fill(); }
        c.translate(0, 2); c.scale(1, 0.2); const r = SUN.end.lit, p = c.createRadialGradient(0, 0, 4, 0, 0, r); p.addColorStop(0, 'rgba(255, 214, 128, 0.8)'); p.addColorStop(0.55, 'rgba(255, 186, 88, 0.42)'); p.addColorStop(1, 'rgba(255, 170, 60, 0)'); c.fillStyle = p; c.fillRect(-r, -r, 2 * r, 2 * r);
      });
      for (let i = 0; i < 10; i++) { const u = (this.up_ * (0.03 + (i % 3) * 0.011) + i * 0.137) % 1; ctx.fillStyle = `rgba(255, 236, 178, ${(0.8 * Math.sin(Math.PI * u)).toFixed(3)})`; ctx.beginPath(); ctx.arc(x + 70 * (1 - u) + Math.sin(this.up_ * 0.5 + i * 2.1) * 30, y - 230 + 222 * u, 1.2 + (i % 3) * 0.6, 0, 7); ctx.fill(); }
    }
    ctx.restore();
  }
  /** all is dusk but one patch, no wider than he is; it goes out; the first star; and somebody small on the next leaf */
  private drawEnd(ctx: CanvasRenderingContext2D, v: PieceHost['view'], E: LastSun, x: number, dusk: number, /** the feather flies up in his wind since so long (s) */ blown = 0): void {
    const S = this.sun, y = S.row.trees[S.row.trees.length - 1].y, k = E.out < 0 ? 1 : Math.max(0, 1 - E.out / SUN.end.out), rx = SUN.end.half * k, ry = 120 * k, cy = y - 66;
    ctx.save();
    if (this.paint) this.drawLastLight(ctx, v, x, y, k, 0.6 * dusk * (1 - 0.5 * this.night), dusk); else {
    ctx.fillStyle = `rgba(40, 32, 78, ${(0.6 * dusk * (1 - 0.5 * this.night)).toFixed(3)})`; ctx.beginPath(); ctx.rect(v.x - 20, v.y - 20, v.w + 40, v.h + 40); if (k > 0) ctx.ellipse(x, cy, rx, ry, 0.12, 0, Math.PI * 2, true); ctx.fill('evenodd');
    if (k > 0) { ctx.globalAlpha = dusk; ctx.fillStyle = 'rgba(255, 206, 96, 0.34)'; ctx.beginPath(); ctx.ellipse(x, cy, rx, ry, 0.12, 0, Math.PI * 2); ctx.fill(); ctx.strokeStyle = 'rgba(255, 226, 140, 0.95)'; ctx.lineWidth = 5; ctx.stroke(); ctx.globalAlpha = 1; }
    }
    // the first star (so far off that it stands still in the sky as he walks)
    if (this.paint) this.starUp = E.out > SUN.end.star && this.dark > 0.9 ? Math.min(1, this.starUp + 0.07) : 0;
    if (this.paint ? this.starUp > 0 : E.out > SUN.end.star) {
      const g = this.paint ? this.starUp : Math.min(1, (E.out - SUN.end.star) / 0.5), r = (9 + Math.sin(E.out * 3) * 1.5) * g, /* (farther off than the farthest hill: over the way out it drifts by slowly, always in open sky) */ on = Math.max(0, Math.min(1, (v.x + v.w * 0.4 - x) / ((S.row.last!.out?.door.x ?? x + 3000) - x))), tall = v.h > v.w, sx = this.paint ? v.x + v.w * (tall ? 0.74 - 0.36 * on : 0.42 - 0.16 * on) : x + 60, sy = this.paint ? v.y + v.h * (tall ? 0.3 : 0.27) : y - 330;
      glow(ctx, 'halo', sx, sy, 60 * g + 1, [[0, 'rgba(255, 246, 214, 0.55)'], [1, 'rgba(255, 246, 214, 0)']]);
      ctx.fillStyle = '#fffbe8'; ctx.beginPath(); for (let i = 0; i < 8; i++) { const a = (i * Math.PI) / 4, q = i % 2 ? r * 0.35 : r * 1.9; ctx.lineTo(sx + Math.sin(a) * q, sy - Math.cos(a) * q); } ctx.closePath(); ctx.fill();
    }
    // somebody small: by the sun, on the next leaf, and away over the trees. What is left is a feather
    const kept = S.kept.map((l) => l.row), spot = (i: number) => (i < 0 ? { x: x + 72 * this.aside, y } : { x: kept[Math.min(i, kept.length - 1)].x + (this.paint ? 34 : 0), y: kept[Math.min(i, kept.length - 1)].y }), away = E.at >= E.n ? E.hop : 0, to = spot(E.at), was = E.at >= E.n ? to : spot(E.at - 1), h = E.at < 0 ? 1 : Math.min(1, E.hop / SUN.end.hop), hops = E.at < 0 ? 1 - Math.abs(this.aside) : 0;
    if (away < 1.7) {
      ctx.save(); ctx.translate(was.x + (to.x - was.x) * h + away * 300, was.y + (to.y - was.y) * h - Math.sin(h * Math.PI) * 56 - hops * 46 - away * 210); ctx.fillStyle = '#17132c';
      if (!(this.paint && drawSmallBird(ctx, h < 1 || away > 0 || hops > 0.05 ? (Math.sin(E.out * 30) > 0 ? 1 : 2) : 0))) {
      ctx.beginPath(); ctx.ellipse(0, -13, 11, 13, 0, 0, 7); ctx.fill(); ctx.beginPath(); ctx.arc(7, -27, 8, 0, 7); ctx.fill(); ctx.beginPath(); ctx.moveTo(13, -31); ctx.lineTo(23, -26); ctx.lineTo(13, -22); ctx.fill();
      if (h < 1 || away > 0) { const w = Math.sin(E.out * 30) * 14; ctx.beginPath(); ctx.moveTo(-2, -20); ctx.lineTo(-27, -20 - w); ctx.lineTo(-4, -6); ctx.fill(); }
      }
      ctx.restore();
    }
    if (away > 0) { const fy = Math.min(y - 6, y - 210 + away * 120), q = (fy - y + 210) / 80, z = Math.min(1, blown / 2.2); ctx.save(); ctx.translate((S.row.last!.land ?? to.x + 120) + 330 + Math.sin(q * 2.6) * 34 + this.wind * 70 * z * (2 - z), fy - Math.sin(Math.PI * Math.sqrt(z)) * 96); ctx.rotate(z > 0 && z < 1 ? Math.sin(z * 9) * 0.8 : fy < y - 6 ? Math.cos(q * 2.6) * 0.6 : 0.1); if (!(this.paint && drawSmallBird(ctx, 3))) { ctx.fillStyle = '#f4ecd8'; ctx.strokeStyle = '#26262b'; ctx.lineWidth = 2; ctx.beginPath(); ctx.ellipse(0, 0, 17, 5, 0, 0, 7); ctx.fill(); ctx.stroke(); ctx.beginPath(); ctx.moveTo(-24, 0); ctx.lineTo(14, 0); ctx.stroke(); } ctx.restore(); }
    ctx.restore();
  }
}
export const SUN_PIECE: PieceKind = { id: 'sun', start: (stage, host) => (stage.sun ? new SunPiece(stage.sun, host, stage.gray ? null : stage.config) : null) };
