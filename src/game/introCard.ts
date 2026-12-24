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
