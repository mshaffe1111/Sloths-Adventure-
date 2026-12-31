/**
 * stageBackdrops — Worlds 1-4 go through the day (Matt, 2026-10-28): each world's stages play under a different far backdrop as the
 * world goes on, from Matt's new paintings (tools/art/w1to4/backdrops.py). Only the far strip (the sky and the far distance) changes:
 * the middle and near strips stay the world's own, so the ground and the trees behind it look the same all through a world.
 *
 *   (2026-11-01, hf-backdrops2: every world has three or four painted sets now, alternated so no two neighbouring stages share
 *   one; FAR_BY_STAGE below. Each set carries its own middle and near strips where it has them, so the trees and ground change too.)
 *
 * A guardian's lair (stage 10) keeps the world's own set, as do the map, the title and the stories. World 5 has its own light
 * (w5Backdrop.ts). Pure: no pictures here, so the tests can check every stage.
 */
import { w5BackdropStem } from './w5Backdrop.ts';
import { lightStem, type LightBy, type LightMood } from './w5LightRow.ts';

/** the far strip of each world's stages, by stage number (1-9); a stage not listed plays in the world's own set */
export const FAR_BY_STAGE: Record<number, Record<number, string>> = {
  // (hf-backdrops2, 2026-11-01: a third or fourth painted set per world, each a full set of its own far, sky, middle and near
  // strips, and the runs split so no two neighbouring stages share a set: Matt, "make things look varied as many places as possible".
  // Each world still follows its story light: its early mood first, its late mood last.)
  // (1-6: w1b, the world's own far and sky with a second painted middle strip, so 1-4 and 1-6 don't show the same three trees)
  // (1-1: w1sun2, its own sunrise repainted with no orchids and a clean join (art-1-1-sunrise-2, 11-05: the old w1sunrise far's
  // orchids, its middle strip's cut trunk). 1-3 plays w1sunrise, its far REPAINTED (ART-W1B, 11-12; the lead passed it): its edge
  // orchids had met where the strip wraps and stood behind 1-3's route as one big white shape (F13's stills); the repaint has no
  // orchids, log or branch, and its join is as smooth as any two columns (1.69 vs 0.69; the old far 12.9: tools/art/sky13/seam.py)
  1: { 1: 'w1sun2', 2: 'w1rain', 3: 'w1sunrise', 5: 'w1rain', 6: 'w1b', 7: 'w1kapok', 8: 'w1rain', 9: 'w1kapok' },
  2: { 1: 'w2mist', 3: 'w2mist', 4: 'w2rapids', 6: 'w2rapids', 7: 'w2evening', 8: 'w2rapids', 9: 'w2evening' },
  3: { 2: 'w3crystal', 4: 'w3sinkhole', 5: 'w3crystal', 6: 'w3sinkhole', 7: 'w3cavern', 8: 'w3crystal', 9: 'w3cavern' },
  4: { 1: 'w4terraces', 2: 'w4storm', 3: 'w4terraces', 5: 'w4storm', 7: 'w4mist', 8: 'w4storm', 9: 'w4mist' },
  // (World 6 is one day, noon to noon, an hour a level: ART-W6's nine sets, 12-23. w6gold, the ink's own trees at sunrise, waits for the top of the climb:
  // no level names it yet)
  6: { 1: 'w6noon', 2: 'w6white', 3: 'w6honey', 4: 'w6copper', 5: 'w6plum', 6: 'w6night', 7: 'w6predawn', 8: 'w6gold', 9: 'w6roof', 10: 'w6roof' },
  // (World 7 is one day too, SCOUT-W6 12-24, tools/art/w7/hours.py: dawn at the shut door, gold morning, mist, rain and out into noon (level74.ts hourOut), noon, white dust, late gold,
  // blue dusk. 7-8's tower has a tall sky of its own over it, 7-10 is under the stone)
  7: { 1: 'w7dawn', 2: 'w7court', 3: 'w7long', 4: 'w7rain', 5: 'w7noon', 6: 'w7dust', 7: 'w7dusk', 8: 'w7court', 9: 'w7blue' },
  // (8-1 is the last light, 8-2 the first stars: SCOUT-W7's w8-journey.md, the lead 12-24. ENG-W5T)
  // (8-6: its own night over the sea, that travels: swoopSky.ts)
  // (8-2: its own night, the moon coming up over the old jungle; its piece draws it: pictures/dreamArt.ts. ART-W6)
  8: { 1: 'w8sunset', 2: 'w8rise', 3: 'w8night', 4: 'w8deep', 5: 'w8stars', 6: 'w8glide', 7: 'w8night', 8: 'w8dawn', 9: 'w8gray' /* (the gray hour, and with it its own ground: sheetSkin.ts) */ },
  9: { 1: 'w9rose', 2: 'w9noon', 3: 'w9leaf', 4: 'w9night', 5: 'w9crust', 6: 'w9field', 7: 'w9dusk', 8: 'w9ash', 9: 'w9hoard' /* (somebody's house, and with it its own floor: sheetSkin.ts) */ },
  // (World 10's rain falls on every stage, so its new sets are storms too: a grey gale over the pass, then the night thunderstorm at the
  // summit. w10after, the sky clearing after the storm, and w10night, the summit under clear stars (painted 2026-11-01), wait until the
  // rain ends with the storm: rain under a clear sky read wrong, the lead 2026-10-31)
  10: { 1: 'w10dusk', 2: 'w10gale', 3: 'w10dusk', 4: 'w10gale', 6: 'w10gale', 7: 'w10storm', 8: 'w10dusk', 9: 'w10storm' },
};

