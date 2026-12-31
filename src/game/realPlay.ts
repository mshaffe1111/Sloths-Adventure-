/**
 * realPlay — the real game engine (engine.ts), run one 30 fps frame at a time with no screen, for the tests that must know what the
 * game itself lets Pokey do rather than what a model of it says (the level check, levelCheck.ts, works from a reach model). The stage is
 * built exactly as the game builds it (generateStage with the layout roll), every frame is the engine's own update, and the controls are
 * the pad's: left, right, up, down, jump (held) and punch.
 *
 * The harness only adds two things a player cannot do, both of them shortcuts that change no rule: it can stand Pokey anywhere he could
 * walk to (`stand`, `hang`, `climb`) and it keeps him from being hurt (a rock or a dive costs time, never the way on). A fall into the
 * water, the mist or a pit is noted (`died`) and ends the move instead of sending him back to a flag.
 */
import { InputEngine } from './inputEngine.ts';
import { headlessCanvas } from './headlessDom.ts';
import { GameEngine } from './engine.ts';
import { helpLineOnScreen } from './helpLadder.ts';
import { guideShown } from './guideShown.ts';
import { engineGuideLine } from './dotLines.ts';
import { helpAllows, type DotHelp } from './dotGuideHelp.ts';
import type { GuideOpts } from './engine.ts';
import { generateAllLevels } from './worldsData.ts';
import { EXTRA_STAGES } from './extraStages.ts';
import { KIT_STAGE_ID, kitStageConfig } from './kitStage.ts';
import { FEEL_PAIR_ID, feelPairConfig } from './feelPairStage.ts';
import { setLayoutVariant } from './stageGenerator.ts';
import { blockBeside, newAirDrive, swingClockAt, swingSetup, vineAmp, vineAngle, vineOmega, WALL_H } from './physics.ts';
import { newGlide } from './glide.ts';
import type { GeneratedStage } from './stageGenerator.ts';
import type { Collectible, InputState, LevelConfig, Platform, PlayerState, Rope, Vine } from './types.ts';

export const DT = 1 / 30;
/** so long he may fall on after a lost life before the play is stopped (s; some tests watch a fall for 20): RealPlay.fell */
export const FELL_ON = 30;

/** what the thumbs are doing this frame */
export interface Pad {
  left?: boolean;
  right?: boolean;
  /** up on its own (climbing a trunk); a jump presses up too, as the touch flick and the keys do */
  up?: boolean;
  down?: boolean;
  /** jump is held */
  jump?: boolean;
  /** a new jump press this frame (it is held too) */
  press?: boolean;
  punch?: boolean;
  /** a kick this frame: the way a touch flick throws it (-1 left, 1 right), or 0 as a key or button does (the way he steers or faces) */
  kick?: -1 | 0 | 1;
  /** the hold key held (Meeca's stage carves while it is) */
  hold?: boolean;
  /** a finger traced this far round a circle this frame (radians: Meeca's carving, circleTrace.ts) */
  circle?: number;
  /** a finger held still on the glass (Meeca's carving, after a few tries: meecaPlay.ts HOLD_AFTER_TRIES) */
  touchHold?: boolean;
  /** tries at the carving (a still tap or hold at the trunk, as the touch controls report them) */
  carveTry?: number;
}

/**
 * Jump is held this frame: the phone's touch layer's rule, one helper for both drivers (FakeInput and the game's InputEngine) so they never
 * drift apart. On the glass only a flick (touchGestures.ts jumpPress -> InputEngine.triggerTouchUp) holds Jump, so a hold BEGINS only with
 * a press; a hold kept on from an earlier press carries on; a hold that starts with no press holds nothing (a thumb that lands mid-fall
 * opens no leaf: "Flick up, keep your thumb on the glass"). `kept`: Jump was held the frame before (ENG-WIND job 2: FakeInput granted that
 * press-less hold, so castBots credited a leaf no phone opens)
 */
