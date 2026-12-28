/**
 * AT NO ROCK OF ANY LEVEL DOES HE DROP IN THROUGH ITS EDGE (ENG-BOTS2, 12-27; the lead's order). On 0.10.29 he did at more than a thousand rocks' ends on Normal, and it cost a heart or a life. Each free end of
 * each solid block 50 px tall or more, every level, both settings: he comes down past it in the ways that found it (falling at 800 to 950 px/s, a few px over the end, pressing back in), and never is his middle in the
 * rock with his feet well under its top. The whole sweep, 268 ways and what each fall costs: tools/inspect/edgeFall.ts. The rule on a rock alone, at every speed: rockEdge.test.ts
 */
import assert from 'node:assert/strict';
import { test } from 'node:test';
import './headlessDom.ts';
import { setDifficulty } from './difficulty.ts';
import { RealPlay } from './realPlay.ts';
import type { Platform } from './types.ts';
import { generateAllLevels } from './worldsData.ts';

const free = (all: readonly Platform[], q: Platform, side: -1 | 1): boolean => { const end = side < 0 ? q.x : q.x + q.width, a = side < 0 ? end - 44 : end - 2, b = a + 46; return !all.some((o) => o !== q && !o.broken && o.x < b && o.x + o.width > a && o.y < q.y + 60 && o.y + Math.max(o.height, 8) > q.y - 110); };
/** [how far over the end his middle is, 60 px over the top (px; - outside); his speed outward (px/s); his fall (px/s)] */
const WAYS = [[-14, 150, 900], [-14, 150, 800], [-48, 0, 900], [-48, 268, 900]] as const;

for (const s of ['normal', 'easy'] as const) test(`${s}: no rock's end lets him in`, () => {
  setDifficulty(s); const into: string[] = []; let ends = 0;
  try {
    for (const c of generateAllLevels()) {
      const r = new RealPlay(c.id, 1), p = r.p;
      for (const q of r.platforms.filter((o) => o.type === 'solid' && !o.broken && o.height >= 50 && o.width >= 60)) for (const side of [-1, 1] as const) {
        if (!free(r.platforms, q, side)) continue; ends++; const x0 = q.x, y0 = q.y;
        for (const [at, out, vy] of WAYS) {
          r.fly((side < 0 ? q.x : q.x + q.width) - side * at, q.y - 60, side * out, vy);
          for (let i = 0; i < 14; i++) {
            r.frame(side < 0 ? { right: true } : { left: true }); if (r.died || p.grounded || p.swim || p.climbing || p.hanging || p.isVineSwinging || q.broken || Math.abs(q.x - x0) + Math.abs(q.y - y0) > 1) break;
            const deep = side < 0 ? p.x - q.x : q.x + q.width - p.x;
            if (deep > 4 && deep < q.width - 4 && p.y > q.y + 40 && p.y - p.height < q.y + q.height - 12) { into.push(`${c.id} rock ${q.id}, its ${side < 0 ? 'left' : 'right'} end x ${Math.round(side < 0 ? q.x : q.x + q.width)}, falling ${vy}`); break; }
          }
        }
      }
    }
  } finally { setDifficulty('normal'); }
  assert.ok(ends > 2000, `${ends} ends asked`); assert.deepEqual(into, []);
});