/** a toy's own sky, in no level's list: his climb paints the picture, on the sunrise that lies under its ink (ENG-W6STROKE); and World 7's levels while they are played by their toys' numbers; and 8-6's own night over the sea, till the level has its number (ENG-SWIM) */
const TOY_SKY: Record<number, Record<number, string>> = { 6: { 83: 'w6gold', 88: 'w6roof' /* (6-10's toy) */ }, 7: { 49: 'w7dusk' /* (S-1's room, W8-PITCH-2) */, 51: 'w7dawn', 52: 'w7court', 53: 'w7long', 54: 'w7rain', 55: 'w7noon', 56: 'w7dust', 57: 'w7dusk', 59: 'w7blue' }, 8: { 86: 'w8stars', 54: 'w8deep', 93: 'w8gray', 94: 'w8gray', 95: 'w8gray', 97: 'w8gray', 98: 'w8gray' /* (8-9's gray hour, ENG-W6BASKET, tools/art/w8/grayhour.py) */, 82: 'w8sunset' /* (8-1's toy, ENG-W5T) */, 64: 'w8glide', 70: 'w8night' }, 9: { 86: 'w9field' /* (9-6 in its paint: ART-W6) */, 87: 'w9hoard' /* (9-9 in its paint: ART-W6) */, 82: 'w9dusk' /* (9-7 in its paint: ART-W6) */, 97: 'w9crust', 57: 'w9crust' /* (9-5, ENG-W5H) */, 52: 'w9noon' /* (9-2 in its paint: ART-W6) */, 55: 'w9night', 58: 'w9leaf' /* (9-3 in its paint: ART-W6) */, 92: 'w9rose' } };

/** the secret stages' own sky, outside the ten worlds: Thornbark's Hollow lies behind 7-7, in its evening */
const SECRET_SKY: Readonly<Record<string, string>> = { 'S-1': 'w7dusk' };

/** every far-only strip set (it has a far strip of its own, and borrows its world's middle and near strips) */
export const FAR_ONLY: readonly string[] = [...new Set(Object.values(FAR_BY_STAGE).flatMap((m) => Object.values(m)))];

/** skies with nothing over them: no strand hangs from the screen's top edge, for there is no crown it could hang from (World 9's noon: ART-W6, ENG-W5H) */
export const BARE_SKY: ReadonlySet<string> = new Set(['w9crust']);

/** the strip set a stage plays in, if it has one of its own ('w1sunrise', 'w5dusk1', ...); null: the world's own */
export function stageBackdropStem(stageId: string): string | null {
  const w5 = w5BackdropStem(stageId);
  if (w5) return w5;
  if (SECRET_SKY[stageId]) return SECRET_SKY[stageId];
  const m = /^(\d+)-(\d+)$/.exec(stageId);
  if (!m) return null;
  return FAR_BY_STAGE[Number(m[1])]?.[Number(m[2])] ?? TOY_SKY[Number(m[1])]?.[Number(m[2])] ?? null;
}

/**
 * THE LIGHT A LEVEL WITH A LIGHT ROW OPENS IN (its first stop, and whether it goes by height), known before the level is built (REL-51, 12-23). The start card
 * waited 2.5 s for the set of the stage's NUMBER, which such a level never shows; its own was asked for only once it was built, and on a slow phone the time
 * was up before it came: the level opened on bare sky, for 4 s at a quarter of the speed (5-9). stageBackdrops.test.ts holds this to the levels' own rows.
 */
export const OPENS_IN: Readonly<Record<string, readonly [LightMood, LightBy?]>> = {
  '5-1': ['gold'], '5-2': ['dusk'], '5-3': ['gold'], '5-4': ['gold'], '5-5': ['gold'], '5-6': ['hall'], '5-7': ['dusk', 'height'], '5-8': ['moon'], '5-9': ['candles'],
};
/** the strip set a stage's first view shows, if not its world's own: what is loaded for it before it is built */
export function openingStem(stageId: string): string | null {
  const light = OPENS_IN[stageId];
  return light ? lightStem(...light) : stageBackdropStem(stageId);
}