export const jumpHold = (kept: boolean, pad: Pick<Pad, 'press' | 'jump'>): boolean => !!pad.press || (kept && !!pad.jump);

/** the pad, with the real input's jump buffer: a press waits 0.16 s to be used (inputEngine.ts) */
class FakeInput {
  state: InputState = {
    left: false, right: false, up: false, down: false, jumpPressed: false, jumpHeld: false, punchPressed: false, kickPressed: false,
    kickDir: 0, megaPunchPressed: false, layerSwitchPressed: false, touchJoystickAngle: null, touchJoystickMagnitude: 0,
  };
  source: 'keys' | 'pad' | 'gesture' = 'keys';
  airJumpReady = false;
  kickNear = true;
  onVine = false;
  megaReady = true;
  onFocusLost = null;
  jumpBuffer = 0;
  punchBuffer = 0;
  kickBuffer = 0;
  /**
   * as InputEngine.moves: every fresh input counted (inputEngine.ts fresh(): a jump flick, a punch or kick, a new direction (the gesture
   * layer sends a move only when the direction changes, touchGestures.ts setDir), a duck or climb starting or ending, a hold or a still
   * finger put down). The engine ends the steer pause after a put-back or a respawn at the first one (engine.ts inputGrace, graceMoves);
   * with no count here the pause always ran its whole 0.35 s, so a hop pressed inside it went straight up (ENG-16F, graceFresh.test.ts)
   */
  moves = 0;
  /** the pad of the frame before (what a fresh input is told from) */
  last = { dir: 0, down: false, up: false, hold: false, touchHold: false };
  /** as InputEngine's owned thumbs and a carved picture's way (takeThumbs, pictureWay): the way held is the way */
  thumbs: unknown = null;
  onNet = false;
  takeThumbs(r: unknown) { if (r !== this.thumbs) { this.clearAll(); this.thumbs = r; } }
  pictureTap() { const q = this.state.punchPressed; this.state.punchPressed = false; this.punchBuffer = 0; return q; }
  pictureWay() { const s = this.state; return s.left ? 'left' : s.right ? 'right' : s.up ? 'up' : s.down ? 'down' : null; }
  /** as InputEngine.dropPresses: the engine drops a press latched while it held the world (a respawn, a resume, an entrance's end) */
  dropPresses() {
    this.state.jumpPressed = false;
    this.state.punchPressed = false;
    this.state.kickPressed = false;
    this.state.megaPunchPressed = false;
    this.jumpBuffer = 0;
    this.punchBuffer = 0;
    this.kickBuffer = 0;
  }
  /** (ENG-W5G) a flick the engine kept and makes now (lookAlong.ts keeps): this input's bare press */
  triggerTouchUp() { this.state.jumpPressed = true; this.jumpBuffer = 0.16; }
  releaseTouchUp() {}
  update(dt: number) {
    if (this.jumpBuffer > 0) {
      this.jumpBuffer -= dt;
      if (this.jumpBuffer <= 0) this.state.jumpPressed = false;
    } else this.state.jumpPressed = false;
    if (this.punchBuffer > 0) {
      this.punchBuffer -= dt;
      if (this.punchBuffer <= 0) this.state.punchPressed = false;
    } else this.state.punchPressed = false;
    if (this.kickBuffer > 0) {
      this.kickBuffer -= dt;
      if (this.kickBuffer <= 0) this.state.kickPressed = false;
    } else this.state.kickPressed = false;
    this.state.megaPunchPressed = false;
    this.state.layerSwitchPressed = false;
  }
  triggerHaptic() {}
  clearAll() {
    Object.assign(this.state, { left: false, right: false, up: false, down: false, jumpPressed: false, jumpHeld: false, punchPressed: false });
    this.jumpBuffer = 0;
    this.punchBuffer = 0;
    this.kickBuffer = 0;
    this.state.kickPressed = false;
    this.state.kickDir = 0;
  }
}

