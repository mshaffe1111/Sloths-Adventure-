/**
 * pieces/lampRoadPiece — THE LAMPS HE LIGHTS BY LETTING THE FIRE PAST HIM on the piece hook (lampRoad.ts has the rules; its coals are fireLine.ts's, run by `Fires`; ENG-W9FIRE). What is lit stays lit, a lost
 * life and all. It holds him at the end of the light (never a step into the dark), and paints the dark. It names no stage.
 */
import { behindLegs, besideTables, drawStone, loadStones } from '../roadStones.ts';
import { emberDots, inEmber, paintPosts, paintLamp, paintStep, paintWick, wearEmber } from '../emberPaint.ts';
import { sound } from '../audio.ts';
import { FONT_UI } from '../fonts.ts';
import { drawEmber, drawGlow } from '../emberArt.ts';
import { alone, askedOf, catches, helpLights, isAt, lostAt, lightEnd, SHOW, showing, stepPlay, litAt, newStand, ROAD, roundsOf, standNow, startsAt, staysLit, stepStand, type Lamp, type LampRoadRow, type LampStand, type StandRun, type Throw } from '../lampRoad.ts';
import type { PieceHost, PieceKind, PieceLayer, StagePiece } from '../stagePiece.types.ts';
import { Fires, type FireEvent } from './firePiece.ts';
import { drawLoosePetal } from '../chairArt.ts';
import { FIRE, fireGlow, fireAsks, fireSpeed, fireTouches, type Fire } from '../fireLine.ts';
import { drawHeroSprite } from '../heroSprite.ts';

/** THE LAST LAMP BURNS, and for once he sees who it was: two big eyes high in the dark, and a claw on the ground; they see him, blink, and are gone; then the light goes on (s) */
const GLIMPSE = { opens: 0.1, blink: 0.6, goes: 0.85, all: 1.1 } as const;
export const ROAD_MOMENTS = { glow: 'road:glow', lamp: 'road:lamp', copies: 'road:copies', petal: 'road:petal', all: 'road:all' } as const;
const NOTES = [0, 4, 7, 9, 12, 14, 16, 19] as const;
/** AT THE END OF THE LIGHT, as one tries cold water: he lifts one foot, stretches it out low, and it is gone in the dark; he feels about with it; pulls it out, quick, and shudders; then the look over his shoulder. Till when (s), which of his
 *  painted kick's pictures (a leg out before him, the other stands), and how far he leans in (px) */
const DIP: ReadonlyArray<readonly [number, number, number]> = [[0.1, 0, 0], [0.22, 8, 3], [0.5, 7, 9], [0.6, 8, 8], [0.82, 7, 11], [0.92, 8, 9], [1.16, 7, 12], [1.22, 8, 2], [1.3, 0, -5]];
const EDGE = { out: DIP[DIP.length - 1][0], shudders: 0.3, look: 0.65, pictures: 10 } as const;
/** how long a bowl flares that goes out again (s) */
const FLARE = 0.7;
/** dark on both sides: slower than this he is standing (px/s); so long he looks to where one from behind had him (s) */
const ROOM = { walks: 60, after: 0.9 } as const;
const DARK = '13, 11, 17', IRON = '#8b8a94', WICK = '#c8b28a';

/** the dark over the hills: black up to so high over the road (px), then softly thinner over so many more, and at last this dark (1: black): the far mountain sinks into it, with no line anywhere (the lead, 12-26) */
const HILLS = { low: 70, fades: 400, thin: 0.79 } as const;
/** the night of World 9 is a deep red-brown, no black: the hills go over into it without a seam (ART-W6); and it comes over so long a way (px) from the end of the light */
const NIGHT = '19, 7, 11', DEEPENS = 200;
/** how dark, `u` of the way down from where it is thinnest (0) to where it is black (1) */
const nightAt = (u: number): number => HILLS.thin + (1 - HILLS.thin) * u * u * (3 - 2 * u);
/** where the light goes over into the dark, across; and up to the hills: made once */
function softEdge(): HTMLCanvasElement | null {
  if (typeof document === 'undefined') return null;
  const c = document.createElement('canvas'), W = (c.width = 56), H = (c.height = 48), g = c.getContext('2d'); if (!g) return null;
  const at = [[0, 0], [0.12, 0.14], [0.28, 0.54], [0.46, 0.82], [0.7, 0.95], [1, 1]] as const;
  for (let x = 0; x < W; x++) { const u = x / (W - 1), k = at.findIndex((q) => q[0] >= u) || 1, [a, b] = [at[k - 1], at[k]], dark = a[1] + ((b[1] - a[1]) * (u - a[0])) / (b[0] - a[0]); for (let y = 0; y < H; y++) { g.fillStyle = `rgba(${NIGHT}, ${(dark * nightAt(y / (H - 1))).toFixed(3)})`; g.fillRect(x, y, 1, 1); } }
  return c;
}

export class LampRoadPiece implements StagePiece {
  readonly kind = 'lampRoad';
  readonly neverOnEasy = true as const;
  readonly layers: readonly PieceLayer[] = ['world', 'front'];
  readonly runs: StandRun[];
  readonly fires: Fires;
  readonly log: Array<{ t: number; what: 'lamp' | 'under' | 'copies' | 'petal' | 'met' | 'glad' | 'open' | 'back' | 'edge' | 'asks' | 'told' | 'flares' | 'dusk' | 'dawn' | 'called'; stand: number }> = [];
  readonly heard: string[] = [];
  private t = 0;
  /** the floor he stood on last, and whether he stood the step before */
  private stood = NaN;
  private up = true;
  private low = false;
  private moves = -9;
  private waited = 0;
  /** the stands, one after the other, he was helped at; and is he at this one */
  private helped = 0;
  private easing = false;
  /** on the run: the coal that comes to meet him, by its row; and when each lantern was lit (-1: never) */
  private readonly met = new Map<Fire, number>();
  readonly meetLit: number[];
  private readonly sent: boolean[];
  /** the petals that have come up out of their bowls, on their way to him */
  private readonly petals: Array<{ x: number; y: number; t: number }> = [];
  /** when a coal last had him: thrown off his feet is no hop of his */
  private bumped = -9;
  /** where the light ends, as drawn (it runs on), and where it is running to */
  private shownEnd: number;
  /** a wick a coal went under sways (s left), by stand and lamp */
  private readonly sway = new Map<string, number>();
  /** the stands Dot has said her line at */
  private readonly told = new Set<number>();
  /** a bowl that help got to and that went out again: when, by stand and lamp */
  private readonly flares = new Map<string, number>();
  private looks = 0;
  private keeps: { until: number; box: Parameters<PieceHost['frame']>[0] } | null = null;
  private looked = false;
  constructor(readonly row: LampRoadRow) {
    this.runs = row.stands.map(newStand); this.darkY = row.stands[0].floor; // (from the first picture on: one may be drawn before anything has moved)
    this.meetLit = (row.meets ?? []).map(() => -1); this.sent = this.meetLit.map(() => false);
    this.shownEnd = lightEnd(row, this.runs);
    this.fires = new Fires((q, what, host) => this.fire(q, what, host));
  }
  /** WHAT THE THIRD STAR IS FOR (StagePiece.star): every lantern on the run burns: he let each one by that came to meet him. One that had him leaves its lantern dark, with its petal in it. A road with no run gives none */
  get star(): boolean | undefined { return this.meetLit.length ? this.meetLit.every((a) => a >= 0) : undefined; }
  /** the stand he plays at now, or null */
  get now(): { s: LampStand; r: StandRun; i: number } | null { const i = standNow(this.runs); return i < 0 ? null : { s: this.row.stands[i], r: this.runs[i], i }; }
  get end(): number { return lightEnd(this.row, this.runs); }
  private say(name: string, play: () => void) { this.heard.push(name); play(); }

