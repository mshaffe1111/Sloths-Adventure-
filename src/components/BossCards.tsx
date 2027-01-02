import React from 'react';
import type { LevelConfig } from '../game/types.ts';
import { GhostOnExit } from './fx/exitGhost.ts';
import { ClrRibbon } from './ClrParts.tsx';
import { DotPerched } from './KitParts.tsx';
import { HeroPose } from './HeroPose.tsx';
import { PaintedIcon } from './icons/PaintedIcon.tsx';
import { Crest } from './icons/Crest.tsx';
import { crestName } from './icons/crests.ts';
import { countValue, easeOut } from './fx/countUp.ts';
import { sound } from '../game/audio.ts';
import { dotPresent } from '../game/wayside.ts';
import { readStageResult } from '../game/stageBest.ts';
import { realStageIds } from '../game/worldsData.ts';
import { useBack } from './nav/useBack.ts';
import { fetchTitle } from './title/TitleScene.tsx';
import { stageTitle } from '../game/extraStages.ts';
import { WORLD_PLATES } from '../game/plateData.ts';

/** keyboard shortcut hints only make sense when there is a keyboard (not on a touch-only phone) */
/** the painted place behind a card, dimmed: the picture the scene before it stood in, so it is there already (never a black hole: MENUS, 1-1). Till it is in, the dark green of before */
const Behind: React.FC<{ plate: string }> = ({ plate }) => {
  const [here, setHere] = React.useState(false);
  return <img className={`clr-behind${here ? ' here' : ''}`} ref={(im) => { if (im?.complete && im.naturalWidth) setHere(true); }} onLoad={() => setHere(true)} src={new URL(`../assets/story/plates/${plate}.webp`, import.meta.url).href} alt="" aria-hidden="true" draggable={false} decoding="async" />;
};
/** a guardian's world, by its story picture; World 9's is his own cave, Thornbark's the ruins he is hidden in */
const plateOf = (world: number | 'thornbark'): string => (world === 9 ? 'drake-cave' : WORLD_PLATES[Object.keys(WORLD_PLATES).find((k) => k.startsWith(`${world === 'thornbark' ? 7 : world}-`)) ?? '1-day'].plate);

const COARSE = typeof window !== 'undefined' && !!window.matchMedia?.('(pointer: coarse)').matches;

/**
 * Dot's one line before each guardian (UI-5): sentence case, under ten words, the first thing to watch for and no more (Dot is a
 * guide, not a narrator). Key: the world, 11 for Thornbark.
 */
export const BOSS_DOT_LINE: Record<number, string> = {
  1: 'He follows you everywhere. Everywhere!',
  2: 'Get on his back, Pokey! Mind his mouth!',
  3: 'What does he keep looking at, Pokey?', // (ENG-W6HERD, 12-30)
  4: 'Her own wind can lift you, Pokey.',
  5: 'Is that her best china, Pokey?', // (ENG-W89, 12-30)
  8: 'Shut your eyes when I say, Pokey.', // (the lead, 12-26)
  10: 'The last giant. Hit whatever glows!',
  11: 'His eyes go red? Back to the old roots.',
};

/**
 * Pokey's own line where Dot is away (UI-16: the second half of World 6, World 7 with Thornbark, World 10's gate; wayside.ts dotPresent):
 * his thought, first person, the same one thing to watch for.
 */
export const BOSS_POKEY_LINE: Record<number, string> = {
  6: 'He pokes at my feet. So, fruit first.', // (ENG-W6BASKET, 12-31)
  10: 'My last giant. Hit whatever glows!',
  11: 'His eyes go red? Back to the old roots.',
};

/** who speaks on a guardian's card, and the line: Dot where she is with Pokey, Pokey himself where she is not (UI-16) */
export function bossSpeaker(levelConfig: Pick<LevelConfig, 'worldIndex' | 'miniIndex' | 'secret'>): { who: 'dot' | 'pokey'; line: string } {
  const key = levelConfig.secret ? 11 : levelConfig.worldIndex;
  if (dotPresent(levelConfig.worldIndex, levelConfig.miniIndex)) return { who: 'dot', line: BOSS_DOT_LINE[key] ?? 'Watch for the red glow, Pokey.' };
  return { who: 'pokey', line: BOSS_POKEY_LINE[key] ?? 'Watch for the red glow. Then hit back.' };
}

/**
 * Before a guardian fight, after its painted scene: the same wooden card as Stage Cleared, with the guardian's painted portrait,
 * its name carved on the plaque, one line from Dot (or from Pokey, where she is away: bossSpeaker), and Let's go.
 */
