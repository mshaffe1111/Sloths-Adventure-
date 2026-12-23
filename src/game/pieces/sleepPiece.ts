/**
 * pieces/sleepPiece — NIGHT BLOOMS on the piece hook (sleepBloom.ts has the rule and its state; direct/lay.ts Beat.nightBlooms lays them): reads the
 * glass, steps each bloom, holds him while he sleeps, lays the places he wakes to, and draws it: the bloom, the dark coming in, the lights,
 * and a ring that lifts away under a finger that rests. `log` is what happened and when (game time), for the tests and the toy's play log.
 * It names no stage. The places are FIREFLIES: awake they hang loose over the way and part round him; for a sleeper they settle in rows, and a row
 * holds him. Down in the gap a while, a few of them go back toward the bloom, ahead of him, and stop at its rim. The dream is a STAND-IN: black, and those lights, that join up.
 */
import type { PieceHost, PieceKind, PieceLayer, StagePiece } from '../stagePiece.types.ts';
import type { Platform } from '../types.ts';
import { sound } from '../audio.ts';
import { newWalk, onRoad, sagAt, stepWalk, WALK, type WalkEvent, type WalkRun } from '../sleepWalk.ts';
import { newRound, ROUND, stepRound, type RoundRun } from '../dotRound.ts';
import { drawDotFrame, flyFrame, warmDot } from '../dotSprite.ts';
import { lullabyDegrees } from '../../audio/motifs.ts';
import { drawLid, drawRoad, drawRound, drawStars } from './roadLook.ts';
import { answerOrder, BOUGH, bowAt, breathAt, callsHim, fellPast, GRIP, holds, inGap, ladderAt, newSleep, SLEEP, sleepTime, stepSleep, type BloomLaid, type Glass, type SleepEvent, type SleepRun } from '../sleepBloom.ts';

const NONE: Glass & { spots: ReadonlyArray<{ x: number; y: number }> } = { fingers: 0, begun: 0, held: false, moves: 0, breaks: 0, away: false, spots: [] };
/** the look (world px): the stem's height, a petal's length, the glow; the ring under a finger: its size, how far it lifts and how long one takes */
const LOOK = { stem: 112, petal: 30, glow: 150, ring: 34, lift: 74, every: 1.3, night: '5, 6, 12', gold: '255, 226, 130', warm: '255, 158, 84', pale: '236, 236, 255' } as const;
/** the part of the painted yawn he plays (its frames: the mouth opening to the arms coming down), over what is left of the count */
const YAWN = { from: 14, to: 46 } as const;
/** the fireflies of one place: how many, how far they hang loose from it (px), and how near him they part (px) */
const FLIES = { n: 5, wide: 78, high: 74, part: 150 } as const;
/** firefly j of place k at t, loose: a slow wander of its own */
const loose = (k: number, j: number, t: number): [number, number] => {
  const a = k * 2.4 + j * 1.7;
  return [((j + 0.5) / FLIES.n - 0.5) * 2 * FLIES.wide + 22 * Math.sin(t * 0.7 + a), -FLIES.high * (0.15 + 0.85 * ((j * 0.38 + k * 0.23) % 1)) + 14 * Math.sin(t * 1.1 + a * 1.9)];
};
/** the road's notes: the lullaby, a note a step (semitones over middle C) */
const SCALE = [0, 2, 4, 5, 7, 9, 11] as const;
const note = (n: number): number => { const d = lullabyDegrees(), k = d[n % d.length] - 1, o = Math.floor(k / 7); return SCALE[k - o * 7] + 12 * o; };
/** he has fallen past a bloom this far under its floor (px) */
const FELL = 90;
/** the picture goes dark and comes back as his eyes open (s) */
const BLINK = 0.5;
/** world px per pixel of her painting (about her size by his shoulder) */
const DOT_K = 0.52;
/** the crown of what a road winds round, past its trunk's top (px; roadLook.ts drawRound) */
const CROWN = { side: 300, up: 290 } as const;
/** the pace his legs are drawn at on the road (px/s): an amble, under his run's */
const AMBLE = 70;

export class SleepPiece implements StagePiece {
  readonly kind = 'sleep';
  readonly layers: readonly PieceLayer[] = ['world', 'front', 'screen'];
  runs: SleepRun[];
  readonly log: Array<{ t: number; row: number; what: SleepEvent; ladder: number }> = [];
  private lean: number[];
  private under: number | null = null;
  private yawnAt: number | null = null;
  /** the order the lights answer in, and breaths heard since he slept */
  order: number[] = [];
  private breaths = 0;
  /** the lights that go back with him: of which row's which place, and where they are now */
  guides: { row: number; k: number; at: Array<{ x: number; y: number }>; fade: number } | null = null;
  private downFor = 0;
  /** the rows whose word about jumping at it has been said (BloomRow.fell) */
  private toldFell = new Set<number>();
  private telling: { lines: readonly string[]; n: number; at: number } | null = null;
  /** the walk under way, by row; what happened on it, and when */
  walks: Array<WalkRun | null>;
  readonly walkLog: Array<{ t: number; row: number; what: WalkEvent; s: number }> = [];
  /** his eyes open: the picture changes back in a blink (s left); and the night that stays */
  private blink = 0;
  night = false;
  /** the row whose road ended the level, and since when it closes (s; its lines said so far) */
  over = -1;
  private closing: { t: number; said: number; done: boolean } | null = null;
  /** he was set down by a miss on this row's road: its bloom stands lit till he is by it again (since, s) */
  private missed: Array<number | null>;
  /** by row: he marks time at this many holes, for one he missed */
  private learnt: number[];
  private since = 0;
  /** he hangs on this row's stem (BloomRow.grip): since when, and how far out it is bent (0..1, a thumb that pushes on bends it further) */
  gripped: { row: number; t: number; bend: number } | null = null;
  private need = 2;
  private shadeless = false;
  /** Dot's round, by row (BloomRow.friend) */
  rounds: Array<RoundRun | null>;
  /** the line she is saying, and when she began (game time) */
  /** he has come to this row's flower: her round is on */
  private met: boolean[] = [];
  readonly roundLog: Array<{ t: number; row: number; walking: boolean }> = [];
  private called: { text: string; at: number } | null = null;

