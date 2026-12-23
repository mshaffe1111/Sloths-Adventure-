/**
 * The painted leaves the title and the map's backdrop really draw (artuse.mjs reads names, and these are picked by number). TitleScene.tsx's falling
 * leaves each take a number c and draw leafFor(1, c)'s leaf (leafPick.ts); its numbers run on from one opening to the next, so every one it can
 * make comes up in time. A leaf is credited only when that pick returns it for a number the title can make, and only while the title draws by
 * it. World 7 draws a fixed nine and is credited nothing here.
 *   ARTUSE_TITLE=<file>  read another file as TitleScene.tsx;  ARTUSE_MIX='{"green":..,"warm":..,"big":..}'  another mix for World 1
 * (the two plants of src/game/artUse.test.ts: each must turn leaves unused again).
 */
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { pathToFileURL } from 'node:url';

export const LEAF_DATA = 'src/game/leafAtlasData.ts';
export async function leavesDrawn(root) {
  const title = readFileSync(process.env.ARTUSE_TITLE ?? join(root, 'src/components/title/TitleScene.tsx'), 'utf8').replace(/\/\*[\s\S]*?\*\//g, '').replace(/(^|[^:'"`\\])\/\/.*$/gm, '$1');
  // (its leaves: their numbers' range, and the call that draws each of them as World 1's)
  const made = title.match(/const leaves\b[^;]*?\bc: Math\.floor\(rand\(\) \* (\d+)\)/), draws = /for \(const m of leaves\)[\s\S]{0,400}?\bdrawPaintedLeaf\(\s*\w+,\s*1,\s*m,/.test(title);
  if (!made || !draws) return new Set();
  const pick = await import(pathToFileURL(join(root, 'src/game/leafPick.ts')).href);
  if (process.env.ARTUSE_MIX) pick.MIX[1] = JSON.parse(process.env.ARTUSE_MIX);
  const out = new Set();
  for (let c = 0; c < Number(made[1]); c++) out.add(pick.leafFor(1, c).key);
  return out;
}
