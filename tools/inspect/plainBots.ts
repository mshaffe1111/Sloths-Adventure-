/**
 * THE PLAIN BOTS (ENG-34E): two players who know only what the screen shows, on the bar's toy (src/game/direct/barHarness.ts) and the hum
 * toy (src/game/threadFixtureStage.ts), in the real engine through the game's own InputEngine (RealPlay.useRealInput: the touch layer's
 * calls and its minimum hold), a phone held sideways, real harm (hearts and lives are lost and he respawns as the game does), NO RESCUE.
 * The skilled bots (firsttimer.ts) have beat, phrase and drip skills; 3-3 shipped a dead end those bots never met. These have none:
 *
 * THE NEW PLAYER knows nothing the screen does not show or say.
 *   1. He holds right (the way on).
 *   2. A sign or Dot's card shows (each new line the engine says, RealPlay.said): he stands for READ s, then holds right again.
 *   3. Blocked, he jumps: stopped (under STALL.px moved in STALL.s holding right) or at a lip (the floor he stands on ends within LIP px
 *      ahead: the gap is on the screen), a full held press (the obvious press: no timing, no run-up, never backing up).
 *   4. Holding anything: a root, he holds right (he creeps); a climb, he holds up to its top and then right; a liana, he holds right and
 *      presses to let go after a moment of his own (drawn evenly over one whole swing, anew each catch), whatever its swing.
 *   He waits for no beat, reads no score, tell, shiver or bead.
 *
 * THE CAREFUL PLAYER moves only on what a piece shows; else he is the new player.
 *   - a DRIP: a drip ahead within DRIP_AHEAD px swelling (its tell) or falling: he stands short of its column until it has burst;
 *   - a LIT CAP row ahead: at the lip he stands until every cap ahead shows lit and still (no shiver, none dark), then goes;
 *   - THE SCORE (the bead): on a listening ledge whose phrase's threads are asleep, he stands still until the score has woken them all;
 *   - a LIANA: he lets go only while its swing carries him right and up past its foot (the swing on screen), never on the back swing.
 *
 * THE NEVER-STUCK GUARD (ENG-33U's way, gaitCareful.ts StillWatch): any span longer than BOUND s in which neither he (x, y to the pixel)
 * nor any piece within NEAR px of him (a liana's swing, a drip's phase, a cap's light, a thread's wake, bead, ring or gold) changes is a
 * failure, named with the toy, x and phase. BOUND: 8 s, longer than any one phase of any piece on either toy on either setting (the
 * longest, a drip's or a cap's two-bar beat on Easy, 6.6 s), so a span past it is a player and a piece both waiting on each other.
 * A test helper: no stage id, world number, seed or x of the game here; the toy is the caller's.
 */
import { DT, RealPlay } from '../../src/game/realPlay.ts';
import { GameEngine } from '../../src/game/engine.ts';
import { setDifficulty } from '../../src/game/difficulty.ts';
import { podAt } from '../../src/game/podfall.ts';
import { TIMED, vinePeriod } from '../../src/game/physics.ts';
import { drawQ, flickHold, gauss, type FirstTimer } from './firsttimer.ts';
import { DIRECT_LEVELS } from '../../src/game/direct/registry.ts';
import { FERN } from '../../src/game/fernPiece.ts';
import { padShows } from '../../src/game/pieces/padPiece.ts';
import type { Platform } from '../../src/game/types.ts';

export type PlainKind = 'new' | 'careful';
export const PLAIN = {
  /** s he stands for a sign or Dot's card */
  read: 2.5,
  /** stopped: under `px` moved in `s` while holding right */
  stall: { px: 6, s: 0.5 },
  /** a lip this near ahead (px) is a jump */
  lip: 24,
  /** the careful player reads a drip this far ahead (px) */
  dripAhead: 160,
  /** the guard: its bound (s) and what is near (px) */
  bound: 8,
  near: 700,
  /** the new player lets go of a liana this long after he catches it: at least `min` s, then anywhere in ONE WHOLE SWING of the liana he
   *  holds (physics.ts vinePeriod, the swing on the screen), drawn evenly anew each catch: his thumb's own moment, never read off the swing */
  liana: { min: 0.3 },
  /** a press is held this long (ms): the full jump */
  holdMs: 220,
} as const;

const PHONE = { w: 844, h: 390 } as const;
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

