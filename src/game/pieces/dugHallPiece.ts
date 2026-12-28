/**
 * pieces/dugHallPiece — THE HALL HE DUG (dugHall.ts, ENG-W6LIGHTS): as it stands now, drawn, and made to fall. Gray rock where he did not dig, his own claw marks along every
 * side he can hold. A hall that falls (`falls`): his picture stays before him as he left it, all dark round it; his lines crack and it falls out IN THE PICTURE, shaft by shaft, each leaving
 * the white shape he dug; then the picture opens over him, and he stands beside the first of his shafts with the last of it still going down. A thin square goes a breath after his tread with what stands on it. NAMED STAND-INS, code-drawn, for a toy. The holding on is the engine's (dugMove).
 */
import { sound } from '../audio.ts';
import { isLean } from '../lean.ts'; // (ENG-LIGHT)
import type { PictureLook } from '../pictures/picture.ts';
import { FRAME } from '../pictures/pictureRun.ts';
import { stayAwake } from '../heroClips.ts';
import { drawStand } from '../pictures/digArt.ts';
import { MATERIALS } from '../pictures/materials.ts';
import { drawPlainFind } from '../plainFindArt.ts';
import type { PieceHost, PieceKind, PieceLayer, StagePiece } from '../stagePiece.types.ts';
import type { GeneratedStage } from '../stageGenerator.ts';
import type { Collectible, Platform, PlayerState } from '../types.ts';
import { BAY, DUG, DUG_MOMENTS, SHUT, colAt, dugBlocks, dugCols, dugOver, fallen, FALLS, firstShaft, leftOf, rockAt, rowAt, SILL, thinAt, thinKey, thinOf, topOf, without, type Dug, type DugHall } from '../dugHall.ts';
import { CEIL } from '../ceilingStone.ts';
import { drawGoing } from '../pictures/digPaint.ts'; // [ENG-W6MUD]
import * as P from '../dugPaint.ts'; // [ENG-W6MUD]
import { drawCrust } from './crustArt.ts';
import { drawLump } from './lumpArt.ts';
import { warmLookDown } from '../heroClips.ts';
import { dugLumps, LUMP, lumpBox, type Lump } from '../dugLumps.ts';
import { dugFinds, findAt, FIND_UP, seedFind, waysOut, type Find } from '../dugFinds.ts';

/** the hall's rock is the picture's own (pictures/materials.ts) */
const GRAY = { rock: MATERIALS.stone.ground, deep: '#6c6c75', line: MATERIALS.stone.edge, mark: 'rgba(240, 240, 243, 0.8)', worn: 'rgba(240, 240, 243, 0.2)', door: '#e8d59a' } as const;
/** the hollows under the hall, row by row: dark, and darker going down, so a hole is a hole and never sky */
const DEEP = ['#4a4954', '#43424d', '#3c3b46', '#363540', '#302f3a', '#2b2a34', '#26252f', '#22212a'] as const;
/** this far from a hall he sees nothing of it (px) */
const REST = 2400;
/** his head no further than this in the rock over him is a bump (px); more, and he has come into it from the side */
const BUMP = 48;
/** he is held to this share of his pace while it falls (a hair, not nothing: nothing in the engine divides by it) */
const HELD = 1e-4;
/** he is drawn this big in the stage (px), as the picture draws him: a square of it */
const HIM = 96;

export class DugHallPiece implements StagePiece {
  readonly kind = 'dugHall';
  /** (its old wall and its way out, with the light in it, are painted over the ground: the flags stand before them; ENG-W6LEAF) */
  readonly paintsOver = 'back' as const;
  /** [ENG-W6MUD] what the view shows, for what is drawn by its rows */
  private sees = { x0: 0, y0: 0, x1: 0, y1: 0 };
  readonly layers: readonly PieceLayer[] = ['back', 'world', 'screen'];
  /** the hall now: the engine holds this same one */
  readonly hall: DugHall;
  /** whole: it has not fallen; breath: he is on the sill; fall: it goes; open: it is his */
  mode: 'whole' | 'breath' | 'fall' | 'open' = 'open';
  t = 0;
  private blocks: ReturnType<typeof dugBlocks> = [];
  /** his dig as it fell (thin squares there), and the thin ones (thinKey): since he trod on each (s, -1: not yet), gone or not */
  private his: DugHall;
  readonly thin = new Map<number, { t: number; gone: boolean }>();
  /** what falls, as pictures: a square's left and top, since when */
  private readonly drops: Array<{ c: number; x: number; y: number; at: number; /** its foot comes to lie on rock here (its top, px) */ land: number; /** he is on it: it stays whole */ held?: boolean; /** it is a crust of earth, no stone of his carving */ earth?: boolean }> = [];
  /** the clock the fall is seen by (PieceHost.t) */
  private now = 0;
  private readonly things: Array<{ c: number; it: Collectible; y0: number; at: number }> = [];
  opened = false;
  /** the petals of its rock: each where it lies now, and what it falls from (its crust, by thinKey) */
  private readonly finds: Array<{ it: Collectible; at?: Find; down?: { from: number; y0: number; to: number } }> = [];

