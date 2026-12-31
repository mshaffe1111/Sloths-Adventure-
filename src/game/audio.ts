/**
 * The game's sound, as the rest of the code sees it.
 *
 * This file is a thin front door. The real work lives in src/audio:
 *   conductor.ts   plays music, ambience and effects on the Web Audio clock
 *   themes.ts      the score (every piece of music is written as notation)
 *   sfx.ts         layered sound effects
 *   stingers.ts    short written fanfares
 *   ambience.ts    the sound of each world
 *   voice.ts       the story's voices: each character's babble (voiceLine.ts says when a syllable is due)
 */
import type { Tone } from '../audio/voiceLine.ts';
import { Conductor } from '../audio/conductor.ts';
import type { AmbientType } from '../audio/ambience.ts';
import type { DrumBeat } from '../audio/drum.ts';
import type { HumCue } from './humMusic.ts';
import { stepMidi } from './humTune.ts';
import type { PhraseName } from '../audio/phrases.ts';
import { enemyIndex, hitArg, type Material } from '../audio/combat.ts';
import { CALM, type MusicState } from '../audio/adaptive.ts';
import { PUZZLE_KIND } from '../audio/sfxGame.ts';
import { WORLD_SURFACE } from '../audio/sfxRec.ts';
import { holdScene, sceneForPanel, sceneForScreen, type Held, type PanelInfo } from '../audio/scenes.ts';
import { wantAudioFocus } from './audioFocus.ts';
/** the lullaby itself, as Meeca sings it in a memory (scoreHeart.ts) */
const LULLABY = 'score_meeca';

type PredatorKind = 'ocelot' | 'jaguar' | 'boa' | 'caiman' | 'tayra';

/** a menu's back or close button: the round ✕ (ui-x, or the painted nv-x), or one whose label starts "Back" or "Close" */
export function isBackButton(btn: Element): boolean {
  if (btn.classList?.contains('ui-x') || btn.classList?.contains('nv-x')) return true;
  const label = (btn.getAttribute?.('aria-label') ?? '').trim().toLowerCase();
  return label.startsWith('back') || label.startsWith('close');
}

/** the screens a story plays on (StoryPlayer, App.tsx): their music, its level and the ambience are the story's own, picture by picture */
const STORY_SCREENS: ReadonlySet<string> = new Set(['story_cutscene', 'world_story', 'world_mid', 'world_gate', 'boss_intro', 'boss_defeat', 'ending_story', 'ending_tag', 'memory']);
export function storyScreen(screen: string): boolean {
  return STORY_SCREENS.has(screen);
}

class SoundEngine {
  private readonly c = new Conductor();

  constructor() {
    // Browsers only allow sound after a tap or key press: the first one wakes the audio up.
    // (We keep listening: phones suspend audio when another app takes over, and the next tap revives it.)
    if (typeof window !== 'undefined') {
      // get the audio ready now, so the first tap only has to switch it on (and so it just plays where the browser allows sound without a tap)
      window.setTimeout(() => this.c.unlock(), 0);
      // a key press wakes the sound too, but it is not a press on the "Sound" chip, so only touches and clicks count as `fromTap`
      for (const ev of ['pointerdown', 'touchend', 'keydown', 'click'] as const) window.addEventListener(ev, () => this.onInput(ev !== 'keydown'), { capture: true, passive: true });
      // the Android app holds the audio focus only while the game has sound (a muted game leaves the player's own music playing)
      this.focus(!this.c.muted);
    }
  }
  /** Android's audio focus wanted (sound on) or let go (muted): audioFocus.ts */
  private focus: (on: boolean) => void = wantAudioFocus;
  private onInput(fromTap: boolean) {
    this.c.unlock(fromTap);
    // Android sends nothing after a permanent loss of the focus (another app's music started): the player's next touch asks again
    if (this.away.has('focus') && !this.c.muted) this.focus(true);
  }