  constructor(readonly rows: readonly BloomLaid[], host: PieceHost) {
    const g = host.glass?.();
    this.runs = rows.map(() => newSleep(g));
    this.lean = rows.map(() => 0);
    this.walks = rows.map(() => null);
    this.missed = rows.map(() => null);
    this.learnt = rows.map(() => 0);
    this.rounds = rows.map((l) => (l.friend ? newRound(l.friend) : null));
    if (rows.some((l) => l.friend || l.walk?.talk)) warmDot();
    const open = rows.findIndex((l) => l.opens);
    if (open >= 0) this.gripped = { row: open, t: 0, bend: 0 };
  }

  /** the bloom he is by, or the one that has him */
  private get at(): number {
    const has = this.runs.findIndex((r) => r.phase === 'asleep' || r.phase === 'joining' || r.phase === 'walk');
    return has >= 0 ? has : this.runs.findIndex((r) => r.ready);
  }
  holdsHim(): boolean {
    return this.blink > BLINK / 2 || this.runs.some(holds);
  }

  step(dt: number, host: PieceHost) {
    this.catchStem(dt, host);
    const p = host.player, glass = host.glass?.() ?? NONE, seconds = (this.need = sleepTime(host.easy));
    if (this.closing) this.close(dt, host);
    let mine = false;
    this.blink = Math.max(0, this.blink - dt);
    this.rows.forEach((l, i) => {
      const r = this.runs[i], near = Math.abs(p.x - l.x) <= SLEEP.near && Math.abs(p.y - l.floor) < 8 && host.t >= (l.after ?? 0) && (!l.grip || this.gripped?.row === i);
      const was = r.ready, touches = glass.begun !== r.was.begun, tap = touches || (glass.moves !== r.was.moves && (glass.fingers === 0 || r.by === 'rest'));
      for (const what of stepSleep(r, dt, { near, vx: p.vx, grounded: p.grounded, glass, road: !!l.road }, seconds, l.boughs.length, !!l.line)) this.on(i, what, host);
      if (r.ready && !was && callsHim(r)) this.on(i, 'call', host);
      this.lean[i] += ((r.phase === 'awake' && near ? Math.max(-1, Math.min(1, (p.x - l.x) / 40)) : 0) - this.lean[i]) * Math.min(1, dt * 6);
      if (r.ready || r.count > 0) this.missed[i] = null;
      if (this.walks[i]) this.walk(i, dt, tap, host);
      const busy = r.phase === 'asleep' || r.phase === 'joining' || r.phase === 'walk';
      // (no tip comes in over it, from his eyes going half shut to the far side: a moment to watch. Nor before a first bloom answers)
      if (busy || (near && r.count > 0) || this.gripped || (r.phase === 'awake' && host.t < (l.after ?? 0))) host.show();
      if (r.phase === 'asleep' && r.t >= this.breaths * SLEEP.breath) { this.breaths++; sound.playSleepBreath(); }
      if (r.ready || busy || (r.phase === 'done' && r.dark > 0)) {
        mine = true;
        // (his idle rotation is held off here, or he waves in the middle of falling asleep)
        p.idleBy = { clip: this.yawnAt !== null && r.phase === 'awake' && r.count > 0 ? 'idle-yawn' : null, at: this.yawnAt ?? 0, ...YAWN, fps: Math.min(40, (YAWN.to - YAWN.from) / Math.max(0.1, seconds - SLEEP.yawn)) };
        p.sleepy = r.eyes && p.idleBy.clip === null ? { droop: 2, seat: null } : undefined;
        if (r.phase === 'walk') this.follow(l, host); else this.hold(l, host);
      } else if (this.gripped?.row === i) this.hold(l, host);
    });
    // (at the end he stands and looks: no yawn, no wave)
    if (this.closing) { p.idleBy = { clip: null, at: 0 }; p.sleepy = undefined; } else if (!mine && p.idleBy) { p.idleBy = undefined; p.sleepy = undefined; }
    this.rows.forEach((l, i) => {
      if (Math.abs(p.x - l.x) < 500 && Math.abs(p.y - l.floor) < 400) this.met[i] = true;
      if (this.rounds[i] && this.met[i]) this.friend(i, dt, host);
    });
    // (no shadow on lights, nor under one who hangs over a drop)
    const lit = !!this.gripped || this.walks.some(Boolean);
    if (lit !== this.shadeless) { this.shadeless = lit; p.noShadow = lit || undefined; }
    this.guide(dt, host);
    // (he ran past one that has not slept yet, and fell)
    const past = this.rows.findIndex((l, i) => this.runs[i].phase === 'awake' && p.y > l.floor + FELL && Math.abs(p.x - l.x) < 520);
    if (past >= 0 && this.under === null) { this.under = past; fellPast(this.runs[past]); }
    if (past < 0 && p.grounded) this.under = null;
  }

