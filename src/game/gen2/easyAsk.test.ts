/**
 * R-165.640 (ENG-PLACE-a): Easy's count cut ('of each kind the first stays, then 60% of the rest', in stage order) passes by an animal on
 * a socket its node ASKS for (`:&kind*n`), as it passes a socket that says `stay`. Before: the cut took asked animals by their place in
 * the stage's order, and the ask's top-up stood them again OFF their sockets (socket 'topup'), so which beat kept its designed animal on
 * Easy depended on how many of its kind stood before it. A toy (the legs kit's creature brick), no stage id or seed in the engine.
 *   npx tsx --test src/game/gen2/easyAsk.test.ts
 */
import { test } from 'node:test';
import assert from 'node:assert/strict';
import '../headlessDom.ts';
import { buildGen2Stage } from './pipeline.ts';
import { mixKit } from './toyLegs.ts';
import { towerCfg } from './toyTower.ts';

const ID = '5-95';
const CODE = 'A Pg&:&spider*1 Cg&:&spider*1 R Xg&:&spider*1 R S E';

test("on Easy every asked node whose animal Normal stands on its socket stands it on that socket too (the 60% cut passes asked animals by)", () => {
  const misses: string[] = [];
  let socketed = 0;
  for (const seed of [1, 2, 3, 4]) {
    const on = (d: 'normal' | 'easy') => {
      const st = buildGen2Stage({ config: towerCfg(ID, 'sprint'), kit: mixKit(ID, CODE), seed, difficulty: d });
      const node = new Map(st.gen2.sections.map((s) => [s.uid, s.node]));
      return new Set(st.gen2.fills.filter((f) => f.role === 'enemy' && f.what === 'spider' && f.socket !== 'topup').map((f) => node.get(f.section)));
    };
    const normal = on('normal'), easy = on('easy');
    socketed += normal.size;
    for (const n of normal) if (!easy.has(n)) misses.push(`seed ${seed}: node ${n}'s asked spider is on its socket on Normal, off it on Easy`);
  }
  assert.ok(socketed >= 6, `the toy lays asked spiders on their sockets (${socketed})`);
  assert.deepEqual(misses, []);
});