export interface StillSpan { toy: string; x: number; t: number; dur: number; phase: string }
export interface PlainRun {
  toy: string; kind: PlainKind; setting: 'normal' | 'easy'; seed: number;
  end: 'exit' | 'time' | 'over';
  t: number; x: number; hits: number; lives: number; splashes: number; knocks: number; rescues: 0;
  /** every put-back (a splash, a soft fall), in order: where it took him from, where to, and the listening ledge it set him on (a put-back
   *  in a phrase, engine.ts splashToLedge) or null (the water's own spot) */
  puts: Array<{ t: number; from: number; to: number; ledge: string | null }>;
  /** the stage's soft water (where a put-back comes from) */
  waters: Array<{ x0: number; x1: number }>;
  /** each listening ledge's NAMED put-back stretches (its row's `putBack`, phraseCheck.ts: toys only): a put-back from one is the intent */
  named: Record<string, Array<{ x0: number; x1: number }>>;
  /** what he did, each time his reason changed */
  log: string[];
  still: StillSpan[];
}

type Eng = Record<string, any>;

/** a bot plays the stage `id` (the caller has it listed) to its exit, the cap (s of game time) or a game over */
/** `standAt`: the guard's PLANT: past this x he stands for good (a player and a piece waiting on each other, made sure). `thumb`: a tier's
 *  thumb (castBots CAST_BOTS: the CHILD, FT_CHILD / FT_CHILD_EASY) on these same rules: its lip aim and late presses, its holds (from its
 *  read quantile up at a gap or a face), its thumb's latency on every other press and its steering slips; unset, the full held press */
