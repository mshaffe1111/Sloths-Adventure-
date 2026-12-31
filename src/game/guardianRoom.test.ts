/**
 * WHAT HOLDS IN EVERY GUARDIAN'S ROOM, asked of each by his piece (ENG-W6MUD, 12-30). Two rules looked for the stage's own `guardian` row and passed 2-10 by without a word, for his row stands inside his ferry:
 * the page's own help for a second death or for going to and fro keeps quiet (GuideView.met: his rounds have help of their own), and none of the game's first lessons speaks where he is met (lessonsWait).
 */
import './headlessDom.ts';
import assert from 'node:assert/strict';
import test from 'node:test';
import { emptyGuideView, type GuideView } from './dotGuideView.ts';
import type { GuardianPiece } from './pieces/guardianPiece.ts';
import { RealPlay } from './realPlay.ts';
import { THORNBARK_LEVEL } from './secret.ts';
import { generateAllLevels } from './worldsData.ts';

const ALL = [...generateAllLevels().filter((l) => l.objectiveType === 'boss_lair'), THORNBARK_LEVEL];
type Engine = { pieces: Array<{ kind: string }>; guideView(v: GuideView): GuideView };
const play = (l: (typeof ALL)[number]) => { const r = new RealPlay(l.id, 1, l), e = r.e as unknown as Engine; return { r, e, q: e.pieces.find((k) => k.kind === 'guardian') as unknown as GuardianPiece | undefined }; };
const HIS = ALL.filter((l) => play(l).q);

test('there are guardians to ask', () => { assert.ok(HIS.length > 0); });
for (const l of HIS) test(`${l.id}: his rounds alone help, and no first lesson speaks from his first round on`, () => {
  const { r, e, q } = play(l), waits = (r.stage as unknown as { lessonsWait?: Array<{ x0: number; x1: number }> }).lessonsWait ?? []; assert.equal(e.guideView(emptyGuideView()).met, true, 'GuideView.met');
  for (let i = 0; i < 30 * 60 && q!.g.part !== 'plays'; i++) r.frame({}); assert.equal(q!.g.part, 'plays'); assert.ok(waits.some((w) => r.p.x >= w.x0 && r.p.x <= w.x1), `he stands at ${Math.round(r.p.x)}, the lessons wait at ${JSON.stringify(waits)}`);
});
test('and a level with none is as it was', () => { const l = generateAllLevels().find((k) => k.id === '5-2')!; assert.equal((new RealPlay('5-2', 1, l).e as unknown as Engine).guideView(emptyGuideView()).met, false); });