  private fire(q: Fire, what: FireEvent, host: PieceHost) {
    const n = this.now;
    if (what === 'glow') { host.moment?.(ROAD_MOMENTS.glow); return; }
    if (what === 'touch') this.bumped = this.t;
    if (!n || this.met.has(q)) return;
    if (what === 'end') n.r.wasted++;
    if (what === 'touch') {
      if (q.vx > 0) { this.struck = this.t; this.fromBehind(n, q, host); } if (n.s.rounds) n.r.taught = true;
      n.r.hits++; if (!q.spec.teach) n.r.sore++; this.bumped = this.t;
      // (it cost him a heart: he gets to his feet before the next can)
      if (!host.easy && !q.spec.teach) { this.fires.calm = ROAD.calm; this.spared = this.fires.list.filter((f) => f !== q && f.phase !== 'gone'); /* (those in the air with it are the same mistake) */ if (n.s.stream) n.r.next = Math.max(n.r.next, this.t + ROAD.again); }
      return;
    }
    if (what === 'past' && !n.s.stream) n.r.turn++;
    // (under fire, and he blinks: it went through him. He has not let it by, and it lights nothing)
    if (what === 'past' && n.s.stream && this.fires.calm > 0 && fireTouches(host.player.x, q.y, this.fires.body(host), q.spec)) this.through.add(q);
  }
  private readonly through = new WeakSet<Fire>();
  /** those that fly on off him, to their lamp */
  private readonly goesOn = new WeakSet<Fire>();
  /** ONE FROM BEHIND HAS HAD HIM (ROAD.backs) */
  private fromBehind(n: { s: LampStand; r: StandRun; i: number }, q: Fire, host: PieceHost) {
    const B = ROAD.backs, k = ++n.r.backs; if (n.s.behind === undefined || k < B.hits) return;
    if (n.s.warns && k % B.hits === 0 && k / B.hits <= B.says) { this.say('warns', () => host.help?.(n.s.warns!, { key: `road:behind:${n.i}:${k}`, about: 'road', now: true })); this.log.push({ t: host.t, what: 'told', stand: n.i }); }
    const l = n.s.lamps.map((l, i) => ({ l, i })).filter((a) => !!a.l.by && n.r.lit[a.i] < 0 && a.l.x > host.player.x).sort((a, b) => a.l.x - b.l.x)[0]; if (!l || (host.easy && n.r.byHelp)) return; /* (on Easy the other help lights a lamp as well: never two in a row, or the room plays itself) */
    const f = this.fires.send({ kind: q.spec.kind, y: q.spec.y, side: 1, from: q.x, to: l.l.x + 60, speed: ROAD.speed * B.on, leaps: true }, host); f.phase = 'fly'; f.t = 0; this.goesOn.add(f);
  }
  /** has it come to a wick */
  private wicks(host: PieceHost) {
    const n = this.now;
    if (!n || n.s.on) return;
    for (const q of this.fires.list) if (q.phase === 'fly') for (const [k, l] of n.s.lamps.entries()) {
      const key = `${n.i}:${k}`;
      // (one from behind him gets to the lamps before him, and no other does)
      const way = Math.sign(q.vx), on = (q.x - l.x) * way;
      if (this.met.has(q) || n.r.lit[k] >= 0 || (way > 0) !== !!l.by || on < 0 || on > 40) continue;
      // (he stands on its far side and has never been in here: it never got to him. The bowl flares and is out again, and he is asked once more: nothing plays itself)
      if (n.r.called && !n.r.been && !q.spec.leaps && (host.player.x - l.x) * way > 25) { q.phase = 'gone'; n.r.wasted++; this.flares.set(key, this.t); this.fires.sparks.burst(l.x, q.y, 6, 100, true); this.say('flares', () => sound.playRoadStep(0)); this.log.push({ t: host.t, what: 'flares', stand: n.i }); break; }
      if (!catches(l, n.s.floor, q.spec) && !q.spec.leaps) { if (!(this.sway.get(key)! > 0)) { this.sway.set(key, 1.1); n.r.under = true; if (!n.s.stream) n.r.next = Math.max(n.r.next, this.t + ROAD.climb); this.log.push({ t: host.t, what: 'under', stand: n.i }); } continue; }
      if (this.through.has(q)) { q.phase = 'gone'; this.flares.set(key, this.t); this.fires.sparks.burst(l.x, q.y, 6, 100, true); this.say('flares', () => sound.playRoadStep(0)); this.log.push({ t: host.t, what: 'flares', stand: n.i }); break; }
      // (help, where nothing plays itself: the bowl flares up, and is out again: he has seen how, and it asks him again)
      if (q.spec.leaps && !this.goesOn.has(q) && !helpLights(n.s, n.r, host.easy)) { q.phase = 'gone'; n.r.wasted = 0; this.flares.set(key, this.t); this.fires.sparks.burst(l.x, n.s.floor - l.up, 9, 120, true); this.say('flares', () => sound.playRoadStep(0)); this.log.push({ t: host.t, what: 'flares', stand: n.i }); break; }
      if (n.s.rounds) { n.r.byHelp = !!q.spec.leaps; if (!q.spec.leaps || this.goesOn.has(q)) n.r.hits = 0; }
      n.r.lit[k] = this.t; n.r.wasted = q.spec.leaps && !n.s.shows && !n.s.stream ? ROAD.idle - 1 : 0; q.phase = 'gone'; // (helped to one lamp of a stand: to its next after one less)
      const lit = this.runs.reduce((m, r) => m + r.lit.filter((a) => a >= 0).length, 0);
      this.fires.sparks.burst(l.x, q.y, 9, 150);
      this.say('lamp', () => sound.playRoadStep(NOTES[(lit - 1) % NOTES.length]));
      this.log.push({ t: host.t, what: 'lamp', stand: n.i });
      host.moment?.(ROAD_MOMENTS.lamp); host.helped?.('road');
      if (l.petal) { this.petals.push({ x: l.x, y: n.s.floor - l.up - 10, t: -ROAD.burns }); n.r.next = Math.max(n.r.next, this.t + ROAD.climb); this.log.push({ t: host.t, what: 'petal', stand: n.i }); host.moment?.(ROAD_MOMENTS.petal); }
      break;
    }
    // (the last one has caught: whatever is still in the air goes out; the light goes on once it has burnt up into its bowl, and he has seen it)
    const last = litAt(n.s, n.r);
    if (last < 0) return;
    if (this.t - last < staysLit(n.s)) { this.douse(); return; }
    this.opens(n, host);
  }
  private douse() { for (const q of this.fires.list) if (q.phase !== 'gone') { if (q.phase === 'fly') this.fires.sparks.burst(q.x, q.y, 6, 90); q.phase = 'gone'; } }
  private opens(n: { r: StandRun; i: number }, host: PieceHost) {
    n.r.done = true; if (!this.row.stands[n.i].on) { this.helped = this.easing ? this.helped + 1 : 0; this.easing = false; }
    this.douse();
    this.log.push({ t: host.t, what: 'open', stand: n.i });
    this.say('open', () => sound.playPuzzle('chime'));
    if (standNow(this.runs) < 0) host.moment?.(ROAD_MOMENTS.all);
  }