const levels = generateAllLevels();
/** TEST-ONLY: a fixture stage's config by its id (a stage that is no stage of the game, e.g. gen2/toyTower.ts), found by levelConfig
 *  while `fn` runs, so the bots (tools/inspect) can be flown on it by id. A fixture never stands in for a stage of the game */
const fixtures = new Map<string, LevelConfig>();
export function withFixtureConfig<T>(cfg: LevelConfig, fn: () => T): T {
  if (levels.some((l) => l.id === cfg.id)) throw new Error(`withFixtureConfig: ${cfg.id} is a stage of the game`);
  fixtures.set(cfg.id, cfg);
  try { return fn(); } finally { fixtures.delete(cfg.id); }
}
/** TEST-ONLY: the same for a whole test file (its own process), for a toy its tests name by id over and over (w5FindHarness.ts) */
export function plantConfig(cfg: LevelConfig): void {
  if (levels.some((l) => l.id === cfg.id)) throw new Error(`plantConfig: ${cfg.id} is a stage of the game`);
  fixtures.set(cfg.id, cfg);
}
export const levelConfig = (id: string): LevelConfig => {
  // (the extra stages, 4-D and 5-M, are only in the list in a browser: extraStages.ts)
  const c = fixtures.get(id) ?? levels.find((l) => l.id === id) ?? EXTRA_STAGES.map((e) => e.config()).find((l) => l.id === id) ?? (id === KIT_STAGE_ID ? kitStageConfig() : id === FEEL_PAIR_ID ? feelPairConfig() ?? undefined : undefined);
  if (!c) throw new Error(`no stage ${id}`);
  return { ...c, unlocked: true };
};

/** the engine's private parts this harness reads and sets (a test seam: the names are the engine's own) */
type Engine = Record<string, any>;

/** engine work that only paints, sounds or explains: skipped (it changes nothing Pokey can do) */
const COSMETIC = [
  'updateCamera', 'updateSound', 'markWayDodge', 'lessonTick', 'watchForStuck', 'recordPokey', 'spawnSparkBurst', 'spawnJumpDust',
  'spawnDoubleJumpBurst', 'spawnDebrisBurst', 'spawnWaterSplash', 'spawnKickHitBurst', 'spawnClawHitSparks', 'spawnEagleFeatherBurst',
  'addFloatingText',
];

export class RealPlay {
  readonly e: Engine;
  readonly input = new FakeInput();
  readonly stage: GeneratedStage;
  /** a fall into the water, the mist or a pit happened since the last stand/hang */
  died = false;
  /**
   * where and when he lost that life. In the game he is set back at once; here nothing sets him back, and he would fall on for ever in silence (ENG-BOTS2, 12-27: a child's play "fell for six minutes", and I took
   * it for the game's doing). So a play in which he is still falling or sinking FELL_ON seconds later throws, and says FELL; whoever has put him somewhere else goes on. A test of what comes after a lost life takes the game's own: `delete sim.e.loseLife`
   */
  fell: { reason: string; x: number; y: number; t: number; /** and the last moment he was still falling (s) */ last: number } | null = null;
  /** every line Dot said (the stage hints and the World 4 tips), in order, with where he was */
  readonly said: Array<{ text: string; x: number; y: number; t: number; o?: GuideOpts; s?: number }> = [];
  /** every line the engine said had passed (taken down, up or waiting: StageHint.passX, a scene walked away from), in order */
  readonly passed: Array<{ text: string; t: number }> = [];
  /** keep him from being hurt (default) */
  safe = true;

