import React, { useEffect, useLayoutEffect, useRef, useState, useSyncExternalStore } from 'react';
import { playPair } from './title/pairLife.ts';
import { front, type FrontDoing } from '../front/link.ts';
import { homeScreenTipDue, markHomeScreenTip } from '../game/fullscreen.ts';
import { SaveLoadDialog } from './SaveLoadDialog.tsx';
import { NewGameDialog } from './NewGameDialog.tsx';
import { TitleSettings } from './TitleSettings.tsx';
import { useTitleUpdate } from './UpdateControls.tsx';
import { HowToPlay, howToSeen, markHowToSeen } from './HowToPlay.tsx';
import { ModePick } from './ModePick.tsx';
import { nextStartStep } from './startFlow.ts';
import { modeChosen } from '../game/difficulty.ts';
import { BUILD_TIME, formatBuildTime } from '../game/version.ts';
import { sound } from '../game/audio.ts';
import type { SkillId } from '../game/skills.ts';
import { testUnlockOn, setTestUnlock, nextTapRun, UNLOCK_TAPS } from '../game/testUnlock.ts';

export interface ResumeInfo {
  /** "World 2 · Sunlit Riverbank" */
  where: string;
  /** "Stage 2-4 · Mossy Crossing" */
  stage: string;
  stars: number;
  cleared: number;
}

interface TitleScreenProps {
  onStartGame: () => void;
  onOpenMap: () => void;
  onViewStory: () => void;
  isMuted: boolean;
  onToggleMute: () => void;
  onInstallDesktop?: () => void;
  isInstalled?: boolean;
  /** null on a fresh game */
  resume: ResumeInfo | null;
  onSaveLoaded: () => void;
  /** progress has just been cleared; begin again (skipStory: go straight to play) */
  onNewGame: (skipStory: boolean) => void;
  onOpenTrophies: () => void;
  onOpenCards: () => void;
  /** Pokey's satchel: finds, medals, the journal, every scene, the creatures (its own leaf, Matt 2026-10-31) */
  onOpenSatchel: () => void;
  /** how many trophies there are in all, and the skills learned (the menu shows both) */
  trophyTotal: number;
  skills: Set<SkillId>;
  /** the tester's switch was flipped (stages and worlds open or close): rebuild the stage list */
  onUnlockToggled?: () => void;
  /** badges earned, shown on the Trophies button */
  badgeCount?: number;
  /** the vine pair's feel test (a QA build only, feelPairStage.ts): a row on the Settings card's About page */
  onFeelTest?: () => void;
}

/**
 * The front page's doings. The page itself (its picture, its name, its buttons) is src/front/front.ts, which stood there before any of
 * this was loaded and stays behind it: here is what its buttons do, the pop-ups over it, and the living pair.
 */
