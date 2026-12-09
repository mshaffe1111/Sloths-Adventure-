/**
 * pieces/threadPiece — the GLOWWORM THREADS of a stage on the piece hook (thread.ts; W3-KIT K3; direct/lay.ts lays them).
 *
 * Each fixed step: every thread on a beat is kicked once for each new step of that beat (a creature's footfalls, footBeat.ts; or a stage
 * clock's 'on' as it begins) and its swing is stepped, so it rocks while the beat walks and hangs dead still when the beat stops; a
 * rumble on the beat flashes its threads. Every fuse that is set off burns outward at its speed: a glowworm is lit once the front has
 * passed it, a `needsLight` thread can be taken once all of it is lit (its vine's `off` is cleared), and a thread that hangs in a dark
 * zone opens its own light there as it lights (zones.ts lights: the engine's dark reads them live).
 *
 * A respawn puts the swings to rest and keeps every light: what he woke stays awake (a required climb is never dark again behind him).
 * It never hurts him. Drawn on 'world': behind him, so his paws are on it.
 *
 * THE HUM (3-4, ENG-34B; thread.ts `note`): a hum thread is PLAYED when his middle crosses its line with his body on it ('touch') or
 * under its tail ('pass'), or when he takes it to climb ('grab'), once a pass; on a knotted hum climb each knot is played as his paws
 * reach it ('knot'), and the climb's speed is set here to a knot a beat. Each note is judged against the stage's beat (the stage's tempo
 * on game time, the one clock; thread.ts noteDue, judgeNote): TRUE wakes the thread and sends a bead up it, SOFT opens a ring. A try at
 * a phrase is a RUN of its listening ledge's phrase (ENG-34A's phrase API, host.bar: a new run as he steps off the ledge; a respawn
 * starts the tally again too); when every note of it has been played the try is told (onHum), and a clean try turns its threads GOLD for
 * good. The judge stays BAR-RELATIVE (a note is TRUE on its beat of the bar in any bar). A sloth who stands still on a phrase's ledge
 * (host.bar's `listening`) is shown its threads in order, one a beat from the next beat (the score), armed again for each phrase.
 */
import type { GeneratedStage } from '../stageGenerator.ts';
import type { PieceHost, PieceKind, PieceLayer, StagePiece } from '../stagePiece.types.ts';
import type { Vine } from '../types.ts';
import { addDarkLight, darkZoneAt, darkZones, type DarkLight as Light } from './darkLights.ts';
import { BeatReader, footBeat, type FootBeat } from '../footBeat.ts';
import {
  HUM, THREAD, crossAt, emitHum, fuseDist, fuseReach, humClimbSpeed, judgeNote, newSway, noteBeats, noteDue, swayKick, swayStep, takeFuseCues, threadHang, threadKnots, threadLen,
  threadSpan, threadWorms, type Fuse, type HumHow, type HumNote, type HumVerdict, type Sway, type Thread,
} from '../thread.ts';
import { tempoBeat, type TempoSpec } from '../tempo.ts';
import { STILLNESS } from '../stillness.ts';
import { markScore, type ListeningLedge } from '../phrase.ts';
import { drawThread, type ThreadShow } from '../threadArt.ts';
import { humArtReady } from '../humArt.ts';
import { humTally, replayPlan, type ReplayNote } from '../humReplay.ts';
import type { StageStats } from '../badges.ts';
import { DOT_LIGHT, flightAt, placeOf, wingFlash, type DotLight, type FlightPoint, type LitThing } from '../dotLight.ts';

/** his hands are this far over his feet while he climbs (px): the thread is pulled straight down to them */
const HANDS_UP = 62;
/** he is still when he has moved less than this in a step (px) */
const STILL_PX = 0.5;
/** a thread's light in the dark opens over this long once the front has passed it (s) */
const GLOW_IN = 0.45;

