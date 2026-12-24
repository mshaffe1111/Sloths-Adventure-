/** The great tree's limbs (limbLine.ts, limbArt.ts; 5-7): moss on top is a floor, bare bark is not, and nothing grows from the air. */
import test from 'node:test';
import assert from 'node:assert/strict';
import { edgeAt, limbFaults, LIMB_FIT, type Limb } from './limbLine.ts';
import { limbBoxes, limbBytes, limbPath } from './limbArt.ts';
import type { Platform } from './types.ts';
import { build57 } from './direct/level57.ts';

const trunk = () => [0, 200] as const;
const floor = (x: number, w: number, y: number): Platform => ({ id: 1, x, y, width: w, height: 34, type: 'solid', style: 'moss_stone', art: 'limb' }) as Platform;
const good: Limb = { pts: [[150, 300, 80], [230, 240, 60], [300, 125, 50], [500, 110, 20], [530, 116, 6]], walk: [2, 3] };

test('a limb out of the trunk with its floor along it is right; its edge there is the floor', () => {
  assert.equal(edgeAt(good, 400), 100);
  assert.deepEqual(limbFaults([good], [floor(300, 200, 100)], trunk), []);
});
test('it is refused: growing from nothing, a floor with no limb, moss with no floor, a limb drawn off its floor', () => {
  const air = { ...good, pts: good.pts.map(([x, y, w]) => [x + 300, y, w] as const) };
  assert.match(limbFaults([air], [floor(600, 200, 100)], trunk).join(), /grows from nothing/);
  assert.match(limbFaults([], [floor(300, 200, 100)], trunk).join(), /no limb is drawn along it/);
  assert.match(limbFaults([good], [], trunk).join(), /mossed where there is no floor/);
  assert.match(limbFaults([good], [floor(300, 200, 100 + LIMB_FIT + 6)], trunk).join(), /px off it/);
});
test('a branch may grow from another limb, and a curve never doubles back over its own walk', () => {
  const twig: Limb = { pts: [[400, 130, 20], [410, 60, 12]] };
  assert.deepEqual(limbFaults([good, twig], [floor(300, 200, 100)], trunk), []);
  const A = limbPath(good, 7).filter((q) => q.on >= 0);
  for (let i = 1; i < A.length; i++) assert.ok(A[i].x > A[i - 1].x, `at ${A[i].x}`);
});
test('5-7: every floor over the ground that holds is a limb on both settings, a root stands behind every mossed limb, and the pictures stay small', () => {
  for (const s of ['normal', 'easy'] as const) {
    const L = build57(s).layout, limbs = L.beats.flatMap((b) => b.limbs ?? []);
    const bare = L.beats.flatMap((b) => b.floors ?? []).filter((f) => f.thin && !f.crumble && !f.limb);
    assert.deepEqual(bare, [], `${s}: floors with no limb`);
    assert.ok(limbs.every((l) => limbBoxes(l).every((b) => (l.walk ? b.rank! >= 1 : b.rank === 0 || b.rank === 3))));
    const all = limbs.reduce((n, l) => n + limbBytes(l), 0);
    assert.ok(all < 80e6, `${s}: ${(all / 1e6).toFixed(1)} MB if all were held at once`);
  }
});

test('a limb floor is DRAWN wherever it is laid: with the great tree or with no backdrop at all (5-6\'s fallen trunk was stood on and never drawn); every direct level, both settings', async () => {
  await import('./headlessDom.ts');
  const { BACKDROP_PIECE } = await import('./pieces/backdropPiece.ts'), { DIRECT_LEVELS } = await import('./direct/registry.ts'), { layDirect } = await import('./direct/lay.ts');
  const { generateAllLevels } = await import('./worldsData.ts');
  type Stage = Parameters<typeof BACKDROP_PIECE.start>[0];
  /** the limb floors nothing draws wood under */
  const bare = (st: Stage): number[] => {
    const piece = BACKDROP_PIECE.start(st, {} as never) as { limbs: { at(x: number, y: number): boolean } | null } | null, out: number[] = [];
    for (const p of st.platforms) if (p.art === 'limb') for (let x = p.x + 4; x < p.x + p.width; x += 20) if (!piece?.limbs?.at(x, p.y + 6)) { out.push(p.id); break; }
    return out;
  };
  const alone = { platforms: [floor(300, 200, 100)], limbs: [{ ...good, sink: false }] } as unknown as Stage;
  assert.deepEqual(bare(alone), [], 'no backdrop, no tree');
  assert.deepEqual(bare({ ...alone, limbs: [] } as Stage), [1], 'planted: the floor laid, its limb left out');
  assert.equal(BACKDROP_PIECE.start({ platforms: [] } as unknown as Stage, {} as never), null, 'neither: nothing to draw');
  let seen = 0;
  for (const l of generateAllLevels()) for (const o of DIRECT_LEVELS[l.id]?.layouts ?? []) for (const s of ['normal', 'easy'] as const) {
    if (!o[s].beats.some((b) => b.limbs?.length || b.floors?.some((f) => (f as { limb?: boolean }).limb))) continue;
    const st = layDirect({ ...l, unlocked: true }, o[s], s) as Stage;
    seen += st.platforms.filter((p) => p.art === 'limb').length;
    assert.deepEqual(bare(st), [], `${l.id} ${s}`);
  }
  assert.ok(seen > 20, `${seen} limb floors looked at`);
});
