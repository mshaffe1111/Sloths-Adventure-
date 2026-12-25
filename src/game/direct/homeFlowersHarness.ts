/**
 * HOME BY THE FLOWERS HE DID NOT PICK, its toys (8-4's; DIRECT-68; homeFlowers.ts, pieces/homeFlowersPiece.ts, direct/lay.ts Beat.homeFlowers): `?fixture=home-flowers`, DEV only; in no world's list.
 * A toy HARNESS (generalitycheck.ts exempts *Harness.ts): it names its id. The level itself is direct/level84.ts.
 *   'whole' a dead end there and back, then the long road
 *   'road'  the long road alone
 *   'level' all of 8-4, on its page until World 8 ships
 *   'dark'  the way home alone, its second half as the level has it: no light round him, only the flower under him and the next one
 */
import type { DirectLayout, Setting } from './lay.ts';
import { layout84, LONG, type Road, roadsLayout } from './level84.ts';

export const HOME_TOY = '8-54';
export const HOME_WORDS = { name: 'Home by the Flowers', description: 'Seven lights in a jar.' } as const;
export type HomeWay = 'whole' | 'road' | 'dark' | 'level';
const GROUND = 1200;
/** THE DEAD END, with half a jar (Matt's start: the first flower just ahead): a step, a flower he hardly needs, one at the end, and a trunk. He turns round, and what he took is dark (the lead, 12-24) */
const DEAD_END: Road = { boughs: [[440, 640, 0], [740, 940, -75], [1040, 1780, 0]], flowers: [{ u: 290, kind: 'low' }, { u: 1220, kind: 'low', road: [840], to: 480 }, { u: 1510, kind: 'low' }], bed: 1615, awake: 4, turns: true };
const roadsOf = (way: HomeWay): ReadonlyArray<readonly [Road, 1 | -1]> => (way === 'dark' ? [[{ ...LONG, dark: { took: [2, 5, 8] } }, -1]] : way === 'road' ? [[LONG, -1]] : [[DEAD_END, 1], [LONG, -1]]);
export const homeFlowersLayout = (way: HomeWay = 'whole'): DirectLayout => ({ ...(way === 'level' ? layout84('normal') : roadsLayout(way, roadsOf(way), GROUND, way === 'dark' ? -LONG.bed - 10 : undefined)), lean: true });
export const homeFlowersToyLayout = (_s: Setting): DirectLayout => homeFlowersLayout();