/** a hum thread as it stands in this run */
export interface HumRun {
  /** its notes' beats (thread.ts noteBeats: the thread itself, then each knot from the lowest up) and what each was in this try */
  beats: ReadonlyArray<number | undefined>;
  marks: Array<HumVerdict | undefined>;
  phrase: PhraseRun | null;
  /** it can be played (one note a pass: not again until he is HUM.rearm from its line) */
  armed: boolean;
  /** he was climbing it last step, and the knot his paws reach next (1 the lowest) */
  held: boolean;
  nextKnot: number;
  /** awake (a true note or the score woke it) and gold (its phrase was played clean: for good) */
  woke: boolean;
  gold: boolean;
  /** the score: the game time it wakes at (Infinity: not asked) */
  wakeAt: number;
  /** a true note's bead and a soft note's ring, each the seconds it has left, and the height the note was played at */
  bead: number;
  ring: number;
  at: number;
}

/** a phrase as it stands in this run */
export interface PhraseRun {
  /** its listening ledge (phrase.ts: the phrase is the ledge's, host.bar) */
  def: ListeningLedge;
  runs: Run[];
  /** its notes, and its lowest beat (the score starts there) */
  total: number;
  first: number;
  /** he is at its ledge, listening (host.bar), and the ledge's run this try is (PhraseRead.run: a new number is a new try) */
  on: boolean;
  run: number;
  /** the score can play (armed for each phrase: a new run, leaving the ledge, a respawn) */
  armed: boolean;
  /** this try: notes played, soft notes played, and whether it has been told */
  played: number;
  soft: number;
  told: boolean;
  /** played clean, ever */
  gold: boolean;
  /** he has stood on its ledge (its ring is lit for the run: Dot may wait in it, dotLight.ts) */
  stood: boolean;
  /** the game time its score is wholly shown (its last thread woken), Infinity while it is not: Dot's wings count in from then */
  shownAt: number;
}

/** the lights this piece has put into a stage's dark zones (a stage started again gets them once, not twice) */
const OURS = new WeakSet<object>();

interface Run {
  th: Thread;
  sway: Sway;
  foot: BeatReader | null;
  /** the footfall beat itself (its `weight` and `walking` are read as it stands) */
  beat: FootBeat | null;
  /** a clock beat: was it 'on' last step, and in which cycle */
  wasOn: boolean;
  cycle: number;
  flash: number;
  vine: Vine | undefined;
  fuse: Fuse | undefined;
  /** its lights in the dark (their height on the thread and how open each is, 0..1) */
  lights: Array<{ l: Light; u: number }>;
  /** every glowworm of it is lit */
  whole: boolean;
  /** its glowworms' and knots' heights (they never change: kept, so a frame makes none) */
  worms: readonly number[];
  knots: readonly number[];
  /** its hum (thread.ts `note`); null: it does not hum */
  hum: HumRun | null;
}

export class ThreadPiece implements StagePiece {
  readonly kind = 'thread';
  readonly layers: readonly PieceLayer[] = ['world'];
  readonly runs: Run[];
  /** the game time each fuse was set off (absent: not yet) */
  readonly litAt = new Map<string, number>();
  private stillFor = 0;
  private lastX = NaN;
  private lastY = NaN;
  private readonly show: ThreadShow = { a: 0, heldY: undefined, worms: [], knots: [], to: 'lit', fx: 0, fy: 0, reach: 0, flash: 0, t: 0, as: undefined, bead: 0, ring: 0, at: 0 };
  /** the phrases of this stage's hum threads, and every note played, in order (the newest HUM.keep: the exit replay's record) */
  readonly phrases: PhraseRun[];
  readonly played: HumNote[] = [];
  private readonly tempo: TempoSpec | undefined;
  private readonly hums: Run[];
  /** he was put back this step (a respawn): where he stands now is no pass of anything */
  private wasPut = false;
  /** THE EXIT REPLAY (ENG-34D, humReplay.ts): its notes, how many have played, and what each phrase thread shows in it (absent: dark;
   *  a lone thread is in no replay and is not in it). Null: no replay (none yet, or this stage has no phrase) */
  private replayRun: { plan: ReplayNote[]; next: number; end: number; now: number; looks: Map<number, 'gold' | 'pale'> } | null = null;
  /** DOT IN THE LIGHT (ENG-34L, dotLight.ts): the lit things she may wait at (reused each frame), and her exit flight's points (the
   *  replay's notes, where each thread lights) */
  private readonly lit: LitThing[] = [];
  private flight: FlightPoint[] = [];

