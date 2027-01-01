import React from 'react';

/** one thing to jump to: what stands on its board (a number, a short word, a picture), what a screen reader says */
export interface JumpTo<T extends string | number = number> {
  id: T;
  show: React.ReactNode;
  label: string;
  /** nothing there yet: pale, and still open to a tap */
  pale?: boolean;
}

/**
 * A long list shows one part at a time, and this row of boards turns to the others: the ten worlds, the kinds of finds, the tiers of medals. (All in one roll the finished satchel was 5 to 15 screens long; the lead,
 * 1-1-2027: "a long page needs a way to jump".)
 */
export function Jump<T extends string | number>({ to, at, onPick, label, words }: { to: readonly JumpTo<T>[]; at: T; onPick: (id: T) => void; label: string; /** words, not numbers: wider boards */ words?: boolean }): React.ReactElement {
  return (
    <nav className={`jump${words ? ' jump-words' : ''}`} aria-label={label} style={{ ['--k' as string]: to.length }}>
      {to.map((t) => (
        <button key={t.id} type="button" className={`${t.pale ? 'none' : ''}${t.id === at ? ' on' : ''}`} aria-current={t.id === at ? 'page' : undefined} aria-label={t.label} onClick={() => onPick(t.id)}>
          {t.show}
        </button>
      ))}
    </nav>
  );
}
