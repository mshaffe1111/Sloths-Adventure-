/**
 * A FIGURE IN THE SCENE (ENG-W5T; the lead, 12-22; 5-4's Seamstress on the far bark, knitting while he rings the bell): somebody painted, laid by
 * data as scenery (direct/lay.ts Beat.figures). She stands on her floor at `x`, faces the way the row says, as tall as it says, and does her one
 * idle for good. Nothing to touch: no body, no hit, no line, never a look at him; drawn behind Pokey (figuresLook.ts, by w5Play.ts drawBack).
 *
 * A new figure is a name here with its own height, and its painting in figuresLook.ts (the type wants both).
 */
import type { Platform } from './types.ts';

export type FigureName = 'seamstress' | 'butler';
/** each one's own height as drawn (px, beside Pokey's 89) */
export const FIGURE_H: Readonly<Record<FigureName, number>> = { seamstress: 124, butler: 104 };

/** a figure as laid: her feet (x, y), the way she faces (1 right), how tall she is drawn (px) */
export interface Figure { name: FigureName; x: number; y: number; dir: 1 | -1; size: number }
/** a figure's row on a beat */
export interface FigureRow { name: FigureName; x: number; floor: number; /** 1 right, -1 left (toward the spawn's side unless said) */ facing?: 1 | -1; /** how tall (px); her own height unless said */ size?: number }

/** how small and how tall a figure may be drawn, as parts of her painting's own size: past these it is a smudge, or soft */
export const FIGURE_SCALE = { min: 0.6, max: 1.3 } as const;
/** ground she needs each side of her feet's middle (px) */
const FEET = 24;

/** what is wrong with the figures as laid (none: they may stand) */
export function figureFaults(figures: readonly Figure[], platforms: readonly Platform[]): string[] {
  const out: string[] = [];
  for (const f of figures) {
    const at = `the ${f.name} at ${f.x}`;
    if (!Object.hasOwn(FIGURE_H, f.name)) { out.push(`no painted figure '${f.name}' (${Object.keys(FIGURE_H).join(', ')})`); continue; }
    if (f.dir !== 1 && f.dir !== -1) out.push(`${at}: she faces 1 (right) or -1 (left), not ${f.dir}`);
    const k = f.size / FIGURE_H[f.name];
    if (!(k >= FIGURE_SCALE.min && k <= FIGURE_SCALE.max)) out.push(`${at}: ${f.size} px tall (${Math.ceil(FIGURE_H[f.name] * FIGURE_SCALE.min)} to ${Math.floor(FIGURE_H[f.name] * FIGURE_SCALE.max)}: her painting is ${FIGURE_H[f.name]})`);
    if (!platforms.some((q) => q.type === 'solid' && !q.broken && q.art !== 'kit' && Math.abs(q.y - f.y) < 1 && f.x - FEET >= q.x && f.x + FEET <= q.x + q.width)) out.push(`${at}: no floor under her at ${f.y}`);
  }
  return out;
}
