/** The Golem small (golemSmall.ts): one picture of him wherever the story shows him among others, and the ten on the fortress wall stand on it. */
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { GOLEM_SMALL, GOLEM_SMALL_URL } from './golemSmall.ts';
import { GATES } from './storyMemories.ts';
import { HD_GUARD_FRAMES } from './storyHdData_guard.ts';

function webpSize(path: string): { w: number; h: number } {
  const b = readFileSync(path);
  assert.equal(b.toString('ascii', 0, 4), 'RIFF');
  assert.equal(b.toString('ascii', 8, 12), 'WEBP');
  const kind = b.toString('ascii', 12, 16);
  if (kind === 'VP8X') return { w: 1 + b.readUIntLE(24, 3), h: 1 + b.readUIntLE(27, 3) };
  if (kind === 'VP8L') {
    const v = b.readUInt32LE(21);
    return { w: 1 + (v & 0x3fff), h: 1 + ((v >> 14) & 0x3fff) };
  }
  return { w: b.readUInt16LE(26) & 0x3fff, h: b.readUInt16LE(28) & 0x3fff };
}

test('the picture is the size the code thinks, his foot at its lower edge and his eyes in it', () => {
  assert.deepEqual(webpSize(fileURLToPath(GOLEM_SMALL_URL)), { w: GOLEM_SMALL.w, h: GOLEM_SMALL.h });
  assert.ok(GOLEM_SMALL.h - GOLEM_SMALL.footY <= 6 && Math.abs(GOLEM_SMALL.footX * 2 - GOLEM_SMALL.w) <= 2);
  for (const [x, y] of GOLEM_SMALL.eyes) assert.ok(x > 150 && x < 592 && y > 180 && y < 320);
});

test('the old blue Golem with his hammer is gone: no sheet, no story frame, and World 7 draws the small picture', () => {
  assert.ok(!existsSync(new URL('../assets/enemies/golem-atlas.webp', import.meta.url)));
  assert.deepEqual(Object.keys(HD_GUARD_FRAMES).filter((k) => k.startsWith('golem.')), []);
  assert.match(readFileSync(new URL('./bossArt.ts', import.meta.url), 'utf8'), /if \(world === 7\) return drawGolemSmall\(ctx\);/);
});

test('the ten guardians on the fortress wall are pinned to the painting, each wall higher toward the gate', () => {
  const walls = GATES.map((p) => p.scene.actors.filter((a) => a.kind === 'boss')).filter((a) => a.length);
  assert.ok(walls.length >= 5);
  for (const ten of walls) {
    assert.deepEqual(ten.map((a) => a.world), [1, 2, 3, 4, 5, 6, 7, 8, 9, 10]);
    assert.ok(ten.every((a) => a.pinned && a.y !== undefined));
    for (let i = 1; i < 10; i++) if (i !== 5) assert.equal(Math.sign((ten[i].y as number) - (ten[i - 1].y as number)), i < 5 ? -1 : 1, `guardian ${i + 1}`);
  }
});
