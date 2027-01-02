import { ModeChip } from './ModeChip.tsx';
import { fetchTitle } from './title/TitleScene.tsx';
import React from 'react';
import { COARSE } from './menuParts.tsx';
import { Sliders } from './Sliders.tsx';
import { TitleSettings } from './TitleSettings.tsx';
import { MenuPage } from './nav/MenuPage.tsx';
import { PeekPokey } from './KitParts.tsx';
import { SkillIcon } from './SkillIcon.tsx';
import { PaintedIcon } from './icons/PaintedIcon.tsx';
import { SKILLS } from '../game/skills.ts';
import { HowToTile } from './HowToTile.tsx';
import { MenuTile, SoundSetting } from './MenuTile.tsx';

import type { LevelConfig } from '../game/types.ts';
import type { SkillId } from '../game/skills.ts';
import { UpdateRow } from './UpdateControls.tsx';
import { ConfirmDialog } from './nav/Nav.tsx';
import { stageTitle } from '../game/extraStages.ts';

interface PauseMenuProps {
  levelConfig: LevelConfig;
  isMuted: boolean;
  onToggleMute: () => void;
  onResume: () => void;
  onRestart: () => void;
  onOpenTrophies: () => void;
  onOpenCards: () => void;
  /** Pokey's satchel: what he has found, and his journal */
  onOpenSatchel: () => void;
  onOpenMap: () => void;
  /** leave the stage for the start screen (its place kept as leaving for the map keeps it) */
  onOpenTitle: () => void;
  trophyCount: number;
  trophyTotal: number;
  /** the skills Pokey has learned so far */
  skills: Set<SkillId>;
  /** Meeca's stage: ask Flicker for a hint, a step at a time (null when he cannot be asked now) */
  onAskHint?: () => string | null;
}

/**
 * Meeca's stage: "Ask Flicker". Hints only when asked, in steps, and never the answer (Matt, 2026-10-27): each tap gives the room's next
 * step of help, said in his bubble when play resumes, and shown here.
 */
const HintTile: React.FC<{ ask: () => string | null }> = ({ ask }) => {
  const [said, setSaid] = React.useState<string | null>(null);
  const [none, setNone] = React.useState(false);
  return (
    <MenuTile
      icon="bulb"
      name="Ask Flicker"
      className="pm-hint"
      line={said ? `"${said}"` : none ? 'Flicker is not here yet.' : 'A hint, not the answer'}
      onClick={() => {
        const h = ask();
        setSaid(h);
        setNone(!h);
      }}
    />
  );
};


type Leave = 'restart' | 'map' | 'title';
const LEAVE: Record<Leave, { title: string; go: string }> = {
  restart: { title: 'Start over?', go: 'Yes, start over' },
  map: { title: 'Leave for the map?', go: 'Yes, go to the map' },
  title: { title: 'Leave for the start?', go: 'Yes, go to the start' },
};

/**
 * The pause card (menus-nav, Matt's rule 3): Resume, Restart, World Map and Start Screen always, the last three asking first because
 * the run so far (checkpoints, what is picked up in it) would be lost. The X, a tap on Resume, Android's Back and Escape all resume; Resume stands in the foot, always in sight.
 * Sound is here at once; everything else to set is in Settings, the same one as on the start screen and the map.
 */
export const PauseMenu: React.FC<PauseMenuProps> = ({ levelConfig, isMuted, onToggleMute, onResume, onRestart, onOpenTrophies, onOpenCards, onOpenSatchel, onOpenMap, onOpenTitle, trophyCount, trophyTotal, skills, onAskHint }) => {
  const [ask, setAsk] = React.useState<Leave | null>(null);
  const [settings, setSettings] = React.useState(false);
  // (the menus' own painting starts on its way back while he reads the question: title/TitleScene.tsx)
  const going = React.useRef(false);
  const leaveFor = (to: 'map' | 'title') => {
    void fetchTitle();
    setAsk(to);
  };
  const doLeave = { restart: onRestart, map: onOpenMap, title: onOpenTitle };
  return (
    <>
      <MenuPage
        title="Paused"
        label="Paused"
        closeLabel="Close and resume"
        onClose={onResume}
        stay
        className="pm-card"
        perch={<PeekPokey className="mf-peek" />}
        top={
          <>
            <div className="pm-sub">{`${levelConfig.secret ? 'Secret stage' : stageTitle(levelConfig.id)} · ${levelConfig.name}`} <ModeChip /></div>
            <UpdateRow />
          </>
        }
        foot={
          <button type="button" className="pm-go" onClick={onResume} title={COARSE ? undefined : 'Esc'} data-start="true">
            <PaintedIcon name="play" size={24} />
            Resume
          </button>
        }
      >
        <div className="pm-two">
          <div className="pm-tiles">
            {onAskHint && <HintTile ask={onAskHint} />}
            <MenuTile icon="restart" name="Restart" line="Start this stage over" onClick={() => setAsk('restart')} title={COARSE ? undefined : 'R'} />
            <MenuTile icon="map" name="World Map" line="Leave this stage" onClick={() => leaveFor('map')} />
            <MenuTile icon="sloth" name="Start Screen" line="Back to the title" onClick={() => leaveFor('title')} />
            <MenuTile icon="satchel" name="Satchel" line="Finds, journal, trophies" onClick={onOpenSatchel} />
            <HowToTile />
            <MenuTile icon="gear" name="Settings" line="Controls, help, saves" onClick={() => setSettings(true)} />
          </div>
          <div className="pm-aside">
            <SoundSetting isMuted={isMuted} onToggleMute={onToggleMute} keyTitle={COARSE ? undefined : 'M'} sliders={<Sliders />} />
            <div className="pm-skills" aria-label="Skills">
              {SKILLS.map((sk) => {
                const has = skills.has(sk.id);
                return (
                  <div key={sk.id} className={`pm-skill ${has ? '' : 'off'}`}>
                    <SkillIcon skill={sk.id} size={40} locked={!has} />
                    <span>
                      <b>{sk.name}</b>
                      <small>{has ? 'Learned' : `Clear stage ${sk.unlockedBy}`}</small>
                    </span>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </MenuPage>
      {settings && (
        <TitleSettings
          inStage
          isMuted={isMuted}
          onToggleMute={onToggleMute}
          onClose={() => setSettings(false)}
          onOpenTrophies={onOpenTrophies}
          onOpenCards={onOpenCards}
          trophyCount={trophyCount}
          trophyTotal={trophyTotal}
        />
      )}
      {ask && (
        <ConfirmDialog
          title={LEAVE[ask].title}
          body={
            <>
              Your run in this stage ends here. <b>Your stars, finds and trophies are kept.</b>
            </>
          }
          stay="Keep playing"
          go={LEAVE[ask].go}
          onStay={() => !going.current && setAsk(null)}
          onGo={() => {
            if (going.current) return;
            const fn = doLeave[ask];
            const go = () => {
              setAsk(null);
              fn();
            };
            // (to the title: this card stays until the title's painting is in, so it never opens on the dark)
            if (ask !== 'title') return go();
            going.current = true;
            void fetchTitle().then(go);
          }}
        />
      )}
    </>
  );
};