  /** the end: the lines, the road going up to be stars, and the view opening after it */
  private close(dt: number, host: PieceHost) {
    const c = this.closing!, l = this.rows[this.over], says = l.walk!.closing ?? [], C = WALK.close, p = host.player;
    c.t += dt;
    if (c.said < says.length && c.t >= C.first + c.said * C.line) {
      // (the one before it goes: a story card waits for a tap or 12 s, and the answer would come after the end)
      if (c.said) host.passTip?.(says[c.said - 1][1]);
      const [who, line] = says[c.said++];
      host.say?.(line, who);
    }
    if (c.t >= C.wait + C.rise + C.up + C.rest && c.t >= C.first + says.length * C.line) c.done = true;
    // (he, the whole tree the road went round, from its foot, and the air over it: where the lights are going)
    const r = l.walk!.round, xs = l.road!.pts.map((q) => q.x), side = r ? CROWN.side : 0;
    host.frame({ x0: Math.min(p.x - 60, (r?.x ?? p.x) - side), x1: Math.max(Math.max(...xs) + 20, (r?.x ?? p.x) + side), y0: Math.min(p.y - 420, r ? r.top - CROWN.up : p.y), y1: r ? l.walk!.soft + 24 : p.y + 60, ...(r ? { foot: 0.86 } : {}) });
  }
  /** Dot on her round: she comes, and wakes him if he sleeps where she can see him */
  private friend(i: number, dt: number, host: PieceHost) {
    const l = this.rows[i], q = this.rounds[i]!, r = this.runs[i], w = this.walks[i], p = host.player, d = this.dropSide(l), far = l.gap ? (d > 0 ? Math.max(...l.gap) : Math.min(...l.gap)) : l.light!.x;
    const events = stepRound(q, l.friend!, dt, {
      easy: host.easy, holds: this.gripped?.row === i && r.phase === 'awake' ? this.gripped.t : -1, nods: (r.phase === 'awake' && r.count > SLEEP.eyes) || r.phase === 'asleep',
      walks: w && (w.phase === 'walk' || w.phase === 'look') && w.air < 0 ? w.s / l.road!.len : -1, over: r.phase === 'awake' && !w && p.grounded && (p.x - far) * d > 0, far, x: p.x, y: p.y,
    });
    for (const what of events) {
      if (what !== 'wakes') continue;
      this.roundLog.push({ t: host.t, row: i, walking: !!w });
      if (w) {
        Object.assign(w, { phase: 'startle', t: 0, marks: false });
        this.blink = BLINK;
        // (a must: nothing else may be said over his sleep, and this is what ends it)
        if (q.woke === 1 && l.friend!.calls) { host.say?.(l.friend!.calls); this.called = { text: l.friend!.calls, at: host.t }; }
      } else {
        // (nodding off with her by him: his eyes are open again, and his hands shut; a thumb must come down before he can let go once more)
        this.runs[i] = { ...newSleep(host.glass?.()), falls: r.falls, said: r.said, bowed: r.bowed, armed: false, slept: r.slept };
        this.yawnAt = null;
        if (this.gripped) this.gripped.t = 0;
      }
      sound.playBloomLight(0);
    }
    if (this.called && host.t - this.called.at > 4.2) { host.passTip?.(this.called.text); this.called = null; }
  }

