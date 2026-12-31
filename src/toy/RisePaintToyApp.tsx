/** 9-2 IN ITS PAINT, as far as it is painted, as one page (ART-W6; direct/riseHarness.ts risePaintLayout): python3 tools/testlink/build.py --toy w92p. All it says and asks is the gray page's own (RiseToyApp.tsx) */
import { TOY } from './RiseToyApp.tsx';
import { risePaintLayout } from '../game/direct/riseHarness.ts';
export { default } from './RiseToyApp.tsx';
TOY.lay = (way, setting) => risePaintLayout(way, setting);
