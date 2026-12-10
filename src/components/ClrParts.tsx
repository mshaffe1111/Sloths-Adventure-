import React from 'react';

/** true on a short screen (a phone held sideways), where the result cards have to give up some room */
export function useShortScreen(): boolean {
  const q = '(max-height: 520px)';
  const [short, setShort] = React.useState(() => typeof window !== 'undefined' && !!window.matchMedia?.(q).matches);
  React.useEffect(() => {
    const m = window.matchMedia?.(q);
    if (!m) return;
    const on = () => setShort(m.matches);
    m.addEventListener?.('change', on);
    return () => m.removeEventListener?.('change', on);
  }, []);
  return short;
}

/** the heading across the top of the result cards (stage cleared / game over): carved into a little log like every heading (2026-10-28) */
export const ClrRibbon: React.FC<{ title: string; tone?: 'gold' | 'dusk' }> = ({ title, tone = 'gold' }) => (
  <div className={`clr-ribbon ${tone}`}>
    <h2 className="kit-plaque">
      <span>{title}</span>
    </h2>
  </div>
);

export interface ChipSpec {
  label: string;
  value: string;
  colour?: string;
  /** the value has just arrived: it pops (the "New!" best after the count) */
  pop?: boolean;
  /** pictures under the value (a stage's own things, fernPiece.ts): each with its words, dim when not found */
  icons?: Array<{ src: string; alt: string; dim?: boolean }>;
  /** its label may take two lines (a stage's own words) */
  wrap?: boolean;
}

/** a row of small result chips; the row sizes itself to however many there are. A chip with pictures (a stage's own things) is a bar
 *  of its own over the row, its pictures in one line (index.css .clr-chip.things): any count from 1 to 7 keeps the card's height */
export const ClrChips: React.FC<{ chips: ChipSpec[]; small?: boolean; /** columns (default: all in one row) */ cols?: number }> = ({ chips, small, cols }) => (
  <div className={`clr-chips${small ? ' sm' : ''}${chips.some((c) => c.icons?.length) ? ' has-things' : ''}`} style={{ ['--n' as string]: cols ?? Math.max(1, chips.filter((c) => !c.icons?.length).length) }}>
    {chips.map((c) => (
      <div className={c.icons?.length ? 'clr-chip things' : 'clr-chip'} key={c.label}>
        <span className={c.wrap ? 'wrap' : undefined}>{c.label}</span>
        <b className={c.pop ? 'pop' : undefined} style={c.colour ? { color: c.colour } : undefined}>{c.value}</b>
        {c.icons?.length ? (
          <i className="clr-chip-icons">
            {c.icons.map((q, i) => <img key={i} src={q.src} alt={q.alt} className={q.dim ? 'dim' : undefined} />)}
          </i>
        ) : null}
      </div>
    ))}
  </div>
);
