import { GlassWatch } from './stick.ts'; // (ENG-W6LEAF)
import { KEY_THUMB, type FourWay, type FourWayDir, type ThumbReader } from './thumbs.ts';
import { vibrate } from './haptics.ts';
import type { InputState } from './types.ts';
import type { BranchSide, BranchWay } from './branchThumb.ts'; // [ENG-W9FIRE]
import { isEasy } from './difficulty.ts';
import { FORGIVE } from './physics.ts';
import { parseTouchVector } from './rules.ts';
import { RestingFingers } from './restingFinger.ts';

/**
 * a touch jump is held at least this long: a jump stops rising the moment the press is let go, and the level builder assumes a full jump
 * (about 216 ms of rising), so a flick must give a full one, not the three-quarters a 130 ms press gave. It is game time from the take-off
 * (polish report CT-12): timed on the wall clock from the press, take-off 0 to 33 ms later made heights jitter, and a hitstop or a slow
 * frame (the engine frozen, the clock running) cut a flick to half height
 */
export const MIN_TOUCH_JUMP_HOLD_MS = 220;

/**
 * how long a jump press is kept for the engine (s): the jump buffer of the mode the stage is played on, plus one frame, so the engine's
 * own buffer (engine.ts, physics.ts FORGIVE.buffer) starts from the frame it reads the press. One rule for both (Gemini G2): 133 ms
 * Normal, 200 Easy.
 */
export const pressKeep = (easy: boolean): number => (easy ? FORGIVE.easy.buffer : FORGIVE.normal.buffer) + 1 / 30;

/** a flick: so far (px) in the last so many ms before the finger lifts */
const FLICK = { far: 28, within: 170 } as const;
/** a picture later than this after the last (ms) is late: they come every 33 (ENG-W5D, sideOwed) */
const LATE_PICTURE_MS = 45;
/** a TUG: a finger comes down, and within so many ms goes so far (px) straight down, twice as far as sideways; in the left half, where a thumb lands to steer and slips, further. A finger that has been there longer never tugs, however it slides (ENG-W89) */
export const TUG = { within: 450, far: 30, left: 52, straight: 1.7 } as const;
const TOUCH_EVENTS = ['touchstart', 'touchmove', 'touchend', 'touchcancel'] as const;

const FOUR_WAYS: readonly FourWayDir[] = ['left', 'right', 'up', 'down'];

export class InputEngine {
  /** the stage being played is on Easy: set by the engine as it builds the stage (engine.ts `easy`), so a switch in the pause menu
   * waits for the next stage here too; before any stage, the menu's mode */
  public easy: boolean = isEasy();
  public state: InputState = {
    left: false,
    right: false,
    up: false,
    down: false,
    jumpPressed: false,
    jumpHeld: false,
    punchPressed: false,
    kickPressed: false,
    kickDir: 0,
    megaPunchPressed: false,
    layerSwitchPressed: false,
    touchJoystickAngle: null,
    touchJoystickMagnitude: 0,
  };

