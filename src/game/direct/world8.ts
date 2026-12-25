/**
 * direct/world8 — WORLD 8'S LEVELS IN THEIR PLACES (ENG-SWIM, 12-25), as World 7 has them (world7.ts): each level's own file lays it, and here it gets its number in the game (registry.ts). What is not here yet is still
 * the rolled one (gen2/worlds/w8Game.ts).
 */
import type { DirectLayout, DirectLevel, Setting } from './lay.ts';
import { level86Layout } from './level86.ts';

const level = (id: string, lay: (s: Setting) => DirectLayout): DirectLevel => ({ id, layouts: [{ normal: lay('normal'), easy: lay('easy') }] });
export const WORLD_8: readonly DirectLevel[] = [
  level('8-6', level86Layout),
];