  step(dt: number, host: PieceHost) {
    this.t += dt;
    const p = host.player, n = this.now;
    for (const [k, v] of this.sway) this.sway.set(k, Math.max(0, v - dt));
    const hopped = this.up && !p.grounded && p.vy < -100 && this.t - this.bumped > 0.2; // (the bump that throws him is no hop of his; he stands again after 0.27 s, and one he does then is)
    this.up = p.grounded;
    const ducked = !!p.ducking && !this.low && p.grounded;
    this.low = !!p.ducking;
    // (asked so often: any touch of his thumb will do)
    const swung = (host.swings ?? 0) !== this.swung, begins = !!host.steer && !this.steered; this.swung = host.swings ?? 0; this.steered = !!host.steer;
    const any = !!n && (n.s.copies ? n.r.asked >= ROAD.any : !!n.s.shows && n.r.play.tries >= SHOW.most) && (swung || begins);
    const act = hopped || any ? 'low' as const : ducked ? 'high' as const : null;
    // (up on something: a breath, before one comes at his head there)
    if (p.grounded) { if (n && !n.s.stream && p.y < this.stood - 20) n.r.next = Math.max(n.r.next, this.t + ROAD.breath); this.stood = p.y; }
    // (he has stopped before it, by its lamps: it begins for him there)
    if (n && !n.s.on && !n.r.called && n.r.since < 0) { const [a, b] = startsAt(n.s); this.waitsHere = p.x > a && p.x < b && p.grounded && Math.abs(p.y - n.s.floor) < 6 && Math.abs(p.vx) < 30 ? this.waitsHere + dt : 0; if (this.waitsHere >= ROAD.stood) { n.r.called = true; this.waitsHere = 0; this.log.push({ t: host.t, what: 'called', stand: n.i }); } }
    if (n && p.x >= n.s.x0) n.r.been = true;
    const ready = (this.ready = this.darkBehind(dt, n, host));
    if (n?.s.shows && isAt(n.s, n.r, p) && litAt(n.s, n.r) < 0) this.together(n, act, host);
    else if (n && ready && isAt(n.s, n.r, p) && !n.s.on && litAt(n.s, n.r) < 0) {
      // (one that has gone by him is on its way to the lamp: the next may come)
      // (but never one too many: those on their way may light all that is left, and a late one would come after him down the road)
      // (he is on his way up to the wick that hangs high: the dark waits till he stands)
      if (this.fires.list.length) this.waited = 0;
      else if (!n.s.stream && n.s.lamps.some((l, k) => l.wick > 0 && n.r.lit[k] < 0) && this.waited < 1.5 && n.r.next <= this.t + dt) {
        if (!p.grounded || Math.abs(p.vx) > 60) this.moves = this.t;
        if (this.t - this.moves < 0.3) { n.r.next = this.t + dt * 1.5; this.waited += dt; }
      }
      if (n.s.stream) this.climbing(n, dt, host);
      const s = n.s, cold = s.lamps.filter((l, k) => !l.petal && n.r.lit[k] < 0), sure = this.fires.list.filter((q) => q.past && cold.some((l) => q.x > l.x && catches(l, s.floor, q.spec))).length;
      // (a wick that hangs high: the next one waits till this one has shown him that it goes by under it. Else it is on its way at his legs while he gets up on the stone)
      const high = !!s.rounds || cold.some((l) => l.wick > 0), flying = this.fires.list.filter((q) => high || !q.past).length + (sure >= cold.length ? 1 : 0), had = n.r.acts.length, queued = n.r.queue.length, asked = n.r.asked, throws = stepStand(n.s, n.r, this.t, flying, act, host.easy);
      if (!this.told.has(n.i) && lostAt(n.s, n.r)) { this.told.add(n.i); this.say('told', () => host.help?.(n.s.tells!, { key: `road:tells:${n.i}`, about: 'road', now: true })); this.log.push({ t: host.t, what: 'told', stand: n.i }); }
      if (n.r.asked > asked) { this.say('asks', () => sound.playRoadStep(n.r.asked % 2 ? 12 : 3)); this.log.push({ t: host.t, what: 'asks', stand: n.i }); }
      // (the light has seen him: a note, high for a hop, low for a duck)
      if (n.r.acts.length > had) { const hop = n.r.acts.at(-1)!.kind === 'low'; this.say('copies', () => sound.playRoadStep(hop ? 12 : 3)); }
      if (n.r.queue.length > queued) { this.log.push({ t: host.t, what: 'copies', stand: n.i }); host.moment?.(ROAD_MOMENTS.copies); }
      if (throws) this.throwAll(n, throws, host);
    }
    if (n?.s.on && host.had?.(n.s.on)) { if (this.seenAt < 0) { this.seenAt = this.t; this.say('eyes', () => sound.playRoadStep(2)); } if (this.t - this.seenAt >= GLIMPSE.all) this.opens(n, host); }
    this.onTheRun(host);
    if (n?.s.shows) { const lit = litAt(n.s, n.r) >= 0, to = lit ? SHOW.off : Math.max(p.x + SHOW.near - this.end, 34 - SHOW.dares * n.r.play.round); this.out += Math.max(-150 * dt, Math.min((lit ? 520 : 150) * dt, to - this.out)); } else this.out = 60;
    // (the picture stands still on the place: the lamps behind him, the dark before him, as far in as they come from; and at last on all of its lamps together, burning. `wide`: it never opens for a landing over there in the dark)
    if (n && !n.s.on && (p.x > n.s.x0 - 30 || isAt(n.s, n.r, p)) && p.x < n.s.edge + 20) {
      const s = n.s, left = Math.min(s.x0, p.x, ...s.lamps.map((l) => l.x)) - 24, all = s.lamps.length > 2 && litAt(s, n.r) >= 0, x1 = all ? Math.max(p.x + 60, left + 420) : this.end + (s.copies || s.shows || s.rounds ? ROAD.near + 52 : ROAD.near + 40), dark = s.behind !== undefined ? s.behind - ROAD.near - 40 : null;
      this.keeps = { until: this.t + ROAD.stays, box: { x0: dark !== null ? dark : all ? left : Math.max(x1 - 590, left), x1: dark !== null ? this.end + ROAD.near + 40 : x1, y0: s.floor - Math.max(...s.lamps.map((l) => l.up)) - 50, y1: s.floor + 70, still: 'both', wide: 1.35 } };
    }
    // (the light has gone on: the picture stays a moment on the lamp that burns now)
    if (this.keeps && this.t < this.keeps.until) host.frame(this.keeps.box);
    for (let i = this.petals.length - 1; i >= 0; i--) { const q = this.petals[i], tx = p.x, ty = p.y - 46; if ((q.t += dt) < 0) continue; const k = Math.min(1, dt * (2 + q.t * 9)); q.x += (tx - q.x) * k; q.y += (ty - q.y) * k - (q.t < 0.25 ? 260 * dt : 0); if (q.t > 0.4 && Math.hypot(tx - q.x, ty - q.y) < 26) { host.petal?.(q.x, q.y); this.petals.splice(i, 1); } }
    { const y = (n ?? { s: this.row.stands[this.row.stands.length - 1] }).s.floor; this.darkY += (y - this.darkY) * Math.min(1, dt * 3); }
    if (this.spared.length) { this.spared = this.spared.filter((f) => f.phase !== 'gone' && !f.past); if (this.spared.length) this.fires.calm = Math.max(this.fires.calm, 0.2); }
    this.fires.step(dt, host);
    this.atEdge(dt, host);
    this.wicks(host);
    const to = this.end;
    if (this.shownEnd < to) this.shownEnd = Math.min(to, this.shownEnd + Math.max(500, (to - this.shownEnd) / ROAD.opens) * dt);
    this.looks = Math.max(0, this.looks - dt);
    if (this.row.back !== undefined && !this.looked && standNow(this.runs) < 0 && p.x > this.row.back && p.grounded) { this.looked = true; this.looks = 0.8; p.vx = 0; p.facing = -1; this.log.push({ t: host.t, what: 'back', stand: -1 }); }
  }
  /**
   * what is thrown: each out of the dark on its side, at the height of what he stands on (that is his to choose; not from a floor it would run into). Several of one round are at him together, wherever between the two ends of the
   * light he stands as they set off: the nearer one glows so much longer; and so has a tune its own beat, though it comes from both sides
   */
  private throwAll(n: { s: LampStand; r: StandRun; i: number }, throws: Throw[], host: PieceHost) {
    const s = n.s, r = n.r, p = host.player, far = s.tells || s.brisk || host.view.h > host.view.w ? ROAD.near : ROAD.far, y = Number.isFinite(this.stood) && Math.abs(this.stood - s.floor) < 260 ? Math.min(this.stood, s.floor) : s.floor;
    const less = this.helped >= ROAD.tired ? 1 : 0, leaps = r.hits >= (s.stream ? ROAD.letsUnder : ROAD.lets - less) + (s.teach ? 1 : 0) || r.wasted >= (s.stream ? ROAD.streams : ROAD.idle - less); this.easing ||= leaps; if (leaps && s.rounds) r.hits = 0;
    if (leaps && s.stream) r.hits = r.wasted = 0; // (help is ONE that leaps, for one lamp: then it counts from none again. They all leapt after two hits, and the stair lit itself; READ-2, 12-28)
    const pace = fireSpeed({ speed: ROAD.speed }, host.easy), wait = s.brisk ? 0 : (ROAD.far - far) / pace, one = !!s.brisk && !r.queue.length && !this.fires.list.length, teach = s.teach || alone(s, r) /* (the first he orders himself: a bump, like every first of its kind) */ || (s.rounds && !r.taught && roundsOf(s)[0].some((q) => q.k === throws[0].k)); /* (the first from behind him is free once; from then on it costs what every one costs: it burst on him for nothing, for minutes. The lead, 12-29) */
    const all = throws.map((q) => { const back = q.k !== undefined && !!s.lamps[q.k].by, from = back ? s.behind! - far : leaps ? besideTables(this.row.stones ?? [], this.end, this.end + far) : this.end + far, cold = s.lamps.filter((l, k) => r.lit[k] < 0 && !!l.by === back).map((l) => l.x); return { q, back, from, to: back ? Math.max(p.x, ...cold) + 200 : Math.min(p.x, ...cold) - 200, off: Math.abs(from - p.x) }; }), most = Math.max(s.behind === undefined || one ? 0 : far + this.end - s.behind, ...all.map((a) => a.off));
    for (const { q, back, from, to, off } of all) {
      const longer = wait + (most - off) / pace + (q.after ?? 0) + (s.rounds && r.sore > ROAD.sore ? ROAD.slower : 0);
      this.fires.send({ kind: q.kind, y, side: 1, from, to, speed: ROAD.speed, ...(longer > 0 ? { wait: longer } : {}), ...(teach ? { teach: true as const } : {}), ...(leaps ? { leaps: true as const } : {}) }, host);
      if (s.behind !== undefined && back !== this.over.back) this.over = { back, t: 0 };
    }
  }
  /** UNDER FIRE: is a step asked of him now, or will be as soon as what is on its way has lit its lamp? Then the dark waits */
  private climbing(n: { s: LampStand; r: StandRun }, dt: number, host: PieceHost) {
    const s = n.s, up = host.player.grounded ? host.player.y : this.stood, cold = s.lamps.filter((l, k) => !l.petal && n.r.lit[k] < 0), from = (l: Lamp) => (['low', 'high'] as const).some((kind) => catches(l, s.floor, { kind, y: up, side: 1 })), here = cold.filter(from), wants = here.every((l) => this.fires.list.some((q) => q.phase !== 'gone' && q.x > l.x && catches(l, s.floor, q.spec)));
    // (nor is one thrown at the height he has just left: it would come at his knees)
    if (!host.player.grounded && Math.abs(host.player.vx) > 60) n.r.next = Math.max(n.r.next, this.t + dt * 3);
    if (!cold.length || !wants) { if (this.held > 0) n.r.next = Math.max(n.r.next, this.t + ROAD.stands); this.held = 0; return; }
    if (here.length || this.fires.list.some((q) => q.phase !== 'gone')) this.held = 0.001; else this.held += dt;
    if (this.held < ROAD.climbs) n.r.next = Math.max(n.r.next, this.t + dt * 1.5); else if (s.throws[n.r.turn % s.throws.length] === 'low') n.r.turn++;
  }
  private held = 0;
  /** when the last lamp burnt, and he saw who it is (-1: not yet) */
  private seenAt = -1;
  /** which side whoever throws is on, and how long since it leapt over him to there (s) */
  private over = { back: false, t: 9 };
  /** where the dark behind him ends now (world x); null: there is none */
  private dusk: number | null = null;
  private duskT = 9;
  private swung = 0;
  private steered = false;
  /** THE DARK COMES UP BEHIND HIM where a stand says so: the lamps he has lit go out as it comes by them; and it is gone again when all of its own burn. Is it there, or is none wanted: then the stand may begin */
  private darkBehind(dt: number, n: { s: LampStand; r: StandRun; i: number } | null, host: PieceHost): boolean {
    const v = host.view, b = n?.s.behind, wants = b !== undefined && (this.dusk !== null || n!.r.called || host.player.x >= startsAt(n!.s)[1]) /* (on the very px too: who stood there had nothing, for ever) */ && litAt(n!.s, n!.r) < 0, left = Math.max(host.player.x - 560, Math.min(v.x, host.player.x - 300)) - 40;
    this.over.t += dt; this.duskT += dt;
    if (wants && this.dusk === null) { this.dusk = left; this.duskT = 0; this.over = { back: true, t: 0 }; this.say('dusk', () => sound.playWhoosh()); this.log.push({ t: host.t, what: 'dusk', stand: n!.i }); }
    if (this.dusk === null) return b === undefined;
    const was = this.dusk, to = wants || (b !== undefined && litAt(n!.s, n!.r) >= 0 && this.t - litAt(n!.s, n!.r) < ROAD.burns) ? b! : -Infinity;
    this.dusk = this.dusk < to ? Math.min(to, this.dusk + ROAD.dusk * dt) : Math.max(to, this.dusk - ROAD.dawn * dt);
    // (each lamp it comes by goes out with a puff, and a note lower than the last)
    if (this.dusk > was) this.lampsLit((l, floor) => { if (l.x > was && l.x <= this.dusk!) { this.fires.sparks.burst(l.x, floor - l.up, 7, 80, true); this.say('puff', () => sound.playRoadStep(Math.max(0, 14 - 2 * this.puffs++))); } });
    if (this.dusk < left) { this.dusk = null; this.puffs = 0; this.log.push({ t: host.t, what: 'dawn', stand: n?.i ?? -1 }); return b === undefined; }
    return b === undefined || this.dusk === b;
  }
  /** what was in the air as one cost him a heart: it goes through where he is */
  private spared: Fire[] = [];
  /** how long he has stood before a stand that has not begun (s) */
  private waitsHere = 0;
  /** the dark is where it belongs: the stand he is at has begun */
  ready = true;
  private puffs = 0;
  private lampsLit(each: (l: Lamp, floor: number) => void) { this.row.stands.forEach((s, i) => s.lamps.forEach((l, k) => { if (this.runs[i].lit[k] >= 0) each(l, s.floor); })); this.row.meets?.forEach((m, i) => { if (this.meetLit[i] >= 0) each(m.lamp, m.floor); }); this.row.wayside?.forEach((q) => { if (q.x < this.shownEnd - 30) each({ x: q.x, up: 58, wick: 0 }, q.floor); }); }
  /** THE LIGHT GOES FIRST, and he does it after it (stepPlay). He has it: it is glad, and throws him one, over his head, straight into the lamp */
  private together(n: { s: LampStand; r: StandRun; i: number }, act: 'low' | 'high' | null, host: PieceHost) {
    const q = n.r.play, seq = n.s.shows![Math.min(q.round, n.s.shows!.length - 1)], ev = stepPlay(n.s, q, this.t, act, n.r.lit.filter((a) => a >= 0 && this.t - a > 0.1).length > q.round), note = (kind: 'low' | 'high') => sound.playRoadStep(kind === 'low' ? 12 : 3);
    if (ev === 'shows') { const k = showing(q, seq, this.t)?.k ?? 0; this.say('shows', () => note(seq[k])); }
    else if (ev === 'right') this.say('right', () => note(act!));
    else if (ev === 'glad') { this.say('glad', () => sound.playRoadStep(19)); this.fires.sparks.burst(this.end + this.out, n.s.floor - 60, 14, 190); this.log.push({ t: host.t, what: 'glad', stand: n.i }); }
    else if (ev === 'throws') { const c = this.fires.send({ kind: 'low', y: n.s.floor, side: 1, from: this.end + this.out + 10, to: Math.min(...n.s.lamps.map((l) => l.x)) - 260, speed: SHOW.pace, leaps: true }, host); c.phase = 'fly'; c.t = 0; }
  }
  /** they come to meet him; the lantern of one he has let by burns, and its petal flies after him */
  private onTheRun(host: PieceHost) {
    this.row.meets?.forEach((m, i) => {
      if (this.sent[i] || host.player.x < m.at || host.player.x > m.at + 200) return;
      this.sent[i] = true;
      this.met.set(this.fires.send({ kind: m.kind, y: m.floor, side: 1, from: m.at + ROAD.ahead, to: m.lamp.x - 90, speed: ROAD.meets, teach: true /* one that has him costs him the lantern, never a heart */ }, host), i);
    });
    for (const [q, i] of this.met) {
      const m = this.row.meets![i];
      if (q.phase === 'gone') { this.met.delete(q); continue; }
      if (q.phase !== 'fly' || q.x > m.lamp.x || !catches(m.lamp, m.floor, q.spec)) continue;
      this.meetLit[i] = this.t; q.phase = 'gone'; this.met.delete(q);
      this.fires.sparks.burst(m.lamp.x, q.y, 8, 150);
      this.say('lamp', () => sound.playRoadStep(NOTES[(i * 2) % NOTES.length]));
      this.log.push({ t: host.t, what: 'met', stand: i });
      this.petals.push({ x: m.lamp.x, y: m.floor - m.lamp.up - 10, t: -ROAD.burns / 2 });
    }
  }
  /** he looks back, once */
  stops(): boolean { return this.looks > 0; }
  /** AT THE END OF THE LIGHT he does not stand as at a wall: he tries the dark with a foot (DIP), and looks over his shoulder; the next times only the look. Only how he is DRAWN: a thumb that wants anything else has him
   *  at once, and so has a coal that is near */
  private atEdge(dt: number, host: PieceHost) {
    const p = host.player, ask = fireAsks(this.fires.list, this.fires.body(host), 0.9), free = p.grounded && !p.ducking && !p.punching && !p.kicking && !ask;
    this.shy += ((this.edge.t >= 0.1 && this.edge.t < EDGE.out ? 1 : 0) - this.shy) * Math.min(1, dt * 7);
    if (!free || !this.now) { this.edge.t = -1; return; }
    const pushes = host.steer === 1 && Math.abs(p.x - (this.end - ROAD.hold)) < 1.5;
    if (pushes) this.edge.pushed += dt; else if (host.steer) { this.edge.pushed = 0; this.edge.t = -1; this.edge.done = false; }
    if (this.edge.t < 0 && pushes && this.edge.pushed > 0.1 && !this.edge.done) { this.edge.t = this.edge.seen ? EDGE.out + EDGE.shudders : 0; this.edge.done = this.edge.seen = true; this.log.push({ t: host.t, what: 'edge', stand: this.now.i }); }
    if (this.edge.t >= 0 && (this.edge.t += dt) > EDGE.out + EDGE.shudders + EDGE.look) this.edge.t = -1;
  }
  /** 0 to 1: how far the light in the dark has drawn back from his foot */
  private shy = 0;
  /** where the light is that goes first, past the light's end (px) */
  private out = 60;
  private readonly edge = { t: -1, pushed: 0, seen: false, done: false };
  /** when one from behind him last had him (piece time) */
  private struck = -9;
  /** HE LOOKS WHERE IT COMES FROM, where the dark is on both sides of him: to the one that is at him next, from its first glow on; for a while to where one from behind had him; and after whoever throws as it leaps over him. Whatever his
   *  thumb wants, as long as he gets no further: he held right, he looked right, and one after the other burst on his back (READ-1, 12-29: 32 s, and minutes for one who hops blindly). -1: back, 1: on; 0: as ever. Only how he is DRAWN */
  turnsTo(host: PieceHost): -1 | 0 | 1 {
    const p = host.player, n = this.now; if (this.dusk === null || n?.s.behind === undefined || p.punching || p.kicking || Math.abs(p.vx) > ROOM.walks) return 0;
    let soon = Infinity, side: -1 | 0 | 1 = 0; for (const q of this.fires.list) { const way = Math.sign(q.vx), off = (p.x - q.x) * way; if (q.phase === 'gone' || q.past || q.hit || off < 0) continue; const t = off / Math.abs(q.vx) + (q.phase === 'glow' ? Math.max(0, fireGlow(host.easy, q.spec) - q.t) : 0); if (t < soon) { soon = t; side = way > 0 ? -1 : 1; } }
    if (side) return side; if (this.t - this.struck < ROOM.after) return -1;
    return this.over.t < 1 && this.over.back && !host.steer && p.grounded && !p.ducking ? -1 : 0;
  }
  drawHero(ctx: CanvasRenderingContext2D, host: PieceHost): boolean {
    const u = this.edge.t, p = host.player;
    const to = this.turnsTo(host); if (to && (to < 0 || p.facing < 0)) return drawHeroSprite(ctx, { ...p, vx: 0, facing: to }, host.t);
    if (u < 0) return false;
    if (u >= EDGE.out + EDGE.shudders) return drawHeroSprite(ctx, { ...p, facing: -1 }, host.t);
    if (u >= EDGE.out) return drawHeroSprite(ctx, { ...p, vx: 0, facing: 1, x: p.x - 4 + 2.4 * Math.sin(u * 85) * (1 - (u - EDGE.out) / EDGE.shudders) }, host.t);
    const [, picture, lean] = DIP.find((q) => u < q[0])!;
    return drawHeroSprite(ctx, { ...p, vx: 0, facing: 1, x: p.x + lean, attackMove: 'kick', attackU: (picture + 0.5) / EDGE.pictures }, host.t);
  }
  /** where the light ends he stops: never a step into what he cannot see */
  rock(host: PieceHost) {
    const p = host.player, e = this.end - ROAD.hold, b = this.now?.s.behind; if (b !== undefined && this.dusk !== null && p.x > b - 260) { const at = Math.min(b, this.dusk) + ROAD.hold; /* (who stood before it is pushed in by the dark as it comes) */ if (p.x < at) { p.x = at; if (p.vx < 0) p.vx = 0; } }
    if (this.now && p.x > e && p.x < e + 200) { p.x = e; if (p.vx > 0) p.vx = 0; }
  }
  ducksHim(): boolean { return this.fires.down; }
  /** down is as quick as up, all along it */
  quickDown(): boolean { return true; }
  wantsDuck(host: PieceHost): boolean { return this.fires.wantsDuck(host); }
  hurts() { return this.fires.hurts(); }
  guideDangers(out: Array<{ x0: number; y0: number; x1: number; y1: number }>) { this.fires.guideDangers(out); }
  respawn() { this.fires.clear(); this.spared = []; this.met.clear(); this.meetLit.forEach((a, i) => { this.sent[i] = a >= 0; }); this.up = true; this.stood = NaN; this.dusk = null; this.puffs = 0; const n = this.now; if (n) { this.keeps = null; n.r.asked = 0; Object.assign(n.r.play, { i: 0, phase: 'shows', t: -1, thrown: false }); n.r.since = -1; n.r.called = n.r.been = false; this.waitsHere = 0; n.r.acts.length = n.r.queue.length = 0; } }

