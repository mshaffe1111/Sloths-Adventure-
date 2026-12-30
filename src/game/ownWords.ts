/**
 * ownWords — A LEVEL THAT SAYS ONLY ITS OWN WORDS (StagePiece.ownWords; World 9's 9-9; ENG-W6MUD). The game's general lines are true nearly everywhere: "Flick up to hop up or over.", "Too tall for one jump!", "Reach the
 * shrine". Before a shut gate that wants a thing in its hole each of them is a lie, and sends him the wrong way (SCOUT-W7's cold play; the lead, 12-30: they may not come there at all, whatever part of the code says them).
 * So nothing is listed here by its words: what passes is what a level or its piece says itself, and all else stays unsaid. Asked where every line goes by: engine.ts guide, DotGuide.tsx say.
 * Passes: help a piece sends (host.help), a story line (the wayside's, a speaker's, one the level lays), the level's own lesson or warning, and why an exit is locked.
 */
import type { GuideOpts } from './engine.ts';
import type { GuideLine } from './dotGuide.ts';

export const ownSaid = (o?: GuideOpts): boolean => !!(o && (o.lost || o.who || o.lock || o.warn || o.laid || o.teach));
export const ownLineOf = (l: Pick<GuideLine, 'kind' | 'source' | 'help' | 'laid' | 'stageTeach' | 'stageWarn'>): boolean => l.source === 'story' || !!l.help || !!l.laid || !!l.stageTeach || !!l.stageWarn || l.kind === 'must';