  /** (`cfg`: the stage's config with a test's own change, e.g. a fixture's travel; unset is the game's) */
  constructor(readonly id: string, readonly seed: number, cfg: LevelConfig = levelConfig(id)) {
    setLayoutVariant(seed);
    const noop = () => {};
    const e = new GameEngine(headlessCanvas(), cfg, this.input as never, {
      onProgressUpdate: noop, onVictory: noop, onDefeat: noop, onGameOver: noop,
      // (a line whose moment has passed: noted, so the tests can take it down as Dot's guide does)
      onGuide: (text: string, _s: number, passed?: boolean) => {
        if (passed) this.passed.push({ text, t: this.e?.gameTime ?? 0 });
      },
    } as never) as unknown as Engine;
    setLayoutVariant(null);
    this.e = e;
    this.stage = e.currentStage;
    // (World 5's spiders crouch only in full view on the screen, w5Kit SPIDER5.edge: there the camera is play, not paint, and runs.
    //  So on a stage with a walking giant: it hears him only while some of it is in his view, and ahead of him it stands for him while
    //  none of it is, gait.ts KEEP_IN)
    // (nor on one with a speaker of a piece's, Flicker: he speaks only on the screen; ENG-W6LIGHTS)
    const voice = (e as unknown as { pieces?: ReadonlyArray<{ guideThings?: unknown }> }).pieces?.some((q) => q.guideThings);
    for (const m of COSMETIC) if (!(m === 'updateCamera' && (voice || e.w5 || e.mc || !!e.currentStage?.gaits?.length))) e[m] = noop;
    const guide = e.guide.bind(e);
    e.guide = (text: string, seconds: number, o?: GuideOpts) => {
      this.said.push({ text, x: e.player.x, y: e.player.y, t: e.gameTime, s: seconds, ...(o ? { o } : {}) });
      // (and what the line is, as the stage says: its own teach line, StageHint.teach)
      guide(text, seconds, o);
      // (no bubble here: a help ladder line counts as on screen at once, helpLadder.ts helpLineOnScreen; DotGuide.tsx reports it in play)
      helpLineOnScreen(text);
      // (and every line counts as shown at once: the stuck helper's told and World 5's hold hang off it, guideShown.ts)
      guideShown(text);
    };
    e.loseLife = (reason: string) => {
      // (the engine calls it every frame till he is set back: a call after a gap is another fall)
      if (!this.fell || e.gameTime - this.fell.last > 0.2 || e.gameTime < this.fell.t) this.fell = { reason, x: Math.round(e.player.x), y: Math.round(e.player.y), t: e.gameTime, last: e.gameTime };
      this.fell.last = e.gameTime;
      this.died = true;
    };
    // (1-1's help offer, R-165.62: there is no screen to show it on here, and the stage holds still until it is answered; a run that
    // reaches it without asking for it answers no, so play goes on. A test of the offer sets its own helpAsk, helpLadder11.test.ts)
    if ('helpAsk' in e) e.helpAsk = (_o: unknown, answer: (yes: boolean) => void) => answer(false);
    e.inputGrace = 0;
    // (each cast animal's own fields as the stage starts, for calmCast: its kit state, `kit`, is rebuilt, never copied)
    if (e.cast) this.castAtStart = (e.enemies as Array<Record<string, unknown>>).map((en) => [en, Object.fromEntries(Object.entries(en).filter(([k, v]) => k !== 'kit' && (v === null || typeof v !== 'object')))] as const);
  }

  /** THE FIRST-TIME LESSONS, as a brand-new save gets them: they are stubbed out here as cosmetic, so no test of a level could see one land. From here on they are asked as in the game, and each is
   *  noted as it comes, with where he was. (DIRECT-61: "Reach the shrine" came over the ten chairs of 7-3, and nothing saw it) */
  teaches(): Array<{ id: string; x: number; y: number; t: number }> {
    const e = this.e, got: Array<{ id: string; x: number; y: number; t: number }> = [];
    delete e.lessonTick; e.lessonSeen = new Set(); e.callbacks.onLesson = (id: string) => got.push({ id, x: e.player.x, y: e.player.y, t: e.gameTime });
    return got;
  }