  constructor(private readonly stage: GeneratedStage, threads: readonly Thread[], private readonly fuses: readonly Fuse[], host: PieceHost) {
    takeFuseCues(stage);
    const zones = darkZones(stage.zones, OURS);
    this.runs = threads.map((th, i) => {
      const fuse = th.fuse === undefined ? undefined : fuses.find((f) => f.id === th.fuse);
      const vine = th.vineId === undefined ? undefined : stage.vines.find((v) => v.id === th.vineId);
      const lights: Run['lights'] = [];
      const y0 = th.top - threadHang(th), len = threadLen(th);
      // (a thread that is lit, or will be, lights the dark it hangs in: one light a GLOW's reach down it, its last at its tail)
      if (th.look !== 'dark' || fuse) {
        for (let y = y0 + Math.min(len / 2, THREAD.glow * 0.6); y < th.bottom + THREAD.glow * 0.4; y += THREAD.glow * 1.1) {
          const at = Math.min(y, th.bottom - 8);
          const z = darkZoneAt(zones, th.x, at);
          if (!z) continue;
          lights.push({ l: addDarkLight(z, { x: th.x, y: at, r: th.look === 'dark' ? 0 : THREAD.glow }, OURS), u: th.look === 'dark' ? 0 : 1 });
        }
      }
      if (vine && th.needsLight && th.look === 'dark') vine.off = true;
      const beat = th.beat;
      // (the clock is read once here so a thread on a clock the stage does not have fails at the start, not mid-play)
      const on = beat && 'clock' in beat ? host.clock.read(beat.clock, beat.shift ?? 0) : null;
      const fb = beat && 'foot' in beat ? footBeat(stage, beat.foot) : null;
      return {
        th, sway: newSway(i % 2 ? -1 : 1), foot: fb ? new BeatReader(fb) : null, beat: fb,
        wasOn: on?.phase === 'on', cycle: on?.cycle ?? 0, flash: 0, vine, fuse, lights, whole: th.look !== 'dark',
        worms: threadWorms(th), knots: threadKnots(th), hum: null,
      };
    });
    for (const f of fuses) if (f.on === 'start') this.litAt.set(f.id, host.t);
    this.tempo = stage.tempo;
    // (the painted thread and its knot start loading with the stage: humArt.ts)
    humArtReady(['thread']);
    // (a phrase is a listening ledge a hum thread names: ENG-34A's ledges, phrase.ts)
    const named = new Set(threads.map((t) => t.note?.phrase));
    this.phrases = (stage.ledges ?? []).filter((l) => named.has(l.id)).map((def) => ({ def, runs: [], total: 0, first: 0, on: false, run: 0, armed: true, played: 0, soft: 0, told: false, gold: false, stood: false, shownAt: Infinity }));
    for (const r of this.runs) {
      const th = r.th;
      if (!th.note || !this.tempo) continue;
      const beats = noteBeats(th);
      const phrase = this.phrases.find((q) => q.def.id === th.note!.phrase) ?? null;
      r.hum = { beats, marks: beats.map(() => undefined), phrase, armed: true, held: false, nextKnot: 1, woke: th.look !== 'dark', gold: false, wakeAt: Infinity, bead: 0, ring: 0, at: th.bottom };
      if (phrase) {
        phrase.runs.push(r);
        phrase.total += beats.length;
      }
      // (a knotted hum climb is climbed a knot a beat, on this run's setting: thread.ts humClimbSpeed)
      if (r.vine && th.knotGap !== undefined) r.vine.climbSpeed = humClimbSpeed(th, tempoBeat(this.tempo, host.easy));
      // (it lights the dark when it wakes, as a fused thread does: its lights are laid shut)
      if (th.look === 'dark' && !r.fuse) {
        const y0 = th.top - threadHang(th), len = threadLen(th);
        for (let y = y0 + Math.min(len / 2, THREAD.glow * 0.6); y < th.bottom + THREAD.glow * 0.4; y += THREAD.glow * 1.1) {
          const at = Math.min(y, th.bottom - 8);
          const z = darkZoneAt(zones, th.x, at);
          if (z) r.lights.push({ l: addDarkLight(z, { x: th.x, y: at, r: 0 }, OURS), u: 0 });
        }
      }
    }
    for (const q of this.phrases) q.first = Math.min(...q.runs.map((r) => r.hum!.beats[0] ?? 0));
    this.hums = this.runs.filter((r) => r.hum);
  }

