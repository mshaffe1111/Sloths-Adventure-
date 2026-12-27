import type { GameScreen } from '../game/types.ts';

/**
 * WHERE A RUN'S NEW MEDALS ARE SHOWN (App.tsx; the lead, 12-26: "4 NEW MEDALS!" lay over GOOD NIGHT, the last picture of 8-10). They are filed the moment a guardian's level is won. While its ending stands (his last words, the
 * scenes after them, the end of the story) no card lies over it: they are kept, and the stage-cleared card shows them in its own row, as on every other level. Whoever comes out of an ending without that card (10-10 has none)
 * has them on the next screen, but for those that popped in while he played. By the kind of moment; names no level.
 */
export const isEnding = (screen: GameScreen, memoryBack?: 'victory' | 'satchel' | null): boolean => screen === 'boss_defeat' || screen === 'ending_story' || screen === 'ending_tag' || screen === 'story_ending' || (screen === 'memory' && memoryBack === 'victory');

/** the medals to keep as a run is filed: all of them where the stage-cleared card will list them, else those that have not popped in play */
export const medalsFiled = <B extends { id: string }>(fresh: B[], popped: ReadonlySet<string>, screen: GameScreen): B[] => (screen === 'victory' || isEnding(screen) ? fresh : fresh.filter((b) => !popped.has(b.id)));

/** ... and as he goes from one screen to the next: the card has shown them; out of an ending past the card, what has not popped yet; else as they were */
export const medalsKept = <B extends { id: string }>(kept: B[], popped: ReadonlySet<string>, from: { victory: boolean; ending: boolean }, to: { victory: boolean; ending: boolean }): B[] =>
  from.victory && !to.victory ? (kept.length ? [] : kept) : from.ending && !to.ending && !to.victory ? kept.filter((b) => !popped.has(b.id)) : kept;

/** may the medal card slide in over this screen? */
export const medalCardMay = (screen: GameScreen, memoryBack?: 'victory' | 'satchel' | null): boolean => screen !== 'victory' && !isEnding(screen, memoryBack);
