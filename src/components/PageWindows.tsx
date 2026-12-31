import React from 'react';
import type { PageCount } from '../game/stagePiece.types.ts';
import './pageWindows.css';

/** her own page out of her sheet (assets/w8/monarch.webp, `page`): where it lies there, and how big the sheet is (px) */
const PAGE = { x: 794, y: 354, w: 84, h: 71 } as const, SHEET = [1400, 1168] as const, SRC = new URL('../assets/w8/monarch.webp', import.meta.url).href;

/**
 * HER PAGES at the top of the picture (8-10; engine.ts onWindows, StagePiece.windows; DIRECT-62): one small window for each, round by round. A page read lies in its window; one not yet read is only its dark shape;
 * those he would be read for letting go this moment, or is being read, glow (two at once is how daring is told). The round he is in is drawn big. They take no touch.
 */
export const PageWindows: React.FC<{ count: PageCount }> = ({ count: { rounds, round, need, read, glows, plain, needs } }) => plain ? <PlainWindows {...{ rounds, round, need, needs, read, glows }} /> : (
  <div className="page-windows" role="img" aria-label={`${round * need + read} of her ${rounds * need} pages read`}>
    {Array.from({ length: rounds }, (_, r) => (
      <span key={r} className={r === round ? 'now' : ''}>
        {Array.from({ length: need }, (_, i) => {
          const has = r < round || (r === round && i < read), glow = r === round && !has && i < read + glows;
          return <i key={i} className={has ? 'read' : glow ? 'glow' : ''} style={{ backgroundImage: `url(${SRC})`, backgroundSize: `${(SHEET[0] / PAGE.w) * 100}% ${(SHEET[1] / PAGE.h) * 100}%`, backgroundPosition: `${(PAGE.x / (SHEET[0] - PAGE.w)) * 100}% ${(PAGE.y / (SHEET[1] - PAGE.h)) * 100}%` }} />;
        })}
      </span>
    ))}
  </div>
);
/** (ENG-W6HERD) the same with nothing in them, for any guardian (guardian.ts): one round light for each thing to get, lit once he has it */
const PlainWindows: React.FC<PageCount> = ({ rounds, round, need, needs = Array.from({ length: rounds }, () => need), read, glows }) => (
  <div className="page-windows plain" style={{ '--of': needs.reduce((a, n, r) => a + n * (r === round ? 0.72 : 0.42), 0), '--gaps': needs.reduce((a, n, r) => a + (n - 1) * (r === round ? 3 : 2), (rounds - 1) * 9) } as React.CSSProperties} role="img" aria-label={`${needs.slice(0, round).reduce((a, b) => a + b, 0) + read} of ${needs.reduce((a, b) => a + b, 0)}`}>
    {Array.from({ length: rounds }, (_, r) => (
      <span key={r} className={r === round ? 'now' : ''}>
        {Array.from({ length: needs[r] }, (_, i) => { const has = r < round || (r === round && i < read); return <i key={i} className={has ? 'read' : r === round && i < read + glows ? 'glow' : ''} />; })}
      </span>
    ))}
  </div>
);
