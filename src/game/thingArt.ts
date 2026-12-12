/**
 * thingArt — Grandma's things, painted (the lead's Hugging Face cut, reference/art/hf36/cut/thing-*.webp; catalog rows w3-36#thing-*):
 * each one's picture by its id (fernPiece.ts THINGS). The find's pop-up (fernArt.ts), the counter's chip (VineHud.tsx) and the end card
 * (StageCleared.tsx) show the picture with its name; the name is the level's words, never the id.
 */
import type { ThingId } from './fernPiece.ts';

export const thingUrl = (id: ThingId | string): string => new URL(`../assets/w3-36/thing-${id}.webp`, import.meta.url).href;
