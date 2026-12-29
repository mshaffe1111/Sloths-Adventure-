/**
 * pieces/nightTreePiece — THE TREE THAT WON'T GO TO BED (nightTree.ts has the rules, nightTreeArt.ts the look; direct/lay.ts Beat.nightTree lays it; 8-8, ENG-W6LIGHTS) on the piece hook: his head on
 * the boughs, his paws on their ends, the hollows he goes in at, one screen. It never hurts him, and names no stage.
 */
import { sound } from '../audio.ts';
import { askYawn } from '../heroClips.ts';
import { drawDotFrame, flyFrame, warmDot } from '../dotSprite.ts';
import type { FocusBox, PieceHost, PieceKind, PieceLayer, StagePiece } from '../stagePiece.types.ts';
import type { GeneratedStage } from '../stageGenerator.ts';
import type { Collectible, Platform } from '../types.ts';
import { drawLoosePetal } from '../chairArt.ts';
import { FreshThumb } from '../freshThumb.ts';
import { CEIL, holdUnder } from '../ceilingStone.ts';
import { NEST } from '../cradle.ts';
import { boughY, HIS, NightTree, sideAt, topOf, TREE, treeSlabs, type NightTreeRow, type TreeEvent, type TreeHold } from '../nightTree.ts';
import { drawNightTree, drawSly, drawTreeFront } from '../nightTreeArt.ts';
import { oneScreenView } from '../oneScreen.ts';
import { TIP } from '../tiptoe.ts';
import { paintNightTree, paintSly, warmTreePaint } from '../nightTreePaint.ts';
import { warmSleepingPokey } from '../sleepingPokey.ts';
import { drawCollectible } from '../vectorArt.ts';
import { layTiptoe, TiptoePiece } from './tiptoePiece.ts';

/** a tree as the stage holds it: its boughs, and its log, as platforms */
export interface NightTreeLaid { row: NightTreeRow; ids: number[]; /** one petal for each in bed, by id */ petals: number[]; /** the storeys of the doors between it and the next */ via?: number[]; next?: NightTreeLaid }
type Put = (p: { x: number; y: number; width: number; height: number }) => number;
export const layNightTree = (r: NightTreeRow, put: Put, petal: (x: number, y: number) => number): NightTreeLaid => ({ row: r, ids: r.boughs.map((b) => put({ x: r.x + b.x0, y: boughY(r, b.up), width: b.x1 - b.x0, height: TREE.thick })), petals: r.beasts.map((_, i) => petal(r.x + 130 + i * 56, r.floor - 40)) /* (till one is in bed, not there: Collectible.hidden; a place each, for the level check) */, ...(r.via ? { via: layTiptoe(r.via, put) } : {}), ...(r.next ? { next: layNightTree(r.next, put, petal) } : {}) });
/** a petal hops out of the hollow as somebody is in bed: so far along the bough, so high (px), in so long (s), and lies so high over it */
export const PETAL = { far: 96, high: 56, t: 0.7, lies: 30 } as const;
/** he has come to a tree: this long after it (s) */
const COMES = 1.2;
/** he has slept so long: that is the end (s) */
const SLEPT = 5;
/** so far the picture goes up with him at the most (px) */
const LIFT = 170;
/** Dot: so long after the last one is in bed (s), so long on the wing (s), her middle so high over the rim (px), her size */
const DOT = { waits: 0.5, flies: 1.5, sits: 20, k: 0.5 } as const;
/** the moments a line may wait on */
export const TREE_MOMENTS = { over: 'tree:over', tucked: 'tree:tucked', full: 'tree:full', calm: 'tree:calm', his: 'tree:his', woken: 'tree:woken', eye: 'tree:eye', sly: 'tree:sly', /** and once more */ slyAgain: 'tree:sly:again', /** the first of two friends is on her back */ twins: 'tree:twins', /** he has come to the last of its trees */ last: 'tree:last' } as const;

