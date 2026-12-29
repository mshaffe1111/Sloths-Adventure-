/**
 * pieces/stickInsectPiece — THE STICK INSECTS on the piece hook (stickInsect.ts has the rules; its embers are fireLine.ts's, run by `Fires`; ENG-W9FIRE). It moves the branch, its floors and him with them, and draws it: till a
 * spark falls on it a branch like any other but for its closed eyes. A STAND-IN in gray. It names no stage.
 */
import { sound } from '../audio.ts';
import type { ClawRoot } from '../clawRoot.ts';
import { isTop } from '../clawRoot.ts';
import { HELD, heldLine, lineOf } from '../emberBranch.ts';
import { branchLeaves, drawGlow, EMBER, Sparks } from '../emberArt.ts';
import { FIRE, type Fire } from '../fireLine.ts';
import type { PieceHost, PieceHurt, PieceKind, PieceLayer, StagePiece } from '../stagePiece.types.ts';
import { drawPickupArt } from '../stageArt.ts';
import { atOnce, bestAt, costs, dry, inRow, leafOf, longer, newStick, rainOver, rains, sideOf, STICK, stepsOf, stepStick, type Stick, type StickHim, type StickRow, type Side, wrongTap } from '../stickInsect.ts';
import { type LegPose, POSE, stickPose, type StickFace, type StickLook } from '../stickPose.ts';
import { inCanopy, paintBough, paintBrolly, paintStick, wearCanopy } from '../canopyPaint.ts'; // (in paint: ART-W6)
import type { Platform } from '../types.ts';
import { Fires, type FireEvent } from './firePiece.ts';

export const STICK_MOMENTS = { giggles: 'stick:giggles', home: 'stick:home', afraid: 'stick:afraid', dares: 'stick:dares', down: 'stick:down' } as const;
/** a spark out of the leaves: it glows, falls, and is out on whatever it meets */
interface Drop { x: number; y: number; wait: number; phase: 'glow' | 'falls'; t: number }
type Home = { x0: number; x1: number; y: number; tops: Array<{ x0: number; x1: number }> };
/** where each was laid: a level played again begins with it there */
const homes = new WeakMap<object, Home>();
const H_UP = STICK.hat.up;
const smoothTo = (u: number): number => { const v = Math.max(0, Math.min(1, u)); return v * v * (3 - 2 * v); };
const BODY = '#6b5a45', LIT = '#8b7759', DARK = '#33291f', LEAF = '#7fa06a';

/** it is on its way, or hidden: nothing to stand on */
const OFF: ReadonlySet<Stick['phase']> = new Set(['climbs', 'up', 'down', 'creeps', 'over']);