  /** AN ENGINE THAT RUNS ALREADY, THE GAME'S OWN PAGE'S, in the hands of the tests (tools/perf/bossHands.ts): nothing of it is built, stubbed out or kept from being hurt; only the controls are this file's */
  static on(e: Engine): RealPlay {
    const input = new FakeInput(), r = Object.create(RealPlay.prototype) as RealPlay;
    Object.assign(r, { e, id: e.currentStage.config.id, seed: 1, input, stage: e.currentStage, died: false, fell: null, said: [], passed: [], safe: false, placed: false, jumpKept: false, real: null, castAtStart: [] });
    e.input = input;
    return r;
  }

  private castAtStart: ReadonlyArray<readonly [Record<string, unknown>, Record<string, unknown>]> = [];

  /**
   * The stage's cast (castPlay.ts) back as the stage starts it: every cast animal on its own post, at rest, nothing told or striking, as
   * the engine's startCast lays it. For a test whose trials stand him at one place after another on ONE sim (plainWalk's one-jump steps),
   * so an animal's tell or dive begun at one trial never lands in the next one, where he was never really moved from (R-165.328, VAR-19e:
   * the hunters' eagle saw him at the face inside its rounds, its dive followed him to the next face, by design, predator-kit.md "The dive
   * follows him"). An animal the stage has already taken out of its list stays out. No cast: nothing.
   */
  calmCast(): void {
    const e = this.e;
    if (!e.cast) return;
    for (const [en, at] of this.castAtStart) Object.assign(en, at);
    e.startCast();
  }

  get p(): PlayerState {
    return this.e.player;
  }
  get t(): number {
    return this.e.gameTime;
  }
  set t(v: number) {
    this.e.gameTime = v;
  }
  get platforms(): Platform[] {
    return this.e.platforms;
  }
  get vines(): Vine[] {
    return this.e.vines;
  }
  get ropes(): Rope[] {
    return this.e.ropes;
  }
  get collectibles(): Collectible[] {
    return this.e.collectibles;
  }
  /** World 4's run state (w4Play.ts), when the stage has one */
  get w4(): Engine | null {
    return this.e.w4;
  }
  /** the platform he is standing on (-1: none) */
  get standingOn(): number {
    return this.e.standingOnId;
  }

  /** clear everything a move leaves behind: the controls, the timers that carry over from one frame to the next, the leaf */
  private settle() {
    const e = this.e;
    const p = this.p;
    Object.assign(p, {
      vx: 0, vy: 0, climbing: false, isVineSwinging: false, hanging: false, ducking: false, jumpsLeft: 2, isDoubleJumping: false,
      punching: false, kicking: false, pushing: false, bounce: undefined, swim: undefined,
    });
    p.invincibleTimer = this.safe ? 1e9 : 0;
    Object.assign(e, {
      coyoteTimer: 0, jumpBufferTimer: 0, upIntent: 0, climbGrace: 0, climbAssist: 0, climbSideTimer: 0, swingGrace: 0, vineCooldownTimer: 0, swungOff: -1,
      lastReleasedVineId: -1, launched: false, airDrive: newAirDrive(), glide: newGlide(), inputGrace: 0, ropeCooldown: 0, ropeGrace: 0,
      atk: null, atkQueue: null, standingOnId: -1, isGameOver: false,
    });
    // (nor an old thumb: as inputGrace, freshThumb.ts)
    (e as unknown as { oldThumb: { forget(): void } }).oldThumb.forget();
    if (e.w4) e.w4.groundY = NaN;
    // (World 5: no silk, sleep or stillness carried over from the last move)
    if (e.w5) e.w5.calm();
    this.input.clearAll();
    this.died = false;
    this.fell = null;
    this.placed = true;
  }
  /** he was just put somewhere: on a stage whose camera runs, the view cuts to him on the next frame (as at a flag) */
  private placed = false;

