import React from 'react';
import { Sliders } from './Sliders.tsx';
import { COARSE, DotHelpSetting, ControlsSetting, ShakeSetting, FullscreenSetting, AssistSetting, WaysideToggle, HapticsToggle, PerfToggle, DifficultySetting } from './menuParts.tsx';
import { MenuTile, SoundSetting } from './MenuTile.tsx';
import { RefreshRow, UpdateLink } from './UpdateControls.tsx';
import { PaintedIcon, paint, type AnyIcon } from './icons/PaintedIcon.tsx';
import { ConfirmDialog } from './nav/Nav.tsx';
import { DotPerched } from './KitParts.tsx';
import { HeroPose } from './HeroPose.tsx';
import { MenuPage, Vignette } from './nav/MenuPage.tsx';
import { WhatsNew } from './WhatsNew.tsx';
import { ABOUT_TITLE, AboutPage, WhatsOurs, type AboutPageId } from './about/AboutPages.tsx';
import { BUILD_TIME, formatBuildTime } from '../game/version.ts';
import { browserStore, buildSave } from '../game/saveFile.ts';

type Tab = 'sound' | 'game' | 'saves' | 'trophies' | 'about';
const TABS: { id: Tab; icon: AnyIcon; name: string }[] = [
  { id: 'sound', icon: 'speaker', name: 'Sound' },
  { id: 'game', icon: 'gear', name: 'Game' },
  { id: 'saves', icon: 'save', name: 'Saves' },
  { id: 'trophies', icon: 'trophy', name: 'Trophies' },
  { id: 'about', icon: 'about', name: 'About' },
];

interface TitleSettingsProps {
  isMuted: boolean;
  onToggleMute: () => void;
  onClose: () => void;
  onOpenTrophies?: () => void;
  onOpenCards?: () => void;
  /** left out while a stage is being played: a save put in under a running stage would be written over by it */
  onSaveLoad?: () => void;
  /** opened from pause: saving and a new game are there, greyed, with why */
  inStage?: boolean;
  /** go on to choosing how to begin again (NewGameDialog); asked first here when there is a game to lose (the title only) */
  onNewGame?: () => void;
  /** opened away from the title (the World Map): a way to the Start Screen (Matt's rule 4) */
  onStartScreen?: () => void;
  trophyCount?: number;
  trophyTotal?: number;
  /** "Oct 30, 2026, 5:38 PM" */
  updated?: string | null;
  onInstallDesktop?: () => void;
  isInstalled?: boolean;
  /** the credit's tester switch (ten taps on the name; the title only) */
  onTapShaffer?: () => void;
  /** what the ten taps just did ("4 more…", "All stages and worlds unlocked"): shown on the credit itself, inside this card,
   * because a message behind the card can't be seen (Matt, 2026-10-31: the unlock "got lost" when the menu was redone) */
  creditMsg?: string | null;
  /** the vine field's feel test (a QA build only: Matt's test link; feelPairStage.ts): its row heads the About page */
  onFeelTest?: () => void;
}

/** a stage cleared or a star earned on this device: New Game asks before it wipes them */
function hasProgress(): boolean {
  try {
    const s = buildSave(browserStore());
    return s.summary.stagesCleared > 0 || s.summary.stars > 0;
  } catch {
    return false;
  }
}

/**
 * Settings on the start screen (Matt, 2026-10-30, layout B): the painted card, one section at a time behind painted tabs (Sound, Game,
 * Saves, Trophies, About), so the title itself keeps only Play, the map, the story and how to play. Trophies, Save / Load, New Game,
 * the credit and the update check live here. New Game asks first, with keeping the game as the big safe answer.
 */
