/**
 * pieces/darkLights — a piece's own lights in a stage's dark (zones.ts Zone.lights: the engine's dark veil reads every dark zone's list
 * live, each frame, and opens a hole for each light). A piece that glows (a lit glowworm thread, an eye pair far back) adds its light
 * to the dark zone it stands in and moves or resizes it as it runs; a stage started again gets each light once, never twice.
 */
import type { Zone } from '../zones.ts';

export type DarkLight = NonNullable<Zone['lights']>[number];

/** the dark zones of a stage, with every light `ours` put there on an earlier start taken out again */
export function darkZones(zones: readonly Zone[] | undefined, ours: WeakSet<object>): Zone[] {
  const dark = (zones ?? []).filter((z) => z.kind === 'dark');
  for (const z of dark) if (z.lights) z.lights = z.lights.filter((l) => !ours.has(l));
  return dark;
}

/** the dark zone a light at (x, y) belongs to: the one it is inside; else the one over or under it (the veil covers the whole screen
 *  while he is in the dark, so a thing just over a zone's top is as dark as the zone) */
export function darkZoneAt(dark: readonly Zone[], x: number, y: number): Zone | undefined {
  return dark.find((q) => x >= q.x0 && x <= q.x1 && y >= q.top && y <= q.bottom) ?? dark.find((q) => x >= q.x0 && x <= q.x1);
}

/** add a piece's light to a zone's list */
export function addDarkLight(z: Zone, l: DarkLight, ours: WeakSet<object>): DarkLight {
  ours.add(l);
  (z.lights ??= []).push(l);
  return l;
}
