import React, { useState, useSyncExternalStore } from 'react';
import { TextGlyph } from './icons/TextGlyph.tsx';
import { PaintedIcon } from './icons/PaintedIcon.tsx';
import { applyUpdate, checkForUpdate, hardRefresh, subscribeUpdate, updateAvailable } from '../game/updates.ts';
import { storeBuild } from '../game/appShell.ts';

/** true once a newer build of the game has been found (the page that is open is an old one) */
export function useUpdateAvailable(): boolean {
  return useSyncExternalStore(subscribeUpdate, updateAvailable, () => false);
}

/**
 * The line under the title: "Check for updates" looks right then, and turns into "New version ready: Refresh" when one is found. The title
 * refreshes itself on finding one (App.tsx) unless a pop-up is open; this is the way to do it by hand, and to see that the check happened.
 */
export const UpdateLink: React.FC = () => {
  const ready = useUpdateAvailable();
  const [state, setState] = useState<'idle' | 'checking' | 'same' | 'unknown'>('idle');
  // the Play Store app: Google Play delivers updates, so there is nothing to check here (reference/PLAY-STORE.md §2.2)
  if (storeBuild()) return null;
  if (ready) {
    return (
      <button type="button" className="title-credit-btn upd-ready" onClick={() => void applyUpdate()}>
        New version ready: Refresh
      </button>
    );
  }
  const run = async () => {
    setState('checking');
    const r = await checkForUpdate();
    setState(r === 'new' ? 'idle' : r);
    if (r !== 'new') window.setTimeout(() => setState('idle'), 3000);
  };
  return (
    <button type="button" className="title-credit-btn" onClick={() => void run()} disabled={state === 'checking'}>
      {state === 'checking' ? 'Checking…' : state === 'same' ? (
          <>
            You have the latest <TextGlyph name="check" size={12} />
          </>
        ) : state === 'unknown' ? 'Could not check (offline?)' : 'Check for updates'}
    </button>
  );
};

/** Settings > About, for everybody and always (the front page leaves its row out on a first visit): the whole game fetched anew, as the button on the front page does. Not in the app, which Google Play updates */
export const RefreshRow: React.FC<{ inStage?: boolean }> = ({ inStage }) => {
  if (storeBuild()) return null;
  return (
    <div className="st-row">
      <PaintedIcon name="restart" size={40} />
      <span className="st-row-t">
        Refresh game
        <small>{inStage ? 'Not in the middle of a stage: you would start it again' : 'If something looks stuck. Your saved game stays'}</small>
      </span>
      <button type="button" className="st-btn" disabled={inStage} onClick={() => void hardRefresh()}>
        Refresh
      </button>
    </div>
  );
};

/** in the pause menu, only when a newer build is waiting: it restarts the stage, so it is a button and never automatic */
export const UpdateRow: React.FC = () => {
  const ready = useUpdateAvailable();
  if (!ready) return null;
  return (
    <div className="pm-update" role="status">
      <div>
        <b>A new version is ready</b>
        <small>Refreshing restarts this stage. Your saved progress stays.</small>
      </div>
      <button type="button" className="pm-mute" onClick={() => void applyUpdate()}>
        Refresh now
      </button>
    </div>
  );
};

/**
 * The front page's quiet row (Matt, 2026-10-31: "people aren't getting the updates and they don't know where to refresh"): what its two
 * buttons say and do. A newer build turns the row into one gold "New version ready: tap to refresh". "Refresh game" always does a full
 * refresh (drops the old copy and its caches, hardRefresh), so a stuck phone has a sure way out from the first screen. The store app has
 * neither (Google Play updates it), only the version.
 */
export function useTitleUpdate(): { ready: boolean; words: string; check: () => void; refresh: () => void } {
  const ready = useUpdateAvailable();
  const [state, setState] = useState<'idle' | 'checking' | 'same' | 'unknown'>('idle');
  const run = async () => {
    setState('checking');
    const r = await checkForUpdate();
    setState(r === 'new' ? 'idle' : r);
    if (r !== 'new') window.setTimeout(() => setState('idle'), 4000);
  };
  const words = { idle: 'Check for updates', checking: 'Checking…', same: 'Up to date', unknown: 'Offline? Try again' }[state];
  return { ready, words, check: () => (ready ? void applyUpdate() : state === 'checking' ? undefined : void run()), refresh: () => void hardRefresh() };
}