  /** a stem at the brink: he catches it as he runs at the drop */
  private catchStem(dt: number, host: PieceHost) {
    const p = host.player;
    if (this.gripped) {
      const g = this.gripped, on = (host.glass?.().fingers ?? 0) > 0;
      g.t += dt;
      g.bend += ((on ? 1 : 0) - g.bend) * Math.min(1, dt * 5);
      if (this.runs[g.row].phase !== 'awake') p.grips = undefined;
      if (this.runs[g.row].phase !== 'awake' && this.runs[g.row].phase !== 'asleep') this.gripped = null;
      return;
    }
    const i = this.rows.findIndex((l, k) => {
      const d = this.dropSide(l);
      if (!l.grip || this.runs[k].phase !== 'awake') return false;
      const x = (p.x - l.x) * d;
      // (or on the jump back up out of the gap, coming at it from below: he need not run round to it. A leap off the ledge or off the flower is higher or further out by then)
      return p.grounded ? Math.abs(p.y - l.floor) < 8 && p.vx * d > 20 && x > -GRIP.before && x < GRIP.past : p.vy > -170 && x > 0 && x < GRIP.reach && Math.abs(p.y - l.floor) < 34;
    });
    if (i >= 0) { this.gripped = { row: i, t: 0, bend: 1 }; sound.playVineGrab(); }
  }
  /** which side its drop is on */
  private dropSide(l: BloomLaid): 1 | -1 {
    return l.light && l.light.x < l.x ? -1 : 1;
  }
  /** where the head of the stem he hangs on is, and how he hangs from it */
  private stemHead(l: BloomLaid, t: number): { x: number; y: number; a: number; slip: number } {
    const g = this.gripped!, r = this.runs[g.row], d = this.dropSide(l), swing = Math.sin(t * 1.9) * 0.05, slip = Math.max(0, Math.min(1, (r.count - (this.need - GRIP.slip)) / GRIP.slip));
    return { x: l.x + d * (GRIP.out + GRIP.more * g.bend), y: l.floor - GRIP.head - 5 * (1 - g.bend), a: d * (0.2 * g.bend + 0.02) + swing, slip };
  }
  /** he hangs there: jumps off it, goes back to the ledge, or stays */
  private hang(host: PieceHost): boolean {
    const g = this.gripped;
    if (!g) return false;
    const p = host.player, l = this.rows[g.row], d = this.dropSide(l);
    // (his hands are open, in the black: the lights have him, where their road begins)
    if (this.runs[g.row].phase !== 'awake') { const q = l.road ? onRoad(l.road, 0) : { x: l.x, y: l.floor }; Object.assign(p, { x: q.x, y: q.y, vx: 0, vy: 0, facing: d, drawDx: 0, grounded: true }); return true; }
    if (p.vy < -100) { this.gripped = null; p.grips = undefined; p.vx = d * Math.max(120, Math.abs(p.vx)); return false; }
    if (p.vx * d < -30) { this.gripped = null; p.grips = undefined; Object.assign(p, { x: l.x - d * 14, y: l.floor, vy: 0, grounded: true }); return true; }
    const h = this.stemHead(l, host.t);
    Object.assign(p, { x: h.x + Math.sin(h.a) * 102, y: h.y + Math.cos(h.a) * 102 + h.slip * h.slip * GRIP.drop, vx: 0, vy: 0, facing: d, drawDx: 0, grounded: true, grips: h.a });
    return true;
  }
  /** one step of his walk asleep */
  private walk(i: number, dt: number, tap: boolean, host: PieceHost) {
    const w = this.walks[i]!, l = this.rows[i], r = this.runs[i], waits = host.easy ? Infinity : Math.max(l.walk!.waits ?? 0, this.learnt[i]);
    for (const what of stepWalk(w, l.road!, dt, tap, waits)) {
      this.walkLog.push({ t: host.t, row: i, what, s: Math.round(w.s) });
      if (what === 'miss') this.learnt[i] = Math.max(this.learnt[i], l.road!.holes.findIndex((h) => w.s < h.b) + 1);
      if (what === 'step') sound.playRoadStep(note(w.steps - 1));
      else if (what === 'hop') sound.playRoadStep(note(w.steps) + 12);
      else if (what === 'woken') {
        // (the lights are gone from under him: he is awake, with his leaf, and drops where he is)
        this.walks[i] = null;
        this.runs[i] = { ...newSleep(host.glass?.()), falls: 0, said: r.said, bowed: r.bowed, armed: false, slept: r.slept };
        this.missed[i] = host.t;
        Object.assign(host.player, { vx: 0, vy: 0, grounded: false });
      } else if (what === 'down' || what === 'end') {
        // (his eyes open. A finger must have been down since before he can fall asleep again)
        this.walks[i] = null;
        this.runs[i] = { ...newSleep(host.glass?.()), falls: 0, said: r.said, bowed: r.bowed, armed: false, slept: r.slept + (what === 'end' ? 1 : 0) };
        if (what === 'down') this.missed[i] = host.t;
        if (what === 'end' && l.walk!.stays) { this.night = true; this.over = i; } else this.blink = BLINK;
        const q = onRoad(l.road!, w.s), p = host.player;
        Object.assign(p, { x: q.x, y: what === 'down' ? l.road!.soft : q.y, vx: 0, vy: 0, grounded: true });
        // (he looks back the way he has to go: upright the view turns with him, and the lights that lead him are on that side)
        if (what === 'down') p.facing = l.x < p.x ? -1 : 1;
      }
    }
  }
  /** how lit a bloom stands, for whoever has to find it again (0: as ever) */
  beacon(i: number, t = 0): number {
    return this.missed[i] === null ? 0 : 0.5 + 0.18 * Math.sin((t - this.missed[i]!) * 2.6);
  }
  places(host: PieceHost): boolean {
    const i = this.walks.findIndex(Boolean);
    if (i < 0) return this.hang(host);
    const w = this.walks[i]!, q = onRoad(this.rows[i].road!, w.s), p = host.player, hop = w.air >= 0, u = hop ? w.air / WALK.hop.secs : 0;
    // (at the look he stands at the bloom; the road's first light is under his feet by the time he goes)
    p.x = w.phase === 'look' ? p.x + (q.x - p.x) * Math.min(1, (w.t / WALK.look) ** 2) : q.x;
    p.y = q.y + sagAt(this.rows[i].road!, w.s) - w.up + w.sunk;
    p.vx = w.phase === 'walk' ? q.dir * (hop ? WALK.hop.px / WALK.hop.secs : AMBLE) : 0;
    p.vy = hop ? -(4 * WALK.hop.up * (1 - 2 * u)) / WALK.hop.secs : 0;
    p.facing = q.dir;
    p.drawDx = 0;
    p.grounded = !hop;
    return true;
  }
  ends(): boolean {
    return this.over >= 0;
  }
  exit(): void {
    if (this.over >= 0) this.closing ??= { t: 0, said: 0, done: false };
  }
  skip(): void {
    // (the thumb that has just hopped him over the last hole does not end it)
    if (this.closing && this.closing.t > WALK.close.wait + 2) this.closing.done = true;
  }
  exitHolds(): boolean {
    return !!this.closing && !this.closing.done;
  }
  dreams(): boolean {
    return this.night || this.blink > BLINK / 2 || this.walks.some((w) => !!w && w.phase !== 'startle');
  }
  dotOut(): boolean {
    // (from the moment he comes to that flower until he is over: before and after she is with him as ever)
    // (and where she sits on a limb by a road, listening for him: until he wakes at its end)
    return this.rounds.some((q, i) => !!q && q.phase !== 'done' && this.runs[i].slept === 0 && this.met[i]) || this.rows.some((l, i) => !!l.walk?.talk && this.met[i] && this.runs[i].slept === 0);
  }
  private whole(l: BloomLaid): boolean {
    const xs = l.road!.pts.map((q) => q.x);
    return Math.max(...xs) - Math.min(...xs) < 560;
  }
  /** asleep on a road: all of it in the picture where it fits, else what is ahead of him */
  private follow(l: BloomLaid, host: PieceHost) {
    const p = host.player, xs = l.road!.pts.map((q) => q.x), ys = l.road!.pts.map((q) => q.y), x0 = Math.min(...xs, p.x), x1 = Math.max(...xs, p.x), d = p.facing;
    if (this.whole(l)) host.frame({ x0: x0 - 34, x1: Math.max(x1, l.walk!.talk ? l.walk!.talk.x + 24 : 0) + 34, y0: Math.min(...ys) - 100, y1: Math.max(...ys) + 40 });
    else host.frame({ x0: d > 0 ? p.x - 90 : p.x - 330, x1: d > 0 ? p.x + 330 : p.x + 90, y0: p.y - 190, y1: p.y + 90 });
  }

