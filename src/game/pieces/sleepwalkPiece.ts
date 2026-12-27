/** SLEEPWALKERS AND THE SLOTH WHO IS THEIR BRIDGE, in gray (8-7; ENG-W6HERD): sleepwalk.ts is the rule, this runs it on a stage and draws it. A stage with no such row gets none */
import { FONT_READ } from '../fonts.ts';
import { sound } from '../audio.ts';
import { PHYS } from '../physics.ts';
import { GroundWalk, LIANA_WIDE, SMALL } from '../sleepGround.ts';
import { CLIMB_CLEAR } from '../vineTop.ts';
import { GRAB_REACH } from '../vinePair.ts';
import { belly, BRIDGE, giftAt, Sleepwalk, WALK, type Gap, type Walker } from '../sleepwalk.ts';
import { bedOf, drawDotAsleep, drawFace, drawHammock, drawPale, drawCurled, drawYawn, drawNest, drawNestFront, drawTall, drawPond, drawSleeper, drawThing, drawTree, drawTrunk, loadSleepers, stepsOf, type Pose } from '../sleepArt.ts';
import { drawDotFrame, flyFrame, warmDot } from '../dotSprite.ts';
import { drawSpeech, speechBox } from '../speechArt.ts';
import { stayAwake } from '../heroClips.ts';
import { drawHeroSloth } from '../vectorArt.ts';
import { SECOND } from './secondFlick.ts';
import type { Collectible } from '../types.ts';
import type { PieceHost, PieceKind, PieceLayer, StagePiece } from '../stagePiece.types.ts';

/** he ran into a gap and his thumb still pushes on: so long he lies there all the same (s) */
const HELD = 0.8;
/** on Easy a second flick comes up to 1.25 s after the first (READ-1): until then it drops nobody (s; secondFlick.ts's own 1.15 let one in twenty through) */
const SOON = 1.3;
/** and a push to the side that began so soon is meant if it is held so long (s) */
const MEANT = 0.4;
/** a petal for him under them: from so far over him (px), and so long on its way (s) */
const GIFT = { from: 64, secs: 0.45 } as const;
const FUR = '#a8794f', DARK = '#7b5537', PALE = '#e3c9a3', INK = '#2b2b30', TINT = ['#7fa0d8', '#e08a72', '#7dbb68', '#e0b94c', '#a986d0', '#5cb8bd', '#dd7fae'], /** a lullaby everybody knows: three little ones over him are its first line, the four its second; and with all of them in bed it plays to its end */ SONG = [4, 4, 7, 4, 7, 12, 11], END = [4, 4, 7, 4, 4, 7, 4, 7, 12, 11, 9, 9, 7], /** they walk into him, and into one another: up a chord */ BUMP = [-8, -5, 0, 4], BEAT = [0, 0.3, 0.6, 1.3, 1.6, 1.9, 2.6, 2.9, 3.2, 3.8, 4.4, 4.7, 5];
type G = CanvasRenderingContext2D;
/** nobody stirs for so long, and he is shown where (s) */
const /** he lets go on the spot: times a jump's speed */ LET = 0.66, /** a lean waits so long for the other thumb's flick (s) */ LEAN = 0.36, /** and so long after he has let go the flick still counts (s) */ LATE = 0.7, /** the small one slips over: so long the hole is to be seen, slowed (s) */ SLIP = 1.3, SIGN = 1.5, /** and if his thumb has not moved for so long, the picture comes in the lights' place (s) */ LEAD = 4;
/** his spring from one bridge to the one over it: times a jump's speed, for 140 px and a little */
const NUMBER = ['', 'One.', 'Two.', 'Three.', 'Four...', 'Fi...ve......'], /** and again at their door, a word a head */ HOME = ['', 'One.', 'Two.', 'Three.', 'Four.', 'Five.', 'Six.', 'Seven.'], /** from one word to the next (s) */ WORD = 0.42, /** they go in at the door: from one to the next, and how long each (s) */ IN = [0.09, 0.4], SPRING = 1.32, /** the little ones are drawn so much larger than they are to walk among: upright they were 20 px on a phone */ BIG = 1.25, /** to the other gap on the same floor */ HOP = 1.05;
/** by night: their prints, and a z */
const PRINT = 'rgba(206,224,255,.5)', MOON = '#d6e6ff';
const dot = (c: G, x: number, y: number, r: number, f: string, ry = r) => { c.fillStyle = f; c.beginPath(); c.ellipse(x, y, r, ry, 0, 0, 7); c.fill(); };

