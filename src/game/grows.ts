/**
 * WHAT GROWS ON A LEVEL'S FLOORS (ENG-W6BASKET, for 8-6 and 8-9; the lead, 12-24): the plants, logs and stones the world's look strews along the top of every floor (terrain.ts topDecor, envKit.ts ENV[world].decor).
 * A level's data may say it: `grows: []` nothing at all; `grows: ['ferncrown', 'w8stones']` only these; not said: all the world has, as ever. World 8's glowing ones (its foxfire logs, its painted flowers and plants) are
 * the brightest thing in a level that is meant to be dark or without colour.
 * Pure: the names only, so a level's data can be checked without a picture.
 */
export const GROWS: Readonly<Record<number, readonly string[]>> = {
  1: ['snakeskin', 'hollowlog', 'pflower', 'pplant'],
  2: ['pflower', 'pplant'],
  3: ['birdnest', 'bracket', 'clawrock', 'bones', 'kneeroot', 'fernclump', 'pplant', 'pflower'],
  4: ['ferncrown', 'mosscushion', 'pebbles', 'feather', 'gunnera', 'horsetail', 'pplant', 'pflower'],
  5: ['pflower', 'pplant', 'bromrosette', 'orbweb', 'cocoon'],
  6: ['pegs', 'pflower', 'pplant', 'bogfern', 'kneeroot', 'mudbubble'],
  7: ['fernclump', 'pplant', 'pflower'],
  8: ['foxfire', 'pflower', 'ferncrown', 'pplant', 'w8stones', 'parkia', 'mosscushion'],
  9: ['ohia', 'steamvent', 'lavafern', 'lichenrock', 'obsidian', 'pplant', 'pflower'],
  10: ['slaterock', 'wiregrass', 'puddle', 'pebbles', 'pflower'],
};
/** what is wrong with a level's list (none: it may be laid) */
export function growsFaults(list: readonly string[]): string[] {
  const all = new Set(Object.values(GROWS).flat()); return [...new Set(list)].filter((n) => !all.has(n)).map((n) => `grows: nobody knows "${n}"`);
}
let now: readonly string[] | null = null;
/** the level being drawn (engine.ts, every frame before its floors): its list, or null for all the world has */
export function setGrows(list: readonly string[] | null | undefined): void { now = list ?? null; }
/** the level's list as it is drawn now */
export const growsNow = (): readonly string[] | null => now;
/** of the world's own choice only what may grow here */
export const mayGrow = <T extends readonly [string, number]>(decor: T[]): T[] => (now ? decor.filter(([n]) => now!.includes(n)) : decor);