export class NightTreePiece implements StagePiece {
  readonly kind = 'nightTree';
  readonly layers: readonly PieceLayer[] = ['world', 'front'];
  tree!: NightTree;
  /** so long in the trees before this one (s) */
  private spent = 0;
  oneScreen!: FocusBox;
  private laid: NightTreeLaid;
  /** how many there are to put to bed in all its trees, and how many are in the trees behind him */
  private readonly all: number; private behind = 0;
  private petals: Array<{ it: Collectible; from: { x: number; y: number; end: number } | null; at: number; /** one for each, once a night */ given: boolean }> = [];
  readonly log: Array<TreeEvent & { t: number }> = [];
  private was: { x: number; y: number } | null = null;
  private stood = -Infinity;
  private barks = false;
  private dt = 1 / 30;
  private knocked: { up: number; x: number } | null = null;
  /** his paws have a bough's end: where they take him (x), and its top */
  /** he has hopped, not run off an end */
  private leapt = false;
  private haul: { to: number; y: number } | null = null;
  /** DOT, in the last tree, all of them in bed: she comes down and sits on the rim of his, awake, and stays (8-9 begins with her there). When she set out, or -1 */
  dot = -1;
  private fresh: FreshThumb | null = null;
  hold: TreeHold = { held: false, hidden: false, to: null, toss: 0 };
  private at = { x: 0, y: 0 };

  constructor(laid: NightTreeLaid, private readonly easy: boolean, private readonly things: readonly Collectible[] = []) { this.laid = laid; let n = 0; for (let q: NightTreeLaid | undefined = laid; q; q = q.next) n += q.row.beasts.length; this.all = n; this.plant(laid);
    // (what lies in the tree is drawn by the tree, over its paint: its petals, and the fern with the album)
    this.falls = things.filter((c) => c.type === 'flower' && c.arc);
    this.ferns = things.filter((q) => q.type === 'find'); for (const q of [...this.ferns, ...this.falls]) q.own = true;
  }
  private readonly ferns: readonly Collectible[]; private readonly falls: readonly Collectible[];
  /** THE THIRD STAR (StagePiece.star; the level has no clock): he has picked up what hops out of the beds, all but one at the most. The end card shows him the count; and slow thumbs can do it */
  get star(): boolean { return this.falls.filter((q) => q.collected).length >= this.falls.length - 1; }
  /** THE THREE DOORS between two trees: while he carries the little one up */
  doors: TiptoePiece | null = null;
  /** this is the tree now */
  private plant(laid: NightTreeLaid) {
    const r = laid.row;
    if (this.tree) this.behind += this.tree.beasts.length;
    const knows = this.tree?.knows; this.laid = laid; this.spent += this.tree?.time ?? 0; this.tree = new NightTree(r, this.easy, this.spent); this.tree.knows = !!knows; this.dot = -1; if (!r.next && !r.again) { warmDot(); warmSleepingPokey(); }
    this.petals = laid.petals.flatMap((id) => { const it = this.things.find((q) => q.id === id); return it ? [{ it, from: null, at: 0, given: false }] : []; });
    this.lifted = 0; this.oneScreen = { x0: r.x - TREE.side - 4, x1: r.x + r.w + TREE.side + 4, y0: boughY(r, topOf(r)) - (r.nest ? NEST.view : topOf(r) < 3 ? TREE.sky : TREE.over), y1: r.floor + 18, foot: 0.64 };
  }

