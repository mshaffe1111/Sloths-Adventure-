/** WHO'S HIGHER? on its own page: 4-10 (level410.ts), played as `window.__play('8-77')`, `?fixture=eagle` or tools/testlink/build.py --toy eagle; in no world's list (ENG-W5G). A toy HARNESS (generalitycheck.ts exempts *Harness.ts) */
import '../whosHigherCast.ts';
import type { DirectLayout, Setting } from './lay.ts';
import { EAGLE_ROW, EAGLE_SKY, layout410 } from './level410.ts';

export { EAGLE_ROW, EAGLE_SKY };
export const EAGLE_TOY = '8-77';
export const eagleLayout = (s: Setting): DirectLayout => layout410(s);