export const TitleScreen: React.FC<TitleScreenProps> = ({
  onStartGame,
  onOpenMap,
  onViewStory,
  isMuted,
  onToggleMute,
  onInstallDesktop,
  isInstalled,
  resume,
  onSaveLoaded,
  onNewGame,
  onOpenTrophies,
  onOpenCards,
  onOpenSatchel,
  trophyTotal,
  skills,
  onUnlockToggled,
  badgeCount,
  onFeelTest,
}) => {
  const [saveOpen, setSaveOpen] = useState(false);
  const [newOpen, setNewOpen] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const [howOpen, setHowOpen] = useState(false);
  /** a brand-new player gets the short how-to once, right before the first stage */
  const [intro, setIntro] = useState(false);
  /** LV-19: a fresh game with no mode kept asks Easy or Normal; where to go once picked (the story, or the map) */
  const [pickThen, setPickThen] = useState<null | (() => void)>(null);
  const updated = formatBuildTime(BUILD_TIME);

  const leaving = useRef(false);
  /** step away (the logo and the buttons go), then go on to the next screen */
  const leave = (then: () => void) => {
    if (leaving.current) return;
    leaving.current = true;
    const reduced = !!window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
    front()?.leave();
    window.setTimeout(then, reduced ? 60 : 240);
  };

  // the credit's secret: ten taps in a row on "Shaffer" open (or close again) every stage and world, for testing
  const tapRun = useRef({ n: 0, at: 0 });
  const [creditMsg, setCreditMsg] = useState<string | null>(null);
  useEffect(() => {
    if (!creditMsg) return;
    const t = window.setTimeout(() => setCreditMsg(null), 2200);
    return () => window.clearTimeout(t);
  }, [creditMsg]);
  const tapShaffer = () => {
    const now = Date.now();
    const n = nextTapRun(tapRun.current.n, now - tapRun.current.at);
    tapRun.current = { n: n >= UNLOCK_TAPS ? 0 : n, at: now };
    if (n >= UNLOCK_TAPS) {
      const on = !testUnlockOn();
      setTestUnlock(on);
      onUnlockToggled?.();
      setCreditMsg(on ? 'All stages and worlds unlocked' : 'Stage unlock off');
    } else if (n >= 5) {
      setCreditMsg(`${UNLOCK_TAPS - n} more…`);
    }
  };
  // the browser keeps the game silent until the first touch: say so, instead of claiming "Sound on" over silence
  const waiting = useSyncExternalStore(
    (cb) => {
      window.addEventListener('sloth-audio-state', cb);
      return () => window.removeEventListener('sloth-audio-state', cb);
    },
    () => sound.locked,
    () => false,
  );

  // on an iPhone in the browser there is no full screen: say once how to get it (add the game to the Home Screen)
  const [fsTip, setFsTip] = useState(() => homeScreenTipDue());
  /** go on to the story / 1-1 (or the map): the how-to first for a brand-new player, then the mode card until a mode is kept (LV-19) */
  const goOn = (then: () => void, toMap = false) => {
    const step = nextStartStep({ hasProgress: !!resume, howToSeen: howToSeen(), modeChosen: modeChosen(), toMap });
    if (step === 'howto') {
      markHowToSeen();
      setIntro(true);
    } else if (step === 'pick') setPickThen(() => then);
    else leave(then);
  };
  const start = () => goOn(onStartGame);
  const covered = saveOpen || newOpen || menuOpen || howOpen || intro || !!pickThen;
  // Space and Enter press Play: the same way on as a tap, through the how-to and the mode card (audit C saves #9: the keys used to start
  // the stage straight from App.tsx, past both of them and the prologue). A card or dialog that is up owns the keyboard.
  const keyStart = useRef({ start, covered });
  keyStart.current = { start, covered };
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.repeat || (e.code !== 'Space' && e.code !== 'Enter' && e.code !== 'NumpadEnter')) return;
      if (keyStart.current.covered || document.querySelector('.ui-scrim, .pm-scrim, .nv-scrim')) return;
      // (a focused button or field takes its own key)
      if (e.target instanceof HTMLElement && e.target.closest('button, a, input, textarea, select, [contenteditable="true"]')) return;
      e.preventDefault();
      keyStart.current.start();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, []);

  const update = useTitleUpdate();
  const doings: Record<FrontDoing, () => void> = {
    start, map: () => goOn(onOpenMap, true), story: () => leave(onViewStory), satchel: () => leave(onOpenSatchel), howto: () => setHowOpen(true),
    sound: onToggleMute, settings: () => setMenuOpen(true), check: update.check, refresh: update.refresh,
  };
  const live = useRef({ doings, covered });
  live.current = { doings, covered };
  // (before the first paint: whoever comes back sees the whole page at once)
  useLayoutEffect(() => {
    const page = front(), act = (d: FrontDoing) => live.current.doings[d]();
    page?.refresh();
    page?.show();
    page?.connect(act);
    const rest = playPair(() => live.current.covered);
    return () => {
      rest();
      page?.disconnect(act);
      // (the next screen is laid over it first: no gap between them)
      requestAnimationFrame(() => { if (!document.querySelector('[data-title]')) page?.hide(); });
    };
  }, []);
  useLayoutEffect(() => front()?.cover(covered), [covered]);
  useLayoutEffect(() => front()?.say({ muted: isMuted, wait: waiting, check: update.words, fresh: update.ready }), [isMuted, waiting, update.words, update.ready]);

  return (
    <div data-title="true">
      {creditMsg && !menuOpen && (
        <span className="fixed left-1/2 top-14 z-[70] -translate-x-1/2 whitespace-nowrap rounded-full bg-black/70 px-4 py-1.5 text-sm text-amber-200" role="status">
          {creditMsg}
        </span>
      )}

      {fsTip && (
        <div className="gx2-tip" role="note">
          <span>
            <b>Full screen on iPhone:</b> tap Share, then <b>Add to Home Screen</b>, and open the game from there.
          </span>
          <button
            type="button"
            className="gx-plank gx-plank-sm"
            onClick={() => {
              markHomeScreenTip();
              setFsTip(false);
            }}
          >
            Got it
          </button>
        </div>
      )}

      {menuOpen && (
        <TitleSettings
          isMuted={isMuted}
          onToggleMute={onToggleMute}
          onClose={() => setMenuOpen(false)}
          onOpenTrophies={onOpenTrophies}
          onOpenCards={onOpenCards}
          onSaveLoad={() => setSaveOpen(true)}
          onNewGame={() => setNewOpen(true)}
          trophyCount={badgeCount ?? 0}
          trophyTotal={trophyTotal}
          updated={updated}
          onInstallDesktop={onInstallDesktop}
          isInstalled={isInstalled}
          onTapShaffer={tapShaffer}
          onFeelTest={
            onFeelTest
              ? () => {
                  setMenuOpen(false);
                  leave(onFeelTest);
                }
              : undefined
          }
          creditMsg={creditMsg}
        />
      )}
      {howOpen && <HowToPlay onClose={() => setHowOpen(false)} />}
      {intro && (
        <HowToPlay
          intro
          onClose={() => {
            setIntro(false);
            goOn(onStartGame);
          }}
        />
      )}
      {pickThen && (
        <ModePick
          onClose={() => setPickThen(null)}
          onPicked={() => {
            const then = pickThen;
            setPickThen(null);
            leave(then);
          }}
        />
      )}
      {saveOpen && <SaveLoadDialog onClose={() => setSaveOpen(false)} onLoaded={onSaveLoaded} />}
      {newOpen && (
        <NewGameDialog
          onClose={() => setNewOpen(false)}
          onBackup={() => {
            setNewOpen(false);
            setSaveOpen(true);
          }}
          onStarted={(skip) => {
            setNewOpen(false);
            onNewGame(skip);
          }}
        />
      )}
    </div>
  );
};