  /** the exit replay is playing now (from the door to its last note's space) */
  get replaying(): boolean {
    const r = this.replayRun;
    return !!r && (r.next < r.plan.length || r.now < r.end - 1e-9);
  }

  /** the exit's moment is still playing: the clear card waits (the replay; at most REPLAY.most s from its first beat) */
  exitHolds(): boolean {
    return this.replaying;
  }

  /** what a phrase thread shows in the exit replay: 'gold' (its notes true so far), 'pale' (a soft one), 'dark' (none replayed yet, or
   *  never played); undefined while there is no replay, or for a thread in no phrase */
  replayLook(id: number): 'gold' | 'pale' | 'dark' | undefined {
    const r = this.replayRun;
    if (!r) return undefined;
    const run = this.runs.find((q) => q.th.id === id);
    if (!run?.hum?.phrase) return undefined;
    return r.looks.get(id) ?? 'dark';
  }

  /** he reached the open exit: his performance (his last take of each phrase note, humReplay.ts) plays back from the next beat */
  exit(host: PieceHost) {
    if (!this.phrases.length || !this.tempo || this.replayRun) return;
    const plan = replayPlan(this.played, host.t, tempoBeat(this.tempo, host.easy));
    // (nothing he played: no replay to wait for)
    this.replayRun = { plan: plan.notes, next: 0, end: plan.notes.length ? plan.end : host.t, now: host.t, looks: new Map() };
    // (Dot's flight: each replayed note where its thread lights, as lightReplay shows it)
    this.flight = plan.notes.map(({ take, at }) => {
      const run = this.runs.find((q) => q.th.id === take.thread)!;
      return { t: at, x: run.th.x, y: take.knot ? run.knots[run.knots.length - take.knot] : run.th.bottom - 40 };
    });
  }

  /** a tap: the replay ends now, every thread at its end (no note is played after it) */
  skip() {
    const r = this.replayRun;
    if (!r) return;
    for (; r.next < r.plan.length; r.next++) this.lightReplay(r.plan[r.next].take, false);
    r.end = r.now;
  }

  /** the stage's report: each phrase's tally, from the same performance the replay plays (none on a stage with no phrase) */
  stats(): Partial<StageStats> | undefined {
    if (!this.phrases.length) return undefined;
    return { hum: humTally(this.played, this.phrases.map((q) => ({ phrase: q.def.id, total: q.total }))) };
  }

  /** a replayed note lights its thread: gold while every note of it replayed so far was true, pale from its first soft one; `show`: its
   *  bead or ring plays too (not for a skip: the threads are put at their end, still) */
  private lightReplay(n: HumNote, show: boolean) {
    const r = this.replayRun!, run = this.runs.find((q) => q.th.id === n.thread);
    if (!run?.hum) return;
    if (r.looks.get(n.thread) !== 'pale') r.looks.set(n.thread, n.verdict === 'true' ? 'gold' : 'pale');
    if (!show) return;
    const h = run.hum, th = run.th;
    h.at = n.knot ? run.knots[run.knots.length - n.knot] : Math.min(th.bottom, th.bottom - 40);
    if (n.verdict === 'true') h.bead = HUM.bead;
    else h.ring = HUM.ring;
    swayKick(run.sway, HUM.knock);
  }

  /** the replay, one step: each note whose time has come is played (told as a HumNote marked `replay`, for the note's voice) */
  private stepReplay(host: PieceHost) {
    const r = this.replayRun!;
    r.now = host.t;
    while (r.next < r.plan.length && r.plan[r.next].at <= host.t + 1e-9) {
      const { take, at } = r.plan[r.next++];
      this.lightReplay(take, true);
      emitHum(this.stage, { ...take, t: at, due: at, replay: true });
    }
  }

