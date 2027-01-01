import {createRoot} from 'react-dom/client';
import App from './App.tsx';
import { ErrorBoundary } from './components/ErrorBoundary.tsx';
import './index.css';
import { checkForUpdate, markUpdateAvailable } from './game/updates.ts';
import { armFullscreen } from './game/fullscreen.ts';
import { browserStore } from './game/saveFile.ts';
import { moveStoredStoryFlags } from './game/storyFlags.ts';
import { afterPrologue } from './game/nextFiles.ts';

// a game saved by 0.9.6 or before keeps its story flags in the old shape: move them once, before anything reads them (storyFlags.ts)
try {
  moveStoredStoryFlags(browserStore());
} catch {
  /* storage blocked: there is nothing to move */
}

createRoot(document.getElementById('root')!).render(
  <ErrorBoundary>
    <App />
  </ErrorBoundary>,
);

// full screen from the first tap on, unless the player turned it off (game/fullscreen.ts)
armFullscreen();

// Keep an open copy fresh. The service worker swaps itself in quietly, but a page that is already open keeps running the old code and a phone
// app that is only resumed never looks for news, so look on resume, every few minutes, and whenever the title shows. A second, plainer check
// (the published version file, game/updates.ts) does not depend on the service worker. The app reloads into the new build at the title or the
// map (App.tsx), never in the middle of a stage; the pause menu and the title carry a button for it.
// (not in the Play Store app: Google Play delivers its updates, and it makes no network calls of its own)
if (import.meta.env.PROD && import.meta.env.VITE_STORE_BUILD !== '1') {
  let lastCheck = Date.now();
  const check = () => {
    lastCheck = Date.now();
    void checkForUpdate();
    if ('serviceWorker' in navigator) navigator.serviceWorker.getRegistration().then((r) => r?.update()).catch(() => {});
  };
  // the offline store is asked for once the front page is the player's (it brings the whole game, and would share the line with the page)
  // ... and a new player's prologue is in, or 20 s have gone (ENG-W6LEAF, FRONT)
  const keep = () => void afterPrologue().then(() => navigator.serviceWorker?.register(`${import.meta.env.BASE_URL}sw.js`, { scope: import.meta.env.BASE_URL })).catch(() => {});
  if (window.__front && !window.__front.ready) window.addEventListener('sloth-front-ready', keep, { once: true });
  else keep();
  if ('serviceWorker' in navigator) {
    const hadController = !!navigator.serviceWorker.controller;
    navigator.serviceWorker.addEventListener('controllerchange', () => {
      if (hadController) markUpdateAvailable();
    });
  }
  window.addEventListener('sloth-check-update', () => {
    if (Date.now() - lastCheck > 15 * 1000) check();
  });
  document.addEventListener('visibilitychange', () => {
    if (!document.hidden && Date.now() - lastCheck > 2 * 60 * 1000) check();
  });
  window.setInterval(check, 5 * 60 * 1000);
}
