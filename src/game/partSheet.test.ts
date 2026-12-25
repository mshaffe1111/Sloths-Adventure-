import assert from 'node:assert/strict';
import test from 'node:test';
import { PartSheet } from './partSheet.ts';

// 8-4's jar (12-25): it stands in the picture from the first frame, was cut while the sheet was still on its way, and so stayed blank for the whole stage
test('a part asked for before its picture is in is cut when it comes, not kept blank', () => {
  const g = globalThis as unknown as Record<string, unknown>, was = { Image: g.Image, document: g.document };
  let img: { onload?: () => void; loaded?: boolean } = {};
  g.Image = class { onload?: () => void; onerror?: () => void; src = ''; loaded = false; constructor() { img = this; } };
  g.document = { createElement: () => { const c = { width: 0, height: 0, painted: false, getContext: () => ({ drawImage: (im: { loaded: boolean }) => { c.painted = im.loaded; }, getImageData: () => ({ data: [0, 0, 0, 255] }), fillRect() {} }) }; return c; } };
  try {
    const s = new PartSheet('x.webp', { jar: [0, 0, 4, 4, 0, 0, 4, 4] }, 'test'), drawn: Array<{ painted: boolean }> = [], ctx = { drawImage: (c: { painted: boolean }) => { drawn.push(c); } } as unknown as CanvasRenderingContext2D;
    s.load(); s.put(ctx, 'jar', 0, 0); assert.equal(drawn.length, 0, 'nothing is drawn while the picture is on its way');
    img.loaded = true; img.onload!(); s.put(ctx, 'jar', 0, 0);
    assert.equal(drawn.length, 1); assert.equal(drawn[0].painted, true, 'cut out of the picture, not out of nothing');
  } finally { g.Image = was.Image; g.document = was.document; }
});
