/**
 * [ENG-W6MUD] What lies under Meeca in the title's clips (meecaUnder.ts; 12-25: the forest shone through the eyes, the headband and the bib):
 * every frame of the three clips has its patches, each inside the sheet and inside its own cell, one of them the headband's; they are drawn
 * under Meeca's frames alone, never under Pokey's, once the sheet is in; and the sheet is let go as a stage starts.
 *   npx tsx --test src/components/title/meecaUnder.test.ts
 */
import '../../game/headlessDom.ts';
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { MEECA_UNDER } from './meecaUnderData.ts';
import { MEECA_CAST, PAIR_LAUGH, POKEY_CAST } from './titleCast.ts';

const made: Array<{ src: string; onload: (() => void) | null }> = [];
(globalThis as Record<string, unknown>).Image = class { src = ''; decoding = ''; onload: (() => void) | null = null; constructor() { made.push(this); } };
const { drawMeecaUnder, letMeecaUnderGo, meecaUnderIn, UNDER_OF, wantMeecaUnder } = await import('./meecaUnder.ts');

test('every frame of the three clips has its patches, inside the sheet and inside its cell, the headband\'s among them', () => {
  const b = readFileSync(new URL('../../assets/title/under-meeca.webp', import.meta.url));
  assert.equal(b.toString('ascii', 12, 16), 'VP8X');
  const W = 1 + b.readUIntLE(24, 3), H = 1 + b.readUIntLE(27, 3);
  for (const [name, frames] of [['idle', MEECA_CAST.clips.idle.frames], ['wave', MEECA_CAST.clips.wave.frames], ['pair', PAIR_LAUGH.clip.frames]] as const) {
    assert.equal(MEECA_UNDER[name].length, frames.length, name);
    frames.forEach((f, i) => {
      const ps = UNDER_OF.get(f)!;
      assert.ok(ps.length > 0, `${name} ${i}: no patch`);
      for (const [x, y, w, h, dx, dy] of ps) assert.ok(w > 0 && h > 0 && x + w <= W && y + h <= H && dx >= 0 && dy >= 0 && dx + w <= f.w && dy + h <= f.h, `${name} ${i}: ${[x, y, w, h, dx, dy]}`);
      const top = Math.min(...ps.map((p) => p[5]));
      assert.ok(ps.some((p) => p[5] === top && p[2] > 70), `${name} ${i}: the headband's stripe is the topmost patch`);
    });
  }
});

test('drawn under Meeca\'s frames alone, once the sheet is in, and let go as a stage starts', () => {
  let n = 0;
  const g = { drawImage: () => { n++; } } as unknown as CanvasRenderingContext2D;
  const f = MEECA_CAST.clips.idle.frames[0];
  wantMeecaUnder();
  wantMeecaUnder();
  assert.equal(made.length, 1, 'fetched once');
  drawMeecaUnder(g, f);
  assert.equal(n, 0, 'nothing before it is in');
  made[0].onload!();
  drawMeecaUnder(g, f);
  assert.equal(n, MEECA_UNDER.idle[0].length);
  n = 0;
  drawMeecaUnder(g, POKEY_CAST.clips.idle.frames[0]);
  assert.equal(n, 0, 'nothing under Pokey');
  letMeecaUnderGo();
  assert.equal(meecaUnderIn(), false);
  assert.match(readFileSync(new URL('./pairLife.ts', import.meta.url), 'utf8'), /export function letPairGo[\s\S]*?letMeecaUnderGo\(\);[^\n]*\n\}/);
  assert.match(readFileSync(new URL('./TitleScene.tsx', import.meta.url), 'utf8'), /export function letTitleGo[\s\S]*?\n {2}letPairGo\(\);[\s\S]*?\n\}/);
});