  /**
   * Who is playing: the keyboard, a game pad / the on-screen Pad, or the Screen gestures (whole screen is the controller). The jump help in
   * jumpHelp.ts only touches the last.
   */
  public source: 'keys' | 'pad' | 'gesture' = 'keys';
  /** the engine says, every frame: he is in the air and still has a second jump (the gesture recogniser then takes a shorter slide up as that jump) */
  public airJumpReady = false;
  /** the engine says something is close enough to kick (the refined touch rules only kick then) */
  public kickNear = true;
  /** the engine says he is climbing a trunk or swinging on a vine (the refined touch rules climb there instead of jumping) */
  public onVine = false;
  /** the engine says he is on a swinging vine (not a trunk): the other thumb's quick sideways flick there lets go and leaps that way */
  public onSwing = false;
  /** the engine says he is hanging from a shimmy rope: the steering thumb's sideways creep there never hops off or drops */
  public onRope = false;
  /** the engine says he holds a climbable net (net.ts): there a slide climbs any way, across as well as up and down, both at once */
  public onNet = false;
  /** the engine says he holds a wall of a hall he dug (dugHall.ts): there, and on no tree or vine, a short plain push sideways counts */
  public onDug = false;
  /** he stands on the ground before a vine he could climb (touchGestures.ts atVine) */
  public atVine = false;
  /** he climbs one of several vines side by side, and there is one to push him to on this side (vineField.ts; touchGestures.ts onField) */
  public onField: 'left' | 'right' | 'both' | null = null;
  /** ... and he hangs at their top, where a side pressed takes him out over it (touchGestures.ts fieldTop) */
  public fieldTop = false;
  /** how many steps the game has taken, each of which has read what is held (touchGestures.ts steps) */
  public steps = 0;
  /** the engine says he stands inside a bush (or fern) a watcher's stretch hides him in: there a slide down hides him even mid-run */
  public inCover = false;
  /** [ENG-W9FIRE] the engine says, every step: he is on a branch a tap flips him on (clawRoot.ts `tap`), on this side or going to it; null: on none. A thumb's word turns it at once, so the next one reads it true */
  public branchSide: BranchSide | null = null;
  /** ... and what a thumb has asked there since the engine last looked: over it, or under it; or never mind, he stays on the side he is on */
  private branchAsk: BranchSide | 'stay' | 'drop' | null = null;
  /** the engine says, every step: something comes at him on the side he is on */
  public branchHot = false;
  /** ... or glows, or comes, and will be at him in a while: a press now is about that one */
  public branchComes = false;
  /** where a pull ducks him: a high one is on its way to him */
  public duckComes = false;
  /** the recogniser: a finger lies on the glass whose tap or swipe may yet come */
  public pressing: (() => boolean) | null = null;
  /** [ENG-W9FIRE] the engine says, every step: he is where a pull down is as quick as a flick up (pullThumb.ts) */
  public pulls = false;
  private pullAsk: false | 'pull' | 'home' = false;
  /** the recogniser: a finger lies where it pulled him down to */
  public pullHeld: (() => boolean) | null = null;
  /** ... one is on its way down that may yet be a pull */
  public pullBegins: (() => boolean) | null = null;
  /** `home`: it may only be a thumb that comes back from its own flick up */
  public triggerPull(home = false) { if (!this.pulls && !this.downs) return; this.fresh(); this.pullAsk = home ? 'home' : 'pull'; }
  /** (ENG-W5D) ... or as quick as one anywhere else: everywhere but on what he climbs */
  public downs = false;
  /** a thumb has pulled: `down` is held for him till the engine says so no more, whatever the finger does (the finger's own slide down is kept apart: touchDuck) */
  private pulledDown = false;
  private touchDuck = false;
  public pullDown(on: boolean) {
    if (on) { this.pulledDown = this.state.down = true; } else if (this.pulledDown) { this.pulledDown = false; if (!this.touchDuck) this.state.down = false; }
  }
  public takePull(): false | 'pull' | 'home' { const q = this.pullAsk; this.pullAsk = false; return q; }
  public triggerBranch(way: BranchWay) {
    if (!this.branchSide) return;
    this.fresh();
    const other: BranchSide = this.branchSide === 'top' ? 'under' : 'top', want: BranchSide = way === 'over' ? 'top' : way === 'under' ? 'under' : other;
    if (way === 'drop') { this.branchAsk = 'drop'; return; }
    this.branchAsk = way === 'back' ? 'stay' : want;
    this.branchSide = want;
  }
  /** the engine takes it, once */
  public takeBranch(): BranchSide | 'stay' | 'drop' | null { const q = this.branchAsk; this.branchAsk = null; return q; }
  /** ... has a thumb asked him to turn, and the engine has not looked yet? (what steps before he does, a fire, counts it as begun) */
  public branchTurns(): boolean { return this.branchAsk !== null && this.branchAsk !== 'stay' && this.branchAsk !== 'drop'; }
  /** a press is on its way: a finger that may yet be one, or one the engine has not taken */
  public branchPress(): boolean { return this.branchAsk !== null || !!this.pressing?.(); }
  /** (ENG-W6MUD) a tap is worth something to him here (StagePiece.tapSlides; touchGestures.ts slidTap) */
  public tapSlides = false;
  /** the engine says, every frame: a mega punch can start (it is not cooling down), so a held thumb only announces one that will happen */
  public megaReady = true;
  /** (ENG-W6LEAF) the glass watched, nothing taken from it: a thumb on it, a thumb pulled down (stick.ts) */
  public readonly glass = new GlassWatch();
  /** who owns the thumbs (thumbs.ts), or null: the touch layer gives every finger to it and says nothing itself */
  public thumbs: ThumbReader | null = null;
  /** a mode takes both thumbs, or gives them back (null). Whatever was held goes with it; the same owner again changes nothing */
  public takeThumbs(reader: ThumbReader | null) {
    if (this.thumbs === reader) return;
    this.clearAll();
    this.keyDown = false;
    reader?.reset();
    this.thumbs = reader;
    this.onThumbs?.(reader);
  }
  /** a reader of the whole glass (ThumbReader.touched), every step: Jump on the keys, or one held for him after a pause in mid-air (carry), is a finger down; the first real finger ends the carry. Is it held at all?
   *  (ENG-SWIM) */
  public askKeys(t: number): boolean {
    if (this.thumbs?.keys) { this.tellKeys(Math.max(0, Math.min(0.1, (t - this.keysAt) / 1000))); this.keysAt = t; return false; }
    const r = this.thumbs, on = !!r?.touched && this.state.jumpHeld;
    if (on && this.carried && r.touched!()) { this.dropCarry(); return true; }
    if (on !== this.keyDown) { this.keyDown = on; if (on) r!.down(KEY_THUMB, 0, 0, t); else r?.up(KEY_THUMB, t); }
    return on || !!r?.touched?.();
  }
  private keyDown = false;
  /** ... and one that reads the keys by itself (ThumbReader.keys): at every step, and the moment a key goes down or up, so that none is too short to be heard (ENG-W6MUD). The press is his: no jump comes of it */
  private tellKeys(dt: number) {
    const q = this.state, r = this.thumbs;
    if (!r?.keys) return;
    r.keys({ left: q.left, right: q.right, up: q.up || q.jumpHeld, down: q.down, jump: q.jumpHeld }, dt);
    q.jumpPressed = false; this.jumpBufferTimer = 0;
  }
  private keysAt = 0;
  /** the drawn pad registers here: somebody owns the thumbs from now on, or (null) nobody does (PadController.tsx) */
  public onThumbs: ((reader: ThumbReader | null) => void) | null = null;
  /** a carved picture's way now (pictures/pictureRun.ts): its thumb's (FourWay), else the keys' or the pad's, the newest one held */
  private keyWay: FourWayDir | null = null;
  private keyWas = 0;
  /** a tap in a carved picture, or a punch on the keys or a pad, used up by the asking */
  public pictureTap(thumb: FourWay): boolean {
    const q = thumb.readTap() || this.state.punchPressed;
    this.state.punchPressed = false;
    this.punchBufferTimer = 0;
    return q;
  }
  public pictureWay(thumb: FourWay): FourWayDir | null {
    const s = this.state, on = { left: s.left, right: s.right, up: s.up, down: s.down };
    let mask = 0;
    FOUR_WAYS.forEach((w, i) => { if (on[w]) { mask |= 1 << i; if (!(this.keyWas & (1 << i))) this.keyWay = w; } });
    this.keyWas = mask;
    if (this.keyWay && !on[this.keyWay]) this.keyWay = FOUR_WAYS.find((w) => on[w]) ?? null;
    return thumb.read() ?? this.keyWay;
  }
  private jumpBufferTimer = 0;
  private punchBufferTimer = 0;
  private kickBufferTimer = 0;
  private megaBufferTimer = 0;
  private lastUpPressTime = 0;
  private isDestroyed = false;
  /** the touch recogniser registers here so a blur or a hidden page also cancels its fingers */
  public onFocusLost: (() => void) | null = null;
  /** the touch recogniser registers here too: when the game drops every held input (a new stage), it forgets its fingers with it */
  public onCleared: (() => void) | null = null;
  /** and here: he vaulted off a climb's top whose side `bare` has no ledge (engine.ts vaultDir). A thumb still leaning that way from the
   *  climb is not a push: only what it moves from here on steers. 0: that is over (he jumped, climbed, was hit ...). ENG-VAULT */
  public onBareTop: ((bare: -1 | 0 | 1) => void) | null = null;
  /** counts the pushes left or right (a key, a thumb's run, a stick), so a side let go and pressed again between two frames is a new one */
  public sidePresses = 0;
  /**
   * counts the player's fresh inputs (a key going down or up, a touch decision, a pad change). The engine reads it to know a press is new:
   * the pause after a respawn ignores only a direction held from before it, never a new touch (testers' first touch after a respawn
   * was eaten).
   */
  public moves = 0;
  /** which finger steers and where it is now, across (css px), or null: the touch layer says it (freshThumb.ts) */
  public steerFinger: (() => { id: number; x: number; lean?: -1 | 0 | 1 } | null) | null = null;
  /** what resume() put back as held (carry): taken away again at the first fresh input */
  private carried: { jump: boolean; dir: -1 | 0 | 1 } | null = null;
  private padPrev = { left: false, right: false, up: false, down: false, jump: false, punch: false, kick: false, mega: false };
  /** Meeca stands at a carving spot (the engine sets it each frame): only there does a finger tracing a circle carve (circleTrace.ts) */
  public carveSpot = false;
  /** a finger traced this far round a circle (radians): the engine takes it each frame (state.circle) */
  public addCircle(rad: number) {
    if (rad <= 0) return;
    this.fresh();
    this.state.circle = (this.state.circle ?? 0) + rad;
  }
  /** a finger held still at the carving spot (state.touchHold: TouchController.tsx) */
  public setStillFinger(on: boolean) {
    if (!!this.state.touchHold === on) return;
    if (on) this.fresh();
    this.state.touchHold = on;
  }
  /** a tap or a still hold at the carving spot that was not a circle (state.carveTry: meecaPlay.ts counts them) */
  public noteCarveTry() {
    this.state.carveTry = (this.state.carveTry ?? 0) + 1;
  }
  /** who is holding (state.hold is any of them) */
  private holds = { touch: false, keys: false, pad: false, gamepad: false };
  /** a hold, from one of the ways of playing (a still thumb, the hold key, the Pad's button, a pad's bumper) */
  public setHold(from: 'touch' | 'keys' | 'pad' | 'gamepad', on: boolean) {
    if (this.holds[from] === on) return;
    this.holds[from] = on;
    if (on) this.fresh();
    this.state.hold = this.holds.touch || this.holds.keys || this.holds.pad || this.holds.gamepad;
  }
  /** game seconds a touch or Pad jump must still be held (counted in update, from the take-off: noteTakeOff) */
  private touchHold = 0;
  /** this press's minimum hold from the take-off (s) */
  private touchHoldMin = MIN_TOUCH_JUMP_HOLD_MS / 1000;
  /** the finger let go of the jump, and the release waits for touchHold */
  private releaseWanted = false;

