// KIT-W3a-an (the lead's fact 1): w3.test.ts:193's head-room judge over ALL listed 3-1 seeds, both settings. headRoomHits, capShelf and
// W3_CAP are copied VERBATIM from w3.test.ts (printed below by sed from the file, read-only); the platforms filter is the test's own.
//   npx tsx headroomAll.mts
import '/home/user/Sloths-Adventure-/src/game/headlessDom.ts';
import { buildListed, listedEntries } from '/home/user/Sloths-Adventure-/tools/engine/libstage.ts';
import type { Platform } from '/home/user/Sloths-Adventure-/src/game/types.ts';
const W3_CAP = { w: 70, up: 30, art: 'bounce#cap-w3', frame: 'cap-w3' };
const capShelf = (p: Platform, all: readonly Platform[]) =>
  p.type === 'bouncy' && Math.round(p.width) === W3_CAP.w
    ? all.find((q) => q !== p && q.type !== 'bouncy' && Math.abs(q.y - (p.y + W3_CAP.up)) <= 1 && q.x <= p.x && q.x + q.width >= p.x + p.width)
    : undefined;
/** each pair of pieces with wood across one less than his body over it (World 3's cap on its own shelf is stood on, never walked under) */
function headRoomHits(P: readonly Platform[]): string[] {
  const out: string[] = [];
  for (const a of P) for (const b of P) {
    const across = Math.min(a.x + a.width, b.x + b.width) - Math.max(a.x, b.x), over = a.y - b.y;
    if (across > 30 && over > 1 && over < 84 && capShelf(b, P) !== a) out.push(`x ${a.x}-${a.x + a.width}, y ${a.y} lies ${over} px under x ${b.x}-${b.x + b.width}, y ${b.y}`);
  }
  return out;
}
const all = listedEntries('3-1', 1000);
let rolls = 0, hits = 0; const per: Record<string, number> = { normal: 0, easy: 0 };
for (const d of ['normal', 'easy'] as const) for (const e of all) {
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const st = buildListed('3-1', e.i, d) as any;
  const P = st.platforms.filter((p: Platform) => p.type !== 'fragile' && p.type !== 'block' && p.y < st.gen2.tower!.floorY - 1);
  const h = headRoomHits(P as Platform[]);
  rolls++; if (h.length) { per[d]++; hits += h.length; }
  for (const l of h) console.log(`seed ${e.seed} (listed ${e.i}) ${d}: ${l}`);
}
console.log(`HEADROOM counts: ${per.normal + per.easy} of ${rolls} listed rolls breach (normal ${per.normal} of ${all.length}, easy ${per.easy} of ${all.length}); ${hits} pairs`);
