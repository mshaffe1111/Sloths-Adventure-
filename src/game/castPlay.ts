/**
 * castPlay — a stage's cast, run by the creature kit (reference/design/PREDATORS.md; reference/methods/predator-kit.md). The bridge
 * between the engine and the pure kit: when a stage's brief names a cast (`proto.cast`, castPlay.types.ts), every animal of a named
 * kind is stepped HERE on the fixed step, never by predatorAI.ts, with
 *   - Pokey's stillness (stillness.ts) and the cover he stands in,
 *   - ONE channel (ENG-NOISE; `take`, castPlay.types.ts CastEvent `{ way, x, y, r }`; noises are its first way): every noise he or the
 *     stage makes reaches every animal here, in the order made: his hard landing
 *     (heroNoise.ts: a soft one, or one on quiet ground, makes none), his punch (the engine's blow, from the world that teaches noise),
 *     a struck or fired sounding thing (castPlay.types.ts SoundPost: its own noise at its place, never his punch's),
 *   - the stage's drop traps (dropTrap.ts), which beat what they come down beside by the kit's 'trap' way.
 * A blow, a stomp or a trap is tried on the kit (`beat`); what it does is the animal's data. Nothing here is a stage's: no ids, no
 * seeds, no positions. Pure but for the animals it writes back to (the fields the art already reads); no canvas, no sounds.
 */
import type { CastData, CastEvent, SoundPost, TrapPost } from './castPlay.types.ts';
import { TRAP, handleBox, limbGone, newTrap, scares, shake, stepTrap, type TrapState } from './dropTrap.ts';
import { bellNoise, landingNoise, newFall, stepFall, type Sound } from './heroNoise.ts';
import { DROWSY, GONE_AFTER, beat, coolOf, foodChain, hear, hurt, landed, newPredator, reachBox, sparedPass, stepPredator, tellOf, touches, FLEE_OFF } from './predators/core.ts';
import { castDef } from './predators/registry.ts';
import { underWant } from './predators/ways.ts';
import { lureGates, stepLures, type LurePost } from './predators/lure.ts';
import { hearRail, newRail, railHurt, railY, resetRail, stepRail } from './predators/rail.ts';
import { TAUGHT } from './predators/roster.ts';
import type { Box, PredatorDef, PredatorState, Prey, Scene, Way } from './predators/types.ts';
import { STILLNESS, calm, inCover, isStill, moving, newStill, stepStill, type Cover } from './stillness.ts';
import { SNAG_PERCH } from './sweepPose.ts';
import { foeMid } from './watchReach.ts';
import type { Enemy, Platform } from './types.ts';
import type { StageClock } from './clock.ts';
import type { Zone } from './zones.ts';

/** how a chased-off animal is shown leaving, on top of the kit's own run: it lifts a little, then glides out and down to a lower tree */
export const GLIDE = { far: 170, lift: 30, drop: 150 } as const;

/** what the cast reads of Pokey on a step */
export interface CastHero {
  x: number;
  /** his feet */
  y: number;
  vx: number;
  vy: number;
  facing: 1 | -1;
  grounded: boolean;
  /** holding a vine or a rope */
  holding: boolean;
  /** hanging from a rope (holding it): his creep along it is moving (stillness.ts moving) */
  hanging?: boolean;
  /** inside a lit light's ring (zones.ts litRing): seen at any height ('lit = seen', predators/core.ts upOf) */
  lit?: boolean;
  /** the vine he holds, by id (a mossy liana is cover: stillness.ts Cover.rope) */
  rope?: number;
  /** the ground he stands on is quiet (Platform.quiet: moss): a landing on it makes no noise (heroNoise.ts landingNoise) */
  quiet?: boolean;
}

export interface CastMember {
  e: Enemy;
  def: PredatorDef;
  s: PredatorState;
  /** how far its body's middle sits over its ground (px): the kit stands it on the ground, the art draws it from its middle */
  foot: number;
  /** it has left for good (chased off, knocked off its branch): counted once */
  cleared: boolean;
  /** how it was laid (newPredator's own row): what a tangle puts it back to (tangled) */
  born: Parameters<typeof newPredator>[1];
}

