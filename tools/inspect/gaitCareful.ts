/**
 * THE CAREFUL PLAYER (ENG-33U; the lead's player on the built page, reference/handoffs/briefs-1208/eng-33u/play33b.mjs lines 54-100,
 * played here in the real engine with the game's own camera at phone size). He reads the giant as a player reads it: he moves only
 * while it walks, stands when it stops (its phase stop, tell, stamp, stand: a quarter second late, his `react`), keeps a pace behind the
 * hind foot of one walking his way (he stands while its hindmost foot is within its reach, 40 px and his own slide ahead of him),
 * stands short of a shadowed print and steps off one he is on, goes to the mark under a closing's nose and stands there until it has
 * walked over him. Blocked 15 s going right, he jumps. Never its head, its clock or its plan.
 *
 * A test helper (tools/inspect: no stage id, world number, seed or x of the game's in it; the stage is the caller's). The page's
 * player polls the game every couple of frames (Playwright's evaluate and a 30 ms sleep): each seed draws how many frames pass
 * between his reads (1 to 3), so the seeds play him at different moments of each step.
 */
import { DT, RealPlay } from '../../src/game/realPlay.ts';
import { setDifficulty } from '../../src/game/difficulty.ts';
import { afterStamp, along, noseMark, stretchLen, type GaitDef } from '../../src/game/gait.ts';
import { has, type GaitPiece, type GaitRun } from '../../src/game/pieces/gaitPiece.ts';

/** a phone held sideways (or upright): firsttimer.ts PHONE */
const PHONE = { w: 844, h: 390 } as const;

/** how long a span may be in which neither he nor any giant near him changes (s), and what counts as near (px from its body) */
/** (`bound` unset: stillBound of the stage's own giants) */
export interface StillGuard { bound?: number; near: number }

/** a span longer than the guard's bound in which neither he nor any giant near him changed: the stage, where he stood, the phases */
export interface StillSpan { stage: string; x: number; t: number; dur: number; phases: string }

export interface CarefulRun {
  end: 'exit' | 'time';
  t: number;
  x: number;
  /** hearts he lost, lives he lost, feet that came down on him, his put-backs, the misses it heard */
  hits: number;
  deaths: number;
  trod: number;
  knocks: number;
  misses: number;
  /** what he did, each time his reason changed (the page's log) */
  log: string[];
  /** spans no one changed (the guard), and the guard's bound (s) */
  still: StillSpan[];
  bound: number;
}

const rng = (seed: number) => {
  let a = (seed * 2654435761) >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
};

/** the rearmost of its four feet, the way it walks (play33b.mjs line 53) */
const rearmost = (r: GaitRun): number => (r.def.dir > 0 ? Math.min(...r.feet) : Math.max(...r.feet));

/** what a giant shows of itself, as he sees it or it goes on: its phase, its place in its script, its feet and where they stand, the foot
 *  in the air and whether it stands for him. Not its clocks (`t`, `held`): a giant whose clock runs while nothing of it moves for him is
 *  still waiting */
export const giantSig = (r: GaitRun): string => `${r.s.phase}|${r.s.beat}|${r.s.step}|${r.s.feet}|${r.s.foot}|${r.s.moved.toFixed(2)}|${r.feet.map((f) => f.toFixed(1)).join(',')}|${r.s.kept ? 1 : 0}|${r.s.broke ? 1 : 0}`;

/** the phases in which a giant is on its script (it is about, and something of it is to come): not waiting for him to come to its
 *  stretch, not standing or asleep past it, not gone */
const ON = new Set(['walk', 'stop', 'tell', 'stamp', 'home', 'settle', 'rise', 'stand', 'sniff', 'off']);

/**
 * THE GUARD'S BOUND (s), from the gait's own numbers: the longest a giant on its script may leave nothing of itself changing while he
 * is still: its longest single phase (a stop, the stop's least after a stamp, the tell, the stand after a stamp, a closing's hold with
 * the grace, its sniff), on either setting, and one step more (3-3: the closing's 6 s hold, 0.5 s grace and a 0.9 s step, 7.4 s). Any span longer than this in which neither he nor a giant near him changed is a giant waiting for him
 */
export function stillBound(defs: readonly GaitDef[]): number {
  let b = 0;
  for (const d of defs) for (const set of [d.normal, d.easy]) {
    // (each is one phase, the longest it may hold with nothing of it moving: a stop (and what is left of one after a stamp), the tell,
    //  the stand after a stamp, a closing's stand while he holds and its sniff)
    const one = Math.max(set.stepS, ...set.beats.map((q) => q.stop), afterStamp(set), set.tell, set.after, (set.hold ?? 0) + set.grace, d.closing?.sniff ?? 0);
    b = Math.max(b, one + set.stepS);
  }
  return b;
}

/**
 * THE NEVER-STUCK GUARD: watches each frame, and keeps every span longer than `bound` s in which neither he (x, y to a pixel) nor any
 * giant whose body is within `near` px of him changed. Call `frame` once a frame; `end` closes the open span
 */