export const TitleSettings: React.FC<TitleSettingsProps> = (p) => {
  const [tab, setTab] = React.useState<Tab>('sound');
  const [confirm, setConfirm] = React.useState(false);
  const [news, setNews] = React.useState(false);
  // (About's own pages, Our story and Games we love: open inside the About tab, R-165.158)
  const [aboutPage, setAboutPage] = React.useState<AboutPageId | null>(null);
  const { onClose } = p;
  const tabs = TABS.filter((t) => (t.id === 'trophies' ? !!p.onOpenTrophies : true));

  const page = (() => {
    switch (tab) {
      case 'sound':
        return (
          <>
            <SoundSetting isMuted={p.isMuted} onToggleMute={p.onToggleMute} keyTitle={COARSE ? undefined : 'M'} sliders={<Sliders />} />
            <Vignette icon="sound"><DotPerched size={84} /></Vignette>
          </>
        );
      case 'game':
        return (
          <div className="pm-settings">
            <FullscreenSetting />
            <DifficultySetting />
            <ControlsSetting />
            <ShakeSetting />
            <AssistSetting />
            <DotHelpSetting />
            <WaysideToggle />
            <HapticsToggle />
            <PerfToggle />
          </div>
        );
      case 'saves':
        return (
          <>
          <div className="st-rows">
            <div className="st-row">
              <PaintedIcon name="save" size={40} />
              <span className="st-row-t">
                Save / Load
                <small>A file or a save code, to keep your game safe</small>
              </span>
              <button type="button" className="st-btn" onClick={p.onSaveLoad} disabled={p.inStage}>
                Open
              </button>
            </div>
            {(p.onNewGame || p.inStage) && (
            <div className="st-row">
              <PaintedIcon name="leaf" size={40} />
              <span className="st-row-t">
                New Game
                <small>Start again from Stage 1-1</small>
              </span>
              <button type="button" className="st-btn" disabled={p.inStage} onClick={() => (hasProgress() ? setConfirm(true) : p.onNewGame?.())}>
                New
              </button>
            </div>
            )}
          {p.inStage && <p className="st-why">Not in the middle of a stage. Both are on the World Map and the Start Screen.</p>}
          </div>
          <Vignette icon="save" />
          </>
        );
      case 'trophies':
        return (
          <>
          <div className="pm-tiles">
            {p.onOpenTrophies && <MenuTile icon="trophy" name="Trophies" line={p.trophyTotal ? `${p.trophyCount ?? 0} of ${p.trophyTotal} earned` : 'Every medal and trophy'} onClick={p.onOpenTrophies} />}
            {p.onOpenCards && <MenuTile icon="paw" name="Creatures" line="Everybody he has met" onClick={p.onOpenCards} />}
          </div>
          <Vignette><HeroPose frame="cheer_b" height={170} maxWidth={170} label="" /></Vignette>
          </>
        );
      case 'about':
        if (aboutPage) return <AboutPage page={aboutPage} />;
        return (
          <div className="st-rows">
            {p.onFeelTest && (
              <div className="st-row">
                <PaintedIcon name="leaf" size={40} />
                <span className="st-row-t">
                  Vine field test
                  <small>Test link only: climb one vine, then two</small>
                </span>
                <button type="button" className="st-btn" onClick={p.onFeelTest}>
                  Play
                </button>
              </div>
            )}
            <div className="st-row">
              <PaintedIcon name="about" size={40} />
              <span className="st-row-t">
                Sloths Rainforest Adventures
                <small>
                  Created and made by Matt{' '}
                  {p.onTapShaffer ? (
                    <button type="button" onClick={p.onTapShaffer} className="title-credit-btn" aria-label="Shaffer">
                      Shaffer
                    </button>
                  ) : (
                    'Shaffer'
                  )}
                  {p.creditMsg && (
                    <span className="st-credit-msg" role="status">
                      {p.creditMsg}
                    </span>
                  )}
                </small>
              </span>
            </div>
            <WhatsOurs onOpen={setAboutPage} />
            <div className="st-row">
              <PaintedIcon name="heart" size={40} />
              <span className="st-row-t">
                Special thanks
                <small>Stephanie Roberts, Jen Shaffer and Sally Rotolo</small>
              </span>
            </div>
            <div className="st-row">
              <PaintedIcon name="leaf" size={40} />
              <span className="st-row-t">
                This version
                <small>
                  <span className="block">Updated {p.updated ?? formatBuildTime(BUILD_TIME)}</span>
                  <UpdateLink />
                </small>
              </span>
              <button type="button" className="st-btn" onClick={() => setNews(true)}>
                What’s New
              </button>
            </div>
            <RefreshRow inStage={p.inStage} />
            {!p.isInstalled && p.onInstallDesktop && (
              <div className="st-row">
                <PaintedIcon name="expand" size={40} />
                <span className="st-row-t">
                  Install the game
                  <small>Play it from its own icon</small>
                </span>
                <button type="button" className="st-btn" onClick={p.onInstallDesktop}>
                  Install
                </button>
              </div>
            )}
          </div>
        );
    }
  })();

  return (
    <MenuPage
      title={aboutPage ? ABOUT_TITLE[aboutPage] : 'Settings'}
      label="Settings"
      onClose={onClose}
      back={aboutPage ? { to: 'About', onBack: () => setAboutPage(null) } : undefined}
      tabs={aboutPage ? undefined : tabs}
      tab={tab}
      onTab={(id) => { setTab(id); setAboutPage(null); }}
      tabsLabel="Settings sections"
      pageKey={aboutPage ?? ''}
      foot={
        <>
          {p.onStartScreen && (
            <button type="button" className="st-btn st-home" onClick={p.onStartScreen}>
              <PaintedIcon name="about" size={26} />
              Start Screen
            </button>
          )}
          <button type="button" className="pm-go st-done" onClick={onClose}>
            <PaintedIcon name="checkmark" size={24} />
            Done
          </button>
        </>
      }
    >
      {page}
      {news && <WhatsNew onClose={() => setNews(false)} />}
      {confirm && (
        <ConfirmDialog
          title="Start a new game?"
          body="This wipes your stages, stars and trophies on this phone. A backup file can bring them back."
          stay="Keep my game"
          go="Yes, start over"
          onStay={() => setConfirm(false)}
          onGo={() => {
            setConfirm(false);
            p.onNewGame?.();
          }}
        />
      )}
    </MenuPage>
  );
};