export class StickInsectPiece implements StagePiece {
  readonly kind = 'stickInsect';
  readonly neverOnEasy = true as const;
  readonly layers: readonly PieceLayer[] = ['world', 'front'];
  readonly runs: Stick[];
  readonly fires: Fires;
  readonly sparks = new Sparks();
  /** Dot has said what helps here, by insect */
  private readonly spoke = new Set<number>();
  readonly log: Array<{ t: number; what: 'giggles' | 'told' | 'no' | 'step' | 'home' | 'afraid' | 'dares' | 'over' | 'climbs' | 'down' | 'back' | 'rain' | 'wet' | 'spark' | 'singed' | 'marked' | 'shakes' | 'gift'; row: number; k: number }> = [];
  readonly heard: string[] = [];
  private readonly mine = new Map<Fire, number>();
  /** what rains on each now; and how far each has its leaf open (0..1) */
  readonly rain: Drop[][];
  private readonly brolly: number[];
  /** the ember, or the rain, of this step is still to come by */
  private readonly due: Array<{ ember: boolean; rain: boolean; hit: boolean; /** embers of this step still to go by him; and is it a row */ left: number; row: boolean; clean: boolean }>;
  /** how high the leaves hang over the way (px), place by place */
  private readonly roofs: ReadonlyArray<{ x0: number; x1: number; y: number }>;
  private readonly fate: Array<'past' | 'touch' | null>;
  private readonly plats: Array<Array<{ q: Platform; x: number }>>;
  private readonly home: Home[];
  private readonly was: Array<{ dx: number; lift: number }>;
  /** THE MARKS ON IT: where along it (px from its tail), on top or under, how long since (s); and how far they are gone (0..1), by insect */
  readonly marks: Array<Array<{ at: number; side: 1 | -1; t: number }>>;
  private readonly fades: number[];
  /** it winces: how long since (s); it shakes itself: how long since (s) */
  private readonly winces: number[];
  private readonly shakes: number[];
  /** its embers run on the other side from the list's, till it rains or he is asked again; and the side the last one ran on */
  private readonly turned: boolean[] = [];
  private readonly last: Array<1 | -1 | undefined> = [];
  /** what is raining on it now is this step's: where it holds its leaf */
  private readonly over: Array<Side | undefined>;
  /** ALONE: the spark that falls on it before he is there: how long since it began to glow (s; -1: not yet), and has it landed */
  private readonly scene: Array<{ t: number; lit: boolean }>;
  /** the stumps across the branches it creeps along */
  private readonly stumps: ReadonlyArray<{ x0: number; x1: number; up: number }>;
  /** how wide its eyes are open now, as drawn */
  private readonly eyes: number[];
  /** how afraid it hangs there, as drawn (0..1, stickPose.ts) */
  readonly fear: number[];
  /** a tap that did him no good: how long since, by insect (s); and where he was the step before: on top or under, how high, and is he on his way up */
  private readonly flinch: number[];
  private tapped: { side: 1 | -1 | 0; y: number; rises: boolean } = { side: 0, y: 0, rises: false };
  /** a spark that costs a heart */
  private ow: PieceHurt | null = null;
  constructor(readonly rows: readonly StickRow[], readonly roots: readonly ClawRoot[], platforms: readonly Platform[], easy: boolean, all: readonly ClawRoot[] = []) {
    this.roofs = platforms.filter((q) => q.roof).map((q) => ({ x0: q.x, x1: q.x + q.width, y: q.y + q.height }));
    this.rain = rows.map(() => []); this.brolly = rows.map(() => 0); this.due = rows.map(() => ({ ember: false, rain: false, hit: false, left: 0, row: false, clean: false }));
    this.runs = rows.map((r) => newStick(r, undefined, easy)); this.flinch = rows.map(() => 9); this.fate = rows.map(() => null); this.eyes = rows.map(() => 0); this.fear = rows.map(() => 0); this.was = rows.map(() => ({ dx: 0, lift: 0 }));
    this.home = roots.map((r) => { let h = homes.get(r); if (!h) homes.set(r, (h = { x0: r.x0, x1: r.x1, y: r.y, tops: (r.tops ?? []).map((t) => ({ x0: t.x0, x1: t.x1 })) })); return h; });
    this.plats = roots.map((r) => platforms.filter((q) => isTop(r, q.id)).map((q) => ({ q, x: this.home[roots.indexOf(r)].tops[(r.tops ?? []).findIndex((t) => t.id === q.id)]?.x0 ?? q.x })));
    this.marks = rows.map(() => []); this.fades = rows.map(() => 0); this.winces = rows.map(() => 9); this.shakes = rows.map(() => 9); this.over = rows.map(() => undefined); this.scene = rows.map(() => ({ t: -1, lit: false })); this.stumps = all.flatMap((q) => q.stumps ?? []);
    this.hangs = this.roofs.flatMap((q) => rows.flatMap((w, i) => { const h = this.home[i], L = h.x1 - h.x0, far = w.next ? w.next.x + L + w.next.steps.length * (w.stride ?? STICK.stride) : h.x1 + w.steps.length * (w.stride ?? STICK.stride), a = Math.max(q.x0, h.x0 - 70), b = Math.min(q.x1, far + 70); return a < b && h.y - q.y > 60 && h.y - q.y < 420 ? [{ x0: a, x1: b, y: q.y - POSE.bough.in, y1: q.y - POSE.bough.in }] : []; })).sort((a, b) => a.x0 - b.x0);
    // (where the leaves leave off over its own way, a bare bough goes on from the one to the other: it never walks on air)
    rows.forEach((w, i) => { if (!w.next) return; const mine = this.hangs.filter((q) => q.x1 > this.home[i].x0 && q.x0 < w.next!.x + 400); mine.slice(1).forEach((q, k) => { const a = mine[k]; if (q.x0 - a.x1 > 4) this.hangs.push({ x0: a.x1 - 6, x1: q.x0 + 6, y: a.y1, y1: q.y }); }); });
    this.fires = new Fires((q, what, host) => this.told(q, what, host));
    rows.forEach((w, i) => { if (w.comes) this.runs[i].lift = this.runs[i].up = this.up((this.home[i].x0 + this.home[i].x1) / 2, this.home[i].y) + STICK.hides; this.lay(i); });
  }
  /** the leaves over x: so high over a branch at y (px) */
  private up(x: number, y: number): number { const b = this.hangs?.find((q) => q.y !== q.y1 && x > q.x0 && x < q.x1); if (b) return y - (b.y + ((b.y1 - b.y) * (x - b.x0)) / (b.x1 - b.x0)) - POSE.bough.in; let best: number = STICK.leaves, d = 60; for (const q of this.roofs) { const off = Math.max(q.x0 - x, x - q.x1, 0); if (off < d && y - q.y > 60 && y - q.y < 420) { d = off; best = y - q.y; } } return best; }
  private say(name: string, play: () => void) { this.heard.push(name); play(); }
  private told(q: Fire, what: FireEvent, host: PieceHost) { const i = this.mine.get(q); if (what === 'touch') this.threw = host.t; if (i !== undefined && (what === 'past' || what === 'touch')) { const d = this.due[i]; d.ember = --d.left > 0; if (what === 'touch') { d.hit = !d.row; d.clean = false; if (d.row) for (const [f, k] of this.mine) if (k === i) f.spec = { ...f.spec, teach: true }; /* (one mistake costs one heart, never two in one row: what else of it has him only bumps him. And it does not begin again: she steps when the rest is by) */ } else this.mark(i, host.player.x - this.roots[i].x0, q.spec.side, host); this.tally(i); if (what === 'touch') this.mine.delete(q); } }
  /** WHERE HE WAS NOT IT HAS IT: a small burnt mark, that smokes a while. Never one on another */
  private mark(i: number, at: number, side: 1 | -1, host: PieceHost) {
    const M = STICK.marks, L = this.roots[i].x1 - this.roots[i].x0, list = this.marks[i], free = (x: number) => x > 16 && x < L - 16 && !list.some((q) => q.side === side && Math.abs(q.at - x) < M.apart); let x = Math.max(18, Math.min(L - 18, at)); for (let k = 1; k < 24 && !free(x); k++) x = at + (k % 2 ? 1 : -1) * ((k + 1) >> 1) * M.apart;
    if (!free(x)) return;
    if (this.shakes[i] < STICK.shakes) list.length = 0; list.push({ at: x, side, t: 0 }); if (list.length > M.most) list.shift(); this.fades[i] = 0; this.winces[i] = 0;
    this.log.push({ t: host.t, what: 'marked', row: i, k: this.runs[i].k }); this.say('winces', () => sound.playHiss(0));
  }
  /** the rain is over, or it is across: it shakes itself, the marks are gone, and it looks at him */
  private shake(i: number, host: PieceHost) { if (!this.marks[i].length && !this.rows[i].leaf) return; this.shakes[i] = 0; this.log.push({ t: host.t, what: 'shakes', row: i, k: this.runs[i].k }); this.say('shakes', () => sound.playRoadStep(9)); }
  /** HE COMES UPON IT ALONE (`alone`): a spark out of the leaves falls on its back; it jumps; the mark stays and smokes; and it draws in its legs and hides its face. He need do nothing, and nothing is asked of him */
  private comesUpon(i: number, dt: number, host: PieceHost) {
    const q = this.scene[i], r = this.roots[i], x = r.x0 + STICK.alone.at, top = r.y - this.up(x, r.y), p = host.player, A = STICK.alone, v = host.view;
    if (q.t < 0 && (!this.rows[i].alone || this.runs[i].k || this.runs[i].won)) return;
    // (from here till he is on it the picture holds them both, him and its whole face; and only then does the spark fall: upright it fell with the face outside, and that is what says why it is afraid. READ-2 and the lead, 12-28)
    if (p.x < r.x0 + 20 && p.x > r.x0 - A.near) host.frame({ x0: p.x - 36, x1: r.x1 + A.face, y0: this.home[i].y - 140, y1: this.home[i].y + 200, wide: A.wide[v.h > v.w ? 0 : 1], rate: A.rate });
    if (q.t < 0) { if (p.x < r.x0 - A.near || p.x > r.x1 || (v.x + v.w < r.x1 + A.face - 12 && p.x < r.x0 - A.last)) return; q.t = 0; this.log.push({ t: host.t, what: 'spark', row: i, k: 0 }); this.say('spark', () => sound.playRoadStep(6)); }
    q.t += dt;
    if (!q.lit && q.t >= STICK.glow + (r.y - top) / STICK.falls) { q.lit = true; q.t = 0; this.sparks.burst(x, r.y - 4, 9, 150); this.log.push({ t: host.t, what: 'singed', row: i, k: 0 }); this.mark(i, STICK.alone.at, 1, host); this.say('jumps', () => sound.playPuzzle('land')); }
  }
  /** how high it has jumped now (px) */
  private jump(i: number): number { const q = this.scene[i]; return q?.lit && q.t < STICK.alone.jumps ? Math.sin((Math.PI * q.t) / STICK.alone.jumps) * STICK.alone.jump : 0; }
  /** it has had its fright, and he is not on it yet, or only just: its legs drawn in, its face hidden (0..1) */
  private tucked(i: number): number { const q = this.scene[i], s = this.runs[i]; return q.lit && !s.won && !s.k && s.phase === 'waits' || q.lit && !s.won && s.phase === 'ember' ? Math.max(0, Math.min(1, (q.t - STICK.alone.jumps) / 0.25)) : 0; }
  /** what became of this step: one thing that had him, and it is lost; both gone by, and it is his */
  private tally(i: number) { const d = this.due[i]; if (d.hit) { this.fate[i] = 'touch'; this.rain[i] = []; d.rain = false; } else if (!d.ember && !d.rain) this.fate[i] = 'past'; }
  /** it rains on it, or will at once */
  raining(i: number): boolean { return this.rain[i].length > 0; }
  /** (for whoever plays it, a thumb or a bot) one is on its way to him, who stands at x: there is no way on yet, he waits */
  comesTo(x: number): boolean { return this.runs.some((s, i) => { const n = this.rows[i].next, d = this.roots[i].x0 - x; return s.phase === 'creeps' || s.phase === 'over' || (s.phase === 'afraid' && !!n && x > n.lands[0]) ? !!n && x > n.lands[1] - 130 && x < n.lands[1] : (s.phase === 'up' || s.phase === 'down') && !!this.rows[i].comes && d > 0 && d < 130; }); }
  /** (and so) where on it he stands best now: under its leaf while it rains; else null */
  best(i: number): number | null { return this.raining(i) ? bestAt(this.roots[i].x1, this.over[i]) : null; }
  /** the branch, its floors: where it is now */
  private lay(i: number) {
    const s = this.runs[i], r = this.roots[i] as { x0: number; x1: number; y: number; tops?: Array<{ x0: number; x1: number }> }, h = this.home[i], y = h.y - s.lift - this.jump(i);
    Object.assign(r, { x0: h.x0 + s.dx, x1: h.x1 + s.dx, y, off: OFF.has(s.phase) }); r.tops?.forEach((t, k) => { t.x0 = h.tops[k].x0 + s.dx; t.x1 = h.tops[k].x1 + s.dx; });
    for (const { q, x } of this.plats[i]) { q.x = x + s.dx; q.y = y; q.broken = OFF.has(s.phase); }
  }
  /** he stands on it, or hangs from it */
  private has(i: number, host: PieceHost): 'on' | 'under' | null {
    const p = host.player, r = this.roots[i];
    if (p.grounded && isTop(r, host.standingOnId)) return 'on';
    return p.hanging && p.x > r.x0 - 40 && p.x < r.x1 + 40 && p.y > r.y - 6 && p.y < r.y + r.thick + 130 ? 'under' : null;
  }
  step(dt: number, host: PieceHost) {
    const p = host.player;
    this.ow = null; this.fires.step(dt, host); this.sparks.step(dt); this.taps(dt, host);
    this.rows.forEach((w, i) => {
      const s = this.runs[i], r = this.roots[i], on = this.has(i, host), x0 = s.dx;
      const ev = stepStick(s, w, dt, !!on, !on && p.x < (r.x0 + r.x1) / 2, this.fate[i], !!w.comes && !!host.had?.(w.comes.on) && !['home', 'climbs'].includes(this.runs[w.comes.was].phase) && this.runs[w.comes.was].part === (this.rows[w.comes.was].next ? 1 : 0), !on && p.x > r.x1 + STICK.past && this.rows.some((q) => q.comes?.was === i) && (!w.next || s.part === 1), Object.assign(this.him, { x: p.x, stands: p.grounded, hangs: !!p.hanging, x0: this.home[i].x0, x1: this.home[i].x1, over: this.stumps.reduce((m, q) => (r.x0 - 40 < q.x1 && r.x1 + 60 > q.x0 ? Math.max(m, q.up + 18) : m), 0) }));
      if (s.phase !== 'steps' && s.phase !== 'giggles') this.fate[i] = null;
      if (w.tells && s.hits >= STICK.slow && !this.spoke.has(i) && !rains(stepsOf(w, s)[s.k])) { this.spoke.add(i); this.log.push({ t: host.t, what: 'told', row: i, k: s.k }); this.say('told', () => host.help?.(w.tells!, { key: `stick:tells:${i}`, now: true })); }
      // (A ROW IS BY: she laughs and shakes herself; and who let every one of it by, and has lost a heart, has one from her, out from under her leaf. A thumb that does not look never lets a whole row by)
      if (ev === 'giggles' && this.due[i].row) { this.shake(i, host); if (this.due[i].clean && p.hp < p.maxHp) { this.gift = { t: 0, i }; this.log.push({ t: host.t, what: 'gift', row: i, k: s.k }); } }
      if (ev === 'send') this.send(i, s.k, host);
      else if (ev === 'giggles') { this.log.push({ t: host.t, what: 'giggles', row: i, k: s.k }); this.say('giggles', () => sound.playRoadStep(14 + 2 * s.k)); host.moment?.(STICK_MOMENTS.giggles); }
      else if (ev === 'step' || ev === 'back' || ev === 'climbs' || ev === 'over') { this.log.push({ t: host.t, what: ev, row: i, k: s.k }); this.say('step', () => sound.playPuzzle('land')); if (ev === 'step') { this.fate[i] = null; if (s.k + 1 < stepsOf(w, s).length && s.k + 1 >= s.won) this.send(i, s.k + 1, host); } }
      else if (ev === 'home' || ev === 'down') { if (ev === 'home') this.shake(i, host); this.log.push({ t: host.t, what: ev, row: i, k: s.k }); this.say(ev, () => sound.playRoadStep(19)); host.moment?.(ev === 'home' ? STICK_MOMENTS.home : STICK_MOMENTS.down); }
      else if (ev === 'afraid' || ev === 'dares') { this.log.push({ t: host.t, what: ev, row: i, k: s.k }); this.say(ev, () => sound.playRoadStep(ev === 'afraid' ? 2 : 14)); host.moment?.(ev === 'afraid' ? STICK_MOMENTS.afraid : STICK_MOMENTS.dares); }
      if (ev === 'climbs') s.up = this.up((r.x0 + r.x1) / 2, this.home[i].y) + STICK.hides;
      this.lay(i); this.rains(i, dt, on, host); this.comesUpon(i, dt, host);
      this.winces[i] += dt; this.shakes[i] += dt; for (const q of this.marks[i]) q.t += dt; if (this.shakes[i] < STICK.shakes) { this.fades[i] = this.shakes[i] / STICK.shakes; if (this.shakes[i] + dt >= STICK.shakes) { this.marks[i].length = 0; this.fades[i] = 0; } }
      // (the picture goes with them, both in it and the fire under them, and never opens or closes on the way)
      // (and what is before her head is in it, wherever on her he stands, till he is off her: upright one waited 11 s for a ride that was over, READ-1 12-28)
      // (over her, under her, turning or in a hop: one picture, its height held on her back: emberBranch.ts HELD)
      if (on) this.line = r.y; else if (this.lineOn === i) this.line = p.grounded ? null : lineOf(this.line, p, [r]); this.lineOn = on ? i : this.line === null && this.lineOn === i ? -1 : this.lineOn;
      if (on || (this.lineOn === i && !HELD.off)) { const high = stepsOf(w, s).some(rains) && this.up((r.x0 + r.x1) / 2, r.y) > 150, tall = host.view.h > host.view.w, row = this.due[i].row && this.due[i].left > 0; if (!row || tall) this.held = null; else this.held ??= host.view.x - r.x0; const foot = r.y + (high ? 250 : 330), line = heldLine(r.y, host.view, foot); if (this.held !== null && line.line) { const v = host.view, x = Math.max(r.x1 + STICK.row.sees - v.w + 20, Math.min(r.x0 - 44, r.x0 + this.held)); host.frame({ x0: x + 1, x1: x + v.w - 1, y0: r.y - 100, y1: foot, still: 'both', wide: 1.25, ...line }); } else host.frame({ x0: r.x0 - (tall ? 0 : 24), x1: r.x1 + (row ? STICK.row.sees : 150), y0: r.y - (high ? 270 : 100), y1: foot, wide: tall ? (row ? 1.95 : 1.62) : 1.25, ...line }); }
      // (he gets off, and it is afraid: the picture holds its face and all of the ground he runs over)
      else if (w.next && !s.part && (s.phase === 'home' || s.phase === 'afraid') && p.x < r.x1 + 372) host.frame({ x0: r.x1 - 74, x1: r.x1 + 386, y0: r.y - 130, y1: r.y + 330, still: 'both', wide: 1.3, rate: 6 });
      // (he goes with it: standing, by his place; hanging, the engine keeps him where his claws hold it, clawMove)
      if (on === 'on') p.x += s.dx - x0;
      const open = s.phase === 'down' || s.phase === 'home' || s.phase === 'climbs' || s.phase === 'over' ? 1 : s.phase === 'afraid' ? 0 : s.phase === 'creeps' ? 0.45 : s.phase === 'giggles' ? 0.9 : s.part ? 0.9 : Math.min(0.7, (this.scene[i].lit ? 0.22 : 0) + 0.16 * s.k);
      // (its fear, as drawn: it sinks on folded knees, and is up again before he can stand on it or hang from it)
      const near = !!on || (p.x > r.x0 - POSE.within && p.x < r.x1 + POSE.within), want = near ? 0 : Math.max(this.tucked(i), s.phase === 'afraid' ? 1 : 0); this.fear[i] += (want - this.fear[i]) * Math.min(1, dt * POSE.eases); if (this.fear[i] < 0.01) this.fear[i] = 0;
      this.eyes[i] += (open - this.eyes[i]) * Math.min(1, dt * 6);
    });
    for (const q of [...this.mine.keys()]) if (q.phase === 'gone') this.mine.delete(q);
    if (this.gift && (this.gift.t += dt) >= STICK.gift.after + STICK.gift.stays + STICK.gift.flies) { this.gift = null; host.heart?.(p.x, p.y - 50); }
  }
  /** the line the picture's height is held on, and on which of them he is; and while a row is under way, sideways, its place to her across: he turns in a picture that stands (READ-2, 12-29) */
  private line: number | null = null;
  private lineOn = -1;
  private held: number | null = null;
  /** a heart from her: how long since the row was by (s), and whose it is */
  private gift: { t: number; i: number } | null = null;
  /** where it is now, and how big: before her face, then on its way to him; null: none is to be seen */
  giftAt(host: PieceHost): { x: number; y: number; size: number; flies: boolean } | null {
    const g = this.gift, q = g && this.look(g.i, host), G = STICK.gift; if (!g || !q || g.t < G.after) return null;
    const p = host.player, x = q.head[0] + q.turned * (POSE.head.rx + G.off), y = q.head[1] - 10, grows = Math.min(1, (g.t - G.after) / 0.2), u = smoothTo((g.t - G.after - G.stays) / G.flies);
    return { x: x + (p.x - x) * u, y: y + (p.y - 50 - y) * u - 80 * Math.sin(Math.PI * u), size: grows * (1.25 - 0.25 * u) + 0.2 * Math.sin(Math.PI * grows), flies: u > 0 };
  }
  private readonly him: StickHim = { x: 0, stands: false, hangs: false, x0: 0, x1: 0 };
  /** the ember, and the rain, for its step `k` */
  private send(i: number, k: number, host: PieceHost) {
    const s = this.runs[i], r = this.roots[i], w = this.rows[i], steps = stepsOf(w, s), what = steps[k], on = s.phase === 'steps' ? w.stride ?? STICK.stride : 0;
    // (THE FIRST STAR OF A RIDE, AND ONE THAT IS ASKED AGAIN, IS ALWAYS ON HIS SIDE: a tap at it is right, whichever side he has turned to meanwhile; the ones after it go on from there. READ-1 and the lead, 12-28. Where it rains his place is on top)
    if (rains(what)) this.turned[i] = false; else if (s.phase !== 'steps' || inRow(what) > 1 || inRow(steps[k - 1]) > 1) this.turned[i] = (sideOf(steps, k) > 0) === !!host.player.hanging; const side = (this.turned[i] ? -sideOf(steps, k) : sideOf(steps, k)) as 1 | -1, same = this.last[i] === side; this.last[i] = side;
    const many = inRow(what, host.easy), row = many > 1;
    Object.assign(this.due[i], { ember: what !== 'hat', rain: rains(what), hit: false, left: what === 'hat' ? 0 : many, row, clean: row }); this.rain[i] = []; if (rains(what)) this.over[i] = what; /* (wet at this step so often, and his thumb still says on: she brings the leaf to him. Who only stands there is asked again) */ if (rains(what) && s.hits >= (what === 'tail' && !s.part ? 1 : STICK.brings) && host.steer) this.over[i] = host.player.x > (r.x0 + r.x1) / 2 ? 'hat' : 'tail';
    if (rains(what)) { this.rain[i] = rainOver(r.x0 + on, r.x1 + on).map((q) => ({ x: q.x, y: r.y - this.up(q.x, r.y), wait: q.wait + longer(s), phase: 'glow', t: 0 })); this.log.push({ t: host.t, what: 'rain', row: i, k }); this.say('rain', () => sound.playRoadStep(6)); }
    if (what === 'hat') return;
    // (with rain: it comes under him as the first sparks are down)
    const q = this.fires.send({ kind: 'low', side, y: side > 0 ? r.y : r.y + r.thick, from: r.x1 + on + STICK.ahead, to: r.x0 - 30, speed: STICK.speed, ...(k === 0 ? { minds: true as const } : {}), ...(costs(s) ? {} : { teach: true as const }), ...(row ? { row: true as const, teach: undefined } : {}), wait: Math.max(longer(s), rains(what) ? STICK.wait : 0) - (row ? 0 : STICK.sooner) }, host);
    // (A ROW: all its stars stand before her head from the beginning, one behind the other, over and under by turns, the next to come the brightest: he reads the order before the first one is at him)
    for (let j = 1; j < many; j++) { const R = STICK.row, v = STICK.speed * (host.easy ? FIRE.easy : 1), b = (j % 2 ? -side : side) as 1 | -1; this.last[i] = b; this.mine.set(this.fires.send({ kind: 'low', side: b, y: b > 0 ? r.y : r.y + r.thick, from: r.x1 + on + STICK.ahead + j * R.apart, to: r.x0 - 30, speed: STICK.speed, row: true, wait: longer(s) + j * ((host.easy ? R.easy : R.normal) - R.apart / v) }, host), i); }
    if (s.phase === 'steps' && same && atOnce(steps, k)) { q.phase = 'fly'; q.t = 0; }
    this.mine.set(q, i);
  }
  /** its sparks fall: on its leaf, where it holds it; on him, where he is not under it; else on its back, and are out */
  private rains(i: number, dt: number, on: 'on' | 'under' | null, host: PieceHost) {
    const r = this.roots[i], p = host.player, list = this.rain[i], open = list.length > 0;
    this.brolly[i] = Math.max(0, Math.min(1, this.brolly[i] + (open ? dt : -dt) / STICK.hat.opens));
    if (!open) return;
    let hit = false;
    for (const q of list) {
      q.t += dt;
      if (q.phase === 'glow') { if (q.t >= q.wait + STICK.glow) { q.phase = 'falls'; q.t = 0; } continue; }
      q.y += STICK.falls * dt;
      const H = leafOf(this.over[i]), leaf = q.x > r.x1 - H.back && q.x < r.x1 + H.front + 6;
      if (leaf && q.y >= r.y - STICK.hat.up - 6) { this.sparks.burst(q.x, r.y - STICK.hat.up - 8, 4, 90); this.say('patter', () => sound.playRoadStep(18)); q.t = 99; }
      else if (on === 'on' && !dry(p.x, r.x1, this.over[i]) && Math.abs(q.x - p.x) < 25 && q.y > p.y - 80) { this.sparks.burst(q.x, q.y, 8, 160); q.t = 99; hit = true; }
      else if (q.y >= r.y - 4) { this.sparks.burst(q.x, r.y - 4, 3, 70); q.t = 99; }
    }
    this.rain[i] = list.filter((q) => q.t < 99);
    if (!this.rain[i].length) this.shake(i, host);
    if (hit) { this.threw = host.t; this.log.push({ t: host.t, what: 'wet', row: i, k: this.runs[i].k }); this.say('wet', () => sound.playHitImpact(false)); if (costs(this.runs[i])) this.ow = { amount: 1, fromX: p.x, hold: true }; else host.toss?.(FIRE.bumpY * 0.6, 0); this.due[i].hit = true; this.tally(i); }
    else if (!this.rain[i].length && this.due[i].rain) { this.due[i].rain = false; this.tally(i); }
  }
  /** HER HEAD STOPS HIM, as every branch's end has before (READ-1, 12-28: seven falls off it with the thumb held right), and her tail; and the edge of a rock she comes to stops him till she lies there: he walks on only where something is under his next step. A FLICK takes him off only where the next foothold is within the hop: else he comes down where he hopped */
  rock(host: PieceHost) {
    const p = host.player; if (p.grounded || p.hanging) { this.on = p.grounded ? host.standingOnId : -1; if (host.t - this.threw > 0.1) this.threw = -9; } if (p.hanging) return; const air = !p.grounded && host.t - this.threw > 0.7; // (what had him may have him off his feet: his thumb still says right, and it carries him no further than on them)
    const under = (a: number, b: number, y: number) => host.platforms.some((q) => !q.broken && q.type !== 'bouncy' && Math.abs(q.y - y) < 30 && q.x < b && q.x + q.width > a), stops = (edge: number, way: 1 | -1, y: number) => { const at = edge - way * STICK.brink, past = (p.x - at) * way, far = air ? STICK.hop : STICK.gap + 6; if (past > 0 && past < 60 && p.y < y + 40 && !under(way > 0 ? edge + 2 : edge - far, way > 0 ? edge + far : edge - 2, y)) { p.x = at; if (p.vx * way > 0) p.vx = 0; } };
    this.rows.forEach((w, i) => { const r = this.roots[i]; if (!r.off && isTop(r, this.on)) { stops(r.x1, 1, r.y); stops(r.x0, -1, r.y); } else if (w.next && (air ? p.y < this.home[i].y + 40 : Math.abs(p.y - this.home[i].y) < 6) && p.x > w.next.lands[0] && p.x < w.next.lands[1] + 30) stops(w.next.lands[1], 1, this.home[i].y); });
  }
  /** what he stood on last; and when something had him there (s) */
  private on = -1;
  private threw = -9;
  /** (a tap that is kept is answered too: she flinches) */
  keepsHim(host: PieceHost, to: 1 | -1): boolean { if (!this.fires.bars(host, to)) return false; const i = this.rows.findIndex((_, k) => this.has(k, host) !== null); if (i >= 0 && host.t - this.keptAt > 0.1) this.no(i, host); this.keptAt = host.t; return true; }
  private keptAt = -9;
  private no(i: number, host: PieceHost) { this.flinch[i] = 0; this.log.push({ t: host.t, what: 'no', row: i, k: this.runs[i].k }); this.say('no', () => sound.playRoadStep(0)); }
  nearBranch(host: PieceHost): boolean { return this.fires.before(host, this.roots); }
  comesAt(host: PieceHost, soon?: number): boolean { return this.fires.hot(host, soon); }
  hurts() { return this.fires.hurts() ?? this.ow; }
  /** he taps, and turns over: at once it knows whether that does him any good. If not it flinches, with a low note: never only silence */
  private taps(dt: number, host: PieceHost) {
    const p = host.player, was = this.tapped; this.flinch.forEach((q, i) => { this.flinch[i] = q + dt; });
    const i = this.rows.findIndex((_, k) => this.has(k, host) !== null), at = i < 0 ? null : this.has(i, host), side = at === 'on' ? 1 : at === 'under' ? -1 : 0, rises = side < 0 && p.y < was.y - 1, to: 1 | -1 | 0 = side < 0 && was.side > 0 ? -1 : rises && was.side < 0 && !was.rises ? 1 : 0;
    this.tapped = { side, y: p.y, rises: rises || (was.rises && side < 0 && p.y <= was.y) };
    if (!to || i < 0 || !['waits', 'ember', 'giggles', 'steps'].includes(this.runs[i].phase)) return;
    const next = this.fires.list.filter((q) => this.mine.get(q) === i && q.phase !== 'gone' && !q.past && q.x > p.x - 20).sort((a, b) => a.x - b.x)[0];
    if (!wrongTap(to, next ? next.spec.side : null, this.raining(i))) return;
    this.no(i, host);
  }
  guideDangers(out: Array<{ x0: number; y0: number; x1: number; y1: number }>) { this.fires.guideDangers(out); }
  /** put back: one he had not got across on is back at its own side */
  respawn(host: PieceHost) {
    this.gift = null; this.held = null; this.line = null; this.lineOn = -1; this.fires.clear(); this.mine.clear(); const x = host.player.x;
    this.runs.forEach((s, i) => {
      this.fate[i] = null; this.rain[i] = []; Object.assign(this.due[i], { ember: false, rain: false, hit: false, left: 0, row: false, clean: false });
      const w = this.rows[i], h = this.home[i], done = s.phase === 'home' || s.phase === 'climbs' || s.phase === 'up', put = (q: Partial<Stick>) => { Object.assign(s, { t: 0, hits: 0, off: 9, lift: 0 }, q); this.lay(i); };
      if (w.comes) { if (s.phase !== 'home' && s.phase !== 'down') put({ phase: 'up', lift: s.up }); return; }
      // (what he has had with it stays his: it takes those steps again by itself, stepStick)
      if (w.next && x > w.next.lands[0]) { if (s.part && done && x > this.roots[i].x0) return; put({ phase: 'waits', part: 1, k: 0, base: w.next.x - h.x0, dx: w.next.x - h.x0, won: s.part ? s.won : 0 }); return; }
      const end = h.x1 + w.steps.length * (w.stride ?? STICK.stride);
      if (w.next && x > end - 20) { put({ phase: 'afraid', part: 0, k: w.steps.length, dx: end - h.x1 }); return; }
      if (!w.next && done && x > this.roots[i].x0) return;
      put({ phase: w.steps.length ? 'waits' : 'home', part: 0, k: 0, base: 0, dx: 0, won: s.part ? w.steps.length : s.won });
    });
  }

