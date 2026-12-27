/**
 * pieces/stickInsectPiece — THE STICK INSECTS on the piece hook (stickInsect.ts has the rules; its embers are fireLine.ts's, run by `Fires`; ENG-W9FIRE). It moves the branch, its floors and him with them, and draws it: till the first giggle
 * a branch like any other but for its closed eyes. A STAND-IN in gray. It names no stage.
 */
import { sound } from '../audio.ts';
import type { ClawRoot } from '../clawRoot.ts';
import { isTop } from '../clawRoot.ts';
import { branchLeaves, drawGlow, EMBER, Sparks } from '../emberArt.ts';
import { FIRE, type Fire } from '../fireLine.ts';
import type { PieceHost, PieceHurt, PieceKind, PieceLayer, StagePiece } from '../stagePiece.types.ts';
import { atOnce, costs, dry, free, newStick, rainOver, rains, sideOf, STICK, stepsOf, stepStick, type Stick, type StickHim, type StickRow, wrongTap } from '../stickInsect.ts';
import type { Platform } from '../types.ts';
import { Fires, type FireEvent } from './firePiece.ts';

export const STICK_MOMENTS = { giggles: 'stick:giggles', home: 'stick:home', afraid: 'stick:afraid', dares: 'stick:dares', down: 'stick:down' } as const;
/** a spark out of the leaves: it glows, falls, and is out on whatever it meets */
interface Drop { x: number; y: number; wait: number; phase: 'glow' | 'falls'; t: number }
type Home = { x0: number; x1: number; y: number; tops: Array<{ x0: number; x1: number }> };
/** where each was laid: a level played again begins with it there */
const homes = new WeakMap<object, Home>();
const BODY = '#6b5a45', LIT = '#8b7759', DARK = '#33291f', LEAF = '#7fa06a';

/** it is on its way, or hidden: nothing to stand on */
const OFF: ReadonlySet<Stick['phase']> = new Set(['climbs', 'up', 'down', 'creeps', 'over']);

