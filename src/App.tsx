import { setPick11 } from './game/testlink1_1.ts';
import { loadSeedList, seedListSettled } from './game/gen2/seedList.ts';
import { handleBack } from './components/nav/backStack.ts';
import { PerfReadout } from './components/PerfReadout.tsx';
import React, { useEffect, useLayoutEffect, useRef, useState, useCallback } from 'react';
import type { GameScreen, LevelConfig, BossEntity } from './game/types.ts';
import { generateAllLevels } from './game/worldsData.ts';
import { mergeBest, type StageBest } from './game/stageBest.ts';
import { runDifficulty, startRun } from './game/difficulty.ts';
import { InputEngine } from './game/inputEngine.ts';
import { GameEngine, type StagePanelView } from './game/engine.ts';
import { enterWorld, pendingSheets } from './game/atlasLoader.ts';
import { setExtraLives, startingLives } from './game/assist.ts';
import { rollLayoutVariant, setLayoutVariant } from './game/stageGenerator.ts';
import { forgetLayout, layoutForEntry } from './game/layoutMemory.ts';
import { learnedSkills, newlyLearned, type SkillDef, type SkillId } from './game/skills.ts';
import { SkillLearned } from './components/SkillLearned.tsx';
import { GameHUD } from './game/../components/GameHUD.tsx';
import { Wayside } from './components/Wayside.tsx';
import type { GuideFeed, LessonFeed } from './components/dot/DotGuide.tsx';
import { MeecaWords } from './components/MeecaWords.tsx';
import { PieceWords } from './components/PieceWords.tsx';
import { PageWindows } from './components/PageWindows.tsx';
import { GuardCard } from './components/GuardCard.tsx';
import type { PageCount, PieceCard } from './game/stagePiece.types.ts';
import { controlStyle, subscribeControls, type ControlStyle } from './game/controlPrefs.ts';
import type { CoachStep } from './game/touchCoach.ts';
import { ControlSwitch } from './components/ControlSwitch.tsx';
import { WorldMap } from './game/../components/WorldMap.tsx';
import { TitleScreen } from './game/../components/TitleScreen.tsx';
import { letTitleGo } from './components/title/TitleScene.tsx';
import { StoryPlayer } from './game/../components/StoryPlayer.tsx';
import { INTRO_PANELS, WORLD_GATE, WORLD_MID, WORLD_STORIES, bossPanels, bossSpeaksFirst, talkAfter, thornbarkPanels } from './game/story.ts';
import { MEMORIES, endTagPanels, finalePanels, loadMemories, nextAfterBoss, saveMemories, withMemory, type MemoryId } from './game/storyChapters.ts';
import { WORLDS_DATA } from './game/worldsData.ts';
import { StatusModals } from './game/../components/StatusModals.tsx';
import { BossIntroCard } from './components/BossCards.tsx';
import { TAP_GUARD_MS } from './components/GameOverCard.tsx';
import { sound, storyScreen } from './game/audio.ts';
import { usePWAInstall } from './utils/usePWAInstall.ts';
import { enterWideMode, leaveWideMode } from './game/wideMode.ts';
import { FindReader } from './components/FindReader.tsx';
import { dotAwayInStory } from './game/dotAway.ts';
import { StagePanel } from './components/StagePanel.tsx';
import { FIND_BY_ID, allFound, loadFinds, saveFinds, withFind } from './game/finds.ts';
import { THORNBARK_LEVEL, gateFound, hasThornHeart, markGateFound, markThornHeart, maxHearts } from './game/secret.ts';
import { warmHeroAtlas } from './game/heroSprite.ts';
import { everyLevelAsks, everyLevelAsksDot } from './game/everyLevelAsks.ts';
import { BADGES, award, evaluate, type BadgeDef, type BadgeStore, type StageStats, recordStage } from './game/badges.ts';
import { anyCakeEaten, forgetCakes } from './game/w5Kit.ts';
import { loadBadgeStore, saveBadgeStore, loadCosmetic, saveCosmetic, type CosmeticChoice } from './game/badgeStore.ts';
import { Satchel, type SatchelTab } from './components/Satchel.tsx';
import { scenePanels, type SceneEntry } from './game/sceneList.ts';
import { loadPlayRecords, savePlayRecord, withRun, type PlayRecord } from './game/playRecords.ts';
import { ALL_FINDS, findStage } from './game/finds.ts';
import { inAppOf } from './game/deviceInfo.ts';
import { markSlowTipShown, slowTipShown, slowTipText } from './game/slowTip.ts';
import { BadgeToast } from './components/BadgeToast.tsx';
import { applyUpdate, autoUpdateAllowed } from './game/updates.ts';
import { backTo, cardUp } from './game/notThere.ts'; // (ENG-W6LEAF)
import { ControlTestDone, ControlTestGate, RecordingBadge, ctestLevelFor } from './components/ControlTestGate.tsx';
import { KIT_STAGE_ID, kitStageConfig, setKitStart } from './game/kitStage.ts';
import { FEEL_PAIR_ID, feelPairConfig } from './game/feelPairStage.ts';
import { CHASE_FIXTURE_ID, chaseFixtureConfig } from './game/chaseFixtureStage.ts';
import { wheelFixtureConfig, wheelFixtureFor } from './game/wheelFixtureStage.ts';
import { homeFixtureConfig, homeFixtureFor } from './game/homeFixtureStage.ts';
import { threadFixtureConfig, threadFixtureFor } from './game/threadFixtureStage.ts';
import { FeelPairClock } from './components/FeelPairClock.tsx';
import { ctestEnabled, isCtestStage, markCtestPlayed, recorder } from './game/playRecorder.ts';
import { guardBack } from './game/backGuard.ts';
import { DOT_STAGE_ID, MEECA_STAGE_ID, newStagesOn, stageTitle } from './game/extraStages.ts';
import { gateAfter, midSceneAfter, noteAfter } from './game/midScene.ts';
import { preloadStage, readyToStart } from './game/stagePreload.ts';
import { READY_MS, readyBuiltStage } from './game/stageReady.ts';
import { cardWaits, PICTURES_MS, watchPictures, whenPicturesIn } from './game/pictureHold.ts';
import { askList, fetchNext, fetchWhilePlaying, leaveLine, noPrologue, openFirst } from './game/nextFiles.ts';
import { openingFiles } from './game/storyOpening.ts'; // (ENG-W6LEAF)
import { withWorldPlate } from './game/plateData.ts';
import { holdLine, lineAhead, lineFree, lineHeld } from './audio/line.ts';
import { warmLateClips } from './game/heroClips.ts';
import { isEnding, medalCardMay, medalsFiled, medalsKept } from './components/medalShow.ts';
import { keepAwake, releasesStage, resumeAction, startLoaded, storyBefore, straightOnTo } from './components/screenFlow.ts';
import { bootDone } from './game/boot.ts';
import { front } from './front/link.ts';
import { keepScreenOn, nativeApp } from './game/appShell.ts';
import { ConfirmDialog } from './components/nav/Nav.tsx';
import { ScreenVeil, STAGE_LIVE_EVENT } from './components/ScreenVeil.tsx';
import { FIRST_NOTE_KEY, bossIntroKey, gateStoryKey, guardianCardKey, midStoryKey, worldStoryKey } from './game/storyFlags.ts';

function hasSeenWorldStory(w: number): boolean {
  try {
    return localStorage.getItem(worldStoryKey(w)) === '1';
  } catch {
    return false;
  }
}
function markWorldStorySeen(w: number) {
  try {
    localStorage.setItem(worldStoryKey(w), '1');
  } catch {}
}
/**
 * World 1's arrival scene (Dot's return and Meeca's first note) plays once, after stage 1-1 is first cleared:
 * a new player plays straight after the prologue, and the note arrives as the reward for the first stage.
 */
function hasSeenFirstNote(): boolean {
  try {
    return localStorage.getItem(FIRST_NOTE_KEY) === '1';
  } catch {
    return false;
  }
}
function markFirstNoteSeen() {
  try {
    localStorage.setItem(FIRST_NOTE_KEY, '1');
  } catch {}
}
/** the scene halfway through a world (after its 5th stage) plays once */
function hasSeenMidStory(w: number): boolean {
  try {
    return localStorage.getItem(midStoryKey(w)) === '1';
  } catch {
    return false;
  }
}
/** a guardian's card comes after its scene the first time only, in each save (UI-5; key 11 is Thornbark) */
function hasSeenGuardianCard(lvl: LevelConfig): boolean {
  try {
    return localStorage.getItem(guardianCardKey(lvl)) === '1';
  } catch {
    return false;
  }
}
function markGuardianCardSeen(lvl: LevelConfig) {
  try {
    localStorage.setItem(guardianCardKey(lvl), '1');
  } catch {}
}
function markMidStorySeen(w: number) {
  try {
    localStorage.setItem(midStoryKey(w), '1');
  } catch {}
}
/** a guardian's intro has been seen (a long one is shortened on the retries: storyBosses.ts RETRY_INTRO_LINES) */
function hasSeenBossIntro(w: number): boolean {
  try {
    return localStorage.getItem(bossIntroKey(w)) === '1';
  } catch {
    return false;
  }
}
function markBossIntroSeen(w: number) {
  try {
    localStorage.setItem(bossIntroKey(w), '1');
  } catch {}
}
/** the scene at the guardian's door, after a world's ninth stage (World 10's gate), plays once */
function hasSeenGateStory(w: number): boolean {
  try {
    return localStorage.getItem(gateStoryKey(w)) === '1';
  } catch {
    return false;
  }
}
function markGateStorySeen(w: number) {
  try {
    localStorage.setItem(gateStoryKey(w), '1');
  } catch {}
}

/**
 * Once progress is first written, ask the browser to keep this site's storage (saves and the offline game) rather than clear it when space
 * runs low. Asked once per visit, never waited on; a browser may say no or not ask at all, and nothing changes either way.
 */
let askedToKeepStorage = false;
function askToKeepStorage() {
  if (askedToKeepStorage) return;
  askedToKeepStorage = true;
  try {
    void navigator.storage?.persist?.()?.catch?.(() => {});
  } catch {
    /* not offered here */
  }
}

/** a key pressed in a text box or field (the testers' name and notes) belongs to the text, not the game */
export const typingIn = (t: EventTarget | null): boolean => !!t && t instanceof HTMLElement && (t.tagName === 'TEXTAREA' || t.tagName === 'INPUT' || t.isContentEditable);