  // ------------------------------------------------------------------ settings
  get isMuted() {
    return this.c.muted;
  }
  toggleMute(): boolean {
    // a tap that only woke the sound up is not also a press on "Sound": otherwise the first tap on it would mute the game
    if (performance.now() - this.c.wokeAt < 700) return this.c.muted;
    this.c.setMuted(!this.c.muted);
    this.focus(!this.c.muted);
    return this.c.muted;
  }
  /** sound is wanted but still waiting for a first tap */
  get locked() {
    return this.c.locked;
  }
  get musicVolume() {
    return this.c.musicVol;
  }
  get sfxVolume() {
    return this.c.sfxVol;
  }
  setMusicVolume(v: number) {
    this.c.setMusicVolume(v);
  }
  setSfxVolume(v: number) {
    this.c.setSfxVolume(v);
  }
  unlock() {
    this.c.unlock(true);
  }
  /** a snapshot of what the audio is doing (used by tests) */
  /** the control test's line about the sound (light or full, buffer, sound lost) */
  report(): string {
    return this.c.report();
  }
  debug() {
    return this.c.debug();
  }

  // ------------------------------------------------------------------ music
  /** music for a non-cutscene screen (cutscenes choose their own, panel by panel) */
  screen(screen: string, world: number, isBoss: boolean, levelId = '', mini = 1, salt = 0, objective?: string) {
    // the stage's state (a dark zone, a danger, a boss phase) belongs to that stage: any other screen, or another stage, starts calm
    const stage = screen === 'playing' || screen === 'paused' ? levelId : '';
    if (stage !== this.stateStage) this.c.setMusicState(CALM);
    // (paused and played on in the lullaby, it stays the lullaby; begun again, the stage says so itself)
    const lulled = this.lulls && !!stage && stage === this.stateStage;
    this.stateStage = stage;
    // a story's player owns its music, its level and its ambience while it is up (its first picture's effect runs before this one)
    if (storyScreen(screen)) {
      this.c.setPaused(false);
      this.inPlay = false;
      this.c.setLowHealth(false);
      return;
    }
    this.held = null;
    this.c.storyMusic('keep');
    // (the pause menu plays the stage's own piece, muffled: SN-6. Asked for again, not "kept", so a look in the satchel from the pause menu
    // does not leave the satchel's loop playing under it)
    const s = sceneForScreen(screen === 'paused' ? 'playing' : screen, world, isBoss, levelId, mini, salt, objective);
    this.lulls = lulled; this.own = s;
    if (s && !lulled) this.c.setScene(s.id, { intensity: s.intensity, seed: s.seed, tempo: s.tempo, form: s.form });
    this.c.setPaused(screen === 'paused');
    this.inPlay = screen === 'playing';
    this.c.setLowHealth(this.lowHealth && this.inPlay);
  }
  /** the stage's own piece gives way to Meeca's lullaby, slowly; false: it comes back. Only while a stage is played: any other screen, and another stage, chooses its own again (StagePiece.music) */
  lullaby(on: boolean) {
    if (on === this.lulls || (on && !this.inPlay)) return; this.lulls = on; const s = this.own;
    if (on) this.c.setScene(LULLABY, { intensity: 0.35, fade: 3.5 }); else if (s) this.c.setScene(s.id, { intensity: s.intensity, seed: s.seed, tempo: s.tempo, form: s.form });
  }
  private lulls = false; private own: ReturnType<typeof sceneForScreen> = null;
  /** the stage is being played (not paused, nor under a view opened from the pause menu): the low-health heartbeat beats only then */
  private inPlay = false;
  private lowHealth = false;
  private stateStage = '';
  /** the story piece being held (see scenes.ts holdScene); cleared when any other music is chosen */
  private held: Held | null = null;
  storyPanel(panel: PanelInfo) {
    const h = holdScene(this.held, sceneForPanel(panel), panel, performance.now() / 1000);
    this.held = h.held;
    const s = h.scene;
    this.c.setScene(s.id, { intensity: s.intensity });
    // the storm belongs to the storm pictures only (the picture's own mood, never its chapter's title): the quiet scenes after it must
    // not keep the thunder
    this.c.setAmbient(panel.scene.mood === 'storm' ? 'thunderstorm' : 'gentle_breeze');
    this.c.warmStoryStings();
  }
  /** the story's hand on the music under a picture: keep, under (half), silence, swell (storyDirect.ts) */
  storyMusic(move: 'keep' | 'under' | 'silence' | 'swell') {
    this.c.storyMusic(move);
  }
  /** the short sting a story panel asks for, played once as its picture appears (see StoryPlayer) */
  storySting(name: string) {
    this.c.storySting(name);
  }
  setIntensity(v: number) {
    this.c.setIntensity(v);
  }
  setLowHealth(on: boolean) {
    this.lowHealth = on;
    this.c.setLowHealth(on && this.inPlay);
  }
  /** the court's drum (2-9.md NEW 2): every engine step on a stage with a tempo, its beat (tempo.ts tempoBeat) and game time */
  drumTick(beat: DrumBeat, gameNow: number, doubled = false) {
    this.c.drumTick(beat, gameNow, doubled);
  }
  /** a life is lost: game time stops here, and the drum's hits not yet sounded are cut */
  drumHold(gameNow: number) {
    this.c.drumHold(gameNow);
  }
  /** a hum stage's music, one engine step (3-4, ENG-34C; game/humMusic.ts): the clocks anchored, then each cue on the audio clock at its
   *  game time, at its pitch in the tune's key (humTune.ts stepMidi) */
  humTick(gameNow: number, cues: readonly HumCue[]) {
    this.c.humTick(gameNow);
    for (const q of cues) this.c.humCue(q.kind, stepMidi(q.step), q.g, q.dur);
  }
  /** the HUM COMPASS (humPoint.ts; ENG-37B): its level this step, 0..1 (pieces/humPiece.ts). Steps that stop renewing it let it fade */
  humPoint(level: number) {
    this.c.humPoint(level);
  }
  /** a quiet place (quietPlace.ts; ENG-W5E): the music away or back (asked every step), its one line, and the line's recording fetched ahead */
  quietPlace(on: boolean) {
    this.c.quiet(on);
  }
  /** a stage says how much of its tune is heard (StagePiece.soundsLike; ENG-SWIM): 1 all of it, 0 none */
  tuneShare(share: number) {
    this.c.quiet(share >= 1 ? false : share);
  }
  quietLine(name: PhraseName) {
    this.c.phrase(name);
  }
  warmQuiet() {
    this.c.warmPhrase();
  }
  /** the Night-Wing Monarch hums (audio/monarchHum.ts; pieces/monarchPiece.ts; DIRECT-65): asked every step */
  monarchHums(level: number, close: number, side: number, wings = 0) { this.c.monarchHums({ level, close, side, wings }); }
  /** the tune sinks as his eyes shut (audio/conductor.ts sinkMusic; DIRECT-65): how far, 0 to 1, every step */
  sinkMusic(k: number) { this.c.sinkMusic(k); }
  /** a lost life or a put-back: the hum's cues not yet sounded are cut */
  humHold(gameNow: number) {
    this.c.humHold(gameNow);
  }
  /** what is happening, for the music to follow (see audio/adaptive.ts): danger 0..1, dark 0..1, exit 0..1, puzzle 0..1, boss phase, mood */
  setMusicState(s: Partial<MusicState>) {
    this.c.setMusicState(s);
  }
  setAmbient(type: AmbientType | null) {
    this.worldAir = type;
    this.c.setAmbient(type && (this.stageAir ?? type));
  }
  private worldAir: AmbientType | null = null;
  private stageAir: AmbientType | null = null;
  /** a stage has an air of its own (StagePiece.soundsLike; ENG-SWIM), whatever the screens ask for meanwhile (a pause, and on again), till it says null */
  ownAir(type: AmbientType | null) {
    if (type === this.stageAir) return;
    this.stageAir = type;
    this.setAmbient(this.worldAir);
  }
  /** Dot's bubble opens in play: a soft chirp, once per line, and the music dips a moment (SN-7) */
  /** the Android app went to the background, or lost Android's audio focus (a call ringing, an alarm), or got it back: no sound while either holds */
  private away = new Set<'background' | 'focus'>();
  appHidden(away: boolean, why: 'background' | 'focus' = 'background') {
    if (away) this.away.add(why);
    else this.away.delete(why);
    this.c.appHidden(this.away.size > 0);
  }
  /** another app talks over the Android app for a moment: the game plays on, quieter */
  appDucked(on: boolean) {
    this.c.setDucked(on);
  }
  dotChirp() {
    this.c.dotChirp();
  }
  /** letter `index` of a story line has appeared: its speaker's voice says a syllable when one is due */
  speak(speaker: string, text: string, index: number, tone?: Tone) {
    this.c.speak(speaker, text, index, tone);
  }
  /** fetch the voices of these speakers (a story's cast, as it opens) */
  warmVoices(speakers: Iterable<string>) {
    this.c.warmVoices(speakers);
  }

