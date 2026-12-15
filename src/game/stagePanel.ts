/**
 * stagePanel — THE IN-STAGE STORY PANEL (ENG-41A P1; World 4's mix, any stage may lay one): at a spot the stage lays (direct/lay.ts
 * Beat.panels: an id from storyStage.ts and where he stands), once he has reached it standing or holding on and stopping is safe
 * (engine.ts safeToStop: no foe near, no hazard over him, never in the air), play HOLDS and the panel's lines show one at a time:
 *   - each line is up for its typing (the story player's own schedule and each voice's pace: storyTyping.ts typeSchedule, voiceLine.ts
 *     typeMs) plus a moment to read it, never under PANEL.floor and never over PANEL.ceiling seconds (the lead, 12-12: the long narration
 *     must not sit for 15 s);
 *   - no tap is needed. A tap only hurries: the first finishes the typing, the next moves on to the next line;
 *   - the hold runs on the engine's own steps (so a bot playing the engine headless waits it out exactly as a player does), and the pause
 *     button stops it like everything else;
 *   - each panel plays once a visit to the stage: a respawn never plays a panel again.
 * The card (StagePanel.tsx) sits on the side of the screen away from him and Dot (panelSide).
 *
 * Pure: no canvas, no DOM, no stage id, world number, seed or x of its own. The builder's check (panelFaults) refuses a laid spot that
 * is not on a floor or a climb, or that has a hazard, a foe's patrol or a falling rock near it.
 */
import { typeSchedule } from './storyTyping.ts';
import { typeMs } from '../audio/voiceLine.ts';

export const PANEL = {
  /** a line is up at least this long, and at most this long (s) */
  floor: 3,
  ceiling: 9,
  /** after its last letter, a line stays this long to be read (s) */
  read: 1.6,
  /** he is at a spot within this far of its x (world px), his feet within `feet` of its y */
  reach: 70,
  feet: 60,
  /** the builder's check: no hazard, foe's patrol or rock's drop within this far of a spot (world px across) */
  clear: 220,
} as const;

/** a laid spot: where he stands (x, and his feet's y: a floor's top, or on a climb where he holds it) and the panel's id */
export interface PanelSpot {
  id: string;
  x: number;
  y: number;
}

/** a line, as far as the hold needs it */
export interface HoldLine {
  speaker: string;
  text: string;
}

/** a panel playing: which one, its line, and how long that line has been up (s) */
export interface PanelHold {
  id: string;
  line: number;
  t: number;
  /** each line's typing time and its whole time up (s) */
  typed: number[];
  up: number[];
}

/** how long a line takes to type (s), at its speaker's pace with the story's breaths */
export function typedSecs(l: HoldLine): number {
  const at = typeSchedule(l.text, typeMs(l.speaker));
  return (at[at.length - 1] ?? 0) / 1000;
}

/** how long a line stays up when nobody taps (s) */
export function lineSecs(l: HoldLine): number {
  return Math.min(PANEL.ceiling, Math.max(PANEL.floor, typedSecs(l) + PANEL.read));
}

/** how many letters of a line show `t` s into it */
export function lettersAt(l: HoldLine, t: number): number {
  const at = typeSchedule(l.text, typeMs(l.speaker));
  let n = 0;
  while (n < at.length && at[n] <= t * 1000) n++;
  return n;
}

export function startHold(id: string, lines: readonly HoldLine[]): PanelHold {
  return { id, line: 0, t: 0, typed: lines.map((l) => Math.min(typedSecs(l), lineSecs(l))), up: lines.map(lineSecs) };
}

/** one step of the hold; false once its last line is done (the hold is over) */
export function stepHold(h: PanelHold, dt: number): boolean {
  h.t += dt;
  if (h.t >= h.up[h.line]) {
    h.line++;
    h.t = 0;
  }
  return h.line < h.up.length;
}

/** a tap: still typing, the line shows whole; shown whole, the next line. False once that was the last */
export function hurryHold(h: PanelHold): boolean {
  if (h.t < h.typed[h.line]) {
    h.t = h.typed[h.line];
    return true;
  }
  h.line++;
  h.t = 0;
  return h.line < h.up.length;
}

/** the first spot not yet played that he is at now (his middle x, his feet y), or undefined */
export function panelDue(spots: readonly PanelSpot[], seen: ReadonlySet<string>, x: number, feetY: number): PanelSpot | undefined {
  return spots.find((s) => !seen.has(s.id) && Math.abs(x - s.x) <= PANEL.reach && Math.abs(feetY - s.y) <= PANEL.feet);
}

export type PanelSide = 'top' | 'bottom' | 'left' | 'right';

/**
 * where the card sits: away from him and Dot (`box`: the screen box round both of them, screen px). Upright, above or below them,
 * whichever has the more room; sideways, to the left or right, the same way
 */
export function panelSide(box: { x0: number; y0: number; x1: number; y1: number }, w: number, h: number): PanelSide {
  if (h >= w) return box.y0 >= h - box.y1 ? 'top' : 'bottom';
  return box.x0 >= w - box.x1 ? 'left' : 'right';
}

/** what the builder's check reads of the stage */
export interface PanelGround {
  platforms: ReadonlyArray<{ x: number; y: number; width: number; type: string }>;
  vines: ReadonlyArray<{ x: number; topY: number; bottomY: number }>;
  enemies: ReadonlyArray<{ x: number; y: number; patrolMinX?: number; patrolMaxX?: number }>;
  /** falling rocks' drop points (rockfall.ts RockDrop: x, and the surface they land on) */
  rocks?: ReadonlyArray<{ x: number; land: number }>;
  /** the stage's known panel ids */
  known: ReadonlySet<string>;
}

/** the builder's check: why each laid spot is refused (empty when every spot is fine) */
export function panelFaults(spots: readonly PanelSpot[], g: PanelGround): string[] {
  const out: string[] = [];
  const ids = new Set<string>();
  for (const s of spots) {
    const at = `panel '${s.id}' at x ${s.x}`;
    if (!g.known.has(s.id)) out.push(`${at}: no such panel (storyStage.ts STAGE_PANELS)`);
    if (ids.has(s.id)) out.push(`${at}: laid twice`);
    ids.add(s.id);
    const floor = g.platforms.find((p) => p.x <= s.x - 20 && p.x + p.width >= s.x + 20 && Math.abs(p.y - s.y) < 2);
    const climb = g.vines.find((v) => Math.abs(v.x - s.x) <= PANEL.reach && s.y >= v.topY && s.y <= v.bottomY + PANEL.feet);
    if (!floor && !climb) out.push(`${at}: on no floor and no climb at y ${s.y}`);
    if (floor && floor.type !== 'solid') out.push(`${at}: its floor is ${floor.type} (a panel holds play on firm ground only)`);
    for (const e of g.enemies) {
      const x0 = Math.min(e.x, e.patrolMinX ?? e.x);
      const x1 = Math.max(e.x, e.patrolMaxX ?? e.x);
      if (s.x > x0 - PANEL.clear && s.x < x1 + PANEL.clear && Math.abs(e.y - s.y) < 400) out.push(`${at}: a foe's way (${Math.round(x0)}..${Math.round(x1)}) is within ${PANEL.clear}`);
    }
    for (const r of g.rocks ?? []) if (Math.abs(r.x - s.x) < PANEL.clear && r.land >= s.y - 400 && r.land <= s.y + 400) out.push(`${at}: a falling rock (x ${r.x}) is within ${PANEL.clear}`);
  }
  return out;
}
