/** 8-10 IN PAINT, as a page of its own (DIRECT-62): python3 tools/testlink/build.py --toy w810p. The very same three rounds as the gray page (MonarchToyApp.tsx), their rows only told to be painted */
import App from './MonarchToyApp.tsx';
import { DIRECT_LEVELS } from '../game/direct/registry.ts';
import { MONARCH_THREE, MONARCH_TOY, MONARCH_TWO, monarchLayout, monarchThreeLayout, monarchTwoLayout } from '../game/direct/monarchHarness.ts';
import type { DirectLayout } from '../game/direct/lay.ts';

const inPaint = (L: DirectLayout): DirectLayout => ({ ...L, beats: L.beats.map((b) => ({ ...b, ...(b.monarch ? { monarch: { ...b.monarch, painted: true } } : {}), ...(b.dreams ? { dreams: { ...b.dreams, painted: true } } : {}) })) });
for (const [id, lay] of [[MONARCH_TOY, monarchLayout], [MONARCH_TWO, monarchTwoLayout], [MONARCH_THREE, monarchThreeLayout]] as const) DIRECT_LEVELS[id] = { id, layouts: [{ normal: inPaint(lay('normal')), easy: inPaint(lay('easy')) }] };
export default App;
