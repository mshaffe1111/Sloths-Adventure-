/**
 * A LEVEL IN ITS WORLD'S OWN SHAPES, OTHERWISE COLOURED (ENG-W6BASKET, 12-25; 8-9's gray hour: only who can be called keeps a colour). The ground sheet and the kit are the
 * same pictures, same size, same places (tools: ART-W6's slate.py), so nothing that cuts them knows. Who wears what goes by the level's strip set (stageBackdrops.ts):
 * the wood behind him and the ground under him change together, and there is no second list to forget.
 * Both sheets are kept by world number, so on a change the two that were worn are let go first (atlasLoader.ts releaseSheets), as when play goes to another world.
 */
import { releaseSheets } from './atlasLoader.ts';
import { stageBackdropStem } from './stageBackdrops.ts';

interface Skin { world: number; ground: string; kit: string; gate: string; /** the strip on its ground ends in an edge of its own, drawn: it does not melt into the rock (groundPaint.ts lipTile) */ firm?: true; /** and yet what glows in its world's rock glows in it (w810FaceArt.ts) */ veins?: true }
const SKINS: Record<string, Skin> = {
  w8gray: { world: 8, ground: new URL('../assets/w8/ground-slate.webp', import.meta.url).href, kit: new URL('../assets/w8/kit-slate.webp', import.meta.url).href, gate: new URL('../assets/w8/gate-slate.webp', import.meta.url).href },
  // (9-6's field: ash lies firm on World 9's rock; its kit and gate are the world's. ART-W6, 12-29, reference/art/w9-coat/ashground.py)
  w9field: { firm: true, veins: true, world: 9, ground: new URL('../assets/w9/ground-ash.webp', import.meta.url).href, kit: new URL('../assets/kits/w9.webp', import.meta.url).href, gate: new URL('../assets/props/gates/w9.webp', import.meta.url).href },
  w9dusk: { firm: true, world: 9, ground: new URL('../assets/w9/ground-ash.webp', import.meta.url).href, kit: new URL('../assets/kits/w9.webp', import.meta.url).href, gate: new URL('../assets/props/gates/w9.webp', import.meta.url).href },
  w9crust: { firm: true, world: 9, ground: new URL('../assets/w9/ground-ash.webp', import.meta.url).href, kit: new URL('../assets/kits/w9.webp', import.meta.url).href, gate: new URL('../assets/props/gates/w9.webp', import.meta.url).href },
  // (9-9, somebody's house: flagstones on the same rock, nothing grows; reference/art/w9-hoard/floor.py)
  w9hoard: { firm: true, world: 9, ground: new URL('../assets/w9/ground-hoard.webp', import.meta.url).href, kit: new URL('../assets/kits/w9.webp', import.meta.url).href, gate: new URL('../assets/props/gates/w9.webp', import.meta.url).href },
};
let worn: Skin | null = null;

const own = (w: number, sheet: 'ground' | 'kit'): string =>
  sheet === 'ground' ? new URL(`../assets/ground/w${w}.webp`, import.meta.url).href : w === 1 ? new URL('../assets/proto/props-atlas.webp', import.meta.url).href : new URL(`../assets/kits/w${w}.webp`, import.meta.url).href;
/** the big door in the level's own colours, or null: the world's (stageArt.ts keeps each by its address: nothing to let go) */
export const skinGate = (w: number): string | null => (worn?.world === w ? worn.gate : null);
/** the address of a world's ground sheet or kit, as the level on now wears it */
export const sheetAddress = (w: number, sheet: 'ground' | 'kit'): string => (worn?.world === w ? worn[sheet] : own(w, sheet));

/** the level on wears its own colours: then none of the world's own lights stand in it either (what glows in the ground, what hangs and floats in the air) */
export const skinOn = (): boolean => worn !== null;
export const skinFirm = (w: number): boolean => worn?.world === w && !!worn.firm;
/** no glowing piece belongs in this ground */
export const skinDark = (): boolean => worn !== null && !worn.veins;
/** (the same, asked of a level before it is played: its sheets, stageSheets.ts) */
export const darkSkin = (stageId: string): boolean => { const s = SKINS[stageBackdropStem(stageId) ?? '']; return !!s && !s.veins; };
export const skinVeins = (): boolean => !!worn?.veins;
export const hasSkin = (stageId: string): boolean => !!SKINS[stageBackdropStem(stageId) ?? ''];

/** a level begins (or its sheets are asked for, with nothing being played): it wears its own, or its world's. True when that is a change */
export function wearSkin(stageId: string): boolean {
  const next = SKINS[stageBackdropStem(stageId) ?? ''] ?? null; if (next === worn) return false;
  releaseSheets([worn, next].flatMap((s) => (s ? [sheetAddress(s.world, 'ground'), sheetAddress(s.world, 'kit')] : []))); worn = next; return true;
}
