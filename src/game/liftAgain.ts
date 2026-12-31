/**
 * liftAgain — LIFT YOUR THUMB, AND PUSH AGAIN (DIRECT-59; the lead, 12-24). Put back with his thumb still down, that push is an old one and does nothing (freshThumb.ts). A child who only holds on stands
 * there, and no help would ever come: he is never put back a second time. So LIFT.after s later Dot is beside him and says it: her words, nothing drawn (no thumb, no ring, no arrow: Matt, 10-26 and
 * 10-29); while she is away it is Pokey's own thought (speaker.ts helpVoice). It stays until he moves and goes with that frame. In every world, on every help setting; never for who lifts in time, and
 * never at a door (SetDown 'way'). Who has once lifted by himself, untold, knows it: he is not told again on this visit to the level.
 */
import type { GuideLine } from './dotGuide.ts';
import type { SayWho } from './speaker.ts';

export const LIFT_LINE = 'Lift your thumb. Then push again.';
/** when it is sent, after the put-back (s: with her flight, ms, and the card coming in it can be read at 1.2, the lead's latest), and how far he has gone when he has moved (px) */
export const LIFT = { after: 0.5, flyMs: 240, moved: 6 } as const;

export class LiftAgain {
  /** how long the old push has been held for nothing (s) */
  private held = 0;
  /** he has lifted by himself, untold, on this visit (an engine is one visit) */
  private knows = false;
  /** where he stands while it is said */
  private at: { x: number; y: number } | null = null;
  get on(): boolean { return this.at !== null; }
  /**
   * once a step, `old`: his push is an old one and does nothing. 'says': now it is said; 'over': he has moved. (Thrown up where he stands, his push as old as ever, he has not: at 9-4's first flag a coal
   * that only bumps him took her words down and had them said again every 1.4 s; REL-52, 12-28)
   */
  step(dt: number, old: boolean, p: { x: number; y: number }): 'says' | 'over' | null {
    if (this.at) return Math.abs(p.x - this.at.x) > LIFT.moved || (!old && Math.abs(p.y - this.at.y) > LIFT.moved) ? (this.clear(), 'over') : null;
    if (!old) { if (this.held > 0) this.knows = true; this.held = 0; return null; }
    this.held += dt;
    if (this.knows || this.held < LIFT.after) return null;
    this.at = { x: p.x, y: p.y };
    return 'says';
  }
  /** set down once more, or the level is left */
  clear(): void { this.at = null; this.held = 0; }
}
/** the line in her queue: a must (it comes in at once, over whatever is said, and while he blinks), up till the engine takes it down */
export const liftGuideLine = (who: SayWho): GuideLine => ({ key: `engine:${LIFT_LINE}`, text: LIFT_LINE, kind: 'must', who: who as GuideLine['who'], topic: 'controls', source: 'struggle', anyway: true, soon: true, said: LIFT_LINE, ms: 3_600_000 });
