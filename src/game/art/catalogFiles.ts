/**
 * Every art list of the catalog, for TOOLS AND TESTS only (inventory/w1.json .. w10.json and cast.json, written by
 * `python3 tools/art/catalog_master.py --emit`). No game file may import this one: the build would take ten more lists along, 3.6 MB
 * that every phone fetches and no level opens (catalogFiles.test.ts says so by name). What the game itself reads: invDress.ts DRESS_LISTS.
 */
import { Inventory, type InventoryFile, type InventoryName } from './inventory.ts';

const FILES: Record<InventoryName, () => Promise<{ default: unknown }>> = {
  w1: () => import('./inventory/w1.json'), w2: () => import('./inventory/w2.json'), w3: () => import('./inventory/w3.json'),
  w4: () => import('./inventory/w4.json'), w5: () => import('./inventory/w5.json'), w6: () => import('./inventory/w6.json'),
  w7: () => import('./inventory/w7.json'), w8: () => import('./inventory/w8.json'), w9: () => import('./inventory/w9.json'),
  w10: () => import('./inventory/w10.json'), cast: () => import('./inventory/cast.json'),
};
const loading = new Map<InventoryName, Promise<Inventory>>();

/** One world's level art (1-10), or 'cast' (characters, enemies, pickups, UI, backdrops); each loaded once, on first call. */
export function loadInventory(which: number | 'cast'): Promise<Inventory> {
  const name: InventoryName = which === 'cast' ? 'cast' : `w${which}`;
  const load = FILES[name];
  if (!load) return Promise.reject(new Error(`no inventory file for ${String(which)}`));
  let p = loading.get(name);
  if (!p) {
    p = load().then((m) => new Inventory((m.default ?? m) as InventoryFile));
    loading.set(name, p);
  }
  return p;
}