export default function App() {
  const [screen, setScreen] = useState<GameScreen>('title');
  // the control test (#ctest in the address): the name screen first, then the test stage, recorded
  const [ctestGate, setCtestGate] = useState(() => ctestEnabled());
  const [recording, setRecording] = useState(false);
  // the test stage cleared: a thank-you instead of carrying on into the next stage of the game (holds the stage to replay)
  const [ctestDone, setCtestDone] = useState<LevelConfig | null>(null);
  const [allLevels, setAllLevels] = useState<LevelConfig[]>(() => generateAllLevels());
  const [activeLevel, setActiveLevel] = useState<LevelConfig>(() => allLevels[0]);
  const [selectedWorldId, setSelectedWorldId] = useState<number>(1);

  // where "Continue" goes: the first unlocked stage that has not been cleared yet (the last stage once all are)
  const resumeLevel = React.useMemo(
    () => allLevels.find((l) => (l.unlocked || l.miniIndex === 1 && l.worldIndex === 1) && !l.completed) ?? allLevels[allLevels.length - 1],
    [allLevels],
  );
  const resumeInfo = React.useMemo(() => {
    const cleared = allLevels.filter((l) => l.completed).length;
    if (cleared === 0) return null;
    const w = WORLDS_DATA[resumeLevel.worldIndex - 1] || WORLDS_DATA[0];
    return {
      where: `World ${w.id} · ${w.name}`,
      stage: stageTitle(resumeLevel.id),
      stars: allLevels.reduce((a, l) => a + (l.stars || 0), 0),
      cleared,
    };
  }, [allLevels, resumeLevel]);

  // (the front page reads the save itself, src/front/state.ts: told whenever a result was written, before it is painted again)
  useLayoutEffect(() => front()?.refresh(), [allLevels]);

  /**
   * the game in storage was just replaced (a save file loaded) or cleared (New Game): re-read every state kept from it, and forget the
   * last game's run. ONE list for both, so a state added later cannot be missed in one of them (audit C saves #3: the journal records
   * and the flashbacks seen were left out, and the old game's were written back into the new one). appStateReload.test.ts checks
   * every state App.tsx loads from storage is re-read here.
   */
  function reloadGameState(): LevelConfig[] {
    const fresh = generateAllLevels();
    setAllLevels(fresh);
    setActiveLevel(fresh[0]);
    setSelectedWorldId(1);
    setSecretFound(gateFound());
    setThornHeart(hasThornHeart());
    setHp(maxHearts());
    setMaxHp(maxHearts());
    setBadgeStore(loadBadgeStore());
    setCosmetic(loadCosmetic());
    setFoundIds(loadFinds());
    setSkills(learnedSkills());
    setPlayRecords(loadPlayRecords());
    setMemoriesSeen(loadMemories());
    setNewSkills([]);
    setFreshBadges([]);
    setLastStats(null);
    pendingStats.current = null;
    failsRef.current = {};
    return fresh;
  }

  // a save file was just loaded: re-read everything the game keeps in storage
  const onSaveLoaded = useCallback(() => {
    reloadGameState();
  }, []);

  // where the opening story was started from: the title's Story button returns to the title, a new game goes on to 1-1
  const [storyFrom, setStoryFrom] = useState<'title' | 'new'>('title');

  // New Game: progress has just been cleared from storage; rebuild everything from it and begin at stage 1-1
  const onNewGame = useCallback((skipStory: boolean) => {
    const fresh = reloadGameState();
    if (skipStory) {
      startLevel(fresh[0]);
    } else {
      // the prologue first: who Pokey and Meeca are, then stage 1-1
      setStoryFrom('new');
      setScreen('story_cutscene');
    }
  }, []);

  // Desktop PWA and saving utilities
  const {
    isInstallable,
    isInstalled,
    isIOS,
    installToDesktop,
    saveSnapshotToDesktop,
    saveProgressToDesktop,
  } = usePWAInstall();

  // Live HUD States
  const [hp, setHp] = useState<number>(() => maxHearts());
  const [maxHp, setMaxHp] = useState<number>(() => maxHearts());
  const [secretFound, setSecretFound] = useState<boolean>(() => gateFound());
  const [thornHeart, setThornHeart] = useState<boolean>(() => hasThornHeart());
  const [score, setScore] = useState<number>(0);
  const [currentCount, setCurrentCount] = useState<number>(0);
  const [targetCount, setTargetCount] = useState<number>(1);
  /** the guiding line Dot is saying (a stage tip, the goal, the sealed door): from the engine, shown by Wayside */
  const [guideLine, setGuideLine] = useState<GuideFeed | null>(null);
  const [distanceRatio, setDistanceRatio] = useState<number>(0);
  const [activePowerUp, setActivePowerUp] = useState<'speed' | 'invincible' | 'magnet' | null>(null);
  const [powerUpTimer, setPowerUpTimer] = useState<number>(0);
  /** Meeca's stage: its title card or its ending is up, so the HUD steps aside */
  const [cinematic, setCinematic] = useState(false);
  const [bossInfo, setBossInfo] = useState<{ name: string; hp: number; maxHp: number; phase: number; hits?: number; color?: string; entering?: boolean } | null>(null);
  const fight = activeLevel.objectiveType === 'boss_lair' ? bossInfo : null;
  const [lives, setLives] = useState<number>(3);
  const [isMuted, setIsMuted] = useState<boolean>(sound.isMuted);
  // Picks the tune for a stage. A new number each time a stage is entered gives a new composition; retrying keeps it.
  // ?music=1234 pins the number (handy for hearing a particular tune again).
  const [musicSalt, setMusicSalt] = useState<number>(() => {
    const pinned = Number(new URLSearchParams(window.location.search).get('music'));
    return Number.isFinite(pinned) && pinned > 0 ? pinned >>> 0 : (Math.random() * 0x7fffffff) | 0;
  });

  // Victory / Defeat snapshot states
  const [starsEarned, setStarsEarned] = useState<number>(1);
  const [clearTime, setClearTime] = useState<number>(0);
  /** this clear beat the stored best score (or was the first), and the best score now */
  const [newBest, setNewBest] = useState<boolean>(false);
  // skills Pokey has, and any this stage just taught him (shown on the new-skill card before the stage-cleared card)
  const [skills, setSkills] = useState<Set<SkillId>>(() => learnedSkills());
  const [newSkills, setNewSkills] = useState<SkillDef[]>([]);
  const [bestScore, setBestScore] = useState<number>(0);

  // Canvas and Engine refs
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const engineRef = useRef<GameEngine | null>(null);
  /** the short wait before a new engine is built (launchEngine): a second start inside it cancels the first, so two engines never run */
  const launchTimer = useRef(0);
  /** counts launches: a launch still waiting for its sheets is dropped when another starts or a menu comes up meanwhile */
  const launchSeq = useRef(0);
  /** the next level's files, fetched while he plays this one (nextFiles.ts): the list of levels it reads, whether now is a calm moment, and how to stop it */
  const levelsRef = useRef(allLevels), calmRef = useRef(true), stopAhead = useRef<(() => void) | null>(null);
  levelsRef.current = allLevels;
  // the pause menu is up (set by pauseGame, cleared by Resume and by each launch): a stage that finishes loading meanwhile starts paused
  const pausedRef = useRef(false);
  /** a stage is being played right now (stagePreload.ts then draws nothing on the canvas) */
  const inPlay = useCallback(() => !!engineRef.current?.inPlay(), []);
  const meecaEngine = useCallback(() => engineRef.current, []);
  // the first-stage lesson (see game/touchCoach.ts): which step is showing, and for which kind of touch controls
  const [coachStep, setCoachStep] = useState<CoachStep>(null);
  // a first-time lesson, for Dot to say in play (game/lessons.ts): numbered, as her lines are, so each is said once
  const [lesson, setLesson] = useState<LessonFeed | null>(null);
  // counts every start of a stage, so the in-stage story lines begin fresh on a retry
  const [runId, setRunId] = useState(0);
  const [coachStyle, setCoachStyle] = useState<ControlStyle>(() => controlStyle());
  useEffect(() => subscribeControls(() => setCoachStyle(controlStyle())), []);
  const inputEngineRef = useRef<InputEngine | null>(null);

  // Initialize Input Engine once
  useEffect(() => {
    inputEngineRef.current = new InputEngine();
    // (the control test: a blur that came while a finger was down, and was let pass: inputEngine.ts handleBlur)
    inputEngineRef.current.onBlurKept = () => recorder.glitch('blurKept', `fingers ${inputEngineRef.current?.touchesDown ?? 0}`);
    return () => {
      inputEngineRef.current?.destroy();
    };
  }, []);

  // ---- the Trophy Room: badges earned, and the rewards Pokey wears ----
  const [badgeStore, setBadgeStore] = useState<BadgeStore>(() => loadBadgeStore());
  const [cosmetic, setCosmetic] = useState<CosmeticChoice>(() => loadCosmetic());
  const [freshBadges, setFreshBadges] = useState<BadgeDef[]>([]);
  /** the guardian's card is up (after its scene, before the fight) */
  const [bossCard, setBossCard] = useState(false);
  // the one-time tip for a phone that can't keep up (slowTip.ts): opened inside an app's own browser, or far too slow in play
  const [slowTip, setSlowTip] = useState<string | null>(() =>
    typeof navigator !== 'undefined' && inAppOf(navigator.userAgent) && !slowTipShown() ? slowTipText(navigator.userAgent) : null,
  );
  const closeSlowTip = () => {
    markSlowTipShown();
    setSlowTip(null);
  };
  const [trophyFrom, setTrophyFrom] = useState<'title' | 'world_map' | 'paused'>('title');
  const [satchelTab, setSatchelTab] = useState<SatchelTab>('finds');
  /** open the satchel on a tab, from the start screen, the map or the pause menu */
  const openSatchel = (from: 'title' | 'world_map' | 'paused', tab: SatchelTab) => {
    setTrophyFrom(from);
    setSatchelTab(tab);
    setScreen('satchel');
  };
  /** how each stage was played, for Pokey's journal (playRecords.ts) */
  const [playRecords, setPlayRecords] = useState<Record<string, PlayRecord>>(() => loadPlayRecords());
  /** the scenes playing from the satchel's Scenes page, one after another ("Play all in order") */
  const [replay, setReplay] = useState<{ queue: SceneEntry[]; i: number } | null>(null);
  // ---- story finds: the notes, books and keepsakes picked up, and the one being read ----
  const [foundIds, setFoundIds] = useState<string[]>(() => loadFinds());
  // ---- flashbacks: the ones seen so far, and the one playing ----
  const [memoriesSeen, setMemoriesSeen] = useState<MemoryId[]>(() => loadMemories());
  const [memoryPlay, setMemoryPlay] = useState<{ id: MemoryId; back: 'victory' | 'satchel' } | null>(null);
  const markMemorySeen = (id: MemoryId) => {
    setMemoriesSeen((cur) => {
      const next = withMemory(cur, id);
      if (next !== cur) saveMemories(next);
      return next;
    });
  };
  const [reading, setReading] = useState<string | null>(null);
  calmRef.current = screen === 'playing' && !cinematic && !bossInfo && !reading;
  /** a story panel holding play (stagePanel.ts): its card shows until the engine says the hold is over */
  const [stagePanel, setStagePanel] = useState<StagePanelView | null>(null);
  const [pieceWords, setPieceWords] = useState<string | null>(null);
  const [pageCount, setPageCount] = useState<PageCount | null>(null);
  const [pieceCard, setPieceCard] = useState<PieceCard | null>(null);
  /** 1-1's help offer holds the stage (engine.ts onHelpOffer): the phone may sleep behind it */
  const [helpOffer, setHelpOffer] = useState(false);
  /** the find on screen was the last of the 30 */
  const [readingCompletes, setReadingCompletes] = useState(false);
  /** Dot was not by him as it opened: it is without her words (dotAway.ts) */
  const [readingAway, setReadingAway] = useState(false);
  /** true while a stage is paused because a find was just picked up (so closing the reader resumes it) */
  const pausedForFind = useRef(false);
  /** finds kept in play whose reader has not opened yet (each: is it the last of the 30) */
  const findsToShow = useRef(new Map<string, boolean>());
  const closeReader = () => {
    setReading(null);
    setReadingCompletes(false);
    if (pausedForFind.current) {
      pausedForFind.current = false;
      // closed while the pause menu is up (the app was put away with the reader open): the menu's Resume carries on, not this
      if (screen === 'playing') engineRef.current?.resume();
    }
  };
  /** what the last stage reported; folded in once its result has been saved (see the effect below) */
  const pendingStats = useRef<StageStats | null>(null);
  /** the same report, kept for the result card (stage cleared / out of lives) to show */
  const [lastStats, setLastStats] = useState<StageStats | null>(null);
  /** Game Overs per stage this visit (for the extra-lives offer); cleared when the stage is cleared */
  const failsRef = useRef<Record<string, number>>({});
  const [, bumpFails] = useState(0);
  const badgeCount = React.useMemo(
    () => evaluate({ store: badgeStore, levels: allLevels, gateFound: secretFound, thornHeart, finds: foundIds }).length,
    [badgeStore, allLevels, secretFound, thornHeart, foundIds],
  );
  useEffect(() => {
    // after a stage ends (the result is saved by now), or when the saved game changes: hand out whatever is newly earned
    const stats = pendingStats.current;
    // (a stage left with its run under way is filed on the screen it was left for)
    if (stats && !stats.left && screen !== 'victory' && screen !== 'game_over' && screen !== 'boss_defeat') return;
    pendingStats.current = null;
    // (World 5 cleared with no treat taken: that stage is off the record Not One Crumb reads)
    if (stats?.win && stats.id && stats.tookTreat === false) forgetCakes(stats.id);
    const base = stats ? recordStage(badgeStore, stats) : badgeStore;
    const r = award(base, { levels: allLevels, gateFound: secretFound, thornHeart, finds: foundIds, stage: stats ?? undefined, cakeFree: !anyCakeEaten() }, Date.now());
    const changed = !!stats || r.fresh.length > 0;
    if (!changed) return;
    setBadgeStore(r.store);
    saveBadgeStore(r.store);
    // the journal's record of how this stage went (its first clear is kept as it happened; a stage left unfinished is not a play)
    if (stats?.id && !stats.left) {
      const [w, m] = stats.id.split('-').map(Number);
      const here = ALL_FINDS.filter((f) => f.world === w && findStage(w, f.kind) === m && foundIds.includes(f.id)).map((f) => f.id);
      const rec = withRun(playRecords[stats.id] ?? null, stats, { finds: here, medals: r.fresh.map((b) => b.id), now: Date.now() });
      savePlayRecord(stats.id, rec);
      setPlayRecords((cur) => ({ ...cur, [stats.id as string]: rec }));
    }
    // a stage just ended: celebrate. Badges found when a save loads or the game opens are filed quietly.
    // (on the stage-cleared card they get a row of their own, with the medal chime when it comes in: UI-9)
    if (stats && r.fresh.length) {
      // (the stage-cleared card lists every medal of the run; anywhere else, the ones already popped in play don't pop again)
      // (and a guardian's ending keeps them for that card: medalShow.ts)
      setFreshBadges(medalsFiled(r.fresh, poppedInRun.current, screen));
      if (medalCardMay(screen)) sound.playShrineUnlocked();
    } else if (stats?.win && !medalCardMay(screen)) setFreshBadges([]); // (one that popped as he played and was lost again before the end is on no card)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [screen, allLevels, secretFound, thornHeart]);
  // a medal earned in the middle of a stage pops in at the top right away (Matt, 2026-10-31). Every 2 s while playing (not per frame) the
  // run so far is checked as if it ended now; nothing is saved here: the stage's end files the medals as before (and its card lists them).
  const poppedInRun = useRef<Set<string>>(new Set());
  useEffect(() => {
    poppedInRun.current = new Set();
  }, [runId]);
  useEffect(() => {
    if (screen !== 'playing') return;
    const t = window.setInterval(() => {
      const live = (engineRef.current as { liveStats?: () => StageStats } | null)?.liveStats?.();
      if (!live) return;
      const r = award(recordStage(badgeStore, live), { levels: allLevels, gateFound: secretFound, thornHeart, finds: foundIds, stage: live, cakeFree: !anyCakeEaten() }, Date.now());
      const fresh = r.fresh.filter((b) => !poppedInRun.current.has(b.id));
      if (!fresh.length) return;
      for (const b of fresh) poppedInRun.current.add(b.id);
      setFreshBadges(fresh);
      sound.playShrineUnlocked();
    }, 2000);
    return () => window.clearInterval(t);
  }, [screen, badgeStore, allLevels, secretFound, thornHeart, foundIds]);

  // the guardian's card belongs to this one visit to its scene
  useEffect(() => {
    if (screen !== 'boss_intro') setBossCard(false);
  }, [screen]);
  // the stage-cleared card showed this run's medals in its own row (UI-9): no pop-up for the same medals once the card closes
  // (nor over a guardian's ending; whoever comes out of one past that card has them on the next screen: medalShow.ts)
  const ending = isEnding(screen, memoryPlay?.back);
  const medalsAt = useRef({ victory: false, ending: false });
  useEffect(() => {
    const from = medalsAt.current, to = { victory: screen === 'victory', ending };
    medalsAt.current = to;
    const kept = medalsKept(freshBadges, poppedInRun.current, from, to);
    if (kept !== freshBadges) setFreshBadges(kept);
    if (from.ending && !to.ending && !to.victory && kept.length) sound.playShrineUnlocked();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [screen, ending]);
  const changeCosmetic = (c: CosmeticChoice) => {
    setCosmetic(c);
    saveCosmetic(c);
  };

  // a new build was installed in the background: swap to it at a calm moment, never in the middle of a stage
  const [updateReady, setUpdateReady] = useState(false);
  useEffect(() => {
    const onUpdate = () => setUpdateReady(true);
    window.addEventListener('sloth-update-ready', onUpdate);
    return () => window.removeEventListener('sloth-update-ready', onUpdate);
  }, []);
  useEffect(() => {
    if (updateReady && (screen === 'title' || screen === 'world_map') && autoUpdateAllowed()) {
      // wait while a pop-up is open (a pasted save code, the guide): the page comes back as it was, minus what was typed
      const go = () => {
        if (!document.querySelector('[role="dialog"]')) void applyUpdate();
      };
      go();
      const id = window.setInterval(go, 2000);
      return () => window.clearInterval(id);
    }
  }, [updateReady, screen]);
  // every time the title shows, look for a newer build (see main.tsx)
  useEffect(() => {
    if (screen === 'title') window.dispatchEvent(new Event('sloth-check-update'));
  }, [screen]);

  // nothing needs the game loop on the menu and story screens, nor the stage it was playing: letting go of the engine frees that
  // stage's world (its terrain, creatures and effects) while the menus are up; the next stage builds a new one. A memory replayed
  // from the pause menu's Trophy Room plays over the paused stage instead (screenFlow.ts: freeing it froze Resume, Matt 2026-10-26)
  const stageReleased = useRef(false);
  useEffect(() => {
    if (releasesStage(screen, { trophyFrom, memoryBack: replay ? 'satchel' : memoryPlay?.back ?? null })) {
      engineRef.current?.stop();
      engineRef.current = null;
      launchSeq.current++;
      stageReleased.current = true;
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [screen]);

  // switching apps or locking the phone mid-jump must not drop the player back into live play
  useEffect(() => {
    if (screen !== 'playing') return;
    const onHide = () => {
      if (document.hidden) pauseGame();
    };
    document.addEventListener('visibilitychange', onHide);
    window.addEventListener('pagehide', pauseGame);
    return () => {
      document.removeEventListener('visibilitychange', onHide);
      window.removeEventListener('pagehide', pauseGame);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [screen]);

  // fetch the painted hero while the title is showing
  useEffect(() => {
    warmHeroAtlas();
  }, []);

  // a stage is starting: the menus' own big pictures go (title/TitleScene.tsx letTitleGo; they fade back in over their soft copy)
  useEffect(() => {
    if (screen === 'playing') letTitleGo();
    else if (screen !== 'paused') void front()?.wake();
  }, [screen]);
  // Update body dataset state for CSS and accessibility hooks
  useEffect(() => {
    let bodyState = 'title';
    if (screen === 'playing') bodyState = 'playing';
    else if (screen === 'paused') bodyState = 'paused';
    else if (screen === 'victory' || screen === 'game_over' || screen === 'story_ending') bodyState = 'gameover';
    else if (screen === 'world_map') bodyState = 'map';
    document.body.dataset.state = bodyState;
  }, [screen]);

  // Music and ambience follow the screen. Cutscenes pick their own music panel by panel (see StoryPlayer).
  useEffect(() => {
    const w = activeLevel.worldIndex;
    sound.screen(screen, w, activeLevel.objectiveType === 'boss_lair', activeLevel.id, activeLevel.miniIndex, musicSalt, activeLevel.objectiveType);
    const worldAmbient = (WORLDS_DATA[w - 1] || WORLDS_DATA[0]).ambientType;
    sound.setWorld(w);
    if (screen === 'playing' || screen === 'paused') sound.setAmbient(worldAmbient);
    else if (screen === 'title' || screen === 'world_map') sound.setAmbient('gentle_breeze');
    // (a story's ambience is its own, picture by picture: StoryPlayer)
    else if (!storyScreen(screen)) sound.setAmbient(null);
  }, [screen, activeLevel, musicSalt]);

  // the front page stands from the first moment (index.html); any other screen has it step aside
  useEffect(() => {
    if (screen !== 'title') bootDone();
  }, [screen]);

  // Check URL parameters (?autostart=1); the same keys after # work too, since a shared Claude link passes on only the # part
  useEffect(() => {
    const params = new URLSearchParams(`${window.location.search.slice(1)}&${window.location.hash.slice(1)}`);
    // (dev only: ?fixture=chase opens a real laid chase with its nuts and fruit, before 1-8 exists: chaseFixtureStage.ts)
    // (and ?fixture=wheel / wheel-right [&wheel=<row>] a real laid water wheel on World 2's ground, before 2-6 is built: wheelFixtureStage.ts)
    // (and ?fixture=home [&seed=<n>] the out-and-back toy with the mail boat race and the post, before 2-7 is built: homeFixtureStage.ts)
    const fixture = params.get('fixture') === 'chase' ? chaseFixtureConfig() : (wheelFixtureConfig(params.get('fixture'), params.get('wheel')) ?? homeFixtureConfig(params.get('fixture'), params.get('seed')) ?? threadFixtureConfig(params.get('fixture')));
    if (fixture) {
      setActiveLevel(fixture);
      launchEngine(fixture);
      return;
    }
    // (the page has just renewed itself from a level's title card: straight back to that level, notThere.ts, ENG-W6LEAF)
    const back = backTo(), on = back ? allLevels.find((l) => l.id === back) : undefined;
    if (on) {
      setActiveLevel(on);
      launchEngine(on);
      return;
    }
    if (params.get('autostart') === '1') {
      // ?level=5-10 jumps straight to that stage (handy for checking a boss)
      const wanted = params.get('level');
      // (?level=kit is the puzzle kit's test room, which is in no world's list: kitStage.ts)
      // (&room=seesaw starts the test room at that room's door)
      if (wanted === KIT_STAGE_ID) setKitStart(params.get('room'));
      // (?level=feel-pair: the vine field's feel test, a QA build only, straight in with no story: feelPairStage.ts)
      if (wanted === FEEL_PAIR_ID && feelPairConfig()) {
        playFeelRoom();
        return;
      }
      startLevel(allLevels.find((l) => l.id === wanted) ?? (wanted === KIT_STAGE_ID ? kitStageConfig() : allLevels[0]));
    }
  }, []);

  // when the Game Over card came up (its tap guard)
  const gameOverAt = useRef(0);
  // The Android app (reference/PLAY-STORE.md): the phone's Back button, and the app going to the background or a call coming in.
  // Back closes the open window first (the back stack, nav/backStack.ts), then: play pauses, the pause menu resumes, the end cards go to the map, the map goes to the
  // title, the title asks "Leave the game?", and every other screen gets an Escape (a story skips, the start menu closes).
  const [askLeave, setAskLeave] = useState(false);
  const androidBack = useRef<() => void>(() => {});
  androidBack.current = () => {
    // whatever is newest on screen owns Back: an open pop-up closes, a screen's Back button goes back (nav/backStack.ts)
    if (handleBack()) return;
    const esc = () => window.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', code: 'Escape', bubbles: true }));
    if (screen === 'playing') pauseGame();
    else if (screen === 'paused') resumeGame();
    else if (screen === 'victory' || screen === 'game_over') {
      if (screen === 'victory' && newSkills.length > 0) setNewSkills((q) => q.slice(1));
      else {
        engineRef.current?.stop();
        setScreen('world_map');
      }
    } else if (screen === 'world_map') setScreen('title');
    else if (screen === 'title' && !document.querySelector('.mf-scrim, .ui-scrim')) setAskLeave(true);
    else esc();
  };
  // the Android app keeps the screen on only while a stage is played; a menu, the map, a story, a find's reader or the help offer lets
  // the phone sleep (KeepAwakePlugin.java; screenFlow.ts keepAwake)
  useEffect(() => {
    keepScreenOn(keepAwake(screen, { reading: !!reading, offer: helpOffer }));
  }, [screen, reading, helpOffer]);
  const androidAway = useRef<() => void>(() => {});
  androidAway.current = () => {
    if (screen === 'playing') pauseGame();
  };
  useEffect(() => {
    if (!nativeApp()) return;
    let gone = false;
    const subs: { remove: () => Promise<void> }[] = [];
    void import('@capacitor/app').then(async ({ App: CapApp }) => {
      const add = [
        await CapApp.addListener('backButton', () => androidBack.current()),
        await CapApp.addListener('pause', () => {
          sound.appHidden(true);
          androidAway.current();
        }),
        await CapApp.addListener('resume', () => sound.appHidden(false)),
      ];
      if (gone) add.forEach((h) => void h.remove());
      else subs.push(...add);
    });
    // (sent by AudioFocusPlugin.java: 'lost' when a call rings, an alarm sounds, another app plays or a request is refused; 'duck' when
    // another app speaks for a moment, like directions; 'back' when the sound is ours again)
    const onFocus = (e: Event) => {
      const state = (e as Event & { state?: string }).state;
      sound.appHidden(state === 'lost', 'focus');
      sound.appDucked(state === 'duck');
    };
    window.addEventListener('sloth-audio-focus', onFocus);
    return () => {
      gone = true;
      subs.forEach((h) => void h.remove());
      window.removeEventListener('sloth-audio-focus', onFocus);
    };
  }, []);
  useEffect(() => {
    if (screen === 'game_over') gameOverAt.current = performance.now();
  }, [screen]);
  // Global Key listeners for Pause (Esc / P) and Title start (Space / Enter)
  useEffect(() => {
    const handleGlobalKey = (e: KeyboardEvent) => {
      // (typing in a text box, the testers' notes: the keys are the words, never the game's: P, R, Space were eaten, Matt 11-06)
      if (typingIn(e.target)) return;
      // Escape is the keyboard's Back: the newest pop-up or screen Back takes it first (nav/backStack.ts)
      if (e.code === 'Escape' && !e.repeat && handleBack()) {
        e.preventDefault();
        return;
      }
      if (e.code === 'KeyM' && !e.repeat && !document.querySelector('.ui-scrim, .mf-scrim textarea') && (screen === 'playing' || screen === 'paused' || screen === 'title')) {
        handleToggleMute();
        return;
      }
      // (the title: Space and Enter press its own Play, TitleScreen.tsx, through the how-to and the mode card like a tap)
      if (screen === 'playing') {
        if (e.code === 'Escape' || e.code === 'KeyP') {
          e.preventDefault();
          pauseGame();
        }
      } else if (screen === 'paused') {
        if (e.code === 'Escape' || e.code === 'KeyP') {
          e.preventDefault();
          resumeGame();
        } else if (e.code === 'KeyR') {
          e.preventDefault();
          restartLevel();
        }
      } else if (screen === 'victory') {
        if (e.code === 'Space' || e.code === 'Enter') {
          e.preventDefault();
          // a new-skill card is showing: the key dismisses it first
          if (newSkills.length > 0) setNewSkills((q) => q.slice(1));
          else handleNextStage();
        }
      } else if (screen === 'game_over') {
        // (the card's half-second guard holds for the keys too: GameOverCard.tsx TAP_GUARD_MS, AN-1)
        if ((e.code === 'Space' || e.code === 'Enter') && performance.now() - gameOverAt.current >= TAP_GUARD_MS) {
          e.preventDefault();
          continueRun();
        }
      }
    };

    window.addEventListener('keydown', handleGlobalKey);
    return () => window.removeEventListener('keydown', handleGlobalKey);
  }, [screen, activeLevel, allLevels, resumeLevel, newSkills]);

  // Start a specific level
  /** the game's first stage (the prologue plays before it) */
  const firstStageId = allLevels[0].id;
  const startLevel = useCallback((lvl: LevelConfig) => {
    // a stage in another world lets the last world's sheets go before this one's story or boss intro loads its own (atlasLoader.ts)
    enterWorld(lvl.worldIndex);
    if (!new URLSearchParams(window.location.search).get('music')) setMusicSalt((Math.random() * 0x7fffffff) | 0);
    // (its proven seed list starts loading now, behind the story or the boss card: gen2/seedList.ts; nothing for a stage with none)
    void loadSeedList(lvl.id);
    // a stage rolls its layout the first time it is entered and keeps it from then on (a retry keeps it too)
    setLayoutVariant(layoutForEntry(lvl));
    setActiveLevel(lvl);
    setSelectedWorldId(lvl.worldIndex);

    // the story before the stage, by whatever door it was entered (screenFlow.ts storyBefore): the prologue before the game's first
    // stage (it goes on into that stage), a world's arrival scene on a first visit, a guardian's intro before the fight
    const before = storyBefore(lvl, { firstStage: lvl.id === firstStageId, worldSeen: hasSeenWorldStory(lvl.worldIndex) });
    if (before === 'prologue') {
      setStoryFrom('new');
      setScreen('story_cutscene');
    } else if (before) setScreen(before);
    else launchEngine(lvl);
  }, []);

  // dev only: jump straight into any level (for testing and screenshots); `layout` picks a roll (the designed one when left out)
  if (import.meta.env.DEV && typeof window !== 'undefined') {
    // (and the test link's 1-1 pick, for a still of a picked roll: stage.ts --roll, tools/engine/runs/stills-at.mjs; TEST-LINK ONLY)
    (window as unknown as { __setPick11?: typeof setPick11 }).__setPick11 = setPick11;
    (window as unknown as { __play?: (id: string, layout?: number) => void }).__play = (id: string, layout?: number) => {
      const lvl = id === THORNBARK_LEVEL.id ? THORNBARK_LEVEL : id === FEEL_PAIR_ID ? feelPairConfig() : id === CHASE_FIXTURE_ID ? chaseFixtureConfig() : (wheelFixtureFor(id) ?? homeFixtureFor(id) ?? threadFixtureFor(id) ?? allLevels.find((l) => l.id === id));
      if (lvl) {
        if (layout !== undefined) setLayoutVariant(layout);
        setActiveLevel(lvl);
        launchEngine(lvl);
      }
    };
  }

  // dev only: the running engine, for screenshots and tests (the one hook: the engine used to set window.__engine to itself as it was
  // made, which replaced this function with an engine object, so a script's __engine() threw after a Play again)
  if (import.meta.env.DEV && typeof window !== 'undefined') {
    (window as unknown as { __engine?: () => unknown }).__engine = () => engineRef.current;
  }

  // dev only: lose every life at once (to test Game Over and Continue)
  if (import.meta.env.DEV && typeof window !== 'undefined') {
    (window as unknown as { __kill?: () => void }).__kill = () => {
      const eng = engineRef.current as unknown as { loseLife: (r: string) => void; lives: number } | null;
      if (eng) for (let i = 0; i < 12 && eng.lives > 0; i++) eng.loseLife('pit');
    };
  }

  // dev only: open a story screen for a level (boss_intro, boss_defeat, world_story) for screenshots
  if (import.meta.env.DEV && typeof window !== 'undefined') {
    (window as unknown as { __story?: (id: string, screen: string) => void }).__story = (id: string, scr: string) => {
      const lvl = id === THORNBARK_LEVEL.id ? THORNBARK_LEVEL : allLevels.find((l) => l.id === id);
      if (!lvl || (/^boss_(intro|card)$/.test(scr) && !bossSpeaksFirst(lvl))) return;
      setActiveLevel(lvl);
      // ('boss_card': the guardian's card that follows its scene)
      setBossCard(scr === 'boss_card');
      setScreen((scr === 'boss_card' ? 'boss_intro' : scr) as never);
    };
  }

  // dev only: the stage-cleared card for a stage with this many stars, as if it had just been won (for screenshots; with a stage's own
  // count chip, the widest words a stage says today, "Grandma's things", so the screen check judges it: fernPiece.ts; `found` puts other
  // words and things on that chip, for a still of the widest case; `more` what the level itself says: its deed, `less`)
  if (import.meta.env.DEV && typeof window !== 'undefined') {
    (window as unknown as { __win?: (id: string, stars: number, medals?: string[], found?: StageStats['found'], more?: Partial<StageStats>) => void }).__win = (id: string, stars: number, medals?: string[], found?: StageStats['found'], more?: Partial<StageStats>) => {
      const lvl = id === THORNBARK_LEVEL.id ? THORNBARK_LEVEL : allLevels.find((l) => l.id === id);
      if (!lvl) return;
      setActiveLevel(lvl);
      setStarsEarned(stars);
      setClearTime(154);
      setScore(4210);
      setNewBest(true);
      setLastStats({ win: true, stars, livesLost: 0, heartsLost: 1, floraTotal: 36, floraCollected: 31, timeSec: 154, timeLimit: 300, maxStompChain: 2, maxCombo: 3, stomps: 4, kills: { snake: 3, frog: 2 }, seen: [], id, found: found ?? { words: "Grandma's things", got: 1, of: 2, things: [{ id: 'locket', name: 'locket', found: true }, { id: 'thimble', name: 'thimble', found: false }] }, ...more } as StageStats);
      setFreshBadges(medals ? BADGES.filter((b) => medals.includes(b.id)) : []);
      setScreen('victory');
    };
  }

  // dev only: show the new-medal toast for these medal ids (for screenshots)
  if (import.meta.env.DEV && typeof window !== 'undefined') {
    (window as unknown as { __medals?: (ids: string[]) => void }).__medals = (ids: string[]) => setFreshBadges(BADGES.filter((b) => ids.includes(b.id)));
  }

  // the next stage's sheets, got ready behind a card: the stage-cleared card (only for a next stage in this same world, so the sheets
  // of the stage just played are kept for a replay), a world's story or a boss intro (the stage about to start)
  useEffect(() => {
    // (its files too, whatever world it is in: nothing is decoded, nextFiles.ts)
    const ready = (lvl: LevelConfig, make: boolean) => void fetchNext(lvl.id).then((all) => { if (all && make) void preloadStage(lvl, canvasRef.current, inPlay); });
    if (screen === 'victory' && nextStage && !ctestEnabled()) ready(nextStage, nextStage.worldIndex === activeLevel.worldIndex);
    else if ((screen === 'world_story' && !storyAfterClear.current) || screen === 'boss_intro') {
      // (the story before it opens first: its painting had the line to itself by storyOpening.ts, and the level's files came in beside it here. 6-10's was in after 11 s and Pokey after 27; ENG-STEPFOOT, 1-1)
      let on = true;
      void lineFree(20000).then(() => { if (on) ready(activeLevel, true); });
      return () => { on = false; };
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [screen, activeLevel.id]);

  // the testers' stage (#ctest): the one picked on the front page, any of World 1 (playRecorder.ts CTEST_STAGES, R-165.343), as Play
  // builds it, its own goal, a fresh roll of its proven list each run on the tester's own setting (stageGenerator.ts: provenSeedFor)
  const [ctestPick, setCtestPick] = useState<string | null>(null);
  const ctestLevel = (id: string | null): LevelConfig | null => ctestLevelFor(allLevels, id);
  const ctestDraw = () => {
    setLayoutVariant(rollLayoutVariant());
  };
  // and its sheets, loaded, decoded and drawn once while the tester reads the front page and types a name: started only at Start, a slow
  // connection had the eagle's and the snakes' sheets arrive mid-run and stall the frames they first drew in (QA 2026-10-29, Safari 18,
  // 130-220 ms right after each 'sheet' line)
  // (the stage picked: a new pick loads its own)
  useEffect(() => {
    if (!ctestGate) return;
    const lvl = ctestLevel(ctestPick);
    if (lvl) {
      void loadSeedList(lvl.id);
      void preloadStage(lvl, canvasRef.current, inPlay);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [ctestGate, ctestPick]);

  // the questions after a tester's run are up: the stage's sheets are got ready again while they are answered (Play again rolls its layout)
  useEffect(() => {
    if (!ctestDone) return;
    void preloadStage(ctestDone, canvasRef.current, inPlay);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [ctestDone]);

  // World 8's flashback (the promise) plays inside its world card: it counts as seen once that card opens
  useEffect(() => {
    if (screen === 'world_story' && activeLevel.worldIndex === 8) markMemorySeen('promise');
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [screen, activeLevel.worldIndex]);

  // dev only: play a flashback
  if (import.meta.env.DEV && typeof window !== 'undefined') {
    (window as unknown as { __memory?: (id: MemoryId) => void }).__memory = (id: MemoryId) => {
      setMemoryPlay({ id, back: 'satchel' });
      setScreen('memory');
    };
  }

  /** true while World 1's arrival scene plays as the reward after clearing 1-1 (it then goes on to the stage-cleared card) */
  const storyAfterClear = useRef(false);
  const continueAfterWorldStory = (lvl: LevelConfig) => {
    if (storyAfterClear.current) {
      storyAfterClear.current = false;
      markFirstNoteSeen();
      setScreen('victory');
      return;
    }
    markWorldStorySeen(lvl.worldIndex);
    if (lvl.objectiveType === 'boss_lair' && bossSpeaksFirst(lvl)) setScreen('boss_intro');
    else launchEngine(lvl);
  };

  const launchEngine = useCallback((lvl: LevelConfig) => {
    enterWorld(lvl.worldIndex);
    clearTimeout(launchTimer.current);
    if (engineRef.current) {
      engineRef.current.stop();
      engineRef.current = null;
    }

    // wide mode: the browser bars go away so the game gets the whole screen (works from the tap that started play)
    enterWideMode();

    setCoachStep(null);
    setLesson(null);
    setHelpOffer(false);
    // (a new stage starts with no boss: the last fight's name and bar must not show for a frame: UI-7)
    setBossInfo(null);
    setRunId((n) => n + 1);
    setHp(maxHearts());
    setMaxHp(maxHearts());
    setLives(startingLives());
    setScore(0);
    setCurrentCount(0);
    setTargetCount(0); // (the engine sends the real goal on its first frame: the plan's number can be wrong, UI-22)
    setGuideLine(null);
    setDistanceRatio(0);
    setScreen('playing');
    pausedRef.current = false;
    stageReleased.current = false;

    // the stage's picture sheets, loaded and decoded behind the menu (stagePreload.ts): what is still on its way gets a moment more,
    // so the first frames of play are not the browser decoding a 10 to 20 MB sheet (QA's 376 to 472 ms freezes as a stage began)
    const seq = ++launchSeq.current;
    const launchAt = performance.now();
    // (every picture asked for from here until the stage opens is waited for: pictureHold.ts)
    // (and until they are in, the phone's line is theirs: the level's music comes after them, audio/line.ts; what is fetched ahead stops. What it opens with is fetched first, the floor before the forest, and only then is it built: nextFiles.ts)
    const unwatch = watchPictures();
    // (and a picture that is not on the server any more: the page is of an older version and renews itself, once, or the picture is given up: notThere.ts, ENG-W6LEAF)
    cardUp(lvl.id, inPlay, () => { launchSeq.current++; }); // (its end is the watch's: pictureHold.ts)
    whenPicturesIn(holdLine());
    stopAhead.current?.(); stopAhead.current = null;
    // (and first of all Pokey himself and what stands at his feet: a story before the level has stopped them on their way, and no level's list names them)
    everyLevelAsks();
    const waited = cardWaits(), first = openFirst(lvl.id, PICTURES_MS - 8000, () => seq === launchSeq.current).then(() => { everyLevelAsksDot(); waited(performance.now() - launchAt); });
    // (the mode this run is played on: a change in the menu applies from the next stage, so this is the one its results are kept with)
    startRun(lvl.id);
    // (the 'launch' moment, the lead 11-06: each phase from the tap to the first frame, so testers' real phones give the true split)
    const at = { ready: 0, timer: 0, built: 0 };
    // (and the stage's proven seed list, its own file since R-165.112: in memory before the engine builds the stage, so the play's seed is
    // drawn from it; a load that fails or stalls plays the stage's stand-in, a proven layout too: gen2/seedList.ts seedListSettled)
    void Promise.all([first.then(() => (seq === launchSeq.current ? readyToStart(lvl, canvasRef.current, inPlay) : undefined)), seedListSettled(lvl.id)]).then(() => {
      at.ready = performance.now();
      if (seq !== launchSeq.current) { unwatch(); return; }
      // Slight delay to allow canvas element mounting
      launchTimer.current = window.setTimeout(() => {
        if (!canvasRef.current || !inputEngineRef.current) { unwatch(); return; }
        at.timer = performance.now();
        // The input engine outlives each stage, so drop any direction left over from the last one.
        inputEngineRef.current.clearAll();

        let engine: GameEngine;
        try {
        setStagePanel(null);
        setPieceWords(null);
        setPageCount(null);
        setPieceCard(null);
        engine = new GameEngine(canvasRef.current, lvl, inputEngineRef.current, {
          onFatal: () => setScreen('world_map'),
          onStagePanel: (v) => setStagePanel(v),
          onPieceWords: (v) => setPieceWords(v),
          onWindows: (v) => setPageCount(v && { ...v }),
          onCard: (v) => setPieceCard(v),
          onSlowDevice: () => {
            if (!slowTipShown()) setSlowTip(slowTipText(navigator.userAgent));
          },
          // (the last few ride along: two lines in one frame are both said, DotGuide.tsx GuideFeed)
          onGuide: (text, seconds, passed, o) =>
            setGuideLine((g) => {
              const line = { text, ms: seconds * 1000, n: (g?.n ?? 0) + 1, ...(passed ? { passed } : {}), ...(o?.teach ? { teach: true as const } : {}), ...(o?.gustLane !== undefined ? { gustLane: o.gustLane } : {}), ...(o?.lock ? { lock: true as const } : {}), ...(o?.who ? { who: o.who } : {}), ...(o?.warn ? { warn: true as const } : {}), ...(o?.laid ? { laid: true as const } : {}), ...(o?.waitMs ? { waitMs: o.waitMs } : {}), ...(o?.pastX !== undefined ? { pastX: o.pastX } : {}), ...(o?.lost ? { lost: o.lost } : {}), ...(o?.about?.length ? { about: o.about } : {}), ...(o?.closes ? { closes: o.closes } : {}), ...(o?.thing ? { thing: o.thing } : {}), ...(o?.moment ? { moment: o.moment } : {}), ...(o?.place ? { place: o.place } : {}), ...(o?.room !== undefined ? { room: o.room } : {}), ...(o?.leaves !== undefined ? { leaves: o.leaves } : {}) };
              return { ...line, recent: [...(g?.recent ?? []).slice(-5), line] };
            }),
          onStageStats: (s) => {
            pendingStats.current = s;
            if (!s.left) setLastStats(s);
          },
          onProgressUpdate: (current, target, curScore, curHp, distRatio, curPowerUp, curPowerTimer) => {
            setCurrentCount(current);
            setTargetCount(target);
            setScore(curScore);
            setHp(curHp);
            if (distRatio !== undefined) {
              // in steps of a quarter percent (under a pixel on the HUD's trail): the exact share changed every frame he moved, so the
              // whole app re-rendered 30 times a second while he ran (PF-1)
              setDistanceRatio(Math.round(distRatio * 400) / 400);
            }
            setActivePowerUp(curPowerUp ?? null);
            setPowerUpTimer(curPowerTimer ?? 0);
          },
          // (when the guardian goes down the engine sends nothing more: its bar stays, empty, under its own name, instead of falling
          // back to a full bar called "Stage boss": UI-7)
          onBossUpdate: (info) => setBossInfo((prev) => info ?? (prev ? { ...prev, hp: 0, entering: false } : null)),
          onCinematic: (on) => setCinematic(on),
          onCoach: (st) => setCoachStep(st),
          onLesson: (id, x) => setLesson((l) => ({ id, n: (l?.n ?? 0) + 1, ...(x !== undefined ? { x } : {}) })),
          onHelpOffer: (on) => setHelpOffer(on),
          onFind: (id) => {
            // a new note, book or keepsake: kept at the touch, however the run then ends. One already in the Library just gives its line
            // of text. (Its reader opens when stopping is safe: onFindShow. The snail has none.)
            const known = loadFinds();
            if (known.includes(id) || !FIND_BY_ID[id]) return;
            const next = withFind(known, id);
            saveFinds(next);
            setFoundIds(next);
            if (FIND_BY_ID[id].kind !== 'snail') findsToShow.current.set(id, allFound(next));
          },
          onFindShow: (id) => {
            // pause the stage and show a find just kept
            const completes = findsToShow.current.get(id);
            if (completes === undefined) return;
            findsToShow.current.delete(id);
            engineRef.current?.pause();
            pausedForFind.current = true;
            setReadingCompletes(completes);
            setReadingAway(!!engineRef.current?.dotIsAway());
            setReading(id);
          },
          onSecret: () => {
            // the Thorn Gate: a moment to see it open, then the Hollow
            markGateFound();
            setSecretFound(true);
            window.setTimeout(() => startLevel(THORNBARK_LEVEL), 1100);
          },
          onVictory: (stars, timeSec, finalScore) => {
            delete failsRef.current[lvl.id];
            setStarsEarned(stars);
            setClearTime(timeSec);
            setScore(finalScore);

            // the testers' run is over at its shrine: thank the tester (nothing is saved, and the game does not go on to the next stage)
            // (and the stage stops: under the questions it kept drawing 30 times a second for as long as they took, minutes, and on Sally's
            // Android the frames there slowed and the picture dropped to its lightest before the replay, QA 2026-10-29)
            if (ctestEnabled() && isCtestStage(lvl.id)) {
              engine.stop();
              // (finished: its tile on the front page is ticked from now on)
              markCtestPlayed(lvl.id);
              setCtestDone(lvl);
              return;
            }

            if (lvl.secret) {
              // Thornbark beaten: the Thorn Heart, no stage to unlock; his result is kept like any stage's (the journal reads its stars)
              saveLevelProgress(lvl.id, stars, finalScore, timeSec);
              markThornHeart();
              setThornHeart(true);
              setMaxHp(maxHearts());
              setScreen('boss_defeat');
              return;
            }

            // Save progression
            saveLevelProgress(lvl.id, stars, finalScore, timeSec);
            // a cleared stage rolls a fresh layout next time (until then a retry keeps the one being learned)
            forgetLayout(lvl.id);

            if (lvl.objectiveType === 'boss_lair') {
              // Boss defeated: play the defeat scene first
              setScreen('boss_defeat');
            } else if (noteAfter(lvl) && WORLD_STORIES[1] && !hasSeenFirstNote()) {
              // the first stage is cleared: Dot arrives with Meeca's first note
              storyAfterClear.current = true;
              setScreen('world_story');
            } else if (midSceneAfter(lvl, { dotStageId: DOT_STAGE_ID, newStages: newStagesOn() }) && WORLD_MID[lvl.worldIndex] && !hasSeenMidStory(lvl.worldIndex)) {
              // (in World 4 the halfway scene waits for Dot's own flight after 4-5: she arrives with the note and nine
              // scratches: midScene.ts)
              // halfway through a world, Dot catches up with a note from Meeca
              setScreen('world_mid');
            } else if (straightOnTo(lvl, generateAllLevels())) {
              // (a stage that ends at the next one's door goes straight on into it, by its own story first: 4-9 at her door, then 4-10's
              //  intro, her line said there once; screenFlow.ts straightOnTo)
              startLevel(straightOnTo(lvl, generateAllLevels())!);
            } else if (gateAfter(lvl) && WORLD_GATE[lvl.worldIndex] && !hasSeenGateStory(lvl.worldIndex)) {
              // at the fortress gate, Dot goes around to the cookhouse seam and leaves Flicker with him
              setScreen('world_gate');
            } else {
              setScreen('victory');
            }
          },
          onLivesChange: (l) => setLives(l),
          onDefeat: (finalScore) => {
            failsRef.current[lvl.id] = (failsRef.current[lvl.id] ?? 0) + 1;
            bumpFails((n) => n + 1);
            setScore(finalScore);
            setScreen('game_over');
          },
        });
        } catch (err) {
          console.error('could not start the stage', err);
          unwatch();
          setScreen('world_map');
          return;
        }

        at.built = performance.now();
        engineRef.current?.stop();
        engineRef.current = engine;
        // the built stage's every sheet, loaded, decoded, drawn once and baked under the title card before the first frame of play
        // (stageReady.ts: QA's freezes after 'hud-atlas', 'crumble', 'props2' and the creatures' sheets arrived mid-run)
        const go = () => {
          unwatch();
          if (seq !== launchSeq.current || engineRef.current !== engine) return;
          const now = performance.now(), ms = (a: number, b: number) => Math.round(b - a);
          recorder.event('launch', `${lvl.id} sheets ${ms(launchAt, at.ready)} timer ${ms(at.ready, at.timer)} build ${ms(at.timer, at.built)} ready ${ms(at.built, now)} total ${ms(launchAt, now)}`);
          startLoaded(engine, pausedRef.current);
          warmLateClips();
          // (the screen's iris opens once the stage is drawing: ScreenVeil.tsx)
          window.dispatchEvent(new Event(STAGE_LIVE_EVENT));
          // (and while he plays, the next level's files, once all of this one's are in: nextFiles.ts)
          { const i = levelsRef.current.findIndex((l) => l.id === lvl.id); stopAhead.current = fetchWhilePlaying(lvl.id, i >= 0 ? levelsRef.current[i + 1]?.id ?? null : null, () => calmRef.current && !pausedRef.current); }
        };
        void readyBuiltStage(lvl, engine, canvasRef.current, inPlay, launchAt + READY_MS).then(go, go);
      }, 20);
    });
  }, []);

  // the vine field's feel test (a QA build only: Matt's test link, feelPairStage.ts): straight into the room, no story, no roll
  const playFeelRoom = useCallback(() => {
    const c = feelPairConfig();
    if (!c) return;
    setActiveLevel(c);
    launchEngine(c);
  }, [launchEngine]);

  const saveLevelProgress = (id: string, stars: number, lvlScore: number, bestTime: number) => {
    try {
      // keep the player's best: a worse replay must never overwrite a better stored result
      let prevStored: Partial<StageBest> = {};
      try {
        const raw = localStorage.getItem(`sloth_lvl_${id}`);
        const parsed = raw ? JSON.parse(raw) : null;
        if (parsed && typeof parsed === 'object') prevStored = parsed;
      } catch {
        /* unreadable record: treat as none */
      }
      const skillsBefore = learnedSkills();
      const prevScore = typeof prevStored.highScore === 'number' ? prevStored.highScore : 0;
      setNewBest(lvlScore > prevScore);
      setBestScore(Math.max(prevScore, lvlScore));
      // (each best is kept with the mode it was set on: stageBest.ts, LV-1)
      // (a stage with a hum keeps each phrase's best too: the run's tally, filed a moment ago with its stats, ENG-34D)
      const hum = pendingStats.current?.id === id ? pendingStats.current.hum : undefined;
      const orchids = pendingStats.current?.id === id ? pendingStats.current.orchids : undefined; // [ENG-W5F] (the golden orchids he carried home)
      const saved = mergeBest(prevStored, { stars, score: lvlScore, time: bestTime, ...(hum ? { hum } : {}), ...(orchids ? { orchids: orchids.got } : {}) }, runDifficulty());
      localStorage.setItem(`sloth_lvl_${id}`, JSON.stringify(saved));
      askToKeepStorage();
      setNewSkills(newlyLearned(id, skillsBefore));
      setSkills(learnedSkills());
    } catch {
      /* storage full or blocked: the stage still counts for this session */
    }
    try {
      // Update state and unlock next level
      setAllLevels((prev) => {
        const next = [...prev];
        const idx = next.findIndex((l) => l.id === id);
        if (idx !== -1) {
          next[idx] = {
            ...next[idx],
            completed: true,
            stars: Math.max(next[idx].stars, stars),
            highScore: Math.max(next[idx].highScore, lvlScore),
            bestTime: next[idx].bestTime === 0 ? bestTime : Math.min(next[idx].bestTime, bestTime),
          };
          // Unlock immediately subsequent stage
          if (idx + 1 < next.length) {
            next[idx + 1] = {
              ...next[idx + 1],
              unlocked: true,
            };
          }
        }
        return next;
      });
    } catch {}
  };

  // back at the title the browser bars come back
  useEffect(() => {
    if (screen === 'title') leaveWideMode();
  }, [screen]);

  // a back swipe from the screen's edge pauses the stage instead of leaving the game (backGuard.ts, polish report CT-6)
  const onBackSwipe = useRef<() => void>(() => {});
  onBackSwipe.current = () => {
    // (an open pop-up owns Back first, as the phone's Back button does: over 1-1's help offer it is a no, never the pause menu under it)
    if (handleBack()) return;
    if (screen === 'playing') pauseGame();
  };
  const onStage = screen === 'playing' || screen === 'paused';
  useEffect(() => (onStage ? guardBack(() => onBackSwipe.current()) : undefined), [onStage]);

  // the new HUD (beta) flies a pickup from Pokey into its counter
  const heroPoint = useCallback(() => engineRef.current?.heroScreenPoint() ?? null, []);
  const goalCreature = useCallback(() => engineRef.current?.goalCreature(), []);
  const countChip = useCallback(() => engineRef.current?.countChip() ?? null, []);
  const lineFaces = useCallback(() => engineRef.current?.lineFaces() ?? null, []);

  const pauseGame = () => {
    recorder.event('pause');
    pausedRef.current = true;
    engineRef.current?.pause();
    sound.playPause(true);
    setScreen('paused');
  };

  const resumeGame = () => {
    // the stage was let go of while the menu was up: start it again rather than resume a frozen picture that still reads touches
    if (resumeAction(!!engineRef.current, stageReleased.current) === 'restart') {
      recorder.event('resumeRestart', activeLevel.id);
      launchEngine(activeLevel);
      return;
    }
    sound.playPause(false);
    setScreen('playing');
    pausedRef.current = false;
    // a just-found note is still up: the stage stays still behind it, and closing it carries on
    if (reading && pausedForFind.current) return;
    engineRef.current?.resume();
  };

  const restartLevel = () => {
    launchEngine(activeLevel);
  };

  // Game Over -> back in at the last checkpoint with every life; if the engine cannot (it was stopped), start the stage over
  const continueRun = () => {
    const engine = engineRef.current;
    if (engine?.continueFromCheckpoint()) {
      setScreen('playing');
      // (the stage never stopped: it is live already, and the title over it is told so. Unsaid, the title stayed up for the whole of its limit, 20 s, on every level, and the stage ran on
      //  under it: DIRECT-65, 12-24. After the screen has changed, for the title listens only from then on)
      window.setTimeout(() => window.dispatchEvent(new Event(STAGE_LIVE_EVENT)), 0);
      return;
    }
    restartLevel();
  };

  // the stages either side of this one (none for the secret stage, the first stage or the last)
  const curStageIdx = allLevels.findIndex((l) => l.id === activeLevel.id);
  const nextStage = curStageIdx !== -1 && curStageIdx + 1 < allLevels.length ? allLevels[curStageIdx + 1] : null;
  const prevStage = curStageIdx > 0 ? allLevels[curStageIdx - 1] : null;
  // (and on the title, behind the opening story and in what comes between a level won and its card, once their own pictures are in: the level he goes on to, nextFiles.ts)
  const between = screen === 'boss_defeat' || screen === 'world_mid' || screen === 'world_gate' || (screen === 'world_story' && storyAfterClear.current) || (screen === 'memory' && memoryPlay?.back === 'victory'), betweenNow = useRef(between);
  betweenNow.current = between;
  const ahead = (between ? nextStage : null)?.id ?? resumeLevel.id;
  // (a new player's first tap opens the prologue, before the level)
  const prologue = screen === 'title' && resumeLevel.id === allLevels[0].id && !hasSeenWorldStory(1);
  useEffect(() => {
    if ((screen !== 'title' && screen !== 'story_cutscene' && !between) || ctestEnabled()) return;
    if (screen === 'story_cutscene') leaveLine();
    if (!prologue) noPrologue(); // (ENG-W6LEAF)
    askList();
    lineAhead(true); // (the title's own extras after it: TitleScene.tsx)
    let t = 0;
    // (what the page he reads has asked for is in)
    const quiet = () => document.readyState === 'complete' && [...document.images].every((im) => im.complete) && !pendingSheets().length && !lineHeld();
    const first = prologue ? openingFiles(INTRO_PANELS.slice(0, 2).map((p) => ({ ...p, scene: withWorldPlate(p.scene, window.innerWidth / Math.max(1, window.innerHeight) >= 1.3) }))) : [];
    const look = () => { if (quiet()) void fetchNext(ahead, first, between ? { of: activeLevel.id, may: (k) => !betweenNow.current || (k < 2 && quiet()) } : undefined); else t = window.setTimeout(look, 500); };
    // (the front page says itself when it stands: src/front/link.ts. Without it, or behind a story, once a second)
    const front = prologue ? (window as { __front?: { ready?: boolean } }).__front : undefined, start = () => { window.clearTimeout(t); void fetchNext(ahead, first); };
    if (!front) t = window.setTimeout(look, 1000);
    else if (front.ready) start();
    else window.addEventListener('sloth-front-ready', start, { once: true });
    return () => { window.clearTimeout(t); window.removeEventListener('sloth-front-ready', start); };
  }, [screen, ahead, between, prologue]);

  const handleNextStage = () => {
    if (nextStage) startLevel(nextStage);
    else setScreen('world_map');
  };

  const handlePrevStage = () => {
    if (prevStage) startLevel(prevStage);
  };

  const handleToggleMute = () => {
    const muted = sound.toggleMute();
    setIsMuted(muted);
  };

  return (
    <div
      className="relative w-full h-full overflow-hidden bg-black select-none"
      onClickCapture={(e) => {
        // a soft tick on every menu button (not on the in-game touch controls)
        // (a Back or Close button says so: uiBack; every other button taps, SN-13)
        const btn = (e.target as HTMLElement).closest?.('button');
        if (screen !== 'playing' && btn) sound.playUiButton(btn);
      }}
    >
      {/* Isolated Canvas Container */}
      <div className="absolute inset-0 w-full h-full">
        <canvas
          ref={canvasRef}
          className="w-full h-full block"
          style={{ touchAction: 'none' }}
        />
      </div>

      <ScreenVeil
        screen={screen}
        stage={{
          kicker: activeLevel.secret ? 'Secret stage' : `World ${activeLevel.worldIndex} · ${stageTitle(activeLevel.id)}`,
          name: activeLevel.name,
        }}
      />

      {ctestGate && (
        <ControlTestGate
          onPick={setCtestPick}
          onStart={(id) => {
            setCtestGate(false);
            setRecording(true);
            const lvl = ctestLevel(id);
            if (lvl) {
              ctestDraw();
              setActiveLevel(lvl);
              setSelectedWorldId(lvl.worldIndex);
              launchEngine(lvl);
            }
          }}
        />
      )}
      {recording && !ctestDone && !ctestGate && (
        <RecordingBadge
          onDone={() => {
            // ending early: note where he was, stop the stage, and go to the questions
            recorder.event('quit');
            engineRef.current?.stop();
            setCtestDone(activeLevel);
          }}
        />
      )}
      {ctestDone && (
        <ControlTestDone
          stage={ctestDone.id}
          stretches={engineRef.current?.stretchNames() ?? []}
          onPickAnother={() => {
            // (back to the front page, still recording: the next pick is noted with its own 'stage' line)
            setCtestDone(null);
            recorder.event('pickAnother');
            setCtestGate(true);
          }}
          onAgain={() => {
            const lvl = ctestDone;
            setCtestDone(null);
            recorder.event('playAgain');
            ctestDraw();
            // (its sheets were loaded while the questions were up: the effect above)
            launchEngine(lvl);
          }}
        />
      )}

      {/* Title Screen View */}
      {screen === 'title' && (
        <TitleScreen
          // (a brand-new player meets the story first: startLevel plays the prologue before the first stage)
          onStartGame={() => startLevel(resumeLevel)}
          resume={resumeInfo}
          onSaveLoaded={onSaveLoaded}
          onUnlockToggled={() => setAllLevels(generateAllLevels())}
          onNewGame={onNewGame}
          onOpenMap={() => {
            setSelectedWorldId(resumeLevel.worldIndex);
            setScreen('world_map');
          }}
          onOpenTrophies={() => openSatchel('title', 'trophies')}
          onOpenSatchel={() => openSatchel('title', 'finds')}
          badgeCount={badgeCount}
          trophyTotal={BADGES.length}
          skills={skills}
          onOpenCards={() => openSatchel('title', 'creatures')}
          onViewStory={() => {
            setStoryFrom('title');
            setScreen('story_cutscene');
          }}
          isMuted={isMuted}
          onToggleMute={handleToggleMute}
          onFeelTest={feelPairConfig() ? playFeelRoom : undefined}
        />
      )}

      {/* Story Cutscene Mode */}
      {screen === 'story_cutscene' && (
        <StoryPlayer
          panels={INTRO_PANELS}
          finishLabel="Begin the journey"
          skipLabel="Skip intro"
          onFinish={() => {
            if (storyFrom === 'title') {
              setScreen('title');
              return;
            }
            markWorldStorySeen(1);
            startLevel(allLevels[0]);
          }}
        />
      )}

      {/* World story beat (first visit) */}
      {screen === 'world_story' && WORLD_STORIES[activeLevel.worldIndex] && (
        <StoryPlayer
          panels={WORLD_STORIES[activeLevel.worldIndex].panels}
          finishLabel={storyAfterClear.current ? 'Onward' : "Let's go"}
          onFinish={() => continueAfterWorldStory(activeLevel)}
        />
      )}

      {/* Halfway through a world (first time only) */}
      {screen === 'world_mid' && WORLD_MID[activeLevel.worldIndex] && (
        <StoryPlayer
          key={`mid${activeLevel.worldIndex}`}
          panels={WORLD_MID[activeLevel.worldIndex]}
          finishLabel="Onward"
          skipLabel="Skip scene"
          onFinish={() => {
            markMidStorySeen(activeLevel.worldIndex);
            setScreen('victory');
          }}
        />
      )}

      {/* At the guardian's door, after the ninth stage (first time only) */}
      {screen === 'world_gate' && WORLD_GATE[activeLevel.worldIndex] && (
        <StoryPlayer
          key={`gate${activeLevel.worldIndex}`}
          panels={WORLD_GATE[activeLevel.worldIndex]}
          finishLabel="Onward"
          skipLabel="Skip scene"
          onFinish={() => {
            markGateStorySeen(activeLevel.worldIndex);
            setScreen('victory');
          }}
        />
      )}

      {/* Boss showdown */}
      {screen === 'boss_intro' && !bossCard && (
        <StoryPlayer
          panels={
            activeLevel.secret
              ? thornbarkPanels('intro')
              : bossPanels(activeLevel.worldIndex, 'intro', (WORLDS_DATA[activeLevel.worldIndex - 1] || WORLDS_DATA[0]).bossName, hasSeenBossIntro(activeLevel.worldIndex))
          }
          {...(activeLevel.goalWords /* (nobody is fought there: 8-10) */ ? { finishLabel: "Let's go", skipLabel: 'Skip scene' } : { finishLabel: 'FIGHT!', finishIcon: 'swords' as const, skipLabel: 'Skip to fight' })}
          onFinish={() => {
            if (!activeLevel.secret) markBossIntroSeen(activeLevel.worldIndex);
            if (hasSeenGuardianCard(activeLevel)) launchEngine(activeLevel);
            else setBossCard(true);
          }}
        />
      )}
      {/* after the guardian's scene, the first time in this save: its card, with Dot's one line, then the fight (UI-5) */}
      {screen === 'boss_intro' && bossCard && (
        <BossIntroCard
          levelConfig={activeLevel}
          onGo={() => {
            markGuardianCardSeen(activeLevel);
            setBossCard(false);
            launchEngine(activeLevel);
          }}
          onBack={() => setScreen('world_map')}
        />
      )}

      {/* Boss defeated */}
      {screen === 'boss_defeat' && (
        <StoryPlayer
          panels={talkAfter(activeLevel, (WORLDS_DATA[activeLevel.worldIndex - 1] || WORLDS_DATA[0]).bossName)}
          finishLabel="Onward"
          onFinish={() => {
            if (activeLevel.worldIndex === 10 && activeLevel.miniIndex === 10) {
              setScreen('ending_story');
              return;
            }
            // the first time this guardian goes down, a flashback plays before the stage-cleared card
            const mem = activeLevel.secret ? undefined : nextAfterBoss(activeLevel.worldIndex, memoriesSeen);
            if (mem) {
              setMemoryPlay({ id: mem, back: 'victory' });
              setScreen('memory');
              return;
            }
            setScreen('victory');
          }}
        />
      )}

      {/* A flashback (after a guardian falls, or replayed from the Library) */}
      {/* a scene (or several in a row) replayed from the satchel's Scenes page */}
      {screen === 'memory' && replay && replay.queue[replay.i] && (
        <StoryPlayer
          key={`replay${replay.i}${replay.queue[replay.i].id}`}
          panels={scenePanels(replay.queue[replay.i], { finds: foundIds, thornHeart, bossName: (w) => (WORLDS_DATA[w - 1] || WORLDS_DATA[0]).bossName })}
          finishLabel={replay.i + 1 < replay.queue.length ? 'Next scene' : 'Done'}
          skipLabel={replay.queue.length > 1 ? 'Skip scene' : 'Close'}
          onFinish={() => {
            const e = replay.queue[replay.i];
            if (e.memory) markMemorySeen(e.memory);
            if (replay.i + 1 < replay.queue.length) setReplay({ ...replay, i: replay.i + 1 });
            else {
              setReplay(null);
              setSatchelTab('scenes');
              setScreen('satchel');
            }
          }}
        />
      )}

      {screen === 'memory' && !replay && memoryPlay && (
        <StoryPlayer
          key={memoryPlay.id}
          panels={MEMORIES[memoryPlay.id].panels}
          finishLabel={memoryPlay.back === 'victory' ? 'Onward' : 'Done'} /* (it said "Back", beside the button that turns a page back) */
          skipLabel={memoryPlay.back === 'satchel' ? 'Close' : MEMORIES[memoryPlay.id].kind === 'memory' ? 'Skip memory' : 'Skip scene'}
          onFinish={() => {
            markMemorySeen(memoryPlay.id);
            const back = memoryPlay.back;
            if (back === 'victory') {
              // a guardian can leave several scenes behind: play the next one before the stage-cleared card
              const next = nextAfterBoss(activeLevel.worldIndex, withMemory(memoriesSeen, memoryPlay.id), memoryPlay.id);
              if (next) {
                setMemoryPlay({ id: next, back });
                return;
              }
            }
            setMemoryPlay(null);
            if (back === 'satchel') {
              setSatchelTab('scenes');
              setScreen('satchel');
            } else setScreen('victory');
          }}
        />
      )}

      {/* The ending: it carries a line for every keepsake the player found */}
      {screen === 'ending_story' && (
        <StoryPlayer
          panels={finalePanels(foundIds, thornHeart)}
          finishLabel="The End" finishIcon="heart"
          onFinish={() => setScreen(endTagPanels(foundIds, thornHeart).length ? 'ending_tag' : 'story_ending')}
        />
      )}

      {/* After the end: the stopwatch, if it was found, then the sequel hint (Thornbark's part only if he was freed) */}
      {screen === 'ending_tag' && (
        <StoryPlayer
          panels={endTagPanels(foundIds, thornHeart)}
          finishLabel="The End" finishIcon="heart"
          onFinish={() => setScreen('story_ending')}
        />
      )}

      {/* World Map View */}
      {screen === 'world_map' && (
        <WorldMap
          levels={allLevels}
          selectedWorldId={selectedWorldId}
          onSelectWorld={(wId) => setSelectedWorldId(wId)}
          onSelectLevel={(lvl) => startLevel(lvl)}
          onPick={(lvl) => void fetchNext(lvl.id).then((all) => { if (all) void preloadStage(lvl, canvasRef.current, inPlay); })}
          onBackToTitle={() => setScreen('title')}
          isMuted={isMuted}
          onToggleMute={handleToggleMute}
          secretFound={secretFound}
          thornHeart={thornHeart}
          onPlaySecret={() => startLevel(THORNBARK_LEVEL)}
          resumeId={resumeLevel.id}
          onSaveLoaded={onSaveLoaded}
          onNewGame={onNewGame}
          trophyCount={badgeCount}
          trophyTotal={BADGES.length}
          onOpenTrophies={() => openSatchel('world_map', 'trophies')}
          onOpenCards={() => openSatchel('world_map', 'creatures')}
          onOpenSatchel={() => openSatchel('world_map', 'finds')}
        />
      )}

      {/* Pokey's satchel: the hub for finds, medals, the journal, every scene and the creatures (from the start screen, the map and the pause menu) */}
      {screen === 'satchel' && (
        <Satchel
          world={activeLevel.worldIndex}
          finds={foundIds}
          levels={allLevels}
          memories={memoriesSeen}
          store={badgeStore}
          gateFound={secretFound}
          thornHeart={thornHeart}
          choice={cosmetic}
          onChoice={changeCosmetic}
          records={playRecords}
          initialTab={satchelTab}
          onPlayScenes={(queue) => {
            if (!queue.length) return;
            setReplay({ queue, i: 0 });
            setScreen('memory');
          }}
          onOpenFind={(id) => { setReadingCompletes(false); setReadingAway(dotAwayInStory(allLevels)); setReading(id); }}
          onBack={() => setScreen(trophyFrom)}
          backTo={trophyFrom === 'title' ? 'Start Screen' : trophyFrom === 'world_map' ? 'World Map' : 'Pause menu'}
          onHome={trophyFrom === 'title' ? undefined : () => {
            engineRef.current?.stop();
            setScreen('title');
          }}
        />
      )}

      {pageCount && screen === 'playing' && !reading && <PageWindows count={pageCount} />}
      {pieceCard && screen === 'playing' && !reading && <GuardCard card={pieceCard} />}
      {pieceWords && screen === 'playing' && !reading && <PieceWords key={pieceWords} text={pieceWords} />}

      {/* (a story panel holding play: under the HUD, so its Menu button still pauses; StagePanel.tsx) */}
      {stagePanel && (screen === 'playing' || screen === 'paused') && <StagePanel view={stagePanel} onTap={() => engineRef.current?.hurryPanel()} />}

      {reading && FIND_BY_ID[reading] && <FindReader find={FIND_BY_ID[reading]} onClose={closeReader} completes={readingCompletes} dotAway={readingAway} />}

      {/* held back while the stage-cleared and new-skill cards are up: it covered their title ribbons and buttons; and over a guardian's ending (medalShow.ts) */}
      {freshBadges.length > 0 && !(pieceCard && screen === 'playing') && medalCardMay(screen, memoryPlay?.back) && <BadgeToast badges={freshBadges} inPlay={screen === 'playing' || screen === 'paused'} onDone={() => setFreshBadges([])} />}

      {slowTip && (
        <div className="tr-toast slow-tip" role="status" aria-live="polite">
          <div>
            <div className="tr-toast-k">A tip for smooth play</div>
            <div className="tr-toast-d">{slowTip}</div>
          </div>
          <button type="button" className="ui-pill-gold slow-tip-ok" onClick={closeSlowTip}>
            OK
          </button>
        </div>
      )}

      {/* Active Game HUD (Only in playing or paused) */}
      {(screen === 'playing' || screen === 'paused') && (
        <>
          <GameHUD
            levelConfig={activeLevel}
            hp={hp}
            maxHp={maxHp}
            currentObjectiveCount={currentCount}
            targetObjectiveCount={targetCount}
            distanceRatio={distanceRatio}
            score={score}
            onMenu={pauseGame}
            // (the boss bar only once the engine has said which guardian this is: UI-7)
            bossHp={fight?.hp}
            bossMaxHp={fight?.maxHp}
            bossName={fight?.name}
            bossPhase={fight?.phase}
            bossHits={fight?.hits}
            bossAccent={fight?.color}
            bossEntering={activeLevel.objectiveType === 'boss_lair' ? fight?.entering : cinematic || (activeLevel.id === MEECA_STAGE_ID ? false : undefined)}
            activePowerUp={activePowerUp}
            powerUpTimer={powerUpTimer}
            lives={lives}
            heroPoint={heroPoint}
            goalCreature={goalCreature}
            countChip={countChip}
            lineFaces={lineFaces}
            runKey={runId}
          />
          <PerfReadout stageId={activeLevel.id} />
          {/* (the vine field's feel test: its climb stopwatch, feelPair.ts) */}
          {activeLevel.id === FEEL_PAIR_ID && <FeelPairClock />}
          {/* (Meeca's stage has no Dot: her own thoughts are drawn in the stage, meecaPlay.ts) */}
          {/* (Meeca's stage draws its words on the canvas: the same words in the page, for screen readers and QA's bots) */}
          {activeLevel.id === MEECA_STAGE_ID && <MeecaWords engine={meecaEngine} />}
          {activeLevel.id !== MEECA_STAGE_ID && <Wayside
            key={`${activeLevel.id}-${runId}`}
            level={activeLevel}
            active={screen === 'playing' && !coachStep && !reading}
            ratio={distanceRatio}
            hp={hp}
            guide={guideLine}
            // Dot's guide: it reads the stage itself and takes the coach and lessons as her lines
            dot={{ engine: () => engineRef.current, playing: screen === 'playing' && !reading, coachStep, coachStyle, lesson, count: { cur: currentCount, target: targetCount } }}
          />}
          {inputEngineRef.current && (
            <ControlSwitch inputEngine={inputEngineRef.current} world={activeLevel.worldIndex} />
          )}
        </>
      )}

      {askLeave && screen === 'title' && (
        <ConfirmDialog
          title="Leave the game?"
          body="Your progress is saved."
          stay="Keep playing"
          go="Leave"
          onStay={() => setAskLeave(false)}
          onGo={() => void import('@capacitor/app').then((m) => m.App.exitApp())}
        />
      )}
      {/* Status Modals: Paused, Victory, Game Over, Boss Intro, Story Ending */}
      {(screen === 'paused' ||
        (screen === 'victory' && newSkills.length === 0) ||
        screen === 'game_over' ||
        screen === 'story_ending') && (
        <StatusModals
          screen={screen}
          levelConfig={activeLevel}
          starsEarned={starsEarned}
          timeSec={clearTime}
          score={score}
          newBest={newBest}
          bestScore={bestScore}
          stats={lastStats}
          medals={screen === 'victory' ? freshBadges : undefined}
          prevId={activeLevel.secret ? null : prevStage?.id ?? null}
          nextId={activeLevel.secret ? null : nextStage?.id ?? null}
          isMuted={isMuted}
          trophyCount={badgeCount}
          trophyTotal={BADGES.length}
          skills={skills}
          onAskHint={activeLevel.id === MEECA_STAGE_ID ? () => engineRef.current?.meecaHint() ?? null : undefined}
          onToggleMute={handleToggleMute}
          onResume={resumeGame}
          onRestart={() => {
            recorder.event('restart', 'menu');
            restartLevel();
          }}
          onContinue={continueRun}
          fails={failsRef.current[activeLevel.id] ?? 0}
          onTakeHelp={() => {
            setExtraLives(2);
            continueRun();
          }}
          onNextStage={handleNextStage}
          onPrevStage={handlePrevStage}
          onOpenTrophies={() => openSatchel('paused', 'trophies')}
          onOpenCards={() => openSatchel('paused', 'creatures')}
          onOpenSatchel={() => openSatchel('paused', 'finds')}
          onOpenMap={() => {
            engineRef.current?.stop();
            setScreen('world_map');
          }}
          onOpenTitle={() => {
            engineRef.current?.stop();
            setScreen('title');
          }}
        />
      )}

      {/* A skill this stage just taught him: shown before the stage-cleared card */}
      {screen === 'victory' && newSkills.length > 0 && <SkillLearned skill={newSkills[0]} onContinue={() => setNewSkills((q) => q.slice(1))} />}

    </div>
  );
}
