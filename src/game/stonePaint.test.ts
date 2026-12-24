/** World 7's stone faces out of one picture (stonePaint.ts; ENG-W6LEAF, the picture: ART-W6).  npx tsx --test src/game/stonePaint.test.ts */
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { STONE_FACES } from './stonePaint.ts';
import { awaitParts, bake, dropParts, paintParts } from './greatStoneBirdArt.ts';

/** a webp's own size (its first chunk: lossy, lossless or extended) */
const sizeOf = (b: Buffer): [number, number] => { const k = b.toString('latin1', 12, 16); if (k === 'VP8X') return [1 + b.readUIntLE(24, 3), 1 + b.readUIntLE(27, 3)]; if (k === 'VP8L') { const n = b.readUInt32LE(21); return [1 + (n & 0x3fff), 1 + ((n >>> 14) & 0x3fff)]; } return [b.readUInt16LE(26) & 0x3fff, b.readUInt16LE(28) & 0x3fff]; };

test('every part of the picture lies in it, at twice its size in the game, none over another; and it lies where the drawn one of its name does', () => {
  const [W, H] = sizeOf(readFileSync(new URL('../assets/w7/stone-faces.webp', import.meta.url))), all = Object.entries(STONE_FACES), art = ['./stoneFacesArt.ts', './greatStoneBirdArt.ts'].map((f) => readFileSync(new URL(f, import.meta.url), 'utf8')).join('\n');
  assert.ok(all.length >= 34 && W <= 4096 && H <= 4096);
  for (const [n, [x, y, w, h, bx, by, bw, bh]] of all) {
    assert.ok(x >= 0 && y >= 0 && x + w <= W && y + h <= H, `${n} lies outside the picture (${W} x ${H})`);
    assert.deepEqual([w, h], [bw * 2, bh * 2], n);
    for (const [m, q] of all) if (m !== n) assert.ok(x + w <= q[0] || q[0] + q[2] <= x || y + h <= q[1] || q[1] + q[3] <= y, `${n} lies over ${m}`);
    // (`bake('name', x, y, w, h`: by its whole name, or by the start of it where the name ends in which one it is)
    const own = [...art.matchAll(/bake\((?:far \? '\w+Far' : )?(?:'(\w+)'(?: \+ \w+)?|`(\w+)\$\{\w+\}`), (-?\d+), (-?\d+), (\d+), (\d+)/g)].filter((q) => (q[1] ?? q[2]) === n.replace(/Far$/, '') || (n.startsWith(q[1] ?? q[2]) && /\+ \w+,|\$\{/.test(q[0])));
    assert.ok(own.some((q) => [q[3], q[4], q[5], q[6]].map(Number).join() === [bx, by, bw, bh].join()), `${n}: no part of that name and place is drawn (${bx}, ${by}, ${bw}, ${bh})`);
  }
});

test('two pictures side by side (7-2\'s faces, 7-4\'s heads): each part out of its own, nothing drawn while its picture is on the way, the drawn one if it does not come, and one world left takes only its own along', () => {
  const G = globalThis as Record<string, unknown>, doc = G.document, path = G.Path2D, from = new Map<object, unknown[]>();
  G.Path2D = class {}; G.document = { createElement: () => { const c = { width: 0, height: 0, getContext: () => new Proxy({}, { get: (_, k) => (k === 'isContextLost' ? () => false : (...a: unknown[]) => { if (k === 'drawImage') from.set(c, [...(from.get(c) ?? []), a[0]]); }), set: () => true }) }; return c; } };
  try {
    const A = { testNose: [0, 0, 4, 4, 0, 0, 2, 2] }, B = { testHead: [0, 0, 4, 4, 0, 0, 2, 2] }, pa = { name: 'a' } as never, pb = { name: 'b' } as never;
    let flat = 0; const get = (n: string) => bake(n, 0, 0, 2, 2, () => { flat++; }), src = (n: string) => from.get(get(n)!.c) ?? [];
    awaitParts(A); awaitParts(B); assert.deepEqual([get('testNose'), get('testHead'), flat], [null, null, 0]);
    paintParts(pa, A); assert.deepEqual([src('testNose'), get('testHead')], [[pa], null], 'the one in does not let the other be drawn flat');
    paintParts(pb, B); assert.deepEqual([src('testNose'), src('testHead'), flat], [[pa], [pb], 0]);
    const head = get('testHead'); dropParts(A); assert.equal(get('testHead'), head, 'the other world\'s part is the same one, not made again');
    awaitParts(A); assert.equal(get('testNose'), null); awaitParts(A, false); assert.deepEqual([src('testNose'), flat], [[], 1], 'it does not come: the drawn one');
    paintParts(pa, A); assert.deepEqual(src('testNose'), [pa], 'and it came after all');
  } finally { G.document = doc; G.Path2D = path; }
});
