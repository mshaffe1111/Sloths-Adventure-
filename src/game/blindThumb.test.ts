/** WHO DOES NOT LOOK DOES NOT COME THROUGH (READ-1 and the lead, 12-28: right held, a tap every two or three seconds, and he was at 9-3's door): 40 blind thumbs on Normal, real lives, the real recogniser; and the child is there without a heart */
import './headlessDom.ts';
import test from 'node:test';
import assert from 'node:assert/strict';
import { chairToy } from './direct/chairsToy.ts';
import { LEVEL_93, level93Layout } from './direct/level93.ts';
import { handFor, won } from '../../tools/difficulty/fireHands.ts';
import { GlassHand } from '../../tools/difficulty/glassHand.ts';

/** right held for ever, the other thumb taps every `every` s from `phase` of that on; so long at the most (s) */
function blind(every: number, phase: number, most: number): { door: boolean; x: number } {
  const r = chairToy(LEVEL_93, level93Layout, 'normal'), e = r.e as unknown as { loseLife?: unknown; isGameOver: boolean }; r.safe = false; delete e.loseLife; /* (his real lives, and the flags) */ const G = new GlassHand(r.useRealInput(undefined, true), 'quick').G, step = Math.round(every * 30), from = Math.round(phase * step); let n = 0, x = 0;
  G.down(1, 90, 500, 0); G.move(1, 120, 500, 16); G.move(1, 160, 500, 33);
  while (!won(r.e as never) && !e.isGameOver && n++ < 30 * most) { const t = 100 + (n * 1000) / 30; if (n % step === from % step) G.down(2, 300, 500, t); if (n > 4 && n % step === (from + 4) % step) G.up(2, 300, 500, t); G.tick(t); r.frame({}); x = Math.max(x, r.p.x); }
  return { door: won(r.e as never), x: Math.round(x) };
}
test('40 BLIND THUMBS, a tap every 1.5 to 4 s, four phases each: none is at the door in four minutes; the child is, and has lost nothing', () => {
  const there: string[] = []; for (const every of [1.5, 1.6, 1.75, 1.9, 2, 2.25, 2.5, 3, 3.5, 4]) for (const phase of [0, 0.25, 0.5, 0.75]) { const q = blind(every, phase, 240); if (q.door) there.push(`every ${every} s from ${phase}`); } assert.deepEqual(there, []);
  const r = chairToy(LEVEL_93, level93Layout, 'normal'), hand = handFor('child'); r.safe = false; let n = 0; while (!won(r.e as never) && n++ < 30 * 200) r.frame(hand(r.e as never)); assert.ok(won(r.e as never)); assert.equal(r.p.hp, 5);
});
