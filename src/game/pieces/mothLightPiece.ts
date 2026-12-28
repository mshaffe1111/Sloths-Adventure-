/**
 * pieces/mothLightPiece — MOTHS GO TO LIGHT (8-5, a side trial; the lead's idea, 12-24; ENG-W5F). He hangs from the moth, a jar of fireflies lights up, and she stops listening: she flies to it and round it, him in
 * her feet. She steers, not he; his one decision is WHEN HE LETS GO: he flies on the way she was going just then. Hold on, and she takes him round once more. Comes she by him in the air, his hands close again.
 * FROM LAMP TO LAMP (the lead, 12-24): two jars over one gap. He lets go of her at the first, into the dark; it goes out, the second lights up, and she comes after him, catches him, and goes round it the other way.
 * LAMP, FLOWER, LAMP (the lead's yes, 12-26): the second jar stays dark. She comes after him, his hands close, and on they go in the dark, sinking, over a flower: he pushes off her there, she drops on to it, it throws
 * her up, and only as he has her again does the jar light up, and she turns the other way round it. So the flower is how he brings her to the next light.
 * No stage id, world number or x of its own.
 */
import { SecondFlick } from './secondFlick.ts';
import { mothPaint, mothPic, mothReady, stalk } from '../mothArt.ts';
import type { PieceHost, PieceKind, PieceLayer, StagePiece } from '../stagePiece.types.ts';
import { sound } from '../audio.ts';
import { FreshThumb } from '../freshThumb.ts';
import { PHYS } from '../physics.ts';
import { drawHeroSloth } from '../vectorArt.ts';
import { budOpens, budUnder, kickMoth, MOTH, mothTaken, newMoth, stepMoth, takeMoth, type Moth, type MothRow } from '../moth.ts';
import { drawBud, drawMoth, drawPetal, overHer, sayWords } from './mothPiece.ts';

/** her pace to the light (px/s); once round it (s); as he lets go he keeps so much of her pace, and hops so high on top (px/s); his hands close again after so long (s), from so near (px); a fall is over so far
 *  under the bank he left (px); she comes after him once he is so far past the lamp (px) and still so high over the bank (px), at this pace (px/s); who only hangs on: after so many rounds the fireflies go to sleep, and his hands let go */
export const MOTH_LIGHT = { pace: 330, round: 2.2, keeps: 1.2, hop: 330, again: 0.45, near: 62, deep: 380, back: 150, hover: 128, petal: 46, past: 70, over: 40, after: 760, rounds: 5 } as const;
/** HE THROWS THE LIGHT (the lead, 12-24): a jar on a long string over his bank; walked into, he has it in his paws (from this near, px), and his flick throws it instead of a hop: it swings over to its hook (s), lights up,
 *  and she, sulking behind him, sees it (s later) and flies to it over his head, too high for him from the ground: only a leap as she passes takes him along (his hands close from this near, across and up or down, px).
 *  A miss: round the light so often without him, then it goes out, the jar swings back (s), and she comes back by herself */
export const THROW = { takes: 40, /** ... and a punch from this near sends it off without his paws on it (px) */ fist: 90, flies: 0.5, sees: 0.32, /** her pace over his head to the light (px/s): seen 0.9 s before, in a picture where he is 45 px tall */ comes: 270, across: 58, high: 62, rounds: 1.5, /** ... and past a gap, where she does not come by him again */ once: 1.1, back: 0.7, /** he has leapt past her: nothing to wait for. It goes out as he stands, the jar is back so soon (s), and she hurries (px/s) */ again: { back: 0.35, home: 1300 }, /** nobody is told: after so many misses at one of them, and again after so many, she comes slower (times), his hands reach her from further off (px), and she flies round the light as much slower, at every lamp: more time to let go */ kind: { after: [2, 4], slower: 0.8, more: 22, /** and at a light over his own bank she waits for him, right over him, so long (s; the lead, 12-25); and once more with him, on each round, where letting go brings him over (radians on from the near side) */ waits: 1, there: 2.18 } } as const;
/** let go while she carries him UP: that always takes him somewhere (DIRECT-55, the lead 12-25): over, if a push this strong at most will do it (px/s), so fast on (px/s) and so far on to the ledge (px); if not, back on to the bank he came from,
 *  so far from its edge */