  /** what fell and lies in his way, on the long flat stretches (dugLumps.ts): none till it has fallen */
  lumps: Lump[] = [];
  constructor(private readonly stage: GeneratedStage, private readonly easy: boolean, private readonly which = 0) {
    P.HALL.load(); // [ENG-W6MUD] (its picture comes in behind the title card)
    this.hall = { ...stage.dug![which] };
    warmLookDown();
    this.his = this.hall;
    if (this.hall.falls) {
      this.mode = 'whole';
      this.hall.falls.stands?.forEach((what, c) => { const x = leftOf(this.hall, c) + BAY.w / 2, it = what ? stage.collectibles.find((q) => Math.abs(q.x - x) < 1 && Math.abs(q.y - (this.hall.y - 34)) < 1) : undefined; if (it) this.things.push({ c, it, y0: it.y, at: NaN }); });
    }
    for (const id of this.hall.finds ?? []) { const it = stage.collectibles.find((q) => q.id === id); if (it) this.finds.push({ it }); }
    this.lay();
  }
  private get dug(): readonly Dug[] { return this.hall.falls?.squares ?? []; }
  /** his picture is done and this is what he hollowed: from now it falls when he steps out on the sill. A list that comes after it has fallen changes nothing */
  give(squares: readonly Dug[]) { if (this.mode === 'whole' && this.hall.falls) this.hall.falls = { ...this.hall.falls, squares: squares.map((q) => ({ x: q.x, y: q.y })) }; }
  /** (the picture's own way of handing them over: PieceHost.handOut) */
  takeSquares(squares: readonly Dug[], look?: PictureLook, which?: number) {
    // (of more than one picture on the stage, the one that hangs over this hall's floor)
    const from = which === undefined ? undefined : this.stage.pictures?.[which];
    if (this.mode !== 'whole' || !this.hall.falls || (from && !dugOver(this.hall, from))) return;
    this.give(squares); this.look = look ?? null; this.piece = look?.piece; this.handed = !!look; this.fresh = 0.25;
  }
  /** his picture itself, just as he left it: it stays up from the moment he is done till it opens over him */
  private look: PictureLook | null = null;
  /** how a square of it looks broken off (it goes on falling out here after the picture has opened) */
  private piece: PictureLook['piece'];
  /** just handed over: it is drawn already, though the breath only begins with the next step (s) */
  private fresh = 0;
  /** handed over by a picture that was up (else it comes up here first, for a hall whose dig is laid with it) */
  private handed = false;
  /** how long all of it takes, here (s): once it has begun */
  private long: number = FALLS.still.first;
  /** when each column goes in the picture: a share of `long` */
  private readonly goes = new Map<number, number>();
  /** and when it did (s, on `t`), and the last jolt of it */
  private readonly went = new Map<number, number>();
  private jolt = -1;
  /** it has fallen, and he has not been down in it yet */
  private above = false;
  /** the hall is his, and the thumb that came down while it fell has not been let go of */
  private brink = false;
  /** how long it has kept him at that edge (s) */
  private lipped = 0;
  private get breath(): number { return this.easy ? FALLS.breath.easy : FALLS.breath.normal; }
  /** all holds still, and he with it */
  /** how far this place is from the hall and the way out of it (px): 0 in it */
  away(x: number, y: number): number { const h = this.hall, a = Math.max(h.x0 - x, x - leftOf(h, dugCols(h)), 0), b = Math.max(h.y - 2 * BAY.h - y, y - topOf(h, h.rows.length) - 4, 0); return Math.hypot(a, b); }
  get holds(): boolean { return this.mode === 'breath' || this.mode === 'fall'; }
  /** his thumb does nothing for that long (engine.ts) */
  still(inp: { up: boolean; down: boolean; jumpPressed: boolean; punchPressed: boolean; kickPressed: boolean }, p: PlayerState): number {
    inp.up = inp.down = inp.jumpPressed = inp.punchPressed = inp.kickPressed = false;
    p.vx = 0;
    stayAwake(this.now);
    return HELD;
  }
  /** the marks that lead out now (dugFinds.ts waysOut), asked for once a shape */
  private out: Set<string> | null = null;
  private get leads(): Set<string> { return (this.out ??= this.hall.falls ? waysOut(this.hall) : new Set()); }
  /** its rock as the stage's solid blocks, now */
  private lay() {
    this.blocks = dugBlocks(this.hall);
    this.out = null;
    const ids = this.hall.blocks;
    if (!ids) return;
    const own = ids.map((id) => this.stage.platforms.find((q) => q.id === id) as Platform);
    own.forEach((q, k) => { const b = this.blocks[k]; if (b) Object.assign(q, { x: b.x, y: b.y, width: b.w, height: b.h, broken: false }); else q.broken = true; });
  }
  /** the lumps, once and for good: another look first by the hall and his dig, and never the same twice running */
  private layLumps() {
    const h = this.hall;
    this.lumps = dugLumps(h, this.finds.flatMap((q) => (q.at ? [q.at] : [])), this.which + this.dug.length).slice(0, h.lumps?.length ?? 0);
    this.lumps.forEach((q, k) => { const b = lumpBox(h, q); const p = this.stage.platforms.find((o) => o.id === h.lumps![k])!; Object.assign(p, { x: b.x, y: b.y, width: b.w, height: b.h + LUMP.root, broken: false }); });
    this.lie();
  }
  private get walls(): Platform[] { return (this.hall.shut ?? []).map((id) => this.stage.platforms.find((q) => q.id === id)!); }
  private lie() { const h = this.hall; h.lies = this.lumps.filter((q) => !q.gone).map((q) => { const b = lumpBox(h, q); return { x0: b.x, x1: b.x + b.w, y: b.y, r: q.r }; }); }
  private breaks(i: number, gone: boolean) { this.lumps[i].gone = gone || undefined; this.stage.platforms.find((o) => o.id === this.hall.lumps![i])!.broken = gone; this.lie(); }
  private set(rows: readonly string[], out = this.hall.out) { this.hall.rows = rows; this.hall.out = out; this.lay(); if (this.ride) this.ride.slab.broken = false; }
  /** the squares that were rock and are not: they fall as pictures, each from `when` on (null: unseen, gone at once); and what stood on the hall's floor with it, lost: the price of greed */
  private letFall(from: readonly string[], to: readonly string[], when: (c: number, r: number) => number | null, earth = false) {
    from.forEach((q, r) => [...q].forEach((s, c) => { if (s !== '#' || to[r][c] !== '.') return; const at = when(c, r); if (at === null) return; let k = r + 1; while (k < to.length && to[k][c] === '.') k++; this.drops.push({ c, x: leftOf(this.hall, c), y: topOf(this.hall, r), at, land: topOf(this.hall, k - 1), ...(earth ? { earth } : {}) }); }));
    for (const q of this.things) if (Number.isNaN(q.at) && !q.it.collected && to[1][q.c] === '.') if (this.holds) q.it.collected = true; else q.at = when(q.c, 1) ?? this.now;
  }
  /** what falls, where it is now */
  private falling(now: number) {
    this.now = now;
    for (const q of this.finds) if (q.down && !q.it.collected) q.it.y = Math.min(q.down.to, q.down.y0 + 750 * (now - q.down.from) ** 2);
    if (this.drops.length && this.drops.every((d) => now - d.at > 3)) this.drops.length = 0;
    const h = this.hall;
    for (const q of this.things) if (now > q.at && !q.it.collected) { q.it.y = q.y0 + 750 * (now - q.at) ** 2; if (q.it.y > topOf(h, h.rows.length) || rockAt(h, q.c, rowAt(h, q.it.y + 30))) q.it.collected = true; }
  }

  /** the slab that went with him on it: he rides it till it lands; then it breaks up under him */
  private ride: { slab: Platform; drop: { held?: boolean }; y: number; at: number; land: number } | null = null;
  private mount(c: number, r: number, host: PieceHost) {
    const h = this.hall, id = (h.blocks ?? []).at(-1), slab = this.blocks.length < (h.blocks ?? []).length ? this.stage.platforms.find((q) => q.id === id) : undefined, drop = this.drops.at(-1);
    if (!slab || !drop) return;
    let k = r + 1; while (!rockAt(h, c, k)) k++;
    Object.assign(slab, { x: leftOf(h, c) + 1, y: topOf(h, r), width: BAY.w - 2, height: BAY.h - 2, broken: false });
    drop.held = true;
    this.ride = { slab, drop, y: topOf(h, r), at: host.t, land: topOf(h, k - 1) };
  }
  /** he slides down his own wall (DUG.slide): his claws scrape, and dust comes off where they do */
  private readonly grit: Array<{ x: number; y: number; vx: number; vy: number; t: number; r: number }> = [];
  private scrape = 0;
  private grits = 0;
  private scrapes(dt: number, host: PieceHost) {
    const q = host.player.dugHold, v = q?.on === 'wall' ? q.slide ?? 0 : 0;
    for (const g of this.grit) { g.t -= dt; g.x += g.vx * dt; g.vy += 500 * dt; g.y += g.vy * dt; }
    while (this.grit.length && this.grit[0].t <= 0) this.grit.shift();
    if (!q || v <= DUG.climb * 1.4 || (this.hall.y > q.hy + BAY.h || this.away(host.player.x, host.player.y) > 0)) { this.scrape = 0; return; }
    if ((this.scrape -= dt) <= 0) { this.scrape = 0.16; sound.playTreeClimb(); }
    for (let k = 0; k < 2; k++) { const a = Math.abs(Math.sin(++this.grits * 12.9898) * 43758.5) % 1, b = (a * 7.3) % 1; this.grit.push({ x: q.hx - q.d * 3, y: q.hy + a * 34, vx: -q.d * (20 + 70 * b), vy: v * 0.35 - 60 * a, t: 0.45, r: 2 + 2.5 * b }); }
  }
  private rides(host: PieceHost) {
    const q = this.ride;
    if (!q) return;
    const p = host.player, on = p.grounded && Math.abs(p.y - q.slab.y) < 6 && p.x > q.slab.x - 14 && p.x < q.slab.x + q.slab.width + 14, t = host.t - q.at;
    q.slab.y = Math.min(q.land, q.y + 750 * t * t);
    if (on) p.y = q.slab.y;
    if (t < Math.sqrt((q.land - q.y) / 750) + FALLS.breaks) return;
    q.slab.broken = true; q.drop.held = false;
    this.ride = null;
    sound.playCrumble();
  }