  /** a while at the bottom: three of the loose lights drift back toward the bloom, slowly, waiting for him a little way ahead; at its rim they stop */
  private guide(dt: number, host: PieceHost) {
    const p = host.player, row = this.rows.findIndex((l) => inGap(l, p.x, p.y));
    this.downFor = row >= 0 && (p.grounded || this.downFor > 0) ? this.downFor + dt : 0;
    if (row >= 0 && p.grounded && this.missed[row] === null && this.rows[row].fell && !this.toldFell.has(row) && this.runs[row].phase === 'awake') { this.toldFell.add(row); this.telling = { lines: this.rows[row].fell!, n: 0, at: host.t }; }
    const told = this.telling;
    if (told && host.t >= told.at + told.n * WALK.close.line) {
      // (the one before goes by itself; and none is begun over his sleep)
      if (told.n) host.passTip?.(told.lines[told.n - 1]);
      if (told.n < told.lines.length && !this.runs.some((r) => r.phase !== 'awake')) host.say?.(told.lines[told.n++], 'Dot'); else this.telling = null;
    }
    if (row >= 0 && this.downFor >= (this.missed[row] !== null ? SLEEP.after : SLEEP.down) && this.guides?.row !== row) {
      const w = this.rows[row].wakes, k = w.reduce((b, q, i) => (Math.abs(q.x - p.x) < Math.abs(w[b].x - p.x) ? i : b), 0);
      this.guides = { row, k, fade: 0, at: Array.from({ length: SLEEP.guides }, (_, j) => { const [dx, dy] = loose(k, j, host.t); return { x: w[k].x + dx, y: w[k].y + dy }; }) };
      this.log.push({ t: host.t, row, what: 'guide', ladder: 0 });
    }
    const g = this.guides;
    if (!g) return;
    const l = this.rows[g.row], r = this.runs[g.row], d = l.x < l.light!.x ? -1 : 1, rim = l.floor - LOOK.stem - 12;
    // (their work is done once he is up and has slept, or sleeps)
    if (r.phase !== 'awake' && !(r.phase === 'done' && (inGap(l, p.x, p.y) || this.downFor > 0))) { g.fade += dt * 1.5; if (g.fade >= 1) { this.guides = null; return; } }
    const comes = p.vx * d > 60, ahead = p.x + d * (comes ? SLEEP.ahead : SLEEP.lead), x = d < 0 ? Math.max(l.x, ahead) : Math.min(l.x, ahead), home = Math.abs(x - l.x) < 1;
    g.at.forEach((q, j) => {
      const a = host.t * 0.9 + j * 2.1, far = Math.max(0, Math.min(1, (Math.abs(q.x - l.x) - 80) / 420));
      const gx = x + (home ? Math.cos(a) * 34 : (j - 1) * 27 + 6 * Math.sin(a)), gy = rim + far * (Math.max(p.y, l.floor) - 105 - rim) + (home ? Math.sin(a) * 26 : 14 * Math.sin(a * 1.3) + (j - 1) * 12);
      const dx = gx - q.x, dy = gy - q.y, s = Math.hypot(dx, dy), go = Math.min(s * (comes ? 5 : 1.6), comes ? SLEEP.along : SLEEP.drift) * dt;
      if (s > 0.01) { q.x += (dx / s) * Math.min(s, go); q.y += (dy / s) * Math.min(s, go); }
    });
  }

  /** the view opens to hold him, the places and the pale light */
  private hold(l: BloomLaid, host: PieceHost) {
    // (a road that fits is seen whole before he lets go: what he is asked is on the screen, as its loose lights)
    if (l.road && this.whole(l)) return this.follow(l, host);
    // (he hangs on it: him, near, the drop under him to its floor and a little of the way he would go)
    if (this.gripped) { const q = host.player, d = this.dropSide(l), a = q.x - d * 170, b = q.x + d * 230; return host.frame({ x0: Math.min(a, b), x1: Math.max(a, b), y0: l.floor - 200, y1: (l.walk?.soft ?? l.floor) + 30, foot: 0.8 }); }
    const p = host.player, xs = [p.x, l.x, ...l.wakes.map((w) => w.x), ...(l.light ? [l.light.x] : [])], ys = [p.y - 90, p.y, ...l.wakes.map((w) => w.y - 60), ...(l.light ? [l.light.y] : [])];
    host.frame({ x0: Math.min(...xs) - 30, x1: Math.max(...xs) + 20, y0: Math.min(...ys), y1: Math.max(...ys) + 20 });
  }

  private on(i: number, what: SleepEvent, host: PieceHost) {
    const r = this.runs[i], l = this.rows[i];
    this.log.push({ t: host.t, row: i, what, ladder: Math.max(0, ladderAt(r)) });
    if (what === 'walk') this.walks[i] = newWalk();
    if (what === 'open') { this.yawnAt = null; sound.playBloomOpen(); }
    else if (what === 'touched') this.yawnAt = null;
    else if (what === 'eyes' && r.count > 0) this.yawnAt = host.t + (SLEEP.yawn - SLEEP.eyes);
    else if (what === 'line') host.say?.(l.line!);
    else if (what === 'asleep') { this.yawnAt = null; this.breaths = 0; this.since = host.t; host.player.vx = 0; }
    else if (what === 'start') this.order = answerOrder(this.lights(l, host, 0).at, host.glass?.().spots.at(-1));
    else if (what === 'light') sound.playBloomLight(r.lit - 1);
    else if (what === 'awake') for (const id of l.boughs) this.plat(host, id).broken = false;
  }
  private plat(host: PieceHost, id: number): Platform {
    return host.platforms.find((q) => q.id === id)!;
  }

  respawn(host: PieceHost) {
    const g = host.glass?.();
    // (what he has woken to stays: only a sleep under way is ended)
    this.runs.forEach((r, i) => { if (r.phase !== 'done') this.runs[i] = { ...newSleep(g), falls: r.falls, said: r.said, bowed: r.bowed }; });
    this.walks = this.rows.map(() => null);
    this.missed = this.rows.map(() => null);
    this.blink = 0;
    this.gripped = null;
    host.player.grips = undefined;
    host.player.noShadow = undefined;
    this.shadeless = false;
    this.yawnAt = null;
    this.guides = null;
    this.downFor = 0;
  }

