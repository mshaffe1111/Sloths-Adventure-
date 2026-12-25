/** storySmallWho — who the small ones of the story pictures are (storySmall.ts draws them), their size and their faces: numbers only, for the cast strings and the camera */
/** who there is, and how tall (scene units at scale 1; Pokey stands 270) */
export const SMALL = { shocked: 150, laughing: 152, hammering: 158, kids: 96, sign: 330, carving: 430, queen: 125, queenBow: 132, queenWave: 150, snail: 40 } as const;
export type Small = keyof typeof SMALL;
export const SMALL_WHO = Object.keys(SMALL) as Small[];
/** the one who speaks: his head (from his foot, looking right: left, right, top, bottom) */
export const SQUIRREL_FACE: Partial<Record<Small, readonly [number, number, number, number]>> = { shocked: [-20, 60, -150, -78], laughing: [-30, 48, -152, -84] };
