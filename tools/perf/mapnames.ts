/** every level's name, goal and kind, and the names still to come, for mapnames.mjs (and mapNames.test.ts) */
import '../../src/game/headlessDom.ts';
import { pathToFileURL } from 'node:url';
import { generateAllLevels, stageDescription, WORLDS_DATA } from '../../src/game/worldsData.ts';
import { stageTypeInfo } from '../../src/components/icons/stageTypes.ts';

/** decided, or on Matt's table, and not in this build yet (12-23): World 5 and 6's new ones, World 7's three */
export const COMING: ReadonlyArray<readonly [id: string, name: string]> = [
  ['5-5', 'The Golden Dare'], ['5-6', 'No Tea, Thank You'], ['5-7', 'Just for a Minute'], ['5-8', 'Where She Stopped'], ['5-9', 'Table for One'], ['6-7', 'The Old Mill'], ['6-9', 'Everybody Was There'],
  ['7-2', 'The Same Three Stones'], ['7-7', 'Heavy Sleeper'], ['7-8', 'See You at the Top'],
];
export interface MapName { id: string; name: string; goal: string; kind: string; lair: boolean }
export function mapNames(): MapName[] {
  const now = generateAllLevels().map((l) => ({ id: l.id, name: l.name, goal: stageDescription(l, 'normal'), kind: l.map?.word ?? stageTypeInfo(l.objectiveType).label, lair: l.miniIndex === 10 }));
  return [...now, ...COMING.map(([id, name]) => ({ ...now.find((l) => l.id === id)!, name }))];
}
/** the ten worlds' names, for the log at the top */
export const worldNames = (): string[] => WORLDS_DATA.map((w) => w.name);
if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) { console.log(JSON.stringify({ levels: mapNames(), worlds: worldNames() })); process.exit(0); }
