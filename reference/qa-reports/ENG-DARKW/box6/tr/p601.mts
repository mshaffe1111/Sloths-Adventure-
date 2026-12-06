// R-165.601 probe: rims whose NEAREST covering light is asleep and no stop on the rim's own piece wakes it, while ANOTHER covering light does
import { readied, readyDraft } from '../../../../../tools/engine/draft.ts';
import { generateAllLevels } from '../../../../../src/game/worldsData.ts';
import { generateStage, setLayoutVariant } from '../../../../../src/game/stageGenerator.ts';
import { darkRims, darkGaps, DARK_EMIT, DARK_GLOW, type DarkRim } from '../../../../../src/game/gen2/dark.ts';
import { glowReaches, type Zone } from '../../../../../src/game/zones.ts';
import type { Platform } from '../../../../../src/game/types.ts';
const D = '3-1';
const built = (seed: number, d: 'normal' | 'easy' = 'normal') => { if (readied !== D) readyDraft(D); setLayoutVariant(seed); try { return generateStage({ ...generateAllLevels().find((c) => c.id === D && !c.secret)!, unlocked: true }, d); } finally { setLayoutVariant(null); } };
const reached = (l: { x: number; y: number }, p: Platform, dir: number) => { for (let x = p.x + 10; x <= p.x + p.width - 10; x += 10) if (glowReaches(l, x, p.y, dir)) return true; return false; };
function borrow(st: { platforms: readonly Platform[]; zones?: readonly Zone[] }) {
  const out: string[] = [];
  for (const r of darkRims(st)) {
    if (!r.light || !r.light.sleep || reached(r.light, r.piece, r.dir)) continue;
    const z = (st.zones ?? []).find((q) => q.lights?.includes(r.light!))!;
    const own = z.lights!.filter((l) => l !== r.light && Math.hypot(l.x - r.land.x, l.y - r.land.y) <= l.r && (!l.sleep || reached(l, r.piece, r.dir)));
    if (own.length) out.push(`rim x ${r.x} y ${Math.round(r.y)} dir ${r.dir}: took ${r.light.x},${r.light.y} (${Math.round(Math.hypot(r.light.x - r.land.x, r.light.y - r.land.y))} px) over ${own.map((l) => `${l.x},${l.y} (${Math.round(Math.hypot(l.x - r.land.x, l.y - r.land.y))} px)`).join(' ')}`);
  }
  return out;
}
function relay(z: Zone, platforms: Platform[], deeper: number): Zone {
  const out = { platforms, zones: [] as Zone[], extras: {}, enemies: [], collectibles: [], proto: {} } as never as { zones: Zone[] };
  const at = (x: number, y: number) => ({ x, y }) as never;
  DARK_EMIT.darkFrom(at(z.x0, z.top + DARK_GLOW.above), undefined as never, out as never);
  DARK_EMIT.darkToGlow(at(z.x1, z.bottom - DARK_GLOW.below + deeper), undefined as never, out as never);
  return out.zones[0];
}
let real = 0;
for (let s = 1; s <= 40; s++) for (const d of ['normal', 'easy'] as const) { const b = borrow(built(s, d)); if (b.length) { real++; console.log(`REAL ${s} ${d}: ${b.join('; ')}`); } }
console.log(`real rolls with a borrowed light: ${real} of 80`);
// deepDrop shapes: every sleeping drop rim of rolls 1-10, landing moved to drops 300..700, shifts -120..120, floors none/400, clear both
let toys = 0;
for (let seed = 1; seed <= 10; seed++) { const st = built(seed, 'normal');
  for (const z of st.zones ?? []) { if (z.kind !== 'dark' || !z.lights?.length) continue;
    for (const r of darkRims({ platforms: st.platforms, zones: [z] })) { if (!r.drop || !r.light?.sleep) continue;
      for (const drop of [400, 480, 560, 608]) for (const sh of [0, -60, 60]) for (const floor of [null, 400]) for (const clear of [false, true]) {
        const moved: Platform = { ...r.onto, y: r.y + drop, x: r.onto.x + sh };
        const under: Platform[] = floor === null ? [] : [{ ...r.onto, x: moved.x - 400, width: moved.width + 800, y: moved.y + floor }];
        const between = (p: Platform) => clear && p !== r.piece && p !== r.onto && p.y > r.y && p.y < moved.y && p.x < moved.x + moved.width + 100 && p.x + p.width > moved.x - 100;
        const platforms = [...st.platforms.filter((p) => !between(p)).map((p) => (p === r.onto ? moved : p)), ...under];
        const zone = relay(z, platforms, Math.max(0, moved.y + (floor ?? 0) + 100 - (z.bottom - DARK_GLOW.below)));
        const b = borrow({ platforms, zones: [zone] });
        if (b.length && toys++ < 12) console.log(`TOY seed ${seed} rim ${r.x},${Math.round(r.y)} d${r.dir} drop ${drop} sh ${sh} floor ${floor} clear ${clear}: ${b.join('; ')} | gaps: ${darkGaps({ platforms, zones: [zone] }).length}`);
      } } } }
console.log(`toy shapes with a borrowed light: ${toys}`);
