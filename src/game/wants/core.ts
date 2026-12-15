/**
 * wants/core — the want kit's step (wants/types.ts): one want's tell loop, its calm test over his state, the cheap "not that", Dot's
 * point, and the calm. Pure: no engine, no canvas, no stage ids. The runner (wantPlay.ts) reads the world for it (his hang on the hook,
 * his sit by the seat, the trader's trade, the follower home, its body's acts) and hands each step a WantScene.
 */
import type { WantDef, WantEvents, WantFacts, WantHero, WantRow, WantState, WrongTry } from './types.ts';

/** after a not-that, this long (s) before another wrong try counts: one bump, one try (a walk held into the flap is one try) */
export const BUMP_GAP = 0.8;

/** what the runner hands a want's step */
export interface WantScene {
  dt: number;
  easy: boolean;
  hero: WantHero;
  /** a wrong try that reached it this step (the runner's read: his body in its block, his punch on it, his landing on it) */
  wrong?: WrongTry | null;
  /** the world as the engine reads it for the wants (the trade, the homecoming, what he carries); absent, none of them has happened */
  facts?: WantFacts;
  /** 'endured': how many acts its body has run so far, the taught one not counted */
  acts?: number;
}

export function newWant(row: WantRow): WantState {
  return { id: row.id, kind: row.kind, phase: 'want', t: 0, progress: 0, wrong: 0, pointed: false, rounds: 0, held: 0, acts: 0, taught: false, bump: 0, hold: false };
}

/** rounds an endured want needs on this setting (0 for any other test) */
export const roundsOf = (def: WantDef, easy: boolean): number => (def.test.kind === 'endured' ? def.test.rounds[easy ? 'easy' : 'normal'] : 0);

/** is he hanging on its hook (WantRow.hook): his hands on the hook's rope, inside its ends */
export function onHook(row: WantRow, h: WantHero): boolean {
  const k = row.hook;
  if (!k || !h.hanging) return false;
  // (his feet hang about HANG_DROP under his hands: read his x inside the hook's ends, and his feet within a body's height under it)
  const ropeY = row.floor - k.up;
  return h.x >= k.x0 && h.x <= k.x1 && h.y > ropeY && h.y < ropeY + 140;
}

/** is he sitting beside it (WantRow.seat, or within the test's r of its post): on the seat's floor, standing */
export function onSeat(def: WantDef, row: WantRow, h: WantHero): boolean {
  if (def.test.kind !== 'endured' || !h.grounded) return false;
  const s = row.seat;
  if (s) return h.x >= s.x0 && h.x <= s.x1 && Math.abs(h.y - s.y) <= 2;
  return Math.abs(h.x - row.x) <= def.test.sit.r && Math.abs(h.y - row.floor) <= 2;
}

function calmNow(s: WantState, ev: WantEvents): void {
  s.phase = 'calm';
  s.t = 0;
  s.progress = 1;
  s.held = 0;
  ev.calmed = true;
}

/** one fixed step of one want. Returns what just happened */
export function stepWant(def: WantDef, row: WantRow, s: WantState, sc: WantScene): WantEvents {
  const ev: WantEvents = {};
  s.t += sc.dt;
  s.hold = false;
  if (s.phase === 'calm') return ev;
  s.bump = Math.max(0, s.bump - sc.dt);

  // the tell loop: it shows what it wants, again and again, until it gets it
  if (s.phase === 'want' && s.t >= def.tell.every) {
    s.phase = 'tell';
    s.t = 0;
    ev.tell = true;
  } else if (s.phase === 'tell' && s.t >= def.tell.seconds) {
    s.phase = 'want';
    s.t = 0;
  }

  // the cheap not-that: one bump a try, never a heart; Dot points after the setting's count
  if (sc.wrong && def.notThat.on.includes(sc.wrong) && s.bump <= 0) {
    s.wrong++;
    s.bump = BUMP_GAP;
    ev.notThat = sc.wrong;
    if (!s.pointed && s.wrong >= def.dotAfter[sc.easy ? 'easy' : 'normal']) {
      s.pointed = true;
      ev.point = true;
    }
  }

  // the calm test
  const test = def.test;
  const was = s.progress;
  switch (test.kind) {
    case 'hangNear': {
      // (held still on the hook: letting go, or creeping along it, starts the count again)
      s.held = onHook(row, sc.hero) && sc.hero.still ? s.held + sc.dt : 0;
      s.progress = Math.min(1, s.held / test.seconds);
      if (s.held >= test.seconds) calmNow(s, ev);
      break;
    }
    case 'delivered': {
      // (carrying what it wants inside its lane, its body is held: it tells and never acts, so he can walk the pup to her)
      const lane = row.lane;
      s.hold = !!lane && !!sc.facts?.carrying(test.item) && sc.hero.x >= lane.x0 && sc.hero.x <= lane.x1;
      if (sc.facts?.traded(row.id)) calmNow(s, ev);
      break;
    }
    case 'ledHome': {
      if (sc.facts?.home(row.id)) calmNow(s, ev);
      break;
    }
    case 'endured': {
      const need = roundsOf(def, sc.easy);
      // (a round: its body acted since the last round, and he has come back to sit beside it, still, `sit.seconds`)
      const owed = (sc.acts ?? 0) > s.acts;
      s.held = owed && onSeat(def, row, sc.hero) && sc.hero.still ? s.held + sc.dt : 0;
      if (s.held >= test.sit.seconds) {
        s.rounds++;
        s.acts = sc.acts ?? 0;
        s.held = 0;
        s.progress = Math.min(1, s.rounds / need);
        if (s.rounds >= need) calmNow(s, ev);
      }
      break;
    }
  }
  // (progress shows by quarters: the ring lights one more, the hang's count passes a quarter)
  if (!ev.calmed && Math.floor(s.progress * 4) > Math.floor(was * 4)) ev.progress = true;
  return ev;
}

/** what is wrong with a want kind, in words (none = it may be used) */
export function checkWant(def: WantDef): string[] {
  const bad: string[] = [];
  const say = (m: string) => bad.push(`${def.kind}: ${m}`);
  const pos = (n: number) => Number.isFinite(n) && n > 0;
  if (!pos(def.tell.every) || !pos(def.tell.seconds)) say('its tell loop needs every and seconds above 0');
  if (!(def.notThat.push >= 0) || !def.notThat.on.length) say('its not-that needs a push of 0 or more and at least one wrong try');
  if (!(def.dotAfter.easy >= 1) || !(def.dotAfter.normal >= def.dotAfter.easy)) say('Dot points after 1 wrong try or more, never later on Easy than on Normal');
  const t = def.test;
  if (t.kind === 'hangNear' && !pos(t.seconds)) say('its hang needs seconds above 0');
  if (t.kind === 'endured') {
    if (!(t.rounds.easy >= 1) || !(t.rounds.normal >= t.rounds.easy)) say('its rounds: 1 or more, never more on Easy');
    if (!pos(t.sit.r) || !pos(t.sit.seconds)) say('its sit needs r and seconds above 0');
    if (!def.body) say('an endured want has a body whose act is the danger');
  }
  if (def.blocks && (!pos(def.blocks.w) || !pos(def.blocks.h))) say('its block needs w and h above 0');
  if (def.calm === 'walk' && !def.body) say("only a want with a body walks after its calm ('walk')");
  return bad;
}