  draw(ctx: CanvasRenderingContext2D, layer: PieceLayer, host: PieceHost) {
    if (layer === 'screen') return this.drawScreen(ctx, host);
    if (layer === 'front') {
      const p = host.player;
      if (this.walks.some((w) => !!w && w.phase !== 'startle')) drawLid(ctx, p.x, p.y, p.facing, !p.grounded);
      if (this.gripped && this.runs[this.gripped.row].phase === 'awake') this.catchers(ctx, p.x, host.t);
      this.rounds.forEach((q, i) => { if (q && this.met[i] && q.phase !== 'gone' && q.phase !== 'done') this.dot(ctx, q, host.t); });
      return;
    }
    const x0 = host.view.x - 200, x1 = host.view.x + host.view.w + 400;
    this.rows.forEach((l, i) => {
      const r = this.runs[i];
      if (l.light && this.over !== i) {
        // (out of view past the side while he is by its bloom: it stands at the view's edge, or nobody upright knows there is a far side)
        const edge = host.view.x + host.view.w - 16, past = r.ready && l.light.x > edge && l.light.x - host.player.x < 1400;
        if (past || (l.light.x > x0 && l.light.x < x1)) this.lamp(ctx, past ? edge : l.light.x, l.light.y, past ? l.light.y : l.floor);
      }
      const w = this.walks[i];
      if (l.walk) drawRound(ctx, l.walk, this.dreams(), host.t);
      if (this.over === i) drawStars(ctx, l.road!, this.closing?.t ?? 0, host.t);
      if (w) drawRoad(ctx, l.road!, w, host.t, w.phase === 'look' ? Math.max(0, Math.min(1, (w.t - WALK.clear * 0.6) / (WALK.look - WALK.clear))) : 1, host.view);
      if (l.walker && l.walker.x1 > x0 && l.walker.x0 < x1) this.walker(ctx, l.walker, l.floor, host.t);
      if (r.phase === 'awake' && this.over !== i) l.wakes.forEach((w, k) => { if (w.x > x0 && w.x < x1) this.flies(ctx, w.x, w.y, k, host); });
      if (r.phase === 'done' && r.t >= SLEEP.spread) for (const w of l.wakes) if (w.x > x0 && w.x < x1) this.bough(ctx, w.x, w.y, w.w ?? BOUGH.w);
      if (this.guides?.row === i) this.guides.at.forEach((q, j) => this.fly(ctx, q.x, q.y, 1.35, (0.8 + 0.2 * Math.sin(host.t * 2.3 + j * 2.1)) * (1 - this.guides!.fade)));
      if (l.x > x0 && l.x < x1) this.bloom(ctx, l, r, this.lean[i], host.t, l.line ? bowAt(r) : null, this.beacon(i, host.t));
    });
  }

  private glow(ctx: CanvasRenderingContext2D, x: number, y: number, r: number, rgb: string, a: number) {
    const g = ctx.createRadialGradient(x, y, 0, x, y, r);
    g.addColorStop(0, `rgba(${rgb}, ${a})`);
    g.addColorStop(1, `rgba(${rgb}, 0)`);
    ctx.fillStyle = g;
    ctx.fillRect(x - r, y - r, r * 2, r * 2);
  }

  /** Dot, out in the stage: flying; stopped short as she finds him; by the flower afterwards quite still, wings folded */
  private dot(ctx: CanvasRenderingContext2D, q: RoundRun, t: number) {
    const sits = q.phase === 'here', pose = sits ? 'perch' : q.phase === 'finds' && q.t < 1.2 ? 'gasp' : flyFrame(t);
    this.glow(ctx, q.x, q.y, 78, '170, 255, 222', sits ? 0.24 : 0.42);
    drawDotFrame(ctx, pose, q.x, q.y + (sits ? 0 : 3 * Math.sin(t * 5)), DOT_K, q.face, !sits && q.phase !== 'finds' ? 0.12 : 0);
  }

  /** his hands are opening: lights come in from the gap and close up under his feet, so what he lets go to is there before he does */
  private catchers(ctx: CanvasRenderingContext2D, x: number, t: number) {
    const l = this.rows[this.gripped!.row], u = Math.max(0, Math.min(1, this.runs[this.gripped!.row].count / this.need)), d = this.dropSide(l), e = u * u * (3 - 2 * u);
    if (u <= 0) return;
    for (let j = 0; j < GRIP.lights; j++) {
      const k = j - (GRIP.lights - 1) / 2, a = j * 2.4 + t * 1.3, far = 1 - e;
      this.fly(ctx, x + k * 11 + d * far * (150 + 40 * j) + far * 26 * Math.sin(a), l.floor + GRIP.drop + 6 + Math.abs(k) * -1.2 + far * (90 * Math.cos(j * 1.9) - 30), 1.1 + 0.35 * e, Math.min(1, u * 3));
    }
  }

  /** the pale light on the far side, on a post */
  private lamp(ctx: CanvasRenderingContext2D, x: number, y: number, floor: number) {
    ctx.fillStyle = '#6d6d78';
    if (floor - y < 200 && floor > y) ctx.fillRect(x - 2, y, 4, floor - y);
    this.glow(ctx, x, y, 70, LOOK.pale, 0.55);
    ctx.fillStyle = '#f4f4ff';
    ctx.beginPath(); ctx.arc(x, y, 7, 0, Math.PI * 2); ctx.fill();
  }

  /** the loose lights of one place, out of his way wherever he is */
  private flies(ctx: CanvasRenderingContext2D, x: number, y: number, k: number, host: PieceHost) {
    const p = host.player, px = p.x, py = p.y - 45;
    for (let j = 0; j < FLIES.n; j++) {
      // (three of these have gone with him)
      if (this.guides && this.rows[this.guides.row].wakes[this.guides.k].x === x && this.guides.k === k && j < SLEEP.guides) continue;
      const [dx, dy] = loose(k, j, host.t);
      let fx = x + dx, fy = y + dy;
      const ox = fx - px, oy = fy - py, d = Math.hypot(ox, oy) || 1;
      if (d < FLIES.part) { const m = FLIES.part * (0.55 + 0.45 * (d / FLIES.part)) / d; fx = px + ox * m; fy = py + oy * m; }
      const a = 0.7 + 0.3 * Math.sin(host.t * 2.3 + k * 1.3 + j * 2.1);
      this.fly(ctx, fx, fy, 1, a);
    }
  }

