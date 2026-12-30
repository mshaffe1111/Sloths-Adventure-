/** 9-8 IN ITS PAINT AS ONE PAGE (ART-W6; direct/behindHarness.ts behindPaintLayout): python3 tools/testlink/build.py --toy w98p. All it says and asks is the gray page's own (BehindToyApp.tsx) */
import { TOY, wayNow } from './BehindToyApp.tsx';
import { behindPaintLayout, type Way98 } from '../game/direct/behindHarness.ts';
export { default } from './BehindToyApp.tsx';
TOY.lay = (way, setting) => { wayNow(way as Way98); return behindPaintLayout(setting, way as Way98); };
