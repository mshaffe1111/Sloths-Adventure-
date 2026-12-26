/** [ENG-W6MUD] A LEVEL THAT ENDS BY ITSELF GIVES ITS THIRD STAR (12-25): its end was counted a step after its stars were, so 7-8, which has no clock, gave two at most, with every heart kept, and "3 stars on every stage" could not be earned */
import './headlessDom.ts';
import test from 'node:test';
import assert from 'node:assert/strict';
import { setDifficulty } from './difficulty.ts';
import { DIRECT_LEVELS } from './direct/registry.ts';
import { RealPlay } from './realPlay.ts';

const own = Object.values(DIRECT_LEVELS).filter((l) => l.layouts[0].normal.endsSelf && !l.id.endsWith('-10')).map((l) => l.id);
type Inside = { pieces: Array<{ ends?(): boolean; star?: boolean }>; callbacks: { onVictory(stars: number, t: number, s: number): void } };
/** he is whole, and its piece says it is over; `star`: he has done what its third star asks, where it asks something (StagePiece.star) */
function end(id: string, hearts?: number, star = true): number {
  setDifficulty('normal'); const r = new RealPlay(id, 1), e = r.e as unknown as Inside; let stars = 0; const was = e.callbacks.onVictory; e.callbacks.onVictory = (s, t, q) => { stars ||= s; was?.(s, t, q); };
  for (let i = 0; i < 20; i++) r.frame({}); if (hearts) r.p.hp = hearts;
  const q = e.pieces.find((k) => typeof k.ends === 'function')!; assert.ok(q, `${id}: nothing in it ends it`); q.ends = () => true; for (const k of e.pieces) if (k.star !== undefined) Object.defineProperty(k, 'star', { value: star }); for (let i = 0; i < 400 && !stars; i++) r.frame({}); return stars;
}
test('there are such levels, 7-8 among them', () => { assert.ok(own.includes('7-8')); });
for (const id of own) test(`${id}: three stars with every heart kept, and not with half of them gone`, () => { assert.equal(end(id), 3); assert.ok(end(id, 2) < 3); });
test('8-7 asks something for its star: every heart kept is not enough', () => { assert.equal(end('8-7', undefined, false), 2); assert.equal(end('8-7'), 3); });
for (const id of own) test(`${id}: and where its third star is for a thing he does (StagePiece.star), not without it`, (t) => {
  if (!(new RealPlay(id, 1).e as unknown as Inside).pieces.some((k) => k.star !== undefined)) return t.diagnostic('it is for hearts alone');
  assert.equal(end(id, undefined, false), 2);
});