  /** on to the next tree: he stands at its foot. He comes with the thumb still down that brought him here: he stands till a new one */
  private onward(p: PieceHost['player']) { this.plant(this.laid.next!); const n = this.tree.r, h = this.tree.hollows.find((q) => !q.up)!; this.tree.him.safe = 1.5; Object.assign(p, { x: h.x - h.end * (TREE.half + 60), y: n.floor, vx: 0, vy: 0, facing: -h.end as -1 | 1, grounded: true }); this.at = { x: p.x, y: p.y }; this.was = null; }
  /** HE HOPS, AND THE PICTURE GOES UP WITH HIM, as far as his head needs and no further, and sinks again after him (READ-1, 12-25: in the tree of three storeys, sideways, a double hop took all of him out of it) */
  private lifted = 0;
  private follow(dt: number, host: PieceHost) { const v = host.view, /* (of this tree: on the first step in it the view is still the last one's) */ top = oneScreenView(this.oneScreen, v.w * v.zoom, v.h * v.zoom).y + this.lifted, /* (where he will be this step) */ head = host.player.y + Math.min(0, host.player.vy) * dt - TREE.tall - 26, need = Math.max(0, Math.min(LIFT, top - head)); const was = this.lifted; this.lifted = Math.max(need, this.lifted - 200 * dt); if (this.lifted !== was) this.oneScreen = { ...this.oneScreen, y0: this.oneScreen.y0 - this.lifted + was, y1: this.oneScreen.y1 - this.lifted + was }; }
  /** the clock (s) */ now = 0;
  step(dt: number, host: PieceHost) {
    this.now = host.t;
    if (!this.doors) this.follow(dt, host);
    if (this.doors) {
      const q = this.doors; q.step(dt, host); this.oneScreen = q.oneScreen; if (!q.run.done) return;
      this.spent += q.run.t; const worn = q.run.worn; this.doors = null; this.onward(host.player); this.tree.worn = worn; (this.fresh ??= new FreshThumb(host)).setBack(); return;
    }
    const p = host.player, T = this.tree, out: TreeEvent[] = [];
    if (this.knocked) { if (this.knocked.up) T.bump(this.knocked.up, this.knocked.x, out); else T.thump(out); this.knocked = null; }
    const s = T.step(dt, { x: p.x, y: p.y, vx: p.vx, vy: p.vy, grounded: p.grounded, steer: this.hold.held && !this.hold.goes ? 0 : host.steer ?? 0, d: p.facing < 0 ? -1 : 1 });
    const held = this.hold.held;
    this.hold = s.hold;
    for (const e of [...out, ...s.out]) { this.log.push({ ...e, t: host.t }); this.tell(e, host); }
    if (T.calm > 0 && T.calm <= dt * 1.5) host.moment?.(TREE_MOMENTS.calm);
    if (this.behind && !T.r.next && !T.r.again && T.time >= COMES && T.time - dt < COMES) host.moment?.(TREE_MOMENTS.last);
    if (this.dot < 0 && T.calm > DOT.waits && !T.r.next && !T.r.again) this.dot = host.t;
    // (he has slept: another night here, or he wakes at the foot of the next tree)
    if (s.out.some((e) => e.what === 'night')) {
      // (a petal he left lying stays behind, and is not his: it had counted as picked, 12-25)
      for (const q of this.petals) { q.it.hidden = true; if (this.tree.r.again) q.it.collected = false; q.from = null; q.given = false; }
      const via = this.laid.row.via; if (via || this.laid.next) { s.hold.to = null; s.hold.held = s.hold.hidden = false; }
      if (via) { this.doors = new TiptoePiece(via, this.easy, true); this.oneScreen = this.doors.oneScreen; Object.assign(p, { x: via.x0 + 26, y: via.y, vx: 0, vy: 0, facing: 1, grounded: true }); this.was = null; }
      else if (this.laid.next) this.onward(p);
      // (he wakes with the thumb still down that put him to bed: he stands till a new one)
      (this.fresh ??= new FreshThumb(host)).setBack();
    }
    for (const q of this.petals) if (q.from && !q.it.collected) { const u = Math.min(1, (host.t - q.at) / PETAL.t); q.it.x = q.from.x - q.from.end * PETAL.far * u; q.it.y = q.from.y - PETAL.lies - 4 * PETAL.high * u * (1 - u); }
    if (s.hold.to) { Object.assign(p, { x: s.hold.to.x, y: s.hold.to.y, vx: 0, vy: 0, facing: s.hold.to.d }); this.at = { x: p.x, y: p.y }; }
    if (s.hold.held && !held) this.at = { x: p.x, y: p.y };
    if (s.hold.goes) { const g = s.hold.goes; Object.assign(p, { x: g.x, y: g.y, vx: 0, vy: 0, facing: g.d, grounded: !g.bark }); p.walkCycle += (g.bark ? TREE.bark : TREE.pads) * dt * 0.08; this.at = { x: g.x, y: g.y }; }
    if (p.climbing !== !!s.hold.goes?.bark && (this.barks || s.hold.goes?.bark)) p.climbing = !!s.hold.goes?.bark;
    this.barks = !!s.hold.goes?.bark;
    if (s.hold.toss) { if (host.toss) host.toss(s.hold.toss); else p.vy = -s.hold.toss; }
    if (p.grounded) { this.stood = p.y; this.haul = null; this.leapt = false; } else if (p.vy < -60) this.leapt = true;
    this.dt = dt;
    this.was = { x: p.x, y: p.y };
  }
  /** when the first of two friends went over (s), or -1: two caps of one colour share a bed, and one who had seen it happen had not understood it (DIRECT-57, cold, 12-25) */
  twins = -1;
  private tell(e: TreeEvent, host: PieceHost) {
    const m = TREE_MOMENTS;
    switch (e.what) {
      case 'bump': sound.playLog(); host.shake(0.06); break;
      case 'over': sound.playKnock(); host.moment?.(m.over); if (this.twins < 0 && this.tree.beasts[e.who!]?.twin >= 0) { this.twins = host.t; host.moment?.(m.twins); } break;
      case 'startled': case 'cross': sound.playPunch(); break;
      case 'full': sound.playKnock(); host.moment?.(m.full); break;
      case 'tucked': { const q = this.petals[e.who!], h = this.tree.hollows[this.tree.beasts[e.who!].hollow]; if (q && h && !q.given) { q.given = true; q.from = { x: h.x, y: h.y, end: h.end }; q.at = host.t; q.it.x = h.x; q.it.y = h.y - PETAL.lies; q.it.hidden = q.it.collected = false; } }
        sound.playPuzzle('lift'); host.moment?.(m.tucked); break;
      case 'log': case 'split': sound.playKnock(); sound.playLog(); host.shake(0.5); break;
      case 'yawn': askYawn(host.t); sound.playWhoosh(); break;
      case 'through': case 'out': sound.playKnock(); break;
      case 'his': if (this.tree.r.next) { sound.playTreeClimb(); break; } sound.playExitChime(); host.moment?.(m.his); break;
      case 'bounce': sound.playKnock(); break;
      case 'rock': sound.playVineGrab(); break;
      case 'lulled': sound.playWhoosh(); host.moment?.(m.over); break;
      case 'turns': sound.playWhoosh(); break;
      // (she stamps on the bough, on his head: the same sound as when he knocks at it from under her)
      case 'stamps': { sound.playLog(); host.shake(0.05); const p = host.player; if (p.grounded && Math.abs(p.x - e.x!) < 60) Object.assign(p, { squashY: 0.72, squashX: 1.2 }); break; }
      case 'taken': sound.playKnock(); host.moment?.(m.full); break;
      case 'copies': case 'slips': case 'gives': case 'shuts': sound.playWhoosh(); break;
      // (the one who only pretends: her eye; she stands there; a step back; he yawns himself, and does not see her go)
      case 'peeps': case 'freezes': sound.playKnock(); break;
      case 'backs': sound.playLog(); break;
      case 'nods': askYawn(host.t); sound.playWhoosh(); break;
      case 'asks': host.moment?.(this.tree.sly!.asked > 1 ? m.slyAgain : m.sly); break;
      case 'flutter': sound.playWhoosh(); break;
      case 'eye': sound.playWhoosh(); host.moment?.(m.eye); break;
      case 'woken': sound.playKnock(); host.moment?.(m.woken); break;
      case 'climbs': sound.playTreeClimb(); break;
    }
  }

