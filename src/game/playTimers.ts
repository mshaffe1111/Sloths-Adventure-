/**
 * Timers on the game's clock, for a card over the stage (ENG-WATCH3: "card timers run on the game's clock, never the wall clock"). A phone
 * too slow to keep up plays fewer steps a second (engine.ts loop: at most three a frame), so on a wall timer a card stays for less of the
 * stage there and what waits for it comes at another place: the stage-start goal card holds Dot's lines (GoalCard.tsx, DotGuide.tsx).
 * The engine tells the time (tickPlay: 1/30 s for every step it plays, a held or slowed one too); paused, it stands still, and so do these.
 * A timer fires on the first step at or past its time. No React, no DOM.
 */
interface Timer { id: number; at: number; fn: () => void }
let now = 0;
let seq = 0;
let timers: Timer[] = [];

/** the engine played `ms` more of the stage */
export function tickPlay(ms: number): void {
  now += ms;
  if (!timers.length) return;
  // (half a millisecond: thirty steps of 1000 / 30 are a hair short of a second)
  const due = timers.filter((t) => t.at <= now + 0.5).sort((a, b) => a.at - b.at || a.id - b.id);
  if (!due.length) return;
  timers = timers.filter((t) => !due.includes(t));
  for (const t of due) t.fn();
}

/** call `fn` once `ms` more of the stage has been played */
export function setPlayTimer(fn: () => void, ms: number): number {
  timers.push({ id: ++seq, at: now + ms, fn });
  return seq;
}
export function clearPlayTimer(id: number): void {
  timers = timers.filter((t) => t.id !== id);
}