  draw(ctx: CanvasRenderingContext2D, layer: PieceLayer, host: PieceHost) {
    const v = host.view, t = host.t;
    if (layer === 'front') {
      this.drops(ctx, t); this.fires.drawOver(ctx, host); this.sparks.draw(ctx);
      const g = this.giftAt(host); if (g) { ctx.save(); ctx.translate(g.x, g.y); ctx.scale(g.size, g.size); drawPickupArt(ctx, 'heart', t, 0); ctx.restore(); }
      return;
    }
    this.boughs(ctx, host);
    this.rows.forEach((w, i) => {
      const s = this.runs[i], r = this.roots[i];
      if (s.phase === 'up' || r.x1 < v.x - 160 || r.x0 > v.x + v.w + 160) return;
      const q = this.look(i, host)!, y = q.y, L = q.x1 - q.x0, no = q.flinch, home = this.home[i].y, off = s.phase === 'climbs' || s.phase === 'down', across = q.x0 + q.x1;
      // its legs, up to the bough in the leaves (stickPose.ts): the far ones behind its body, the near ones before it
      ctx.save(); ctx.beginPath(); if (off) { ctx.rect(r.x0 - 200, home - s.up + STICK.hides, L + 400, 900); ctx.clip(); } ctx.translate(q.shake, 0); // (what is up in the leaves is not seen; and it shivers)
      ctx.lineCap = 'round'; ctx.lineJoin = 'round';
      if (q.turned < 0) { ctx.translate(across, 0); ctx.scale(-1, 1); } // (one that comes for him: all of it the other way round)
      if (inCanopy()) {
        paintStick(ctx, q, t); for (const m of q.marks) this.burnt(ctx, r.x0 + m.at, m.side > 0 ? y : y + r.thick, m.side, m.t, q.marked);
        if (w.leaf && q.open > 0.02) this.hat(ctx, q.head[0], q.head[1], r.y, q.open, t, false, q.leaf === 'tail');
        ctx.restore(); return;
      }
      for (const l of q.legs) if (l.far) this.leg(ctx, l);
      // its body: a branch, in five joints
      ctx.fillStyle = DARK; ctx.beginPath(); ctx.roundRect(r.x0 - 4, y - 2, L + 8, r.thick + 4 + 6 * no, 14); ctx.fill();
      ctx.fillStyle = BODY; ctx.beginPath(); ctx.roundRect(r.x0, y, L, r.thick + 6 * no, 12); ctx.fill();
      ctx.fillStyle = LIT; ctx.fillRect(r.x0 + 10, y + 2, L - 20, 7);
      ctx.fillStyle = DARK; for (let k = 1; k < 5; k++) ctx.fillRect(r.x0 + (L * k) / 5 - 2, y + 2, 4, r.thick - 4);
      branchLeaves(ctx, { x0: r.x0, x1: r.x1, y }, r.x0, r.x1, t, q.wind);
      for (const l of q.legs) if (!l.far) this.leg(ctx, l);
      // the marks on it: small, black, still red at first; and each smokes a while
      for (const m of q.marks) this.burnt(ctx, r.x0 + m.at, m.side > 0 ? y : y + r.thick, m.side, m.t, q.marked);
      // its head, its feelers, its eyes: shut tight, and wider with every step
      // (one that comes for him comes face first: its head is at his side)
      const [hx, hy] = q.head, e = q.face === 'wide' ? 1 : q.face === 'hides' || q.face === 'asleep' ? 0.12 * this.eyes[i] : q.brave * (1 - 0.95 * q.flinch), look = q.looks;
      ctx.strokeStyle = DARK; ctx.lineWidth = 3; for (const d of [-1, 1]) { ctx.beginPath(); ctx.moveTo(hx + 10, hy - 8); ctx.quadraticCurveTo(hx + 34, hy - 30 + 8 * d, hx + 58 + 5 * Math.sin(t * 3 + d), hy - 34 + 16 * d); ctx.stroke(); }
      ctx.fillStyle = DARK; ctx.beginPath(); ctx.ellipse(hx, hy, POSE.head.rx, POSE.head.ry, 0, 0, 7); ctx.fill(); ctx.fillStyle = BODY; ctx.beginPath(); ctx.ellipse(hx, hy, POSE.head.rx - 3, POSE.head.ry - 3, 0, 0, 7); ctx.fill();
      for (const d of [-9, 10]) {
        if (e < 0.08) { ctx.strokeStyle = DARK; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(hx + d - 6, hy - 5); ctx.lineTo(hx + d + 1, hy - 2); ctx.lineTo(hx + d - 6, hy + 2); ctx.stroke(); continue; }
        ctx.fillStyle = '#f3ecd8'; ctx.beginPath(); ctx.ellipse(hx + d, hy - 3, 8, 8.5 * Math.min(1, e + 0.12), 0, 0, 7); ctx.fill(); ctx.fillStyle = '#17120e'; ctx.beginPath(); ctx.ellipse(hx + d + 3 * look, hy - 3, 3.6, Math.min(4.4, 8 * e), 0, 0, 7); ctx.fill();
      }
      if (q.face === 'glad') { ctx.strokeStyle = DARK; ctx.lineWidth = 3; ctx.beginPath(); ctx.arc(hx + 1, hy + 5, 7, 0.2, Math.PI - 0.2); ctx.stroke(); }
      if (w.leaf) this.hat(ctx, hx, hy, r.y, q.open, t, q.leaf === 'down', q.leaf === 'tail');
      ctx.restore();
    });
    this.fires.drawUnder(ctx, host);
  }
  /** how it looks now (stickPose.ts StickLook): the gray is drawn from it, and so is the paint. null: it is not to be seen */
  look(i: number, host: PieceHost): StickLook | null {
    const s = this.runs[i], r = this.roots[i], w = this.rows[i]; if (s.phase === 'up') return null;
    const no = this.flinch[i] < STICK.flinch ? Math.sin((Math.PI * this.flinch[i]) / STICK.flinch) : 0, wince = this.winces[i] < 0.35 ? Math.sin((Math.PI * this.winces[i]) / 0.35) : 0, wob = this.shakes[i] < STICK.shakes ? Math.sin(this.shakes[i] * 52) * 4.5 * (1 - this.shakes[i] / STICK.shakes) : 0, tuck = this.tucked(i), on = this.has(i, host) !== null;
    // (before he has met her she lies as straight and brown as the branches: now and then an eye opens and a foot shifts, READ-1 12-28)
    const lies = !!w.alone && !this.scene[i].lit && s.phase === 'waits' && !s.k && !s.won && !s.part, v = (host.t % STICK.stirs.every) / STICK.stirs.s, stirs = lies && v < 1 ? Math.sin(Math.PI * v) : 0;
    const y = r.y + Math.sin(wince * 9) * 1.5 - 6 * no + POSE.sinks * this.fear[i], home = this.home[i].y, turned = w.comes ? -1 : 1, across = r.x0 + r.x1, pose = stickPose(r.x0, r.x1, y, (x) => home - this.up(turned < 0 ? across - x : x, home) - POSE.bough.in, s.dx - s.base + STICK.stirs.foot * stirs, w.stride ?? STICK.stride, this.fear[i]), rainy = this.brolly[i] > 0.02, u = this.brolly[i];
    const shy = this.scene[i].lit || s.k > 0 || s.won > 0 || s.part > 0 || !w.steps.length, face: StickFace = this.scene[i].lit && this.scene[i].t < STICK.alone.jumps ? 'wide' : s.phase === 'afraid' || (!on && this.scene[i].lit && !s.k && !s.won && s.phase === 'waits') || (this.raining(i) && this.over[i] === 'tail') ? 'hides' : Math.max(no, wince) > 0.3 ? 'winces' : s.phase === 'home' || (this.shakes[i] < 1.4 && !this.raining(i)) ? 'glad' : shy || stirs > 0.15 ? 'brave' : 'asleep';
    return { ...pose, x0: r.x0, x1: r.x1, y, thick: r.thick, turned, face, brave: Math.max(this.eyes[i] * (1 - 0.3 * tuck), 0.8 * stirs), looks: turned * Math.max(-1, Math.min(1, (host.player.x - (w.comes ? r.x0 - 16 : pose.head[0])) / 200)), hides: this.fear[i], leaf: !w.leaf ? 'none' : s.phase === 'afraid' ? 'down' : rainy ? (this.over[i] === 'tail' ? 'tail' : 'over') : 'hat', open: u * u * (3 - 2 * u),
      wind: this.fires.list.some((q) => this.mine.get(q) === i), flinch: Math.max(no, wince), marks: this.marks[i], marked: 1 - this.fades[i], shake: (s.phase === 'afraid' || (tuck > 0 && !on) ? Math.sin(host.t * 47) * 1.6 : 0) + wob };
  }
  /** the boughs they hang from, along the underside of the leaves wherever one of them comes by: from x0 to x1, its middle at y there and at y1 here (a slanting one has no leaves on it) */
  readonly hangs: Array<{ x0: number; x1: number; y: number; y1: number }>;
private boughs(ctx: CanvasRenderingContext2D, host: PieceHost) {
    const v = host.view, h = POSE.bough.thick; ctx.lineCap = 'butt';
    if (inCanopy()) { for (const q of this.hangs) if (q.y !== q.y1 && q.x1 > v.x - 20 && q.x0 < v.x + v.w + 20) paintBough(ctx, q.x0, q.y, q.x1, q.y1); return; } // (the level ones lie in the roof's own picture)
    for (const q of this.hangs) { if (q.x1 < v.x - 20 || q.x0 > v.x + v.w + 20) continue; const at = (x: number) => q.y + ((q.y1 - q.y) * (x - q.x0)) / (q.x1 - q.x0), a = Math.max(q.x0, v.x - 20), b = Math.min(q.x1, v.x + v.w + 20); for (const [c, w, up] of [['#2a231d', h, 0], ['#4a3d30', h * 0.45, 3]] as const) { ctx.strokeStyle = c; ctx.lineWidth = w; ctx.beginPath(); ctx.moveTo(a, at(a) - up); ctx.lineTo(b, at(b) - up); ctx.stroke(); } }
  }
  /** one leg: thigh, knee, shin, and its toes closed round the bough; the far ones darker */
  private leg(ctx: CanvasRenderingContext2D, l: LegPose) {
    const [hx, hy] = l.hip, [kx, ky] = l.knee, [fx, fy] = l.foot, body = l.far ? '#54483a' : BODY;
    ctx.strokeStyle = DARK; ctx.lineWidth = 9; ctx.beginPath(); ctx.moveTo(kx, ky); ctx.lineTo(fx, fy + 4); ctx.stroke(); ctx.strokeStyle = body; ctx.lineWidth = 5; ctx.stroke();
    ctx.strokeStyle = DARK; ctx.lineWidth = 15; ctx.beginPath(); ctx.moveTo(hx, hy); ctx.lineTo(kx, ky); ctx.stroke(); ctx.strokeStyle = body; ctx.lineWidth = 10; ctx.stroke();
    ctx.strokeStyle = DARK; ctx.lineWidth = 4; for (const d of [-1, 1]) { ctx.beginPath(); ctx.moveTo(fx, fy + 9); ctx.quadraticCurveTo(fx + d * (11 + 4 * l.up), fy + 9, fx + d * (9 + 5 * l.up), fy - 3); ctx.stroke(); }
    ctx.fillStyle = l.far ? '#6f5f49' : LIT; ctx.beginPath(); ctx.arc(kx, ky, 7, 0, 7); ctx.fill(); if (!l.far) { ctx.strokeStyle = DARK; ctx.lineWidth = 2.5; ctx.beginPath(); ctx.arc(hx, hy, 9, 0, 7); ctx.fill(); ctx.stroke(); }
  }
  /** a small burnt mark at (x, y) on its back (`side` 1) or its belly: red a moment, then black, and a thin smoke goes up from it. `k`: how much of it is there yet */
  private burnt(ctx: CanvasRenderingContext2D, x: number, y: number, side: 1 | -1, t: number, k: number) {
    ctx.save(); ctx.globalAlpha *= k; if (!inCanopy()) { ctx.fillStyle = '#1b1512'; ctx.beginPath(); ctx.ellipse(x, y + 4 * side, 11, 6.5, 0, 0, 7); ctx.fill(); ctx.beginPath(); ctx.ellipse(x - 7, y + 6 * side, 5, 4, 0, 0, 7); ctx.fill();
    const hot = Math.max(0, 1 - t / 1.1); if (hot > 0) { ctx.fillStyle = EMBER.crack; ctx.globalAlpha *= hot; ctx.beginPath(); ctx.ellipse(x + 1, y + 4 * side, 6, 3.4, 0, 0, 7); ctx.fill(); ctx.globalAlpha = k; } }
    const S = STICK.marks.smokes; if (t < S) for (let q = 0; q < 3; q++) { const u = (t * 0.55 + q / 3) % 1, a = (1 - u) * Math.min(1, u * 5) * Math.min(1, (S - t) / 0.8); ctx.fillStyle = `rgba(190, 188, 196, ${(0.5 * a * k).toFixed(3)})`; ctx.beginPath(); ctx.arc(x + Math.sin(u * 5 + x) * 6, (side > 0 ? y - 4 : y + 6) - 40 * u, 3 + 6 * u, 0, 7); ctx.fill(); }
    ctx.restore();
  }
  /** its leaf: a small hat on its head; open, on its long stalk, a roof: over its own face first, and then back over him beside it; `tail`: it reaches back with it, over its tail end. Afraid, it is pulled down over its eyes */
  private hat(ctx: CanvasRenderingContext2D, hx: number, hy: number, y: number, open: number, t: number, afraid: boolean, tail: boolean) {
    const H = leafOf(tail ? 'tail' : 'hat'), x1 = hx - 16, first = Math.min(1, open / 0.4), then = Math.max(0, (open - 0.4) / 0.6), R = tail ? hx + 20 + (x1 + H.front - hx - 20) * open : hx + 20 + (x1 + H.front - hx - 20) * first, L = tail ? hx - 20 + (x1 - H.back - hx + 20) * open : hx - 20 - 18 * first + (x1 - H.back - hx + 38) * then, cx = (L + R) / 2 - 4 * (1 - open), cy = afraid ? hy - 12 : hy - 30 + open * (y - H_UP + 8 - (hy - 30)), half = (R - L) / 2, thick = 8 + open * 7, a = afraid ? 0.12 : (1 - open) * (-0.35 + 0.06 * Math.sin(t * 2));
    if (inCanopy()) { paintBrolly(ctx, hx, hy, cx, cy, half, open, tail); return; }
    if (open > 0.02) { ctx.strokeStyle = '#5b7a49'; ctx.lineWidth = 6; ctx.beginPath(); ctx.moveTo(hx - 6, hy - 16); if (tail) ctx.quadraticCurveTo(hx - 30, cy - 34 * open, R - 12, cy); else ctx.quadraticCurveTo(hx + 16 * open, (hy + cy) / 2, cx + half * 0.5, cy); ctx.stroke(); }
    ctx.save(); ctx.translate(cx, cy); ctx.rotate(a);
    ctx.fillStyle = '#3c5231'; ctx.beginPath(); ctx.moveTo(-half - 3, 6 * open); ctx.quadraticCurveTo(0, -thick * 2.6 - 3, half + 3, 6 * open); ctx.quadraticCurveTo(0, thick * 1.1 + 4, -half - 3, 6 * open); ctx.fill();
    ctx.fillStyle = LEAF; ctx.beginPath(); ctx.moveTo(-half, 5 * open); ctx.quadraticCurveTo(0, -thick * 2.6, half, 5 * open); ctx.quadraticCurveTo(0, thick * 1.1, -half, 5 * open); ctx.fill();
    ctx.strokeStyle = '#a8c68f'; ctx.lineWidth = 2.5; ctx.beginPath(); ctx.moveTo(-half * 0.86, 3 * open); ctx.quadraticCurveTo(0, -thick * 0.9, half * 0.86, 3 * open); ctx.stroke();
    ctx.restore();
  }
  /** the sparks that rain: a glow in the leaves, then a small hot drop with its tail over it */
  private drops(ctx: CanvasRenderingContext2D, t: number) {
    // (the one that falls on it before he is there)
    this.scene.forEach((q, i) => { if (q.t < 0 || q.lit) return; const r = this.roots[i], x = r.x0 + STICK.alone.at, top = r.y - this.up(x, r.y), u = Math.min(1, q.t / STICK.glow), y = top + Math.max(0, q.t - STICK.glow) * STICK.falls; drawGlow(ctx, x, y + 2, 16 + 14 * u, 0.4 + 0.6 * u); ctx.fillStyle = EMBER.crack; ctx.beginPath(); ctx.arc(x, y + 3, 3 + 3 * u, 0, 7); ctx.fill(); });
    for (const list of this.rain) for (const q of list) {
      if (q.phase === 'glow') { const u = Math.max(0, q.t - q.wait) / STICK.glow; if (u > 0) { drawGlow(ctx, q.x, q.y + 2, 12 + 14 * u, 0.35 + 0.65 * u); ctx.fillStyle = EMBER.crack; ctx.beginPath(); ctx.arc(q.x, q.y + 2 + 4 * u, 2 + 3 * u, 0, 7); ctx.fill(); } continue; }
      drawGlow(ctx, q.x, q.y, 17, 0.75); ctx.strokeStyle = EMBER.crack; ctx.lineWidth = 4; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(q.x, q.y); ctx.lineTo(q.x + Math.sin(t * 9 + q.x) * 2, q.y - 22); ctx.stroke(); ctx.fillStyle = '#fff1c4'; ctx.beginPath(); ctx.arc(q.x, q.y, 4.5, 0, 7); ctx.fill();
    }
  }
}
export const STICK_INSECT_PIECE: PieceKind = { id: 'stickInsect', start: (stage, host) => (stage.sticks?.length ? wearCanopy(!stage.gray) : 0, stage.sticks?.length ? new StickInsectPiece(stage.sticks, stage.sticks.map((q) => stage.clawRoots![q.branch]), host.platforms, host.easy, stage.clawRoots ?? []) : null) };