  // ------------------------------------------------------------------ the old API (same names, new sounds)
  playJump() { this.c.fx('jump'); }
  playDoubleJump() { this.c.fx('doubleJump'); }
  /** Leaf Glide: 0 = the leaf opens, 1 = a little flutter while drifting, 2 = it folds away */
  playGlide(phase: 0 | 1 | 2) { this.c.fx('glide', phase); }
  playPunch() { this.c.fx('punch'); }
  playMegaPunch() { this.c.fx('megaPunch'); }
  playKick() { this.c.fx('kick'); }
  playWhoosh() { this.c.fx('whoosh'); }
  /** `material`: what was hit (see combat.ts) so a fur hit and a shell hit sound different */
  playHitImpact(isHeavy = false, material: Material = 'generic') { this.c.fx('hit', hitArg(isHeavy, material)); }
  playFlowerPickup(comboCount = 0) { this.c.fx('flower', comboCount); }
  playLeafPickup() { this.c.fx('leaf'); }
  playFruitPickup() { this.c.fx('fruit'); }
  playHeartPickup() { this.c.fx('heart'); }
  playSuperHeart() { this.c.fx('superHeart'); }
  playPowerUp(type: 'speed' | 'invincible' | 'magnet') { this.c.fx('power', type === 'speed' ? 0 : type === 'invincible' ? 1 : 2); }
  playVineGrab() { this.c.fx('vine'); }
  playTreeClimb() { this.c.fx('climb'); }
  playShrineUnlocked() { this.c.fx('shrine'); }
  playRelicFound() { this.c.fx('relic'); }
  playCritterRescued() { this.c.fx('critter'); }
  /** `type`: which animal fell, so each has its own last sound */
  playEnemyDefeated(type?: string) { this.c.fx('defeat', type ? enemyIndex(type) : undefined); }
  playPlayerHurt() { this.c.fx('hurt'); }
  playEagleScreech() { this.c.fx('eagle'); }
  /** `world` 1..10: each world's boss has its own voice */
  playBossRoar(world = 0) { this.c.fx('roar', world); }
  playVictory() { this.c.sting('victory'); }
  /** reaching the shrine: a short chime, the brightest of the results' star chimes (the victory sting plays when the Stage Cleared
   *  card lands: SN-5) */
  playExitChime() { this.c.fx('star', 2); }
  playDefeat() { this.c.sting('defeat'); }