  step(dt: number, host: PieceHost) {
    const h = this.hall, p = host.player, f = h.falls;
    // (he is far from it, and nothing of it moves: it rests)
    if (!this.holds && !this.ride && (this.mode === 'open' || !this.handed) && !this.drops.length && this.away(p.x, p.y) > REST) return;
    this.t += dt;
    this.rides(host);
    this.scrapes(dt, host);
    this.fresh = Math.max(0, this.fresh - dt);
    // (the buttons he presses never lie over the floors of his own digging: ENG-STEPFOOT's, READ-2's find 7)
    if (p.x > h.x0 - 40 && this.away(p.x, p.y) < 40) host.clear();
    if (!f) return;
    this.falling(host.t);
    if (this.mode === 'whole') {
      // (his picture is done: that is enough, wherever he stood to dig it. A dig that is laid with the hall waits for his step on the sill)
      if (f.squares && p.grounded && Math.abs(p.y - h.y) < 4 && (this.handed || (p.x > leftOf(h, SILL) + 60 && p.x < leftOf(h, SILL + 1) + 60))) this.begin(host);
      return;
    }
    if (this.holds) {
      host.show();
      if (this.mode === 'breath' && this.t >= this.long * FALLS.crack) this.fall(host);
      // (every shaft that goes in there is heard)
      for (const [c, at] of this.goes) if (this.t >= at * this.long) { this.goes.delete(c); this.went.set(c, this.t); this.jolt = this.t; sound.playCrumble(); }
      // (it opens: out here the first shaft still goes, from its foot up, the last of it before his eyes)
      if (this.mode === 'fall') this.lookDown(host);
      if (this.t < this.long) return;
      this.mode = 'open'; this.look?.free?.(); this.look = null; this.brink = true; this.lipped = 0;
    }
    this.lookDown(host);
    // (his thumb came down while it fell, and is down still: that takes him to the edge of his own shaft and no further. Let go of once, or off his feet by a press, it is his again)
    if (this.brink) {
      const c = firstShaft(h), edge = leftOf(h, c) - FALLS.brink;
      if (c < 0 || !host.steer || !p.grounded || Math.abs(p.y - h.y) > 4) this.brink = false;
      // (long enough to see where he stands: held on, he goes. Till he let go he stood there for good, and ENG-W6MUD did not know why, twice)
      else if (p.x > edge) { p.x = edge; p.vx = Math.min(0, p.vx); if ((this.lipped += dt) >= FALLS.lip) this.brink = false; }
    }
    // the thin squares
    for (const [k, q] of this.thin) {
      if (q.gone) continue;
      const { c, r } = thinAt(h, k);
      if (q.t < 0) { if (p.grounded && Math.abs(p.y - topOf(h, r)) < 4 && p.x > leftOf(h, c) - 14 && p.x < leftOf(h, c + 1) + 14) { q.t = 0; sound.playRockWarn(); } continue; }
      if ((q.t += dt) < this.breath) continue;
      q.gone = true;
      const next = without(this.hall, [k]).rows, on = p.grounded && Math.abs(p.y - topOf(h, r)) < 4 && colAt(h, p.x) === c;
      this.letFall(this.hall.rows, next, () => host.t, true);
      this.set(next);
      if (on) this.mount(c, r, host);
      // (what lies under it is broken by it: he comes down on a bare floor)
      { let to = r + 1; while (!rockAt(h, c, to)) to++; const i = this.lumps.findIndex((l) => l.c === c && l.r === to - 1); if (i >= 0) this.breaks(i, true); }
      // (a petal he has not taken goes down with the crust it lies on, its own or one it came down to, and lies where that lies)
      for (const f of this.finds) if (f.at?.c === c && !f.it.collected && Math.abs((f.down?.to ?? f.it.y) - (topOf(h, r) - FIND_UP)) < 1) { let to = r + 1; while (!rockAt(h, c, to)) to++; f.down = { from: host.t, y0: f.it.y, to: topOf(h, to) - FIND_UP }; }
      host.shake(0.25); sound.playCrumble();
      host.moment?.(DUG_MOMENTS.bay);
    }
  }
  /** no leap of his is blind: near an edge of his own digging and facing out over it, or holding on over a drop, the view sinks till where he would land is in it (as far as he stays in it himself) */
  private lookDown(host: PieceHost) {
    const h = this.hall, p = host.player;
    if (p.grounded && p.y > h.y + 30) this.above = false;
    // (holding a wall or a roof over it, it is what is right under him)
    const holds = !p.grounded && !!p.dugHold, d = p.facing, r = rowAt(h, p.y - (holds ? 20 : 2)), c = holds ? colAt(h, p.x) : colAt(h, p.x - d * 30) + d;
    if ((!p.grounded && !holds) || p.y < h.y - 4 || c < 0 || c >= dugCols(h) || rockAt(h, c, Math.max(r, 1)) || rockAt(h, c, r + 1)) return;
    if (!holds && Math.abs((d > 0 ? leftOf(h, c) : leftOf(h, c + 1)) - p.x) > FALLS.near) return;
    let k = r + 1; while (!rockAt(h, c, k + 1)) k++;
    const see = { x0: p.x - 60, x1: p.x + 60, y0: p.y - 120, y1: topOf(h, k + 1) + 24 };
    // (the first look, before he has ever been down there: drawn back as well, for a hole deeper than the screen)
    if (this.above) host.frame(see); else host.focus(see);
  }
  /** his dig is done, and he stands on the sill: all goes dark but the picture */
  private begin(host: PieceHost) {
    const S = FALLS.still;
    // (the picture's own moment before it was handed over is part of what he waits)
    this.long = (host.shownBefore?.('dug') ? S.after : S.first) * (this.easy ? S.easy : 1) - (this.handed ? FRAME.handed : 0);
    this.look ??= this.squares();
    this.mode = 'breath'; this.t = 0;
    this.goes.clear(); this.went.clear();
    sound.playKnock();
    host.moment?.(DUG_MOMENTS.breath);
  }
  /** it goes: in the picture shaft after shaft; out here, unseen, all at once but the first shaft; and he is set down beside that one */
  private fall(host: PieceHost) {
    const h = this.hall, g = fallen(h), cols = new Set(this.dug.filter((q) => q.y > 0).map((q) => q.x)), first = firstShaft(g.hall);
    this.opened = g.opened;
    if (g.opened) host.moment?.(DUG_MOMENTS.opened);
    const all = [...cols].sort((a, b) => a - b);
    all.forEach((c, i) => this.goes.set(c, FALLS.crack + (FALLS.gone - FALLS.crack) * (i / Math.max(1, all.length - 1))));
    // (from its foot up, so that the last of it goes as the window opens on it; what stood on it went in the picture)
    const last = host.t - this.t + this.long * (FALLS.open + (1 - FALLS.open) * FALLS.window) - 0.2;
    this.letFall(h.rows, g.hall.rows, (c, r) => (c === first ? last - (r - 1) * 0.07 : null));
    this.his = g.hall;
    this.hall.rubble = g.hall.rubble;
    this.set(g.hall.rows, g.hall.out);
    // (and what lay in the rock lies there now, on his crusts and in his rooms)
    // (and each seed he dug up in his picture, where it lay)
    const n = this.hall.falls!.finds ?? 0, found = this.look?.found ?? [], up = found.filter((q) => !q.prize).slice(0, this.hall.falls!.seeds ?? 0).map((q) => seedFind(this.hall, q));
    const lies = (k: number, at: Find) => { const q = this.finds[k]; q.at = at; Object.assign(q.it, findAt(this.hall, at), { hidden: false }); };
    const lost = found.find((o) => o.prize), own = lost && this.hall.falls!.prize ? seedFind(this.hall, lost) : undefined;
    dugFinds(this.hall, n, own).forEach((at, k) => lies(k, at));
    up.forEach((at, k) => lies(n + k, at));
    if (own) lies(this.finds.length - 1, own);
    this.layLumps();
    // (and the wall behind his carving goes with it)
    { const w = this.walls[0]; if (w) w.broken = true; }
    // (the bay he is set down on holds: he has not so much as moved)
    for (const k of thinOf(this.hall)) if (k !== first - 1) this.thin.set(k, { t: -1, gone: false });
    host.setDown?.(leftOf(h, first) - FALLS.beside, h.y, 1);
    this.mode = 'fall'; this.above = true;
    host.moment?.(DUG_MOMENTS.fell);
  }
  /**
   * ITS ROCK STOPS HIS HEAD (READ-2 somersaulted inside it): the game lets him up through any floor, and out of a tunnel he hopped into the rock over it and through. Under a roof of his he bumps his head, as
   * under any ceiling stone (ceilingStone.ts), over the way out too, as far as the level's own rock lies there. Whoever holds on is the hand's to move (dugHall.ts)
   */
  private was: { x: number; y: number } | null = null;
  rock(host: PieceHost) {
    const h = this.hall, p = host.player, was = this.was;
    this.was = { x: p.x, y: p.y };
    if (!was || this.holds || p.dugHold || p.hanging || p.climbing || this.away(p.x, p.y) > 400 || Math.hypot(p.x - was.x, p.y - was.y) > 80) return;
    const r = rowAt(h, was.y - 2), n = dugCols(h);
    if (r < 2 && this.mode !== 'open') return;
    if (r < 1 || r > h.rows.length) return;
    const slabs: Array<{ x0: number; x1: number }> = [], B = CEIL.half, under = topOf(h, r), deep = under + CEIL.tall - p.y;
    if (deep <= 0) return;
    for (let c = Math.max(0, colAt(h, p.x) - 1); c <= Math.min(n - 1, colAt(h, p.x) + 1); c++) if (rockAt(h, c, r - 1)) slabs.push({ x0: leftOf(h, c), x1: leftOf(h, c + 1) });
    const over = r === h.out ? host.platforms.find((q) => q.type === 'solid' && !q.broken && Math.abs(q.x - leftOf(h, n)) < 2 && Math.abs(q.y + q.height - under) < 2) : undefined;
    if (over) slabs.push({ x0: over.x, x1: over.x + over.width });
    const hit = slabs.filter((q) => p.x + B > q.x0 && p.x - B < q.x1);
    if (!hit.length) return;
    // (his head only grazes the rock's edge, there is a shaft beside it: by it he goes. Else it stops him; one who has just let go of it, his head was a little in it already)
    let x0 = Math.min(...hit.map((q) => q.x0)), x1 = Math.max(...hit.map((q) => q.x1));
    for (const q of slabs) { if (Math.abs(q.x1 - x0) < 2) x0 = q.x0; if (Math.abs(q.x0 - x1) < 2) x1 = q.x1; }
    const left = p.x + B - x0, right = x1 - p.x + B, by = Math.min(left, right);
    if (by <= CEIL.graze || (deep > BUMP && by <= 2 * B)) p.x = left < right ? x0 - B : x1 + B;
    else if (deep <= BUMP) { p.y += deep; p.vy = Math.max(0, p.vy); }
    this.was = { x: p.x, y: p.y };
  }
  /** put back: the hall stays as he dug it; its thin bays are whole again */
  respawn() {
    this.drops.length = 0;
    if (this.ride) { this.ride.slab.broken = true; this.ride = null; }
    if (this.mode === 'breath') { this.mode = 'whole'; return; }
    if (this.mode === 'fall') this.mode = 'open';
    this.lumps.forEach((_, i) => this.breaks(i, false));
    if (!this.thin.size) return;
    for (const q of this.thin.values()) { q.t = -1; q.gone = false; }
    for (const q of this.finds) if (q.at && q.down) { q.down = undefined; Object.assign(q.it, findAt(this.hall, q.at)); }
    this.set(this.his.rows);
  }