  /** stand him at (x, y): his feet on the top of a platform there */
  /**
   * Would Dot's queue let this said line up on the page, on `help` (Tips 'reminders', Normal's default; Help 'teach', Easy's), with the
   * story switch on? The line as the page queues it (DotGuide.tsx engineLine: dotLines.ts engineGuideLine with the engine's options)
   * through her setting's gate (dotSay.ts allows: dotGuideHelp.ts helpAllows), nothing seen yet. `said` records the call; this is what
   * the call becomes (ENG-36K: the fern's crouch lines were called and never shown on Tips)
   */
  shows(line: { text: string; s?: number; o?: GuideOpts }, help: DotHelp): boolean {
    const o = line.o ?? {};
    const l = engineGuideLine(line.text, this.id, { dot: true, ms: (line.s ?? 3) * 1000, teach: o.teach, lock: o.lock, who: o.who, warn: o.warn, laid: o.laid, pastX: o.pastX, lost: o.lost, thing: o.thing, gustLane: o.gustLane });
    return !!l && helpAllows(l, help, new Set(), true);
  }

  stand(x: number, y: number) {
    this.settle();
    Object.assign(this.p, { x, y, grounded: true });
  }

  /** the rock his body would be in, put there (engine.ts's own measure of a wall, 19 px to each side of him); null: he is clear (ENG-W6HERD) */
  inRock(x: number, y: number): Platform | null {
    return this.platforms.find((q) => q.type === 'solid' && !q.broken && q.height >= WALL_H && x + 19 > q.x + 2 && x - 19 < q.x + q.width - 2 && blockBeside(y, this.p.height, q)) ?? null;
  }

  /**
   * `stand` FOR WHOEVER WANTS TO PROVE SOMETHING (a trap, a way through): it refuses, loudly, a place inside a rock. The engine stops him at a face he comes to from outside; from inside it lets him walk
   * on through the earth. 12-24: put 8 px into one he "fell" into a pit nobody can reach, on the page too, and I told the lead it was a trap. What it starts is still only a guess till he has WALKED there
   */
  put(x: number, y: number) {
    const q = this.inRock(x, y);
    if (q) throw new Error(`put at ${Math.round(x)}, ${Math.round(y)} he would be inside a rock (platform ${q.id}, x ${Math.round(q.x)}-${Math.round(q.x + q.width)}, y ${Math.round(q.y)}-${Math.round(q.y + q.height)}): from in there he walks through it, and nothing he then does is true. He stops 19 px before a face`);
    this.stand(x, y);
  }

  /** put him in the air at (x, y), moving (vx, vy) */
  fly(x: number, y: number, vx = 0, vy = 0, jumpsLeft = 1) {
    this.settle();
    Object.assign(this.p, { x, y, vx, vy, grounded: false, jumpsLeft });
    // (a fly that rises is a take-off: the thumb that flicked it is still on the glass, so Jump held from the next frame is that press kept
    //  (jumpHold); one that falls keeps nothing: a hold then begins only with a press, as on the glass)
    const up = vy < 0;
    this.jumpKept = up;
    if (this.real) { this.real.last.jump = up; this.real.inp.state.jumpHeld = up; }
  }

  /** on a climbing trunk or vine, at height y */
  climb(v: Vine, y: number) {
    this.settle();
    Object.assign(this.p, { x: v.x, y: Math.max(v.topY - 4, Math.min(v.bottomY + 4, y)), grounded: false, climbing: true });
  }

  /** hanging from a rope at x */
  hang(r: Rope, x: number, y: number) {
    this.settle();
    Object.assign(this.p, { x, y, grounded: false, hanging: true });
    this.e.ropeId = r.id;
  }

