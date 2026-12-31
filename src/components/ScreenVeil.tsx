import React from 'react';
import type { GameScreen } from '../game/types.ts';
import { setVeilShut } from '../game/introCard.ts';
import { openingShare, waitsForPictures } from '../game/pictureHold.ts';
import { shareIn } from '../game/nextFiles.ts';
import { VEIL_LEAF } from './veilLeaf.ts';

/** App.tsx sends this once a stage's first frames are drawing (the iris opens on it) */
export const STAGE_LIVE_EVENT = 'sloth-stage-live';
/** the longest the name card stays up: past all stageReady.ts may wait (READY_MS and FOREST_MS), and the slowest phone's work after it */
export const VEIL_LIMIT_MS = 20000;

/**
 * How one screen hands over to the next (2026-10-28):
 *   into a stage   the screen closes to the jungle's dark green with the stage's name on it (its title card) while the stage gets ready,
 *                  then opens as a soft round iris once the stage is really drawing, so nothing half-loaded is ever seen
 *   to the map or the Trophy Room   a quick dip through the dark green
 * Everything else (the pause menu, the cleared and out-of-lives cards, the stories) has its own entrance. Drawing only: it never
 * changes which screen is up or when.
 */
export const ScreenVeil: React.FC<{ screen: GameScreen; stage: { kicker: string; name: string } }> = ({ screen, stage }) => {
  const prev = React.useRef<GameScreen>(screen);
  const [veil, setVeil] = React.useState<{ kind: 'iris' | 'dip'; n: number; open: boolean; kicker: string; name: string } | null>(null);
  /** the card has been up for more than a moment: how much of the level is in, 0 to 1, drawn as the ring round its leaf (never shown on a quick start, and it never goes back) */
  const [share, setShare] = React.useState<number | null>(null);
  const seq = React.useRef(0);
  const stageRef = React.useRef(stage);
  stageRef.current = stage;

  // (said before any card of the stage is made: a layout effect runs before every other effect of the same change)
  const was = React.useRef<GameScreen>(screen);
  React.useLayoutEffect(() => {
    const from = was.current;
    was.current = screen;
    if (screen === 'playing' && from !== 'playing' && from !== 'paused') setVeilShut(true);
    else if (screen !== 'playing') setVeilShut(false);
  }, [screen]);

  // (before the new screen is painted once: with every picture already in, a level's engine was built in the gap after that first paint, and its bare ground stood there for a tenth of a second before the cover came: S-1 in the
  //  shipping build, frame by frame, W8-PITCH-2, 12-30)
  React.useLayoutEffect(() => {
    const from = prev.current;
    prev.current = screen;
    if (from === screen) return;
    if (screen === 'playing' && from !== 'paused') {
      const n = ++seq.current;
      setVeil({ kind: 'iris', n, open: false, kicker: stageRef.current.kicker, name: stageRef.current.name });
      let done = false;
      const t0 = performance.now();
      const reduced = !!window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
      let hold = 0, again = 0;
      const open = () => {
        if (done || seq.current !== n) return;
        // (its limit came while the stage is only waiting for pictures still on their way: pictureHold.ts, which has a limit of its own)
        if (waitsForPictures()) { again = window.setTimeout(open, 250); return; }
        done = true;
        // the stage's title stays up long enough to be read (about a second), and the iris waits two frames more, so the first
        // picture of the stage is on the screen before it starts to open
        const wait = Math.max(0, (reduced ? 500 : 1000) - (performance.now() - t0));
        hold = window.setTimeout(() => requestAnimationFrame(() => requestAnimationFrame(() => {
          setVeil((v) => (v && v.n === n ? { ...v, open: true } : v));
          setVeilShut(false);
        })), wait);
      };
      window.addEventListener(STAGE_LIVE_EVENT, open, { once: true });
      // (a stage that never says it is live is shown all the same; a slow phone is still getting it ready at 8 s, and saw it unfinished: stageReady.ts)
      const limit = window.setTimeout(open, VEIL_LIMIT_MS);
      return () => {
        window.removeEventListener(STAGE_LIVE_EVENT, open);
        window.clearTimeout(limit);
        window.clearTimeout(hold);
        window.clearTimeout(again);
      };
    }
    if (screen === 'world_map' || screen === 'satchel') {
      const n = ++seq.current;
      setVeil({ kind: 'dip', n, open: true, kicker: '', name: '' });
    } else if (screen !== 'playing') setVeil(null);
  }, [screen]);
  React.useEffect(() => () => setVeilShut(false), []);

  const shut = !!veil && veil.kind === 'iris' && !veil.open, which = veil?.n;
  React.useEffect(() => {
    setShare(null);
    if (!shut) return;
    let t = 0;
    const look = () => { const s = shareIn() ?? openingShare(); if (s !== null) setShare((q) => Math.max(q ?? 0, s)); t = window.setTimeout(look, 200); };
    t = window.setTimeout(look, 1200);
    return () => window.clearTimeout(t);
  }, [shut, which]);

  if (!veil) return null;
  const end = () => setVeil((v) => (v && v.n === veil.n ? null : v));
  if (veil.kind === 'dip') return <div key={veil.n} className="sv-dip" aria-hidden="true" onAnimationEnd={end} />;
  return (
    <div key={veil.n} className={`sv-iris${veil.open ? ' open' : ''}`} aria-hidden="true" onAnimationEnd={(e) => e.target === e.currentTarget && veil.open && end()}>
      <div className="sv-card">
        <span className={`sv-leaf${share !== null ? ' counts' : ''}`} style={share !== null ? { ['--in' as string]: share } : undefined}>
          <img className="ic" src={VEIL_LEAF} width={28} height={28} alt="" draggable={false} />
        </span>
        <div className="sv-kicker">{veil.kicker}</div>
        <div className="sv-name">{veil.name}</div>
      </div>
    </div>
  );
};