  draw(ctx: CanvasRenderingContext2D, layer: PieceLayer, host: PieceHost) {
    const h = this.hall, v = host.view, x0 = v.x - 20, x1 = v.x + v.w / v.zoom + 20, y0 = v.y - 20, y1 = v.y + v.h / v.zoom + 20, n = dugCols(h), foot = topOf(h, h.rows.length), right = leftOf(h, n);
    if (layer === 'screen') { this.drawFall(ctx, host); return; }
    if (this.liesOver) return;
    // (a gray toy's backdrop is drawn in 'world', over 'back': its hollows are drawn there too, pieces/grayPiece.ts)
    if (layer === 'world' && this.stage.gray) this.draw(ctx, 'back', host);
    if (x1 < h.x0 || x0 > right + SHUT.wide) return;
    const paint = P.HALL.load(), box = (this.sees = { x0, y0, x1, y1 }); // [ENG-W6MUD]
    if (layer === 'back' && paint) {
      // [ENG-W6MUD] the old hall's wall behind what he dug, darker going down; the hall's light down his shafts, lying where he would land
      const L = Math.max(h.x0, x0), R = Math.min(right, x1);
      // (the ground beside the hall ends in a ragged edge, as at a cliff: earth behind it, or a strip of sky lay between the two)
      if (!this.joins) { this.joins = []; for (const q of this.stage.platforms) if (q.type === 'solid' && q.style && q.width > 90) { const side = Math.abs(q.x - right) < 3 ? 'r' : Math.abs(q.x + q.width - h.x0) < 3 ? 'l' : null; if (side) this.joins.push({ side, y: q.y + P.JOIN.under, h: q.height - 2 * P.JOIN.under }); } }
      for (const q of this.joins) P.joinOn(ctx, q.side, q.side === 'r' ? right - 1 : h.x0 + 1, q.y, q.h, h.x0, h.y, box, 'earth', q.h > 400 ? P.JOIN.deep : P.JOIN.wide);
      for (let r = 1; r < h.rows.length; r++) for (let c = 0; c < n; c++) if (!rockAt(h, c, r)) { const X = leftOf(h, c), y = topOf(h, r); if (X < R && X + BAY.w > L && y < y1 && y + BAY.h > y0) { const t = r === 1 ? P.CROWN : 0; if (t) P.crown(ctx, X, y); P.runOn(ctx, 'back', X, y + t, BAY.w, BAY.h + 1 - t, h.x0, h.y, box); ctx.fillStyle = `rgba(6, 7, 9, ${Math.min(0.3, 0.035 * (r - 1))})`; ctx.fillRect(X, y, BAY.w, BAY.h + 1); } }
      const lit = (c: number) => c >= 0 && c < n && !rockAt(h, c, 1) && !this.drops.some((d) => d.c === c && d.at > this.now);
      for (let c = 0; c < n; c++) { if (leftOf(h, c) > x1 || leftOf(h, c + 1) < x0 || !lit(c)) continue; let k = 1; while (!rockAt(h, c, k + 1)) k++; P.over(ctx, 'sun', leftOf(h, c), h.y, BAY.w, topOf(h, k + 1) - h.y); P.over(ctx, 'pool', leftOf(h, c) + 10, topOf(h, k + 1) - 13, BAY.w - 20, 20); }
      const w = this.hollow();
      if (w) {
        // (his way out runs on under the rock over it: the old wall stands behind him there too, stones over his head, and before the hall has fallen its earth beside him, broken, not cut)
        const m = P.mouth(w.w, 'wall'); P.runOn(ctx, 'back', right, w.y, w.w - m, BAY.h, h.x0, h.y, box); P.joinOn(ctx, 'r', right + w.w - m, w.y, BAY.h, h.x0, h.y, box, 'back', m); P.joinOn(ctx, 'r', right - 1, w.y - 16, 17, h.x0, h.y, box, 'earth', Math.min(P.JOIN.deep, w.w)); P.underside(ctx, right, w.y, w.w);
        if (rockAt(h, n - 1, w.r)) P.dawn(ctx, right, w.y, w.w, BAY.h);
      }
      this.drawDoor(ctx);
      return;
    }
    if (layer === 'back') {
      for (let r = 1; r < h.rows.length; r++) { const y = topOf(h, r); if (y < y1 && y + BAY.h > y0) { ctx.fillStyle = DEEP[Math.min(r, DEEP.length) - 1]; ctx.fillRect(Math.max(h.x0, x0), y, Math.min(right, x1) - Math.max(h.x0, x0), BAY.h + 1); } }
      // (the hall's light falls down his shafts and lies where he would land; bays open side by side let in one light, not stripes of it)
      const lit = (c: number) => c >= 0 && c < n && !rockAt(h, c, 1) && !this.drops.some((d) => d.c === c && d.at > this.now);
      for (let c = 0; c < n; c++) {
        if (leftOf(h, c) > x1 || leftOf(h, c + 1) < x0 || !lit(c)) continue;
        let k = 1; while (!rockAt(h, c, k + 1)) k++;
        const X = leftOf(h, c), foot = topOf(h, k + 1), l = lit(c - 1), r = lit(c + 1);
        ctx.fillStyle = 'rgba(255, 251, 232, 0.045)';
        for (const m of [30, 70, 110]) { const a = l ? 0 : m, b = r ? 0 : m; ctx.fillRect(X + a, h.y, BAY.w - a - b, foot - h.y); }
        ctx.fillStyle = 'rgba(255, 251, 232, 0.5)'; ctx.fillRect(X + (l ? 0 : 50), foot - 9, BAY.w - (l ? 0 : 50) - (r ? 0 : 50), 9);
      }
      this.drawDoor(ctx);
      return;
    }
    if (paint) { for (const b of this.blocks) if (b.x < x1 && b.x + b.w > x0 && b.y < y1 && b.y + b.h > y0) P.runOn(ctx, 'earth', b.x, b.y - (b.y > h.y ? 1 : 0), b.w, b.h + 1, h.x0, h.y, box); } // [ENG-W6MUD]
    else ctx.fillStyle = GRAY.rock;
    if (!paint) for (const b of this.blocks) if (b.x < x1 && b.x + b.w > x0 && b.y < y1 && b.y + b.h > y0) ctx.fillRect(b.x, b.y - (b.y > h.y ? 1 : 0), b.w, b.h + 1);
    for (const w of this.walls) if (!w.broken && w.x < x1 && w.x + w.width > x0) this.drawShut(ctx, w);
    // (deeper than any screen shows under his feet: upright a strip of sky lay under the ground)
    if (paint) P.runOn(ctx, 'earth', h.x0, foot, right - h.x0, 1200, h.x0, h.y, box); // [ENG-W6MUD]
    else { ctx.fillStyle = GRAY.deep; ctx.fillRect(h.x0, foot, right - h.x0, 1200); }
    // [ENG-W6MUD] (before it has fallen: its earth ends broken beside his way out)
    const way = paint ? this.hollow() : null; if (way && rockAt(h, n - 1, way.r)) P.sides(ctx, right, way.y, { floor: false, roof: false, left: true, right: false });
    // the edge, side by side, and the marks of his claws on it
    ctx.lineCap = 'round';
    // (a column that has still to fall looks whole)
    const waits = (c: number, r: number) => this.drops.length > 0 && this.drops.some((d) => d.c === c && d.at > this.now && rowAt(h, d.y + 1) === r);
    for (let r = 0; r < h.rows.length; r++) for (let c = 0; c < n; c++) {
      if (rockAt(h, c, r) || waits(c, r)) continue;
      const X = leftOf(h, c), Y = topOf(h, r);
      if (X > x1 || X + BAY.w < x0 || Y > y1 || Y + BAY.h < y0) continue;
      if (paint) { // [ENG-W6MUD]
        const L = r > 0 && rockAt(h, c - 1, r), R = r > 0 && rockAt(h, c + 1, r), up = r > 0 && rockAt(h, c, r - 1), his = r > 0 && !(r === h.out && c > h.falls!.door.c), on = (s: 'L' | 'R' | 'C') => this.leads.has(`${c},${r},${s}`);
        P.sides(ctx, X, Y, { floor: rockAt(h, c, r + 1) && !this.thin.has(thinKey(h, c, r + 1)), roof: up, left: L, right: R });
        if (his) { if (up) P.claws(ctx, X, Y, 'roof', on('C')); if (L) P.claws(ctx, X, Y, 'left', on('L')); if (R) P.claws(ctx, X, Y, 'right', on('R')); }
        continue;
      }
      ctx.strokeStyle = GRAY.line; ctx.lineWidth = 5; ctx.beginPath();
      if (rockAt(h, c, r + 1)) { ctx.moveTo(X, Y + BAY.h); ctx.lineTo(X + BAY.w, Y + BAY.h); }
      if (r > 0) { if (rockAt(h, c, r - 1)) { ctx.moveTo(X, Y); ctx.lineTo(X + BAY.w, Y); } if (rockAt(h, c - 1, r)) { ctx.moveTo(X, Y); ctx.lineTo(X, Y + BAY.h); } if (rockAt(h, c + 1, r)) { ctx.moveTo(X + BAY.w, Y); ctx.lineTo(X + BAY.w, Y + BAY.h); } }
      ctx.stroke();
      // (his marks, on what he dug; the way out is not his)
      if (r === 0 || (r === h.out && c > h.falls!.door.c)) continue;
      // bright on the way that leads out, worn everywhere else
      const lit = (s: 'L' | 'R' | 'C') => this.leads.has(`${c},${r},${s}`);
      const strokes = (on: boolean) => {
        ctx.strokeStyle = on ? GRAY.mark : GRAY.worn; ctx.lineWidth = on ? 3 : 2.5; ctx.beginPath();
        if (rockAt(h, c, r - 1) && lit('C') === on) for (let k = 0; k < 4; k++) for (let i = -1; i < 2; i++) { const x = X + 44 + k * 78 + i * 8; ctx.moveTo(x, Y - 6); ctx.lineTo(x + 5, Y - 24 - (i ? 0 : 5)); }
        for (const d of [-1, 1]) if (rockAt(h, c + d, r) && lit(d < 0 ? 'L' : 'R') === on) { const x = d < 0 ? X : X + BAY.w; for (let k = 0; k < 2; k++) for (let i = -1; i < 2; i++) { const y = Y + 38 + k * 64 + i * 8; ctx.moveTo(x + d * 6, y); ctx.lineTo(x + d * (24 + (i ? 0 : 5)), y + 5); } }
        ctx.stroke();
      };
      strokes(false); strokes(true);
    }
    for (const q of h.rubble ?? []) this.drawRubble(ctx, q);
    this.lumps.forEach((q, k) => { if (q.gone) return; const b = lumpBox(h, q), from = this.dug[(q.c * 7 + q.r * 11 + k) % Math.max(1, this.dug.length)]; if (b.x < x1 + 20 && b.x + b.w > x0 - 20 && b.y < y1 && b.y + b.h > y0) paint ? P.lump(ctx, q.look, b.x, b.y) /* [ENG-W6MUD] */ : drawLump(ctx, q.look, b.x, b.y, b.w, b.h, this.piece && from ? (c, X, Y, W, H) => this.piece!(c, from, X, Y, W, H) : undefined); });
    this.drawThin(ctx, x0, y0, x1, y1);
    if (host.t !== this.now) this.falling(host.t);
    // (a gray toy's backdrop lies over the game's own pickups too)
    if (this.stage.gray) for (const { it } of this.finds) if (!it.collected && !it.hidden) { if (it.type === 'find') { ctx.save(); ctx.translate(it.x, it.y); drawPlainFind(ctx, it, host.t); ctx.restore(); } else drawStand(ctx, 'petal', it.x, it.y, 24, MATERIALS.stone); }
    if (this.stage.gray) for (const { it } of this.things) if (!it.collected) drawStand(ctx, it.type === 'heart' ? 'heart' : 'petal', it.x, it.y, 24, MATERIALS.stone);
    this.drawDrops(ctx, x0, y0, x1, y1);
    if (this.grit.length) { const was = ctx.globalAlpha; ctx.fillStyle = MATERIALS.stone.open; for (const g of this.grit) { ctx.globalAlpha = was * Math.min(1, g.t / 0.3) * 0.8; ctx.beginPath(); ctx.arc(g.x, g.y, g.r, 0, Math.PI * 2); ctx.fill(); } ctx.globalAlpha = was; }
  }
  /** [ENG-W6MUD] the rest of his way out, past the hall's side, under the rock that goes on over it: how high it begins, how far that rock reaches (px), its row */
  private under: { y: number; w: number; r: number } | null | undefined;
  private hollow() {
    if (this.under === undefined) {
      const h = this.hall, d = h.falls?.door, right = leftOf(h, dugCols(h)), y = d ? topOf(h, d.r) : 0, q = d && this.stage.platforms.find((p) => p.type === 'solid' && Math.abs(p.x - right) < 3 && Math.abs(p.y + p.height - y) < 3);
      this.under = q ? { y, w: q.width, r: d!.r } : null;
    }
    return this.under;
  }
  /** [ENG-W6MUD] where the ground stands against the hall's two sides */
  private joins: Array<{ side: 'l' | 'r'; y: number; h: number }> | null = null;
  /** the wall behind his carving: one smooth stone of the hall from floor to roof, nothing on it to hold on to */
  private drawShut(ctx: CanvasRenderingContext2D, w: Platform) {
    if (P.HALL.load()) { P.shutWall(ctx, w.x, w.y, w.width, w.height, { x0: -Infinity, y0: this.sees.y0, x1: Infinity, y1: this.sees.y1 }); return; } // [ENG-W6MUD]
    ctx.fillStyle = GRAY.rock; ctx.fillRect(w.x, w.y, w.width, w.height);
    ctx.fillStyle = GRAY.deep; ctx.fillRect(w.x + w.width - 9, w.y, 9, w.height);
    ctx.strokeStyle = GRAY.line; ctx.lineWidth = 4; ctx.strokeRect(w.x, w.y, w.width, w.height);
  }
  /** broken stone of the carving, in a heap: each square two or three lumps, tipped and shifted, each with a piece of his carving from somewhere else on it, so that no line of it
   *  runs on from stone to stone. Flat on top, where he stands */
  private drawRubble(ctx: CanvasRenderingContext2D, q: Dug) {
    if (P.HALL.load()) { P.heap(ctx, leftOf(this.hall, q.x), topOf(this.hall, q.y), q.x * 5 + q.y * 3); return; } // [ENG-W6MUD]
    const X = leftOf(this.hall, q.x), Y = topOf(this.hall, q.y), W = BAY.w, H = BAY.h, s = (q.x * 5 + q.y * 3) % 4, his = this.dug, cut = W * (0.42 + s * 0.06), low = H * (0.5 + (s % 3) * 0.08);
    ctx.fillStyle = GRAY.deep; ctx.fillRect(X, Y, W, H + 1);
    // (left lump, right lump over a flat one: the seams of a square meet no seam of the next)
    const lumps: ReadonlyArray<readonly [ReadonlyArray<readonly [number, number]>, number]> = [
      [[[2, 0], [cut - 5, 0], [cut + 16, low], [cut - 14, H], [0, H], [6, low * 0.8]], -0.07 - s * 0.02],
      [[[cut + 5, 0], [W - 2, 0], [W - 8, low - 5], [cut + 25, low - 4]], 0.09 - s * 0.03],
      [[[cut + 24, low + 5], [W - 5, low + 4], [W, H], [cut - 4, H]], 0.05 + s * 0.03],
    ];
    lumps.forEach(([at, lean], k) => {
      const from = his[(q.x * 7 + q.y * 11 + k * 5) % Math.max(1, his.length)];
      ctx.save();
      ctx.beginPath(); at.forEach(([x, y], i) => (i ? ctx.lineTo(X + x, Y + y) : ctx.moveTo(X + x, Y + y))); ctx.closePath();
      ctx.save(); ctx.clip();
      ctx.translate(X + W / 2 + (k - 1) * 26, Y + H / 2 + (s - 1.5) * 12); ctx.rotate(lean * 1.6);
      if (this.piece && from) this.piece(ctx, from, -W * 0.7, -H * 0.85, W * 1.4, H * 1.7); else { ctx.fillStyle = GRAY.rock; ctx.fillRect(-W, -H, W * 2, H * 2); }
      ctx.restore();
      ctx.strokeStyle = GRAY.line; ctx.lineWidth = 5; ctx.lineJoin = 'round';
      ctx.beginPath(); at.forEach(([x, y], i) => (i ? ctx.lineTo(X + x, Y + y) : ctx.moveTo(X + x, Y + y))); ctx.closePath(); ctx.stroke();
      ctx.restore();
    });
  }
  /** the slabs that fall, and the ones that shake before they do */
  private drawDrops(ctx: CanvasRenderingContext2D, x0: number, y0: number, x1: number, y1: number) {
    for (const d of this.drops) {
      const t = Math.max(0, this.now - d.at), a = d.held ? 1 : Math.max(0, 1 - Math.max(0, t - 0.3) / (FALLS.drop - 0.3)), at = Math.min(d.land, d.y + 750 * t * t) + (t ? 0 : Math.max(0, 1 - (d.at - this.now) / 0.25) * Math.sin(this.now * 70 + d.y) * 3);
      if (a <= 0 || d.x > x1 || d.x + BAY.w < x0 || at > y1 || at + BAY.h < y0) continue;
      const was = ctx.globalAlpha; ctx.globalAlpha = was * a;
      if (d.earth) { if (!P.HALL.load() || !P.crust(ctx, d.x, at, BAY.w, BAY.h, 0.7, this.now)) drawCrust(ctx, d.x, at, BAY.w, BAY.h, 0.7, this.now); ctx.globalAlpha = was; continue; }
      const q = { x: d.c, y: rowAt(this.hall, d.y + 1) };
      if (this.piece && this.dug.some((k) => k.x === q.x && k.y === q.y)) this.piece(ctx, q, d.x, at, BAY.w, BAY.h + 1);
      else if (P.HALL.load()) P.runOn(ctx, 'earth', d.x, at, BAY.w, BAY.h + 1, this.hall.x0, at - d.y + this.hall.y, { x0, y0, x1, y1 });
      else { ctx.fillStyle = GRAY.rock; ctx.fillRect(d.x, at, BAY.w, BAY.h + 1); }
      if (t > 0 && P.HALL.load()) P.HALL.put(ctx, 'broken', d.x, at); /* [ENG-W6MUD] */ else if (t > 0) { ctx.strokeStyle = GRAY.line; ctx.lineWidth = 4; ctx.strokeRect(d.x + 3, at + 3, BAY.w - 6, BAY.h - 6); }
      ctx.globalAlpha = was;
    }
  }
  /** the squares as a picture of their own, for a hall whose dig is laid with it and was never played (a toy's) */
  private squares(): PictureLook {
    const n = dugCols(this.hall), rows = this.hall.rows.length, dug = new Set(this.dug.map((q) => q.y * n + q.x));
    return {
      round: MATERIALS.stone.round,
      rect: (w, h) => { const s = h > w ? Math.min((w * 0.97) / n, 46) : (h * 0.945) / rows; return { x: (w - s * n) / 2, y: h > w ? h * 0.156 : (h - s * rows) / 2, w: s * n, h: s * rows }; },
      draw: (ctx, x, y, w, h) => {
        const a = w / n, b = h / rows;
        for (let r = 0; r < rows; r++) for (let c = 0; c < n; c++) {
          const open = r === 0 || dug.has(r * n + c);
          ctx.fillStyle = open ? MATERIALS.stone.open : GRAY.rock; ctx.fillRect(x + c * a, y + r * b, a + 0.6, b + 0.6);
          if (open && r > 0) { ctx.strokeStyle = GRAY.line; ctx.lineWidth = 2; ctx.strokeRect(x + c * a + 1.5, y + r * b + 1.5, a - 3, b - 3); }
        }
      },
    };
  }
  /** (ENG-LIGHT) while the carving falls apart its stage lies whole over the picture, dimmed (drawFall), till it opens on him: nothing under it is drawn, not the sky (stagePiece.types.ts hides), not this hall */
  private get liesOver(): boolean {
    const fresh = this.mode === 'whole' && !!this.look && this.fresh > 0;
    if (!isLean() || (!fresh && !this.holds)) return false;
    const t = fresh ? 0 : this.t;
    return (this.handed || t >= 0.25) && Math.max(0, (t / this.long - FALLS.open) / (1 - FALLS.open)) <= FALLS.window;
  }
  hides(v: { x0: number; x1: number; y0: number; y1: number }) { return this.liesOver ? v : null; }
  /**
   * IT FALLS IN THE CARVING (the lead and DIRECT-52, 12-23): the picture is where he dug it and as big, all dark round it, so his shape is the one he knows. What he hollowed
   * turns to cracked stone; then shaft after shaft drops out of it and leaves the white shape, the way out lit at the last. He is rubbed out where he was and drawn again on the
   * top line, by his first shaft, and there the view goes in: the picture grows till that little shaft is the big one, and opens on it, and on him
   */
  private drawFall(ctx: CanvasRenderingContext2D, host: PieceHost) {
    const fresh = this.mode === 'whole' && !!this.look && this.fresh > 0;
    if (!fresh && !this.holds) return;
    const look = (this.look ??= this.squares()), h = this.hall, v = host.view, p = host.player, w = v.w * v.zoom, hh = v.h * v.zoom, L = this.long, t = fresh ? 0 : this.t, was = ctx.globalAlpha, n = dugCols(h);
    const soft = (q: number) => { const u = Math.max(0, Math.min(1, q)); return u * u * (3 - 2 * u); }, crack = soft(t / (L * FALLS.crack)), open = Math.max(0, (t / L - FALLS.open) / (1 - FALLS.open));
    // (from the picture's place to the hall's own, as the stage is framed: square on bay)
    const R0 = look.rect(w, hh), dive = soft(open / FALLS.dive), mix = (q: number, k: number) => q + (k - q) * dive;
    const R = { x: mix(R0.x, (h.x0 - v.x) * v.zoom), y: mix(R0.y, (topOf(h, 0) - v.y) * v.zoom), w: mix(R0.w, n * BAY.w * v.zoom), h: mix(R0.h, h.rows.length * BAY.h * v.zoom) }, a = R.w / n, b = R.h / h.rows.length;
    // (him, on the top line and out there: his middle, and how big)
    const him = { x: mix(R0.x + ((p.x - h.x0) / BAY.w) * (R0.w / n), (p.x - v.x) * v.zoom), y: mix(R0.y + b / 2, (p.y - HIM * 0.44 - v.y) * v.zoom), s: mix(Math.min(R0.w / n, R0.h / h.rows.length), HIM * v.zoom) };
    ctx.save();
    // (this layer comes at the stage's own scale: from here on in the phone's px)
    ctx.scale(1 / v.zoom, 1 / v.zoom);
    if (open > FALLS.window) {
      const r = him.s * 0.7 + soft((open - FALLS.window) / (1 - FALLS.window)) * Math.hypot(Math.max(him.x, w - him.x), Math.max(him.y, hh - him.y));
      ctx.beginPath(); ctx.rect(0, 0, w, hh); ctx.moveTo(him.x + r, him.y); ctx.arc(him.x, him.y, r, 0, Math.PI * 2); ctx.clip('evenodd');
    }
    ctx.globalAlpha = was * (this.handed ? 1 : Math.min(1, t / 0.25));
    // (the stage lies dimmed round it as it did round the picture; a phone turned meanwhile: dark)
    if (!look.world?.(ctx, w, hh)) { ctx.fillStyle = look.round; ctx.fillRect(0, 0, w, hh); }
    // (each shaft that goes jolts it)
    const j = this.jolt < 0 ? 0 : Math.max(0, 1 - (t - this.jolt) / 0.22) * Math.min(4, a * 0.09);
    ctx.translate(Math.sin(t * 90) * j, Math.cos(t * 71) * j);
    look.draw(ctx, R.x, R.y, R.w, R.h, { since: (x) => (this.went.has(x) ? t - this.went.get(x)! : -1), wide: a / b });
    const his = this.dug.filter((q) => q.y > 0), top = ctx.globalAlpha;
    for (const q of his) {
      if (this.went.has(q.x)) continue;
      const x = R.x + q.x * a, y = R.y + q.y * b, s = (q.x * 7 + q.y * 5) % 4;
      ctx.globalAlpha = top; if (drawGoing(ctx, q.x, q.y, x, y, a, b, crack)) continue; // [ENG-W6MUD]
      ctx.globalAlpha = top * crack * 0.5; ctx.fillStyle = GRAY.rock; ctx.fillRect(x, y, a + 0.5, b + 0.5);
      // (the cracks run ahead of the gray: it is a floor that is about to go, not his dig taken back)
      ctx.globalAlpha = top; ctx.strokeStyle = GRAY.line; ctx.lineWidth = Math.max(1.2, a * 0.05); ctx.lineJoin = ctx.lineCap = 'round';
      ctx.beginPath(); ctx.moveTo(x + a * (0.3 + s * 0.1), y + b * 0.12);
      for (const [k, d] of [[0.34, 0.16], [0.56, -0.12], [0.88, 0.1]] as const) if (crack >= k * 0.3) ctx.lineTo(x + a * (0.4 + s * 0.06 + (s % 2 ? d : -d)), y + b * k);
      ctx.stroke();
    }
    // (the way out, lit when the last of it has gone)
    const door = h.falls?.door;
    if (door && this.mode === 'fall' && !this.goes.size) { ctx.globalAlpha = top * soft((t - this.jolt) / 0.2); if (P.HALL.load()) P.over(ctx, 'dawn', R.x + (door.c + 1) * a, R.y + door.r * b, R.w - (door.c + 1) * a, b); /* [ENG-W6MUD] */ else { ctx.fillStyle = GRAY.door; ctx.fillRect(R.x + (door.c + 1) * a, R.y + door.r * b, R.w - (door.c + 1) * a, b); } }
    // (the slabs: out of the picture's foot and gone)
    for (const q of his) {
      const at = this.went.get(q.x), u = at === undefined ? 1 : (t - at) / FALLS.slab;
      if (u >= 1) continue;
      ctx.globalAlpha = top * Math.min(1, (1 - u) * 2.5);
      const x = R.x + q.x * a, y = R.y + q.y * b + b * 6 * u * u;
      if (look.piece) look.piece(ctx, q, x + 1, y + 1, a - 2, b - 2); else { ctx.fillStyle = GRAY.rock; ctx.fillRect(x + 1, y + 1, a - 2, b - 2); }
      if (drawGoing(ctx, q.x, q.y, x, y, a, b, 0.9) && P.HALL.load()) { P.over(ctx, 'broken', x, y, a, b); continue; } // [ENG-W6MUD]
      ctx.strokeStyle = GRAY.line; ctx.lineWidth = Math.max(1.2, a * 0.05); ctx.strokeRect(x + 2, y + 2, a - 4, b - 4);
    }
    // (there is one of him: gone from where he was before he is by his shaft)
    ctx.globalAlpha = top;
    const gone = t / (L * FALLS.crack), back = (t / L - FALLS.crack) / (FALLS.gone - FALLS.crack);
    if (this.mode !== 'fall') { if (gone < 1) { ctx.translate(R.x, R.y); ctx.scale(a, b); look.him?.(ctx, null, 1 - gone, gone > 0); } }
    else if (back > 0.4) { ctx.translate(him.x, him.y); ctx.scale(him.s, him.s); look.him?.(ctx, { x: 0, y: 0 }, Math.min(1, (back - 0.4) / 0.6), back < 1); }
    ctx.restore();
  }
  /** the thin squares: a crust of earth over a hollow, that sags and lets the light through once he has trodden on it (crustArt.ts) */
  private drawThin(ctx: CanvasRenderingContext2D, x0: number, y0: number, x1: number, y1: number) {
    const h = this.hall;
    for (const [k, q] of this.thin) {
      if (q.gone) continue;
      const { c, r } = thinAt(h, k), X = leftOf(h, c), Y = topOf(h, r);
      if (X > x1 || X + BAY.w < x0 || Y > y1 || Y + BAY.h * 2 < y0) continue;
      if (P.HALL.load() && P.crust(ctx, X, Y, BAY.w, BAY.h + 1, q.t < 0 ? 0 : Math.min(1, q.t / this.breath), Math.max(0, q.t), BAY.h)) continue; // [ENG-W6MUD]
      drawCrust(ctx, X, Y, BAY.w, BAY.h + 1, q.t < 0 ? 0 : Math.min(1, q.t / this.breath), Math.max(0, q.t), BAY.h);
    }
  }
  /** the low way out, from the door's square on: a stone lintel where it begins, seen once the hall has fallen */
  private drawDoor(ctx: CanvasRenderingContext2D) {
    const h = this.hall, d = h.falls?.door;
    if (!d || h.out === undefined || this.drops.some((q) => q.c >= d.c && q.at > this.now)) return;
    const x = leftOf(h, d.c + 1), y = topOf(h, d.r), n = leftOf(h, dugCols(h));
    if (P.HALL.load()) { P.dawn(ctx, x, y, n + (this.hollow()?.w ?? 0) - x, BAY.h); P.HALL.put(ctx, 'lintel', x, y - 2); return; } // [ENG-W6MUD]
    if (n > x) { ctx.fillStyle = GRAY.door; ctx.fillRect(x, y, n - x, BAY.h); }
    ctx.fillStyle = GRAY.line; ctx.fillRect(x - 30, y, 60, 18); ctx.fillRect(x - 20, y + 18, 40, 8); // (its lintel alone: a post stood in it like a gate that is shut)
  }
}
export const DUG_HALL_PIECE: PieceKind = { id: 'dugHall', start: (stage: GeneratedStage, host) => (stage.dug?.length ? new DugHallPiece(stage, host.easy) : null), more: (stage, host) => (stage.dug ?? []).slice(1).map((_, k) => new DugHallPiece(stage, host.easy, k + 1)) };