/** what happened on a step, for the engine's sounds, sparks and counts. One record, reused: read it before the next step */
export interface CastStep {
  noticed: Enemy[];
  told: Enemy[];
  struck: Enemy[];
  /** a sweeper whose act began on its free pass (core.ts sparedPass): it dives and pulls up short, no box hurts (once an act) */
  spared: Enemy[];
  /** the boxes that hurt this step, each with its animal, and what its catch does (PredatorDef.catch: ENG-35G's 'tangle'; absent, the hurt) */
  hurts: Array<{ e: Enemy; box: Box; catch?: 'tangle' }>;
  /** animals that just left for good */
  cleared: Enemy[];
  /** traps that came down this step */
  fell: TrapPost[];
  /** animals beaten by his stillness this step with him inside their strike's reach (a boa's rear he froze in): the freeze moment
   *  (engine.ts plays its slow motion; ENG-19a NEW 4, 1-9.md). On a stage that teaches the freeze (CastData.teachStill) its first one
   *  wherever he stands. Never a sweeper: its pass is beaten by stillness at its end, far off */
  froze: Enemy[];
  /** a hard landing's noise (null: he did not land, or landed softly or on quiet ground) */
  landed: Sound | null;
  /** every noise the cast heard this step, in the order made (the one channel: his landing, his punch, a sounding thing), and how many
   *  sleepers they woke */
  heard: Sound[];
  woke: number;
}

/** a sweeper's phases with its eye out over its stretch (CastPlay.eyeOut) */
const EYE_OUT: ReadonlySet<PredatorState['phase']> = new Set(['hunt', 'tell', 'act', 'recover']);

const PHASE_STATE: Record<PredatorState['phase'], string> = {
  rest: 'patrol', hunt: 'alert', tell: 'rear', act: 'strike', recover: 'recover', stunned: 'recover', flee: 'patrol', gone: 'patrol', calm: 'calm',
};

export class CastPlay {
  readonly members: CastMember[] = [];
  readonly traps: TrapState[];
  private still = newStill();
  private fall = newFall();
  private readonly covers: readonly Cover[];
  /** the stage's ground, for a glide that leaves along it (sync) */
  private readonly ground: readonly Platform[];
  /** his landings are heard here: only from the world that teaches it (the move ladder) */
  private readonly loud: boolean;
  /** his punch is heard here: only from the world that teaches noise (roster.ts TAUGHT.noise; before it a blow is silent, as a landing is
   *  before TAUGHT.landing: nothing wakes to a mechanic nobody has taught) */
  private readonly punchLoud: boolean;
  /** the stage's sounding things (castPlay.types.ts SoundPost) */
  readonly sounds: readonly SoundPost[];
  /** the events made since the last step (take()): the step hears them, in order, after his landing */
  private made: CastEvent[] = [];
  /** the stones rung since the last step, and where (ring) */
  private rung: Array<{ i: number; x: number }> = [];
  /** who each stone's last ring called (hums) */
  private readonly called = new Map<number, Array<{ s: PredatorState }>>();
  /** the stage's lure targets (predators/lure.ts) */
  private readonly lures: readonly LurePost[];
  /** each lure target's gate this step (predators/lure.ts lureGates: a zone post opens on its zone's cloud) */
  private readonly gates: (t: number) => readonly boolean[];
  /** the stage teaches the freeze, and its first one has not come yet (CastData.teachStill: the first is the moment wherever he stands) */
  private teachStill: boolean;
  private readonly out: CastStep = { noticed: [], told: [], struck: [], spared: [], hurts: [], cleared: [], fell: [], froze: [], landed: null, heard: [], woke: 0 };
  private readonly prey: Prey = { x: 0, y: 0, facing: 1, still: false, covered: false };
  private readonly scene: Scene = { t: 0, dt: 0, hero: this.prey, easy: false };