  // ------------------------------------------------------------------ new
  playBossVictory() { this.c.sting('bossVictory'); }
  playLand(strength = 0.4) { this.c.fx('land', strength); }
  playStep() { this.c.fx('step'); }
  playCheckpoint() { this.c.fx('checkpoint'); }
  playOneUp() { this.c.fx('oneUp'); }
  playLevelStart() { this.c.fx('levelStart'); }
  /** phase: 0 warning, 1 launch, 2 impact */
  playPredator(kind: PredatorKind, phase: 0 | 1 | 2) { this.c.fx(`${kind}Call`, phase); }
  playUiTap() { this.c.fx('uiTap'); }
  playUiConfirm() { this.c.fx('uiConfirm'); }
  playUiBack() { this.c.fx('uiBack'); }
  /** a menu button pressed (outside play): a back or close button plays the back take, every other button the tap (SN-13) */
  playUiButton(btn: Element) {
    if (isBackButton(btn)) this.playUiBack();
    else this.playUiTap();
  }
  /** a star's own warm note, rising: 0 the first, 1 the second, 2 the third. (The end card asked for 1, 2, 3 till 12-24: the first star's note was never heard there, and the third's came twice) */
  playStar(i: number) { this.c.fx('star', i); }
  playPause(on: boolean) { this.c.fx(on ? 'pauseIn' : 'pauseOut'); }

