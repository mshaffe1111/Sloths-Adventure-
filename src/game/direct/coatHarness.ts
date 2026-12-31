/**
 * 9-6 IN GRAY ON A PAGE OF ITS OWN (ENG-W9HEAT; the level is direct/level96.ts). `window.__play('9-96')` or `?fixture=w96`, DEV only, in no world's list; as one page:
 * python3 tools/testlink/build.py --toy w96. A toy HARNESS (generalitycheck.ts exempts *Harness.ts): it names its id. The page can also open on one place alone (ToyPage's switch, top left).
 */
import { lay96, layout96, PLACES } from './level96.ts';
import type { DirectLayout, Setting } from './lay.ts';

export const COAT_TOY = '9-96';
export const COAT_TOY_ROW = lay96();
export const COAT_WAYS: ReadonlyArray<readonly [string, string]> = [['all', 'The whole level'], ...PLACES.map((p, i): [string, string] => [String(i), `${i + 1}. ${p.name}`])];
export const coatToyLayout = (s: Setting, way = 'all'): DirectLayout => layout96(s, way === 'all' ? PLACES : PLACES.slice(+way));
/** ... and in its paint (ART-W6; coatPaint.ts), under a number of its own, so the gray one stays gray */
export const COAT_PAINT_TOY = '9-86'; // (9-87 is 9-9's)
export const coatPaintLayout = (s: Setting, way = 'all'): DirectLayout => { const { gray: _gray, ...l } = coatToyLayout(s, way); return { ...l, lean: true as const }; };
