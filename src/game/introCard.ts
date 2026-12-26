/**
 * introCard — is the stage's intro card (the HUD's goal card: "This stage: climb to the top", GoalCard.tsx) up? The card reports itself
 * here as it comes up and as it is done; the engine reads it so an in-stage story panel never opens over it (stagePanel.ts, engine.ts
 * panelTick: the hold waits for the card to finish, on every stage; ENG-41A, the lead 12-12). Headless (no card), it is never up.
 */
let up = false;

export function setIntroCardUp(v: boolean): void {
  up = v;
}

export function introCardUp(): boolean {
  return up;
}

/**
 * The stage's title covers the screen (ScreenVeil.tsx: from the moment a stage is asked for till its first pictures are drawn, at most 8 s). The goal card's
 * clock waits for it to open (goalCardClock.ts `when`): started as the card was made, its 4.5 s ran out behind the title on a slow machine (the lead, 12-23).
 */
let shut = false;
const waiting = new Set<() => void>();
export function setVeilShut(v: boolean): void {
  shut = v;
  if (v) return;
  const now = [...waiting];
  waiting.clear();
  for (const fn of now) fn();
}
/** `fn` once the title is open: now, if it is. Returns how to call it off */
export function whenVeilOpens(fn: () => void): () => void {
  if (!shut) { fn(); return () => {}; }
  waiting.add(fn);
  return () => void waiting.delete(fn);
}
