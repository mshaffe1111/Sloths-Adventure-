/** World 7's stone faces out of one picture (stonePaint.ts; ENG-W6LEAF, the picture: ART-W6).  npx tsx --test src/game/stonePaint.test.ts */
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { STONE_FACES } from './stonePaint.ts';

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