  constructor() {
    this.bindKeyboardEvents();
  }

  private bindKeyboardEvents() {
    window.addEventListener('keydown', this.handleKeyDown);
    window.addEventListener('keyup', this.handleKeyUp);
    window.addEventListener('blur', this.handleBlur);
    document.addEventListener('visibilitychange', this.handleVisibilityChange);
    // (fingers on the glass, counted before any other handler sees the touch: a blur while one is down is not a lost touch, handleBlur)
    for (const t of TOUCH_EVENTS) window.addEventListener(t, this.countTouches, { capture: true, passive: true });
  }

  /** how many fingers are on the glass (the browser's own count, from every touch event) */
  public touchesDown = 0;
  /** the flicks so far, read from the fingers themselves: a quick stroke that ends in the lift, whichever thumb it is and whatever the other one does. `way`: the side it went to, 0 straight up or down; `down` (PieceHost.flick, pull; ENG-W6BASKET) */
  public flicks: { n: number; way: -1 | 0 | 1; down?: boolean } = { n: 0, way: 0 };
  /** (only where something of the stage asks for them: StagePiece.wantsFlicks) */
  public readFlicks = false;
  private trails = new Map<number, Array<{ t: number; x: number; y: number }>>();
  /** the tugs so far, each told as it is far enough, not at the lift (PieceHost.tug) */
  public tugs = 0;
  /** (only where something of the stage asks for them: StagePiece.wantsTugs) */
  public readTugs = false;
  private born = new Map<number, { t: number; x: number; y: number }>();
  private seeTugs(e: TouchEvent) {
    for (const f of Array.from(e.changedTouches ?? [])) {
      if (e.type === 'touchstart') { this.born.set(f.identifier, { t: e.timeStamp, x: f.clientX, y: f.clientY }); continue; }
      const b = this.born.get(f.identifier); if (!b) continue; const dy = f.clientY - b.y;
      if (e.type !== 'touchcancel' && e.timeStamp - b.t <= TUG.within && dy >= (b.x < window.innerWidth / 2 ? TUG.left : TUG.far) && dy >= Math.abs(f.clientX - b.x) * TUG.straight) { this.tugs++; this.born.delete(f.identifier); }
      else if (e.type === 'touchend' || e.type === 'touchcancel') this.born.delete(f.identifier);
    }
  }
  private countTouches = (e: TouchEvent) => {
    if (this.readTugs) this.seeTugs(e); else if (this.born.size) this.born.clear();
    this.touchesDown = e.touches?.length ?? 0;
    this.resting.see(Array.from(e.touches ?? []), performance.now(), window.innerWidth);
    if (!this.readFlicks) { if (this.trails.size) this.trails.clear(); return; }
    const t = e.timeStamp; for (const f of Array.from(e.changedTouches ?? [])) {
      if (e.type === 'touchcancel') { this.trails.delete(f.identifier); continue; }
      const was = e.type === 'touchstart' ? [] : (this.trails.get(f.identifier) ?? []), trail = [...was.filter((q) => t - q.t < FLICK.within), { t, x: f.clientX, y: f.clientY }];
      if (e.type !== 'touchend') { this.trails.set(f.identifier, trail); continue; }
      this.trails.delete(f.identifier); const dx = f.clientX - trail[0].x, dy = f.clientY - trail[0].y; if (Math.hypot(dx, dy) >= FLICK.far) this.flicks = { n: this.flicks.n + 1, way: Math.abs(dx) > Math.abs(dy) * 0.36 ? (dx < 0 ? -1 : 1) : 0, down: dy > Math.abs(dx) };
    }
  };
  private readonly resting = new RestingFingers();
  /** how many of them count: not the one that only holds the phone, or was forgotten there (restingFinger.ts; DIRECT-65) */
  public thumbsDown(): number { return this.resting.live(performance.now()); }