  /**
   * swinging on a liana in a given swing state (as caught: see `swingState`). The vines swing on their own clock (physics.ts, the
   * self-swing): a state with its clock (`t`) sets the clock back to it; one without sets the clock to the moment the vine is at that
   * angle, turning that way (every vine of the stage moves with it, as in the game).
   */
  swing(v: Vine, s: { angle: number; omega: number; len: number; t?: number }) {
    this.settle();
    const p = this.p;
    const t = s.t ?? swingClockAt(v, s.angle, s.omega);
    this.e.vineClock = t;
    const angle = vineAngle(v, t);
    const omega = vineOmega(v, t);
    for (const q of this.vines) if (q.vineType !== 'tree_climb') q.swingAngle = vineAngle(q, t);
    Object.assign(p, {
      x: v.x + Math.sin(angle) * s.len, y: v.topY + Math.cos(angle) * s.len, grounded: false, isVineSwinging: true, swingVineId: v.id,
      swingAngle: angle, swingAngularVelocity: omega, swingLength: s.len,
    });
  }

  swingState(): { angle: number; omega: number; len: number; t: number; amp?: number } {
    const p = this.p;
    const v = this.vines.find((q) => q.id === p.swingVineId);
    return { angle: p.swingAngle ?? 0, omega: p.swingAngularVelocity ?? 0, len: p.swingLength ?? 100, t: this.e.vineClock, amp: v ? vineAmp(v) : undefined };
  }

  /** the vines' swing clock (physics.ts vineAngle) */
  get vineClock(): number {
    return this.e.vineClock;
  }
  set vineClock(t: number) {
    this.e.vineClock = t;
  }

  /**
   * TEST: drive the engine through the game's own InputEngine from now on (ENG-24; DESIGN-24-25 R-165.284), as the phone's touch layer
   * does (TouchController.tsx): a direction is triggerTouchMove, a jump press is triggerTouchUp with the touch's minimum hold (inputEngine.ts
   * MIN_TOUCH_JUMP_HOLD_MS from the take-off, or the Pad button's PAD_HOP_MS: `holdMs`), lifting the thumb is releaseTouchUp, a climb is
   * triggerTouchClimb. FakeInput's bare press is a hop no thumb makes (0.30 s / 83 px / 30 px up): a touch flick is a full jump by design
   * (0.63 s / 175 px / 97 px up) and the Pad button's tap the shortest real hop (0.43 s / 119 px / 62 px up): gen2 rideLay PAD_HOP, flown
   */
  useRealInput(holdMs?: number, taps = false): InputEngine {
    const inp = new InputEngine();
    this.real = { inp, holdMs, taps, last: { dir: 0, climb: 0, jump: false } };
    this.e.input = inp;
    return inp;
  }
  /** (`taps`: a punch and a kick reach the engine as the touch layer's tap and double tap, triggerTouchPunch / triggerTouchKick; unset,
   *  they are dropped as before, so no run that set none moves: ENG-38A, the glow-bead's tap, toss and throw flown on the InputEngine) */
  private real: { inp: InputEngine; holdMs?: number; taps: boolean; last: { dir: number; climb: number; jump: boolean } } | null = null;
  /** FakeInput's Jump held the frame before (jumpHold) */
  private jumpKept = false;