  /**
   * What Dot reads of the light he makes (ENG-34L, dotLight.ts; engine.ts guideView, every frame, nothing allocated once the lit list
   * is as long as it gets): her place (the lit thing nearest him at or behind him: a ledge's ring he has stood on, a hum thread drawn
   * lit; none, or the door touched: his shoulder), her wings' count-in on the stage's beat (he listens on a ledge after its score has
   * shown, or a phrase counts in), and her flight along the exit replay's lit path.
   */
  dotLight(host: PieceHost, out: DotLight) {
    if (!this.phrases.length || !this.tempo) return;
    out.on = true;
    const p = host.player, px = p.x + p.width / 2, dir: 1 | -1 = this.stage.config.travel === 'left' ? -1 : 1;
    const t = host.t, B = tempoBeat(this.tempo, host.easy);
    // the count-in: listening after the score, or a phrase counting in (stepped off, its ONE not come)
    let counting = false;
    for (const q of this.phrases) {
      if (q.on && t >= q.shownAt - 1e-9) counting = true;
      const read = host.bar?.phrase(q.def.id);
      if (read && !read.listening && read.start !== null && t < read.start - 1e-9) counting = true;
    }
    if (counting && !this.replayRun) wingFlash(t, B, this.tempo.beats, out);
    else {
      out.flash = 0;
      out.one = false;
      out.beatK = -1;
      out.beatAt = NaN;
    }
    // the exit: the door's light is his shoulder; the replay's flight
    out.door = !!this.replayRun;
    out.fly = this.replaying && this.flight.length > 0;
    if (out.fly) flightAt(this.flight, this.replayRun!.plan[0].at, this.replayRun!.end, t, out);
    else {
      out.home = 1;
      out.fx = NaN;
      out.fy = NaN;
    }
    if (out.door) {
      out.x = NaN;
      out.y = NaN;
      return;
    }
    // her place: the lit things (the pool grows to the stage's count once, then is reused)
    let n = 0;
    const put = (x: number, y: number, kind: LitThing['kind']) => {
      const l = this.lit[n] ?? (this.lit[n] = { x: 0, y: 0, kind });
      l.x = x;
      l.y = y;
      l.kind = kind;
      n++;
    };
    for (const q of this.phrases) {
      if (!q.stood) continue;
      const d = q.def;
      const x = Math.max(d.x0 + DOT_LIGHT.ringIn, Math.min(d.x1 - DOT_LIGHT.ringIn, px - dir * DOT_LIGHT.ringBack));
      put(x, d.floor - (Math.abs(x - px) < DOT_LIGHT.clear ? DOT_LIGHT.ringOver : DOT_LIGHT.ringUp), 'ring');
    }
    for (const r of this.hums) {
      const h = r.hum!, th = r.th;
      if (!(h.woke || h.gold)) continue;
      // (a knotted climb: by the last note he played on it, within its lit length; a plain thread: over its lower end)
      const low = th.bottom - DOT_LIGHT.threadUp;
      put(th.x, r.knots.length ? Math.min(low, Math.max(th.top - threadHang(th) + DOT_LIGHT.threadUp, h.at)) : low, 'thread');
    }
    const at = placeOf(this.lit, px, dir, n);
    out.x = at ? at.x : NaN;
    out.y = at ? at.y : NaN;
  }

  /** a hum thread's state by its id (the tests', the bots' and the note voice's read) */
  humOf(id: number): HumRun | null {
    return this.runs.find((r) => r.th.id === id)?.hum ?? null;
  }

  /** he is climbing this thread now */
  private holds(r: Run, p: PieceHost['player']): boolean {
    return !!(p.climbing && r.vine && Math.abs(p.x - r.vine.x) < 1 && p.y >= r.vine.topY - 12 && p.y <= r.vine.bottomY + 25);
  }