export class StillWatch {
  readonly spans: StillSpan[] = [];
  private sig = '';
  private since = 0;
  private at = { x: 0, phases: '' };
  readonly bound: number;
  constructor(private readonly stage: string, private readonly g: StillGuard, defs: readonly GaitDef[] = []) {
    this.bound = g.bound ?? stillBound(defs);
  }
  frame(t: number, x: number, y: number, piece: GaitPiece | undefined): void {
    const near = piece ? piece.runs.filter((r) => has(r) && ON.has(r.s.phase) && x > Math.min(rearmost(r), r.def.x + r.def.dir * r.s.moved) - this.g.near && x < Math.max(rearmost(r), r.def.x + r.def.dir * r.s.moved) + this.g.near) : [];
    const sig = `${Math.round(x)},${Math.round(y)}|${near.map(giantSig).join('/')}`;
    if (!near.length) { this.close(t); this.sig = ''; return; }
    if (sig !== this.sig) {
      this.close(t);
      this.sig = sig;
      this.since = t;
      this.at = { x: Math.round(x), phases: near.map((r) => `gait ${r.def.id} ${r.s.phase}${r.s.still ? ' (a still step)' : ''}${r.s.kept ? ' (standing for him)' : ''}`).join(', ') || 'no giant near' };
    }
  }
  close(t: number): void {
    if (this.sig && t - this.since > this.bound + 1e-9) this.spans.push({ stage: this.stage, x: this.at.x, t: +this.since.toFixed(1), dur: +(t - this.since).toFixed(1), phases: this.at.phases });
  }
}

export interface CarefulOpts {
  setting: 'normal' | 'easy';
  portrait: boolean;
  seed: number;
  /** s of game time he plays at most */
  cap: number;
  guard: StillGuard;
  /** s he takes to read that it has stopped (the page's 0.25) */
  react?: number;
}

