/**
 * phonePointer — a bot run plays as a phone: "pointer: coarse" answers yes, so the lessons, the touch coach and Dot's lines use their touch
 * words (lessons.ts lessonInputMode, touchCoach.ts coachWanted). The one place a tool sets window.matchMedia (phonePointer.test.ts holds
 * every other file to that). Nothing here is used by the game itself.
 *   - In Node (no real page: headlessDom.ts's stub) every other query answers `rest`, exactly as each tool always had it.
 *   - In a REAL page every other query keeps the browser's own answer. A page player imports the bot into the game page it plays
 *     (REL-41's pagebot41.mjs); the bot used to replace the page's matchMedia with one that said no to everything but the pointer, so after
 *     a real clear the Stage Cleared card read a phone held sideways as tall and put its buttons below the screen (ENG-CARD, 12-15).
 */
type Answer = { matches: boolean; media: string; addEventListener: () => void; removeEventListener: () => void };

export function phonePointer(rest: boolean): void {
  const w = (globalThis as unknown as { window?: Record<string, unknown> }).window;
  if (!w) return;
  // (a real page has the MediaQueryList class; the no-screen stubs, headlessDom.ts and bossPlayDom.ts, do not)
  const own = w.matchMedia;
  const real = typeof w.MediaQueryList === 'function' && typeof own === 'function' ? (own as (q: string) => Answer).bind(w) : null;
  const none = () => {};
  w.matchMedia = (q: string): Answer => {
    const coarse = /coarse/.test(q);
    if (real && !coarse) return real(q);
    return { matches: coarse || rest, media: q, addEventListener: none, removeEventListener: none };
  };
}