  /**
   * `enemies`: the stage's animals as the engine holds them; each of a kind the cast names (and the kit knows, as it plays in this
   * `world`) gets its kit state, on the ground under it. The rest are left to the engine.
   */
  constructor(data: CastData, enemies: Enemy[], platforms: readonly Platform[], world: number, covers: readonly Cover[] = [], zones: readonly Zone[] = []) {
    this.covers = covers;
    this.ground = platforms;
    this.loud = data.landing ?? TAUGHT.landing <= world;
    this.punchLoud = TAUGHT.noise <= world;
    this.lures = data.lures ?? [];
    this.gates = lureGates(this.lures, zones);
    this.sounds = (data.sounds ?? []).filter((p) => Number.isFinite(p.x) && Number.isFinite(p.y));
    this.teachStill = !!data.teachStill;
    this.traps = data.traps.filter((p) => Number.isFinite(p.x) && Number.isFinite(p.loadX)).map(newTrap);
    for (const e of enemies) {
      const kind = data.kinds.includes(e.type) ? castDef(e.type, world) : undefined;
      if (!kind || e.defeated) continue;
      // (an animal laid on a stage clock keeps it: the kind run on the beat, by the animal's data, never by its kind; the lead's 11-15 rule)
      // (a kind the stage plays with the tangle catch, CastData.tangle: hush.ts)
      // (an animal laid under a want is helped, never beaten: its want is the one way that ends it, ways.ts underWant)
      const def: PredatorDef = { ...(e.kitWant ? underWant(kind) : kind), ...(e.kitBeat ? { onBeat: true } : {}), ...(data.tangle?.includes(kind.kind) ? { catch: 'tangle' as const } : {}) };
      // (a roof-rail hunter's ground is its rail: its head is on it, at the rail's y for its x, predators/rail.ts)
      const rail = def.rail && e.kitRail?.length ? e.kitRail : undefined;
      const ground = rail ? railY(rail, e.x) : groundUnder(platforms, e);
      // (a perched sweeper sits on its snag's branch, SNAG_PERCH over the ground under it: its body's post; 1-7 beat 12)
      const perched = !!e.kitPerch && def.habit === 'sweep';
      // (the one piece of floor under it: where a bell's call may walk it, past its round, core.ts drawn)
      const fl = platforms.find((p) => p.x <= e.x && p.x + p.width >= e.x && Math.abs(p.y - ground) < 1);
      const born: CastMember['born'] = { x: e.x, y: perched ? ground - SNAG_PERCH : ground, minX: e.patrolMinX, maxX: e.patrolMaxX, ...(fl && !perched ? { floorMinX: fl.x, floorMaxX: fl.x + fl.width } : {}), facing: e.facing, asleep: !!e.asleep, cool: e.kitCool, free: e.kitFree, ...(perched ? { perched } : {}), ...(e.kitPasses !== undefined ? { passes: e.kitPasses } : {}), ...(e.kitGlance !== undefined ? { glance: e.kitGlance } : {}) };
      const s = newPredator(def, born);
      if (rail) s.rail = newRail({ minX: e.patrolMinX, maxX: e.patrolMaxX, rail });
      e.kit = s;
      const m: CastMember = { e, def, s, foot: ground - e.y, cleared: false, born };
      this.members.push(m);
      this.sync(m, 0, 0, false);
    }
  }

  /** the cast's sweepers (World 1's eagle): drawn from their kit state (sweepPose.ts), not as an animal on the ground */
  get sweepers(): CastMember[] {
    return this.members.filter((m) => m.def.habit === 'sweep');
  }

  /** is a sweeper's eye out (its pass called and crossing, its dive, its climb back: sweepPose.ts draws its gaze or it), not perched
   *  between passes, leaving or gone? The engine keeps the freeze's slow motion off while one is (ENG-19a NEW 4) */
  eyeOut(): boolean {
    return this.members.some((m) => m.def.habit === 'sweep' && EYE_OUT.has(m.s.phase));
  }

  /** is this a sweeper's free pass now (core.ts sparedPass)? For the art: its dive pulls up short */
  spares(m: CastMember, easy: boolean): boolean {
    return sparedPass(m.def, m.s, easy);
  }

  /** the cast's roof-rail hunters (predators/rail.ts): drawn on their rail (railArt.ts), not as an animal on the ground */
  get railers(): CastMember[] {
    return this.members.filter((m) => !!m.s.rail);
  }

