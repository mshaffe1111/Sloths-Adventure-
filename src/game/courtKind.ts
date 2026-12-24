/** courtKind — which floors are old court stone (World 7), laid by a piece of their own (pieces/courtWallPiece.ts): a wall stone by stone (SCOUT-W6), or a fallen lintel, or a post (ENG-W6MUD); 'sunk': the bed under
 *  a painted channel, which nobody sees: no piece draws it either. Neither the ground's painter (protoArt.ts, by courtWall.ts unwalled) nor the code terrain (engine.ts paintedPlats) draws them, and the checks
 *  that ask what a floor is drawn as hear the same (terrain.ts footingOf). */
import type { Platform } from './types.ts';
export const isCourt = (p: Pick<Platform, 'stone'>): boolean => p.stone === 'court' || p.stone === 'fallen' || p.stone === 'post' || p.stone === 'sunk';