/** left, top, right, bottom (px of the world) */ type Rect = readonly [number, number, number, number];
export class SleepwalkPiece implements StagePiece {
  readonly kind = 'sleepwalk'; readonly layers: readonly PieceLayer[]; /** to and fro is how it is played, and Dot says here what helps: never a second Dot with "Try over here." */ readonly helps = true as const;
  run: Sleepwalk; /** the way his thumb already pushed when he came into the gap (0: let go since); how fast he flies to the gap he is off to (px/s) */ private came = 0; private fly = 0; /** the way his thumb pushed when he flew off */ private flew = 0; /** he let go by a lean alone, with a gap a floor up on that side: a flick that comes later still takes him there (which gap he left, the way, since when, how many jumps he had left) */ private late?: { from: number; dir: number; t: number; left: number }; /** since when his thumb leans to one side, while he hangs (-1: it does not) */ private leans = -1; /** he stood on a floor the step before */ private stood = false; /** s into the lullaby, from when the last of them is in bed (-1: not yet) */ private sung = -1; /** how many stand against him, one behind the other */ private bumps = 0; /** which ways off a bridge he has gone once: till then the way he needs is shown */ private readonly done = { up: false, side: false, down: false, wall: false }; /** lights on their way from him to where he is needed: each flies straight there, wherever he goes meanwhile */ private lights: Array<{ x: number; y: number; tx: number; ty: number; t: number; secs: number }> = []; private spark = 0; /** notes yet to come */ private after: Array<{ t: number; semi: number }> = []; /** s till they mumble again */ private mumble = 0;
  constructor(readonly root: Sleepwalk['row'], easy: boolean, collectibles: readonly Collectible[] = []) { for (const row of [root, root.ground?.up]) for (const k of row?.gifts ?? []) { const at = giftAt(row!.gaps[k]), c = collectibles.find((q) => q.hidden && q.type === 'flower' && q.x === at.x && q.y === at.y); if (c) this.gifts.push({ c, up: row !== root, gap: k, y: at.y, t: -1 }); } this.run = this.fresh(easy); this.layers = root.painted ? ['under', 'world', 'front', 'glow'] : ['world', 'front']; if (root.painted) { loadSleepers(); warmDot(); this.noStrands = this.evenLight = true; } }
  /** where he is: Dot looks at him */ private himX = 0; private view: PieceHost['view'] | null = null; /** the night's dark edge would take the light off them where they climb, high up on an upright phone (StagePiece.evenLight) */ readonly evenLight?: true; /** his creeper is what hangs here, nothing else (the lead's law, 12-25: a strand that sways beside a climb reads as one) */ readonly noStrands?: true;
  /** its own paint, once the picture is in (sleepArt.ts); until then, and in the gray toy, the gray */
  private get painted(): boolean { return !!this.root.painted && loadSleepers(); }
  /** (with a tree he begins up in it: it is empty, and he comes down past every floor) */
  private fresh(easy: boolean): Sleepwalk {
    this.land_ = this.root.ground ? new GroundWalk(this.root, easy) : null; this.tree = this.land_ && this.root.ground!.up ? { ...this.land_.upstairs(), n: 0 } : null;
    this.inside = -1; this.count2 = { n: 0, t: 0 }; this.tells = { n: 0, t: 99, say: '', secs: 0, slept: false, sleeps: false }; this.dot = null; this.off = -1; this.asked = 0; this.still = 0; this.lies = null; this.stood = false; this.fly = 0; this.lone = 0;
    return this.tree?.run ?? this.land_ ?? new Sleepwalk(this.root, easy);
  }
  /** the half he is in */
  get row(): Sleepwalk['row'] { return this.run.row; }
  /** both halves, and he goes from the one to the other as he likes: the ground's rule; the tree with whom he has brought, `n` of them, asleep in its doors till he hangs in it; s since they went in at the door (-1: not yet) */
  private declare land_: GroundWalk | null; private declare tree: { run: Sleepwalk; ids: number[]; n: number } | null; private declare inside: number;
  /** he has brought all seven home to their door himself: nobody is left for the fireflies to fetch (what the level's own star is for) */
  get allSeven(): boolean { const w = this.land_?.walkers; return !!w?.length && w.every((q) => q.how === 'home'); }
  /** (StagePiece.star) */ get star(): boolean { return this.allSeven; }
  /** at their door Dot counts them again: so many said, how long ago; how many sat there, as she counted the last of them */
  private declare count2: { n: number; t: number }; /** where he stood when they leaned on him */ private leanX = 0;
  /** whose need he is told of: when they are in at the door, the tree's */
  private get asks(): Sleepwalk { return this.run instanceof GroundWalk && this.inside > 1 && this.tree ? this.tree.run : this.run; }
  /** Dot flies beside him till he goes up into the tree with them */
  private declare dot: { x: number; y: number } | null;
  /** her number is true: so many are with him. One word after the other, slower and slower, and at five she falls asleep; from then on she counts in her sleep. One drops off (into the water, on to its leaf, round the stump): she says that too, and wonders */
  private declare tells: { n: number; /** s since she said it */ t: number; say: string; secs: number; /** she has fallen asleep once; she sleeps now */ slept: boolean; sleeps: boolean };
  /** s his thumb has done nothing. The lights lead first; only then comes the picture, and never both */ private declare still: number;
  /** everybody is in bed, and Dot too: he pulls himself up and lies down on the rim beside them: from where, on which side, s since */ private declare lies: { x: number; y: number; side: 1 | -1; t: number } | null;
  /** he has gone up with them: s since (-1: not); with how many she has asked already */
  private declare off: number; private declare asked: number; /** up there, and nobody found yet: s he has stood about */ private declare lone: number;
  /** the ground's rule, while one of them sleeps on his tummy */
  private get asleep(): GroundWalk | null { const r = this.run; return r instanceof GroundWalk && r.dozer ? r : null; }
  /** (his tummy goes up and down under it) */
  /** whose colour: in the tree they are the ones he found */
  private id(i: number): number { return this.tree?.ids[i] ?? i; }
  private get breath(): number { return this.asleep ? Math.sin(this.run.t * 2.4) * 3 : 0; }
  /** a child's flick is often two (secondFlick.ts): the second, so soon after the one that brought him, lets nobody fall. With nobody on him who would, he is out at once, as ever; and at a door a flick drops nobody */
  private hasty = false; private brought = -9; /* (when he made the flick that brought him; `flicked` itself is the last one, and the one that has just come would count anew for ever) */
  private tooSoon(host: PieceHost): boolean {
    const r = this.run, g = r.hangs && r.row.gaps[r.hangs.gap]; if (!g || r.row.doors?.includes(g.y) || host.t - this.brought >= (host.easy ? SOON : SECOND.wait)) return false;
    return r.over().some((w) => !w.nap && (w.dir > 0 ? w.x - g.x0 : g.x1 - w.x) / (g.x1 - g.x0) < BRIDGE.safe);
  }
  /** he hangs across: no thumb but a flick moves him */
  places(host: PieceHost): boolean {
    const r = this.run, p = host.player;
    // (Dot is in bed: a thumb, or a while, and up he comes, on to the rim)
    const e = r.eighth?.how === 'home' ? r.eighth.t : -1, N = r.row.nest; if (!this.lies && e > 0.7 && Math.abs(p.y - N.y) < 90 && (e > 3 || !!host.steer || p.ducking || p.vy < -60)) { r.leave(); this.lies = { x: p.x, y: p.y, side: p.x < N.x ? -1 : 1, t: 0 }; }
    if (this.lies) { const L = this.lies, u = Math.min(1, L.t / 0.6), k = u * u * (3 - 2 * u); p.x = L.x + (N.x + L.side * 58 - L.x) * k; p.y = L.y + (N.y - L.y) * k - Math.sin(Math.PI * u) * 46; p.vx = p.vy = 0; p.grounded = true; p.facing = -L.side as 1 | -1; return true; }
    if (r.hangs) {
      const g = r.row.gaps[r.hangs.gap], mid = (g.x0 + g.x1) / 2, under = () => this.row.boxes.concat(r.row.gaps.map((q) => ({ ...q, bottom: q.y }))).some((q) => q.y - g.y > 40 && q.y - g.y < 320 && mid > q.x0 && mid < q.x1), dir = host.steer ?? 0;
      if (!dir || dir !== this.came) this.came = 0;
      // (on the way out over the ground, and nobody anywhere near whom he could carry: a thumb that only stays where it is takes him on after a moment)
      else if (dir > 0 && this.run === this.land_ && r.hangs.t > HELD && !r.walkers.some((w) => w.how !== 'lost' && Math.abs(w.x - mid) < 400)) this.came = 0;
      const soon = this.tooSoon(host); if (soon && !p.grounded && p.vy < -60) { p.vy = 0; p.grounded = true; }
      // (a flick up springs him out of his own stretched arms, a whole floor: into the gap over him, or over the other one where it leans)
      if (!p.grounded && p.vy < -60 && r.hangs.t > 0.1) { this.asleep?.tip(dir); const door = !dir && !!r.row.doors?.includes(g.y) && r.turns(g.y).length > 0; r.leave(); this.done.up = true; if (door) { if (r.slipped) { r.slipped = false; host.slowMo(SLIP); sound.playSleepNote(16); } sound.playSleepNote(12, true); host.toss?.(PHYS.jumpV * LET, (mid - p.x) / 0.6); return false; } /* (a door: he lets go, and drops back into the same gap) */ sound.playSleepNote(12, true); if (!dir || this.row.tree) this.fling(host, r.row.gaps.indexOf(g), dir, PHYS.jumpV * SPRING, true); return false; }
      // (a push to one side, begun since he hangs there: a hop to the other gap on this floor)
      // (two thumbs: one leans, the other flicks up a moment later. With no gap on that side of this floor but one over it, the lean waits for the flick)
      if (!dir || this.came) this.leans = -1; else if (this.leans < 0) { this.leans = host.t; this.hasty = soon; } const mids = (up: boolean) => r.row.gaps.some((q) => { const d = ((q.x0 + q.x1) / 2 - mid) * dir; return d > 40 && d < 360 && (up ? g.y - q.y > 60 && g.y - q.y < 200 : q.y === g.y); });
      if (dir && !this.came && !soon && !(this.hasty && host.t - this.leans < MEANT) && r.hangs.t > 0.12 && !(host.t - this.leans < LEAN && !mids(false) && mids(true))) { this.asleep?.tip(dir); r.leave(); this.done.side = true; sound.playSleepNote(9, true); this.late = !mids(false) && mids(true) ? { from: r.row.gaps.indexOf(g), dir, t: host.t, left: p.jumpsLeft } : undefined; this.fling(host, r.row.gaps.indexOf(g), dir, PHYS.jumpV * HOP, false); return false; }
      if (p.ducking && r.hangs.t > 0.12 && under()) { r.drop(); this.done.down = true; sound.playSleepNote(0, true); p.vy = 120; p.grounded = false; return false; }
    }
    // (a child leans first: he has let go already, and now comes the flick. It takes him into the gap he leaned to, from wherever he is)
    const off = this.late; if (off) { if (r.hangs || host.t - off.t > LATE || host.steer === -off.dir) this.late = undefined; else if (host.t > off.t && !p.grounded && p.vy < -60 && p.jumpsLeft < off.left) { this.late = undefined; this.stood = false; sound.playSleepNote(12, true); this.fling(host, off.from, off.dir, PHYS.jumpV * SPRING, true, p); } else off.left = p.jumpsLeft; }
    if (this.fly) { if (p.grounded || (host.steer === -Math.sign(this.fly) && host.steer !== this.flew)) this.fly = 0; else p.vx = this.fly; }
    // (his claws hold at a bough's end: he does not run off it. A leap takes him over)
    if (!r.hangs && p.grounded) for (const e of this.row.ends ?? []) if (Math.abs(p.y - e.y) < 8 && (p.x - e.x) * e.dir > -16 && (p.x - e.x) * e.dir < 12) { p.x = e.x - 16 * e.dir; if (p.vx * e.dir > 0) p.vx = 0; }
    // (he stands under a gap and flicks straight up: a whole floor, as from bridge to bridge)
    const T = r.row.tree ? r.row : this.tree?.run.row, flick = this.stood && !p.grounded && p.vy < -60 && !host.steer, up = T && flick ? this.over(p, T) : undefined;
    // (and under the bough with the leaves the same: up on to it)
    if (flick && !up && this.root.ground?.leaves?.some((l) => p.y - l.y > 60 && p.y - l.y < 200 && Math.abs(p.x - l.x) < 86)) host.toss?.(PHYS.jumpV * 1.12, 0); this.stood = p.grounded && !r.hangs; if (up) host.toss?.(PHYS.jumpV * SPRING, ((up.x0 + up.x1) / 2 - p.x) / 0.7);
    if (!r.hangs) {
      // (out over the ground again: there the others are)
      const L = this.land_, t = this.tree; if (L && t && r === t.run && p.x > t.run.row.tree!.x1 + 60 && p.y > L.row.ground!.home.y - 130) { this.run = L; return this.places(host); }
      const k = r.into(p), z = k < 0 && r === L && t ? t.run : null, j = z ? z.into(p) : -1;
      // (up into the tree: there whom he has brought are)
      if (z && j >= 0) { this.run = z; if (t!.n) this.off = 0; z.take(j, p); this.brought = host.t - (host.flicked ?? 9); this.fly = 0; this.came = host.steer ?? 0; sound.playSleepNote(-5, true); return this.places(host); }
      if (k < 0) return false; r.take(k, p); this.brought = host.t - (host.flicked ?? 9); this.fly = 0; this.came = host.steer ?? 0; sound.playSleepNote(-5, true); }
    const h = r.hangs!, g = r.row.gaps[h.gap], u = Math.min(1, h.t / BRIDGE.take), mid = (g.x0 + g.x1) / 2;
    p.x = h.from.x + (mid - h.from.x) * u; p.y = h.from.y + (g.y + 6 - h.from.y) * u; p.vx = 0; p.vy = 0; p.grounded = true;
    return true;
  }
  /** the gap straight over him, one floor up */
  private over(p: { x: number; y: number }, row = this.row): Gap | undefined { return row.gaps.find((g) => p.y - g.y > 40 && p.y - g.y < 200 && p.x > g.x0 - 6 && p.x < g.x1 + 6); }
  /** off he goes: straight into the next gap that way, on this floor or the one above, if there is one there; else as far as it carries him */
  private fling(host: PieceHost, from: number, dir: number, v: number, up: boolean, /** he is not in the gap any more, but here */ at?: { x: number; y: number }) {
    const G = this.row.gaps, g = G[from], x = (q: Gap) => (q.x0 + q.x1) / 2, to = dir ? G.filter((q) => (x(q) - x(g)) * dir > 40 && (x(q) - x(g)) * dir < 360 && (up ? g.y - q.y > 60 && g.y - q.y < 200 : q.y === g.y)).sort((a, b) => Math.abs(x(a) - x(g)) - Math.abs(x(b) - x(g)))[0] : undefined;
    const y0 = at?.y ?? g.y, x0 = at?.x ?? x(g); if (at && to) v = Math.min(v, Math.sqrt(2 * PHYS.gravUp * Math.max(60, (v * v) / (2 * PHYS.gravUp) - (g.y - y0))));
    const high = (v * v) / (2 * PHYS.gravUp), t = to ? v / PHYS.gravUp + Math.sqrt((2 * Math.max(1, high - (y0 - to.y) + 10)) / PHYS.gravDown) : 0; this.fly = to ? (x(to) - x0) / t : 0; this.flew = dir; host.toss?.(v, to ? this.fly : dir * PHYS.maxRun);
  }
  /** the petals that come down on to him (SleepRow.gifts): which half, which gap, where to, since when (s; -1: not yet) */
  private readonly gifts: Array<{ c: Collectible; up: boolean; gap: number; y: number; t: number; /** he hung under it a step ago */ his?: boolean }> = [];
  private give(dt: number, host: PieceHost) {
    for (const g of this.gifts) {
      if (g.c.collected) continue; const r = g.up ? this.tree?.run : this.land_, his = g.his, here = r === this.run && r?.hangs?.gap === g.gap; g.his = here;
      // (he springs off as it comes down on him: then he springs through it, and has it)
      if (g.t >= 0 && his && !here) { g.c.collected = true; host.petal?.(g.c.x, g.c.y); continue; }
      if (g.t < 0) { if (r !== this.run || r?.hangs?.gap !== g.gap || !r.allOver(g.gap, true)) continue; g.t = 0; g.c.hidden = undefined; }
      if (g.t < GIFT.secs) { g.t = Math.min(GIFT.secs, g.t + dt); const u = g.t / GIFT.secs; g.c.y = g.y - GIFT.from * (1 - u * (2 - u)); }
      // (while he hangs the engine picks up nothing for him; is he gone before it is down, it hangs there as any petal does)
      else if (r === this.run && r?.hangs?.gap === g.gap && r.allOver(g.gap)) { g.c.collected = true; host.petal?.(g.c.x, g.c.y); }
    }
  }
  step(dt: number, host: PieceHost) {
    this.give(dt, host);
    const p = host.player; if (this.lies) this.lies.t += dt; this.still = host.steer || p.ducking || p.climbing || (!p.grounded && !this.run.hangs) || Math.abs(p.vx) > WALK.still ? 0 : this.still + dt;
    // (while they cross him he already sees where they go next)
    // (the whole width of the tree, and what is over him: that is where they go next)
    const T = this.tree?.run.row ?? this.row, high = !!this.root.ground && p.y < this.root.ground.home.y - 130, t = T.tree && p.x < T.tree.x1 + (!this.root.ground ? 1e6 : high ? 170 : this.inside >= 0 ? 40 : -10) ? T.tree : undefined, near = (T.ends ?? []).filter((e) => p.y - e.y < 190 && e.y - p.y < 60 && Math.abs(e.x - (t ? (t.x0 + t.x1) / 2 : 0)) < 420).map((e) => e.x + e.dir * 14); const wide = host.view.w > host.view.h, half = Math.max(0, host.view.w / 2 - 62), cx = t ? (t.x0 + t.x1) / 2 : 0;
    // (sideways: the tree in the middle, and as big as the height allows: his floor and the one over it)
    if (t && wide) host.frame({ x0: Math.min(cx - half, p.x - 40), x1: Math.max(cx + half, p.x + 40), ...(high && this.land_ && !this.land_.found ? { y0: p.y - 100, y1: p.y + 190 } : { y0: p.y - 215, y1: p.y + 80 }) });
    else if (t) host.frame({ x0: Math.min(t.x0, p.x - 40, ...near), x1: Math.max(t.x1, p.x + 40, ...near), ...(high && this.land_ && !this.land_.found ? { y0: p.y - 130, y1: p.y + 300 } : { y0: p.y - 330, y1: p.y + 100 }) }); // (on his way down he sees what is under him)
    const h = this.run.hangs; if (h && !t && this.root.ground) { const g = this.row.gaps[h.gap]; host.frame({ x0: g.x0 - 250, x1: g.x1 + 250, y0: g.y - 260, y1: g.y + 140 }); }
    // (at the start: their door, and the empty places before it)
    if (this.run instanceof GroundWalk && !h && !this.run.found && this.root.ground && p.x < this.root.ground.home.x + 250) host.frame({ x0: this.root.ground.home.x - 130, x1: this.root.ground.home.x + 300, y0: p.y - 300, y1: p.y + 110 });
    if (h && !t && !this.root.ground) { const g = this.row.gaps[h.gap], on = this.row.gaps.filter((q) => q !== g && Math.abs(q.y - g.y) < 20 && q.x0 > g.x0).sort((a, b) => a.x0 - b.x0)[0]; if (on) host.frame({ x0: g.x0 - 70, x1: on.x1 + 30, y0: g.y - 220, y1: g.y + 90 }); }
    if (this.sung >= 0) { const was = this.sung; this.sung += dt; BEAT.forEach((b, i) => { if (b >= was && b < this.sung) sound.playSleepNote(END[i]); }); }
    if (this.land_) this.door(this.land_, dt, host); if (this.land_) this.beside(dt, host);
    // (the half he is not in goes on by itself)
    if (this.land_ && this.tree) (this.run === this.land_ ? this.tree.run : this.land_).step(dt, p);
    if (this.row.ground) { const near = this.run.walkers.find((w) => w.how === 'lost' && w.turn > 0 && Math.abs(w.x - p.x) < 60); if (near && !this.run.hangs && p.grounded && Math.abs(p.vx) < WALK.still) p.facing = near.x < p.x ? -1 : 1; }
    // (they pile up against his belly: he turns to them, whichever way he stood)
    const P = this.run.piles.find((q) => !q.nose); if (P && !this.run.hangs && p.grounded && Math.abs(p.vx) < WALK.still && Math.abs(p.x - P.who[0].x) < 60) p.facing = P.who[0].x < p.x ? -1 : 1;
    for (const a of this.after) { a.t -= dt; if (a.t <= 0) sound.playSleepNote(a.semi); } this.after = this.after.filter((a) => a.t > 0);
    // (somebody waits, and he is not on his way: they mumble in their sleep)
    this.mumble = this.asks.idle > SIGN ? this.mumble - dt : 0; if (this.asks.idle > SIGN && this.mumble <= 0) { this.mumble = 2; sound.playSleepNote(-8, true); }
    for (const l of this.lights) l.t += dt; this.lights = this.lights.filter((l) => l.t < l.secs); this.spark = Math.max(0, this.spark - dt);
    if (this.asks.idle > SIGN && this.still < LEAD && !this.spark) { const q = this.asks.want(p); if (q) { this.spark = 0.2; const y = p.y - 34, ty = q.y - 6; this.lights.push({ x: p.x, y, tx: q.x, ty, t: 0, secs: Math.max(0.5, Math.min(2, Math.hypot(q.x - p.x, ty - y) / 230)) }); } }
    for (const e of this.run.step(dt, p)) {
      if (e.what === 'on') sound.playSleepNote(this.row.ground ? SONG[e.n! % SONG.length] : this.note(this.run.walkers[e.who!]));
      else if (e.what === 'bump' && e.n === 4) { sound.playSleepNote(-5); this.after.push({ t: 0.5, semi: 0 }); }
      else if (e.what === 'bump' && e.n === 3) { sound.playSleepNote(-5); this.after.push({ t: 0.75, semi: 0 }); }
      else if (e.what === 'bump' && this.run.hangs === null && !e.n && (this.row.ends ?? []).some((q) => Math.abs(q.y - p.y) < 20 && Math.abs(q.x - p.x) < 60)) { this.done.wall = true; this.bumps = 0; sound.playSleepNote(BUMP[0]); }
      else if (e.what === 'bump') { this.bumps = e.n ? this.bumps + 1 : 0; sound.playSleepNote(BUMP[Math.min(3, this.bumps)]); }
      else if (e.what === 'home') { if (!this.row.ground && this.run.walkers[e.who!].den >= 0) sound.playSleepNote(SONG[(e.n! - 1) % SONG.length]); }
      else if (e.what === 'eighth') this.sung = 0;
      else if (e.what === 'yawns') { sound.playSleepNote(4, true); this.after.push({ t: 0.5, semi: -3 }); }
      else if (e.what === 'dozes') { sound.playSleepNote(0, true); this.after.push({ t: 0.7, semi: -5 }, { t: 1.4, semi: -8 }); }
      else if (e.what === 'sits') sound.playSleepNote(-8, true);
      else if (e.what === 'falls') sound.playSleepNote(-12, true);
    }
  }
  /** its note over him: by its place in its bunch as they come, not by who it is, so that the line is right in any order. Three are the first line, four the second */
  private note(w: Walker): number {
    if (w.den < 0) return 0; const own = this.run.walkers.filter((m) => m.den === w.den && m !== w), before = own.filter((m) => m.how !== 'home' && m.rung === w.rung && (m.across >= w.rung || (m.how === 'walks' && this.run.over().includes(m) && ((m.x - w.x) * w.dir > 0 || (m.x === w.x && this.run.walkers.indexOf(m) < this.run.walkers.indexOf(w)))))).length;
    return w.den === 0 && own.length <= 2 ? SONG[Math.min(2, before)] : SONG[3 + Math.min(3, before)];
  }
  respawn(host: PieceHost) { this.lights = []; this.sung = -1; this.run = this.fresh(host.easy); }
  ends(): boolean { return this.run.done && (!this.row.ground || (this.count2.n === this.run.home && this.count2.t > 1.6)) && this.run.walkers.every((w) => w.how !== 'home' || w.t > (this.row.last ? 2.6 : 2.2)) && (this.sung < 0 || this.sung > BEAT[BEAT.length - 1] + 0.8) && (this.lies ? this.lies.t > 3 : !this.row.last || this.run.eighth!.t > 4.5); }