  /** a note of a thread is played at game time `t`: judged, shown, told, and counted in its phrase's try */
  private play(r: Run, i: number, how: HumHow, t: number, at: number, host: PieceHost) {
    // (a skip is SOFT whatever its timing: thread.ts HumNote)
    const h = r.hum!, tempo = this.tempo!;
    const beat = h.beats[i];
    // (BAR-RELATIVE, the lead's ruling: TRUE on its beat of the stage's bar in any bar, so a missed ONE costs a bar's wait and not the
    //  phrase; the phrase's start (host.bar) only says which try a note is in)
    const due = noteDue(t, beat, tempoBeat(tempo, host.easy), tempo.beats);
    const judged = judgeNote(t, due, host.easy);
    const off = judged.off, verdict: HumVerdict = how === 'skip' ? 'soft' : judged.verdict;
    const note: HumNote = { kind: 'note', thread: r.th.id, ...(i > 0 ? { knot: i } : {}), ...(r.th.note!.phrase !== undefined ? { phrase: r.th.note!.phrase } : {}), ...(beat !== undefined ? { beat } : {}), how, t, due, off, verdict };
    h.at = at;
    if (verdict === 'true') {
      h.bead = HUM.bead;
      h.woke = true;
      h.wakeAt = Infinity;
    } else h.ring = HUM.ring;
    swayKick(r.sway, HUM.knock);
    if (this.played.length >= HUM.keep) this.played.shift();
    this.played.push(note);
    emitHum(this.stage, note);
    const q = h.phrase;
    if (!q) return;
    if (h.marks[i] === undefined) q.played++;
    h.marks[i] ??= verdict;
    if (verdict === 'soft') q.soft++;
    if (q.told || q.played < q.total) return;
    q.told = true;
    let good = 0;
    for (const m of q.runs) for (const v of m.hum!.marks) if (v === 'true') good++;
    const clean = q.soft === 0 && good === q.total;
    emitHum(this.stage, { kind: 'phrase', phrase: q.def.id, t, true: good, total: q.total, clean });
    if (!clean || q.gold) return;
    q.gold = true;
    for (const m of q.runs) {
      m.hum!.gold = true;
      m.hum!.woke = true;
    }
    emitHum(this.stage, { kind: 'gold', phrase: q.def.id, t, threads: q.runs.map((m) => m.th.id) });
  }

  /** a new try at a phrase: its tally starts again (what is gold stays gold) */
  private again(q: PhraseRun) {
    q.played = 0;
    q.soft = 0;
    q.told = false;
    for (const m of q.runs) m.hum!.marks.fill(undefined);
  }

  /** the hum, one step: the ledges (a try starts as he steps off one; the score plays for a sloth who stands still on one), then
   *  every hum thread's contact. `x0, y0`: where he was a step ago */
  private stepHum(dt: number, host: PieceHost, x0: number, y0: number) {
    const p = host.player, tempo = this.tempo!, B = tempoBeat(tempo, host.easy);
    // (the pieces step before he moves: where he stands now he reached a step ago, and where he was, two; so a line he crossed
    //  between them he crossed between those two times, engine.ts update)
    const t1 = host.t - dt, t0 = t1 - dt;
    for (const q of this.phrases) {
      // (the phrase API's read of its ledge: a new run is a new try; leaving the ledge arms the score again)
      const read = host.bar?.phrase(q.def.id);
      const on = !!read?.listening;
      if (read && read.run !== q.run) {
        q.run = read.run;
        this.again(q);
        q.armed = true;
      }
      if (q.on && !on) q.armed = true;
      if (q.armed) q.shownAt = Infinity;
      if (on) q.stood = true;
      q.on = on;
      if (on && q.armed && this.stillFor >= STILLNESS[host.easy ? 'easy' : 'normal'].calmIn) {
        // the score: its threads go to sleep (never a gold one) and wake in order, one a beat, from the next beat
        q.armed = false;
        const from = Math.ceil(host.t / B - 1e-9) * B;
        // (wholly shown when its last thread wakes: Dot's wings count in from then, dotLight)
        q.shownAt = from + (Math.max(...q.runs.map((m) => m.hum!.beats[0] ?? q.first)) - q.first) * B;
        for (const m of q.runs) {
          const h = m.hum!;
          if (h.gold) continue;
          h.woke = false;
          h.wakeAt = from + ((h.beats[0] ?? q.first) - q.first) * B;
        }
      }
      // (its score has shown when he stands on its ledge and every thread of it the score asked has woken: the ledge's glow holds steady)
      markScore(this.stage, q.def.id, on && !q.armed && q.runs.every((m) => m.hum!.wakeAt === Infinity));
    }
    const put = this.wasPut || Number.isNaN(x0) || Math.hypot(p.x - x0, p.y - y0) > HUM.put;
    this.wasPut = false;
    for (const r of this.hums) {
      const h = r.hum!, th = r.th;
      if (h.bead > 0) h.bead = Math.max(0, h.bead - dt);
      if (h.ring > 0) h.ring = Math.max(0, h.ring - dt);
      if (host.t >= h.wakeAt) {
        h.woke = true;
        h.wakeAt = Infinity;
      }
      const held = this.holds(r, p);
      const dx = p.x - th.x;
      if (!h.armed && !held && Math.abs(dx) > HUM.rearm) h.armed = true;
      if (h.armed && !put) {
        if (held) {
          // taken to climb: a grab, at the START of the step he took it in (the engine sets him on its line and climbs him that same
          // step, so from then a steady hold reaches a knot a beat: hum.test.ts)
          h.armed = false;
          h.nextKnot = 1;
          const paws = p.y - HUM.paws;
          this.play(r, 0, 'grab', t0, paws, host);
          // (caught above a knot: it is behind him unplayed, a SKIP, SOFT, the lead's ruling: so the phrase still completes and is told)
          while (h.nextKnot <= r.knots.length && r.knots[r.knots.length - h.nextKnot] >= paws) {
            this.play(r, h.nextKnot, 'skip', t0, r.knots[r.knots.length - h.nextKnot], host);
            h.nextKnot++;
          }
        } else {
          const was = x0 - th.x;
          if (was !== 0 && (dx === 0 || was < 0 !== dx < 0)) {
            // his middle crossed its line: on his body it is touched; its tail a little over his reach, crept past; higher, not met
            const reach = p.y - HUM.tall;
            if (th.top - threadHang(th) <= p.y && th.bottom >= reach - HUM.under) {
              h.armed = false;
              this.play(r, 0, th.bottom < reach ? 'pass' : 'touch', crossAt(x0, p.x, th.x, t0, t1), Math.min(th.bottom, p.y - HUM.tall / 2), host);
            }
          }
        }
      } else if (held && h.held && !put && h.beats.length > 1) {
        // climbing it: each knot is played as his paws come up to it
        const paws = p.y - HUM.paws, were = y0 - HUM.paws;
        while (h.nextKnot <= r.knots.length) {
          const ky = r.knots[r.knots.length - h.nextKnot];
          if (!(were > ky && paws <= ky)) break;
          this.play(r, h.nextKnot, 'knot', crossAt(were, paws, ky, t0, t1), ky, host);
          h.nextKnot++;
        }
      }
      h.held = held;
    }
  }