  /** is he hidden-still right now (the calm has come all the way in)? For the art */
  isStill(easy: boolean): boolean {
    return isStill(this.still, STILLNESS[easy ? 'easy' : 'normal']);
  }

  /**
   * The moss coming over him, 0..1 (stillness.ts calm): how far the calm has come in while he is IN cover, 0 anywhere else (a still
   * sloth on bare bark gets no tint: it would say 'hidden' where the eagle sees him, 1-7 beat 5). For the art and the calm sound
   */
  calmNow(easy: boolean): number {
    return this.prey.covered ? calm(this.still, STILLNESS[easy ? 'easy' : 'normal']) : 0;
  }

  /** one fixed step of the whole cast. `t`: game time; `clock`: the stage's clock, read for each animal that keeps one (Enemy.kitBeat) */
  step(hero: CastHero, dt: number, t: number, easy: boolean, clock?: Pick<StageClock, 'read'>): CastStep {
    const o = this.out;
    o.noticed.length = o.told.length = o.struck.length = o.spared.length = o.hurts.length = o.cleared.length = o.fell.length = o.froze.length = o.heard.length = 0;
    o.landed = null;
    o.woke = 0;
    // (the setting, before anything is heard: a roof-rail hunter hears less far on Easy, predators/rail.ts hearRail)
    this.scene.easy = easy;
    const set = STILLNESS[easy ? 'easy' : 'normal'];
    stepStill(this.still, hero, dt, set);
    const prey = this.prey;
    prey.x = hero.x;
    prey.y = hero.y;
    prey.facing = hero.facing;
    prey.still = isStill(this.still, set);
    // (what a glance sees: him moving on this frame, a step, a hop, a climb; stillness.ts moving, the line the hold is broken by)
    prey.moving = moving(hero, set);
    prey.covered = inCover(this.covers, hero);
    // (hanging from a rope over it: a kind with a leap answers him with it, predators/core.ts startTell; ENG-PROWL)
    prey.hanging = !!hero.hanging;
    // (inside a lit light's ring: seen at any height, 'lit = seen', 3-2.md NEW 1)
    prey.lit = !!hero.lit;

    // his landing: how far he fell says how far it carries; a soft one makes no noise at all, nor one on quiet ground (moss), and none
    // does before the world that teaches quiet feet (roster.ts TAUGHT.landing)
    const fell = stepFall(this.fall, hero);
    if (fell !== null && this.loud) {
      const n = landingNoise(hero.x, hero.y, t, fell, hero);
      if (n) {
        o.landed = n;
        this.hearAll(n);
      }
    }
    // then every other noise made since the last step, on the same channel and in the order made (his punch, a sounding thing)
    if (this.made.length) {
      const made = this.made;
      this.made = [];
      for (const e of made) this.reach(e);
    }
    // (who each ring just called: drawn to the stone's own spot)
    for (const r of this.rung) this.called.set(r.i, this.members.filter((m) => m.s.drawn && m.s.goalX === r.x));
    this.rung.length = 0;

    // the traps: one that comes down chases off what stands beside it
    for (const tr of this.traps) {
      if (!stepTrap(tr, dt)) continue;
      o.fell.push(tr.post);
      // (chased off must read as fleeing: it leaves AWAY from him, whichever side of the load it stood, never past him)
      for (const m of this.members) if (scares(tr.post, m.s.x, m.s.y)) beat(m.def, m.s, 'trap', t, hero.x);
    }

    const sc = this.scene;
    sc.t = t;
    sc.dt = dt;
    sc.easy = easy;
    foodChain(this.members, t);
    if (this.lures.length) stepLures(this.members, this.lures, t, this.gates(t));
    for (const m of this.members) {
      if (m.s.phase !== 'gone') {
        // (an animal on a stage clock reads it each step; one with none has no beat. Before ENG-25 no animal was handed a clock, so an
        // onBeat kind in play never told nor acted: the beat was proven only on the kit's own fixtures, predators/fixtures.ts)
        const kb = m.e.kitBeat;
        sc.beat = kb && clock ? clock.read(kb.clock, kb.shift ?? 0) : undefined;
        const ev = m.s.rail ? stepRail(m.def, m.s, sc, this.lures) : stepPredator(m.def, m.s, sc);
        if (ev.notice) o.noticed.push(m.e);
        if (ev.tell) o.told.push(m.e);
        if (ev.beaten === 'still' && m.def.habit !== 'sweep' && (this.teachStill || touches(reachBox(m.def, m.s), hero))) {
          o.froze.push(m.e);
          this.teachStill = false;
        }
        // (a sweeper's free pass: the dive comes, and pulls up short of him; no box hurts. watcher.ts freeFirst, in the kit)
        const spare = sparedPass(m.def, m.s, easy);
        if (ev.act) (spare ? o.spared : o.struck).push(m.e);
        const box = spare ? null : m.s.rail ? railHurt(m.def, m.s) : hurt(m.def, m.s);
        if (box) o.hurts.push({ e: m.e, box, ...(m.def.catch ? { catch: m.def.catch } : {}) });
      }
      if (!m.cleared && (m.s.leaving || m.s.phase === 'gone')) {
        m.cleared = true;
        o.cleared.push(m.e);
      }
      this.sync(m, t, dt, easy);
    }
    return o;
  }