  /** one frame with these controls */
  frame(pad: Pad = {}) {
    if (this.fell && this.fell.last - this.fell.t > FELL_ON) throw new Error(`FELL: he lost a life (${this.fell.reason}) at x ${this.fell.x}, y ${this.fell.y}, ${this.fell.t.toFixed(1)} s in, and was still falling ${FELL_ON} s later: ${this.id}, seed ${this.seed}. Look at \`died\` or \`fell\` and end it there`);
    if (this.real) {
      const { inp, holdMs, taps, last } = this.real;
      const dir = pad.left && !pad.right ? -1 : pad.right && !pad.left ? 1 : 0;
      if (dir !== last.dir) inp.triggerTouchMove(dir > 0 ? 'right' : dir < 0 ? 'left' : 'none');
      const climb = pad.down ? 1 : pad.up && !pad.jump && !pad.press ? -1 : 0;
      if (climb !== last.climb) inp.triggerTouchClimb(climb as -1 | 0 | 1);
      if (taps && pad.punch) inp.triggerTouchPunch();
      if (taps && pad.kick !== undefined) inp.triggerTouchKick(pad.kick);
      const held = jumpHold(last.jump, pad);
      if (pad.press) inp.triggerTouchUp(0, holdMs);
      else if (last.jump && !held) inp.releaseTouchUp();
      this.real.last = { dir, climb, jump: held };
      if (this.safe) this.p.invincibleTimer = Math.max(this.p.invincibleTimer, 1e9);
      this.placed = false;
      this.e.update(DT);
      return;
    }
    const s = this.input.state;
    const inp = this.input;
    const dir = pad.left && !pad.right ? -1 : pad.right && !pad.left ? 1 : 0;
    if (pad.press || pad.punch || pad.kick !== undefined || dir !== inp.last.dir || !!pad.down !== inp.last.down || !!pad.up !== inp.last.up
      || (!!pad.hold && !inp.last.hold) || (!!pad.touchHold && !inp.last.touchHold)) inp.moves++;
    inp.last = { dir, down: !!pad.down, up: !!pad.up, hold: !!pad.hold, touchHold: !!pad.touchHold };
    s.left = !!pad.left && !pad.right;
    s.right = !!pad.right && !pad.left;
    s.down = !!pad.down;
    s.up = !!pad.up || !!pad.jump || !!pad.press;
    s.jumpHeld = jumpHold(this.jumpKept, pad);
    this.jumpKept = s.jumpHeld;
    s.hold = !!pad.hold;
    s.circle = (s.circle ?? 0) + (pad.circle ?? 0);
    s.touchHold = !!pad.touchHold;
    s.carveTry = (s.carveTry ?? 0) + (pad.carveTry ?? 0);
    if (pad.press) {
      s.jumpPressed = true;
      this.input.jumpBuffer = 0.16;
    }
    if (pad.punch) {
      s.punchPressed = true;
      this.input.punchBuffer = 0.12;
    }
    if (pad.kick !== undefined) {
      s.kickPressed = true;
      s.kickDir = pad.kick;
      this.input.kickBuffer = 0.14;
    }
    if (this.safe) this.p.invincibleTimer = Math.max(this.p.invincibleTimer, 1e9);
    if (this.placed && this.e.w5) {
      const c = this.e.camera;
      c.x = c.targetX = Math.max(0, this.p.x - c.viewportWidth * 0.45);
      c.y = c.targetY = Math.max(0, this.p.y - c.viewportHeight * 0.55);
    }
    this.placed = false;
    this.e.update(DT);
  }

  /**
   * swap the stage for a bare world of these pieces (no wind, no water, no World 4 pieces, no shrine, nothing to pick up), to measure
   * the moves themselves
   */
  bare(platforms: Platform[], vines: Vine[] = [], ropes: Rope[] = []) {
    const e = this.e;
    Object.assign(e, { platforms, vines, ropes, collectibles: [], w4: null, proto: null });
    swingSetup(vines);
    const st = e.currentStage as GeneratedStage;
    Object.assign(st, { zones: [], waterY: undefined, rivers: [], exitTotemX: 0, checkpoints: [], config: { ...st.config, levelHeight: 100000, levelWidth: 100000 } });
    // (the side walls are the stage's travel mode's, set when the stage started: a tower's are its own width (1280), so the bare world
    // must have them made again from its own size, by the same mode, or a sim's pieces past them are out of reach: INT-3, the flight
    // sim on 1-4 read every jump as 39 px)
    e.walls = e.mode.bounds({ levelWidth: 100000, exit: { x: 0, y: st.exitTotemY }, spawn: { x: st.spawnX, y: st.spawnY } });
    // (and the stage's runtime pieces are started again from the bare world's platforms, as the stage's start does: pieces/index.ts)
    e.startPieces();
  }

  /** stand still for this many seconds */
  wait(seconds: number) {
    for (let i = 0; i < Math.round(seconds / DT); i++) this.frame();
  }
}
