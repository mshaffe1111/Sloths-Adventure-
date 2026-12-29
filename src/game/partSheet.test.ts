/**
 * A CARVED PART IS NEVER CUT OUT OF A PICTURE THAT IS NOT IN YET ([ENG-W6A] 12-26; DIRECT-68's find at 8-4's jar). It was cut out of nothing, kept, and stayed blank for the whole stage.
 */
import { test } from 'node:test';
import assert from 'node:assert/strict';

/** a picture that comes in when it is told to, and canvases that know whether anything was drawn into them */
const coming: Array<{ in: boolean; onload: (() => void) | null }> = [];
class Pic { in = false; onload: (() => void) | null = null; onerror: (() => void) | null = null; src = ''; constructor() { coming.push(this); } }
const canvas = () => { const c = { width: 0, height: 0, painted: false, getContext: () => ({ drawImage: (im: Pic) => { c.painted = im.in; } }) }; return c; };
Object.assign(globalThis, { Image: Pic, document: { createElement: canvas } });
const { PartSheet } = await import('./partSheet.ts');

test('asked for while the picture is on its way, a part is not there; once it is in, it is whole', () => {
  const S = new PartSheet('jar.webp', { jar: [0, 0, 10, 10, 0, 0, 10, 10] }, 'test');
  assert.equal(S.load(), false); const im = coming.at(-1)!;
  assert.equal(S.cut('jar'), null, 'nothing is cut before it is in');
  im.in = true; im.onload!();
  assert.equal(S.load(), true);
  assert.equal((S.cut('jar') as unknown as { painted: boolean }).painted, true, 'and it is whole then');
});