  /** one event reaches every animal of the cast, by its way (a noise: hearAll) */
  private reach(e: CastEvent): void {
    switch (e.way) {
      case 'noise':
        this.hearAll(e);
        return;
    }
  }

  /** one noise reaches every animal of the cast (core.ts hear: a sleeper in reach wakes, a hunter is drawn or comes looking) */
  private hearAll(n: Sound): void {
    const o = this.out;
    o.heard.push(n);
    for (const m of this.members) if ((m.s.rail ? hearRail(m.def, m.s, n, this.scene.easy) : hear(m.def, m.s, n)) === 'woke') o.woke++;
  }

  /**
   * THE CHANNEL's way in (ENG-NOISE): an event the engine or the stage makes off the cast's own step, `{ way, x, y, r }` (castPlay.types.ts
   * CastEvent). Heard on the next step, after his landing, in the order made. A noise: his punch (engine.ts at the end of a blow) is dropped
   * before the world that teaches noise (TAUGHT.noise); a sounding thing (ring); his landing comes in through the step itself (it reads his
   * fall and the ground)
   */
  take(e: CastEvent): void {
    if (e.way === 'noise' && ((e.from === 'punch' && !this.punchLoud) || (e.from === 'landing' && !this.loud))) return;
    this.made.push(e);
  }

  /** a noise into the channel: take() as the noise way */
  noise(n: Sound): void {
    this.take({ way: 'noise', ...n });
  }

  /** the first sounding thing a blow's box reaches (its index in `sounds`), or -1 */
  soundAt(box: Box): number {
    for (let i = 0; i < this.sounds.length; i++) {
      const p = this.sounds[i];
      if (box.x < p.x + p.w / 2 && box.x + box.w > p.x - p.w / 2 && box.y < p.y && box.y + box.h > p.y - p.h) return i;
    }
    return -1;
  }

  /** sounding thing `i` makes its noise at its place now (a blow landed on it, or the stage fired it): the noise made, or null */
  ring(i: number, t: number): Sound | null {
    const p = this.sounds[i];
    if (!p || this.hums(i)) return null;
    const n = bellNoise(p.x, p.y, t);
    this.noise(n);
    this.rung.push({ i, x: n.x });
    return n;
  }

  /**
   * ONE RING PER CALL (3-3.md NEW 1 (a)): a stone once rung hums, and cannot ring again until every animal its ring called is off the
   * call: no longer drawn, and back on its round at rest, or gone. (A bell heard again resets a drawn animal's look, core.ts hear, so a
   * stone rung every few seconds would hold its animal under it for good and the timing would vanish.)
   */
  hums(i: number): boolean {
    return (this.called.get(i) ?? []).some((m) => m.s.drawn || (m.s.phase !== 'rest' && m.s.phase !== 'gone'));
  }