  /** how far a fuse's front has run now (px; 0 while it is not lit) */
  reach(f: Fuse, host: Pick<PieceHost, 't' | 'easy'>): number {
    const at = this.litAt.get(f.id);
    return at === undefined ? 0 : fuseReach(f, host.t - at, host.easy);
  }

  /** is this thread lit whole now (a `needsLight` thread can be taken)? */
  wholeLit(id: number): boolean {
    return !!this.runs.find((r) => r.th.id === id)?.whole;
  }

  step(dt: number, host: PieceHost) {
    const p = host.player;
    // his stillness, for a fuse that wakes for a sloth who stops
    const moved = Number.isNaN(this.lastX) ? 0 : Math.hypot(p.x - this.lastX, p.y - this.lastY);
    this.stillFor = moved < STILL_PX ? this.stillFor + dt : 0;
    if (this.replayRun) this.stepReplay(host);
    else if (this.hums.length) this.stepHum(dt, host, this.lastX, this.lastY);
    this.lastX = p.x;
    this.lastY = p.y;
    const cues = takeFuseCues(this.stage);
    for (const f of this.fuses) {
      if (this.litAt.has(f.id)) continue;
      const on = f.on;
      const lit = on === 'cue' ? !!cues?.has(f.id) : on !== 'start' && fuseDist(f, p.x, p.y - HANDS_UP / 2) <= on.near && this.stillFor >= (on.still ?? 0);
      if (lit) this.litAt.set(f.id, host.t);
    }
    for (const r of this.runs) {
      const beat = r.th.beat;
      // (a walker that says it has stopped: `walking` false on a beat something writes, `every` above 0)
      let stopped = false;
      if (r.foot && r.beat) {
        for (let n = r.foot.takeSteps(); n > 0; n--) swayKick(r.sway, r.beat.weight);
        if (r.foot.takeFlashes()) r.flash = THREAD.flash;
        stopped = !r.beat.walking && r.beat.every > 0;
      } else if (beat && 'clock' in beat) {
        const c = host.clock.read(beat.clock, beat.shift ?? 0);
        const on = c.phase === 'on';
        if (on && (!r.wasOn || c.cycle !== r.cycle)) swayKick(r.sway);
        r.wasOn = on;
        r.cycle = c.cycle;
      }
      swayStep(r.sway, dt, stopped);
      if (r.flash > 0) r.flash = Math.max(0, r.flash - dt);
      if (r.fuse && !r.whole) {
        const reach = this.reach(r.fuse, host);
        if (reach > 0) {
          if (reach >= threadSpan(r.fuse, r.th).far) {
            r.whole = true;
            if (r.vine && r.th.needsLight) r.vine.off = false;
          }
        }
      }
      for (const g of r.lights) {
        const lit = r.hum ? r.hum.woke : r.th.look !== 'dark' || r.whole || (!!r.fuse && fuseDist(r.fuse, g.l.x, g.l.y) <= this.reach(r.fuse, host));
        g.u = lit ? Math.min(1, g.u + dt / GLOW_IN) : 0;
        g.l.r = THREAD.glow * g.u * (2 - g.u);
      }
    }
  }

