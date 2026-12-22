/**
 * WORLD 5'S LINES COME ON HIS OWN ROAD (ENG-W5T; w5Sight.ts; DIRECT-57, 12-22): on a tree the road folds back over the same x, and Dot
 * spoke of pieces storeys over his head, while on a storey that runs left a piece before him was not seen until he had passed it.
 *   1 the rule   2 every piece's line goes through it: no first-time line of World 5 is judged by x alone, or by a height of its own
 */
import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { inSight, SIGHT } from './w5Sight.ts';

const at = (x: number, y: number, facing: 1 | -1 = 1) => ({ x, y, facing });

test('1 the rule: at his level, before him the way he faces; a hung piece up to a double jump over him; never a storey away', () => {
  assert.ok(inSight(at(1000, 900), 1400, 900) && inSight(at(1000, 900), 1400, 820) && inSight(at(1000, 900), 1400, 980));
  assert.ok(!inSight(at(1000, 900), 1600, 900), 'too far on');
  // DIRECT-57's trace on 5-7 (heights over its ground): the stump, the chest and the leaves, each said storeys too early
  for (const [name, him, piece] of [['stump', [2029, 900], [2350, 1150]], ['ribbon', [1204, 955], [1170, 1160]], ['leaves', [571, 0], [1088, 4030]], ['steam', [2210, 1677], [2770, 1990]]] as const) {
    assert.ok(!inSight(at(him[0], -him[1]), piece[0], -piece[1]), `${name}: a storey or more over him`);
  }
  // (a road that runs left)
  assert.ok(inSight(at(1000, 900, -1), 600, 900), 'before him, going left');
  assert.ok(!inSight(at(1000, 900, 1), 600, 900), 'behind him');
  assert.ok(inSight(at(1000, 900, 1), 970, 900) && inSight(at(1000, 900, -1), 1030, 900), 'just past it');
  // (5-3's stump on its shelf, 198 px over the path he runs: he hears of it; 5-7's, a storey over him, not yet)
  assert.ok(inSight(at(11900, 830), 12237, 632, SIGHT.far, true) && !inSight(at(2029, -900), 2350, -1150, SIGHT.far, true));
  // (a hop under the next storey says nothing; climbing or swinging, he is where he is; coming down to a piece, it is before him)
  assert.ok(inSight(at(758, 640), 1315, 880) && inSight({ ...at(1100, 700), grounded: false }, 1315, 880) && !inSight(at(758, 600), 1315, 880));
  assert.ok(!inSight({ ...at(1204, -1055), grounded: false }, 1170, -1160) && inSight({ ...at(1204, -1055), grounded: false, climbing: true }, 1170, -1160));
  // (hung: over him within reach, never as far as the next storey)
  assert.ok(inSight(at(1000, 900), 1200, 740, SIGHT.far, true) && !inSight(at(1000, 900), 1200, 740));
  assert.ok(!inSight(at(1000, 900), 1200, 690, SIGHT.far, true));
});

test("2 no World 5 line keeps a sight of its own", () => {
  for (const f of ['w5Play', 'w5RudePlay', 'w5Feast', 'w5Pads', 'pieces/darePiece']) {
    const src = fs.readFileSync(new URL(`./${f}.ts`, import.meta.url), 'utf8');
    assert.match(src, /from '\.\.?\/w5Sight\.ts'/, f);
    const own = src.split('\n').filter((l) => /const (ahead|over) = \(/.test(l) && !/inSight\(p, /.test(l));
    const tips = src.split('\n').filter((l) => /\btip\??\.?\(/.test(l) && /Math\.abs\([^)]*\.y\)? ?(?:- p\.y|- feet)?\)? ?< ?\d{3}/.test(l));
    assert.deepEqual([...own, ...tips].map((l) => l.trim()), [], f);
  }
});
