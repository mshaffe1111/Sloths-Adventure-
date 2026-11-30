import { cfg, kitOf, onFloor, W3_OCELOT, SEARCH } from '../../../../../src/game/gen2/lureHarness.ts';
import { buildGen2Stage } from '../../../../../src/game/gen2/pipeline.ts';
const kit = kitOf();
console.log('pool', kit.manifest.sections.length, kit.manifest.sections.map((s) => s.id).join(' '));
for (let seed = 1; seed <= SEARCH; seed++) {
  const st: any = buildGen2Stage({ config: cfg, kit, seed, difficulty: 'normal' });
  const ids = (st.gen2?.sections ?? st.gen2?.placed ?? []).map((s: any) => s.id ?? s.template ?? s);
  const stone = st.proto?.cast?.sounds?.[0], patch = st.proto?.cast?.lures?.[0];
  const oc = st.enemies.filter((q: any) => q.type === 'ocelot');
  console.log(seed, 'err', st.gen2.errors?.length ?? 0, (st.gen2.errors ?? []).slice(0, 2).join(' | ').slice(0, 220), 'toy', JSON.stringify(ids).includes('lure-toy'), 'stone', !!stone, 'patch', !!patch, 'oc', oc.length, oc.filter((e: any) => onFloor(st.platforms, e.x, e.y + (W3_OCELOT.footY ?? 0))).length);
}