  respawn() {
    for (const r of this.runs) {
      r.sway.a = 0;
      r.sway.v = 0;
      r.flash = 0;
      // (a beat's writer starts its count again on a respawn: the reader takes the new count without a swing, footBeat.ts)
      r.foot?.takeSteps();
      r.foot?.takeFlashes();
      if (r.hum) {
        r.hum.armed = true;
        r.hum.held = false;
        r.hum.bead = 0;
        r.hum.ring = 0;
      }
    }
    // (a respawn is a new try at every phrase, and its score can play again; what is awake or gold stays so)
    for (const q of this.phrases) {
      this.again(q);
      q.armed = true;
      q.on = false;
      q.shownAt = Infinity;
    }
    this.stillFor = 0;
    this.wasPut = true;
  }

  draw(ctx: CanvasRenderingContext2D, _layer: PieceLayer, host: PieceHost) {
    const v = host.view, x0 = v.x - 80, x1 = v.x + v.w / v.zoom + 80, yTop = v.y - 40, yBot = v.y + v.h / v.zoom + 40;
    const p = host.player, s = this.show;
    for (const r of this.runs) {
      const th = r.th;
      if (th.x < x0 || th.x > x1 || th.bottom < yTop || th.top - threadHang(th) > yBot) continue;
      s.a = r.sway.a;
      // (which vine he climbs is the one whose line his body is on: the engine puts him on it the frame he takes it, engine.ts)
      s.heldY = p.climbing && r.vine && Math.abs(p.x - r.vine.x) < 1 && p.y >= r.vine.topY - 12 && p.y <= r.vine.bottomY + 25 ? p.y - HANDS_UP : undefined;
      s.to = th.to ?? 'lit';
      s.worms = r.worms;
      s.knots = r.knots;
      const f = r.fuse;
      s.fx = f?.x ?? 0;
      s.fy = f?.y ?? 0;
      s.reach = r.whole ? Infinity : f ? this.reach(f, host) : 0;
      s.flash = r.flash / THREAD.flash;
      s.t = host.t;
      const h = r.hum;
      // (a hum thread is as awake as its hum says: gold once its phrase is clean, asleep while the score counts it in, whatever it was laid)
      s.as = h ? (h.gold ? 'gold' : !h.woke ? 'dark' : th.look === 'dark' ? th.to ?? 'lit' : th.look) : undefined;
      // (the exit replay: a phrase thread shows what its replayed notes were, gold or pale, and dark until one is; ENG-34D)
      const rl = h && this.replayRun ? this.replayLook(th.id) : undefined;
      s.pale = rl === 'pale';
      if (rl) s.as = rl === 'gold' ? 'gold' : rl === 'pale' ? (th.look === 'dark' ? th.to ?? 'lit' : th.look === 'gold' ? 'lit' : th.look) : 'dark';
      s.bead = h ? h.bead / HUM.bead : 0;
      s.ring = h ? h.ring / HUM.ring : 0;
      s.at = h ? h.at : 0;
      if (h) s.reach = rl ? (rl === 'dark' ? 0 : Infinity) : h.woke ? Infinity : 0;
      drawThread(ctx, th, s);
    }
  }
}

export const THREAD_PIECE: PieceKind = {
  id: 'thread',
  start(stage, host) {
    return stage.threads?.length ? new ThreadPiece(stage, stage.threads, stage.fuses ?? [], host) : null;
  },
};