  drawHero(c: G, host: PieceHost): boolean {
    const h = this.run.hangs, P = this.run.piles.find((q) => !q.nose), p = host.player;
    // (a wall: he bends over them, and his tummy gives)
    if (this.lies) { this.rim(c, host.t); return true; }
    // (one step short of a gap he helps nobody: no arms out, he looks down into it)
    if (!h && !P && p.grounded && !p.climbing && Math.abs(p.vx) < WALK.still) { const G = this.gapBy(p); if (G) { const side = G > p.x ? 1 : -1; stayAwake(host.t); c.save(); dot(c, p.x, p.y + 1, 30, 'rgba(60,60,75,.45)', 6); c.translate(p.x - side * 6, p.y); c.rotate(side * 0.3); c.scale(1.03, 0.95); c.translate(-p.x, -p.y); drawHeroSloth(c, { ...p, facing: side, edgeSide: 0, teeter: 0, drawDx: 0, noShadow: true }, host.t); c.restore(); return true; } }
    if (!h && this.run instanceof GroundWalk && this.run.rolls) { this.roll(c, p, this.run); return true; }
    if (!h) { if (!P || !p.grounded || Math.abs(p.vx) > WALK.still || Math.abs(p.x - P.who[0].x) > 60) return false; const u = Math.min(1, P.who[0].turn / 0.25), q = 0.06 * Math.sin(this.run.shook * 30) * (this.run.shook > 0 ? 1 : 0); c.save(); dot(c, p.x, p.y + 1, 32, 'rgba(60,60,75,.45)', 6); c.translate(p.x, p.y); c.rotate(p.facing * 0.2 * u); c.scale(1 + q, 1 - q); c.translate(-p.x, -p.y); drawHeroSloth(c, { ...p, noShadow: true }, host.t); c.restore(); return true; }
    const g = this.run.row.gaps[h.gap], on = this.run.over(), u = Math.min(1, h.t / BRIDGE.take);
    /** his belly's line, and a foot's dent in it under each who stands on him */
    const y = (x: number) => belly(g, h.s, x) + this.breath * 4 * Math.max(0, ((x - g.x0) * (g.x1 - x)) / (g.x1 - g.x0) ** 2) + on.reduce((s, w) => s + BRIDGE.dent * Math.max(0, 1 - Math.abs(w.x - x) / 16), 0) + (this.run.piles.some((q) => q.nose) ? Math.sin(this.run.t * 46) * 1.6 : 0);
    if (this.painted) { const nose = this.run.piles.some((q) => q.nose), last = on[on.length - 1]; drawHammock(c, g.x0, g.x1, g.y, y, u, nose ? 'gasp' : this.asleep ? 'smile' : !on.length ? 'soft' : on.length >= 3 ? 'look' : 'oh', on.length >= 3 ? 1 : 0, last ? 0.12 * Math.max(-1, Math.min(1, (g.x1 - last.x) / 116)) : 0); return true; }
    const mid = (g.x0 + g.x1) / 2, a = mid + (g.x0 + 22 - mid) * u, b = mid + (g.x1 - 22 - mid) * u;
    c.save(); c.lineCap = 'round'; c.lineJoin = 'round';
    // his arms and legs, to the two edges
    c.strokeStyle = DARK; c.lineWidth = 11; for (const [x, to] of [[a + 4, g.x0 - 5], [b - 4, g.x1 + 5]] as const) { c.beginPath(); c.moveTo(x, y(x) + 14); c.quadraticCurveTo((x + to) / 2, g.y + 8, mid + (to - mid) * u, g.y + 1); c.stroke(); }
    for (const x of [g.x0 - 6, g.x1 + 6]) for (const k of [-4, 0, 4]) { c.strokeStyle = INK; c.lineWidth = 2.5; c.beginPath(); c.moveTo(x + k, g.y - 3); c.lineTo(x + k * 1.3, g.y + 5); c.stroke(); }
    const line = (dy: number, w: number, col: string, x0: number, x1: number) => { c.strokeStyle = col; c.lineWidth = w; c.beginPath(); for (let x = x0; x <= x1; x += 4) if (x === x0) c.moveTo(x, y(x) + dy); else c.lineTo(x, y(x) + dy); c.stroke(); };
    line(16, 32, FUR, a, b); line(8, 15, PALE, a + 8, b - 8);
    // his head, back over the edge he looks along, eyes wide: they go with whoever is on him; three or more, and he holds his breath
    const x = b - 2, hy = y(x) + 20, look = on.length ? on[on.length - 1].x - x : 30, ex = this.run.piles.some((q) => q.nose) ? Math.sign(Math.sin(this.run.t * 9)) * 3 : Math.max(-3, Math.min(3, look / 12)), full = on.length >= 3, nose = this.run.piles.some((q) => q.nose); // (two bunches nose to nose on him: his cheeks are full, his eyes go from one to the other, he shakes)
    dot(c, x, hy, 19, FUR); dot(c, x - 1, hy + 1, 15, PALE, 13); for (const k of [-7, 6]) { dot(c, x + k, hy, 6.5, DARK, 7.5); dot(c, x + k, hy - 1, 4.6, '#fff'); dot(c, x + k + ex, hy - 2, 2.3, INK); }
    if (full) { const k = nose ? 7.5 : 5; dot(c, x - 13, hy + 7, k, '#e79a8a'); dot(c, x + 12, hy + 7, k, '#e79a8a'); } dot(c, x, hy + 9, full ? 2 : 3.2, INK, full ? 2 : 2.4);
    c.restore(); return true;
  }
  /** the edge of a gap he stands right beside, with nobody in it (x of its middle; 0: none) */
  private gapBy(p: { x: number; y: number }): number { const g = [...this.row.gaps, ...(this.tree && this.tree.run !== this.run ? this.tree.run.row.gaps : [])].find((q) => Math.abs(q.y - p.y) < 6 && p.x > q.x0 - 30 && p.x < q.x1 + 30); return g ? (g.x0 + g.x1) / 2 : 0; }
  /** in gray: he hangs over the rim of their bed, one arm among them; a great yawn, and he sleeps too */
  private rim(c: G, t: number) {
    const L = this.lies!, N = this.run.row.nest, u = Math.min(1, L.t / 0.6), s = L.side, x = L.x + (N.x + s * 58 - L.x) * u, y = (L.y + (N.y - L.y) * u) - Math.sin(Math.PI * u) * 46, yawn = Math.max(0, Math.min(1, Math.min(L.t - 0.8, 2.1 - L.t) * 3)), b = L.t > 2.1 ? Math.sin(t * 2.2) * 1.5 : 0;
    if (this.painted) { c.save(); if (L.t < 2.1) drawYawn(c, x, y, L.t < 0.8 ? 0 : Math.min(4, Math.floor((L.t - 0.8) / 0.26))); else drawCurled(c, x - s * 17 * Math.min(1, (L.t - 2.1) * 5), y + 1, -s as 1 | -1, 1 + Math.sin(t * 2.2) * 0.02 - 0.12 * Math.max(0, 1 - (L.t - 2.1) * 5)); this.snore(c, L.t, t, x - s * 14 + s * 20, y - 62); c.restore(); return; }
    c.save(); c.lineCap = 'round'; c.strokeStyle = DARK; c.lineWidth = 11; c.beginPath(); c.moveTo(x + s * 8, y - 18); c.quadraticCurveTo(x + s * 22, y - 8, x + s * 14, y - 3); c.stroke(); dot(c, x + s * 2, y - 30 + b, 23, FUR, 25); dot(c, x - s * 5, y - 27 + b, 13, PALE, 16);
    c.beginPath(); c.moveTo(x - s * 6, y - 44 + b); c.quadraticCurveTo(x - s * 24, y - 50, x - s * 30, y - 30); c.stroke(); const hx = x - s * 14, hy = y - 60 + b - yawn * 5; dot(c, hx, hy, 19, FUR); dot(c, hx - s, hy + 1, 15, PALE, 13); for (const k of [-7, 7]) { dot(c, hx + k, hy - 1, 6, DARK, 7); c.strokeStyle = INK; c.lineWidth = 2; c.beginPath(); c.arc(hx + k, hy - 2, 3.4, 0.2, Math.PI - 0.2); c.stroke(); }
    dot(c, hx, hy + 6, 2.4, INK, 1.8); if (yawn > 0) dot(c, hx - s, hy + 11, 4 + 2 * yawn, '#7b3b34', 1.5 + 6 * yawn);
    this.snore(c, L.t, t, hx + s * 20, hy - 18); c.restore();
  }
  /** his own z, once he sleeps on the rim */
  private snore(c: G, since: number, t: number, x: number, y: number) { if (since <= 2.1) return; const z = (t * 0.7) % 1; c.fillStyle = this.root.painted ? MOON : INK; c.globalAlpha = 1 - z; c.font = `bold ${Math.round(15 + z * 9)}px ${FONT_READ}`; c.textAlign = 'center'; c.fillText('z', x + z * 8, y - z * 20); c.globalAlpha = 1; }
  draw(c: G, layer: PieceLayer, host: PieceHost) {
    const r = this.run, ground = this.land_, own = this.painted; this.himX = host.player.x; this.view = host.view;
    // (behind the ground: the trunk, and the pond)
    if (layer === 'under') { if (own) { const row = this.root.ground?.up ?? this.root; drawTrunk(c, row, host.view); for (const w of this.root.ground?.water ?? []) drawPond(c, w.x0, w.x1, w.y, host.t); } return; }
    // (what is said is read over the dark of the night)
    if (layer === 'glow') { if (own) { c.save(); c.translate(-host.view.x, -host.view.y); this.said(c, host); this.sayings(c, host); c.restore(); } return; }
    if (layer === 'world') {
      if (own) drawTree(c, this.root.ground?.up ?? this.root, host.view, [host.player, ...r.walkers]);
      if (ground) this.land(c, host, ground);
      const row = this.root.ground?.up ?? (this.root.ground ? null : this.root); if (!row) return; const { nest, dens } = row, R = this.tree?.run ?? r;
      if (!own) for (const d of dens) if (!row.meets?.includes(d.y)) { dot(c, d.x, d.y - 24, 30, '#3a3a42', 34); }
      // (their way up: pegs in the bark, as small as they are. No vine: he caught hold of it whenever he leapt by)
      if (!own) for (const l of row.ladders ?? []) for (const q of stepsOf(l)) dot(c, q.x, q.y, 7, '#8a7358', 2.6);
      if (own) drawNest(c, nest.x, nest.y); else { c.strokeStyle = '#6b5a48'; c.lineWidth = 9; c.beginPath(); c.arc(nest.x, nest.y - 26, 46, 0.15, Math.PI - 0.15); c.stroke(); }
      // (their prints: out of the nest, and over the edge on either side)
      if (this.root.ground) { c.fillStyle = own ? PRINT : 'rgba(70,70,84,.55)'; const on = row.boxes.find((b) => b.y === nest.y && nest.x > b.x0 && nest.x < b.x1)!; for (const d of [-1, 1]) for (let x = d < 0 ? on.x0 : on.x1, n = 0; n < 3; n++) for (const [a, b] of [[0, 4], [5, 9]]) { c.beginPath(); c.ellipse(x - d * (2 + a + n * 13), nest.y + b, 3.6, 2, 0, 0, 7); c.fill(); } }
      // (as many hollows in it as there are of them, empty from the start)
      const slot = (i: number) => [nest.x - 30 + (i % 4) * 20, nest.y - 20 - Math.floor(i / 4) * 15] as const, many = row.dens.reduce((n, d) => n + d.n, 0) + (row.late ?? 0); if (!own) for (let i = 0; i < many; i++) this.hollow(c, ...slot(i));
      if (!own) R.walkers.forEach((w, i) => { if (w.how === 'home' && w.den >= 0) this.head(c, ...slot(i), this.id(i), 0); });
      // (in the nest, not on it: those behind first, then those in front, then its rim)
      else { R.walkers.map((w, i) => ({ w, k: i < 7 ? i : 6, id: this.id(i) })).filter(({ w }) => w.how === 'home' && w.den >= 0).sort((a, b) => +(b.k >= 4) - +(a.k >= 4)).forEach(({ k, id }) => { const q = bedOf(k); drawFace(c, id, nest.x + q.x, nest.y + q.y, k % 2 ? -1 : 1); }); drawNestFront(c, nest.x, nest.y); }
      // (the last to bed is Dot: she lies on top of them all, and says it in her sleep)
      if (R.eighth?.how === 'home') { this.bird(c, nest.x, nest.y - 56, 1, 0, false); if (!own) this.said(c, host); }
      return;
    }
    const all = (q: Sleepwalk) => q.walkers.forEach((w, i) => { if (w.den < 0) { if (w.how !== 'home') this.bird(c, w.x, w.y, w.dir, w.way, true, w.teeters ? w.edge : 0); } else if (w.how !== 'home' && !(w.how === 'lost' && w.edge < 0) && !(q instanceof GroundWalk && w === q.rolls) && (w.how !== 'in' || w.slot !== undefined || q.row.dens[w.den].waits)) { const k = w.how === 'in' && w.slot === undefined ? q.walkers.filter((m) => m.den === w.den).indexOf(w) : 0; /* (in their door the first stands, and the others' heads are behind it: all of them are to be seen) */ if (own && w.how === 'in' && w.slot === undefined) { if (k) return; const B = q.walkers.map((m, j) => ({ m, j })).filter(({ m }) => m.den === w.den), id = (j: number) => (q === this.tree?.run ? this.id(j) : j); for (const n of [3, 1, 2]) if (B[n]) drawSleeper(c, id(B[n].j), 's', w.x + [0, -17, 17, 0][n], w.y - [0, 21, 21, 46][n], n === 1 ? -1 : 1, 0.92); /* (whole, one behind the other: nobody ends in the air) */ } if (k) this.head(c, w.x + [0, -15, 15, 0][k % 4], w.y - [0, 38, 38, 48][k % 4], q === this.tree?.run ? this.id(i) : i, 0); else { const back = this.looksBack(w); if (back) { c.save(); c.translate(w.x, 0); c.scale(-1, 1); c.translate(-w.x, 0); } this.little(c, w, q === this.tree?.run ? this.id(i) : i, host.t); if (back) { c.restore(); if (this.place(w) === 0) this.wonder(c, w.x - 34, w.y - 52, host.t); } } } }); all(r); if (this.tree && r !== this.tree.run && this.inside > 1) all(this.tree.run); if (this.land_ && r !== this.land_) all(this.land_);
    for (const l of this.root.ground?.leaves ?? []) if (own) drawThing(c, 'bush', l.x, l.y + 3, 1.08); else for (let k = -2; k <= 2; k++) dot(c, l.x + k * 21, l.y - 66 + Math.abs(k) * 5, 17, k % 2 ? '#7f9a78' : '#6c8a68', 34);
    if (!own) this.sayings(c, host);
    // (asleep on their pegs: a z, which grows; and the moment it is their turn, none)
    // (never where somebody has a word over it already)
    const word = r.idle > SIGN || r.stirs.length > 0; r.walkers.forEach((w) => { if (!w.nap || (own && word) || r.walkers.some((m) => m.den === w.den && m.how === 'climbs' && m.y < w.y)) return; const u = (host.t * 0.7) % 1; c.fillStyle = own ? MOON : INK; c.globalAlpha = 1 - u; c.font = `bold ${Math.round(13 + u * 9)}px ${FONT_READ}`; c.textAlign = 'center'; c.fillText('z', w.x + (this.beside_.get(w) ?? 0) + 16 + u * 10, w.y - 40 - u * 22); c.globalAlpha = 1; });
  }
  /** what stands on the land: their door, their prints, the stone and the stump, the water; who is home already */
  private land(c: G, host: PieceHost, r: GroundWalk) {
    const { home, strays, water } = r.row.ground!, own = this.painted;
    // (the wall at the end is a tree)
    if (own) for (const b of r.row.boxes) if (b.y < home.y - 200 && b.bottom > home.y && b.x1 - b.x0 < 60 && b.x0 > home.x + 900) drawTall(c, b.x0 - 4, home.y + 6, host.view);
    if (!own) for (const w of water ?? []) { c.fillStyle = '#8fb6cf'; c.fillRect(w.x0, w.y, w.x1 - w.x0, 500); c.fillStyle = '#c4dbe8'; c.fillRect(w.x0, w.y, w.x1 - w.x0, 4); }
    const T = this.root.ground!.up?.tree, door = own && T ? Math.min(home.x - 70, T.x1 - 54) : home.x - 70; if (own) drawThing(c, 'knot', door, home.y + 2, 1.06); else dot(c, home.x - 70, home.y - 46, 50, '#3a3a42', 52);
    // (their prints: from the door on, over the edges, and at two places off the path)
    c.fillStyle = own ? PRINT : 'rgba(70,70,84,.55)'; const print = (x: number, y: number) => { if (r.row.boxes.some((b) => b.y === y && x > b.x0 + 8 && x < b.x1 - 8)) { c.beginPath(); c.ellipse(x, y + 5, 4.5, 2.4, 0, 0, 7); c.fill(); c.beginPath(); c.ellipse(x + 9, y + 9, 4.5, 2.4, 0, 0, 7); c.fill(); } };
    for (let x = home.x; x < Math.max(...strays.map((s) => s.x)) - 20; x += 34) print(x, home.y); for (const s of strays) if (s.y !== home.y) for (let k = 0; k < 4; k++) print(s.x - 110 + k * 24, s.y);
    for (const [i, s] of strays.entries()) {
      if (s.does === 'butts' && own) drawThing(c, 'post', s.x + 27, s.y + 2, 0.92);
      else if (s.does === 'butts') { dot(c, s.x + 26, s.y - 28, 17, '#8d8d98', 30); dot(c, s.x + 22, s.y - 36, 8, '#a3a3ad', 14); }
      if (s.does === 'rounds') { r.walkers.forEach((w, k) => { if (w.how === 'lost' && w.edge < 0 && !w.turn && Math.abs(w.x - s.x) <= s.r! + 1) this.little(c, w, k, host.t); }); if (!strays.slice(i + 1).some((q) => q.does === 'rounds' && q.x === s.x)) { const h = s.tall ?? 46; if (own) { c.save(); c.translate(s.x, s.y); c.scale(1, h / 34.5); drawThing(c, 'stump', 0, 1); c.restore(); } else { c.fillStyle = '#7b6a5a'; c.fillRect(s.x - 30, s.y - h, 60, h); dot(c, s.x, s.y - h + 3, 30, '#a08c78', 8); } } }
    }
    // (seven places at their door; and whoever has gone in at it is gone)
    if (own) c.globalAlpha = 0.3; for (let i = 0; i < strays.length; i++) this.hollow(c, home.x + 26 * i, home.y - 12); c.globalAlpha = 1;
    const near = r.walkers.map((w, i) => ({ w, i })).filter(({ w }) => w.how === 'home').sort((a, b) => a.w.x - b.w.x), p = host.player;
    near.forEach(({ w, i }, k) => {
      // (the quiet place: he stands still, and one after another they lean on him)
      const m = Math.max(0, Math.min(1, (r.rest - 1 - 0.3 * k) / 0.5)), side = k % 2 ? 1 : -1, x = this.leanX + side * (22 + 17 * Math.floor(k / 2)), at = w.x + (x - w.x) * m;
      if (this.inside >= 0) { const u = Math.min(this.inside - k * IN[0], w.t) / IN[1]; if (u >= 1) return; /* (one who comes later goes in as it gets there) */ const e = Math.max(0, u); c.globalAlpha = 1 - e * e; if (own) drawSleeper(c, i, 'a', at + (door - at) * e, w.y - Math.abs(Math.sin(u * 14)) * 3, -1); else this.head(c, at + (home.x - 70 - at) * e, w.y - 12 - 12 * e, i, -1); c.globalAlpha = 1; return; }
      if (m > 0) { c.save(); c.translate(at, w.y); c.rotate(-side * 0.3 * m); if (own) { drawSleeper(c, i, 's', 0, 0, -side); c.restore(); return; } dot(c, 0, -11, 9.5, TINT[i % TINT.length], 9 + 3 * m); this.head(c, 0, -12 - 13 * m, i, -side); c.restore(); } else if (own) drawSleeper(c, i, 's', w.x, w.y, k % 2 ? 1 : -1); else this.head(c, w.x, w.y - 12, i, 0);
    });
    // (and when all of them do, a firefly sits down on his nose)
    if (near.length && this.inside < 0 && r.rest > 1.8 + 0.3 * near.length) { const u = Math.min(1, (r.rest - 1.8 - 0.3 * near.length) / 1.2), x = p.x + p.facing * 12 + Math.cos(u * 5) * 60 * (1 - u), y = p.y - 44 - 70 * (1 - u); dot(c, x, y, 8, 'rgba(246,216,96,.45)'); dot(c, x, y, 3.6, '#f0c020'); }
  }
  /** an empty place, as big as one of them */
  private hollow(c: G, x: number, y: number) { dot(c, x, y + 2, 10, 'rgba(120,110,100,.28)', 9); }
  /** the last thing that is said: Dot's, in bed, asleep */
  private said(c: G, host: PieceHost) {
    const R = this.tree?.run ?? this.run, N = R.row.nest; if (R.eighth?.how !== 'home' || R.eighth.t <= WALK.settled) return; const say = 'I was counting them.'; if (this.painted && drawSpeech(c, say, N.x, N.y - 98, host.view)) return;
    c.font = `bold 21px ${FONT_READ}`; c.textAlign = 'center'; const wide = c.measureText(say).width; c.fillStyle = '#fffdf4'; c.fillRect(N.x - wide / 2 - 12, N.y - 128, wide + 24, 34); c.fillStyle = INK; c.fillText(say, N.x, N.y - 104);
  }
  /** Dot's count, "mm?", and all that shows him the way */
  private sayings(c: G, host: PieceHost) {
    const r = this.run; if (this.dot) this.count(c, this.dot, host.t, host);
    // (a row he has touched: "mm?")
    for (const q of r.stirs) { const row = r.walkers.filter((w) => w.den === q.den), x = row.reduce((n, w) => n + w.x, 0) / row.length, y = row[0].y - 62, u = Math.min(1, q.t * 6); if (this.painted && drawSpeech(c, 'mm?', x, y + 8, host.view, { murmur: true, open: u })) continue; c.save(); c.translate(x, y); c.scale(u, u); c.fillStyle = '#fffdf4'; c.beginPath(); c.ellipse(0, 0, 27, 15, 0, 0, 7); c.fill(); dot(c, -8, 18, 4, '#fffdf4'); c.fillStyle = INK; c.font = `bold 18px ${FONT_READ}`; c.textAlign = 'center'; c.fillText('mm?', 0, 6); c.restore(); }
    this.sign(c, host);
  }
  /** what happens at their door: she counts them again, they go in when he goes on in under the tree, and it is made ready with whom he has brought (one more, brought later: anew) */
  private door(r: GroundWalk, dt: number, host: PieceHost) {
    const q = this.count2, home = r.row.ground!.home, p = host.player; q.t += dt; if (Math.abs(p.vx) < WALK.still && r.rest > 0) this.leanX = p.x; if (q.n < r.home && q.t > WORD) { q.n++; q.t = 0; sound.playSleepNote(SONG[(q.n - 1) % SONG.length]); }
    const T = this.tree; if (!T || (this.inside < 0 && (!r.ready || p.x > home.x - 45 || Math.abs(p.y - home.y) > 60))) return; this.inside = Math.max(0, this.inside) + dt;
    // (once they have set out up there it stays as it is: whom he brings later sits down in the bed at the end, as the fireflies bring it)
    if (r.ready && this.run === r && T.n !== r.found && T.run.walkers.every((w) => w.how === 'in')) this.tree = { ...r.upstairs(), n: r.found };
  }
  /** Dot beside him, and what she says */
  private beside(dt: number, host: PieceHost) {
    const r = this.land_!, p = host.player, q = this.tells, first = this.run !== r && !this.tree!.n; q.t += dt; /* (nothing is said under the level's own card: she waits till it is gone) */ const card = typeof document !== 'undefined' && document.documentElement?.dataset?.hudCard === '1';
    if (this.run === r) this.off = -1; else if (this.off >= 0) this.off += dt;
    this.lone = first && !card && !p.climbing && Math.abs(p.vx) < WALK.still ? this.lone + dt : 0;
    // (he has gone up with them: if somebody is out there still she asks, once; then she flies ahead to her own bough, and nobody sees her any more)
    if (this.off > 3.6 || (this.off < 0 && !first && this.run !== r)) { this.dot = null; return; }
    const d = (this.dot ??= { x: p.x - 60, y: p.y - 120 }), k = Math.min(1, dt * 7), at = this.off > 2.3 && this.tree!.run.row.last ? this.tree!.run.row.last : this.spot && host.t - this.spot.t < 0.2 ? { x: this.spot.x, y: this.spot.y - Math.sin(host.t * 2.2) * 3 } : this.head2(); d.x += ((at?.x ?? p.x + p.facing * 26) - d.x) * k * (this.off > 2.3 ? 0.5 : 1); d.y += ((at?.y ?? p.y - 118) + Math.sin(host.t * 2.2) * 6 - d.y) * k * (this.off > 2.3 ? 0.5 : 1);
    const say = (s: string, secs: number) => { q.say = s; q.secs = secs; q.t = 0; };
    if (first && !card && r.t > 0.7 && !q.n && !q.say) say("I'll count them. You do the rest.", 3.6);
    const n = r.with; if (this.off >= 0) { if (this.tree!.n < r.walkers.length && this.asked !== this.tree!.n) { this.asked = this.tree!.n; say(HOME[this.asked].replace('.', '...?'), 2.1); } return; }
    if (this.head2() || this.run !== r || n === q.n || q.t < (n < q.n ? 0.25 : 0.7)) return;
    if (n < q.n) { q.n = n; q.sleeps = false; say(n ? `${HOME[n]} ...${HOME[n].replace('.', '?')}` : 'None...?', 1.7); return; }
    q.n++; say(q.sleeps ? `...${HOME[q.n].toLowerCase().replace('.', '')}...` : q.slept ? HOME[q.n] : NUMBER[q.n], 1 + 0.35 * Math.min(5, q.n)); if (q.n === 5) q.slept = q.sleeps = true;
  }
  /** over whom she is while she counts, and a moment after */
  private head2(): { x: number; y: number } | null { const r = this.run, q = this.count2; if (!(r instanceof GroundWalk) || !q.n || this.inside >= 0 || (q.n === r.home && q.t > 2.4)) return null; const h = r.row.ground!.home; return { x: h.x + 26 * (q.n - 1), y: h.y - 78 }; }
  /** he rolls over homeward with the one that slept on him, in gray: a ball, it in his arms */
  private roll(c: G, p: PieceHost['player'], r: GroundWalk) {
    const u = Math.min(1, r.rolling / 0.75), i = r.walkers.indexOf(r.rolls!); c.save(); c.translate(p.x, p.y - 30); c.rotate(-Math.PI * 2 * (1 - (1 - u) ** 1.6)); c.lineCap = 'round';
    if (this.painted) { drawCurled(c, 0, 29, -1); this.head(c, -20, 13, i, -1); c.restore(); return; }
    c.strokeStyle = DARK; c.lineWidth = 11; for (const y of [18, 27]) { c.beginPath(); c.moveTo(4, y); c.lineTo(-17, y - 7); c.stroke(); } dot(c, 3, 2, 26, FUR, 29); dot(c, -7, 5, 17, PALE, 20);
    dot(c, -6, -27, 18, FUR); dot(c, -9, -26, 13.5, PALE, 12); for (const k of [-15, -3]) { dot(c, k, -28, 5.5, DARK, 6.5); c.strokeStyle = INK; c.lineWidth = 2; c.beginPath(); c.moveTo(k - 3, -28); c.lineTo(k + 3, -28); c.stroke(); } dot(c, -10, -21, 2.8, INK, 2.2);
    dot(c, -13, 10, 11, TINT[i % TINT.length], 12); this.head(c, -15, -2, i, -1); c.strokeStyle = DARK; c.lineWidth = 10; c.beginPath(); c.moveTo(8, -6); c.quadraticCurveTo(-8, 4, -23, 6); c.stroke(); c.restore();
  }
  /** Dot, awake, on the wing; and her number: each one later and longer than the one before */
  /** Dot, on the wing */
  private wing(c: G, d: { x: number; y: number }, t: number) {
    if (this.painted && drawDotFrame(c, flyFrame(t), d.x, d.y - 4, 0.3, d.x > this.himX ? -1 : 1)) return;
    c.save(); const f = Math.sin(t * 40) * 9; c.strokeStyle = '#1f7a50'; c.lineWidth = 5; c.lineCap = 'round'; for (const k of [-1, 1]) { c.beginPath(); c.moveTo(d.x, d.y); c.lineTo(d.x + k * 13, d.y - 6 + f); c.stroke(); }
    dot(c, d.x, d.y, 8, '#2f9e6b', 9); dot(c, d.x + 5, d.y - 9, 6.5, '#38b87c'); dot(c, d.x + 7, d.y - 10, 1.8, INK); c.strokeStyle = INK; c.lineWidth = 2; c.beginPath(); c.moveTo(d.x + 11, d.y - 9); c.lineTo(d.x + 22, d.y - 8); c.stroke();
    c.restore();
  }
  private count(c: G, d: { x: number; y: number }, t: number, host: PieceHost) {
    this.wing(c, d, t); c.save();
    const z = this.head2(), q = this.count2, r = this.land_!, out = z && q.n === r.home && q.t > 0.9 && r.ready && r.home < r.walkers.length;
    // (at their door: a word a head; and with some of the places empty, once more, and she wonders)
    const T = this.tells, helps = this.painted && this.spot && t - this.spot.t < 0.2, /* (one thing at a time: she is telling him what to do) */ say = helps ? '' : z ? (out ? HOME[q.n].replace('.', '...?') : HOME[q.n]) : T.t < T.secs ? T.say : ''; if (say && !(this.painted && drawSpeech(c, say, d.x, d.y - 20, host.view))) { c.font = `bold 19px ${FONT_READ}`; c.textAlign = 'center'; const wide = c.measureText(say).width, v = host.view, m = wide / 2 + 22, x = v.w > 2 * m ? Math.max(v.x + m, Math.min(v.x + v.w - m, d.x)) : v.x + v.w / 2, y = Math.max(v.y + 78, d.y); /* (whole, wherever she flies) */ c.fillStyle = '#fffdf4'; c.fillRect(x - wide / 2 - 11, y - 54, wide + 22, 30); c.fillStyle = INK; c.fillText(say, x, y - 33); }
    c.restore();
  }
  /** nobody moves till he comes: whoever is first on the pegs looks down to its own, they mumble on their leaf, and fireflies run from him to where he is needed. And a way off a bridge that he has not gone
   *  yet is shown the first time it is the one he needs: himself, faint, in the gap it takes him to, and a thumb that does it */
  private sign(c: G, host: PieceHost) {
    this.busy = [];
    for (const l of this.lights) { const u = l.t / l.secs, x = l.x + (l.tx - l.x) * u, y = l.y + (l.ty - l.y) * u; c.save(); c.globalAlpha = Math.min(1, u * 6, (1 - u) * 6); dot(c, x, y, 7, 'rgba(246,216,96,.45)'); dot(c, x, y, 3.4, '#f0c020'); c.restore(); }
    const z = this.asleep; if (z && z.dozing > SIGN + 1) { const g = z.row.gaps[z.hangs!.gap]; this.tell(c, host, 'Push home. Roll over with it.'); return; }
    // (the way in: to the bough's end, and there down)
    if (this.lone > SIGN + 1.5 && this.run !== this.land_ && !this.run.hangs) { const e = (this.row.ends ?? []).filter((q) => Math.abs(q.y - host.player.y) < 20 && q.dir > 0)[0], P = host.player; if (e) { const far = e.x + CLIMB_CLEAR - P.x >= GRAB_REACH + LIANA_WIDE; this.tell(c, host, far ? 'Out there. Down the liana.' : 'Pull down. Slide.'); } return; }
    // (an opening that wants a wall: lights blink in it from the moment somebody means to go there, and till he stands in it)
    for (const e of this.asks.openings(host.player)) if (Math.abs(e.y - host.player.y) < 230) for (let k = 0; k < 3; k++) { const a = host.t * 2.2 + k * 2.1, x = e.x - 30 * e.dir + Math.cos(a) * 20, y = e.y - 36 + Math.sin(a * 1.3) * 20; c.globalAlpha = 0.45 + 0.55 * Math.abs(Math.sin(host.t * 3 + k)); dot(c, x, y, 8, 'rgba(246,216,96,.5)'); dot(c, x, y, 3.8, '#f0c020'); c.globalAlpha = 1; }
    // (the slow one: first he finds out himself; the next time it comes over him she says it)
    if (this.run.told) this.tell(c, host, 'Flick up. Let the little one through.');
    // (Dot sets out over his tummy, asleep, still counting: for everybody, not only for him who has let go too early)
    const last = this.run.rides; if (last) { const N = this.run.row.nest, bed = last.how === 'home'; this.inSleep(c, bed ? N.x : last.x, (bed ? N.y - 56 : last.y) - 62, '…eight…'); }
    const r = this.asks, p = host.player, q = r.want(p); if (!q || r.at(q, p)) return;
    const own = this.painted, row = q.gap < 0 && q.who.slot !== undefined && q.who.how === 'in', end = q.gap < 0 && !row && (r.row.ends ?? []).some((e) => Math.abs(e.y - q.y) < 20);
    if (r.idle > SIGN) {
      const a = Math.min(1, (r.idle - SIGN) * 3); c.save(); c.globalAlpha = a;
      c.globalAlpha = a; if ((host.t * 0.5) % 1 < 0.7) { const wx = q.who.x + (this.beside_.get(q.who) ?? 0), far = p.x < wx ? 78 : -78;
        // (not over the pale picture beside it, and not over his own face: the first of these places that is clear of both; none is: over their heads)
        const beside = !own ? 26 : [26, -26, far].find((d) => (Math.abs(wx + d - p.x) > 52 || Math.abs(p.y - q.who.y) > 60) && !(end && Math.abs(wx + d - q.x) < 62)), at = beside ?? 0; this.inSleep(c, wx + at, q.who.y - (beside === undefined ? 56 : 0) - (own && q.who.how === 'in' && q.who.slot === undefined ? /* (over the hole: their heads are in it) */ 118 : 58), q.who.den < 0 ? '…eight…' : 'mm…'); } c.restore();
    }
    // (a wall is asked for: two lights stay and blink in the opening he has to stand in; and over the row he has to turn)
    if (r.idle > SIGN && row) for (let k = 0; k < 3; k++) { const a = host.t * 2.2 + k * 2.1, x = q.who.x + Math.cos(a) * 26, y = q.y - 74 + Math.sin(a * 1.3) * 6; c.globalAlpha = 0.45 + 0.55 * Math.abs(Math.sin(host.t * 3 + k)); dot(c, x, y, 8, 'rgba(246,216,96,.5)'); dot(c, x, y, 3.8, '#f0c020'); c.globalAlpha = 1; }
    // (one asleep at a gap, and he is by: it yawns toward him; in its own paint the "mm..." says it, for there its mouth is not where the gray one had it)
    if (!own && r.idle > SIGN && r instanceof GroundWalk && q.who.how === 'waits') { const w = q.who, s = Math.sign(p.x - w.x) || 1, o = Math.max(0, Math.sin(host.t * 1.6)); dot(c, w.x + (w.dir * 2 + s * 4) * BIG, w.y - 21 * BIG, 2 + 2.6 * o, '#7b3b34', 1 + 4.6 * o); }
    const h = r.hangs; if (this.still < LEAD || r.idle < SIGN) return;
    // (the picture: himself, faint, where he is needed, if that is on this floor)
    if (end && p.grounded && Math.abs(q.y - p.y) >= 20 && Math.abs(q.y - p.y) < 220) this.stander(c, host, q); // (a floor off: himself in the opening, and her words; no bridge that nobody asks for)
    if ((!h || end) && p.grounded && Math.abs(q.y - p.y) < 20 && (q.gap >= 0 || end)) { if (q.gap >= 0) this.ghost(c, r.row.gaps[q.gap], 0.3 + 0.1 * Math.sin(host.t * 3)); else this.stander(c, host, q); this.tell(c, host, end ? 'Stand there. They turn around.' : 'Hang in there. They walk across.'); return; }
    // (he stands about, and has been told a good while: her words alone, the way to go. Needed below: to the nearer open end of the floor he stands on)
    if (!h && p.grounded) {
      const on = r.row.boxes.filter((b) => Math.abs(b.y - p.y) < 6 && p.x >= b.x0 - 4 && p.x <= b.x1 + 4)[0], shut = (x: number) => r.row.boxes.some((b) => x > b.x0 && x < b.x1 && b.y < p.y - 30 && b.bottom > p.y - 60);
      const ways = on ? [-1, 1].filter((d) => !shut((d < 0 ? on.x0 : on.x1) + d * 6)).sort((a, b) => Math.abs((a < 0 ? on.x0 : on.x1) - p.x) - Math.abs((b < 0 ? on.x0 : on.x1) - p.x)) : [];
      // (needed above: under a gap one flick takes him up; else to the gap he can hang in on this floor, or the one over it, whichever is nearer)
      const high = q.y < p.y - 60, gate = high ? r.row.gaps.filter((g) => (on && g.y === p.y && (g.x0 === on.x1 || g.x1 === on.x0) && !!this.over({ x: (g.x0 + g.x1) / 2, y: g.y }, r.row)) || (p.y - g.y > 40 && p.y - g.y < 200)).map((g) => (g.x0 + g.x1) / 2).sort((a, b) => Math.abs(a - p.x) - Math.abs(b - p.x))[0] : undefined, lift = high && !!this.over(p, r.row);
      const sx = q.y > p.y + 60 ? ways[0] ?? 0 : high ? (lift || gate === undefined ? 0 : Math.sign(gate - p.x)) : Math.sign(q.x - p.x), sy = high && lift ? -1 : 0; if (sx || sy) this.tell(c, host, sy < 0 ? 'Flick up.' : q.y > p.y + 60 ? 'Down there. They need you.' : 'Over there. They need you.'); return;
    }
    if (!h || h.t < 0.35 || r.over().length || r.walkers.some((w) => w.how === 'walks' && w.den >= 0 && w.across < w.rung && Math.abs(w.y - r.row.gaps[h.gap].y) < 20)) return;
    const g = r.row.gaps[h.gap], mid = (g.x0 + g.x1) / 2, col = r.row.gaps.some((z) => z !== g && z.y === g.y && Math.abs((z.x0 + z.x1) / 2 - q.x) < 20), way = q.y < g.y - 60 ? 'up' : q.y > g.y + 60 && !(Math.abs(q.x - mid) > 60 && col) ? 'down' : 'side';  // (down in the other row of gaps: first over to that one)
    const x = (z: Gap) => (z.x0 + z.x1) / 2, to = r.row.gaps.filter((z) => z !== g && (way === 'side' ? z.y === g.y : way === 'up' ? g.y - z.y > 60 && g.y - z.y < 200 : z.y - g.y > 60 && z.y - g.y < 200 && Math.abs(x(z) - mid) < 20)).sort((m, n) => Math.abs(x(m) - q.x) - Math.abs(x(n) - q.x))[0] as Gap | undefined, X = to ? x(to) : mid, Y = to?.y ?? 0;
    const u = (host.t * 0.8) % 1, sx = way === 'down' ? 0 : to ? Math.sign(Math.round((X - mid) / 60)) : way === 'side' ? Math.sign(q.x - mid) : 0, sy = way === 'up' ? -1 : way === 'down' ? 1 : 0;
    if (to && !end) this.ghost(c, to, 0.38 * Math.min(1, u * 5) * Math.min(1, (1 - u) * 4)); // (a floor with no gap that way: her words alone)
    this.tell(c, host, way === 'up' ? 'Flick up. A whole floor.' : way === 'down' ? 'Pull down. They need you.' : 'Push that way. Hop over.');
  }
  /** what must stay in sight while she speaks, this frame: the pale picture, what is murmured */ private busy: Rect[] = [];
  /** where she says it (Dot's own place, the board over her), and since when */ private spot: { say: string; x: number; y: number; tx: number; ty: number; t: number } | null = null;
  /** a free place for a board so big and for her under it: over nobody asleep, not over him, not over the pale picture, not over the bed; as near to where she would be as can be. It stays till somebody walks into it */
  private free(say: string, z: { w: number; h: number }, host: PieceHost): { x: number; y: number } {
    const v = host.view, p = host.player, h = this.run.hangs, k = 1 / v.zoom, R: Rect[] = [...this.busy], N = this.tree?.run.row.nest ?? this.run.row.nest; R.push([N.x - 64, N.y - 78, N.x + 64, N.y + 6]); for (const q of [this.run, this.tree?.run]) for (const w of q?.walkers ?? []) if (w.den >= 0 && w.how !== 'home' && this.looksBack(w) && this.place(w) === 0) R.push([w.x - 62, w.y - 92, w.x - 6, w.y - 44]); // (and its "...?")
    if (h) { const g = this.run.row.gaps[h.gap]; R.push([g.x0 - 10, g.y - 8, g.x1 + 10, g.y + 52]); } else R.push([p.x - 28, p.y - 94, p.x + 28, p.y]);
    for (const q of [this.run, this.tree?.run]) for (const w of q?.walkers ?? []) if (w.how === 'in' && w.slot === undefined) { if (q!.row.dens[w.den]?.waits) R.push([w.x - 34, w.y - 98, w.x + 34, w.y]); } else if (w.how !== 'home') { const x = w.x + (this.beside_.get(w) ?? 0); R.push([x - 22, w.y - (w.how === 'climbs' ? 30 : 52), x + 22, w.y + (w.how === 'climbs' ? 28 : 2)]); }
    const lies = (x: number, y: number, m: number) => { let n = 0; const a = x - z.w / 2 - m, b = x + z.w / 2 + m, top = y - 20 - z.h - m, low = y + 12 + m; for (const [x0, y0, x1, y1] of R) n += Math.max(0, Math.min(b, x1) - Math.max(a, x0)) * Math.max(0, Math.min(low, y1) - Math.max(top, y0)); return n; };
    const xs = [v.x + 8 * k + z.w / 2, v.x + v.w - 8 * k - z.w / 2], ys = [v.y + 62 * k + z.h + 20, v.y + v.h - 40 * k], in_ = (x: number) => (xs[0] > xs[1] ? v.x + v.w / 2 : Math.max(xs[0], Math.min(xs[1], x))), hx = in_(p.x + 74), hy = p.y - (h ? 74 : 104), S = this.spot;
    const stays = S && S.say === say && host.t - S.t < 0.5 && S.tx >= xs[0] - 1 && S.tx <= xs[1] + 1 && S.ty >= ys[0] && S.ty <= ys[1] && lies(S.tx, S.ty, 0) === 0; let best = Infinity, tx = hx, ty = hy;
    if (stays) { tx = S.tx; ty = S.ty; } else for (let y = ys[0]; y <= ys[1]; y += 10) for (const x of [hx, xs[0], in_(xs[0] * 0.7 + xs[1] * 0.3), in_((xs[0] + xs[1]) / 2), in_(xs[0] * 0.3 + xs[1] * 0.7), xs[1]]) { const q = lies(in_(x), y, 8), cost = Math.abs(y - hy) + Math.abs(in_(x) - hx) * 0.5 + (q ? 2000 + q : 0); if (cost < best) { best = cost; tx = in_(x); ty = y; } }
    const on = S && S.say === say && host.t - S.t < 0.5 ? S : null, u = on ? 1 - Math.exp(-(host.t - on.t) * 9) : 1; this.spot = { say, tx, ty, t: host.t, x: in_(on ? on.x + (tx - on.x) * u : tx), y: Math.max(ys[0], Math.min(ys[1], on ? on.y + (ty - on.y) * u : ty)) }; return this.spot; // (and never out over the edge while the picture moves on under it)
  }
  /** what one of them says in its sleep */
  private inSleep(c: G, x: number, y: number, say: string) { this.busy.push([x - 34, y - 24, x + 34, y + 18]); if (this.painted && this.view && drawSpeech(c, say, x, y + 18, this.view, { murmur: say.length <= 4 })) return; c.fillStyle = '#fffdf4'; c.beginPath(); const loud = say.length > 4; /* (Dot's is as big as her last line) */ c.ellipse(x, y, loud ? 52 : 23, loud ? 18 : 13, 0, 0, 7); c.fill(); dot(c, x - 16, y + (loud ? 20 : 15), 3.5, '#fffdf4'); c.fillStyle = INK; c.font = loud ? `bold 21px ${FONT_READ}` : `bold 15px ${FONT_READ}`; c.textAlign = 'center'; c.fillText(say, x, y + (loud ? 6 : 4)); }
  /** himself, faint, standing in an opening */
  private stander(c: G, host: PieceHost, q: { x: number; y: number; who: Walker }) {
    this.busy.push([q.x - 28, q.y - 94, q.x + 28, q.y]); if (this.painted) { drawPale(c, q.x - 60, q.y - 110, 120, 118, 0.62 + 0.16 * Math.sin(host.t * 3), (g) => drawHeroSloth(g, { ...host.player, x: q.x, y: q.y, facing: (Math.sign(q.who.x - q.x) || 1) as 1 | -1, vx: 0, edgeSide: 0, teeter: 0, drawDx: 0, noShadow: true }, host.t)); return; }
    c.save(); c.globalAlpha = 0.34 + 0.1 * Math.sin(host.t * 3); drawHeroSloth(c, { ...host.player, x: q.x, y: q.y, facing: (Math.sign(q.who.x - q.x) || 1) as 1 | -1, vx: 0, edgeSide: 0, teeter: 0, drawDx: 0, noShadow: true }, host.t); c.restore(); }
  /** himself, faint, across a gap */
  private ghost(c: G, to: Gap, a: number) {
    this.busy.push([to.x0 - 12, to.y - 14, to.x1 + 12, to.y + 48]); if (this.painted) { drawPale(c, to.x0 - 20, to.y - 24, to.x1 - to.x0 + 40, 84, Math.min(0.85, a * 1.9), (g) => drawHammock(g, to.x0, to.x1, to.y, (x) => belly(to, BRIDGE.sag, x), 1, 'soft')); return; }
    const X = (to.x0 + to.x1) / 2, Y = to.y; c.save(); c.lineCap = 'round'; c.globalAlpha = a; c.strokeStyle = DARK; c.lineWidth = 11; c.beginPath(); c.moveTo(to.x0 - 4, Y); c.lineTo(to.x0 + 24, Y + 18); c.moveTo(to.x1 + 4, Y); c.lineTo(to.x1 - 24, Y + 18); c.stroke(); c.strokeStyle = FUR; c.lineWidth = 30; c.beginPath(); c.moveTo(to.x0 + 26, Y + 20); c.quadraticCurveTo(X, Y + 32, to.x1 - 26, Y + 20); c.stroke(); dot(c, to.x1 - 24, Y + 24, 19, FUR); dot(c, to.x1 - 25, Y + 25, 14, PALE); c.restore();
  }
  /** no thumb, no hand, no ring and no arrow (Matt, 10-26 and 10-29): Dot herself comes beside him and says it, in eight words at most. (Where she flies with him already she says it there; else she comes out of her sleep for it) */
  private tell(c: G, host: PieceHost, say: string) {
    if (this.dot && this.tells.t < this.tells.secs) return; // (one thing at a time: she is still saying something)
    if (this.run.eighth) return; // (now she walks in her sleep herself: there are never two of her, and the pale picture shows him where)
    const box = this.painted && speechBox(say, host.view, { help: true }); if (box) {
      // (she flies to a free place and says it there)
      const q = this.free(say, box, host); if (!this.dot) this.wing(c, { x: q.x, y: q.y + Math.sin(host.t * 2.2) * 3 }, host.t); else if (Math.hypot(this.dot.x - q.x, this.dot.y - q.y) > 30) return; const at = this.dot ?? q; if (drawSpeech(c, say, at.x, at.y - 20, host.view, { help: true })) return;
    }
    const p = host.player, v = host.view; let at = this.dot; if (!at) { at = { x: p.x + 74, y: p.y - (this.run.hangs ? 74 : 104) + Math.sin(host.t * 2.2) * 5 }; at.x = Math.min(at.x, v.x + v.w - 40); this.wing(c, at, host.t); }
    if (this.painted && drawSpeech(c, say, at.x, at.y - 20, v)) return;
    c.save(); c.font = `bold 19px ${FONT_READ}`; c.textAlign = 'center'; const wide = c.measureText(say).width, m = wide / 2 + 22, x = v.w > 2 * m ? Math.max(v.x + m, Math.min(v.x + v.w - m, at.x)) : v.x + v.w / 2, y = Math.max(v.y + 78, at.y); c.fillStyle = '#fffdf4'; c.fillRect(x - wide / 2 - 11, y - 54, wide + 22, 30); c.fillStyle = INK; c.fillText(say, x, y - 33); c.restore();
  }
  private head(c: G, x: number, y: number, i: number, dir: number) {
    if (this.painted) { drawFace(c, i, x, y, dir); return; }
    dot(c, x, y, 10.5, TINT[i % TINT.length]); c.strokeStyle = INK; c.lineWidth = 1.6;
    for (const k of [-4, 4]) { c.beginPath(); c.arc(x + k + dir * 2, y, 2.6, 0.2, Math.PI - 0.2); c.stroke(); }
  }
  /** Dot, on foot, her eyes shut */
  private bird(c: G, x: number, y: number, dir: number, way: number, legs: boolean, hop = 0) {
    if (this.painted) { drawDotAsleep(c, x, y - (legs ? Math.abs(Math.sin(way / 5)) * 4 + Math.abs(Math.sin(hop * 5)) * 7 : -4), dir); return; }
    const s = Math.sin(way / 5); c.save(); if (hop) c.translate(0, -Math.abs(Math.sin(hop * 5)) * 7); c.lineCap = 'round'; if (legs) { c.strokeStyle = '#5c5c66'; c.lineWidth = 2.6; for (const k of [1, -1]) { c.beginPath(); c.moveTo(x + k * 3, y - 9); c.lineTo(x + k * 3 + s * k * 5, y); c.stroke(); } }
    const b = y - Math.abs(s) * 2; dot(c, x - dir * 3, b - 15, 11, '#2f9e6b', 9); dot(c, x + dir * 6, b - 25, 8.5, '#38b87c'); dot(c, x + dir * 1, b - 13, 6, '#f4efe0', 5);
    c.strokeStyle = INK; c.lineWidth = 2.4; c.beginPath(); c.moveTo(x + dir * 14, b - 25); c.lineTo(x + dir * 28, b - 23); c.stroke(); c.lineWidth = 1.7; c.beginPath(); c.arc(x + dir * 8, b - 27, 2.8, 0.2, Math.PI - 0.2); c.stroke();
    c.strokeStyle = '#1f7a50'; c.lineWidth = 5; c.beginPath(); c.moveTo(x - dir * 12, b - 15); c.lineTo(x - dir * 22, b - 10); c.stroke(); c.restore();
  }
  /** one of them in its own paint: a step and the other, up a stair, sitting; squashed against him, upside down in the air never */
  private sleeper(c: G, w: Walker, i: number, t: number, beside: number, lies: number, stair: number) {
    const moves = w.how === 'walks' && !w.turn && !w.teeters && !w.nap, step = Math.sin(w.way / 5.5 + i), floats = w.how === 'floats' || w.how === 'joins', sits = floats || (w.how === 'sits' && w.t > 0.4), pose: Pose = stair ? 'c' : sits ? 's' : moves && step > 0 ? 'a' : 'b';
    c.save(); c.translate(w.x + beside, w.y - (moves ? Math.abs(step) * 3 : 0) - (w.start ? Math.sin(Math.min(1, w.start / 0.28) * Math.PI) * 13 : 0));
    if (stair) { c.translate(0, -20); c.rotate((w.nap ? 0 : step * 0.07) * stair); drawSleeper(c, i, 'c', 0, 0, stair); c.restore(); return; }
    if (lies) { c.translate(0, this.breath - 9 * lies); c.rotate(w.dir * 1.45 * lies); }
    if (floats) drawThing(c, 'float', 0, 6);
    if (w.how === 'floats' && w.t < WALK.rest) { const q = Math.exp(-w.t * 7) * Math.cos(w.t * 22) * 0.3; c.scale(1 + q, 1 - q); }
    if (w.turn > 0) { const q = 0.66 + Math.exp(-w.turn * 6) * Math.cos(w.turn * 22) * 0.22; c.translate(w.dir * 8, 0); c.scale(q, 1.12); c.translate(-w.dir * 8, 0); }
    if (w.teeters) c.rotate(Math.sin(t * 15) * 0.1 + w.dir * 0.1);
    const yawn = this.isLast(w) && (w.yawn ?? 0) > 0 ? Math.sin(Math.PI * Math.min(1, w.yawn!)) : 0; if (yawn) c.scale(1 - yawn * 0.06, 1 + yawn * 0.16);
    drawSleeper(c, i, pose, 0, 0, w.dir);
    if (yawn) dot(c, w.dir * 22, -13, 2.2 + 1.6 * yawn, '#7b3b34', 1.4 + 3.6 * yawn);
    if (floats) for (let k = 0; k < 6; k++) { const a = t * 3 + k * 1.05; dot(c, Math.cos(a) * 23, -18 + Math.sin(a * 1.3) * 20, 2.6, '#f6d860'); }
    c.restore();
  }
  private isLast(w: Walker): boolean {
    // (over the ground it is one of the two at the stump; in the tree the last of the first bunch, and that is the same one if he has found it: upstairs())
    const L = this.land_; if (L && L.walkers.includes(w)) return !!this.root.ground?.up && L.walkers.indexOf(w) === SMALL; const R = this.tree?.run ?? this.run; if (!R.row.doors || w.den || !R.walkers.includes(w)) return false; const all = R.walkers.filter((m) => !m.den && !m.late); return all[all.length - 1] === w;
  }
  /** up on its pegs beyond a door, and the small one is still down there: it has turned round for it */
  private looksBack(w: Walker): boolean { const r = this.run; return !!r.row.doors && !w.den && w.how === 'climbs' && !!w.nap && !!r.slowest(r.row.ladders![w.ladder].y0); }
  private wonder(c: G, x: number, y: number, t: number) { if ((t * 0.45) % 1 > 0.72) return; if (this.painted && this.view && drawSpeech(c, '…?', x, y + 8, this.view, { murmur: true })) return; c.fillStyle = '#fffdf4'; c.beginPath(); c.ellipse(x, y, 19, 13, 0, 0, 7); c.fill(); dot(c, x + 15, y + 13, 3.5, '#fffdf4'); c.fillStyle = INK; c.font = `bold 16px ${FONT_READ}`; c.textAlign = 'center'; c.fillText('…?', x, y + 5); }
  private readonly beside_ = new WeakMap<Walker, number>();
  /** its place in its bunch */
  private place(w: Walker): number { const all = this.run.walkers.includes(w) ? this.run.walkers : this.tree?.run.walkers ?? []; return all.filter((m) => m.den === w.den).indexOf(w); }
  private little(c: G, w: Walker, i: number, t: number) {
    const own = this.painted;
    const s = w.teeters ? 1 : Math.sin(w.way / 5.5 + i), up = Math.abs(s) * 2.5 + (w.start ? Math.sin(Math.min(1, w.start / 0.28) * Math.PI) * 13 : 0), x = w.x, y = w.y - up;
    // (on the pegs one holds on to the left, the next to the right; and both bunches on the same pegs: one keeps to this side of them, one to that. All seven are always to be seen)
    const L = w.how === 'climbs' ? this.run.row.ladders?.[w.ladder] ?? this.tree?.run.row.ladders?.[w.ladder] : undefined, off = this.beside_.get(w) ?? 0, to = L && w.den >= 0 ? (L.dir ? 0 : w.den ? 25 : -25) + (this.place(w) % 2 ? 1 : -1) * (own ? (i % 7 === SMALL ? 21 : 15) : 11) : 0, now = off + Math.max(-1.6, Math.min(1.6, to - off)); this.beside_.set(w, now);
    const lies = this.asleep?.dozer === w ? Math.min(1, this.asleep.dozing / 0.45) : 0; // (it lies down on him, on its side)
    if (own) { this.sleeper(c, w, i, t, now, lies, L ? (this.place(w) % 2 ? -1 : 1) : 0); return; }
    c.save(); if (now) c.translate(now, 0); if (lies) { c.translate(x, w.y + this.breath - 9 * lies); c.rotate(w.dir * 1.45 * lies); c.translate(-x, -w.y); } const tail = this.isLast(w), big = tail ? BIG * 0.8 : BIG; c.translate(x, w.y); c.scale(big, big); c.translate(-x, -w.y); if (w.how === 'floats' && w.t < WALK.rest) { const q = Math.exp(-w.t * 7) * Math.cos(w.t * 22) * 0.3; c.translate(x, w.y); c.scale(1 + q, 1 - q); c.translate(-x, -w.y); } if (w.turn > 0) { const q = 0.66 + Math.exp(-w.turn * 6) * Math.cos(w.turn * 22) * 0.22; c.translate(x + w.dir * 8, w.y); c.scale(q, 1.16); c.translate(-x - w.dir * 8, -w.y); } if (w.nap && this.run.idle > 0.5 && this.run.walkers.some((m) => m.den === w.den && m.how === 'floats')) { c.translate(x, y - 16); c.rotate(w.dir * 0.75); c.translate(-x, -(y - 16)); } if (w.teeters) { c.translate(x, w.y); c.rotate(Math.sin(t * 15) * 0.14 + w.dir * 0.12); c.translate(-x, -w.y); } c.lineCap = 'round';
    if (w.how === 'sits' && w.t > 0.4) { const n = Math.min(1, (w.t - 0.4) / 0.25); c.translate(0, 6 * n); dot(c, x + w.dir * 6, w.y - 9, 5, '#5c5c66', 3); } else { c.strokeStyle = '#5c5c66'; c.lineWidth = 4; for (const k of [1, -1]) { c.beginPath(); c.moveTo(x + k * 4, y - 8); c.lineTo(x + k * 4 + s * k * 5, w.y - (s * k > 0 ? 3 : 0)); c.stroke(); } }
    dot(c, x, y - 12, 9.5, TINT[i % TINT.length], 9); c.strokeStyle = TINT[i % TINT.length]; c.lineWidth = 5; c.beginPath(); c.moveTo(x + w.dir * 4, y - 15); c.lineTo(x + w.dir * 16, y - 16 + s); c.stroke();
    this.head(c, x + w.dir * 2, y - 25, i, w.dir);
    // (it stops for a great yawn: mouth wide, arms up; and the others, up on their pegs, have turned round for it)
    if (tail && (w.yawn ?? 0) > 0) { const o = Math.sin(Math.PI * Math.min(1, w.yawn! / 1)); dot(c, x + w.dir * 4, y - 20, 2.5 + 2 * o, '#7b3b34', 1.5 + 5 * o); c.strokeStyle = TINT[i % TINT.length]; c.lineWidth = 5; for (const k of [-1, 1]) { c.beginPath(); c.moveTo(x + k * 6, y - 15); c.lineTo(x + k * 15, y - 15 - 16 * o); c.stroke(); } }
    // (the last of a bunch at a door: the smallest, in a cap too big for it, its tail far behind)
    if (tail) {
      const hx = x + w.dir * 2, hy = y - 31, d = w.dir, o = Math.sin(w.way / 9 + t * 2) * 4; c.fillStyle = '#46589a'; c.beginPath(); c.moveTo(hx + d * 10, hy); c.quadraticCurveTo(hx + d * 5, hy - 13, hx - d * 8, hy - 9); c.quadraticCurveTo(hx - d * 22, hy - 3 + o, hx - d * 27, hy + 19 + o); c.quadraticCurveTo(hx - d * 17, hy + 6, hx - d * 10, hy + 2); c.fill();
      c.strokeStyle = '#8fa0dc'; c.lineWidth = 3; for (const [u, v, q, r] of [[4, -10, 1, 0], [-9, -9, -8, 1], [-20, 1 + o * 0.6, -14, 5]] as const) { c.beginPath(); c.moveTo(hx + d * u, hy + v); c.lineTo(hx + d * q, hy + r); c.stroke(); } dot(c, hx - d * 27, hy + 21 + o, 3.4, '#f0c94a');
    }
    if (w.how === 'floats' || w.how === 'joins') { c.fillStyle = '#6fae54'; c.beginPath(); c.ellipse(x, w.y + 3, 24, 7, 0, 0, 7); c.fill(); c.strokeStyle = '#4c8239'; c.lineWidth = 2; c.beginPath(); c.moveTo(x - 21, w.y + 3); c.lineTo(x + 24, w.y + 2); c.stroke(); }
    if (w.how === 'floats' || w.how === 'joins') for (let k = 0; k < 6; k++) { const a = t * 3 + k * 1.05; dot(c, x + Math.cos(a) * 21, y - 16 + Math.sin(a * 1.3) * 18, 2.6, '#f6d860'); }
    c.restore();
  }
}
export const SLEEPWALK_PIECE: PieceKind = { id: 'sleepwalk', start: (stage, host) => (stage.sleepwalk ? new SleepwalkPiece(stage.sleepwalk, host.easy, stage.collectibles) : null) };
