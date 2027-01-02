/**
 * introCard — is the stage's intro card (the HUD's goal card: "This stage: climb to the top", GoalCard.tsx) up? The card reports itself
 * here as it comes up and as it is done; the engine reads it so an in-stage story panel never opens over it (stagePanel.ts, engine.ts
 * panelTick: the hold waits for the card to finish, on every stage; ENG-41A, the lead 12-12). Headless (no card), it is never up.
 */
let up = false;

export function setIntroCardUp(v: boolean): void {
  up = v;
  if (!v) of = '';
}

export function introCardUp(): boolean {
  return up;
}

/**
 * Where he stands on the page while the card is up (css px): the engine says it with every picture it draws, and of which level, so the card never stands over him (components/hud/goalPlace.ts). The level matters:
 * as one level follows another the old one is drawn a moment longer, and its card's place was no place for the new one's (1-1 after 3-1). `t`: how long that run has gone on (s); on a retry the old
 * run is drawn a moment longer too, and a start is in its first seconds
 */
const him = { x0: 0, y0: 0, x1: 0, y1: 0, t: 0, /** he is still on his way in, or is being shown something first */ busy: false };
let of = '';
export function setIntroHero(stage: string, t: number, busy: boolean, x0: number, y0: number, x1: number, y1: number): void {
  of = stage; him.t = t; him.busy = busy; him.x0 = x0; him.y0 = y0; him.x1 = x1; him.y1 = y1;
}
/** null: this level's engine has said nothing yet */
export const introHero = (stage: string): Readonly<typeof him> | null => (of === stage ? him : null);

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
/** the title covers the screen now */
export const veilShut = (): boolean => shut;
/** `fn` once the title is open: now, if it is. Returns how to call it off */
export function whenVeilOpens(fn: () => void): () => void {
  if (!shut) { fn(); return () => {}; }
  waiting.add(fn);
  return () => void waiting.delete(fn);
}
