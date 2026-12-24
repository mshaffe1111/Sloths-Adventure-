/** stonePaint: World 7's stone faces out of the wall's own stone (ART-W6, faces.webp). Ask for it when the level loads; until it is in, the flat drawings stand there. */
import { paintParts } from '../w7-greatbird/greatStoneBirdArt.ts';
import AT from './faces.json';
const FACES = new URL('./faces.webp', import.meta.url).href;
let asked: Promise<void> | null = null;
export function loadStonePaint(): Promise<void> {
  return (asked ??= typeof Image === 'undefined' ? Promise.resolve() : (async () => { const i = new Image(); i.src = FACES; await i.decode(); paintParts(i, AT as unknown as Record<string, number[]>); })().catch(() => { asked = null; }));
}