  private fly(ctx: CanvasRenderingContext2D, x: number, y: number, s: number, a: number) {
    ctx.fillStyle = `rgba(${LOOK.gold}, ${0.16 * a})`;
    ctx.beginPath(); ctx.arc(x, y, 12 * s, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = `rgba(255, 246, 200, ${a})`;
    ctx.beginPath(); ctx.arc(x, y, 3.4 * s, 0, Math.PI * 2); ctx.fill();
  }

  /** something round on short legs, up and down its floor, looking where it goes */
  private walker(ctx: CanvasRenderingContext2D, w: { x0: number; x1: number }, floor: number, t: number) {
    const span = w.x1 - w.x0, u = (t * 55) % (2 * span), dir = u < span ? 1 : -1, x = w.x0 + (dir > 0 ? u : 2 * span - u), bob = Math.abs(Math.sin(t * 6)) * 3;
    ctx.save();
    ctx.translate(x, floor);
    ctx.scale(dir, 1);
    ctx.fillStyle = '#4b4b56';
    for (let k = 0; k < 3; k++) ctx.fillRect(-20 + k * 16 + Math.sin(t * 12 + k * 2) * 4, -12, 6, 12);
    ctx.fillStyle = '#8f8f9c'; ctx.strokeStyle = '#4b4b56'; ctx.lineWidth = 2.5;
    ctx.beginPath(); ctx.ellipse(0, -26 - bob, 32, 20, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    ctx.fillStyle = '#ffffff'; ctx.beginPath(); ctx.arc(20, -30 - bob, 6, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#23232b'; ctx.beginPath(); ctx.arc(22, -30 - bob, 3, 0, Math.PI * 2); ctx.fill();
    ctx.restore();
  }

  /** shut, a bud on a stem that leans to him; open, white petals and their light */
  private bloom(ctx: CanvasRenderingContext2D, l: BloomLaid, r: SleepRun, lean: number, t: number, bow: number | null, lit: number) {
    const open = r.phase === 'awake' ? Math.max(r.open, lit) : 1, low = bow === null ? 0 : Math.sin(Math.PI * bow) ** 0.7, side = lean < 0 ? -1 : 1;
    const held = this.gripped && this.rows[this.gripped.row] === l && r.phase === 'awake' ? this.stemHead(l, t) : null, d = this.dropSide(l);
    // (he hangs on it, his hands round it just under its head: the head nods over them, past him)
    const hx = held ? held.x + d * 15 : l.x + lean * 24 + side * low * 20, hy = held ? held.y - 9 : l.floor - LOOK.stem + Math.abs(lean) * 8 + low * 30;
    if (open > 0) this.glow(ctx, hx, hy - 8, LOOK.glow, LOOK.pale, 0.6 * open);
    ctx.save();
    ctx.lineCap = 'round';
    ctx.strokeStyle = '#7d8f86'; ctx.lineWidth = 6;
    ctx.beginPath(); ctx.moveTo(l.x, l.floor);
    if (held) ctx.bezierCurveTo(l.x - d * 6, l.floor - 70, l.x + d * 4, held.y - 26, held.x, held.y); else ctx.quadraticCurveTo(l.x, l.floor - LOOK.stem * 0.6, hx, hy);
    if (held) ctx.lineTo(hx, hy);
    ctx.stroke();
    ctx.translate(hx, hy);
    ctx.rotate(held ? d * 1.05 : lean * 0.45 + side * low * 1.1);
    const n = 7, spread = 0.16 + 1.15 * open, len = LOOK.petal * (0.9 + 0.35 * open);
    for (const back of [true, false]) for (let k = 0; k < n; k++) {
      if ((k % 2 === 0) !== back) continue;
      ctx.save();
      ctx.rotate(((k - (n - 1) / 2) / ((n - 1) / 2)) * spread + (open >= 1 ? Math.sin(t * 1.6 + k) * 0.03 : 0));
      ctx.fillStyle = back ? '#c9cbe0' : open > 0.5 ? '#ffffff' : '#aab0c4';
      ctx.strokeStyle = '#565a70'; ctx.lineWidth = 1.6;
      ctx.beginPath(); ctx.ellipse(0, -len / 2, 8 + 3 * open, len / 2 + 3, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      ctx.restore();
    }
    if (open > 0.5) { ctx.fillStyle = `rgb(${LOOK.gold})`; ctx.beginPath(); ctx.arc(0, -4, 6, 0, Math.PI * 2); ctx.fill(); }
    ctx.restore();
  }

  /** a place he woke to: fireflies shoulder to shoulder in a row, floor under his feet */
  private bough(ctx: CanvasRenderingContext2D, x: number, y: number, w: number, k = 1, a = 1) {
    ctx.fillStyle = `rgba(${LOOK.gold}, ${0.2 * a})`;
    ctx.beginPath(); ctx.roundRect(x - w / 2 - 8 * k, y - 8 * k, w + 16 * k, 30 * k, 15 * k); ctx.fill();
    ctx.fillStyle = `rgba(214, 170, 84, ${a})`;
    ctx.beginPath(); ctx.roundRect(x - w / 2, y, w, 14 * k, 7 * k); ctx.fill();
    ctx.fillStyle = `rgba(255, 248, 210, ${a})`;
    const n = Math.max(3, Math.round(w / k / 17));
    for (let j = 0; j < n; j++) { ctx.beginPath(); ctx.arc(x - w / 2 + (w * (j + 0.5)) / n, y + 7 * k, 5.4 * k, 0, Math.PI * 2); ctx.fill(); }
  }

  /** where a row's lights stand on the glass (view px), and their size. A dream can hold what the view can't: they stand together beside him
   *  where they fit (e 0), and go out to their own places as he wakes (e 1) */
  lights(l: BloomLaid, host: PieceHost, e: number): { at: Array<{ x: number; y: number }>; k: number } {
    const v = host.view, w = v.w, xs = l.wakes.map((b) => b.x - (b.w ?? BOUGH.w) / 2 - v.x), xe = l.wakes.map((b) => b.x + (b.w ?? BOUGH.w) / 2 - v.x), x0 = Math.min(...xs), x1 = Math.max(...xe);
    const over = x0 < 12 || x1 > w - 12, from = over ? Math.min(Math.max(12, host.player.x - v.x + 46), w * 0.4) : x0, room = over ? w - 20 - from : x1 - x0;
    const fit = Math.min(1, room / (x1 - x0)), k = fit + (1 - fit) * e, left = (over ? Math.min(from, w - 20 - (x1 - x0) * fit) : x0) * (1 - e) + x0 * e;
    return { k, at: l.wakes.map((b) => ({ x: left + (b.x - v.x - x0) * k, y: b.y - v.y })) };
  }

  /** over everything: the dark from the far edges in toward him, the lights in it, and the rings under resting fingers */
  private drawScreen(ctx: CanvasRenderingContext2D, host: PieceHost) {
    const v = host.view, p = host.player;
    this.runs.forEach((r, i) => {
      if (r.dark <= 0) return;
      const l = this.rows[i], w = v.w, h = v.h, sx = p.x - v.x, sy = p.y - v.y - 45, far = Math.hypot(w, h);
      const d = r.dark, inner = far * 0.52 * (1 - d) ** 1.3, outer = inner + 60 + far * 0.4 * (1 - d), asleep = r.phase !== 'awake';
      if (asleep) { ctx.fillStyle = `rgba(${LOOK.night}, ${r.phase === 'done' ? d * d * (3 - 2 * d) : 1})`; ctx.fillRect(0, 0, w, h); }
      else {
        const g = ctx.createRadialGradient(sx, sy, inner, sx, sy, outer);
        g.addColorStop(0, `rgba(${LOOK.night}, ${Math.max(0, (d - 0.75) * 2.4)})`);
        g.addColorStop(1, `rgba(${LOOK.night}, ${Math.min(1, 0.35 + d * 1.1)})`);
        ctx.fillStyle = g;
        ctx.fillRect(0, 0, w, h);
      }
      if (!asleep) return;
      // (the lights breathe with him from the first black frame, and the place where he lies is warm: the picture is asleep, not gone)
      const b = breathAt(host.t - this.since), low = r.phase === 'done' ? d : 1;
      this.glow(ctx, sx, sy + 12, 74 + 14 * b, LOOK.warm, (0.2 + 0.12 * b) * low);
      const u = r.phase === 'done' ? Math.min(1, r.t / SLEEP.spread) : 0, on = this.lights(l, host, 1 - (1 - u) ** 3), a = r.phase === 'done' ? Math.min(1, (SLEEP.wake - r.t) / (SLEEP.wake - SLEEP.spread)) : 1;
      on.at.forEach((q, n) => {
        const lit = r.phase === 'done' || this.order.indexOf(n) < r.lit && r.lit > 0;
        if (lit) { this.glow(ctx, q.x, q.y + 6, 70, LOOK.gold, 0.45 * low); this.bough(ctx, q.x, q.y, (l.wakes[n].w ?? BOUGH.w) * on.k, on.k, a); return; }
        this.glow(ctx, q.x, q.y + 6, 30 + 18 * b, LOOK.gold, 0.42 + 0.3 * b);
        ctx.fillStyle = `rgba(255, 244, 190, ${0.85 + 0.15 * b})`;
        ctx.beginPath(); ctx.arc(q.x, q.y + 6, 4.5 + 2.5 * b, 0, Math.PI * 2); ctx.fill();
      });
    });
    if (this.blink > 0) { ctx.fillStyle = `rgba(${LOOK.night}, ${1 - Math.abs(2 * (this.blink / BLINK) - 1)})`; ctx.fillRect(0, 0, host.view.w, host.view.h); }
    this.rings(ctx, host);
  }

  /** a thumb's print by each side of the picture, low, where thumbs lie: there at once, then off to its side and gone */
  private prints(ctx: CanvasRenderingContext2D, host: PieceHost, u: number) {
    const { w, h } = host.view, a = Math.min(1, u * 10) * (1 - Math.max(0, (u - 0.25) / 0.75)) ** 1.2, off = Math.max(0, u - 0.25) ** 2 * 60;
    for (const side of [-1, 1]) {
      ctx.save();
      ctx.translate(side < 0 ? w * 0.12 - off : w * 0.88 + off, h * 0.84 + off * 0.3);
      ctx.rotate(side * -0.35);
      ctx.globalAlpha = 0.9 * a;
      ctx.strokeStyle = `rgb(${LOOK.pale})`; ctx.lineWidth = 3.4; ctx.lineCap = 'round';
      // (the ridges: arches one inside another, open at the foot)
      for (let k = 0; k < 4; k++) {
        const rx = 27 - k * 7, ry = 35 - k * 8.5;
        ctx.beginPath(); ctx.ellipse(0, k * 2.5, Math.max(3, rx), Math.max(5, ry), 0, Math.PI * (0.8 - k * 0.02), Math.PI * (2.2 + k * 0.02)); ctx.stroke();
      }
      for (const [y, half] of [[31, 15], [40, 9]]) { ctx.beginPath(); ctx.moveTo(-half, y); ctx.quadraticCurveTo(0, y + 5, half, y); ctx.stroke(); }
      ctx.restore();
    }
  }

  private rings(ctx: CanvasRenderingContext2D, host: PieceHost) {
    const i = this.at, r = this.runs[i];
    if (!r || r.phase !== 'awake' || ladderAt(r) < 0 || r.count > 0) return;
    if (this.rows[i].line && bowAt(r) !== null) return this.prints(ctx, host, bowAt(r)!);
    const v = host.view, p = host.player, l = this.rows[i], u = (ladderAt(r) % LOOK.every) / LOOK.every;
    for (const s of host.glass?.().spots ?? []) {
      const y = s.y - LOOK.lift * u * u;
      // (never over him or the bloom)
      if ([[p.x - v.x, p.y - v.y - 45], [l.x - v.x, l.floor - v.y - 110]].some(([x, q]) => Math.hypot(s.x - x, y - q) < 78)) continue;
      ctx.save();
      ctx.globalAlpha = 0.85 * (1 - u) * Math.min(1, u * 8);
      ctx.strokeStyle = `rgb(${LOOK.pale})`; ctx.lineWidth = 4; ctx.setLineDash([9, 7]);
      ctx.beginPath(); ctx.arc(s.x, y, LOOK.ring * (1 + 0.25 * u), 0, Math.PI * 2); ctx.stroke();
      ctx.restore();
    }
  }
}

export const SLEEP_PIECE: PieceKind = {
  id: 'sleep',
  start(stage, host) {
    return stage.nightBlooms?.length ? new SleepPiece(stage.nightBlooms, host) : null;
  },
};