export class StickInsectPiece implements StagePiece {
  readonly kind = 'stick';
  readonly neverOnEasy = true as const;
  readonly layers: readonly PieceLayer[] = ['world', 'front'];
  readonly runs: Stick[];
  readonly fires: Fires;
  readonly sparks = new Sparks();
  readonly log: Array<{ t: number; what: 'giggles' | 'helps' | 'no' | 'step' | 'home' | 'afraid' | 'dares' | 'over' | 'climbs' | 'down' | 'back' | 'rain' | 'wet'; row: number; k: number }> = [];
  readonly heard: string[] = [];
  private readonly mine = new Map<Fire, number>();
  /** what rains on each now; and how far each has its leaf open (0..1) */
  readonly rain: Drop[][];
  private readonly brolly: number[];
  /** the ember, or the rain, of this step is still to come by */
  private readonly due: Array<{ ember: boolean; rain: boolean; hit: boolean }>;
  /** how high the leaves hang over the way (px), place by place */
  private readonly roofs: ReadonlyArray<{ x0: number; x1: number; y: number }>;
  private readonly fate: Array<'past' | 'touch' | null>;
  private readonly plats: Array<Array<{ q: Platform; x: number }>>;
  private readonly home: Home[];
  private readonly was: Array<{ dx: number; lift: number }>;
  /** how wide its eyes are open now, as drawn */
  private readonly eyes: number[];
  /** a tap that did him no good: how long since, by insect (s); and where he was the step before: on top or under, how high, and is he on his way up */
  private readonly flinch: number[];
  private tapped: { side: 1 | -1 | 0; y: number; rises: boolean } = { side: 0, y: 0, rises: false };
  /** a spark that costs a heart */
  private ow: PieceHurt | null = null;
  constructor(readonly rows: readonly StickRow[], readonly roots: readonly ClawRoot[], platforms: readonly Platform[], easy: boolean) {
    this.roofs = platforms.filter((q) => q.roof).map((q) => ({ x0: q.x, x1: q.x + q.width, y: q.y + q.height }));
    this.rain = rows.map(() => []); this.brolly = rows.map(() => 0); this.due = rows.map(() => ({ ember: false, rain: false, hit: false }));
    this.runs = rows.map((r) => newStick(r, undefined, easy)); this.flinch = rows.map(() => 9); this.fate = rows.map(() => null); this.eyes = rows.map(() => 0); this.was = rows.map(() => ({ dx: 0, lift: 0 }));
    this.home = roots.map((r) => { let h = homes.get(r); if (!h) homes.set(r, (h = { x0: r.x0, x1: r.x1, y: r.y, tops: (r.tops ?? []).map((t) => ({ x0: t.x0, x1: t.x1 })) })); return h; });
    this.plats = roots.map((r) => platforms.filter((q) => isTop(r, q.id)).map((q) => ({ q, x: this.home[roots.indexOf(r)].tops[(r.tops ?? []).findIndex((t) => t.id === q.id)]?.x0 ?? q.x })));
    this.fires = new Fires((q, what) => this.told(q, what));
    rows.forEach((w, i) => { if (w.comes) this.runs[i].lift = this.runs[i].up = this.up((this.home[i].x0 + this.home[i].x1) / 2, this.home[i].y) + STICK.hides; this.lay(i); });
  }
  /** the leaves over x: so high over a branch at y (px) */
  private up(x: number, y: number): number { let best: number = STICK.leaves, d = 60; for (const q of this.roofs) { const off = Math.max(q.x0 - x, x - q.x1, 0); if (off < d && y - q.y > 60 && y - q.y < 420) { d = off; best = y - q.y; } } return best; }
  private say(name: string, play: () => void) { this.heard.push(name); play(); }
  private told(q: Fire, what: FireEvent) { const i = this.mine.get(q); if (i !== undefined && (what === 'past' || what === 'touch')) { this.due[i].ember = false; if (what === 'touch') this.due[i].hit = true; this.tally(i); if (what === 'touch') this.mine.delete(q); } }
  /** what became of this step: one thing that had him, and it is lost; both gone by, and it is his */
  private tally(i: number) { const d = this.due[i]; if (d.hit) { this.fate[i] = 'touch'; this.rain[i] = []; d.rain = false; } else if (!d.ember && !d.rain) this.fate[i] = 'past'; }
  /** it rains on it, or will at once */
  raining(i: number): boolean { return this.rain[i].length > 0; }
  /** (for whoever plays it, a thumb or a bot) one is on its way to him, who stands at x: there is no way on yet, he waits */
  comesTo(x: number): boolean { return this.runs.some((s, i) => { const n = this.rows[i].next, d = this.roots[i].x0 - x; return s.phase === 'creeps' || s.phase === 'over' || (s.phase === 'afraid' && !!n && x > n.lands[0]) ? !!n && x > n.lands[1] - 130 && x < n.lands[1] : (s.phase === 'up' || s.phase === 'down') && !!this.rows[i].comes && d > 0 && d < 130; }); }
  /** (and so) where on it he stands best now: under its leaf while it rains; else null */
  best(i: number): number | null { return this.raining(i) ? this.roots[i].x1 - 70 : null; }
  /** the branch, its floors: where it is now */
  private lay(i: number) {
    const s = this.runs[i], r = this.roots[i] as { x0: number; x1: number; y: number; tops?: Array<{ x0: number; x1: number }> }, h = this.home[i], y = h.y - s.lift;
    Object.assign(r, { x0: h.x0 + s.dx, x1: h.x1 + s.dx, y }); r.tops?.forEach((t, k) => { t.x0 = h.tops[k].x0 + s.dx; t.x1 = h.tops[k].x1 + s.dx; });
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
      const ev = stepStick(s, w, dt, !!on, !on && p.x < (r.x0 + r.x1) / 2, this.fate[i], !!w.comes && !!host.had?.(w.comes.on) && !['home', 'climbs'].includes(this.runs[w.comes.was].phase) && this.runs[w.comes.was].part === (this.rows[w.comes.was].next ? 1 : 0), !on && p.x > r.x1 + STICK.past && this.rows.some((q) => q.comes?.was === i) && (!w.next || s.part === 1), Object.assign(this.him, { x: p.x, stands: p.grounded, hangs: !!p.hanging, x0: this.home[i].x0, x1: this.home[i].x1 }));
      if (s.phase !== 'steps' && s.phase !== 'giggles') this.fate[i] = null;
      if (ev === 'send') this.send(i, s.k, host);
      else if (ev === 'helps' && !s.easy) { this.log.push({ t: host.t, what: 'helps', row: i, k: s.k }); this.say('helps', () => sound.playRoadStep(1)); }
      else if (ev === 'giggles' || ev === 'helps') { this.log.push({ t: host.t, what: 'giggles', row: i, k: s.k }); this.say('giggles', () => sound.playRoadStep(14 + 2 * s.k)); host.moment?.(STICK_MOMENTS.giggles); }
      else if (ev === 'step' || ev === 'back' || ev === 'climbs' || ev === 'over') { this.log.push({ t: host.t, what: ev, row: i, k: s.k }); this.say('step', () => sound.playPuzzle('land')); if (ev === 'step') { this.fate[i] = null; if (s.k + 1 < stepsOf(w, s).length && s.k + 1 >= s.won && !free(s)) this.send(i, s.k + 1, host); } }
      else if (ev === 'home' || ev === 'down') { this.log.push({ t: host.t, what: ev, row: i, k: s.k }); this.say(ev, () => sound.playRoadStep(19)); host.moment?.(ev === 'home' ? STICK_MOMENTS.home : STICK_MOMENTS.down); }
      else if (ev === 'afraid' || ev === 'dares') { this.log.push({ t: host.t, what: ev, row: i, k: s.k }); this.say(ev, () => sound.playRoadStep(ev === 'afraid' ? 2 : 14)); host.moment?.(ev === 'afraid' ? STICK_MOMENTS.afraid : STICK_MOMENTS.dares); }
      if (ev === 'climbs') s.up = this.up((r.x0 + r.x1) / 2, this.home[i].y) + STICK.hides;
      this.lay(i); this.rains(i, dt, on, host);
      // (the picture goes with them, both in it and the fire under them, and never opens or closes on the way)
      if (on && s.phase !== 'home') { const high = stepsOf(w, s).some(rains) && this.up((r.x0 + r.x1) / 2, r.y) > 150; host.frame({ x0: r.x0 - 24, x1: r.x1 + 70, y0: r.y - (high ? 270 : 100), y1: r.y + (high ? 250 : 330), wide: 1.25 }); }
      // (he gets off, and it is afraid: the picture holds its face and all of the ground he runs over)
      if (w.next && !s.part && (s.phase === 'home' || s.phase === 'afraid') && p.x < r.x1 + 372) host.frame({ x0: r.x1 - 74, x1: r.x1 + 386, y0: r.y - 130, y1: r.y + 330, still: 'both', wide: 1.3, rate: 6 });
      // (he goes with it: standing, by his place; hanging, the engine keeps him where his claws hold it, clawMove)
      if (on === 'on') p.x += s.dx - x0;
      const open = s.phase === 'down' || s.phase === 'home' || s.phase === 'climbs' || s.phase === 'over' ? 1 : s.phase === 'afraid' ? 0 : s.phase === 'creeps' ? 0.45 : s.phase === 'giggles' ? 0.9 : s.part ? 0.9 : Math.min(0.7, 0.16 * s.k);
      this.eyes[i] += (open - this.eyes[i]) * Math.min(1, dt * 6);
    });
    for (const q of [...this.mine.keys()]) if (q.phase === 'gone') this.mine.delete(q);
  }
  private readonly him: StickHim = { x: 0, stands: false, hangs: false, x0: 0, x1: 0 };
  /** the ember, and the rain, for its step `k` */
  private send(i: number, k: number, host: PieceHost) {
    const s = this.runs[i], r = this.roots[i], w = this.rows[i], steps = stepsOf(w, s), what = steps[k], side = sideOf(steps, k), on = s.phase === 'steps' ? w.stride ?? STICK.stride : 0;
    Object.assign(this.due[i], { ember: what !== 'hat', rain: rains(what), hit: false }); this.rain[i] = [];
    if (rains(what)) { this.rain[i] = rainOver(r.x0 + on, r.x1 + on).map((q) => ({ x: q.x, y: r.y - this.up(q.x, r.y), wait: q.wait + (s.hits >= STICK.kind ? STICK.wait : 0), phase: 'glow', t: 0 })); this.log.push({ t: host.t, what: 'rain', row: i, k }); this.say('rain', () => sound.playRoadStep(6)); }
    if (what === 'hat') return;
    // (with rain: it comes under him as the first sparks are down)
    const q = this.fires.send({ kind: 'low', side, y: side > 0 ? r.y : r.y + r.thick, from: r.x1 + on + STICK.ahead, to: r.x0 - 30, speed: STICK.speed, ...(costs(s) ? {} : { teach: true as const }), ...(s.hits >= STICK.kind || what === 'both' ? { wait: STICK.wait } : {}) }, host);
    if (s.phase === 'steps' && atOnce(steps, k)) { q.phase = 'fly'; q.t = 0; }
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
      const leaf = q.x > r.x1 - STICK.hat.back && q.x < r.x1 + STICK.hat.front + 6;
      if (leaf && q.y >= r.y - STICK.hat.up - 6) { this.sparks.burst(q.x, r.y - STICK.hat.up - 8, 4, 90); this.say('patter', () => sound.playRoadStep(18)); q.t = 99; }
      else if (on === 'on' && !dry(p.x, r.x1) && Math.abs(q.x - p.x) < 25 && q.y > p.y - 80) { this.sparks.burst(q.x, q.y, 8, 160); q.t = 99; hit = true; }
      else if (q.y >= r.y - 4) { this.sparks.burst(q.x, r.y - 4, 3, 70); q.t = 99; }
    }
    this.rain[i] = list.filter((q) => q.t < 99);
    if (hit) { this.log.push({ t: host.t, what: 'wet', row: i, k: this.runs[i].k }); this.say('wet', () => sound.playHitImpact(false)); if (costs(this.runs[i])) this.ow = { amount: 1, fromX: p.x, hold: true }; else host.toss?.(FIRE.bumpY * 0.6, 0); this.due[i].hit = true; this.tally(i); }
    else if (!this.rain[i].length && this.due[i].rain) { this.due[i].rain = false; this.tally(i); }
  }
  hurts() { return this.fires.hurts() ?? this.ow; }
  /** he taps, and turns over: at once it knows whether that does him any good. If not it flinches, with a low note: never only silence */
  private taps(dt: number, host: PieceHost) {
    const p = host.player, was = this.tapped; this.flinch.forEach((q, i) => { this.flinch[i] = q + dt; });
    const i = this.rows.findIndex((_, k) => this.has(k, host) !== null), at = i < 0 ? null : this.has(i, host), side = at === 'on' ? 1 : at === 'under' ? -1 : 0, rises = side < 0 && p.y < was.y - 1, to: 1 | -1 | 0 = side < 0 && was.side > 0 ? -1 : rises && was.side < 0 && !was.rises ? 1 : 0;
    this.tapped = { side, y: p.y, rises: rises || (was.rises && side < 0 && p.y <= was.y) };
    if (!to || i < 0 || !['waits', 'ember', 'giggles', 'steps'].includes(this.runs[i].phase)) return;
    const next = this.fires.list.filter((q) => this.mine.get(q) === i && q.phase !== 'gone' && !q.past && q.x > p.x - 20).sort((a, b) => a.x - b.x)[0];
    if (!wrongTap(to, next ? next.spec.side : null, this.raining(i))) return;
    this.flinch[i] = 0; this.log.push({ t: host.t, what: 'no', row: i, k: this.runs[i].k }); this.say('no', () => sound.playRoadStep(0));
  }
  guideDangers(out: Array<{ x0: number; y0: number; x1: number; y1: number }>) { this.fires.guideDangers(out); }
  /** put back: one he had not got across on is back at its own side */
  respawn(host: PieceHost) {
    this.fires.clear(); this.mine.clear(); const x = host.player.x;
    this.runs.forEach((s, i) => {
      this.fate[i] = null; this.rain[i] = []; Object.assign(this.due[i], { ember: false, rain: false, hit: false });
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
    if (layer === 'front') { this.drops(ctx, t); this.fires.drawOver(ctx, host); this.sparks.draw(ctx); return; }
    this.rows.forEach((w, i) => {
      const s = this.runs[i], r = this.roots[i];
      if (s.phase === 'up' || r.x1 < v.x - 160 || r.x0 > v.x + v.w + 160) return;
      const no = this.flinch[i] < STICK.flinch ? Math.sin((Math.PI * this.flinch[i]) / STICK.flinch) : 0, g = (s.phase === 'giggles' && !s.helped ? Math.sin(s.t * 70) * 2.5 : 0) - 6 * no, y = r.y + g, mid = y + r.thick / 2, L = r.x1 - r.x0, home = this.home[i].y, off = s.phase === 'climbs' || s.phase === 'down', shake = s.phase === 'afraid' ? Math.sin(t * 47) * 1.6 : 0;
      // its legs, up into the leaves: a knee in each, bent the more the longer it has not moved; in a step they swing one after the other
      ctx.save(); ctx.beginPath(); if (off) { ctx.rect(r.x0 - 200, home - s.up + STICK.hides, L + 400, 900); ctx.clip(); } ctx.translate(shake, 0); // (what is up in the leaves is not seen; and it shivers)
      ctx.lineCap = 'round'; ctx.lineJoin = 'round';
      for (let k = 0; k < 6; k++) {
        const x = r.x0 + L * (0.12 + 0.15 * k), u = s.phase === 'steps' ? s.t / STICK.step : s.phase === 'back' ? 1 - s.t / STICK.back : 1, stride = w.stride ?? STICK.stride, late = Math.max(0, Math.min(1, u * 1.6 - (k % 3) * 0.3)), hold = s.phase === 'steps' || s.phase === 'back' ? stride * (late - u) : 0;
        // (each foot has hold of the leaves over it, two toes round a twig: it hangs there, nobody hung it)
        const fx = x + hold + (k % 2 ? 26 : -26), top = home - this.up(fx, home), high = Math.max(40, y - top), knee = [x + hold * 0.5 + (k % 2 ? 40 : -40), y - Math.max(34, high * 0.62) - 10 * Math.sin(late * Math.PI)] as const;
        ctx.strokeStyle = DARK; ctx.lineWidth = 9; ctx.beginPath(); ctx.moveTo(x, y + 6); ctx.lineTo(knee[0], knee[1]); ctx.lineTo(fx, top + 4); ctx.stroke();
        ctx.strokeStyle = BODY; ctx.lineWidth = 5; ctx.stroke();
        ctx.strokeStyle = DARK; ctx.lineWidth = 4; for (const d of [-1, 1]) { ctx.beginPath(); ctx.moveTo(fx, top + 9); ctx.quadraticCurveTo(fx + d * 11, top + 9, fx + d * 9, top - 3); ctx.stroke(); }
        ctx.fillStyle = LIT; ctx.beginPath(); ctx.arc(knee[0], knee[1], 6, 0, 7); ctx.fill();
      }
      // its body: a branch, in five joints
      ctx.fillStyle = DARK; ctx.beginPath(); ctx.roundRect(r.x0 - 4, y - 2, L + 8, r.thick + 4 + 6 * no, 14); ctx.fill();
      ctx.fillStyle = BODY; ctx.beginPath(); ctx.roundRect(r.x0, y, L, r.thick + 6 * no, 12); ctx.fill();
      ctx.fillStyle = LIT; ctx.fillRect(r.x0 + 10, y + 2, L - 20, 7);
      ctx.fillStyle = DARK; for (let k = 1; k < 5; k++) ctx.fillRect(r.x0 + (L * k) / 5 - 2, y + 2, 4, r.thick - 4);
      branchLeaves(ctx, { x0: r.x0, x1: r.x1, y }, r.x0, r.x1, t, this.fires.list.some((q) => this.mine.get(q) === i));
      // its head, its feelers, its eyes: shut tight, and wider with every step
      // (one that comes for him comes face first: its head is at his side)
      const turned = w.comes ? -1 : 1, hx = r.x1 + 16, hy = mid - 2, e = this.eyes[i] * (1 - 0.95 * no) * (s.helped && !s.easy && (s.phase === 'giggles' || s.phase === 'steps') ? 0.1 : 1), look = turned * Math.max(-1, Math.min(1, (host.player.x - (w.comes ? r.x0 - 16 : hx)) / 200));
      if (turned < 0) { ctx.translate(r.x0 + r.x1, 0); ctx.scale(-1, 1); }
      ctx.strokeStyle = DARK; ctx.lineWidth = 3; for (const d of [-1, 1]) { ctx.beginPath(); ctx.moveTo(hx + 10, hy - 8); ctx.quadraticCurveTo(hx + 34, hy - 30 + 8 * d, hx + 58 + 5 * Math.sin(t * 3 + d), hy - 34 + 16 * d); ctx.stroke(); }
      ctx.fillStyle = DARK; ctx.beginPath(); ctx.ellipse(hx, hy, 27, 23, 0, 0, 7); ctx.fill(); ctx.fillStyle = BODY; ctx.beginPath(); ctx.ellipse(hx, hy, 24, 20, 0, 0, 7); ctx.fill();
      for (const d of [-9, 10]) {
        if (e < 0.08) { ctx.strokeStyle = DARK; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(hx + d - 6, hy - 5); ctx.lineTo(hx + d + 1, hy - 2); ctx.lineTo(hx + d - 6, hy + 2); ctx.stroke(); continue; }
        ctx.fillStyle = '#f3ecd8'; ctx.beginPath(); ctx.ellipse(hx + d, hy - 3, 8, 8.5 * Math.min(1, e + 0.12), 0, 0, 7); ctx.fill(); ctx.fillStyle = '#17120e'; ctx.beginPath(); ctx.ellipse(hx + d + 3 * look, hy - 3, 3.6, Math.min(4.4, 8 * e), 0, 0, 7); ctx.fill();
      }
      if (s.phase === 'home' || (s.phase === 'giggles' && (s.easy || !s.helped))) { ctx.strokeStyle = DARK; ctx.lineWidth = 3; ctx.beginPath(); ctx.arc(hx + 1, hy + 5, 7, 0.2, Math.PI - 0.2); ctx.stroke(); }
      if (w.leaf) this.hat(ctx, hx, hy, y, this.brolly[i] * this.brolly[i] * (3 - 2 * this.brolly[i]), t, s.phase === 'afraid');
      ctx.restore();
    });
    this.fires.drawUnder(ctx, host);
  }
  /** its leaf: a small hat on its head; open, on its long stalk, a roof over the end of its back. Afraid, it is pulled down over its eyes */
  private hat(ctx: CanvasRenderingContext2D, hx: number, hy: number, y: number, open: number, t: number, afraid: boolean) {
    const H = STICK.hat, cx = hx - 4 + open * ((H.front - H.back) / 2 - 12), cy = afraid ? hy - 12 : hy - 30 + open * (y - H.up + 8 - (hy - 30)), half = 20 + open * ((H.front + H.back) / 2 - 14), thick = 8 + open * 7, a = afraid ? 0.12 : (1 - open) * (-0.35 + 0.06 * Math.sin(t * 2));
    if (open > 0.02) { ctx.strokeStyle = '#5b7a49'; ctx.lineWidth = 6; ctx.beginPath(); ctx.moveTo(hx - 6, hy - 16); ctx.quadraticCurveTo(hx + 16 * open, (hy + cy) / 2, cx + half * 0.5, cy); ctx.stroke(); }
    ctx.save(); ctx.translate(cx, cy); ctx.rotate(a);
    ctx.fillStyle = '#3c5231'; ctx.beginPath(); ctx.moveTo(-half - 3, 6 * open); ctx.quadraticCurveTo(0, -thick * 2.6 - 3, half + 3, 6 * open); ctx.quadraticCurveTo(0, thick * 1.1 + 4, -half - 3, 6 * open); ctx.fill();
    ctx.fillStyle = LEAF; ctx.beginPath(); ctx.moveTo(-half, 5 * open); ctx.quadraticCurveTo(0, -thick * 2.6, half, 5 * open); ctx.quadraticCurveTo(0, thick * 1.1, -half, 5 * open); ctx.fill();
    ctx.strokeStyle = '#a8c68f'; ctx.lineWidth = 2.5; ctx.beginPath(); ctx.moveTo(-half * 0.86, 3 * open); ctx.quadraticCurveTo(0, -thick * 0.9, half * 0.86, 3 * open); ctx.stroke();
    ctx.restore();
  }
  /** the sparks that rain: a glow in the leaves, then a small hot drop with its tail over it */
  private drops(ctx: CanvasRenderingContext2D, t: number) {
    for (const list of this.rain) for (const q of list) {
      if (q.phase === 'glow') { const u = Math.max(0, q.t - q.wait) / STICK.glow; if (u > 0) { drawGlow(ctx, q.x, q.y + 2, 12 + 14 * u, 0.35 + 0.65 * u); ctx.fillStyle = EMBER.crack; ctx.beginPath(); ctx.arc(q.x, q.y + 2 + 4 * u, 2 + 3 * u, 0, 7); ctx.fill(); } continue; }
      drawGlow(ctx, q.x, q.y, 17, 0.75); ctx.strokeStyle = EMBER.crack; ctx.lineWidth = 4; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(q.x, q.y); ctx.lineTo(q.x + Math.sin(t * 9 + q.x) * 2, q.y - 22); ctx.stroke(); ctx.fillStyle = '#fff1c4'; ctx.beginPath(); ctx.arc(q.x, q.y, 4.5, 0, 7); ctx.fill();
    }
  }
}
export const STICK_INSECT_PIECE: PieceKind = { id: 'stick', start: (stage, host) => (stage.sticks?.length ? new StickInsectPiece(stage.sticks, stage.sticks.map((q) => stage.clawRoots![q.branch]), host.platforms, host.easy) : null) };