export function plainPlay(toy: string, id: string, kind: PlainKind, setting: 'normal' | 'easy', seed: number, cap = 240, standAt = Infinity, thumb?: FirstTimer): PlainRun {
  try { localStorage.clear(); } catch { /* none */ }
  setDifficulty(setting);
  const mr = Math.random;
  Math.random = rng(seed * 7919 + 17);
  try {
    const sim = new RealPlay(id, seed);
    sim.useRealInput(PLAIN.holdMs);
    sim.safe = false;
    const e = sim.e as unknown as Eng;
    const proto = GameEngine.prototype as unknown as Eng;
    for (const m of ['lessonTick', 'watchForStuck', 'updateCamera']) delete e[m];
    e.canvas.getBoundingClientRect = () => ({ width: PHONE.w, height: PHONE.h, left: 0, top: 0 });
    e.resizeCanvas();
    let lives = 0, hits = 0, splashes = 0, over = false;
    e.loseLife = (reason: string) => { lives++; proto.loseLife.call(e, reason); if ((e.lives as number) <= 0 || e.gameOver) over = true; };
    const dmg = e.damagePlayer.bind(e);
    e.damagePlayer = (...a: unknown[]) => { const hp = sim.p.hp; proto.damagePlayer.apply(e, a); if (sim.p.hp < hp) hits++; void dmg; };
    const roll = rng(seed);
    const log: string[] = [];
    const exitX = (sim.stage as unknown as { exitTotemX: number }).exitTotemX;
    const tp = (e.pieces as Array<{ kind: string }>).find((q) => q.kind === 'thread') as unknown as { hums?: Array<{ th: { x: number; note?: { phrase?: string } }; hum: { woke: boolean; gold: boolean; bead: number; ring: number } }> } | undefined;
    const pods = sim.stage.pods ?? [];
    const caps = () => sim.platforms.filter((q: Platform) => q.pad);
    const ledges = sim.stage.ledges ?? [];
    let said = sim.said.length, readUntil = -1, lastX = sim.p.x, stallT = 0, lastWhy = '', pressNext = false, holdJump = 0;
    let lastPx = NaN, letGo = -1, knocks = 0, knocked = 0;
    // (the tier's thumb: its own stream; the lip it means to jump at this approach (px before the edge, or 'late': after walking off),
    //  a press waiting out the thumb's latency, a slip of the steer)
    const tr = rng(seed * 104729 + 11);
    let aim: number | 'late' | null = null, lateAt = -1, pending: { at: number; hold: number; why: string } | null = null, slipTo = -1;
    const holdOf = (read: boolean) => (thumb ? flickHold(tr, thumb, read ? (thumb.readHold ?? 0) : 0) : PLAIN.holdMs / 1000);
    const drawAim = (): number | 'late' => (!thumb?.aimQ ? PLAIN.lip : tr() < (thumb.lateShare ?? 0) ? 'late' : drawQ(tr, thumb.aimQ, 0));
    const puts: PlainRun['puts'] = [];
    // (the guard)
    const spans: StillSpan[] = [];
    let sig = '', since = 0, at = { x: 0, phase: '' };
    const near = (x: number) => Math.abs(x - sim.p.x) <= PLAIN.near;
    const pieceSig = (): string => {
      const parts: string[] = [];
      for (const v of sim.stage.vines) if (v.isSwingingVine && near(v.x)) parts.push(`v${(v.swingAngle ?? 0).toFixed(3)}`);
      for (const p of pods) if (near(p.x)) { const s = podAt(p, e.clock.read(p.clock, p.shift)); parts.push(`d${s.phase}${s.cycle}`); }
      for (const q of caps()) if (near(q.x)) { const s = padShows(q); parts.push(`c${q.broken ? 1 : 0}${(s?.tell ?? 0) > 0 ? 1 : 0}`); }
      for (const r of tp?.hums ?? []) if (near(r.th.x)) parts.push(`t${+r.hum.woke}${+r.hum.gold}${+(r.hum.bead > 0)}${+(r.hum.ring > 0)}`);
      return parts.join(',');
    };
    const phaseNow = (): string => {
      const p = sim.p;
      const how = p.hanging ? 'hanging on a root' : p.climbing ? 'on a climb' : p.isVineSwinging ? 'on a liana' : p.grounded ? 'on the ground' : 'in the air';
      return `${how}; ${lastWhy}`;
    };
    /** what he does now and why */
    const decide = (): { pad: { right?: boolean; up?: boolean; down?: boolean; press?: boolean; jump?: boolean }; why: string; hold?: number; lag?: boolean } => {
      const p = sim.p, t = sim.t;
      // (a sign or Dot's card)
      if (sim.said.length > said) { said = sim.said.length; readUntil = t + PLAIN.read; }
      if (p.x >= standAt && p.grounded) return { pad: {}, why: 'PLANT: stands for good' };
      if (t < readUntil && p.grounded) return { pad: {}, why: `reads: ${sim.said[said - 1]?.text.slice(0, 40)}` };
      if (p.climbing) {
        const v = sim.stage.vines.find((q) => Math.abs(q.x - p.x) < 2);
        if (v && p.y > v.topY + 4) return { pad: { up: true }, why: 'climbs up' };
        return { pad: { right: true, up: true }, why: 'at the climb\'s top: right' };
      }
      if (!p.isVineSwinging) letGo = -1;
      if (p.hanging) return { pad: { right: true }, why: 'creeps along the root' };
      if (p.isVineSwinging) {
        if (kind === 'careful') {
          const v = sim.stage.vines.find((q) => q.id === p.swingVineId);
          if (v && p.vx > 40 && p.x > v.x + 20) return { pad: { right: true, press: true }, why: 'the swing carries him on: lets go' };
          return { pad: { right: true }, why: 'rides the swing' };
        }
        // (his thumb's own moment, a new one each catch: he does not read the swing)
        const v = sim.stage.vines.find((q) => q.id === p.swingVineId);
        if (letGo < 0) letGo = t + PLAIN.liana.min + roll() * (v ? vinePeriod(v as never) : TIMED.period);
        if (t >= letGo) { letGo = -1; return { pad: { right: true, press: true }, why: 'on the liana a while: lets go', hold: holdOf(false), lag: true }; }
        return { pad: { right: true }, why: 'on the liana, holds right' };
      }
      if (!p.grounded) {
        // (a late press: he walked off the lip and presses after his lateQ, coyote or not)
        if (aim === 'late' && lateAt < 0 && holdJump <= 0) lateAt = t + drawQ(tr, thumb!.lateQ!, 0);
        if (aim === 'late' && lateAt >= 0 && t >= lateAt) { aim = null; lateAt = -1; return { pad: { right: true, press: true }, why: 'walked off the lip: jumps late', hold: holdOf(true) }; }
        // (his aim point passed between two looks (the page reads every 1-3 frames, 10-28 px of his run): the press he meant at it lands now)
        if (typeof aim === 'number' && holdJump <= 0 && !p.isVineSwinging && !p.hanging && !p.climbing) { aim = null; return { pad: { right: true, press: true }, why: 'a lip: jumps (at the edge)', hold: holdOf(true) }; }
        if (holdJump <= 0 && aim !== 'late') aim = null;
        return { pad: { right: true, jump: holdJump > 0 }, why: 'in the air, holds right' };
      }
      if (aim === 'late' && lateAt >= 0) { aim = null; lateAt = -1; }
      // (careful: the pieces as they show)
      if (kind === 'careful') {
        for (const d of pods) {
          const ahead = d.x - p.x;
          if (ahead < -30 || ahead > PLAIN.dripAhead) continue;
          const s = podAt(d, e.clock.read(d.clock, d.shift));
          if (s.phase === 'warn' || s.phase === 'fall') return { pad: {}, why: `a drip swells ahead at x ${Math.round(d.x)}: waits` };
        }
        for (const l of ledges) {
          const onIt = p.x >= l.x0 && p.x <= l.x1 && Math.abs(p.y - l.floor) <= 4;
          if (!onIt || !tp?.hums) continue;
          const mine = tp.hums.filter((r) => r.th.note?.phrase === l.id && !r.hum.gold);
          if (mine.some((r) => !r.hum.woke)) return { pad: {}, why: `listens on the ledge '${l.id}': the score plays` };
        }
        // (a search fern that GLINTS ahead at his height, its thing not found: to it, and he crouches till it is found (fernPiece.ts))
        const ferns = sim.stage.searchFerns ?? [];
        for (let k = 0; k < ferns.length; k++) {
          const f = ferns[k];
          if (f.holds !== 'thing' || e.fernThings[k]?.collected || !(e.fernRuns[k]?.glint > 0.5)) continue;
          const ahead = f.x - p.x;
          if (ahead < -40 || ahead > 200 || Math.abs(f.y - p.y) > 26) continue;
          if (ahead > FERN.stand) return { pad: { right: true }, why: `a fern glints ahead at x ${f.x}: goes to it` };
          return { pad: { down: true }, why: `searches the glinting fern at x ${f.x}` };
        }
        const row = caps().filter((q) => q.x > p.x && q.x - p.x < 260);
        if (row.length && !caps().some((q) => p.x >= q.x - 4 && p.x <= q.x + q.width + 4) && row.some((q) => q.broken || (padShows(q)?.tell ?? 0) > 0)) {
          return { pad: {}, why: 'the caps ahead are dark or shiver: waits' };
        }
      }
      // (blocked: a lip ahead, or stopped)
      const under = sim.platforms.find((q: Platform) => p.x >= q.x - 2 && p.x <= q.x + q.width + 2 && Math.abs(q.y - p.y) <= 4);
      const lipNext = under ? sim.platforms.find((q: Platform) => q !== under && q.x <= under.x + under.width + 2 && q.x + q.width > under.x + under.width + 2 && q.y <= p.y + 4 && q.y >= p.y - 4) : undefined;
      if (under && !lipNext && under.x + under.width > p.x - 4) {
        aim ??= drawAim();
        if (aim !== 'late' && under.x + under.width - p.x <= aim) { aim = null; return { pad: { right: true, press: true }, why: 'a lip: jumps', hold: holdOf(true) }; }
      }
      if (Math.abs(p.x - lastX) >= PLAIN.stall.px) { lastX = p.x; stallT = t; }
      if (t - stallT > PLAIN.stall.s) { lastX = p.x; stallT = t; return { pad: { right: true, press: true }, why: 'blocked: jumps', hold: holdOf(true), lag: true }; }
      return { pad: { right: true }, why: 'holds right' };
    };
    let end: PlainRun['end'] = 'time';
    let pad: { right?: boolean; up?: boolean; down?: boolean; press?: boolean; jump?: boolean } = {};
    let next = 0;
    while (sim.t < cap) {
      if (sim.t >= next - 1e-9) {
        let d = decide();
        // (the tier's thumb: a press it decides now lands after its latency (a lip's aim has the latency in it already); meanwhile he
        //  steers as he was)
        if (thumb && d.pad.press && d.lag) {
          pending ??= { at: sim.t + Math.max(0, gauss(tr, thumb.thumb)), hold: d.hold ?? holdOf(false), why: d.why };
          d = { ...d, pad: { ...d.pad, press: false } };
        }
        if (pending && sim.t >= pending.at - 1e-9) { d = { pad: { right: true, press: true }, why: `${pending.why} (after his thumb)`, hold: pending.hold }; pending = null; }
        if (d.why !== lastWhy) { log.push(`t ${sim.t.toFixed(2)} x ${Math.round(sim.p.x)} y ${Math.round(sim.p.y)} ${d.why}`); lastWhy = d.why; }
        pad = d.pad;
        if (pad.press) holdJump = d.hold ?? PLAIN.holdMs / 1000;
        // (the page's player reads the game every 1-3 frames)
        next = sim.t + DT * (1 + Math.floor(roll() * 3));
      } else if (pad.press) pad = { ...pad, press: false, jump: holdJump > 0 };
      const k = (e.knocked as number) ?? 0;
      if (k > 0 && knocked <= 0) knocks++;
      knocked = k;
      if (Number.isFinite(lastPx) && Math.abs(sim.p.x - lastPx) > 60 && sim.p.grounded) {
        splashes++;
        const on = ledges.find((l) => sim.p.x >= l.x0 && sim.p.x <= l.x1 && Math.abs(sim.p.y - l.floor) <= 4);
        puts.push({ t: +sim.t.toFixed(2), from: Math.round(lastPx), to: Math.round(sim.p.x), ledge: on ? on.id : null });
        aim = null; lateAt = -1; pending = null;
      }
      lastPx = sim.p.x;
      // (the tier's steering slips: now and then the thumb slides into the dead zone for a few frames)
      if (thumb && slipTo < sim.t && tr() < thumb.slip * DT) slipTo = sim.t + DT * Math.round(thumb.slipFrames[0] + tr() * (thumb.slipFrames[1] - thumb.slipFrames[0]));
      sim.frame(slipTo >= sim.t && !pad.press ? { ...pad, right: false } : pad);
      holdJump = Math.max(0, holdJump - DT);
      if (pressNext) pressNext = false;
      // (the guard)
      const s = `${Math.round(sim.p.x)},${Math.round(sim.p.y)}|${pieceSig()}`;
      if (s !== sig) {
        if (sig && sim.t - since > PLAIN.bound + 1e-9) spans.push({ toy, x: at.x, t: +since.toFixed(1), dur: +(sim.t - since).toFixed(1), phase: at.phase });
        sig = s; since = sim.t; at = { x: Math.round(sim.p.x), phase: phaseNow() };
      }
      if (over) { end = 'over'; break; }
      if (e.exitTotemReached || sim.p.x >= exitX - 40) { end = 'exit'; break; }
    }
    if (sig && sim.t - since > PLAIN.bound + 1e-9) spans.push({ toy, x: at.x, t: +since.toFixed(1), dur: +(sim.t - since).toFixed(1), phase: at.phase });
    return { toy, kind, setting, seed, end, t: +sim.t.toFixed(1), x: Math.round(sim.p.x), hits, lives, splashes, knocks, rescues: 0, puts, named: Object.fromEntries((DIRECT_LEVELS[id]?.layouts[0]?.[setting]?.beats ?? []).flatMap((b) => b.ledges ?? []).filter((l) => l.putBack?.length).map((l) => [l.id, l.putBack!.map((q) => ({ ...q }))])), waters: (sim.stage.safeWater ?? []).map((w) => ({ x0: w.x0, x1: w.x1 })), log, still: spans };
  } finally {
    Math.random = mr;
  }
}
/** a span, in words */
export const spanLine = (q: StillSpan): string => `${q.toy} x ${q.x}: nothing changed for ${q.dur} s from ${q.t} s (${q.phase})`;

