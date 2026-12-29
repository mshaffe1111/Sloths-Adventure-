/** WHO DOES NOT LOOK DOES NOT COME THROUGH (READ-1 and the lead, 12-28: right held, a tap every two or three seconds, and he was at 9-3's door): 40 blind thumbs on Normal, real lives, the real recogniser; and the child is there without a heart */
import './headlessDom.ts';
import test from 'node:test';
import assert from 'node:assert/strict';
import { chairToy } from './direct/chairsToy.ts';
import { LEVEL_93, level93Layout } from './direct/level93.ts';
import { handFor, won } from '../../tools/difficulty/fireHands.ts';
import { GlassHand } from '../../tools/difficulty/glassHand.ts';

/** right held for ever, the other thumb taps every `every` s from `phase` of that on; so long at the most (s) */
function blind(every: number, phase: number, most: number): { door: boolean; x: number; lives: number } {
  const r = chairToy(LEVEL_93, level93Layout, 'normal'), e = r.e as unknown as { loseLife?: unknown; isGameOver: boolean }; r.safe = false; delete e.loseLife; /* (his real lives, and the flags) */ const G = new GlassHand(r.useRealInput(undefined, true), 'quick').G, step = Math.round(every * 30), from = Math.round(phase * step); let n = 0, x = 0;
  G.down(1, 90, 500, 0); G.move(1, 120, 500, 16); G.move(1, 160, 500, 33);
  while (!won(r.e as never) && !e.isGameOver && n++ < 30 * most) { const t = 100 + (n * 1000) / 30; if (n % step === from % step) G.down(2, 300, 500, t); if (n > 4 && n % step === (from + 4) % step) G.up(2, 300, 500, t); G.tick(t); r.frame({}); x = Math.max(x, r.p.x); }
  return { door: won(r.e as never), x: Math.round(x), lives: (e as unknown as { lives: number }).lives };
}
test('40 BLIND THUMBS, a tap every 1.5 to 4 s, four phases each: no more than two of them are at the door in five minutes, and those with their last life; the child is, and has lost nothing', () => {
  // (till 12-29 it said none, and three taps in 1.4 s, or a row asked again, held them: that held a child who misses one in three as well. The lead, 12-29: she steps on when a row is by, "and this test decides": of the 40 none at the door with more than its last life, and no more than two there at all. The two that are tap every 2 s)
  const there: Array<{ who: string; lives: number }> = []; for (const every of [1.5, 1.6, 1.75, 1.9, 2, 2.25, 2.5, 3, 3.5, 4]) for (const phase of [0, 0.25, 0.5, 0.75]) { const q = blind(every, phase, 300); if (q.door) there.push({ who: `every ${every} s from ${phase}`, lives: q.lives }); } const all = JSON.stringify(there); assert.ok(there.length <= 2, all); assert.ok(there.every((q) => q.lives <= 1), all);
  const r = chairToy(LEVEL_93, level93Layout, 'normal'), hand = handFor('child'); r.safe = false; let n = 0; while (!won(r.e as never) && n++ < 30 * 200) r.frame(hand(r.e as never)); assert.ok(won(r.e as never)); assert.equal(r.p.hp, 5);
});
test('AND THE CHILD WHO MISSES ONE IN THREE IS THERE: thirty of them on Normal, real lives and flags; 27 and more at the door, and no more than three have lost a life at the last row (the lead, 12-29: "more than 1 time in 10, take the last row back to three")', () => {
  const plays = (seed0: number): { door: boolean; last: boolean } => {
    const r = chairToy(LEVEL_93, level93Layout, 'normal'), e = r.e as unknown as { loseLife?: unknown; isGameOver: boolean; lives: number; pieces: unknown[] }; r.safe = false; delete e.loseLife; const G = new GlassHand(r.useRealInput(undefined, true), 'quick'), hand = handFor('child'); let n = 0, seed = seed0, mute = 0, lives = e.lives, last = false;
    // (one that he misses he does not see for 0.7 s: his tap for it never comes)
    while (!won(r.e as never) && !e.isGameOver && n++ < 30 * 300) { let pad = hand(r.e as never) as { punch?: boolean }; if (pad.punch && n >= mute && (seed = (seed * 48271) % 2147483647) / 2147483647 < 1 / 3) mute = n + 22; if (n < mute) pad = { ...pad, punch: false }; G.step(pad as never, (n * 1000) / 30, !!r.p.hanging); const x = r.p.x; r.frame({}); if (e.lives < lives) { lives = e.lives; last ||= x > LAST; } }
    return { door: won(r.e as never), last };
  };
  const LAST = 13560, all = Array.from({ length: 30 }, (_, i) => plays((i + 1) * 97 + 3)), doors = all.filter((q) => q.door).length, last = all.filter((q) => q.last).length; assert.ok(doors >= 27, `${doors} of 30 at the door`); assert.ok(last <= 3, `${last} of 30 lost a life at the last row`);
});