  /** how this animal's catch plays (PredatorDef.catch): 'tangle' (hush.ts), or undefined (its act hurts as every act does) */
  catchOf(e: Enemy): PredatorDef['catch'] {
    return this.members.find((q) => q.e === e)?.def.catch;
  }

  /**
   * THE TANGLE'S HOOK (hush.ts, ENG-35G; a tangle kind's own reset, ENG-35H): he was caught by a tangle and goes back to his last lantern.
   * Every member whose catch is the tangle is put back as it was laid, at its post and at rest (the hunter reset), and the rest stand down
   * as at any put-back (calm). The engine calls it once a catch, before he is put back
   */
  tangled(easy: boolean): void {
    for (const m of this.members) {
      if (m.def.catch !== 'tangle' || m.s.phase === 'gone') continue;
      Object.assign(m.s, newPredator(m.def, m.born));
      // (a roof-rail hunter's own reset too: asleep on its loop, its tip up, no search, a full beat before it may tell; predators/rail.ts)
      if (m.s.rail) resetRail(m.def, m.s, easy);
      this.sync(m, 0, 0, false);
    }
    this.calm(easy);
  }

  /** the cast member for an animal (the want kit reads and calms the one laid under its want: wantPlay.ts) */
  member(e: Enemy): CastMember | undefined {
    return this.members.find((q) => q.e === e);
  }

  /** this animal's act just took a heart (the engine's hurt): one act, one heart, it pulls up (core.ts landed) */
  struck(e: Enemy): void {
    const m = this.members.find((q) => q.e === e);
    if (m) landed(m.s);
  }

  /** try a way on an animal of the cast (a punch, a kick, a stomp), from where he stands. True when it worked */
  beat(e: Enemy, way: Way, t: number, fromX: number): boolean {
    const m = this.members.find((q) => q.e === e);
    return !!m && beat(m.def, m.s, way, t, fromX);
  }

  /**
   * Something let fall came down at (x, y) as a drop-trap load does (a fruit cluster pushed free in a vine field: fieldPlay.ts): every
   * animal it would scare (dropTrap.ts scares: within TRAP.scare across, TRAP.tall up or down) is chased off, away from him. How many.
   */
  loadLands(x: number, y: number, t: number, heroX: number): number {
    let n = 0;
    for (const m of this.members) if (Math.abs(m.s.x - x) <= TRAP.scare && Math.abs(m.s.y - y) <= TRAP.tall && beat(m.def, m.s, 'trap', t, heroX)) n++;
    return n;
  }

  /** a creaky limb has given way (engine.ts): the 'limb' trap it is the load of, if any, falls now (returned) */
  limbGone(platformId: number): TrapPost | null {
    for (const tr of this.traps) if (tr.post.limb === platformId && limbGone(tr)) return tr.post;
    return null;
  }

  /** a blow's box against the traps' handles: the first set trap it lands on is let go (returned) */
  strike(box: Box): TrapPost | null {
    for (const tr of this.traps) {
      if (tr.phase !== 'set' || tr.post.kind === 'limb') continue;
      const h = handleBox(tr.post);
      if (box.x < h.x + h.w && box.x + box.w > h.x && box.y < h.y + h.h && box.y + box.h > h.y && shake(tr)) return tr.post;
    }
    return null;
  }

  /** is there a set trap's handle within a blow's reach of him? (for the pad's hint, as an animal or a cage is) */
  handleNear(x: number, y: number, reach = 70): boolean {
    return this.traps.some((tr) => tr.phase === 'set' && tr.post.kind !== 'limb' && Math.abs(tr.post.x - x) <= reach + TRAP.handle.w / 2 && Math.abs(tr.post.y - y) <= TRAP.handle.high);
  }