  private handleKeyDown = (e: KeyboardEvent) => {
    // (a key typed into a text box, the testers' notes, is the text's: Space and the letters were eaten, Matt 11-06)
    const t = e.target as HTMLElement | null;
    if (t && (t.tagName === 'TEXTAREA' || t.tagName === 'INPUT' || t.isContentEditable)) return;
    const key = e.code;

    // Prevent scrolling for game controls
    if (['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'Space'].includes(key)) {
      e.preventDefault();
    }
    // holding a key makes the browser repeat it: only the first press counts (or a held jump would double-jump and bunny-hop)
    if (e.repeat) return;
    this.fresh();
    this.source = 'keys';

    if (key === 'ArrowLeft' || key === 'KeyA') {
      this.state.left = true;
      this.sidePresses++;
    }
    if (key === 'ArrowRight' || key === 'KeyD') {
      this.state.right = true;
      this.sidePresses++;
    }

    // on a trunk or a liana Up climbs and only Space leaps (Matt's vine rule; it was a jump, so pressing Up again leapt off: CT-2)
    if ((key === 'ArrowUp' || key === 'KeyW') && this.onVine) {
      this.state.up = true;
      return;
    }
    // Up / Jump (Pressing up triggers jump, pressing up twice triggers double jump!)
    if (key === 'ArrowUp' || key === 'KeyW' || key === 'Space') {
      const now = performance.now();
      const isUpTwice = now - this.lastUpPressTime < 340;
      this.lastUpPressTime = now;

      this.state.up = true;
      if (!this.state.jumpHeld || isUpTwice) {
        this.state.jumpPressed = true;
        this.state.jumpLean = 0;
        this.jumpBufferTimer = pressKeep(this.easy);
      }
      this.state.jumpHeld = true;
    }

    // Press down duck
    if (key === 'ArrowDown' || key === 'KeyS') {
      this.state.down = true;
    }

    // Tap to punch (J, Z). Every press is a punch: mashing the key must never turn into slower kicks (K and X kick)
    if (key === 'KeyJ' || key === 'KeyZ') {
      this.state.punchPressed = true;
      this.punchBufferTimer = 0.12;
    }

    // Dedicated Kick key (KeyK, KeyX)
    if (key === 'KeyK' || key === 'KeyX') {
      this.state.kickPressed = true;
      this.kickBufferTimer = 0.14;
    }

    // Mega punch / dash (KeyL, Shift)
    if (key === 'KeyL' || key === 'ShiftLeft' || key === 'ShiftRight') {
      this.setHold('keys', true);
      this.state.megaPunchPressed = true;
      this.megaBufferTimer = 0.14;
      this.state.layerSwitchPressed = true;
    }
    this.tellKeys(0);
  };

  private handleKeyUp = (e: KeyboardEvent) => {
    const key = e.code;
    this.fresh();
    if (key === 'ArrowLeft' || key === 'KeyA') this.state.left = false;
    if (key === 'ArrowRight' || key === 'KeyD') this.state.right = false;
    if (key === 'ArrowUp' || key === 'KeyW' || key === 'Space') {
      this.state.up = false;
      this.state.jumpHeld = false;
    }
    if (key === 'ArrowDown' || key === 'KeyS') this.state.down = false;
    if (key === 'KeyL' || key === 'ShiftLeft' || key === 'ShiftRight') this.setHold('keys', false);
    this.tellKeys(0);
  };

  /**
   * The page lost focus. Keys held down never send their key-up then, so everything held is dropped and the touch recogniser forgets its
   * fingers. But not while a finger is on the glass and the page still shows: Facebook's in-app browser on an iPhone blurs the page
   * 100-130 ms into every touch (QA 2026-10-28, session 347v: every slide steered for 1 ms, then this let go of it, and Pokey never moved
   * in 37 s). Those fingers still end or cancel by themselves (TouchController.tsx, and its safety net when the last one lifts), and a
   * page that really goes away is hidden first (handleVisibilityChange).
   */
  private handleBlur = () => {
    if (this.touchesDown > 0 && !document.hidden) {
      this.onBlurKept?.();
      return;
    }
    this.clearAll();
    this.onFocusLost?.();
  };
  /** a blur was let pass because a finger was down (the control test logs it) */
  public onBlurKept: (() => void) | null = null;

  private handleVisibilityChange = () => {
    if (document.hidden) {
      this.clearAll();
      this.onFocusLost?.();
    }
  };

  /** a fresh input from the player: count it, and give back anything resume() was holding for him */
  private fresh() {
    this.moves++;
    this.dropCarry();
  }

  /**
   * After a pause in mid-air: hold Jump and the steering the way they were the moment before (the thumb left the glass to press a
   * button), so a glide or a jump carries on instead of ending. The first fresh input, or the engine once he lands, takes it back.
   */
  public carry(jump: boolean, dir: -1 | 0 | 1) {
    this.dropCarry();
    if (!jump && !dir) return;
    this.carried = { jump, dir };
    if (jump) this.state.jumpHeld = true;
    if (dir) {
      this.state.left = dir < 0;
      this.state.right = dir > 0;
    }
  }
  public dropCarry() {
    const c = this.carried;
    if (!c) return;
    this.carried = null;
    if (c.jump) this.state.jumpHeld = false;
    if (c.dir < 0) this.state.left = false;
    if (c.dir > 0) this.state.right = false;
  }
  public get carrying(): boolean {
    return !!this.carried;
  }

  public clearAll() {
    this.carried = null;
    this.sideOwed = 0;
    // (the engine's flags too: the input lives for the whole app, and a carving spot, a swing or a bush must not outlive their stage, CT-20)
    this.carveSpot = false;
    this.thumbs?.reset();
    this.keyDown = false;
    this.keyWay = null;
    this.keyWas = 0;
    this.state.touchHold = false;
    this.onSwing = false;
    this.inCover = false;
    this.tapSlides = false;
    this.state.left = false;
    this.state.right = false;
    this.state.up = false;
    this.state.down = this.pulledDown = this.touchDuck = this.downs = false;
    this.state.jumpPressed = false;
    this.state.jumpLean = 0;
    this.state.jumpSlant = 0;
    this.state.jumpHeld = false;
    this.state.punchPressed = false;
    this.state.punchCancel = false;
    this.state.punchHold = 0;
    this.branchSide = null;
    this.branchAsk = null;
    this.pulls = this.pullAsk = false;
    this.state.kickPressed = false;
    this.state.kickDir = 0;
    this.state.megaPunchPressed = false;
    this.state.layerSwitchPressed = false;
    this.state.touchJoystickAngle = null;
    this.state.touchJoystickMagnitude = 0;
    this.touchClimb = 0;
    this.climbStop = false;
    this.holds = { touch: false, keys: false, pad: false, gamepad: false };
    this.state.hold = false;
    this.touchHold = 0;
    this.releaseWanted = false;
    this.jumpBufferTimer = 0;
    this.punchBufferTimer = 0;
    this.kickBufferTimer = 0;
    this.megaBufferTimer = 0;
    this.onCleared?.();
  }

  /**
   * A SLOW PHONE (ENG-W5D and the lead, 12-31): it draws 15 or 8 pictures a second, and the touches between two come in one go: "right" and "stop", and no step of the game has seen it. Such a side stands for one step (1: owed,
   * 2: this step has it), and no longer, for the late picture plays up to three. Where the pictures come on time nothing is changed; on a climb, a rope, a swing or a net, where a side can take him off, neither
   */
  private sideOwed: 0 | 1 | 2 = 0;
  private sideStep = 0;
  /** when the last picture's first step was (ms), and how long after the one before */
  private pictureAt = NaN;
  private pictureGap = 0;
  private unheard(): boolean {
    return (this.state.left || this.state.right) && this.steps === this.sideStep && Math.max(this.pictureGap, performance.now() - this.pictureAt) > LATE_PICTURE_MS && !this.onVine && !this.onSwing && !this.onRope && !this.onNet && !this.onDug;
  }
  private payOwed() {
    const now = performance.now(), gap = now - this.pictureAt;
    if (!(gap < 5)) { this.pictureGap = gap || 0; this.pictureAt = now; } // (else: another step of the same picture)
    if (this.sideOwed === 2) { this.sideOwed = 0; this.state.left = this.state.right = false; } else if (this.sideOwed === 1) this.sideOwed = 2;
  }

  /**
   * Touch Gesture Controls:
   * - Slide finger right to move right
   * - Slide finger left to move left
   */
  public triggerTouchMove(direction: 'left' | 'right' | 'none') {
    this.fresh();
    if (direction === 'none' && this.unheard()) { this.sideOwed = 1; return; }
    this.sideOwed = 0;
    if (direction !== 'none') { this.sidePresses++; this.sideStep = this.steps; }
    if (direction === 'left') {
      this.state.left = true;
      this.state.right = false;
    } else if (direction === 'right') {
      this.state.right = true;
      this.state.left = false;
    } else {
      this.state.left = false;
      this.state.right = false;
    }
  }

  /**
   * Touch Gesture:
   * - Jump pressing up
   * - Double jump pressing up twice
   */
  public triggerTouchUp(lean: -1 | 0 | 1 = 0, holdMs = MIN_TOUCH_JUMP_HOLD_MS, slant: -1 | 0 | 1 = 0) {
    this.fresh();
    // (the flick's lean: letting go of a vine or a trunk leaps the way it leaned, engine.ts leapDir; leaning 35 degrees or more, a
    // standing jump carries him that way, CT-27)
    this.state.jumpLean = lean;
    this.state.jumpSlant = slant;
    // (held at least `holdMs` from the take-off, MIN_TOUCH_JUMP_HOLD_MS unless the press says (the Pad's Jump button: a tap is a hop);
    // until he takes off, as long as the press can wait to be used as well)
    this.touchHoldMin = holdMs / 1000;
    this.touchHold = this.touchHoldMin + pressKeep(this.easy);
    this.releaseWanted = false;
    this.state.up = true;
    this.state.jumpPressed = true;
    this.state.jumpHeld = true;
    this.jumpBufferTimer = pressKeep(this.easy);
  }

  /** climbing by touch or the Pad (-1 up, 1 down): a jump let go meanwhile must not stop the climb (releaseTouchUp) */
  private touchClimb: -1 | 0 | 1 = 0;
  /** a touch or Pad climb was just stopped on purpose: the engine ends the grab's carry (takeClimbStop) */
  private climbStop = false;
  /** the engine asks once a frame: was a climb stopped on purpose since it last asked? */
  public takeClimbStop(): boolean {
    const s = this.climbStop;
    this.climbStop = false;
    return s;
  }
  /** climbing on a vine or trunk by touch: hold up or down with no jump (refined controls) */
  public triggerTouchClimb(dir: -1 | 0 | 1) {
    this.fresh();
    if (dir === 0 && this.touchClimb !== 0) this.climbStop = true;
    this.touchClimb = dir;
    this.state.up = dir < 0;
    this.state.down = dir > 0;
  }

  public releaseTouchUp() {
    // a quick flick lifts the finger almost at once, and an instant release would cut the jump to a hop: the press counts for at least
    // MIN_TOUCH_JUMP_HOLD_MS of game time after the take-off (update lets go then)
    if (this.touchHold > 0) {
      this.releaseWanted = true;
      return;
    }
    this.letGoOfJump();
  }
  private letGoOfJump() {
    this.releaseWanted = false;
    this.state.up = this.touchClimb < 0;
    this.state.jumpHeld = false;
  }

  /** the engine: he just took off (a jump or a double jump). A touch or Pad jump's minimum hold counts from here, in game time */
  public noteTakeOff() {
    if (this.touchHold > 0) this.touchHold = Math.max(0.001, this.touchHoldMin);
  }

  /**
   * Touch Gesture:
   * - Press down duck
   */
  public triggerTouchDuck(ducking: boolean) {
    this.fresh();
    this.touchDuck = ducking;
    this.state.down = ducking || this.pulledDown;
  }

  /**
   * Touch Gesture:
   * - Tap to punch
   */
  public triggerTouchPunch(holdMs = 0) {
    this.fresh();
    this.state.punchPressed = true;
    this.state.punchHold = holdMs / 1000;
    this.punchBufferTimer = 0.12;
  }

  /** a jab thrown as a finger landed, taken back: the finger moved off as a flick or a swipe (touchGestures.ts jabMoved, CT-17) */
  public triggerTouchPunchCancel() {
    this.state.punchPressed = false;
    this.punchBufferTimer = 0;
    this.state.punchCancel = true;
  }

  /**
   * Touch Gesture:
   * - Double tap to kick
   */
  public triggerTouchKick(dir: number = 0) {
    this.fresh();
    this.state.kickDir = dir;
    this.state.kickPressed = true;
    this.kickBufferTimer = 0.14;
  }

  /**
   * Touch Gesture:
   * - Hold to mega punch
   */
  public triggerTouchMega() {
    this.fresh();
    this.state.megaPunchPressed = true;
    this.megaBufferTimer = 0.14;
  }

  public triggerTouchLayerSwitch() {
    this.state.layerSwitchPressed = true;
  }

  /**
   * Frame tick: decay single-frame / buffered inputs & poll connected gamepads
   */
  public update(dt: number) {
    this.payOwed();
    // Poll connected Gamepads (Xbox, PlayStation, standard controllers)
    try {
      if (typeof navigator !== 'undefined' && typeof navigator.getGamepads === 'function') {
        const gamepads = navigator.getGamepads();
        // what the pads hold right now, all pads together
        const now = { left: false, right: false, up: false, down: false, jump: false, punch: false, kick: false, mega: false };
        for (let i = 0; i < gamepads.length; i++) {
          const gp = gamepads[i];
          if (!gp) continue;
          const axisX = gp.axes[0] ?? 0;
          const axisY = gp.axes[1] ?? 0;
          // D-Pad buttons (standard mapping: 12=up, 13=down, 14=left, 15=right)
          if (axisX < -0.35 || gp.buttons[14]?.pressed) now.left = true;
          if (axisX > 0.35 || gp.buttons[15]?.pressed) now.right = true;
          // Up / Climb (stick or D-pad up) and Jump (A button - index 0): off a trunk or a liana either jumps; on one, up climbs and only A
          // leaps (CT-2)
          if (axisY < -0.4 || gp.buttons[12]?.pressed) now.up = true;
          if (gp.buttons[0]?.pressed) now.jump = true;
          if (axisY > 0.4 || gp.buttons[13]?.pressed) now.down = true;
          // Punch: X (2) or Y (3). Kick: B (1). Mega: bumpers / triggers (4-7)
          if (gp.buttons[2]?.pressed || gp.buttons[3]?.pressed) now.punch = true;
          if (gp.buttons[1]?.pressed) now.kick = true;
          if (gp.buttons[4]?.pressed || gp.buttons[5]?.pressed || gp.buttons[6]?.pressed || gp.buttons[7]?.pressed) now.mega = true;
        }
        const prev = this.padPrev;
        if ((Object.keys(now) as (keyof typeof now)[]).some((k) => now[k] !== prev[k])) this.fresh();
        if (now.left || now.right || now.up || now.down || now.jump || now.punch || now.kick || now.mega) this.source = 'pad';
        if ((now.left && !prev.left) || (now.right && !prev.right)) this.sidePresses++;
        // directions follow the pad both ways: letting go of the stick lets go of the direction
        if (now.left) this.state.left = true;
        else if (prev.left) this.state.left = false;
        if (now.right) this.state.right = true;
        else if (prev.right) this.state.right = false;
        if (now.down) this.state.down = true;
        else if (prev.down) this.state.down = false;
        const upJumps = now.up && !this.onVine;
        const jumpNow = now.jump || upJumps;
        // a new press: A going down, or up going down off a trunk (up held from a climb as he leaves the trunk at the top is none)
        const fresh = (now.jump && !prev.jump) || (upJumps && !prev.up);
        if (now.up || now.jump) {
          this.state.up = true;
          if (fresh) {
            this.state.jumpPressed = true;
            this.state.jumpLean = 0;
            this.jumpBufferTimer = pressKeep(this.easy);
          }
          this.state.jumpHeld = jumpNow;
        } else if (prev.up || prev.jump) {
          this.state.up = false;
          this.state.jumpHeld = false;
        }
        // buttons act once per press, not on every poll while held
        if (now.punch && !prev.punch) {
          this.state.punchPressed = true;
          this.punchBufferTimer = 0.12;
        }
        if (now.kick && !prev.kick) {
          this.state.kickPressed = true;
          this.kickBufferTimer = 0.14;
        }
        if (now.mega && !prev.mega) {
          this.state.megaPunchPressed = true;
          this.megaBufferTimer = 0.14;
          this.state.layerSwitchPressed = true;
        }
        if (now.mega !== prev.mega) this.setHold('gamepad', now.mega);
        this.padPrev = now;
      }
    } catch {}

    // the touch jump's minimum hold, in game time (a hitstop or a capped slow frame does not run it down)
    if (this.touchHold > 0) {
      this.touchHold -= dt;
      if (this.touchHold <= 0) {
        this.touchHold = 0;
        if (this.releaseWanted) this.letGoOfJump();
      }
    }

    if (this.jumpBufferTimer > 0) {
      this.jumpBufferTimer -= dt;
      if (this.jumpBufferTimer <= 0) {
        this.state.jumpPressed = false;
      }
    } else {
      this.state.jumpPressed = false;
    }

    if (this.punchBufferTimer > 0) {
      this.punchBufferTimer -= dt;
      if (this.punchBufferTimer <= 0) {
        this.state.punchPressed = false;
      }
    } else {
      this.state.punchPressed = false;
    }

    if (this.kickBufferTimer > 0) {
      this.kickBufferTimer -= dt;
      if (this.kickBufferTimer <= 0) {
        this.state.kickPressed = false;
      }
    } else {
      this.state.kickPressed = false;
    }

    // a mega press survives a short buffer so the attack code (which runs after this) can read it
    if (this.megaBufferTimer > 0) {
      this.megaBufferTimer -= dt;
      if (this.megaBufferTimer <= 0) this.state.megaPunchPressed = false;
    } else {
      this.state.megaPunchPressed = false;
    }
    this.state.layerSwitchPressed = false;
  }

  /**
   * Forget the presses latched and not yet used (a jump, a punch, a kick, a mega punch). The engine calls it as it hands play back after
   * holding the world (the respawn after the life-lost beat, a resume): the latches only run down in update(), which the held world does
   * not call, so a flick made while he was going down jumped him at the flag 0.6 s later (audit A, input slice: the ghost press).
   * What the thumb is holding (a direction, a held jump) is not a press and stays.
   */
  public dropPresses() {
    this.state.jumpPressed = false;
    this.state.punchPressed = false;
    this.state.kickPressed = false;
    this.state.megaPunchPressed = false;
    this.jumpBufferTimer = 0;
    this.punchBufferTimer = 0;
    this.kickBufferTimer = 0;
    this.megaBufferTimer = 0;
  }

  /** a buzz, when the Vibration setting is on (haptics.ts) */
  public triggerHaptic(durationMs = 15) {
    vibrate(durationMs);
  }

  public destroy() {
    if (this.isDestroyed) return;
    this.isDestroyed = true;
    window.removeEventListener('keydown', this.handleKeyDown);
    window.removeEventListener('keyup', this.handleKeyUp);
    window.removeEventListener('blur', this.handleBlur);
    document.removeEventListener('visibilitychange', this.handleVisibilityChange);
    for (const t of TOUCH_EVENTS) window.removeEventListener(t, this.countTouches, { capture: true });
  }
}
