/**
 * 9-8 ON ITS TOY PAGE (World 9; ENG-W5D): `window.__play('9-88')`, DEV only; in no world's list. A toy HARNESS (generalitycheck.ts exempts *Harness.ts): it names its id. The level itself is level98.ts.
 */
import type { DirectLayout, Setting } from './lay.ts';
import { level98, route98, S98, type Step98, type Way98 } from './level98.ts';
export const THREAD98_TOY = '9-88';
export { level98 as behindLayout, route98 as behindRoute, S98 };
export type { Step98, Way98 };
/** the same level in its paint (ART-W6; threadPaint.ts): its piece paints the whole view, so nothing of a world's own lies under it or over it (as 8-2: ownLight; the flat drawing stands till the pictures are in) */
export const behindPaintLayout = (s: Setting, way: Way98 = 'whole'): DirectLayout => { const L = level98(s, way), R = L.room!; return { ...L, lean: true, ownLight: true, beats: L.beats.map((b) => (b.behind ? { ...b, behind: { ...b.behind, painted: { x0: R.x0, x1: R.x1, top: S98.last - 240, foot: S98.plain } } } : b)) }; };
