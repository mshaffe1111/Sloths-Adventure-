/**
 * Which painted leaf a drifting leaf is (leafSprites.ts draws it). On its own, with nothing but the sheet's names, so the art-use tool can run
 * the very pick the game makes (tools/art/leafuse.mjs) instead of looking for names no code spells out.
 */
import { LEAF_FRAMES } from './leafAtlasData.ts';

export type SetName = 'green' | 'warm' | 'big';
export const BY_SET: Record<SetName, string[]> = { green: [], warm: [], big: [] };
for (const [k, f] of Object.entries(LEAF_FRAMES)) BY_SET[f.set].push(k);

/** how the falling leaves of a world are mixed (shares add up to 1), and how many of the 30 motes are big drifters */
export const MIX: Record<number, { green: number; warm: number; big: number }> = {
  1: { green: 0.8, warm: 0.1, big: 0.1 },
  7: { green: 0.26, warm: 0.66, big: 0.08 },
};

/** which leaf a mote is (stable for the mote), given its random number c */
export function leafFor(world: number, c: number): { key: string; big: boolean } {
  const mix = MIX[world] ?? MIX[1];
  const u = (c % 1000) / 1000;
  const set: SetName = u < mix.big ? 'big' : u < mix.big + mix.warm ? 'warm' : 'green';
  const list = BY_SET[set].length ? BY_SET[set] : BY_SET.green;
  return { key: list[Math.floor(c / 7) % list.length], big: set === 'big' };
}