export const BossIntroCard: React.FC<{ levelConfig: LevelConfig; onGo: () => void; onBack: () => void }> = ({ levelConfig, onGo, onBack }) => {
  const key = levelConfig.secret ? 'thornbark' : levelConfig.worldIndex;
  const { who, line } = bossSpeaker(levelConfig);
  const short = typeof window !== 'undefined' && window.innerHeight <= 520;
  // Back (the phone's button, a back swipe, Escape) leaves for the map, the way every card of a run does (PLAY-STORE-RULES §6.2)
  useBack(onBack);
  // the fight starts once, by the button or by Space or Enter (the note under the button promises them)
  const went = React.useRef(false);
  const go = React.useCallback(() => {
    if (went.current) return;
    went.current = true;
    onGo();
  }, [onGo]);
  React.useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.repeat || (e.code !== 'Space' && e.code !== 'Enter' && e.code !== 'NumpadEnter')) return;
      e.preventDefault();
      go();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [go]);
  // the guardian's name lands with a slam (SN-10: the card used to open in silence)
  React.useEffect(() => {
    const id = window.setTimeout(() => sound.playBossSlam(), 250);
    return () => window.clearTimeout(id);
  }, []);
  return (
    <div className="clr-scrim boss select-none">
      <Behind plate={plateOf(key)} />
      <GhostOnExit />
      <div className="clr-card boss-card" role="dialog" aria-label={`${crestName(key)}: the guardian`}>
        <ClrRibbon title={levelConfig.secret ? 'Secret guardian' : 'Guardian ahead'} />
        <button type="button" className="mf-corner mf-x" onClick={onBack} aria-label="Back to the map">
          <PaintedIcon name="close" size={26} />
        </button>
        <div className="boss-card-pic">
          <Crest world={key} size={short ? 150 : 190} label={crestName(key)} className="boss-card-crest" />
        </div>
        <div className="clr-main">
          <div className="clr-stage">
            {levelConfig.secret ? 'Secret stage' : stageTitle(levelConfig.id)}
          </div>
          <h3 className="boss-card-name">{levelConfig.name}</h3>
          <div className="boss-card-dot">
            {who === 'dot' ? (
              <DotPerched size={short ? 46 : 56} className="boss-card-dotpic" facing="right" />
            ) : (
              <HeroPose frame="idle_a" height={short ? 52 : 64} maxWidth={short ? 46 : 56} className="boss-card-dotpic" label="Pokey" />
            )}
            <p className="boss-card-line">
              <b>{who === 'dot' ? 'Dot' : 'Pokey'}</b>
              {line}
            </p>
          </div>
          <button type="button" className="pm-go" data-start="true" onClick={go}>
            Let's go!
            {/* (no clubs where nobody is fought: 8-10) */ !levelConfig.goalWords && <PaintedIcon name="clubs" size={26} />}
          </button>
          {!COARSE && <p className="clr-note">Space or Enter to start</p>}
        </div>
      </div>
    </div>
  );
};

/** every stage's best score added up (the stage records in localStorage), for the expedition total on the ending card */
export function expeditionScore(): number {
  let total = 0;
  try {
    for (const id of realStageIds()) total += readStageResult(localStorage.getItem(`sloth_lvl_${id}`))?.highScore ?? 0;
  } catch {
    /* unreadable records: count what was read */
  }
  return total;
}

/** the expedition total counts up once as the card opens (held at its final value where motion is turned down) */
function useCount(final: number): number {
  const reduced = React.useMemo(() => typeof window !== 'undefined' && !!window.matchMedia?.('(prefers-reduced-motion: reduce)').matches, []);
  const [v, setV] = React.useState(reduced ? final : 0);
  React.useEffect(() => {
    if (reduced || final <= 0) {
      setV(final);
      return;
    }
    const t0 = performance.now() + 600;
    let raf = 0;
    let last = -1;
    const step = () => {
      const t = (performance.now() - t0) / 1400;
      if (t >= 0 && performance.now() - last >= 33) {
        last = performance.now();
        setV(countValue(final, easeOut(t)));
      }
      if (t < 1) raf = requestAnimationFrame(step);
      else sound.playUiConfirm();
    };
    raf = requestAnimationFrame(step);
    return () => cancelAnimationFrame(raf);
  }, [final, reduced]);
  return v;
}

/** The end of the story: the same wooden card, Pokey and Meeca together, the expedition's total, then the map or the title. */
export const EndingCard: React.FC<{ onOpenMap: () => void; onOpenTitle: () => void }> = ({ onOpenMap, onOpenTitle }) => {
  // Back goes to the map, the card's first choice (PLAY-STORE-RULES §6.2)
  useBack(onOpenMap);
  const total = React.useMemo(() => expeditionScore(), []);
  const shown = useCount(total);
  // (the title's painting, let go as the last stage began, on its way back while he reads this)
  React.useEffect(() => void fetchTitle(), []);
  const h = typeof window !== 'undefined' && window.innerHeight <= 520 ? 120 : 170;
  return (
    <div className="clr-scrim ending select-none">
      <Behind plate="hill" />
      <GhostOnExit />
      <div className="clr-card ending-card" role="dialog" aria-label="Meeca is home">
        <ClrRibbon title="Meeca is home" />
        <div className="ending-pair" aria-hidden="true">
          <HeroPose frame="cheer_b" height={h} maxWidth={h * 0.8} className="ending-pokey" />
          <PaintedIcon name="heart" size={Math.round(h * 0.22)} className="ending-heart" />
          <Crest world="meeca" size={Math.round(h * 0.72)} className="ending-meeca" />
        </div>
        <div className="clr-main">
          <div className="clr-praise in">
            <b>Home at last</b>
            <span>Pokey crossed ten realms and climbed a thousand steps, slowly, the whole way. The Heartbloom is open, the guardians are free, and there is tea at four.</span>
          </div>
          <div className="clr-chips" style={{ ['--n' as string]: 1 }}>
            <div className="clr-chip">
              <span>Expedition score</span>
              <b style={{ color: '#fde68a' }}>{shown.toLocaleString()}</b>
            </div>
          </div>
          <button type="button" className="pm-go" data-start="true" onClick={onOpenMap}>
            World map
            <PaintedIcon name="map" size={26} />
          </button>
          <div className="clr-sec one">
            <button type="button" className="clr-btn2" onClick={onOpenTitle}>
              Title screen
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