  /**
   * He is back at a flag: his stillness and his fall start over, and whatever was after him goes back to its business with a full
   * beat before it may tell again. What is gone stays gone; a sprung trap stays sprung.
   */
  calm(easy: boolean): void {
    this.still = newStill();
    this.fall = newFall();
    this.made = [];
    for (const m of this.members) {
      const s = m.s;
      // (a calmed one stays calmed through a put-back: the want kit's calm is for good)
      if (s.phase === 'gone' || s.phase === 'flee' || s.phase === 'stunned' || s.phase === 'calm' || s.asleep) continue;
      s.phase = 'rest';
      s.t = 0;
      s.drawn = false;
      s.lost = 0;
      s.cool = Math.max(s.cool, coolOf(m.def, easy, s.ownCool));
      // (its glance stands down too: its head stays away past the calm, so the first thing after a flag is its warned pass, never a
      //  glance inside the calm; ENG-WATCH, eagleKit.test.ts "back at a flag")
      if (s.gl) Object.assign(s.gl, { phase: 'away', t: 0, dur: s.cool + (m.def.warn ?? 0) + 1, re: false });
    }
  }

  /** write the kit's state onto the animal the art and the blows read */
  private sync(m: CastMember, t: number, dt: number, easy: boolean): void {
    const { e, s, def } = m;
    const wasAsleep = e.state === 'sleep';
    e.x = s.x;
    e.y = s.y - m.foot;
    e.groundY = e.y;
    e.facing = s.facing;
    e.asleep = s.asleep;
    // (held by its want, wants/core.ts: 'held' for the art, while it is not acting: the pangolin mum's sniff, ENG-39B pangolinArt.ts)
    e.state = s.asleep ? 'sleep' : s.held && s.phase !== 'act' && s.phase !== 'calm' ? 'held' : PHASE_STATE[s.phase];
    e.stateT = s.t;
    e.isAttacking = s.phase === 'tell' || s.phase === 'act';
    e.telegraphTimer = s.phase === 'tell' ? Math.max(0, tellOf(def, easy) - s.t) : 0;
    e.stagger = s.phase === 'stunned' ? Math.max(0.01, s.stunUntil - t) : 0;
    e.wakeT = wasAsleep && !s.asleep ? DROWSY : Math.max(0, (e.wakeT ?? 0) - dt);
    if (s.leaving && s.phase !== 'gone') {
      const u = Math.min(1, s.t / GONE_AFTER);
      e.glide = u;
      // (it is leaving, not waking: the drowsy head is never shown on a glide)
      e.wakeT = 0;
      e.x += s.facing * GLIDE.far * u * u;
      e.y += GLIDE.drop * u * u - GLIDE.lift * Math.sin(Math.PI * Math.min(1, u * 2));
      // (down to the ground under it and away along it, never into it: an animal chased off on the flat floor (1-5's den) glided 150 px
      //  down into the soil; off a branch's end it still drops to what is below, B15 stills 11-13)
      const floor = groundUnder(this.ground, { x: foeMid(e), y: s.y - 4, height: 0 });
      e.y = Math.min(e.y, floor - m.foot);
    } else if (s.phase === 'flee' && (s.x > s.maxX || s.x < s.minX)) {
      // (an immobile animal's flee past its ground's end, core.ts slideOff: it drops off that end and fades, the leaving glide's look,
      //  and comes back the same way; ENG-19c, 1-9's "it slides off!")
      const u = Math.min(1, (s.x > s.maxX ? s.x - s.maxX : s.minX - s.x) / FLEE_OFF);
      e.glide = u;
      e.wakeT = 0;
      e.y += GLIDE.drop * u * u;
      const floor = groundUnder(this.ground, { x: foeMid(e), y: s.y - 4, height: 0 });
      e.y = Math.min(e.y, floor - m.foot);
    } else if (e.glide) e.glide = 0;
    if (s.phase === 'gone' && !e.defeated) {
      // out of the stage on its own: no knock-out, nothing to draw
      e.defeated = true;
      e.koTimer = 1;
      e.koLife = 0;
      e.koVx = 0;
      e.koVy = 0;
    }
  }
}

/** the top of the ground under an animal: the nearest surface at or below its middle that it stands over */
export function groundUnder(platforms: readonly Platform[], e: { x: number; y: number; height: number }): number {
  let best = Infinity;
  for (const p of platforms) {
    if (p.x > e.x || p.x + p.width < e.x || p.y < e.y - 2) continue;
    if (p.y < best) best = p.y;
  }
  return Number.isFinite(best) ? best : e.y + e.height / 2;
}