  // ------------------------------------------------------------------ the review's missing sounds (SN-3, audio/sfxGame.ts)
  /** into the water: 0 a full plunge, 1 a body-sized splash, 2 a small dip */
  playSplash(size: 0 | 1 | 2 = 0) { this.c.fx('splash', size); }
  /** back at the flag, as the iris opens on him (SN-13: the second half of a lost life's two-part sound) */
  playRespawn() { this.c.fx('respawn'); }
  /** a puzzle kit's action by its event name (see PUZZLE_KIND); false when it has no sound of its own */
  playPuzzle(kind: string): boolean {
    const s = PUZZLE_KIND[kind];
    if (!s) return false;
    this.c.puzzleFx(s);
    return true;
  }

  // ------------------------------------------------------------------ the recorded set's own (polish-sfx: sounds that borrowed others)
  /** World 4's falling rock landing (it used to be a generic hit with a bell on top) */
  playRock() { this.c.fx('rock'); }
  /** the grit trickling down just before a rock lets go: a warning to hear */
  playRockWarn() { this.c.fx('rockWarn'); }
  /** 4-4's chimes swinging as the wind comes (they used to borrow the vine grab) */
  playWindChime() { this.c.fx('windChime'); }
  /** a mushroom or a springy pad throwing him up (it used to be the jump) */
  playBounce() { this.c.fx('bounce'); }
  /** a pushed log starting to roll (a wooden knock; the bark scrape that follows is the climb's) */
  playLog() { this.c.fx('log'); }
  /** a drifting log slides out from under its bank (river.ts logKnocks): soft on Normal, louder on Easy (sfxRec.ts KNOCK_DB) */
  playLogKnock(easy: boolean) { this.c.fx('knock', easy ? 1 : 0); }
  /** a soft wooden knock, for a thing that has no recording of its own: a wheel that comes round, ears that go up, a small laugh. What every piece built from 11-15 to 12-24 was heard and passed with
   *  (sfxRec.ts recFor); which piece says which word, and why: pieceSounds.test.ts (ENG-W5T) */
  playKnock() { this.c.fx('knock', 0); }
  /** a stone moves, stone on stone: `size` 0 (a tile, high and soft) to 1 (a great wall, low and full). Never faster than twice a second, however many move (sfxRec.ts) [ENG-W5T] */
  playStoneMoves(size: number) { this.c.fx('stoneMoves', size); }
  /** one great stone comes down, once (World 4's rocks, many and soft, are playRock); `more`: so many dB louder, in a hall with loud music (7-10) [ENG-W5T] */
  playRockFalls(more = 0) { this.c.fx('rockFalls', more); }
  /** a great stone door opens (7-5) [ENG-W5T] */
  playStoneDoor() { this.c.fx('stoneDoor'); }
  /** the giant's fist comes down (7-10): the heavy blow, under his hall's music [ENG-W5T] */
  playGiantFist() { this.c.fx('giantFist'); }
  /** a small stone clicks back into its place [ENG-W5T] */
  playStoneClick() { this.c.fx('stoneClick'); }
  /** somebody huge sniffs, out of the dark (pieces/tapCoalPiece.ts) [ENG-W9FIRE] */
  playSniff() { this.c.fx('sniff'); }
  /** what a stone that is somebody says without a word: the giant's laugh (beat by beat), his waking, a small one's grumble, its waking, its going home (audio/stoneVoice.ts) [ENG-W5T] */
  /** the giant asleep: one breath out, soft (pieces/golemPiece.ts) [ENG-W5T] */
  playGiantSleeps() { this.c.fx('giantBreath', 1); }
  /** a tree full of sleepers breathes out, once, low and soft, for two seconds (swoopBreath.ts) [ENG-SWIM] */
  /** a big soft one in her sleep: she sighs, a second long; she turns over and comes down beside him (swoopTurns.ts) [ENG-SWIM] */
  playSheSighs() { this.c.fx('sheSighs'); }
  playSheFlops() { this.c.fx('sheFlops'); }
  /** Pokey bites into a hedge of thorns, the `n`th time (S-1) [W8-PITCH-2] */
  playNibble(n: number) { this.c.fx('nibble', n); }
  /** a thick thorn strains, a second before it tears loose (S-1) [W8-PITCH-2] */
  playThornCreak() { this.c.fx('thornCreak'); }
  /** one soft beat of very large wings, somewhere below (8-6's second shadow; ENG-SWIM) */
  playSheBeats() { this.c.fx('sheBeats'); }
  playCatPurr(loud = 0.8) { this.c.fx('catPurr', Math.round(loud * 9)); }
  playSleepersBreathe() { this.c.fx('sleepersBreathe'); }
  stoneSays(say: 'ha' | 'wakes' | 'no' | 'stirs' | 'home', beat = 0) { if (say === 'wakes') this.c.fx('giantBreath'); this.c.stoneSays(say, beat); }
  /** a teapot's lid tapping and its whistle rising before it pours (`step` 0..7: pieces/darePiece.ts) [ENG-W5F] */
  playPot(step: number) { this.c.fx('kettle', step); }
  playRoadStep(semi: number) { this.c.fx('roadStep', semi); }
  /** the same, as soft as a petal's: for many in quick turns (pieces/babiesPiece.ts) [ENG-W5E] */
  playRoadStepSoft(semi: number) { this.c.fx('roadStepSoft', semi); }
  /** one small music-box note, `semi` over the C of 523 Hz; `soft`: under the tune (pieces/sleepwalkPiece.ts) [ENG-W6HERD] */
  playSleepNote(semi: number, soft = false) { this.c.fx('sleepNote', soft ? semi + 100 : semi); }
  /** a stone with a face hears him: one low stone note, and a short stone clunk on it: a small phone plays next to nothing of the note (pieces/facePiece.ts; SCOUT-W7) */
  playStoneHears() { this.c.fx('stoneHears'); this.c.puzzleFx('press'); }
  /** a very old stone sighs: it is not him it was waiting for (pieces/chairWallPiece.ts) [ENG-W6LIGHTS] */
  playStoneSigh() { this.c.fx('stoneSigh'); }
  /** one word out of a very great stone (the arms) [ENG-W6HERD] */
  playStoneWord() { this.c.fx('stoneWord'); }
  /** a small stone in its hollow: a breath out this long (s) (pieces/rollerPiece.ts) [ENG-W6HERD] */
  playStoneSighs(secs: number) { this.c.fx('stoneSighs', Math.round(secs * 10)); }
  /** a great stone head calls down to him: two notes, the second one's higher (pieces/headPiece.ts) [ENG-W7HEAD] */
  playHeadCall(n: 0 | 1, loud: number) { const v = Math.round(loud * 9); if (v > 0) this.c.fx('headCall', n * 10 + v); }
  /** a great stone head asleep: the first one low, the second higher, with a whistle; `loud` 0..1 (pieces/headPiece.ts) [ENG-W7HEAD] */
  playHeadSnore(n: 0 | 1, loud: number) { const v = Math.round(loud * 9); if (v > 0) this.c.fx('headSnore', n * 10 + v); }
  /** the wind leans on a tree and its wood gives (pieces/bentTreePiece.ts) [ENG-STEPFOOT] */
  playTreeCreak() { this.c.fx('treeCreak'); }
  /** something tickles in its throat: "hck" (0), and the cough (1) (pieces/bentTreePiece.ts) [ENG-STEPFOOT] */
  playMountainCough(n: 0 | 1) { this.c.fx('mountainCough', n); }
  /** a mountain asleep: one half of its breath, out (0) or in (1), or a short one out (2) (pieces/bentTreePiece.ts) [ENG-STEPFOOT] */
  playMountainSnore(way: 0 | 1 | 2 | 3 | 4) { this.c.fx('mountainSnore', way); }
  /** a jackfruit whistling: 0, up and away; else coming down for this many seconds, louder till it lands (pieces/jackfruitPiece.ts) [ENG-W6MUD] */
  playFruitWhistle(secs: number) { this.c.fx('fruitWhistle', Math.round(secs * 10)); }
  /** steam: 0 a hot foot comes down, small; 1 something cool has him, long (pieces/heatPiece.ts) [ENG-W9HEAT] */
  playHiss(size: 0 | 1) { this.c.fx('hiss', size); }
  /** the lunch bell, far off, once, and the birds go quiet with it; and both cut now (pieces/bellPiece.ts) [ENG-W6MUD] */
  playFarBell(side: -1 | 0 | 1, birds: boolean) { this.c.farBell(side, birds); }
  cutFarBell() { this.c.cutFarBell(); }
  /** the breath of a stone with a face: in, asked every step with how far through it is and how long is left; out, once, as it moves; all of them cut (pieces/facePiece.ts) [ENG-W6MUD] */
  breathIn(key: string, u: number, left: number, side = 0) { this.c.breathIn(key, u, left, side); }
  breathOut(key: string, side = 0) { this.c.breathOut(key, side); }
  /** water runs down a wall beside him: this wide (px), this near (0..1), on this side; asked several times a second while it does (pieces/wallWaterPiece.ts) [ENG-W5T] */
  waterRuns(wide: number, near: number, side: number) { this.c.waterRuns(wide, near, side); }
  cutBreath() { this.c.cutBreath(); }
  /** a war horn far above (World 4: the General's, no words; pieces/hornPiece.ts) */
  playHorn() { this.c.fx('horn'); }
  /** World 3's thorn vines lashing (they used to whoosh) */
  playThorns() { this.c.fx('thorns'); }
  /** a wooden gate swinging open (the secret thorn gate; the puzzle gates play it through playPuzzle) */
  playGate() { this.c.fx('gate'); }
  /** a crumbling ledge giving way (it used to be a heavy hit) */
  playCrumble() { this.c.fx('crumble'); }
  /** a recorded effect some way off: so much softer (dB, 0 or under), and to one side (-1 left .. 1 right): a wave of cracked tiles going behind him (pieces/crackPiece.ts) */
  playFar(fx: 'crumble' | 'rock', db: number, pan: number) { this.c.far(fx, db, pan); }
  /** a guardian's tell, the wind-up before its attack (SN-4): its own sound, `world` 1..10, 11 Thornbark */
  playBossTell(world: number) { this.c.fx('bossTell', world); }
  /** the boss card's name landing (SN-10) */
  playBossSlam() { this.c.fx('bossSlam'); }
  /** what he walks on, for the footsteps (sfxRec.ts WORLD_SURFACE) */
  setWorld(world: number) { this.c.surface = WORLD_SURFACE[world] ?? 'moss'; }
}

export const sound = new SoundEngine();

if (typeof window !== 'undefined' && /[?&]audiodebug=1/.test(window.location.search)) (window as unknown as { __sound: SoundEngine }).__sound = sound;
