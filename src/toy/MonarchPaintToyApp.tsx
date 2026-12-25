/** 8-10 IN PAINT, as a page of its own (DIRECT-62): python3 tools/testlink/build.py --toy w810p. The very same three rounds as the gray page (MonarchToyApp.tsx), their rows only told to be painted, and an old tree
 *  behind each place she hangs at in round two */
import React from 'react';
import { painted } from '../game/pictures/monarchArt.ts';
import App from './MonarchToyApp.tsx';
import { DIRECT_LEVELS } from '../game/direct/registry.ts';
import { MONARCH_THREE, MONARCH_TOY, MONARCH_TWO, monarchLayout, monarchThreeLayout, monarchTwoLayout } from '../game/direct/monarchHarness.ts';
import type { DirectLayout } from '../game/direct/lay.ts';

const inPaint = (L: DirectLayout): DirectLayout => ({ ...L, beats: L.beats.map((b) => ({ ...b, ...(b.monarch ? { monarch: { ...b.monarch, painted: true } } : {}), ...(b.dreams ? { dreams: { ...b.dreams, painted: true, trunks: (b.monarch?.perches ?? []).map((q) => [q.x - 80, q.y - 1100, 160, 2400] as const) } } : {}) })) });
for (const [id, lay] of [[MONARCH_TOY, monarchLayout], [MONARCH_TWO, monarchTwoLayout], [MONARCH_THREE, monarchThreeLayout]] as const) DIRECT_LEVELS[id] = { id, layouts: [{ normal: inPaint(lay('normal')), easy: inPaint(lay('easy')) }] };
/** (it opens when its pictures are in: never a gray moment first; and the toy's own button stands in the corner, not over the two sleepers) */
export default function PaintApp() {
  const [there, setThere] = React.useState(painted);
  React.useEffect(() => { if (there) return; const w = window.setInterval(() => { if (painted()) setThere(true); }, 100); return () => window.clearInterval(w); }, [there]);
  return there ? <><App /><style>{'.mt .mt-over { justify-content: flex-end; padding-right: max(16px, env(safe-area-inset-right)); } .mt .mt-again { width: 72px; height: 72px; padding: 0; }'}</style></> : null;
}