export const RISING = { up: 780, on: 285, past: 34, back: 60, /** his thumb points at the ledge: so many times as fast at most */ wild: 1.7 } as const;
/** LAMP, FLOWER, LAMP: she bends toward him as fast as this at most (px/s), and he drifts so fast the way his thumb points, no faster (px/s) */
export const RELAY = { bends: 420, drift: 150 } as const;
/** how long he is in the air (s), thrown up so fast (px/s), till he is `drop` lower (the engine's own pull: physics.ts) */
const airTime = (up: number, drop: number): number => { const h = (up * up) / (2 * PHYS.gravUp), down = Math.max(0, h + drop), t = PHYS.maxFall / PHYS.gravDown, first = (PHYS.gravDown / 2) * t * t; return up / PHYS.gravUp + (down < first ? Math.sqrt((2 * down) / PHYS.gravDown) : t + (down - first) / PHYS.maxFall); };
const BOX = { x0: 0, y0: 0, x1: 0, y1: 0 };

export class MothLightPiece implements StagePiece {
  readonly kind = 'mothLight';
  readonly layers: readonly PieceLayer[] = ['world', 'front'];
  readonly m: Moth;
  readonly lamps: ReadonlyArray<NonNullable<MothRow['lamps']>[number]>;
  /** the lamp she is at or waits before */
  at = 0;
  has = false;
  /** where on the circle she is (radians, 0 right, growing clockwise as seen); NaN: still on her way to it */
  a = NaN;
  readonly got: number[];
  /** another part has her (oneMothPiece.ts) */
  quiet = false;
  /** how cross she is with him, away from the light (0..1) */
  mood = 0.4;
  readonly log: Array<{ t: number; what: 'take' | 'off' | 'fell' | 'over' | 'after' | 'jar' | 'throw' | 'lit' | 'dark' | 'flower' | 'again'; x: number; y: number; a?: number }> = [];
  /** how bright each lamp is (0..1) */
  private readonly lits: number[];
  /** she is on her way after him, from the lamp before */
  private chases = false;
  /** the fireflies have gone to sleep: till he stands again */
  private asleep = false;
  /** he has let go of her: nobody takes him back till he has stood somewhere, or she has come after him from lamp to lamp (DIRECT-55, the lead 12-25) */
  private free = false;
  /** ... and so fast he flies then, whatever his thumb does, till he stands */
  private flies: number | null = null;
  private since = 9;
  /** (lamp, flower, lamp) the flower has thrown her up to the dark jar, and it burns; s since the flower was under her; s since it threw */
  private brought = false;
  under = 9;
  private sprung = 9;
  /** the jar of the lamp he is before: on its string over his bank, in his paws, on its way over, on its hook; on its way back */
  jar: 'lies' | 'paws' | 'flies' | 'hooked' | 'back' = 'lies';
  /** how often he has missed her, at each lamp */
  readonly missed: number[] = [];
  /** (on Easy the first help is there from the start; the lead, 12-25) */
  private get eased(): number { const n = this.missed[this.at] ?? 0; return Math.min(THROW.kind.after.length, (this.easy ? 1 : 0) + THROW.kind.after.filter((q) => n >= q).length); }
  private readonly easy: boolean;
  /** he has leapt at her as she came, and has not got her */
  private leapt = false;
  /** the way back is a short one: he has leapt past her */
  private quick = false;
  private miss() { this.missed[this.at] = (this.missed[this.at] ?? 0) + 1; }
  /** so long it still burns (s; unset: nobody asks) */
  private left = 99;
  /** she has waited over him so long, this throw (s) */
  private waited = 0;
  private there = 0;
  private jarT = 0;
  private hit = false;
  private dt = 0;
  private jarX = 0;
  private jarY = 0;
  private ox = 0;
  private oy = 0;
  private flew = false;
  private readonly stood = { x: 0, y: 0, x0: 0, x1: 0 };
  private said: { text: string; t: number } | null = null;
  private readonly fresh: FreshThumb;
  private readonly second = new SecondFlick();
  constructor(host: PieceHost, private readonly row: MothRow) { const buds = (row.lamps ?? []).flatMap((q) => (q.flower ? [q.flower] : [])); this.m = newMoth({ ...row, buds }); this.lamps = row.lamps ?? []; this.lits = this.lamps.map(() => 0); this.got = (row.petals ?? []).map(() => 0); this.fresh = new FreshThumb(host); this.easy = host.easy; }
  carries(): boolean { return this.has; }
  hasTheWord(): boolean { return !!this.said || this.flew; }
  busy(): boolean { return this.has || this.chases; }
  /** the jar swings home: a miss, or he has gone on */
  private jarBack() { if (this.jar !== 'lies' && this.jar !== 'back') { this.jar = 'back'; this.jarT = 0; } }
  leaves() { if (!(this.lamps[this.lamps.length - 1]?.opens && this.at >= this.lamps.length - 1)) this.jar = 'lies'; this.has = this.chases = false; this.said = null; this.lits.fill(0); }
  comes(x: number, y: number) { this.a = NaN; this.m.x = x; this.m.y = y; this.m.vx = this.m.vy = 0; this.m.mode = 'home'; }
  idle(dt: number) { for (let k = 0; k < this.got.length; k++) if (this.got[k] > 0) this.got[k] += dt; }
  private get lit(): number { return this.lits[this.at]; }
  /** they are on their way to a jar that is dark yet: over the flower first */
  get dark(): boolean { return !!this.lamps[this.at]?.flower && !this.brought; }
  holdsHim(): boolean { return this.fresh.holds(); }
  step(dt: number, host: PieceHost) {
    this.dt = dt;
    const p = host.player, m = this.m;
    if (this.said && (this.said.t += dt) > 1) this.said = null;
    this.since += dt; this.sprung += dt;
    (this.row.petals ?? []).forEach((q, k) => { if (this.got[k]) this.got[k] += dt; else if ([50, 104].some((h) => Math.hypot(q.x - p.x, q.y - (p.y - h)) < MOTH_LIGHT.petal)) { this.got[k] = 0.01; host.petal?.(q.x, q.y, this.got.filter((z) => z > 0).length); } });
    if (p.grounded && !this.has) {
      const q = host.platforms.find((z) => !z.broken && z.height > 120 && p.x > z.x - 12 && p.x < z.x + z.width + 12 && Math.abs(z.y - p.y) < 14);
      if (q) { this.stood.x = p.x; this.stood.y = p.y; this.stood.x0 = q.x; this.stood.x1 = q.x + q.width; }
      if (this.flies !== null && this.flies < 0) this.fresh.setBack(); // (brought back: the thumb that still pushes on does not send him off the edge again)
      this.asleep = this.free = false; this.flies = null;
      // (on firm ground: the light behind him goes out, and she is before the next one, or before the same again)
      this.chases = false; let k = this.lamps.findIndex((z) => (z.until ?? z.x) > p.x && !z.after); if (k < 0) k = this.lamps.length;
      if (this.flew) { this.flew = false; if (k !== this.at) this.log.push({ t: host.t, what: 'over', x: p.x, y: p.y }); else this.miss(); }
      if (k < this.lamps.length) { if (k !== this.at) this.jar = 'lies'; this.at = k; if ((this.lit || m.mode !== 'wait') && !(this.lamps[k].jar && (this.jar === 'flies' || this.jar === 'hooked'))) { this.lits.fill(0); this.a = NaN; m.mode = 'home'; } }
    } else if (p.y > this.stood.y + MOTH_LIGHT.deep) {
      this.has = this.chases = false; this.log.push({ t: host.t, what: 'fell', x: p.x, y: p.y });
      host.setBack(Math.max(this.stood.x0 + 90, this.stood.x1 - MOTH_LIGHT.back), this.stood.y, 'loss'); this.fresh.setBack();
      this.lits.fill(0); this.a = NaN; m.mode = 'home'; while (this.lamps[this.at].after) this.at--; this.miss(); this.jarBack(); this.flew = false;
      return;
    } else if (!this.has && this.flew && this.lamps[this.at + 1]?.after && p.x > this.lamps[this.at].x + MOTH_LIGHT.past && p.y < this.stood.y - MOTH_LIGHT.over) {
      // (he flies into the dark: this lamp goes out, the next lights up, and she comes for him)
      this.at++; this.a = NaN; this.chases = true; this.brought = false; if (!this.dark) this.lits[this.at] = 0.01; m.spent.fill(false); m.bud = -1; m.kicks = 0; m.mode = 'held'; this.log.push({ t: host.t, what: 'after', x: p.x, y: p.y });
    }
    if (this.flies !== null) { p.vx = this.flies; if (p.y > this.stood.y + 40) this.flies = null; }
    const L = this.lamps[this.at];
    this.lits.forEach((v, k) => { this.lits[k] = k === this.at ? (!this.asleep && !this.dark && (this.has || this.chases || v > 0) ? Math.min(1, v + 3 * dt) : Math.max(0, v - 4 * dt)) : Math.max(0, v - 4 * dt); });
    this.left = 99; if (this.has && !Number.isNaN(this.a)) this.left = (MOTH_LIGHT.rounds * Math.PI * 2 - Math.abs(this.a - Math.PI)) / this.pace();
    if (L.jar) this.throws(L, L.jar, dt, host);
    m.mood = this.mood * (1 - this.lit); // (cross with him, till she sees the light)
    if (m.mode === 'home' || m.mode === 'wait') {
      // (she waits over the edge before the light)
      const q = L.waits, dx = q.x - m.x, dy = q.y - m.y, d = Math.hypot(dx, dy), by = Math.min(d, (d > 700 ? 1500 : this.quick ? THROW.again.home : 700) * dt);
      if (d < 2) { m.mode = 'wait'; m.vx = m.vy = 0; } else { m.x += (dx / d) * by; m.y += (dy / d) * by; m.vx = dx; }
    } else if (this.chases) {
      const tx = p.x, ty = p.y - MOTH.hang, d = Math.hypot(tx - m.x, ty - m.y), by = Math.min(d, Math.max(MOTH_LIGHT.after, p.vy + 300) * dt); // (faster than he falls)
      if (d > 0.01) { m.vx = ((tx - m.x) / d) * MOTH_LIGHT.after; m.x += ((tx - m.x) / d) * by; m.y += ((ty - m.y) / d) * by; }
    } else if (this.dark && (this.has || m.mode === 'drop' || m.mode === 'bud' || m.mode === 'thrown' || m.mode === 'back')) {
      // (on in the dark with him, sinking; and down on to the flower, and up out of it to him: moth.ts, as in every gap)
      const was = m.mode; stepMoth(m, dt * (this.has ? THROW.kind.slower ** this.eased : 1), this.eased / 2, p.x); this.under = this.has && budUnder(m) >= 0 ? 0 : this.under + dt; if (was === 'bud' && m.mode === 'thrown') { this.sprung = 0; sound.playBounce(); }
      // (up to him, wherever his thumb has taken him by then: the question was WHEN, and he has answered it)
      if (!this.has && m.spent[0] && (m.mode === 'thrown' || m.mode === 'back')) m.x += Math.max(-RELAY.bends, Math.min(RELAY.bends, (p.x - m.x) * 7)) * dt;
    } else if (Number.isNaN(this.a)) {
      // (to the circle's near side, where she can turn into it)
      const dir = L.dir ?? 1, a0 = L.foot ? Math.PI / 2 : Math.PI, pace = L.jar && !this.has ? THROW.comes * THROW.kind.slower ** this.eased : MOTH_LIGHT.pace, tx = L.x + Math.cos(a0) * L.r, ty = L.y + Math.sin(a0) * L.r, d = Math.hypot(tx - m.x, ty - m.y), by = pace * dt;
      if (d <= by) this.a = a0 + (by - d) / L.r * dir; else { m.vx = ((tx - m.x) / d) * pace; m.vy = ((ty - m.y) / d) * pace; m.x += m.vx * dt; m.y += m.vy * dt; }
    }
    if (!Number.isNaN(this.a)) {
      const dir = L.dir ?? 1, w = this.pace() * dir;
      const kind = !!L.foot && !!L.jar && this.eased >= THROW.kind.after.length, on = this.a - Math.PI - THROW.kind.there, near = on - Math.floor(on / (Math.PI * 2)) * Math.PI * 2 < 0.2;
      if (!near) this.there = 0;
      const stay = kind && (this.has ? near && (this.there += dt) < THROW.kind.waits : !this.flew && (this.waited += dt) < THROW.kind.waits);
      this.a += stay ? 0 : w * dt; m.x = L.x + Math.cos(this.a) * L.r; m.y = L.y + Math.sin(this.a) * L.r; m.vx = -Math.sin(this.a) * L.r * w; m.vy = Math.cos(this.a) * L.r * w;
    }
    if (this.has && !Number.isNaN(this.a) && Math.abs(this.a - Math.PI) > MOTH_LIGHT.rounds * Math.PI * 2) { this.has = false; this.asleep = true; p.vx = m.vx * 0.3; p.vy = 0; }
    if (this.has) { p.jumpsLeft = this.dark && this.under < 0.12 ? 1 : this.second.jumps(host); p.isDoubleJumping = false; p.vx = m.vx; p.vy = -110; }
    // (from the bank: the lamp, and the next one if it hangs over the same gap; on the light: all of the circle, and what he can reach from it, the ledge or the next lamp)
    const N = this.lamps[this.at + 1]?.after ? this.lamps[this.at + 1] : null, far = host.platforms.find((z) => !z.broken && z.height > 120 && z.x > L.x), lit = this.lit > 0 && !p.grounded, falls = !p.grounded && !this.has && p.y > L.y + L.r + 140, to = N ? (N.flower ? Math.min(N.flower.x + 44, L.x + 385) : N.x + 20) : far && (lit || far.x - p.x < 600) ? far.x + 60 : L.x + 40;
    if ((lit && !falls && (this.has || this.flew || !L.jar)) || (p.grounded && !L.jar && L.x > p.x && to - p.x < (N ? 780 : 700))) {
      BOX.x0 = lit ? Math.min(p.x - 40, L.x - L.r - 40) : p.x - 40; BOX.x1 = Math.max(p.x + 40, to); const flat = host.view.h < host.view.w; BOX.y0 = Math.min(p.y - (flat ? 74 : 90), lit ? L.y - L.r + (flat ? 12 : -14) : L.y - 40, N && !flat ? N.y - 40 : L.y); BOX.y1 = Math.max(p.y + 14, lit ? L.y + L.r + (flat ? 30 : 60) : L.y);
      host.frame({ ...BOX, wide: flat ? 1.17 : this.has ? 1.5 : 2.05, rate: this.has ? 6 : 4 }); host.focus(BOX);
    } else if (this.dark && L.flower && !p.grounded) {
      // (in the dark: him, the flower under him, and the jar that is dark yet)
      BOX.x0 = Math.min(p.x, L.flower.x) - 90; BOX.x1 = Math.max(p.x + 60, L.x + 40); { const flat = host.view.h < host.view.w; BOX.y0 = p.y - (flat ? 158 : 170); BOX.y1 = L.flower.y + (flat ? 24 : 40); host.frame({ ...BOX, wide: flat ? 1.17 : 1.5, rate: 5 }); } host.focus(BOX);
    }
  }
  private throws(L: NonNullable<MothRow['lamps']>[number], J: { x: number; y: number }, dt: number, host: PieceHost) {
    const p = host.player, m = this.m; this.jarT += dt;
    if (this.jar === 'lies') { this.leapt = false; this.jarX = J.x; this.jarY = J.y; if (p.grounded && Math.abs(p.x - J.x) < THROW.takes) { this.jar = 'paws'; this.jarT = 0; this.log.push({ t: host.t, what: 'jar', x: p.x, y: p.y }); sound.playKnock(); } }
    else if (this.jar === 'paws') { this.jarX = p.x + 16 * p.facing; this.jarY = p.y - 66; }
    else if (this.jar === 'flies' || this.jar === 'back') {
      const to = this.jar === 'flies' ? L : J, u = Math.min(1, this.jarT / (this.jar === 'flies' ? THROW.flies : this.quick ? THROW.again.back : THROW.back)), k = Math.min(1, dt / Math.max(dt, (1 - u) * (this.jar === 'flies' ? THROW.flies : this.quick ? THROW.again.back : THROW.back)));
      this.jarX += (to.x - this.jarX) * k; this.jarY += (to.y - this.jarY) * k;
      if (u >= 1) { this.jarX = to.x; this.jarY = to.y; if (this.jar === 'flies') { this.jar = 'hooked'; this.jarT = 0; this.lits[this.at] = 0.01; this.log.push({ t: host.t, what: 'lit', x: p.x, y: p.y }); sound.playKnock(); } else this.jar = 'lies'; }
    } else if (this.jar === 'hooked') {
      if ((m.mode === 'wait' || m.mode === 'home') && this.jarT > THROW.sees) { m.mode = 'held'; m.t = 0; this.a = NaN; this.waited = 0; }
      // (he has leapt, and she is past him: it goes out as he stands, and he may throw it again at once. Not over his own bank: there she comes round to him again)
      if (!this.has && !L.foot && !p.grounded && p.vy < -100) this.leapt = true;
      if (!this.has && !this.flew && this.leapt && p.grounded && m.mode === 'held' && (m.x - p.x) * (L.x - p.x) > 0 && Math.abs(m.x - p.x) > THROW.across + 30) { this.leapt = false; this.quick = true; this.miss(); this.lits.fill(0); this.a = NaN; m.mode = 'home'; this.jarBack(); return; }
      // (she has gone round it without him: it goes out, and all is as it was)
      const over = Math.max(1.1, (L.foot ? THROW.rounds : THROW.once) * THROW.kind.slower ** this.eased) * Math.PI * 2 - Math.abs(this.a - (L.foot ? Math.PI / 2 : Math.PI)); if (!this.has && over >= 0) this.left = over / this.pace(); // (its last two seconds it flickers)
      if (!this.has && !this.flew && over < 0 && p.grounded) { this.miss(); this.lits.fill(0); this.a = NaN; m.mode = 'home'; this.jarBack(); }
    }
    // (him, her behind him, the hook: she is seen coming all the way)
    if (p.grounded && (L.until ?? L.x) > p.x && this.jar !== 'back' && (this.jar !== 'lies' || J.x - p.x < 260)) { const sees = this.jar !== 'lies'; BOX.x0 = Math.min(p.x - 40, sees && m.x < p.x ? Math.max(m.x - 4, p.x - 200) : p.x - 40); BOX.x1 = Math.max(L.x + 2, p.x + 40, sees && m.x > p.x ? Math.min(m.x + 4, p.x + 306) : 0); BOX.y0 = Math.min(L.y - 36, m.y - 34); BOX.y1 = p.y + 14; host.frame({ ...BOX, wide: 1.55, rate: 4 }); host.focus(BOX); }
  }
  places(host: PieceHost): boolean {
    const p = host.player, m = this.m, J = this.lamps[this.at]?.jar;
    // (all the way he was thrown, whatever his thumb does; not into a wall)
    if (this.flies !== null && !p.grounded && !this.has && p.vx * this.flies > 0 && Math.abs(p.vx) > 60) { p.x += (this.flies - p.vx) * this.dt; p.vx = this.flies; }
    // (the jar in his paws: a punch throws it as well as a flick)
    { const hits = !!(p.punching || p.kicking), now = hits && !this.hit; this.hit = hits; if (J && now && p.grounded && (this.jar === 'paws' || (this.jar === 'lies' && Math.abs(p.x - J.x) < THROW.fist))) { this.jar = 'flies'; this.jarT = 0; this.quick = false; this.log.push({ t: host.t, what: 'throw', x: p.x, y: p.y }); } }
    // (his flick throws it, and he stays where he stands)
    if (J && this.jar === 'paws' && !p.grounded) {
      if (p.vy < -150) { p.y = this.stood.y; p.vy = 0; p.grounded = true; p.jumpsLeft = 2; p.isDoubleJumping = false; this.jar = 'flies'; this.jarT = 0; this.quick = false; this.log.push({ t: host.t, what: 'throw', x: p.x, y: p.y }); return true; }
      if (p.y > this.stood.y + 30) this.jarBack(); // (over the edge with it: it slips out of his paws)
    }
    if (this.has) {
      if (p.isDoubleJumping && p.jumpsLeft === 0) {
        // (in the dark: he pushes off her as over any flower, up; and down she goes, on to it or past it)
        if (this.dark) { const on = this.under < 0.12; this.has = false; this.since = 0; kickMoth(m); if (m.bud < 0 && on) m.bud = 0; host.toss?.(MOTH.up, (host.steer ?? 0) * RELAY.drift); this.flies = host.steer ? host.steer * RELAY.drift : null; p.jumpsLeft = 0; this.said = { text: 'Sorry!', t: 0 }; this.log.push({ t: host.t, what: 'flower', x: p.x, y: p.y, a: m.bud }); sound.playKnock(); return false; }
        // (he lets go: on the way she was going)
        this.has = false; this.since = 0; this.free = true;
        { const as = THROW.kind.slower ** -this.eased, v = this.goes(host, MOTH_LIGHT.hop - m.vy * MOTH_LIGHT.keeps * as, m.vx * MOTH_LIGHT.keeps * as); host.toss?.(v.up, v.vx); } // (as far as ever)
        p.jumpsLeft = 0;
        this.said = { text: 'Thank you!', t: -0.2 }; // (once he is clear of her)
        this.log.push({ t: host.t, what: 'off', x: p.x, y: p.y, a: this.a }); sound.playKnock();
        return false;
      }
      this.ox *= 0.7; this.oy *= 0.7;
      const x = m.x + this.ox, y = m.y + MOTH.hang + this.oy;
      p.x = x; p.y = y; p.vx = m.vx; p.vy = 0; p.grounded = false;
      return true;
    }
    // (the flower has thrown her up to him: he has her, and there is the light)
    if (this.dark && !this.has && !this.chases && (m.mode === 'thrown' || (m.mode === 'back' && m.spent[0])) && mothTaken(m, p.x, p.y, this.eased / 2)) {
      this.has = this.brought = true; this.free = false; this.flies = null; this.said = null; this.a = NaN; this.lits[this.at] = 0.01; this.second.took(host); m.mode = 'held'; m.t = 0; this.ox = p.x - m.x; this.oy = p.y - MOTH.hang - m.y; p.jumpsLeft = 1; p.isDoubleJumping = false; p.vy = 0;
      this.log.push({ t: host.t, what: 'again', x: p.x, y: p.y }); sound.playKnock();
      return true;
    }
    if (!this.asleep && (!this.free || this.chases) && this.since > MOTH_LIGHT.again && Math.abs(p.x - m.x) < (J ? (J.near ?? THROW.across) + THROW.kind.more * this.eased : MOTH_LIGHT.near) && Math.abs(p.y - MOTH.hang - m.y) < (J ? THROW.high + THROW.kind.more * this.eased : 80) && (!J || this.jar === 'hooked') && ((!J && m.mode === 'wait') || (!p.grounded && (m.mode === 'home' || m.mode === 'held')))) {
      this.has = true; this.chases = this.free = false; this.flies = null; this.flew = true; this.said = null; // (it would stand across her face)
      this.second.took(host); m.mode = 'held'; m.t = 0; this.ox = p.x - m.x; this.oy = p.y - MOTH.hang - m.y; p.jumpsLeft = 1; p.isDoubleJumping = false; p.vy = 0;
      if (this.dark) { takeMoth(m, p.vx, 0); m.line = m.y; this.under = 9; }
      this.log.push({ t: host.t, what: this.dark ? 'dark' : 'take', x: p.x, y: p.y }); sound.playKnock();
      return true;
    }
    return false;
  }
  /** how fast she goes round (radians/s) */
  private pace(): number { return ((Math.PI * 2) / MOTH_LIGHT.round) * THROW.kind.slower ** this.eased; }
  /** how he flies off her: the way she was going; while she carries him up, somewhere he can stand */
  private goes(host: PieceHost, up: number, vx: number): { up: number; vx: number } {
    const p = host.player, L = this.lamps[this.at], R = RISING, x = (L.until ?? NaN) + 18, far = host.platforms.find((q) => !q.broken && q.height > 120 && Math.abs(q.x - x) < 6);
    // (his thumb points back at his bank, and she has him over the light or on the way up: there he goes. Nothing ever ignores his thumb; the lead, 12-25)
    if ((host.steer ?? 0) * (L.x - this.stood.x) < 0 && !L.foot && !L.after && !this.lamps[this.at + 1]?.after && (this.m.y < L.y || this.m.vy < -60)) { this.flies = (this.stood.x1 - R.back - p.x) / airTime(MOTH_LIGHT.hop, this.stood.y - p.y); return { up: MOTH_LIGHT.hop, vx: this.flies }; }
    if (this.m.vy > 60 || (this.m.y > L.y + 0.9 * L.r && (this.m.vx > 0 || this.m.vy > -20) && !this.lamps[this.at + 1]?.after)) return { up, vx }; // (down, or along the foot and away from his bank: that is his fall)
    // (from lamp to lamp: out into the dark, and she comes after him)
    if (this.lamps[this.at + 1]?.after) { const dx = L.x + MOTH_LIGHT.past + 30 - p.x, low = this.stood.y - MOTH_LIGHT.over - 30 - p.y; let u = up; while (u < R.up && airTime(u, low) < dx / R.on) u += 10; this.flies = Math.max(vx, R.on); return { up: u, vx: this.flies }; }
    if (!far) return { up, vx };
    const dx = far.x + R.past - p.x, t = dx / R.on; let need = 200; while (need <= R.up && airTime(need, far.y - p.y) < t) need += 10;
    if (vx * airTime(up, far.y - p.y) >= dx) this.flies = vx;
    else if (need <= R.up) { up = Math.max(up, need); this.flies = vx = dx / airTime(up, far.y - p.y); }
    else if (!L.foot) {
      const home = (this.stood.x1 - R.back - p.x) / airTime(MOTH_LIGHT.hop, this.stood.y - p.y);
      // (that bank is two lamps away: over then, with all there is)
      // (a throw goes where his thumb points: toward the ledge, and he is over with all there is; READ-1 flew back with his thumb on it, the lead 12-25)
      const on = dx / airTime(R.up, far.y - p.y); if ((host.steer ?? 0) * dx > 0 && on < R.on * R.wild) { up = R.up; this.flies = vx = on; } else if (Math.abs(home) < R.on * 1.6) { up = MOTH_LIGHT.hop; this.flies = vx = home; } else { up = R.up; this.flies = vx = dx / airTime(up, far.y - p.y); }
    }
    return { up, vx };
  }
  respawn() { this.flies = null; this.jarBack(); this.has = this.chases = this.asleep = this.free = false; this.lits.fill(0); while (this.lamps[this.at]?.after) this.at--; this.a = NaN; this.m.mode = 'home'; this.fresh.setBack(); }
  drawHero(ctx: CanvasRenderingContext2D, host: PieceHost): boolean {
    if (!this.has) return false;
    const p = host.player, lean = Math.max(-0.5, Math.min(0.5, -this.m.vx / 900));
    ctx.save(); ctx.translate(this.m.x, this.m.y); ctx.rotate(lean); ctx.translate(-this.m.x, -this.m.y);
    drawHeroSloth(ctx, { ...p, x: this.m.x + this.ox, y: this.m.y + MOTH.hang + this.oy, hanging: true, grounded: false }, host.t);
    ctx.restore();
    return true;
  }
  draw(ctx: CanvasRenderingContext2D, layer: PieceLayer, host: PieceHost) {
    if (layer === 'world') {
      this.lamps.forEach((L, k) => { if (L.flower) drawBud(ctx, L.flower, this.m.spent[0] && this.sprung > 0.45, k === this.at && this.has && this.dark && budUnder(this.m) >= 0, k === this.at && this.dark ? budOpens(this.m, 0) : 0, this.sprung, host.t, null); if (!L.jar) { drawLamp(ctx, L.x, L.y, this.lits[k] * (k === this.at ? flicker(this.left) : 1), host.t); return; } const here = k === this.at; drawHook(ctx, L.x, L.y); drawLamp(ctx, here ? this.jarX || L.jar.x : L.jar.x, here ? this.jarY || L.jar.y : L.jar.y, this.lits[k] * (here ? flicker(this.left) : 1), host.t, { x: (L.x + L.jar.x) / 2, y: L.y - 640 }); });
      (this.row.petals ?? []).forEach((q, k) => drawPetal(ctx, q.x, q.y, this.got[k], host.t + k, 1.6));
      if (!this.quiet) drawMoth(ctx, this.m, host.t, this.has, this.lit ? this.lamps[Math.min(this.at, this.lamps.length - 1)].x : host.player.x);
    } else if (this.said && this.said.t >= 0) sayWords(ctx, this.said, host, overHer(host, this.m));
  }
}
export const FLICKER = 2;
/** its last two seconds (`left`) a light flickers, faster and faster (0..1): by its own time, never the level's (DIRECT-55) */
export const flicker = (left: number): number => { const u = FLICKER - left; return u <= 0 ? 1 : 0.62 + 0.38 * Math.cos(u * (14 + 3 * u)); };
/** gray: an empty hook on its string, where a jar belongs */
function drawHook(ctx: CanvasRenderingContext2D, x: number, y: number): void {
  ctx.save(); ctx.translate(x, y); ctx.strokeStyle = '#6f7a6a'; ctx.lineWidth = 4; ctx.beginPath(); ctx.moveTo(0, -58); ctx.lineTo(0, -900); const paint = mothReady(); if (paint) stalk(ctx, 4); else ctx.stroke();
  ctx.strokeStyle = '#d9d4c0'; ctx.lineWidth = 5; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(0, -60); ctx.arc(-9, -42, 10, -0.4, Math.PI * 0.95); if (paint) stalk(ctx, 5, true); else ctx.stroke(); ctx.restore();
}
/** gray: a jar on a string, fireflies in it; lit they are awake. `from`: its string hangs from there */
function drawLamp(ctx: CanvasRenderingContext2D, x: number, y: number, lit: number, t: number, from?: { x: number; y: number }): void {
  ctx.save(); ctx.translate(x, y);
  if (lit > 0) { const g = ctx.createRadialGradient(0, 0, 10, 0, 0, 190); g.addColorStop(0, `rgba(255,226,130,${0.5 * lit})`); g.addColorStop(1, 'rgba(255,226,130,0)'); ctx.fillStyle = g; ctx.fillRect(-190, -190, 380, 380); }
  ctx.strokeStyle = '#6f7a6a'; ctx.lineWidth = 4; ctx.beginPath(); ctx.moveTo(0, -30); if (from) ctx.lineTo(from.x - x, from.y - y); else ctx.lineTo(0, -900);
  if (mothReady()) { stalk(ctx, 4); mothPic(ctx, 'jar-dark'); if (lit > 0) { const a = ctx.globalAlpha; ctx.globalAlpha = a * Math.min(1, lit * 1.4) * (0.9 + 0.1 * Math.sin(t * 5)); mothPic(ctx, 'jar-lit'); ctx.globalAlpha = a; } ctx.restore(); return; }
  ctx.stroke();
  ctx.fillStyle = lit > 0.3 ? '#fff0b8' : '#55555f'; ctx.strokeStyle = '#8b8b96'; ctx.lineWidth = 4;
  ctx.beginPath(); ctx.ellipse(0, 4, 24, 30, 0, 0, 7); ctx.fill(); ctx.stroke(); ctx.beginPath(); ctx.moveTo(-15, -26); ctx.lineTo(15, -26); ctx.stroke();
  ctx.fillStyle = lit > 0.3 ? '#e79a2b' : '#77777f'; for (let k = 0; k < 5; k++) { ctx.beginPath(); ctx.arc(13 * Math.sin(t * (lit ? 3 : 0.4) + k * 1.9), 4 + 16 * Math.cos(t * (lit ? 2.3 : 0.3) + k * 2.7), 3.5, 0, 7); ctx.fill(); }
  ctx.restore();
}

export const MOTH_LIGHT_PIECE: PieceKind = { id: 'mothLight', start: (stage, host) => ((mothPaint.on = !stage.gray), stage.moths?.[0]?.lamps ? new MothLightPiece(host, stage.moths[0]) : null) };