  draw(ctx: CanvasRenderingContext2D, layer: PieceLayer, host: PieceHost) {
    const v = host.view, x1 = v.x + v.w, y1 = v.y + v.h; if (inEmber()) emberDots(ctx.getTransform().a);
    const stones = inEmber() ? (this.row.stones ?? []).filter((q) => q.x < Math.min(x1 + 20, this.shownEnd + 40)) : [];
    const lit = inEmber() ? this.glowOn(host) : null, seen = (this.row.stones ?? []).filter((q) => lit !== null && ((stones.includes(q) && (this.dusk === null || q.x + q.w > this.dusk - 40)) || lit(q) > 0.12)); // (a table that is not seen in the dark cuts no coal in two)
    if (layer === 'world') {
      const last = this.lastLit();
      if (inEmber()) { ctx.fillStyle = `rgba(16, 6, 14, ${(0.5 - 0.24 * last).toFixed(3)})`; ctx.fillRect(v.x - 20, v.y - 20, v.w + 40, v.h + 40); } // (the night lies over the wood and the road; the lamps take it off again, and the last one most of it)
      this.row.stands.forEach((s, i) => {
        const next = this.row.stands[i + 1]?.edge ?? this.row.end, a = Math.min(...s.lamps.map((l) => l.x), s.x0) - 300;
        if (next < v.x || a > x1) return;
        const on = s.on && inEmber() ? last : s.lamps.reduce((m, _, k) => m + this.burn(i, k), 0) / Math.max(1, s.lamps.length);
        if (on > 0) if (inEmber()) this.pool(ctx, i, s, next, on, host); else this.cone(ctx, i, s, next, on, host);
        s.lamps.forEach((l, k) => { if (l.x > this.shownEnd + (l.by ? 130 : 70)) return; this.lamp(ctx, l, s, i, k, host.t); if (l.petal && this.burn(i, k) < 1) drawLoosePetal(ctx, l.x, s.floor - l.up - 9, host.t); });
      });
      // (the stones: before the posts of the lamps, behind the small ones by the way)
      for (const q of stones) if (q.x + q.w > v.x - 20) drawStone(ctx, q);
      this.row.meets?.forEach((m, i) => { if (m.lamp.x < v.x - 160 || m.lamp.x > Math.min(x1 + 60, this.shownEnd + 70)) return; const a = this.meetLit[i], u = a < 0 ? 0 : Math.min(1, (this.t - a) / ROAD.burns); this.lampAt(ctx, m.lamp, m.floor, u, 0, i, 0, 1, host.t); if (u < 0.5) drawLoosePetal(ctx, m.lamp.x, m.floor - m.lamp.up - 9, host.t); });
      this.row.wayside?.forEach((q, i) => { if (q.x > v.x - 160 && q.x < Math.min(x1 + 60, this.shownEnd - 30)) this.lampAt(ctx, { x: q.x, up: 58, wick: 0 }, q.floor, 1, 0, i, 0, 2, host.t); }); // (never seen cold before the light has come: it is none of those he has to light)
      if (this.row.mat) this.mat(ctx, this.row.mat, last);
      behindLegs(ctx, seen, v, () => this.fires.drawUnder(ctx, host));
      return;
    }
    const e = this.shownEnd;
    if (e < x1 && (this.now || e < this.row.end)) {
      if (inEmber()) this.night(ctx, e, v, this.darkY);
      else {
        for (let k = 0; k < 5; k++) { ctx.fillStyle = `rgba(${DARK}, ${0.17 + k * 0.17})`; ctx.fillRect(e + k * 16, v.y - 20, 16, v.h + 40); }
        ctx.fillStyle = `rgb(${DARK})`; ctx.fillRect(e + 80, v.y - 20, Math.max(0, x1 - e), y1 - v.y + 40);
      }
    }
    // (the dark that has come up behind him: the same, the other way round)
    if (this.dusk !== null && this.dusk > v.x - DEEPENS) {
      const d = this.dusk;
      if (inEmber()) { ctx.save(); ctx.translate(2 * d, 0); ctx.scale(-1, 1); this.night(ctx, d, { ...v, x: 2 * d - x1 }, this.darkY, false); ctx.restore(); }
      else { for (let k = 0; k < 5; k++) { ctx.fillStyle = `rgba(${DARK}, ${0.17 + k * 0.17})`; ctx.fillRect(d - (k + 1) * 16, v.y - 20, 16, v.h + 40); } ctx.fillStyle = `rgb(${DARK})`; ctx.fillRect(v.x - 20, v.y - 20, Math.max(0, d - 80 - v.x + 20), v.h + 40); }
    }
    // (they do what he did: a light rests in the dark and does it with him; and what he did hangs there, low or high, till it comes)
    const n = this.now;
    // (THE GLOW LIGHTS THE TABLE, all of it, top and legs: no black leg stands alone in it; READ-2 and the lead, 12-28)
    if (lit) for (const q of this.row.stones ?? []) { const k = lit(q); if (k > 0.02) { const a0 = ctx.globalAlpha; ctx.globalAlpha = a0 * k; drawStone(ctx, q); ctx.globalAlpha = a0; } }
    this.rests.length = 0; behindLegs(ctx, seen, v, () => this.inTheDark(ctx, host, n));
    for (const q of this.petals) if (q.t >= 0) drawLoosePetal(ctx, q.x, q.y, host.t);
    behindLegs(ctx, seen, v, () => this.fires.drawOver(ctx, host));
  }
  /** the small lights that hung in the dark in the last picture */
  private readonly rests: Array<{ x: number; y: number; k: number }> = [];
  private rest(ctx: CanvasRenderingContext2D, x: number, y: number, r: number, k: number) { this.rests.push({ x, y, k: Math.min(1, k * (r / 40)) }); drawGlow(ctx, x, y, r, k); }
  /** how much of the light of what glows and flies falls on a stone that lies in the dark (0..1) */
  private glowOn(host: PieceHost): (q: { x: number; w: number; floor: number }) => number {
    const all = [...this.rests, ...this.fires.list.filter((f) => f.phase !== 'gone').map((f) => ({ x: f.x, y: f.y, k: f.phase === 'glow' ? Math.min(1, 0.15 + (0.85 * f.t) / fireGlow(host.easy, f.spec)) : 1 }))];
    return (q) => { const m = q.x + q.w / 2, dark = Math.max(0, Math.min(1, Math.max(this.now || this.shownEnd < this.row.end ? (m - this.shownEnd + 30) / 130 : 0, this.dusk !== null ? (this.dusk + 30 - m) / 130 : 0))); return dark * 0.9 * all.reduce((b, l) => Math.max(b, l.k * Math.max(0, 1 - Math.max(0, Math.abs(l.x - m) - q.w / 2) / 120) * Math.max(0, 1 - Math.max(0, Math.abs(l.y - q.floor + 40) - 40) / 160)), 0); };
  }
  /** the light that rests in the dark, what waits there to be thrown, and who throws it */
  private inTheDark(ctx: CanvasRenderingContext2D, host: PieceHost, n: LampRoadPiece['now']) {
    if (n?.s.copies && isAt(n.s, n.r, host.player) && litAt(n.s, n.r) < 0) {
      const coming = n.r.queue.length > 0, q = coming ? n.r.queue : n.r.acts, last = n.r.acts.at(-1), asks = askedOf(n.r, this.t), one = alone(n.s, n.r), echo = one ? ROAD.answer : ROAD.echo, u = asks ? asks.u : last && !coming ? (this.t - last.t - echo) / ROAD.hop : 9, on = (u >= 0 && u < 1 ? Math.sin(u * Math.PI) : 0) * (asks?.big ?? (one ? ROAD.big : 1)), hop = asks ? asks.kind === 'low' : last?.kind === 'low', x = this.end + 40, cold = n.s.lamps.flatMap((l, k) => (!l.petal && n.r.lit[k] < 0 ? [k] : [])), step = Math.min(30, 92 / Math.max(1, n.s.lamps.length - 1));
      // (each on the side it will come from)
      q.forEach((a, k) => { if (coming || this.t - a.t > echo + ROAD.hop) { const back = !!n.s.lamps[a.k ?? cold[k]]?.by, ax = back ? n.s.behind! - 80 - k * step  : this.end + (n.s.tells ? ROAD.near : 80) + k * step, y = a.kind === 'low' ? n.s.floor - FIRE.r : n.s.floor - FIRE.high; this.rest(ctx, ax, y, n.s.tells ? 26 : 15, 0.8); drawEmber(ctx, ax, y, n.s.tells ? 9 : 6, 0, 0, host.t + k, 1); } });
      // (where he learns it the answer never goes out: it hangs there, grows, and IS what flies)
      if (n.s.tells) for (const f of this.fires.list) if (f.phase === 'glow') drawEmber(ctx, f.x, f.y, 9 + (FIRE.r - 9) * Math.min(1, f.t), 0, 0, host.t, 1);
      if (!coming && !this.fires.list.length) { this.rests.push({ x: x - 6 + 62 * this.shy, y: n.s.floor - 30, k: 0.6 }); ctx.save(); ctx.translate(x - 6 + 62 * this.shy, n.s.floor - 30 - (hop ? on * 70 : on * -14)); ctx.scale(1 + (hop ? 0 : Math.min(0.5, 0.5 * on)), Math.max(0.5, 1 - (hop ? 0 : 0.5 * on))); drawGlow(ctx, 0, 0, 34 + 10 * on - 10 * this.shy, Math.min(1, 0.6 + 0.4 * on)); if (n.s.tells) drawEmber(ctx, 0, 0, 10 + 5 * on, 0, 0, host.t, 0.8); ctx.restore(); }
    }
    // (it has leapt over him, to the other dark, and sits there)
    if (n?.s.behind !== undefined && this.dusk !== null && (n.s.rounds || this.over.t < 0.8)) {
      const b = this.over.back, R = this.end + 58, L = n.s.behind - 58, u = Math.min(1, this.over.t / 0.8), x = b ? R + (L - R) * u : L + (R - L) * u, y = n.s.floor - 30 - 4 * 210 * u * (1 - u); this.rest(ctx, x, y, 36, 0.85); drawEmber(ctx, x, y, 11, b ? -300 * (1 - u) : 300 * (1 - u), 0, host.t, 0.8);
    }
    if (this.seenAt >= 0 && this.t - this.seenAt < GLIMPSE.all) this.who(ctx, this.end, this.row.stands.at(-1)!.floor, this.t - this.seenAt, host.player.x);
    // (it goes first: it hops, it ducks, and looks whether he does it too; glad, it hops and hops)
    if (n?.s.shows && host.player.x >= n.s.x0 - 60) {
      const q = n.r.play, seq = n.s.shows[Math.min(q.round, n.s.shows.length - 1)], at = showing(q, seq, this.t), glad = q.phase === 'glad', g = this.t - q.t, on = at ? Math.sin(at.u * Math.PI) : 0, hop = at ? seq[at.k] === 'low' : true, big = 1 + 0.22 * Math.min(3, q.tries), up = glad && !q.thrown ? 26 + 34 * Math.abs(Math.sin(g * 13)) : hop ? on * 74 * big : on * -14, flat = hop ? 0 : 0.55 * on, x = this.end + this.out + 62 * this.shy + (glad && !q.thrown ? 12 * Math.sin(g * 21) : 0);
      // (its tune, written in the dark over it, low or high: small till it is his turn, and each he has done burns up)
      if (!glad && litAt(n.s, n.r) < 0) seq.forEach((kind, k) => { if (q.phase === 'shows' && q.t >= 0 && (this.t - q.t - SHOW.before) / SHOW.each < k + 0.55 && q.i <= k) return; const mine = k < q.i, mx = this.end + 92 + k * 30, my = n.s.floor - 168 - (kind === 'low' ? 0 : 34); this.rest(ctx, mx, my, mine ? 24 : 13, mine ? 1 : 0.55); drawEmber(ctx, mx, my, mine ? 9 : 5, 0, 0, host.t + k, mine ? 1 : 0.5); });
      this.rests.push({ x, y: n.s.floor - 30 - up, k: 0.8 }); ctx.save(); ctx.translate(x, n.s.floor - 30 - up); ctx.scale((1 + flat) * big, (1 - flat) * big); drawGlow(ctx, 0, 0, 36 + 12 * on + (glad ? 10 : 0) - 10 * this.shy, q.phase === 'waits' ? 0.72 + 0.12 * Math.sin(this.t * 7) : 0.72 + 0.28 * Math.max(on, glad ? 1 : 0)); drawEmber(ctx, 0, 0, 11, 0, 0, host.t, 0.6 + 0.4 * on); ctx.restore();
    }
  }
  /** THE GLIMPSE (GLIMPSE): `t` s after the last lamp caught, in the dark past `e` */
  private who(ctx: CanvasRenderingContext2D, e: number, floor: number, t: number, him: number) {
    const G = GLIMPSE, open = Math.max(0, Math.min(1, (t - G.opens) / 0.16)) * (Math.abs(t - G.blink) < 0.07 ? 0.08 : 1) * Math.max(0, Math.min(1, (G.all - t) / 0.12)), back = Math.max(0, t - G.goes), x = e + 58 + back * 190, y = floor - 176 - back * 60, look = Math.max(-1, Math.min(1, (him - x) / 160));
    if (open <= 0) return;
    for (const d of [-1, 1]) {
      const ex = x + d * 25; drawGlow(ctx, ex, y, 34, 0.5 * open);
      ctx.fillStyle = '#ffb83a'; ctx.beginPath(); ctx.ellipse(ex, y, 17, 15 * open, d * 0.22, 0, 7); ctx.fill();
      ctx.fillStyle = '#ffe08a'; ctx.beginPath(); ctx.ellipse(ex, y + 3 * open, 12, 9 * open, 0, 0, 7); ctx.fill();
      ctx.fillStyle = '#1a0a0c'; ctx.beginPath(); ctx.ellipse(ex + 6 * look, y + 3 * open, 4, 11 * open, 0, 0, 7); ctx.fill();
    }
    // (three claws on the edge of the light, that he had forgotten; they are pulled in quickly)
    const p = Math.max(0, t - G.blink) * 260, cx = e + 26 + p; ctx.fillStyle = '#4a2226'; ctx.strokeStyle = '#7a3c3a'; ctx.lineWidth = 2;
    for (let k = 0; k < 3; k++) { ctx.beginPath(); ctx.ellipse(cx + 26 + k * 3, floor - 11 - k * 9, 24, 8, 0.05 - k * 0.1, 0, 7); ctx.fill(); ctx.stroke(); }
    ctx.fillStyle = '#e8d9bd'; for (let k = 0; k < 3; k++) { ctx.beginPath(); ctx.moveTo(cx + 6 + k * 3, floor - 16 - k * 9); ctx.lineTo(cx - 11 + k * 3, floor - 6 - k * 9); ctx.lineTo(cx + 7 + k * 3, floor - 7 - k * 9); ctx.closePath(); ctx.fill(); }
  }
  /** 0 to 1: how far the light of the last lamp has run down the road to the door */
  private lastLit(): number { const s = this.row.stands.at(-1); return s && this.runs[this.runs.length - 1].done ? Math.max(0, Math.min(1, (this.shownEnd - s.edge) / Math.max(1, this.row.end - s.edge))) : 0; }
  /** 0 to 1: how far a lamp's wick has burnt up into its bowl */
  private burn(i: number, k: number): number { const a = this.runs[i].lit[k]; return a < 0 ? 0 : Math.min(1, (this.t - a) / ROAD.burns); }
  /** the light of a stand's lamps, forward over him and on to where the road goes: one soft beam that lies on the ground as the ground lies (shaped once), weaker the further it goes */
  private readonly beams = new Map<number, { path: Path2D; x0: number; x1: number }>();
  /** in paint the light has no edge anywhere: soft pools one beside the other along the road, as high as the road lies there, weaker the further from the lamp. Where they lie is found once */
  /**
   * THE DARK HAS HILLS (the lead, 12-26): in paint it is not quite black high up: what stands far off in the picture there, World 9's own night, shows through, faint, never as light as the road he stands on. Low, where the
   * coals come from and what waits for him stands, it is black. `floor`: the road he is on
   */
  private night(ctx: CanvasRenderingContext2D, e: number, v: PieceHost['view'], floor: number, posts = true) {
    const y0 = v.y - 20, y1 = v.y + v.h + 20, low = floor - HILLS.low, high = low - HILLS.fades, m = ctx.getTransform(), x = (Math.round(m.a * (e - 30 + DEEPENS) + m.e) - m.e) / m.a /* on a dot of the screen: no hairline where the two meet */, across = x - e + 30, w = v.x + v.w + 20 - x;
    this.soft ??= softEdge();
    if (this.soft) {
      const [W, H] = [this.soft.width, this.soft.height];
      ctx.drawImage(this.soft, 0, 0, W, 1, e - 30, y0, across, Math.max(0, high - y0)); ctx.drawImage(this.soft, 0, 0, W, H, e - 30, high, across, low - high); ctx.drawImage(this.soft, 0, H - 1, W, 1, e - 30, low, across, Math.max(0, y1 - low));
    }
    if (w > 0) {
      const g = ctx.createLinearGradient(0, high, 0, low); for (let k = 0; k <= 8; k++) g.addColorStop(k / 8, `rgba(${NIGHT}, ${nightAt(k / 8).toFixed(3)})`);
      ctx.fillStyle = g; ctx.fillRect(x, y0, w, y1 - y0);
    }
    if (posts) paintPosts(ctx, e, v.x + v.w + 20, this.ahead());
  }
  private soft: HTMLCanvasElement | null = null;
  /** the lamps further on, as they stand: their outlines in the night say that there is more road */
  private ahead(): Array<{ x: number; y: number; floor: number }> { return (this.posts ??= this.row.stands.flatMap((s) => s.lamps.filter((l) => !l.by).reverse().map((l) => ({ x: l.x, y: s.floor - l.up, floor: s.floor })).sort((a, b) => a.x - b.x))); }
  private posts?: Array<{ x: number; y: number; floor: number }>;
  /** the road the dark lies on now, as drawn (it glides from one height to the next) */
  private darkY: number;
  private readonly pools = new Map<number, Array<{ x: number; y: number; r: number; k: number }>>();
  private pool(ctx: CanvasRenderingContext2D, i: number, s: LampStand, next: number, on: number, host: PieceHost) {
    let q = this.pools.get(i);
    if (!q) {
      const l = s.lamps.length ? s.lamps.reduce((a, b) => (b.up > a.up ? b : a)) : { x: s.edge - 90, up: 205 }, long = Math.max(200, next - l.x), n = Math.max(2, Math.round(long / 150)), ground = (x: number) => host.platforms.reduce((m, p) => (!p.broken && p.height > 100 && x >= p.x && x < p.x + p.width ? Math.min(m, p.y) : m), Infinity);
      q = [{ x: l.x + 20, y: s.floor - l.up * 0.55, r: l.up * 1.15, k: 0.62 }];
      for (let k = 0; k < n; k++) { const x = l.x + 60 + (long * (k + 0.35)) / n, g = ground(x); q.push({ x, y: (g < Infinity ? g : s.floor) - 34, r: 176, k: 0.60 - 0.30 * (k / n) }); }
      this.pools.set(i, q);
    }
    const v = host.view; for (const o of q) if (o.x + o.r * 1.3 > v.x && o.x - o.r * 1.3 < v.x + v.w) drawGlow(ctx, o.x, o.y, o.r, o.k * on);
  }
  private cone(ctx: CanvasRenderingContext2D, i: number, s: LampStand, next: number, on: number, host: PieceHost) {
    let q = this.beams.get(i);
    if (!q) {
      const l = s.lamps.reduce((a, b) => (b.up > a.up ? b : a)), y = s.floor - l.up, x0 = l.x - 70, x1 = next + 20, path = new Path2D(), ground = (x: number) => host.platforms.reduce((m, p) => (!p.broken && x >= p.x && x < p.x + p.width ? Math.min(m, p.y) : m), s.floor + 420);
      path.moveTo(l.x, y - 14); path.lineTo(x1, s.floor - 170);
      let was = ground(x1); path.lineTo(x1, was);
      for (let x = x1 - 5; x >= x0; x -= 5) { const g = ground(x); if (g !== was) { path.lineTo(x + 5, was); path.lineTo(x + 5, g); was = g; } }
      path.lineTo(x0, was); path.closePath();
      this.beams.set(i, (q = { path, x0, x1 }));
    }
    const g = ctx.createLinearGradient(q.x0, 0, q.x1, 0);
    g.addColorStop(0, `rgba(255, 214, 150, ${(0.3 * on).toFixed(3)})`); g.addColorStop(0.7, `rgba(255, 214, 150, ${(0.13 * on).toFixed(3)})`); g.addColorStop(1, 'rgba(255, 214, 150, 0)');
    ctx.fillStyle = g; ctx.fill(q.path);
  }
  private lamp(ctx: CanvasRenderingContext2D, l: Lamp, s: LampStand, i: number, k: number, t: number) { this.lampAt(ctx, l, s.floor, this.burn(i, k), this.sway.get(`${i}:${k}`) ?? 0, i, k, s.lamps.length, t); }
  /** `u`: how far its wick has burnt; `sw`: it sways (s left); `many`: so many stand together */
  private lampAt(ctx: CanvasRenderingContext2D, l: Lamp, floor: number, u: number, sw: number, i: number, k: number, many: number, t: number) {
    const paint = inEmber(), y = floor - l.up, end = floor - l.wick - 4;
    // (gone out in the dark behind him: a cold bowl, till the light is there again)
    if (u >= 1 && this.dusk !== null && l.x < this.dusk && !(this.now?.s.behind !== undefined && l.x > this.now.s.behind - 130)) { if (paint) { paintLamp(ctx, l.x, y, floor, 50, 0, t); return; } u = 1; many = 0; }
    const fl = u < 1 ? this.t - (this.flares.get(`${i}:${k}`) ?? -9) : 9;
    if (fl < FLARE) { const a = Math.sin((Math.PI * Math.min(1, fl / FLARE + 0.18))); drawGlow(ctx, l.x, y - 14, 70, a); drawEmber(ctx, l.x, y - 8, 12, 0, 0, t, a); }
    if (paint) { if (u >= 1) drawGlow(ctx, l.x, y - 14, 96 + 5 * Math.sin(t * 6 + i), 1.9 / (1 + many)); paintLamp(ctx, l.x, y, floor, 50, u >= 1 ? 1 : 0, t); } else {ctx.fillStyle = IRON; ctx.fillRect(l.x - 4, y + 10, 8, l.up - 10); ctx.fillRect(l.x - 17, floor - 7, 34, 7); }
    // the wick: a rope beside the pole, a knot at its end
    const x = l.x + 15, dx = sw > 0 ? Math.sin(sw * 13) * 13 * sw : 0;
    if (u < 1) {
      const from = u > 0 ? end + (y + 14 - end) * u : end;
      if (paint) { paintWick(ctx, x + 6, y + 6, from, dx, u > 0); if (u > 0) drawEmber(ctx, x + 6, from, 9, 0, 0, t, 1); return; }
      ctx.strokeStyle = WICK; ctx.lineWidth = 5; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(x, y + 12); ctx.quadraticCurveTo(x, (y + from) / 2, x + dx, from); ctx.stroke();
      if (u > 0) drawEmber(ctx, x, from, 9, 0, 0, t, 1); else { ctx.fillStyle = WICK; ctx.beginPath(); ctx.arc(x + dx, from, 7, 0, 7); ctx.fill(); }
    } else if (!paint && many) { drawGlow(ctx, l.x, y - 6, 74 + 4 * Math.sin(t * 6 + i), 0.9); drawEmber(ctx, l.x, y - 4, 12, 0, 0, t + k, 1); }
    if (paint) return;
    ctx.fillStyle = IRON; ctx.beginPath(); ctx.moveTo(l.x - 24, y); ctx.lineTo(l.x + 24, y); ctx.lineTo(l.x + 13, y + 17); ctx.lineTo(l.x - 13, y + 17); ctx.closePath(); ctx.fill();
  }
  private mat(ctx: CanvasRenderingContext2D, m: { x: number; floor: number }, /** how far the last light has come */ last: number) {
    // (what it says is read when the light comes to it, not before)
    if (inEmber()) { ctx.globalAlpha = 0.12 + 0.88 * Math.min(1, last * 2); paintStep(ctx, m.x, m.floor); ctx.globalAlpha = 1; return; }
    ctx.fillStyle = '#9c7f58'; ctx.fillRect(m.x - 66, m.floor - 5, 132, 9);
    ctx.fillStyle = '#b49a72'; ctx.fillRect(m.x - 62, m.floor + 18, 124, 48);
    ctx.fillStyle = '#2b2320'; ctx.textAlign = 'center'; ctx.font = `800 21px ${FONT_UI}`; ctx.fillText('WELCOME', m.x, m.floor + 40); ctx.font = `700 11px ${FONT_UI}`; ctx.fillText('GO AWAY', m.x, m.floor + 57); ctx.textAlign = 'start';
  }
}
export const LAMP_ROAD_PIECE: PieceKind = { id: 'lampRoad', start: (stage) => (stage.lampRoad ? (wearEmber(!stage.gray), !stage.gray && stage.lampRoad.stones && loadStones()) : 0, stage.lampRoad ? new LampRoadPiece(stage.lampRoad) : null) };