/** a run's put-backs by where they came from (the soft water's span, or 'pit'), and the longest run of them back to back from one place;
 *  and those that set him on a listening ledge (a phrase's put-back), by ledge, with the longest back-to-back run onto one ledge */
export function putsBy(r: PlainRun, waters: ReadonlyArray<{ x0: number; x1: number }>): { by: Record<string, number>; worst: { at: string; n: number }; ledges: Record<string, number>; ledgeRun: { at: string; n: number }; named: number } {
  const name = (x: number) => { const w = waters.find((q) => x >= q.x0 - 30 && x <= q.x1 + 30); return w ? `${Math.round(w.x0)}-${Math.round(w.x1)}` : `x ${x}`; };
  const by: Record<string, number> = {}, ledges: Record<string, number> = {};
  let named = 0;
  let worst = { at: '', n: 0 }, cur = { at: '', n: 0 }, ledgeRun = { at: '', n: 0 }, lcur = { at: '', n: 0 };
  for (const q of r.puts) {
    const at = name(q.from);
    by[at] = (by[at] ?? 0) + 1;
    cur = cur.at === at ? { at, n: cur.n + 1 } : { at, n: 1 };
    if (cur.n > worst.n) worst = { ...cur };
    // (a put-back from a stretch its ledge NAMES as the intent is exempt from the 3-running rule: neither counted nor breaking a run)
    if (q.ledge && (r.named[q.ledge] ?? []).some((w) => q.from >= w.x0 - 30 && q.from <= w.x1 + 30)) { named++; continue; }
    if (q.ledge) {
      ledges[q.ledge] = (ledges[q.ledge] ?? 0) + 1;
      lcur = lcur.at === q.ledge ? { at: q.ledge, n: lcur.n + 1 } : { at: q.ledge, n: 1 };
      if (lcur.n > ledgeRun.n) ledgeRun = { ...lcur };
    } else lcur = { at: '', n: 0 };
  }
  return { by, worst, ledges, ledgeRun, named };
}
