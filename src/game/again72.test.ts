/** 7-2, A LIFE LOST ON THE SECOND WALL, under its first flag: he is back at the flag before the wall, and begins it again (ENG-BOTS2, 12-24; the lead). The child, in the level's own place, by the
 *  game's touch. The life is taken from him by the test, as he stands two storeys up, by the engine's own loseLife: no seed has to be lucky, and no stone may stay where it is. His hand used to walk into
 *  the first heave of paving in his way and stand there; a real thumb was always out (by touch on the built page) */
import './headlessDom.ts';
import test from 'node:test';
import assert from 'node:assert/strict';
import { inPlace } from './direct/chairsToy.ts';
import { places72 } from './direct/level72.ts';
import { play72 } from '../../tools/difficulty/climb72.ts';

type Lives = { loseLife(why: string): void; statLivesLost: number; checkpoint: { x: number; y: number } };
for (const setting of ['normal', 'easy'] as const) test(`7-2 ${setting}: the child loses his life two storeys up the second wall, comes back at the flag before it, walks in again and is out by the door`, () => {
  const B = places72(setting).B;
  let back: number | null = null, lost = 0;
  const q = inPlace('7-2', 3, (r) => {
    r.useRealInput(undefined, true); r.safe = false;
    const e = r.e as unknown as Lives, step = r.frame.bind(r);
    delete (e as { loseLife?: unknown }).loseLife;
    r.frame = (pad) => {
      step(pad);
      if (!lost && r.p.grounded && r.p.x > B.x0 && r.p.y < B.ys[2] + 4) { lost = 1; r.p.hp = 0; e.loseLife('pit'); }
      if (lost && back === null && r.p.x < B.x0 - 300) back = r.p.x;
    };
  }, () => play72(setting, 'child', 3));
  assert.ok(lost === 1 && back !== null && back < B.x0 - 300, `planted: he is not put back before the wall (${back})`);
  assert.ok(q.done, q.at);
});