  /** he has moved: the boughs over his head, their ends, the tree's sides */
  rock(host: PieceHost) {
    if (this.doors) { this.doors.rock(host); return; }
    const p = host.player, T = this.tree, r = T.r;
    if (this.hold.held) {
      // (yawning in the air he comes down first)
      if (this.hold.goes) { Object.assign(p, { x: this.at.x, y: this.at.y, vx: 0, vy: 0, grounded: !this.hold.goes.bark, climbing: this.hold.goes.bark }); return; }
      if (this.hold.hidden || p.grounded || p.y > this.at.y) { p.x = this.at.x; if (this.hold.hidden || p.vy < 0) { p.y = this.at.y; p.vy = 0; } } else p.x = this.at.x;
      p.vx = 0;
      return;
    }
    const w = this.was, far = !w || Math.hypot(p.x - w.x, p.y - w.y) > 80, was = far ? { x: p.x, y: p.y } : w!, steer = host.steer ?? 0;
    const l = sideAt(T, -1, p.y), x1 = sideAt(T, 1, p.y);
    const wall = T.sly?.wall(p, was.x) ?? null; if (wall !== null) { p.x = wall; p.vx = 0; }
    if (p.x < l) { p.x = l; p.vx = Math.max(0, p.vx); } else if (p.x > x1) { p.x = x1; p.vx = Math.min(0, p.vx); }
    if (this.haul) {
      const d = this.haul.to - was.x, go = CEIL.haul * this.dt;
      Object.assign(p, { x: Math.abs(d) <= go ? this.haul.to : was.x + Math.sign(d) * go, y: this.haul.y, vx: 0, vy: 0 });
      if (p.x === this.haul.to) this.haul = null;
      return;
    }
    for (const { y, thick, up, slabs } of treeSlabs(r, T.log.left > 0)) {
      // (up past a bough's end from the storey under it: his rise is spent, so he does not bump the next one unasked; his paws have the end if his thumb goes its way)
      if (up && this.stood > y + thick && this.stood < y + TREE.storey + 10) {
        if (up < topOf(r) && was.y > y + 0.5 && p.y <= y && p.vy < -CEIL.spent && steer) p.vy = -CEIL.spent;
        const near = steer !== 0 && T.overHer(p.x, this.stood, steer);
        if (steer && p.y > y && p.y <= y + (near ? CEIL.lip : TREE.hand) && p.vy >= -CEIL.lipV) {
          const end = slabs.map((q) => (steer > 0 ? q.x0 : q.x1)).find((x) => (x - p.x) * steer > -12 && (x - p.x) * steer < TREE.half + (near ? 24 : TREE.wide));
          if (end !== undefined) { this.haul = { to: end + steer * 6, y }; Object.assign(p, { y, vx: 0, vy: 0 }); return; }
        }
      }
      // (level across the gap, at one who lies by that end)
      if (up && this.leapt && steer && Math.abs(this.stood - y) < 3 && p.y > y && p.y <= y + TREE.hand && p.vy >= -CEIL.lipV) {
        const end = slabs.map((q) => (steer > 0 ? q.x0 : q.x1)).find((x) => (x - p.x) * steer > -12 && (x - p.x) * steer < TREE.half + TREE.level);
        if (end !== undefined && T.liesBy(up, end)) { this.haul = { to: end + steer * 6, y }; Object.assign(p, { y, vx: 0, vy: 0 }); return; }
      }
      const q = holdUnder(y, thick, slabs, p, was);
      if (!q) continue;
      Object.assign(p, { x: q.x, y: q.y, vx: q.vx, vy: q.vy });
      if (q.knocked >= 0) this.knocked = { up, x: p.x };
    }
  }
  /** WITH EVERY ONE IN BED THE MUSIC GETS THINNER (the lead, 12-25); and when the last of them sleeps, only the lullaby. (A tree that begins again has the whole music) */
  music() { if (this.laid.row.again) return null; return { full: 1 - this.asleep / this.all, lullaby: !this.laid.next && !this.doors && this.tree.calm > 0 }; }
  /** the bar at the top: how many of them all are in bed */
  far(): number { return this.asleep / this.all; }
  /** in bed so far, in this tree and the ones behind him (by the three doors: all of the tree he comes from) */
  private get asleep(): number { return this.behind + this.tree.beasts.filter((b) => this.doors || b.mode === 'bed').length; }
  /** every one that is up, on whatever bough: the bar at the top hung over the top one, the view sideways */
  mustSee(out: Array<{ x0: number; y0: number; x1: number; y1: number }>) { if (this.doors) { const t = this.doors.run, y = t.row.y - (t.row.doors.length - 1) * TIP.storey; for (const x of [t.doorX(t.row.doors.length - 1), t.nestX]) out.push({ x0: x - 48, y0: y - 160, x1: x + 48, y1: y - 20 }); return; } for (const b of this.tree.beasts) if (b.mode === 'stroll' || b.mode === 'over') out.push({ x0: b.x - 34, y0: b.y - 62, x1: b.x + 34, y1: b.y }); }
  /** the babies' nest: her card is never laid over it */
  guideWants(out: Array<{ x0: number; y0: number; x1: number; y1: number }>) { const r = this.tree.r, n = r.nest; if (!this.doors && n) { const x = r.x + n.x, y = boughY(r, n.up); out.push({ x0: x - 44, y0: y - 100, x1: x + 44, y1: y + 10 }); } }
  /** she sits over his bed */
  dotOut(): boolean { return this.dot >= 0; }
  /** to and fro is how it is played, and the tree itself helps who gets nowhere: no "Try over here." that points out into the sky (played, 12-26) */
  readonly helps = true;
  /** all in bed, and his own hollow is lit (or he is by the doors already) */
  lettingOut(): boolean { return !!this.doors || this.tree.calm >= 0; }
  /** he sleeps, a while of nothing but that: the level is over (a stage that ends by itself) */
  ends(): boolean { const T = this.tree; return !T.r.next && !T.r.again && T.him.bed > SLEPT; }
  holdsHim() { return !!this.fresh?.holds() || !!this.doors?.holdsHim(); }
  /** where she sits: on top of the mouth of the bed that is his */
  get rim(): { x: number; y: number } | null { const h = this.tree.hollows.find((q) => q.full === null || q.full === HIS); return h ? { x: h.x + h.end * 27, y: h.y - 105 } : null; }
  private drawDot(ctx: CanvasRenderingContext2D, t: number) {
    const to = this.rim; if (!to) return;
    const s = t - this.dot, u = Math.min(1, s / DOT.flies), e = 1 - (1 - u) ** 3, d = to.x > this.tree.r.x + this.tree.r.w / 2 ? -1 : 1, x = to.x + d * 190 * (1 - e), y = to.y - DOT.sits - 210 * (1 - e) + Math.sin(Math.PI * u) * 18;
    if (u < 1) drawDotFrame(ctx, flyFrame(t), x, y, DOT.k, -d as -1 | 1); else drawDotFrame(ctx, 'perch', to.x, to.y - DOT.sits + Math.sin(t * 1.7) * 0.6, DOT.k, d as -1 | 1);
  }
  /** HE COMES BACK TO HIS FLAG: the tree it stands in is the one that is up, those before it are in bed (a run the phone cut off, flagResume.ts: he had begun with the first of them again) */
  respawn(host?: PieceHost) {
    const f = host?.flag?.(); let n = this.behind, L: NightTreeLaid | undefined = this.laid;
    while (L && f && !(f.x >= L.row.x && f.x <= L.row.x + L.row.w)) { n += L.row.beasts.length; L = L.next; }
    if (L && L !== this.laid) { const via = !!this.before(L)?.row.via; this.doors = null; this.plant(L); this.behind = n; this.hold = { held: false, hidden: false, to: null, toss: 0 }; if (via) this.tree.worn = { leaf: true, cap: true, feather: true }; }
    this.was = null; this.haul = null; this.stood = -Infinity; }
  private before(L: NightTreeLaid): NightTreeLaid | undefined { let q: NightTreeLaid | undefined = this.laid; while (q && q.next !== L) q = q.next; return q; }
  /** in a hollow he is not to be seen; asleep in his own, nightTreeArt.ts draws him there */
  drawHero(ctx: CanvasRenderingContext2D, host: PieceHost) { return this.doors ? this.doors.drawHero(ctx, host) : this.hold.hidden; }
  draw(ctx: CanvasRenderingContext2D, layer: PieceLayer, host: PieceHost) {
    if (this.doors) { this.doors.draw(ctx, layer, host); return; }
    const paint = warmTreePaint();
    if (layer === 'world') { if (paint) paintNightTree(ctx, this.tree, host.view, host.t, host.player, host.view.y + this.lifted, topOf(this.tree.r) > 2 ? LIFT : 0); else drawNightTree(ctx, this.tree, host.view, host.t, host.player); for (const q of this.petals) if (q.from && !q.it.collected) drawLoosePetal(ctx, q.it.x, q.it.y, host.t); for (const q of this.ferns) if (q.x > host.view.x - 90 && q.x < host.view.x + host.view.w + 90) drawCollectible(ctx, q, host.t); } else { drawTreeFront(ctx, this.tree, host.t); (paint ? paintSly : drawSly)(ctx, this.tree, host.t); if (this.dot >= 0) this.drawDot(ctx, host.t); }
  }
}
export const NIGHT_TREE_PIECE: PieceKind = { id: 'nightTree', start: (stage: GeneratedStage & { platforms: Platform[] }, host) => (stage.nightTree ? new NightTreePiece(stage.nightTree, host.easy, stage.collectibles) : null) };