/** the careful player, played on `stage` to its exit or the cap */
export function carefulPlay(stage: string, o: CarefulOpts): CarefulRun {
  try { localStorage.clear(); } catch { /* none */ }
  setDifficulty(o.setting);
  const mr = Math.random;
  Math.random = rng(o.seed * 7919 + 17);
  try {
    const sim = new RealPlay(stage, o.seed);
    sim.safe = false;
    const e = sim.e as Record<string, any>;
    const vw = o.portrait ? PHONE.h : PHONE.w, vh = o.portrait ? PHONE.w : PHONE.h;
    e.canvas.getBoundingClientRect = () => ({ width: vw, height: vh, left: 0, top: 0 });
    e.resizeCanvas();
    const piece = (e.pieces as GaitPiece[]).find((q) => q.kind === 'gait');
    const react = o.react ?? 0.25;
    const roll = rng(o.seed);
    const W = { noseLeft: new Set<number>(), stillSince: -1, stillShown: false };
    const log: string[] = [];
    const watch = new StillWatch(stage, o.guard, sim.stage.gaits ?? []);
    let pad: { left?: boolean; right?: boolean; press?: boolean; jump?: boolean } = {};
    let next = 0, lastWhy = '', stuckX = sim.p.x, stuckT = 0, hp = sim.p.hp, lives = e.lives as number, hits = 0, deaths = 0;
    const exitX = (sim.stage as unknown as { exitTotemX: number }).exitTotemX;
    /** the page's player (play33b.mjs lines 54-100): what he does now and why */
    const decide = (): { act: 'R' | 'L' | 'S'; why: string; run?: number } => {
      const p = sim.p, t = sim.t;
      if (!piece) return { act: 'R', why: 'no giant' };
      const slide = Math.abs(p.vx) * 0.16 + 8;
      for (const r of piece.runs) {
        const ph = r.s.phase, id = r.def.id;
        if (ph === 'wait' || ph === 'rest' || ph === 'gone' || ph === 'settle' || ph === 'asleep') continue;
        const rear = rearmost(r);
        if (ph === 'home' && r.def.intoDark && r.def.dir === 1 && rear - p.x > 0 && p.grounded) return { act: 'S', why: 'let it walk into the dark', run: id };
        const a = along(r.def, p.x);
        const byIt = (ph === 'home' || (ph === 'off' && !!r.def.closing?.nose)) && p.x > Math.min(rear, r.lead) - 200 && p.x < Math.max(rear, r.lead) + 200;
        if (a < 0 || (a > stretchLen(r.def) && !byIt)) continue;
        const L = piece.landing(r), reach = (L ? L.half : 45) + 10 + 12;
        if (ph !== 'off') W.noseLeft.delete(id); else if ((rear - p.x) * r.def.dir > reach + 52) W.noseLeft.add(id);
        if (r.def.closing?.nose && ph !== 'stop' && !W.noseLeft.has(id)) {
          const mark = noseMark(r.def);
          if (Math.abs(p.vx) < 5 && Math.abs(p.x - mark) <= 14) return { act: 'S', why: 'on the mark, under its nose', run: id };
          if (Math.abs(mark - p.x) <= slide) return { act: 'S', why: 'sliding onto the mark', run: id };
          return { act: mark > p.x ? 'R' : 'L', why: 'to the mark', run: id };
        }
        // (the page's player reads no head: G.headUp is 0 there, play33b.mjs line 51)
        const still = !r.link.unseen && (ph === 'stop' || ph === 'tell' || ph === 'stamp' || ph === 'stand');
        if (still !== W.stillShown) { W.stillShown = still; W.stillSince = t; }
        const stillRead = still && t - W.stillSince >= react;
        const land = L && L.left <= r.set.shadow ? L : null;
        const onShadow = !!land && Math.abs(land.x - p.x) < reach;
        if (onShadow) {
          const fwd = land!.x + reach - p.x, back = p.x - (land!.x - reach);
          return { act: fwd <= back ? 'R' : 'L', why: 'off the shadowed print', run: id };
        }
        if (stillRead) return { act: 'S', why: 'it listens: stand', run: id };
        if (still) return { act: p.vx > 5 ? 'R' : 'S', why: 'its head is up (reading)', run: id };
        const follows = r.def.dir === 1 && rear - p.x > 0;
        if (follows && rear - p.x <= reach + 40 + slide) return { act: 'S', why: 'a pace behind its hind foot', run: id };
        if (land) {
          const toNear = land.x - reach - p.x, toFar = land.x + reach - p.x;
          if (toNear > 0) {
            const through = toFar / 285 + 0.25;
            if (through > land.left && toNear < slide + 40) return { act: 'S', why: 'short of a shadowed print', run: id };
          }
        }
        return { act: 'R', why: 'it walks: go', run: id };
      }
      W.stillShown = false;
      return { act: 'R', why: 'free' };
    };
    let end: CarefulRun['end'] = 'time';
    while (sim.t < o.cap) {
      if (sim.t >= next - 1e-9) {
        const d = decide();
        if (d.why !== lastWhy) { log.push(`t ${sim.t.toFixed(2)} x ${Math.round(sim.p.x)} vx ${Math.round(sim.p.vx)} ${d.act} ${d.why} [run ${d.run ?? '-'}] ${piece?.runs.map((r) => r.s.phase).join(',') ?? ''}`); lastWhy = d.why; }
        if (Math.abs(sim.p.x - stuckX) >= 14 || d.act !== 'R') { stuckX = sim.p.x; stuckT = sim.t; }
        pad = d.act === 'R' ? { right: true } : d.act === 'L' ? { left: true } : {};
        if (d.act === 'R' && sim.t - stuckT > 15) { log.push(`t ${sim.t.toFixed(2)} STUCK going right at x ${Math.round(sim.p.x)}: a jump`); pad = { right: true, press: true }; stuckT = sim.t; }
        next = sim.t + DT * (1 + Math.floor(roll() * 3));
      }
      sim.frame(pad);
      if (pad.press) pad = { right: true, jump: true };
      if (sim.p.hp < hp) hits++;
      hp = sim.p.hp;
      if ((e.lives as number) < lives) deaths++;
      lives = e.lives as number;
      watch.frame(sim.t, sim.p.x, sim.p.y, piece);
      if (e.exitTotemReached || sim.p.x >= exitX - 40) { end = 'exit'; break; }
    }
    watch.close(sim.t);
    return {
      end, t: +sim.t.toFixed(1), x: Math.round(sim.p.x), hits, deaths,
      trod: piece ? piece.runs.reduce((a, r) => a + r.trod, 0) : 0, knocks: piece?.knocks.length ?? 0,
      misses: piece ? piece.runs.reduce((a, r) => a + r.s.misses, 0) : 0, log, still: watch.spans, bound: watch.bound,
    };
  } finally {
    Math.random = mr;
  }
}

/** how near a giant's body he is for the guard to watch it (px): a whole upright view's width and more */
export const GUARD_NEAR = 700;

/** THE NEVER-STUCK GUARD on any bot's run (firsttimer.ts onFrame): `frame` each frame, `spans` once it is over */
export function stillGuard(stage: string): { frame(sim: RealPlay, piece: GaitPiece | undefined): void; spans(): StillSpan[] } {
  let w: StillWatch | undefined, t = 0;
  return {
    frame(sim, piece) {
      w ??= new StillWatch(stage, { near: GUARD_NEAR }, sim.stage.gaits ?? []);
      t = sim.t;
      w.frame(sim.t, sim.p.x, sim.p.y, piece);
    },
    spans() { w?.close(t); return w?.spans ?? []; },
  };
}
/** a span, in words */
export const spanLine = (q: StillSpan): string => `${q.stage} x ${q.x}: nothing changed for ${q.dur} s from ${q.t} s (${q.phases})`;
